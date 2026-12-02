import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { adminRepository, type AdminMetrics, type AdminSection, type ProductRecord, type ProjectRecord, type ServiceRecord, type StaticCatalogPreview } from './services/adminRepository'
import { companyLetterheadDefaults, siteSettingsDefaults } from './data/websiteContent'
import WhoWeAreAdmin from './WhoWeAreAdmin'
import WebsiteContentAdmin from './WebsiteContentAdmin'
import './Admin.css'
import './AdminFix.css'

function Icon({ name }: { name: 'grid' | 'folder' | 'box' | 'edit' | 'image' | 'settings' | 'logout' | 'arrow' | 'lock' }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (name === 'grid') return <svg {...common}><rect x="4" y="4" width="6" height="6" rx="1" /><rect x="14" y="4" width="6" height="6" rx="1" /><rect x="4" y="14" width="6" height="6" rx="1" /><rect x="14" y="14" width="6" height="6" rx="1" /></svg>
  if (name === 'folder') return <svg {...common}><path d="M3.5 6.5h6l2 2h9v9a2 2 0 0 1-2 2h-15v-13Z" /></svg>
  if (name === 'box') return <svg {...common}><path d="m4 7 8-4 8 4-8 4-8-4Zm0 0v10l8 4 8-4V7M12 11v10" /></svg>
  if (name === 'edit') return <svg {...common}><path d="m4 16-.8 4.8L8 20l11-11-4-4L4 16Z" /><path d="m13 6 4 4" /></svg>
  if (name === 'image') return <svg {...common}><rect x="3" y="4" width="18" height="16" rx="2" /><circle cx="8.5" cy="9" r="1.5" /><path d="m4 17 5-5 3 3 2-2 6 5" /></svg>
  if (name === 'settings') return <svg {...common}><circle cx="12" cy="12" r="3" /><path d="M19 15h2M3 15h2M19 9h2M3 9h2M15 5V3M9 5V3M15 21v-2M9 21v-2" /></svg>
  if (name === 'logout') return <svg {...common}><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5M14 8l4 4-4 4M8 12h10" /></svg>
  if (name === 'lock') return <svg {...common}><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
  return <svg {...common}><path d="M5 12h13M13 6l6 6-6 6" /></svg>
}

function Login() { const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const submit = async (event: FormEvent) => { event.preventDefault(); setLoading(true); setError(''); try { await adminRepository.signIn(email, password); window.location.href = '/admin' } catch (err) { setError(err instanceof Error ? err.message : String(err)) } finally { setLoading(false) } }; return <main className="admin-login-page"><div className="admin-login-card"><a className="admin-brand" href="/">EdenPlay <span>ADMIN</span></a><div className="admin-login-icon"><Icon name="lock" /></div><p className="admin-kicker">Supabase workspace</p><h1>Admin sign in</h1><p className="admin-muted">Only authorised EdenPlay administrators can access this workspace.</p><form onSubmit={submit} className="admin-form"><label>Email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" /></label><label>Password<input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" /></label><button className="admin-primary" disabled={loading} type="submit">{loading ? 'Signing in…' : 'Sign in'} <Icon name="arrow" /></button></form>{error && <p className="admin-error" role="alert">{error}</p>}<p className="admin-demo-note">Authentication is handled by Supabase Auth. No local demo credentials are used.</p><a className="admin-back-link" href="/">← Back to public website</a></div></main> }
function Notice({ message, error = false }: { message: string; error?: boolean }) { return <div className={error ? 'admin-error' : 'admin-notice'} role={error ? 'alert' : 'status'}>{message}</div> }
type SiteSettingRecord = { id: string; setting_key: string; setting_value: unknown }
function settingIdentity(key: string) {
  const normalized = key.trim().toLowerCase()
  return normalized === 'corr_add' || normalized === 'corr. add' ? 'Corr. Add' : key
}
function mergeSettings(current: SiteSettingRecord[], saved: SiteSettingRecord[]) {
  const savedKeys = new Set(saved.map((setting) => settingIdentity(setting.setting_key)))
  return [...current.filter((setting) => !savedKeys.has(settingIdentity(setting.setting_key))), ...saved]
    .sort((a, b) => a.setting_key.localeCompare(b.setting_key))
}
function errorMessage(error: unknown) {
  if (error && typeof error === 'object') {
    const value = error as { message?: unknown; details?: unknown; hint?: unknown }
    const parts = [value.message, value.details, value.hint]
      .filter((part): part is string => typeof part === 'string' && Boolean(part.trim()))
    if (parts.length) return parts.join(' — ')
    try {
      return JSON.stringify(error) || 'Unable to serialize error details.'
    } catch {
      return 'Unable to serialize error details.'
    }
  }
  return String(error)
}
function Heading({ title, children }: { title: string; children: ReactNode }) { return <div className="admin-page-heading"><div><p className="admin-kicker">Content management</p><h1>{title}</h1><p>{children}</p></div><span className="status-pill">Supabase connected</span></div> }
function Empty({ label }: { label: string }) { return <div className="admin-empty"><strong>No {label} found</strong><span>Existing Supabase records will appear here after they are created.</span></div> }
function Actions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) { return <div className="row-actions"><button type="button" onClick={onEdit}>Edit</button><button type="button" onClick={onDelete}>Delete</button></div> }
function FormActions({ label, onCancel }: { label: string; onCancel: () => void }) { return <div className="admin-toolbar"><button className="admin-primary" type="submit">{label}</button><button className="admin-secondary" type="button" onClick={onCancel}>Cancel</button></div> }
function ImageList({ images, onDelete, onPositionChange }: { images: Array<{ id: string; public_url?: string; alt_text?: string; storage_path: string }>; onDelete: (image: any) => void; onPositionChange?: (image: { id: string }, position: number) => void }) {
  return <div className="admin-image-list">{images.map((image, index) => <div className="admin-image-item" key={image.id}>
    {image.public_url && <img src={image.public_url} alt={image.alt_text || ''} />}
    <div className="admin-image-copy">
      <span>{image.alt_text || image.storage_path}</span>
      {onPositionChange && <label className="admin-image-position">Image position
        <select value={index + 1} aria-label={`Set position for ${image.alt_text || image.storage_path}`} onChange={(event) => onPositionChange(image, Number(event.target.value))}>
          {images.map((_, position) => <option key={position + 1} value={position + 1}>{position + 1}</option>)}
        </select>
      </label>}
      <button type="button" onClick={() => onDelete(image)}>Delete image</button>
    </div>
  </div>)}</div>
}
function orderedProjectImages(images: ProjectRecord['project_images'] = []) {
  return [...(images ?? [])].sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
}
function orderedProjectsForService(projects: ProjectRecord[], serviceId: string) {
  return projects.filter((project) => project.service_id === serviceId)
    .sort((a, b) => a.sort_order - b.sort_order || b.created_at.localeCompare(a.created_at) || a.id.localeCompare(b.id))
}


function Overview({ setSection }: { setSection: (section: AdminSection) => void }) {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null); const [error, setError] = useState('')
  useEffect(() => { adminRepository.metrics().then(setMetrics).catch((err) => setError(err.message)) }, [])
  const links: Array<[AdminSection, string, string, 'settings' | 'folder' | 'box' | 'edit' | 'image']> = [['services', 'Manage services', 'Edit active services and descriptions.', 'settings'], ['projects', 'Manage projects', 'Create records and manage galleries.', 'folder'], ['products', 'Manage products', 'Update catalogue content and images.', 'box'], ['website-content', 'Website Content', 'Edit public headings and descriptions.', 'edit'], ['site-settings', 'Site Settings', 'Manage company and contact details.', 'settings'], ['gallery', 'Website Gallery', 'Review stored website images.', 'image']]
  return <><Heading title="Workspace overview">Manage EdenPlay content from one secure workspace.</Heading>{error && <Notice message={error} error />}{!metrics && !error && <p className="admin-muted">Loading metrics…</p>}{metrics && <div className="metrics-grid">{[['Total Projects', metrics.projects, 'folder'], ['Total Products', metrics.products, 'box'], ['Project Images', metrics.projectImages, 'image'], ['Product Images', metrics.productImages, 'image']].map(([label, value, icon]) => <div className="metric-card" key={label as string}><div className="metric-icon"><Icon name={icon as 'folder' | 'box' | 'image'} /></div><span>{label}</span><strong>{value}</strong><small>Live Supabase data</small></div>)}</div>}<CatalogImport /><div className="quick-links"><div className="admin-panel-heading"><p className="admin-kicker">Quick management</p><h2>Choose a workspace</h2></div><div className="quick-link-grid">{links.map(([id, label, text, icon]) => <button key={id} onClick={() => setSection(id)}><Icon name={icon} /><strong>{label}</strong><span>{text}</span></button>)}</div></div></>
}

function Services() { const [items, setItems] = useState<ServiceRecord[]>([]); const [editing, setEditing] = useState<Partial<ServiceRecord> | null>(null); const [loading, setLoading] = useState(true); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const load = () => { setLoading(true); setError(''); return adminRepository.listServices().then(setItems).catch((err) => setError(err.message)).finally(() => setLoading(false)) }; useEffect(() => { load() }, []); const save = async (event: FormEvent) => { event.preventDefault(); if (!editing) return; try { await adminRepository.saveService({ ...editing, name: editing.name || '' }); setMessage('Service saved successfully.'); setEditing(null); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; const remove = async (id: string) => { if (!confirm('Delete this service? Projects using it may be affected.')) return; try { await adminRepository.deleteService(id); setMessage('Service deleted.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; return <><Heading title="Our Services">Manage active services shown across EdenPlay.</Heading>{message && <Notice message={message} />}{error && <Notice message={error} error />}<button className="admin-primary" onClick={() => setEditing({ name: '', description: '', sort_order: items.length, is_active: true })}>+ Add new</button>{editing && <form className="editor-panel" onSubmit={save}><label>Name<input required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label><label>Description<textarea rows={4} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label><div className="form-row"><label>Sort order<input type="number" value={editing.sort_order ?? 0} onChange={(e) => setEditing({ ...editing, sort_order: Number(e.target.value) })} /></label><label className="checkbox-label"><input type="checkbox" checked={Boolean(editing.is_active)} onChange={(e) => setEditing({ ...editing, is_active: e.target.checked })} /> Active</label></div><FormActions label="Save service" onCancel={() => setEditing(null)} /></form>}<div className="admin-table">{loading ? <p className="admin-muted">Loading services…</p> : items.length ? items.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.name}</strong><span>{item.description || 'No description'} · {item.is_active ? 'Active' : 'Inactive'}</span></div><Actions onEdit={() => setEditing(item)} onDelete={() => remove(item.id)} /></div>) : <Empty label="services" />}</div></> }

function Projects() {
  const [items, setItems] = useState<ProjectRecord[]>([])
  const [services, setServices] = useState<ServiceRecord[]>([])
  const [editing, setEditing] = useState<Partial<ProjectRecord> | null>(null)
  const [pendingFiles, setPendingFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const load = () => {
    setLoading(true); setError('')
    return Promise.all([adminRepository.listProjects(), adminRepository.listServices()])
      .then(([projects, serviceRows]) => { setItems(projects); setServices(serviceRows) })
      .catch((err) => setError(err.message)).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])
  const save = async (event: FormEvent) => {
    event.preventDefault()
    if (!editing) return
    try {
      const existingCount = editing.id ? items.find((item) => item.id === editing.id)?.project_images?.length ?? 0 : 0
      if (existingCount + pendingFiles.length > 5) { setError(`Maximum 5 project images allowed. This project already has ${existingCount}.`); return }
      const saved = await adminRepository.saveProject({ title: editing.title || '', service_id: editing.service_id || '', description: editing.description || '', location: editing.location || '', is_published: Boolean(editing.is_published), ...(editing.id ? { id: editing.id } : {}) })
      for (const file of pendingFiles) await adminRepository.uploadProjectImage(saved.id, file)
      setMessage('Project saved successfully.')
      setPendingFiles([]); setEditing(null); await load()
    } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  const remove = async (id: string) => {
    if (!confirm('Delete this project and its images?')) return
    try { await adminRepository.deleteProject(id); setMessage('Project deleted.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  const upload = async (id: string, files: FileList | null) => {
    if (!files?.length) return
    const item = items.find((row) => row.id === id)
    const currentCount = item?.project_images?.length ?? 0
    const selected = Array.from(files)
    if (currentCount + selected.length > 5) { setError(`Maximum 5 project images allowed. This project already has ${currentCount}.`); return }
    try {
      for (const file of selected) await adminRepository.uploadProjectImage(id, file)
      setMessage(selected.length === 1 ? 'Project image uploaded.' : `${selected.length} project images uploaded.`)
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  const removeImage = async (image: any) => {
    if (!confirm('Delete this image from Storage and the database?')) return
    try { await adminRepository.deleteProjectImage(image); setMessage('Project image deleted.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  const setImagePosition = async (project: ProjectRecord, imageId: string, position: number) => {
    try {
      await adminRepository.setProjectImagePosition(project.id, imageId, position)
      setMessage('Project image order updated.')
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  const setProjectPosition = async (project: ProjectRecord, position: number) => {
    try {
      await adminRepository.setProjectPosition(project.service_id, project.id, position)
      setMessage('Project website order updated.')
      await load()
    } catch (err) { setError(err instanceof Error ? err.message : String(err)) }
  }
  return <>
    <Heading title="Projects">Manage project records, service-specific website order, publication and image galleries.</Heading>
    {message && <Notice message={message} />}{error && <Notice message={error} error />}
    <button className="admin-primary" onClick={() => { setPendingFiles([]); setEditing({ title: '', service_id: services[0]?.id || '', description: '', location: '', is_published: false }) }}>+ Add new</button>
    {editing && <form className="editor-panel" onSubmit={save}>
      <div className="form-row">
        <label>Project title<input required value={editing.title || ''} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></label>
        <label>Service/category<select required value={editing.service_id || ''} onChange={(e) => setEditing({ ...editing, service_id: e.target.value })}><option value="">Select service</option>{services.map((service) => <option key={service.id} value={service.id}>{service.name}</option>)}</select></label>
      </div>
      <div className="form-row">
        <label>Location<input value={editing.location || ''} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></label>
        <label className="checkbox-label"><input type="checkbox" checked={Boolean(editing.is_published)} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /> Published</label>
      </div>
      <label>Detailed project description<textarea required rows={5} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label>
      <label>Project images (maximum 5)<input type="file" accept="image/*" multiple onChange={(e) => {
        const selected = Array.from(e.target.files || [])
        const existingCount = editing.id ? items.find((item) => item.id === editing.id)?.project_images?.length ?? 0 : 0
        if (existingCount + selected.length > 5) { setError(`Maximum 5 project images allowed. This project already has ${existingCount}.`); e.target.value = ''; return }
        setPendingFiles(selected.slice(0, 5 - existingCount)); setError('')
      }} /></label>
      {pendingFiles.length > 0 && <div className="project-upload-previews">{pendingFiles.map((file) => <img key={`${file.name}-${file.lastModified}`} src={URL.createObjectURL(file)} alt={file.name} />)}</div>}
      {((editing.id ? items.find((item) => item.id === editing.id)?.project_images?.length ?? 0 : 0) + pendingFiles.length) >= 5 && <Notice message="The 5-image limit has been reached." />}
      <FormActions label="Save project" onCancel={() => { setPendingFiles([]); setEditing(null) }} />
    </form>}
    <div className="admin-table">{loading ? <p className="admin-muted">Loading projects…</p> : items.length ? items.map((item) => {
      const serviceProjects = orderedProjectsForService(items, item.service_id)
      const position = serviceProjects.findIndex((project) => project.id === item.id) + 1
      const serviceName = services.find((service) => service.id === item.service_id)?.name || 'Service'
      return <div className="admin-row" key={item.id}><div>
      <strong>{item.title}</strong><span>{serviceName} · {item.location || 'No location'} · {item.is_published ? 'Published' : 'Draft'} · {item.project_images?.length || 0} images</span>
      <label className="admin-project-position">Website position in {serviceName}
        <select value={position} aria-label={`Set website position for ${item.title} in ${serviceName}`} onChange={(event) => setProjectPosition(item, Number(event.target.value))}>
          {serviceProjects.map((project, index) => <option key={project.id} value={index + 1}>{index + 1}</option>)}
        </select>
      </label>
      {(item.project_images?.length ?? 0) >= 5 ? <small className="project-limit-message">Maximum 5 images reached. Delete an image to add another.</small> : <label className="admin-upload">Upload images (up to 5)<input type="file" accept="image/*" multiple onChange={(e) => upload(item.id, e.target.files)} /></label>}
      {item.project_images?.length ? <ImageList images={orderedProjectImages(item.project_images)} onDelete={removeImage} onPositionChange={(image, position) => setImagePosition(item, image.id, position)} /> : null}
    </div><Actions onEdit={() => { setPendingFiles([]); setEditing(item) }} onDelete={() => remove(item.id)} /></div>
    }) : <Empty label="projects" />}</div>
  </>
}

function Products() { const [items, setItems] = useState<ProductRecord[]>([]); const [editing, setEditing] = useState<Partial<ProductRecord> | null>(null); const [pendingFile, setPendingFile] = useState<File>(); const [loading, setLoading] = useState(true); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const load = () => { setLoading(true); setError(''); return adminRepository.listProducts().then(setItems).catch((err) => setError(err.message)).finally(() => setLoading(false)) }; useEffect(() => { load() }, []); const save = async (event: FormEvent) => { event.preventDefault(); if (!editing) return; try { const saved = await adminRepository.saveProduct({ name: editing.name || '', category: editing.category || '', description: editing.description || '', specifications: editing.specifications || {}, is_published: Boolean(editing.is_published), ...(editing.id ? { id: editing.id } : {}) }); if (pendingFile) await adminRepository.uploadProductImage(saved.id, pendingFile); setMessage('Product saved successfully.'); setPendingFile(undefined); setEditing(null); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; const remove = async (id: string) => { if (!confirm('Delete this product and its images?')) return; try { await adminRepository.deleteProduct(id); setMessage('Product deleted.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; const upload = async (id: string, file?: File) => { if (!file) return; try { await adminRepository.uploadProductImage(id, file); setMessage('Product image uploaded.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; const removeImage = async (image: any) => { if (!confirm('Delete this image from Storage and the database?')) return; try { await adminRepository.deleteProductImage(image); setMessage('Product image deleted.'); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; return <><Heading title="Products">Manage product records, categories, specifications and publication status.</Heading>{message && <Notice message={message} />}{error && <Notice message={error} error />}<button className="admin-primary" onClick={() => { setPendingFile(undefined); setEditing({ name: '', category: '', description: '', specifications: {}, is_published: false }) }}>+ Add new</button>{editing && <form className="editor-panel" onSubmit={save}><div className="form-row"><label>Name<input required value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></label><label>Category<input required value={editing.category || ''} onChange={(e) => setEditing({ ...editing, category: e.target.value })} /></label></div><label>Description<textarea rows={4} value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></label><label>Specifications (JSON)<textarea rows={3} value={JSON.stringify(editing.specifications || {}, null, 2)} onChange={(e) => { try { setEditing({ ...editing, specifications: JSON.parse(e.target.value) }) } catch { /* wait for valid JSON */ } }} /></label><label className="checkbox-label"><input type="checkbox" checked={Boolean(editing.is_published)} onChange={(e) => setEditing({ ...editing, is_published: e.target.checked })} /> Published</label><label>First image<input type="file" accept="image/*" onChange={(e) => setPendingFile(e.target.files?.[0])} /></label><FormActions label="Save product" onCancel={() => setEditing(null)} /></form>}<div className="admin-table">{loading ? <p className="admin-muted">Loading products…</p> : items.length ? items.map((item) => <div className="admin-row" key={item.id}><div><strong>{item.name}</strong><span>{item.category} · {item.is_published ? 'Published' : 'Draft'} · {item.product_images?.length || 0} images</span><label className="admin-upload">Upload image<input type="file" accept="image/*" onChange={(e) => upload(item.id, e.target.files?.[0])} /></label>{item.product_images?.length ? <ImageList images={item.product_images} onDelete={removeImage} /> : null}</div><Actions onEdit={() => setEditing(item)} onDelete={() => remove(item.id)} /></div>) : <Empty label="products" />}</div></> }


function HomepageBanner() {
  const fileInput = useRef<HTMLInputElement>(null)
  const [activeBanner, setActiveBanner] = useState<{ path: string; public_url: string } | null | undefined>(undefined)
  const [pendingBanner, setPendingBanner] = useState<{ path: string; public_url: string } | null>(null)
  const [bucketReady, setBucketReady] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [publishing, setPublishing] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const loading = activeBanner === undefined

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        await adminRepository.checkHomepageBannerBucket()
        if (cancelled) return
        setBucketReady(true)
        const banner = await adminRepository.getHomepageBanner()
        if (!cancelled) setActiveBanner(banner)
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : String(loadError))
          setActiveBanner(null)
        }
      }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const upload = async (file?: File) => {
    if (!file) return
    setError('')
    setMessage('')
    setUploading(true)
    try {
      const uploaded = await adminRepository.uploadHomepageBanner(file)
      setPendingBanner(uploaded)
      setPreviewOpen(false)
      setMessage('Upload complete. Preview the banner, then save and publish it.')
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : String(uploadError))
    } finally {
      setUploading(false)
    }
  }

  const publish = async () => {
    if (!pendingBanner) return
    setError('')
    setMessage('')
    setPublishing(true)
    try {
      const published = await adminRepository.publishHomepageBanner(pendingBanner.path)
      setActiveBanner(published)
      setPendingBanner(null)
      setPreviewOpen(false)
      setMessage('Homepage banner saved and published.')
      if (published.cleanupWarning) setError(published.cleanupWarning)
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : String(publishError))
    } finally {
      setPublishing(false)
    }
  }

  const discard = async () => {
    if (!pendingBanner) return
    setError('')
    try {
      await adminRepository.discardHomepageBanner(pendingBanner.path)
      setPendingBanner(null)
      setPreviewOpen(false)
      setMessage('Unpublished banner upload discarded.')
    } catch (discardError) {
      setError(discardError instanceof Error ? discardError.message : String(discardError))
    }
  }

  const fallbackImage = '/image/Groundcraft-banner.png'
  const previewImage = pendingBanner?.public_url || activeBanner?.public_url || fallbackImage

  return <>
    <Heading title="Homepage Banner">Upload and publish the image used in the existing homepage banner.</Heading>
    {message && <Notice message={message} />}
    {error && <Notice message={error} error />}
    {loading ? <p className="admin-muted">Checking website-images storage and loading the active banner…</p> : <>
      <section className="homepage-banner-panel">
        <div className="homepage-banner-current">
          <p className="admin-kicker">Currently published</p>
          <h2>Active homepage banner</h2>
          <div className="homepage-banner-preview">
            <img src={activeBanner?.public_url || fallbackImage} alt="Current homepage banner" onError={(event) => { event.currentTarget.src = fallbackImage }} />
          </div>
          <small>{activeBanner?.path || 'Using the existing homepage banner fallback'}</small>
        </div>
        <div className="homepage-banner-controls">
          <input
            ref={fileInput}
            className="homepage-banner-file-input"
            type="file"
            accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              void upload(file)
            }}
          />
          <div className="homepage-banner-actions">
            <button type="button" className="admin-primary" disabled={!bucketReady || uploading || publishing || Boolean(pendingBanner)} onClick={() => fileInput.current?.click()}>Upload New Banner</button>
            {activeBanner && <button type="button" className="admin-secondary" disabled={!bucketReady || uploading || publishing || Boolean(pendingBanner)} onClick={() => fileInput.current?.click()}>Replace Existing Banner</button>}
          </div>
          <small>JPG, JPEG, PNG or WEBP · maximum 10 MB · saved to website-images/homepage/</small>
          {uploading && <>
            <p className="homepage-banner-uploading">Uploading banner to website-images/homepage/…</p>
            <div className="homepage-banner-progress" role="progressbar" aria-label="Uploading homepage banner" aria-valuetext="Upload in progress"><span /></div>
          </>}
          {pendingBanner && <div className="homepage-banner-pending">
            <p className="admin-kicker">New banner — not published</p>
            <div className="homepage-banner-preview"><img src={pendingBanner.public_url} alt="Preview of the new homepage banner" /></div>
            <div className="homepage-banner-actions">
              <button type="button" className="admin-secondary" onClick={() => setPreviewOpen(!previewOpen)}>{previewOpen ? 'Hide Preview' : 'Preview'}</button>
              <button type="button" className="admin-primary" disabled={publishing} onClick={() => void publish()}>{publishing ? 'Publishing…' : 'Save / Publish'}</button>
              <button type="button" className="admin-secondary" disabled={publishing} onClick={() => void discard()}>Discard upload</button>
            </div>
            {previewOpen && <div className="homepage-banner-expanded-preview"><img src={previewImage} alt="Expanded homepage banner preview" /></div>}
          </div>}
        </div>
      </section>
    </>}
  </>
}

function SiteSettings() {
  const [settings, setSettings] = useState<SiteSettingRecord[]>([])
  const [editing, setEditing] = useState<{ id?: string; setting_key: string; setting_value: string } | null>(null)
  const [siteContact, setSiteContact] = useState({
    company_name: siteSettingsDefaults.company_name,
    company_description: siteSettingsDefaults.company_description,
    coverage: siteSettingsDefaults.coverage,
    address: siteSettingsDefaults.address,
    corr_add: siteSettingsDefaults.corr_add,
    phone: siteSettingsDefaults.phone,
    whatsapp: siteSettingsDefaults.whatsapp,
    email: siteSettingsDefaults.email,
    website_url: siteSettingsDefaults.website_url,
  })
  const [letterhead, setLetterhead] = useState({
    company_name: companyLetterheadDefaults.company_name,
    letterhead_tagline: companyLetterheadDefaults.letterhead_tagline,
    address: companyLetterheadDefaults.address,
    corr_add: companyLetterheadDefaults.corr_add,
    phone: companyLetterheadDefaults.phone,
    email: companyLetterheadDefaults.email,
    website_url: companyLetterheadDefaults.website_url,
  })
  const [letterheadLogo, setLetterheadLogo] = useState(companyLetterheadDefaults.letterhead_logo_path)
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async (importMissing = false) => {
    setLoading(true)
    setError('')
    try {
      if (importMissing) {
        const inserted = await adminRepository.importSiteSettingsDefaults()
        setMessage(inserted
          ? `Imported ${inserted} missing site settings. Existing settings were preserved.`
          : 'Site setting defaults are already present. Existing settings were preserved.')
      }
      const [loaded, letterheadValues] = await Promise.all([
        adminRepository.getSettings() as Promise<typeof settings>,
        adminRepository.getLetterheadSettings(),
      ])
      setSettings(loaded)
      const valueForLoad = (key: string) => {
        const row = loaded.find((item) => item.setting_key === key)
          ?? (key === 'corr_add' ? loaded.find((item) => item.setting_key.toLowerCase() === 'corr. add') : undefined)
        const value = row?.setting_value
        return typeof value === 'string' ? value : typeof value === 'object' && value && 'value' in value ? String((value as { value?: unknown }).value ?? '') : ''
      }
      setSiteContact({
        company_name: valueForLoad('company_name'),
        company_description: valueForLoad('company_description'),
        coverage: valueForLoad('coverage'),
        address: valueForLoad('address'),
        corr_add: valueForLoad('corr_add'),
        phone: valueForLoad('phone'),
        whatsapp: valueForLoad('whatsapp'),
        email: valueForLoad('email'),
        website_url: valueForLoad('website_url'),
      })
      setLetterhead({
        company_name: letterheadValues.company_name || companyLetterheadDefaults.company_name,
        letterhead_tagline: letterheadValues.letterhead_tagline || companyLetterheadDefaults.letterhead_tagline,
        address: letterheadValues.address,
        corr_add: letterheadValues.corr_add,
        phone: letterheadValues.phone,
        email: letterheadValues.email,
        website_url: letterheadValues.website_url,
      })
      setLetterheadLogo(letterheadValues.letterhead_logo_path || companyLetterheadDefaults.letterhead_logo_path)
    } catch (loadError) {
      setError(errorMessage(loadError))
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
      const saved = await adminRepository.saveSetting(editing.setting_key, editing.setting_value)
      setSettings((current) => mergeSettings(current, [saved]))
      setMessage('Site setting saved.')
      setEditing(null)
    } catch (saveError) {
      setError(errorMessage(saveError))
    }
  }

  const remove = async (id: string) => {
    if (!confirm('Delete this site setting?')) return
    setError('')
    setMessage('')
    try {
      await adminRepository.deleteSetting(id)
      setSettings((current) => current.filter((setting) => setting.id !== id))
      setMessage('Site setting deleted.')
    } catch (deleteError) {
      setError(errorMessage(deleteError))
    }
  }

  const saveLetterhead = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      await adminRepository.saveLetterheadSettings({ ...letterhead })
      setMessage('Company letterhead settings saved.')
    } catch (saveError) {
      setError(errorMessage(saveError))
    }
  }

  const saveSiteContact = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const saved = await adminRepository.saveSiteContactSettings(siteContact)
      setSettings((current) => mergeSettings(current, saved))
      setMessage('Site contact settings saved.')
    } catch (saveError) {
      setError(errorMessage(saveError))
    }
  }

  const uploadLetterheadLogo = async (file?: File) => {
    if (!file) return
    setError('')
    setMessage('')
    try {
      const result = await adminRepository.uploadLetterheadLogo(file)
      setLetterheadLogo(result.public_url)
      setMessage('Company logo uploaded.')
    } catch (uploadError) {
      setError(errorMessage(uploadError))
    }
  }

  const removeLetterheadLogo = async () => {
    if (!confirm('Remove the uploaded company logo and restore the existing EdenPlay logo?')) return
    setError('')
    setMessage('')
    try {
      await adminRepository.removeLetterheadLogo()
      setLetterheadLogo('/edenplay-logo.jpeg')
      setMessage('Company logo removed. Existing logo restored.')
    } catch (removeError) {
      setError(errorMessage(removeError))
    }
  }

  const labelFor = (key: string) => key.split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
  const valueFor = (value: unknown) => typeof value === 'string' ? value : JSON.stringify(value)

  return <>
    <Heading title="Site Settings">Manage company details, contact information, social URLs and footer text.</Heading>
    {message && <Notice message={message} />}
    {error && <Notice message={error} error />}
    <section className="editor-panel">
      <p className="admin-kicker">Public Website Contact Details</p>
      <h2>Site Settings</h2>
      <form onSubmit={saveSiteContact}>
        <label>Company name<input value={siteContact.company_name} onChange={(event) => setSiteContact({ ...siteContact, company_name: event.target.value })} /></label>
        <div className="form-row">
          <label>Company description<input value={siteContact.company_description} onChange={(event) => setSiteContact({ ...siteContact, company_description: event.target.value })} /></label>
          <label>Coverage<input value={siteContact.coverage} onChange={(event) => setSiteContact({ ...siteContact, coverage: event.target.value })} /></label>
        </div>
        <label>Address<textarea rows={3} value={siteContact.address} onChange={(event) => setSiteContact({ ...siteContact, address: event.target.value })} /></label>
        <label>Corr. Add<textarea rows={2} value={siteContact.corr_add} onChange={(event) => setSiteContact({ ...siteContact, corr_add: event.target.value })} /></label>
        <div className="form-row">
          <label>Phone number<input value={siteContact.phone} onChange={(event) => setSiteContact({ ...siteContact, phone: event.target.value })} /></label>
          <label>WhatsApp number<input value={siteContact.whatsapp} onChange={(event) => setSiteContact({ ...siteContact, whatsapp: event.target.value })} /></label>
        </div>
        <div className="form-row">
          <label>Email address<input type="email" value={siteContact.email} onChange={(event) => setSiteContact({ ...siteContact, email: event.target.value })} /></label>
          <label>Website URL<input type="url" placeholder="https://" value={siteContact.website_url} onChange={(event) => setSiteContact({ ...siteContact, website_url: event.target.value })} /></label>
        </div>
        <button className="admin-primary" type="submit">Save Site Settings</button>
      </form>
    </section>
    <section className="editor-panel">
      <p className="admin-kicker">Company Letterhead Settings</p>
      <h2>Terms &amp; Conditions letterhead</h2>
      <div className="letterhead-admin-preview">
        <img src={letterheadLogo} alt="" onError={(event) => {
          if (event.currentTarget.src.endsWith('/edenplay-logo.jpeg')) event.currentTarget.hidden = true
          else setLetterheadLogo('/edenplay-logo.jpeg')
        }} />
        <div>
          <strong>{letterhead.company_name || 'EdenPlay'}</strong>
          <span>{letterhead.letterhead_tagline}</span>
        </div>
      </div>
      <label>Company logo<input type="file" accept="image/*" onChange={(event) => void uploadLetterheadLogo(event.target.files?.[0])} /></label>
      {letterheadLogo !== '/edenplay-logo.jpeg' && <button type="button" className="admin-secondary" onClick={() => void removeLetterheadLogo()}>Remove uploaded logo</button>}
      <form onSubmit={saveLetterhead}>
        <label>Company name<input value={letterhead.company_name} onChange={(event) => setLetterhead({ ...letterhead, company_name: event.target.value })} /></label>
        <label>Tagline<input value={letterhead.letterhead_tagline} onChange={(event) => setLetterhead({ ...letterhead, letterhead_tagline: event.target.value })} /></label>
        <label>Address<textarea rows={3} value={letterhead.address} onChange={(event) => setLetterhead({ ...letterhead, address: event.target.value })} /></label>
        <label>Corr. Add<textarea rows={2} value={letterhead.corr_add} onChange={(event) => setLetterhead({ ...letterhead, corr_add: event.target.value })} /></label>
        <div className="form-row">
          <label>Phone number<input value={letterhead.phone} onChange={(event) => setLetterhead({ ...letterhead, phone: event.target.value })} /></label>
          <label>Email address<input type="email" value={letterhead.email} onChange={(event) => setLetterhead({ ...letterhead, email: event.target.value })} /></label>
        </div>
        <label>Website URL<input type="url" value={letterhead.website_url} placeholder="https://" onChange={(event) => setLetterhead({ ...letterhead, website_url: event.target.value })} /></label>
        <button className="admin-primary" type="submit">Save Changes</button>
      </form>
    </section>
    <button className="admin-primary" type="button" onClick={() => setEditing({ setting_key: '', setting_value: '' })}>+ Add new</button>
    {editing && <form className="editor-panel" onSubmit={save}>
      <label>Setting key<input required value={editing.setting_key} onChange={(event) => setEditing({ ...editing, setting_key: event.target.value })} /></label>
      <label>Setting value<input value={editing.setting_value} onChange={(event) => setEditing({ ...editing, setting_value: event.target.value })} /></label>
      <FormActions label="Save setting" onCancel={() => setEditing(null)} />
    </form>}
    <div className="admin-table">
      {loading ? <p className="admin-muted">Loading site settings…</p>
        : settings.length ? settings.map((setting) => <div className="admin-row" key={setting.id}>
          <div><strong>{labelFor(setting.setting_key)}</strong><span>{valueFor(setting.setting_value)}</span><small>Key: {setting.setting_key}</small></div>
          <Actions onEdit={() => setEditing({ id: setting.id, setting_key: setting.setting_key, setting_value: valueFor(setting.setting_value) })} onDelete={() => void remove(setting.id)} />
        </div>) : <Empty label="site settings" />}
    </div>
    {!loading && <button className="admin-secondary" type="button" onClick={() => void load(true)}>Import missing source defaults</button>}
  </>
}

function Gallery() { const [projects, setProjects] = useState<ProjectRecord[]>([]); const [products, setProducts] = useState<ProductRecord[]>([]); const [error, setError] = useState(''); const [loading, setLoading] = useState(true); const load = () => { setLoading(true); return Promise.all([adminRepository.listProjects(), adminRepository.listProducts()]).then(([projectRows, productRows]) => { setProjects(projectRows); setProducts(productRows) }).catch((err) => setError(err.message)).finally(() => setLoading(false)) }; useEffect(() => { load() }, []); const remove = async (image: any, kind: 'project' | 'product') => { if (!confirm('Delete this image from Storage and the database?')) return; try { if (kind === 'project') await adminRepository.deleteProjectImage(image); else await adminRepository.deleteProductImage(image); await load() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } }; const images = [...projects.flatMap((row) => (row.project_images || []).map((image) => ({ ...image, parent: row.title, kind: 'project' as const }))), ...products.flatMap((row) => (row.product_images || []).map((image) => ({ ...image, parent: row.name, kind: 'product' as const })))]; return <><Heading title="Website Gallery">Review images linked to existing projects and products.</Heading>{error && <Notice message={error} error />}{loading ? <p className="admin-muted">Loading gallery…</p> : images.length ? <div className="gallery-admin-grid">{images.map((image) => <div className="gallery-admin-card" key={image.id}>{image.public_url && <img src={image.public_url} alt={image.alt_text} />}<div><strong>{image.parent}</strong><span>{image.alt_text || image.storage_path}</span><button type="button" onClick={() => remove(image, image.kind)}>Delete image</button></div></div>)}</div> : <Empty label="website images" />}<p className="admin-muted admin-gallery-note">New gallery images are added from the related Project or Product record so every file remains linked to its content.</p></> }

function CatalogImport() { const [preview, setPreview] = useState<StaticCatalogPreview | null>(null); const [loading, setLoading] = useState(false); const [running, setRunning] = useState(false); const [message, setMessage] = useState(''); const [error, setError] = useState(''); const showPreview = async () => { setLoading(true); setError(''); setMessage(''); try { setPreview(await adminRepository.previewStaticCatalog()) } catch (err) { setError(err instanceof Error ? err.message : String(err)) } finally { setLoading(false) } }; const run = async () => { if (!preview || !confirm('Confirm import? Existing Supabase records will be skipped and never overwritten.')) return; setRunning(true); setError(''); try { const result = await adminRepository.importStaticCatalog(); setMessage(`Import complete: ${result.productsAdded} products, ${result.projectsAdded} projects, ${result.servicesAdded} services and ${result.imagesAdded} image references added.`); setPreview(null) } catch (err) { setError(err instanceof Error ? err.message : String(err)) } finally { setRunning(false) } }; const group = (label: string, data: { total: number; toImport: string[]; skipped: string[] }) => <div className="import-preview-group"><strong>{label}: {data.total} found</strong><span>{data.toImport.length} to import · {data.skipped.length} skipped</span>{data.toImport.length > 0 && <small>To import: {data.toImport.join(', ')}</small>}{data.skipped.length > 0 && <small>Skipped (already in Supabase): {data.skipped.join(', ')}</small>}</div>; return <section className="catalog-import"><div className="catalog-import-header"><div><p className="admin-kicker">Safe one-time migration</p><strong>Import Existing Website Content</strong><span>Preview the static Services, Products and sample Projects before any database changes.</span></div><button className="admin-primary" type="button" onClick={showPreview} disabled={loading || running}>{loading ? 'Loading preview…' : 'Preview existing content'}</button></div>{preview && <div className="import-preview">{group('Services', preview.services)}{group('Products', preview.products)}{group('Projects', preview.projects)}<button className="admin-primary" type="button" onClick={run} disabled={running}>{running ? 'Importing…' : 'Confirm and import missing records'}</button></div>}{message && <Notice message={message} />}{error && <Notice message={error} error />}</section> }

function Dashboard() {
  const [section, setSection] = useState<AdminSection>('overview')
  const nav: Array<[AdminSection, string, 'grid' | 'folder' | 'box' | 'edit' | 'image' | 'settings']> = [
    ['overview', 'Overview', 'grid'],
    ['services', 'Our Services', 'settings'],
    ['projects', 'Projects', 'folder'],
    ['products', 'Products', 'box'],
    ['who-we-are', 'Who We Are', 'edit'],
    ['website-content', 'Website Content', 'edit'],
    ['homepage-banner', 'Homepage Banner', 'image'],
    ['site-settings', 'Site Settings', 'settings'],
    ['gallery', 'Website Gallery', 'image'],
  ]
  const logout = async () => { await adminRepository.signOut(); window.location.href = '/admin/login' }

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <a href="/" className="admin-brand">EdenPlay <span>ADMIN</span></a>
      <div className="admin-demo-badge">SUPABASE</div>
      <nav>{nav.map(([id, label, icon]) => <button className={section === id ? 'is-active' : ''} key={id} onClick={() => setSection(id)}><Icon name={icon} />{label}</button>)}</nav>
      <div className="admin-sidebar-footer">
        <a href="/">View public site <Icon name="arrow" /></a>
        <button onClick={logout}><Icon name="logout" />Log out</button>
      </div>
    </aside>
    <main className="admin-main">
      <header className="admin-topbar"><div><span>EdenPlay Admin</span><small>Protected content workspace</small></div><span className="admin-environment">Supabase connected</span></header>
      <div className="admin-content">
        {section === 'overview' && <Overview setSection={setSection} />}
        {section === 'services' && <Services />}
        {section === 'projects' && <Projects />}
        {section === 'products' && <Products />}
        {section === 'who-we-are' && <WhoWeAreAdmin />}
        {section === 'website-content' && <WebsiteContentAdmin />}
        {section === 'homepage-banner' && <HomepageBanner />}
        {section === 'site-settings' && <SiteSettings />}
        {section === 'gallery' && <Gallery />}
      </div>
    </main>
  </div>
}
export default function AdminApp() { const [checking, setChecking] = useState(true); const [authorised, setAuthorised] = useState(false); const loginPath = window.location.pathname === '/admin/login'; useEffect(() => { if (loginPath) { setChecking(false); return } adminRepository.getAdminSession().then(() => setAuthorised(true)).catch(() => { window.location.href = '/admin/login?error=unauthorised' }).finally(() => setChecking(false)) }, [loginPath]); if (loginPath) return <Login />; if (checking) return <main className="admin-login-page"><p className="admin-muted">Checking administrator access…</p></main>; return authorised ? <Dashboard /> : null }
