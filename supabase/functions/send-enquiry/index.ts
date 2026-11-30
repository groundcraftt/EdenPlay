const corsHeaders = {
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function corsFor(request: Request) {
  const origin = request.headers.get('origin') || ''
  const allowed = origin === 'http://localhost:5173'
    || origin === 'http://localhost:4173'
    || origin.startsWith('https://')
  return { ...corsHeaders, 'Access-Control-Allow-Origin': allowed ? origin : 'null', Vary: 'Origin' }
}

function json(request: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsFor(request), 'Content-Type': 'application/json' },
  })
}

function clean(value: unknown) {
  return String(value ?? '').trim()
}

function redactDiagnosticText(value: string) {
  return value
    .replace(/((?:"?(?:api[_ -]?key|access[_ -]?token|refresh[_ -]?token|password|secret|authorization)"?)\s*[:=]\s*"?)[^"'&\s,}]+/gi, '$1[REDACTED]')
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\bBearer\s+\S+/gi, 'Bearer [REDACTED]')
    .replace(/\b(?:sb_secret_|sb_publishable_|eyJ)[A-Za-z0-9._-]+/g, '[REDACTED_TOKEN]')
    .replace(/\b(?:\+?\d[\d().\s-]{6,}\d)\b/g, '[REDACTED_PHONE]')
}

function redactDiagnosticValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(redactDiagnosticValue)
  if (typeof value === 'object' && value !== null) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [
      key,
      /api.?key|token|password|secret|authorization|email|phone|mobile|customer|recipient|name/i.test(key)
        ? '[REDACTED]'
        : redactDiagnosticValue(item),
    ]))
  }
  if (typeof value === 'string') return redactDiagnosticText(value)
  return value
}

function safeDiagnosticBody(body: string, secretKey: string) {
  let safeBody: string
  try {
    safeBody = JSON.stringify(redactDiagnosticValue(JSON.parse(body)))
  } catch {
    safeBody = redactDiagnosticText(body)
  }
  return safeBody.split(secretKey).join('[REDACTED_SECRET]').slice(0, 2000)
}

const attachmentBucket = 'enquiry-attachments'
const maxAttachmentCount = 5
const maxAttachmentSize = 10 * 1024 * 1024
const maxAttachmentTotalSize = 25 * 1024 * 1024
const attachmentMimeTypes: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

function attachmentExtension(file: File) {
  return file.name.split('.').pop()?.toLowerCase() || ''
}

function safeAttachmentName(fileName: string) {
  const safeName = Array.from(fileName, (character) => {
    const code = character.charCodeAt(0)
    return character === '/' || character === '\\' || code < 32 || code === 127 ? '_' : character
  }).join('')
  return safeName.slice(0, 160) || 'attachment'
}

async function attachmentSignatureIsValid(file: File, extension: string) {
  const bytes = new Uint8Array(await file.slice(0, 8).arrayBuffer())
  if (extension === 'pdf') return String.fromCharCode(...bytes.slice(0, 5)) === '%PDF-'
  if (extension === 'jpg' || extension === 'jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff
  if (extension === 'png') return bytes[0] === 0x89 && String.fromCharCode(...bytes.slice(1, 4)) === 'PNG'
  if (extension === 'doc') return [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1].every((byte, index) => bytes[index] === byte)
  if (extension === 'docx') return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04
  return false
}

async function removeStoredAttachments(supabaseUrl: string, secretKey: string, paths: string[]) {
  if (!paths.length) return
  try {
    const response = await fetch(`${supabaseUrl}/storage/v1/object/${attachmentBucket}`, {
      method: 'DELETE',
      headers: { apikey: secretKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prefixes: paths }),
    })
    if (!response.ok) console.error('Unable to clean up enquiry attachments', { status: response.status })
  } catch (error) {
    console.error('Unable to clean up enquiry attachments', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
  }
}

async function uploadPrivateAttachment(supabaseUrl: string, secretKey: string, file: File, uploadedPaths: string[]) {
  const extension = attachmentExtension(file)
  const contentType = attachmentMimeTypes[extension]
  if (!contentType) throw new Error('Unsupported enquiry attachment type.')
  const path = `enquiries/${crypto.randomUUID()}/${crypto.randomUUID()}.${extension}`
  uploadedPaths.push(path)
  let uploadResponse: Response
  try {
    uploadResponse = await fetch(`${supabaseUrl}/storage/v1/object/${attachmentBucket}/${path}`, {
      method: 'POST',
      headers: { apikey: secretKey, 'Content-Type': contentType, 'x-upsert': 'false' },
      body: file,
    })
  } catch (error) {
    console.error('Supabase enquiry attachment upload failed', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    throw new Error('Unable to upload the selected attachments.')
  }
  if (!uploadResponse.ok) {
    console.error('Supabase enquiry attachment upload failed', { status: uploadResponse.status })
    throw new Error('Unable to upload the selected attachments.')
  }

  let signedResponse: Response
  try {
    signedResponse = await fetch(`${supabaseUrl}/storage/v1/object/sign/${attachmentBucket}/${path}`, {
      method: 'POST',
      headers: { apikey: secretKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn: 7 * 24 * 60 * 60 }),
    })
  } catch (error) {
    console.error('Unable to create an enquiry attachment link', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    throw new Error('Unable to prepare the selected attachments.')
  }
  if (!signedResponse.ok) {
    console.error('Unable to create an enquiry attachment link', { status: signedResponse.status })
    throw new Error('Unable to prepare the selected attachments.')
  }

  let signedData: unknown
  try {
    signedData = await signedResponse.json()
  } catch (error) {
    console.error('Supabase returned an invalid enquiry attachment link', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    throw new Error('Unable to prepare the selected attachments.')
  }
  const signedValue = typeof signedData === 'object' && signedData !== null
    ? (signedData as Record<string, unknown>).signedURL ?? (signedData as Record<string, unknown>).signedUrl
    : null
  if (typeof signedValue !== 'string' || !signedValue) {
    console.error('Supabase returned an invalid enquiry attachment link')
    throw new Error('Unable to prepare the selected attachments.')
  }
  const signedUrl = signedValue.startsWith('http')
    ? signedValue
    : signedValue.startsWith('/storage/v1/')
      ? `${supabaseUrl}${signedValue}`
      : `${supabaseUrl}/storage/v1/${signedValue.replace(/^\/+/, '')}`
  return { name: safeAttachmentName(file.name), signedUrl }
}

const rateWindow = new Map<string, { count: number; expires: number }>()

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsFor(request) })
  if (request.method !== 'POST') return json(request, { success: false, error: 'Method not allowed.' }, 405)

  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase()
  if (contentType !== 'application/json' && contentType !== 'multipart/form-data') {
    return json(request, { success: false, error: 'Content-Type must be application/json or multipart/form-data.' }, 415)
  }
  const contentLength = Number(request.headers.get('content-length'))
  if (contentType === 'multipart/form-data' && Number.isFinite(contentLength) && contentLength > maxAttachmentTotalSize + 1024 * 1024) {
    return json(request, { success: false, error: 'The enquiry upload is larger than the allowed limit.' }, 413)
  }

  let payload: Record<string, unknown> = {}
  const attachmentFiles: File[] = []
  if (contentType === 'application/json') {
    try {
      const parsed: unknown = JSON.parse(await request.text())
      if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
        return json(request, { success: false, error: 'Request body must be a JSON object.' }, 400)
      }
      payload = parsed as Record<string, unknown>
    } catch (error) {
      console.warn('Invalid enquiry JSON body', JSON.stringify({
        contentType,
        errorName: error instanceof Error ? error.name : 'UnknownError',
      }))
      return json(request, { success: false, error: 'Invalid JSON request body.' }, 400)
    }
  } else {
    try {
      const formData = await request.formData()
      for (const [key, value] of formData.entries()) {
        if (key === 'attachments') {
          if (!(value instanceof File)) {
            return json(request, { success: false, error: 'Invalid attachment data.' }, 400)
          }
          if (value.name || value.size) attachmentFiles.push(value)
        } else if (typeof value === 'string') {
          payload[key] = value
        } else {
          return json(request, { success: false, error: 'Enquiry fields must be text values.' }, 400)
        }
      }
    } catch (error) {
      console.warn('Invalid enquiry multipart body', JSON.stringify({
        contentType,
        errorName: error instanceof Error ? error.name : 'UnknownError',
      }))
      return json(request, { success: false, error: 'Invalid multipart enquiry body.' }, 400)
    }
  }

  const name = clean(payload.name)
  const phone = clean(payload.phone)
  const email = clean(payload.email)
  const interest = clean(payload.interested_in ?? payload.interest)
  const message = clean(payload.message)
  const honeypot = clean(payload.website)
  const startedAt = Number(payload.startedAt)
  const phoneDigits = phone.replace(/\D/g, '')

  if (honeypot) return json(request, { success: false, error: 'Invalid enquiry submission.' }, 400)
  if (!startedAt || Number.isNaN(startedAt) || Date.now() - startedAt < 2500) {
    return json(request, { success: false, error: 'Please review the form before submitting.' }, 400)
  }
  if (!name || !phone || !email || !interest || !message) {
    return json(request, { success: false, error: 'Please complete all required enquiry fields.' }, 400)
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return json(request, { success: false, error: 'Please enter a valid customer email address.' }, 400)
  }
  if (phoneDigits.length < 7 || phoneDigits.length > 15) {
    return json(request, { success: false, error: 'Please enter a valid phone number.' }, 400)
  }
  if (name.length > 100 || phone.length > 30 || email.length > 160 || interest.length > 100 || message.length > 3000) {
    return json(request, { success: false, error: 'One or more fields are too long.' }, 400)
  }
  if (attachmentFiles.length > maxAttachmentCount) {
    return json(request, { success: false, error: `You can attach up to ${maxAttachmentCount} files.` }, 400)
  }
  let totalAttachmentSize = 0
  for (const file of attachmentFiles) {
    const extension = attachmentExtension(file)
    const expectedMimeType = attachmentMimeTypes[extension]
    if (!expectedMimeType || (file.type && file.type !== expectedMimeType && file.type !== 'application/octet-stream')) {
      return json(request, { success: false, error: 'Attachments must be PDF, JPG, JPEG, PNG, DOC, or DOCX files.' }, 400)
    }
    if (!file.size || file.size > maxAttachmentSize) {
      return json(request, { success: false, error: 'Each attachment must be 10 MB or less.' }, 400)
    }
    totalAttachmentSize += file.size
    if (totalAttachmentSize > maxAttachmentTotalSize) {
      return json(request, { success: false, error: 'Attachments must be 25 MB or less in total.' }, 400)
    }
    if (!await attachmentSignatureIsValid(file, extension)) {
      return json(request, { success: false, error: 'An attachment does not match its file type.' }, 400)
    }
  }

  const ip = (request.headers.get('x-forwarded-for') || 'unknown').split(',')[0].trim()
  const now = Date.now()
  const existing = rateWindow.get(ip)
  if (existing && existing.expires > now && existing.count >= 5) {
    return json(request, { success: false, error: 'Too many enquiries submitted. Please try again shortly.' }, 429)
  }
  rateWindow.set(ip, existing && existing.expires > now
    ? { count: existing.count + 1, expires: existing.expires }
    : { count: 1, expires: now + 10 * 60 * 1000 })

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const secretKeys = Deno.env.get('SUPABASE_SECRET_KEYS')
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  const fromEmail = Deno.env.get('CONTACT_FROM_EMAIL')?.trim()
  let supabaseSecretKey: string | undefined
  if (secretKeys) {
    try {
      supabaseSecretKey = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS')!)['default']
    } catch (error) {
      console.error('Supabase secret key configuration is invalid', {
        errorName: error instanceof Error ? error.name : 'UnknownError',
      })
    }
  }
  if (typeof supabaseSecretKey !== 'string' || !supabaseSecretKey) {
    console.error('Supabase secret key configuration is missing or invalid', {
      secretKeysConfigured: Boolean(secretKeys),
    })
  }
  const missingConfiguration = {
    supabaseUrl: !supabaseUrl,
    supabaseSecretKeys: !secretKeys,
    supabaseSecretKey: typeof supabaseSecretKey !== 'string' || !supabaseSecretKey,
    resendApiKey: !resendApiKey,
    contactFromEmail: !fromEmail,
  }
  if (Object.values(missingConfiguration).some(Boolean)) {
    console.warn('Enquiry environment configuration is incomplete', missingConfiguration)
  }
  if (!fromEmail) {
    console.error('CONTACT_FROM_EMAIL configuration is missing')
    return json(request, { success: false, error: 'CONTACT_FROM_EMAIL must be configured on the server.' }, 500)
  }
  if (!supabaseUrl || typeof supabaseSecretKey !== 'string' || !supabaseSecretKey) {
    return json(request, { success: false, error: 'Email delivery is not configured securely on the server.' }, 500)
  }
  if (!resendApiKey) {
    console.error('Resend configuration is incomplete', { apiKeyConfigured: false })
    return json(request, { success: false, error: 'Email provider credentials are not configured on the server.' }, 500)
  }

  let settingsResponse: Response
  try {
    settingsResponse = await fetch(`${supabaseUrl}/rest/v1/site_settings?setting_key=eq.email&select=setting_value`, {
      headers: { apikey: supabaseSecretKey },
    })
  } catch (error) {
    console.error('Unable to request the company email setting', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
      supabaseUrlConfigured: Boolean(supabaseUrl),
      secretKeyConfigured: Boolean(supabaseSecretKey),
    })
    return json(request, { success: false, error: 'Unable to read the company email setting.' }, 500)
  }
  if (!settingsResponse.ok) {
    const responseBody = await settingsResponse.text()
    console.error('Unable to read the company email setting', {
      status: settingsResponse.status,
      responseBody: safeDiagnosticBody(responseBody, supabaseSecretKey),
      supabaseUrlConfigured: Boolean(supabaseUrl),
      secretKeyConfigured: Boolean(supabaseSecretKey),
    })
    return json(request, { success: false, error: 'Unable to read the company email setting.' }, 500)
  }
  const settings = await settingsResponse.json()
  const rawRecipient = settings?.[0]?.setting_value
  const recipient = typeof rawRecipient === 'string'
    ? rawRecipient.trim()
    : typeof rawRecipient?.value === 'string'
      ? rawRecipient.value.trim()
      : ''
  if (!recipient || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
    return json(request, { success: false, error: 'The company email setting is missing or invalid.' }, 500)
  }

  const uploadedAttachmentPaths: string[] = []
  const uploadedAttachments: Array<{ name: string; signedUrl: string }> = []
  try {
    for (const file of attachmentFiles) {
      uploadedAttachments.push(await uploadPrivateAttachment(supabaseUrl, supabaseSecretKey, file, uploadedAttachmentPaths))
    }
  } catch (error) {
    console.error('Unable to prepare enquiry attachments', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    await removeStoredAttachments(supabaseUrl, supabaseSecretKey, uploadedAttachmentPaths)
    return json(request, { success: false, error: 'Unable to upload attachments. Please check the files and try again.' }, 502)
  }

  const submittedAt = new Date().toISOString()
  const text = [
    'Customer Name', name, '',
    'Phone Number', phone, '',
    'Customer Email', email, '',
    'Interested In', interest, '',
    'Message', message, '',
    'Submission Date and Time', submittedAt,
    ...(uploadedAttachments.length
      ? ['', 'Attachments', ...uploadedAttachments.map((attachment) => `${attachment.name}: ${attachment.signedUrl}`)]
      : []),
  ].join('\n')

  let resendResponse: Response
  try {
    resendResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipient],
        subject: 'New Website Enquiry – EdenPlay',
        reply_to: email,
        text,
      }),
    })
  } catch (error) {
    console.error('Resend enquiry request failed', {
      errorName: error instanceof Error ? error.name : 'UnknownError',
    })
    return json(request, {
      success: false,
      error: 'The enquiry could not be delivered by the email provider. Please try again shortly.',
    }, 502)
  }
  const providerRaw = await resendResponse.text()
  let providerData: { id?: unknown } | null = null
  try { providerData = providerRaw ? JSON.parse(providerRaw) : null } catch { providerData = null }
  if (!resendResponse.ok) {
    console.error('Resend enquiry rejected', { status: resendResponse.status })
    await removeStoredAttachments(supabaseUrl, supabaseSecretKey, uploadedAttachmentPaths)
    return json(request, {
      success: false,
      error: resendResponse.status === 422
        ? 'The enquiry could not be delivered because the configured sender or recipient needs verification.'
        : 'The enquiry could not be delivered by the email provider. Please try again shortly.',
    }, 502)
  }
  if (!providerData?.id) {
    console.error('Resend returned success without an email ID')
    return json(request, { success: false, error: 'The email provider did not confirm delivery.' }, 502)
  }
  return json(request, { success: true, id: String(providerData.id) })
})
