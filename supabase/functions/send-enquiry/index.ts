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

const rateWindow = new Map<string, { count: number; expires: number }>()

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsFor(request) })
  if (request.method !== 'POST') return json(request, { success: false, error: 'Method not allowed.' }, 405)

  const contentType = request.headers.get('content-type')?.split(';', 1)[0].trim().toLowerCase()
  if (contentType !== 'application/json') {
    return json(request, { success: false, error: 'Content-Type must be application/json.' }, 415)
  }

  let payload: Record<string, unknown>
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
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  const fromEmail = Deno.env.get('CONTACT_FROM_EMAIL')
  if (!supabaseUrl || !serviceRoleKey) return json(request, { success: false, error: 'Email delivery is not configured securely on the server.' }, 500)
  if (!resendApiKey || !fromEmail) return json(request, { success: false, error: 'Email provider credentials are not configured on the server.' }, 500)

  const settingsResponse = await fetch(`${supabaseUrl}/rest/v1/site_settings?setting_key=eq.email&select=setting_value`, {
    headers: { apikey: serviceRoleKey, Authorization: `Bearer ${serviceRoleKey}` },
  })
  if (!settingsResponse.ok) return json(request, { success: false, error: 'Unable to read the company email setting.' }, 500)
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

  const submittedAt = new Date().toISOString()
  const text = [
    'Customer Name', name, '',
    'Phone Number', phone, '',
    'Customer Email', email, '',
    'Interested In', interest, '',
    'Message', message, '',
    'Submission Date and Time', submittedAt,
  ].join('\n')

  const resendResponse = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: fromEmail,
      to: [recipient],
      subject: 'New Website Enquiry – GroundCraft',
      reply_to: email,
      text,
    }),
  })
  const providerRaw = await resendResponse.text()
  let providerData: { id?: unknown; message?: unknown; name?: unknown } | null = null
  try { providerData = providerRaw ? JSON.parse(providerRaw) : null } catch { providerData = null }
  if (!resendResponse.ok) {
    console.error('Resend enquiry rejected', JSON.stringify({
      status: resendResponse.status,
      name: providerData?.name,
      message: providerData?.message,
    }))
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
