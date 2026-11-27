import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { websiteContentDefaults } from './data/websiteContent'
import { adminRepository } from './services/adminRepository'

type WebsiteContentRecord = {
  id: string
  section_key: string
  heading: string | null
  body: string | null
  image_path: string | null
  updated_at: string
}

export default function WebsiteContentAdmin() {
  const [records, setRecords] = useState<WebsiteContentRecord[]>([])
  const [editing, setEditing] = useState<WebsiteContentRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async (importMissing = false) => {
    setLoading(true)
    setError('')
    try {
      if (importMissing) {
        const inserted = await adminRepository.importWebsiteContentDefaults()
        setMessage(inserted
          ? `Imported ${inserted} missing website content sections. Existing records were preserved.`
          : 'Website content defaults are already present. Existing records were preserved.')
      }
      setRecords(await adminRepository.listWebsiteContent())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : String(loadError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load(true) }, [])

  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!editing) return
    setError('')
    setMessage('')
    try {
      await adminRepository.saveWebsiteContent(editing.id, {
        heading: editing.heading || '',
        body: editing.body || '',
      })
      setEditing(null)
      setMessage('Website content saved. Existing image references were kept.')
      await load()
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : String(saveError))
    }
  }

  const labelFor = (sectionKey: string) =>
    websiteContentDefaults.find((item) => item.section_key === sectionKey)?.label || sectionKey

  return <>
    <div className="admin-page-heading">
      <div>
        <p className="admin-kicker">Content management</p>
        <h1>Website Content</h1>
        <p>Edit existing public headings and descriptions without changing the site layout.</p>
      </div>
      <span className="status-pill">Supabase connected</span>
    </div>

    {message && <div className="admin-notice" role="status">{message}</div>}
    {error && <div className="admin-error" role="alert">{error}</div>}

    {editing && <form className="editor-panel" onSubmit={save}>
      <h2>{labelFor(editing.section_key)}</h2>
      <label>Heading<input value={editing.heading || ''} onChange={(event) => setEditing({ ...editing, heading: event.target.value })} /></label>
      <label>Description / body<textarea rows={6} value={editing.body || ''} onChange={(event) => setEditing({ ...editing, body: event.target.value })} /></label>
      <div className="admin-toolbar">
        <button className="admin-primary" type="submit">Save changes</button>
        <button className="admin-secondary" type="button" onClick={() => setEditing(null)}>Cancel</button>
      </div>
    </form>}

    <div className="admin-table">
      {loading ? <p className="admin-muted">Loading website content…</p>
        : records.length ? records.map((record) => <div className="admin-row" key={record.id}>
          <div>
            <strong>{labelFor(record.section_key)}</strong>
            <span>{record.heading || 'No heading'}</span>
            {record.body && <span>{record.body}</span>}
            <small>Key: {record.section_key}</small>
          </div>
          <div className="row-actions">
            <button type="button" onClick={() => setEditing({ ...record })}>Edit</button>
          </div>
        </div>) : <div className="admin-empty"><strong>No website content found</strong><span>Reload to import the existing source defaults.</span></div>}
    </div>

    {!loading && <button className="admin-secondary" type="button" onClick={() => void load(true)}>Import missing source defaults</button>}
  </>
}
