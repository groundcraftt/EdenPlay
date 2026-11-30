import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent } from 'react'
import { publicRepository } from './services/publicRepository'
import './EnquiryPage.css'

const MAX_FILES = 5
const MAX_FILE_SIZE = 10 * 1024 * 1024
const MAX_TOTAL_SIZE = 25 * 1024 * 1024
const MIME_TYPES: Record<string, string> = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
}

function formatFileSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function EnquiryPage() {
  const productName = new URLSearchParams(window.location.search).get('product')?.trim().slice(0, 120) || ''
  const initialInterest = productName ? 'Products' : ''
  const initialMessage = productName ? `I am enquiring about ${productName}.` : ''
  const [startedAt] = useState(() => Date.now())
  const [fullName, setFullName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [interest, setInterest] = useState(initialInterest)
  const [message, setMessage] = useState(initialMessage)
  const [attachments, setAttachments] = useState<File[]>([])
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const allowUnloadRef = useRef(false)

  const hasUnsavedChanges = Boolean(
    fullName.trim()
    || phone.trim()
    || email.trim()
    || interest !== initialInterest
    || message !== initialMessage
    || attachments.length,
  )

  useEffect(() => {
    if (!hasUnsavedChanges || submitted) return
    const confirmUnload = (event: BeforeUnloadEvent) => {
      if (allowUnloadRef.current) return
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', confirmUnload)
    return () => window.removeEventListener('beforeunload', confirmUnload)
  }, [hasUnsavedChanges, submitted])

  const returnToPreviousPage = () => {
    if (hasUnsavedChanges && !window.confirm('Discard this enquiry and its attachments?')) return
    allowUnloadRef.current = true
    if (window.history.length > 1) window.history.back()
    else window.location.assign('/')
  }

  const updateField = (update: () => void) => {
    update()
    setError('')
    setSubmitted(false)
  }

  const selectFiles = (event: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.currentTarget.files ?? [])
    event.currentTarget.value = ''
    if (!selected.length) return
    if (attachments.length + selected.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files.`)
      return
    }

    const currentSize = attachments.reduce((total, file) => total + file.size, 0)
    let selectedSize = 0
    for (const file of selected) {
      const extension = file.name.split('.').pop()?.toLowerCase() || ''
      const expectedMimeType = MIME_TYPES[extension]
      if (!expectedMimeType || (file.type && file.type !== expectedMimeType && file.type !== 'application/octet-stream')) {
        setError(`${file.name} is not a supported file type. Use PDF, JPG, JPEG, PNG, DOC, or DOCX.`)
        return
      }
      if (!file.size || file.size > MAX_FILE_SIZE) {
        setError(`${file.name} must be 10 MB or less.`)
        return
      }
      selectedSize += file.size
    }
    if (currentSize + selectedSize > MAX_TOTAL_SIZE) {
      setError('Attachments must be 25 MB or less in total.')
      return
    }

    setAttachments((current) => [...current, ...selected])
    setError('')
    setSubmitted(false)
  }

  const removeFile = (index: number) => {
    setAttachments((current) => current.filter((_, fileIndex) => fileIndex !== index))
    setError('')
    setSubmitted(false)
  }

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const phoneDigits = phone.replace(/\D/g, '')
    if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      const phoneInput = form.querySelector<HTMLInputElement>('input[name="phone"]')
      phoneInput?.setCustomValidity('Enter a valid phone number with 7 to 15 digits.')
      phoneInput?.reportValidity()
      return
    }
    if (fullName.trim().length > 100 || phone.trim().length > 30 || email.trim().length > 160 || message.trim().length > 3000) {
      setError('One or more fields are too long.')
      return
    }

    setError('')
    setSending(true)
    try {
      const formData = new FormData(form)
      await publicRepository.sendEnquiry({
        name: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        interest,
        message: message.trim(),
        website: String(formData.get('website') || ''),
        startedAt,
        attachments,
      })
      setSubmitted(true)
      setFullName('')
      setPhone('')
      setEmail('')
      setInterest(initialInterest)
      setMessage(initialMessage)
      setAttachments([])
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to send enquiry. Please try again.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="enquiry-page">
      <div className="enquiry-page-topbar">
        <a className="enquiry-brand" href="/" aria-label="EdenPlay home">
          <img src="/edenplay-logo.jpeg" alt="" />
          <span>EdenPlay</span>
        </a>
        <button className="enquiry-close" type="button" onClick={returnToPreviousPage} aria-label="Close enquiry">
          ×
        </button>
      </div>
      <div className="enquiry-layout">
        <section className="enquiry-intro">
          <p className="enquiry-eyebrow">LET'S BUILD SOMETHING</p>
          <h1>Tell us what you have in mind.</h1>
          <p className="enquiry-intro-copy">
            Share a few details about your project. Our team will get back to you to discuss the right solution.
          </p>
          <div className="enquiry-intro-note">
            <span aria-hidden="true">01</span>
            <p>Your information is sent securely to the EdenPlay team.</p>
          </div>
        </section>

        <section className="enquiry-card" aria-labelledby="enquiry-title">
          <div className="enquiry-card-heading">
            <p className="enquiry-eyebrow">CONTACT EDENPLAY</p>
            <h2 id="enquiry-title">Project enquiry</h2>
            <p>Fields marked with * are required.</p>
          </div>
          {submitted && (
            <p className="enquiry-success" role="status">
              Thank you. Your enquiry has been sent successfully.
            </p>
          )}
          <form onSubmit={submitEnquiry}>
            <input type="hidden" name="startedAt" value={startedAt} />
            <div className="enquiry-honeypot" aria-hidden="true" hidden>
              <label>
                Website
                <input name="website" tabIndex={-1} autoComplete="new-password" readOnly defaultValue="" />
              </label>
            </div>
            <div className="enquiry-field-grid">
              <label className="enquiry-field">
                <span>Full Name *</span>
                <input
                  required
                  maxLength={100}
                  name="name"
                  autoComplete="name"
                  placeholder="Your full name"
                  value={fullName}
                  onChange={(event) => updateField(() => setFullName(event.target.value))}
                />
              </label>
              <label className="enquiry-field">
                <span>Phone Number *</span>
                <input
                  required
                  maxLength={30}
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Your phone number"
                  value={phone}
                  onChange={(event) => {
                    event.currentTarget.setCustomValidity('')
                    updateField(() => setPhone(event.target.value))
                  }}
                />
              </label>
              <label className="enquiry-field">
                <span>Email Address *</span>
                <input
                  required
                  maxLength={160}
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => updateField(() => setEmail(event.target.value))}
                />
              </label>
              <label className="enquiry-field">
                <span>Interested In *</span>
                <select
                  required
                  name="interest"
                  value={interest}
                  onChange={(event) => updateField(() => setInterest(event.target.value))}
                >
                  <option value="" disabled>Select an option</option>
                  <option>Services</option>
                  <option>Products</option>
                  <option>Projects</option>
                </select>
              </label>
              <label className="enquiry-field enquiry-field-full">
                <span>Message / Project Requirements *</span>
                <textarea
                  required
                  maxLength={3000}
                  name="message"
                  rows={5}
                  placeholder="Tell us about your requirement..."
                  value={message}
                  onChange={(event) => updateField(() => setMessage(event.target.value))}
                />
              </label>
            </div>

            <div className="enquiry-attachments">
              <div>
                <p className="enquiry-field-label">Attachments <span>(optional)</span></p>
                <p className="enquiry-file-help">PDF, JPG, JPEG, PNG, DOC, DOCX · Up to 5 files · 10 MB per file, 25 MB total</p>
              </div>
              <label className="enquiry-file-picker">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,application/pdf,image/jpeg,image/png,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  multiple
                  onChange={selectFiles}
                  disabled={sending || attachments.length >= MAX_FILES}
                />
                <span>Choose files</span>
              </label>
            </div>
            {attachments.length > 0 && (
              <ul className="enquiry-file-list" aria-label="Selected attachments">
                {attachments.map((file, index) => (
                  <li key={`${file.name}-${file.size}-${index}`}>
                    <span className="enquiry-file-name" title={file.name}>{file.name}</span>
                    <small>{formatFileSize(file.size)}</small>
                    <button type="button" onClick={() => removeFile(index)} disabled={sending} aria-label={`Remove ${file.name}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {error && <p className="enquiry-error" role="alert">{error}</p>}
            <div className="enquiry-actions">
              <button className="enquiry-cancel" type="button" onClick={returnToPreviousPage} disabled={sending}>
                Cancel
              </button>
              <button className="enquiry-submit" type="submit" disabled={sending}>
                {sending ? 'Sending enquiry…' : 'Send enquiry'}
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  )
}

export default EnquiryPage
