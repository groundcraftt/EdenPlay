import type { User } from '@supabase/supabase-js'
import { products as staticProducts, sampleProjects as staticProjects, services as staticServices } from '../data/catalog'
import { companyLetterheadDefaults, siteSettingsDefaults, websiteContentDefaults } from '../data/websiteContent'
import { requireSupabase } from './supabaseClient'

export type AdminSection = 'overview' | 'services' | 'projects' | 'products' | 'who-we-are' | 'website-content' | 'site-settings' | 'homepage-banner' | 'gallery'
export type AdminMetrics = { projects: number; products: number; projectImages: number; productImages: number }
export type ProjectImage = { id: string; project_id: string; storage_path: string; caption: string; alt_text: string; sort_order: number; created_at: string; public_url?: string }
export type ProductImage = { id: string; product_id: string; storage_path: string; caption: string; alt_text: string; sort_order: number; public_url?: string }
export type ProjectRecord = { id: string; service_id: string; title: string; slug: string; description: string; location: string; cover_image_path: string | null; is_published: boolean; sort_order: number; created_at: string; updated_at: string; project_images?: ProjectImage[] }
export type ProductRecord = { id: string; name: string; slug: string; category: string; description: string; specifications: Record<string, unknown>; is_published: boolean; created_at: string; updated_at: string; product_images?: ProductImage[] }
export type ServiceRecord = { id: string; name: string; slug: string; description: string; sort_order: number; is_active: boolean }
export type StaticCatalogPreview = { services: { total: number; toImport: string[]; skipped: string[] }; products: { total: number; toImport: string[]; skipped: string[] }; projects: { total: number; toImport: string[]; skipped: string[] } }

const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
const HOMEPAGE_BANNER_SETTING_KEY = 'homepage_banner_path'
const WEBSITE_IMAGES_BUCKET = 'website-images'
const MAX_HOMEPAGE_BANNER_SIZE = 10 * 1024 * 1024
const SITE_CORR_ADD_KEY = 'Corr. Add'

function siteSettingKey(key: string) {
  return key.trim().toLowerCase() === 'corr. add' || key.trim().toLowerCase() === 'corr_add'
    ? SITE_CORR_ADD_KEY
    : key
}

function settingString(value: unknown) {
  if (typeof value === 'string') return value
  if (value && typeof value === 'object' && 'value' in value && typeof value.value === 'string') return value.value
  return ''
}

async function nextProjectSortOrder(serviceId: string) {
  const { data, error } = await requireSupabase().from('projects').select('sort_order')
    .eq('service_id', serviceId).order('sort_order', { ascending: false }).limit(1).maybeSingle()
  if (error) throw error
  return (data?.sort_order ?? -1) + 1
}
const publicUrl = (bucket: string, path: string) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const marker = `/storage/v1/object/public/${bucket}/`
    const markerIndex = path.indexOf(marker)
    if (markerIndex >= 0) return requireSupabase().storage.from(bucket).getPublicUrl(decodeURIComponent(path.slice(markerIndex + marker.length).split('?')[0])).data.publicUrl
    return path
  }
  if (path.startsWith('/')) return path
  const normalizedPath = path.startsWith(`${bucket}/`) ? path.slice(bucket.length + 1) : path
  return requireSupabase().storage.from(bucket).getPublicUrl(normalizedPath).data.publicUrl
}

async function assertAdmin(user: User | null) {
  if (!user) throw new Error('Please sign in.')
  const { data, error } = await requireSupabase().from('profiles').select('role').eq('id', user.id).maybeSingle()
  if (error) throw formatSupabaseError(error, 'Role lookup failed')
  if (data?.role !== 'admin') throw new Error('Access denied: this account is not an admin in public.profiles.')
}

function formatSupabaseError(error: unknown, prefix: string) {
  const value = error && typeof error === 'object'
    ? error as { message?: unknown; details?: unknown; hint?: unknown; code?: unknown; status?: unknown }
    : { message: error }
  const parts = [value.message, value.details, value.hint]
    .filter((part): part is string => typeof part === 'string' && Boolean(part.trim()))
  if (!parts.length) {
    try {
      parts.push(JSON.stringify(error) || 'Unable to serialize database error details.')
    } catch {
      parts.push('Unable to serialize database error details.')
    }
  }
  if (value.code) parts.push(`code ${String(value.code)}`)
  if (value.status) parts.push(`status ${String(value.status)}`)
  return new Error(`${prefix}: ${parts.join(' — ')}`)
}

async function addImages<T extends { id: string }>(rows: T[], table: 'project_images' | 'product_images', foreignKey: 'project_id' | 'product_id') {
  if (!rows.length) return rows
  const client = requireSupabase()
  const { data, error } = await client.from(table).select('*').in(foreignKey, rows.map((row) => row.id)).order('sort_order')
  if (error) throw error
  const bucket = table === 'project_images' ? 'project-images' : 'product-images'
  return rows.map((row) => ({ ...row, [table]: (data ?? []).filter((image) => image[foreignKey] === row.id).map((image) => ({ ...image, public_url: publicUrl(bucket, image.storage_path) })) }))
}

export const adminRepository = {
  async signIn(email: string, password: string) {
    const client = requireSupabase()
    const { data, error } = await client.auth.signInWithPassword({ email: email.trim(), password })
    if (error) throw formatSupabaseError(error, 'Supabase sign-in failed')
    try { await assertAdmin(data.user) } catch (error) { await client.auth.signOut(); throw error }
  },
  async signOut() { await requireSupabase().auth.signOut() },
  async getAdminSession() {
    const client = requireSupabase()
    const { data, error } = await client.auth.getUser()
    if (error) throw formatSupabaseError(error, 'Invalid or expired Supabase session')
    if (!data.user) throw new Error('No active Supabase session. Please sign in.')
    try {
      await assertAdmin(data.user)
    } catch (sessionError) {
      await client.auth.signOut()
      throw sessionError
    }
    const { data: sessionData } = await client.auth.getSession()
    if (!sessionData.session) throw new Error('No active Supabase session. Please sign in.')
    return sessionData.session
  },
  async metrics(): Promise<AdminMetrics> {
    const client = requireSupabase()
    const results = await Promise.all([
      client.from('projects').select('id', { count: 'exact', head: true }), client.from('products').select('id', { count: 'exact', head: true }),
      client.from('project_images').select('id', { count: 'exact', head: true }), client.from('product_images').select('id', { count: 'exact', head: true }),
    ])
    const failure = results.find((result) => result.error)
    if (failure?.error) throw failure.error
    return { projects: results[0].count ?? 0, products: results[1].count ?? 0, projectImages: results[2].count ?? 0, productImages: results[3].count ?? 0 }
  },
  async previewStaticCatalog(): Promise<StaticCatalogPreview> {
    const client = requireSupabase()
    const [serviceRows, productRows, projectRows] = await Promise.all([
      client.from('services').select('slug'), client.from('products').select('slug'), client.from('projects').select('slug'),
    ])
    const failure = [serviceRows, productRows, projectRows].find((result) => result.error)
    if (failure?.error) throw failure.error
    const split = (source: Array<{ slug: string; title: string }>, existing: Array<{ slug: string }> | null | undefined) => { const known = new Set((existing ?? []).map((row) => row.slug)); return { total: source.length, toImport: source.filter((row) => !known.has(row.slug)).map((row) => row.title), skipped: source.filter((row) => known.has(row.slug)).map((row) => row.title) } }
    return { services: split(staticServices.map((row) => ({ slug: row.slug, title: row.title })), serviceRows.data), products: split(staticProducts.map((row) => ({ slug: row.slug, title: row.title })), productRows.data), projects: split(staticProjects.map((row) => ({ slug: row.slug, title: row.title })), projectRows.data) }
  },
  async importStaticCatalog() {
    const client = requireSupabase(); let servicesAdded = 0; let projectsAdded = 0; let productsAdded = 0; let imagesAdded = 0
    const serviceIds = new Map<string, string>()
    for (const service of staticServices) {
      const existing = await client.from('services').select('id').eq('slug', service.slug).maybeSingle()
      if (existing.error) throw existing.error
      if (existing.data?.id) { serviceIds.set(service.slug, existing.data.id); continue }
      const inserted = await client.from('services').insert({ name: service.title, slug: service.slug, description: service.text, sort_order: Number(service.number), is_active: true }).select('id').single()
      if (inserted.error) throw inserted.error
      serviceIds.set(service.slug, inserted.data.id); servicesAdded += 1
    }
    for (const product of staticProducts) {
      const existing = await client.from('products').select('id').eq('slug', product.slug).maybeSingle()
      if (existing.error) throw existing.error
      if (existing.data?.id) continue
      const inserted = await client.from('products').insert({ name: product.title, slug: product.slug, category: product.category, description: product.description, specifications: { features: product.features, applications: product.applications, specifications: product.specifications }, is_published: true }).select('id').single()
      if (inserted.error) throw inserted.error
      const imageRows = product.images.map((storage_path, index) => ({ product_id: inserted.data.id, storage_path, alt_text: product.title, sort_order: index }))
      if (imageRows.length) { const imageInsert = await client.from('product_images').insert(imageRows); if (imageInsert.error) throw imageInsert.error; imagesAdded += imageRows.length }
      productsAdded += 1
    }
    for (const project of staticProjects) {
      const existing = await client.from('projects').select('id').eq('slug', project.slug).maybeSingle()
      if (existing.error) throw existing.error
      if (existing.data?.id) continue
      const serviceId = serviceIds.get(project.serviceSlug)
      if (!serviceId) continue
      const inserted = await client.from('projects').insert({ title: project.title, slug: project.slug, service_id: serviceId, description: '', location: project.location, is_published: false, sort_order: await nextProjectSortOrder(serviceId) }).select('id').single()
      if (inserted.error) throw inserted.error
      const imageRows = project.images.map((storage_path, index) => ({ project_id: inserted.data.id, storage_path, alt_text: project.title, sort_order: index }))
      if (imageRows.length) { const imageInsert = await client.from('project_images').insert(imageRows); if (imageInsert.error) throw imageInsert.error; imagesAdded += imageRows.length }
      projectsAdded += 1
    }
    return { servicesAdded, projectsAdded, productsAdded, imagesAdded }
  },
  async listServices(): Promise<ServiceRecord[]> { const { data, error } = await requireSupabase().from('services').select('*').order('sort_order'); if (error) throw error; return data ?? [] },
  async saveService(input: Partial<ServiceRecord> & Pick<ServiceRecord, 'name'>) {
    const payload = { ...input, slug: input.slug || slugify(input.name), description: input.description ?? '', sort_order: input.sort_order ?? 0, is_active: input.is_active ?? true }
    const query = input.id ? requireSupabase().from('services').update(payload).eq('id', input.id) : requireSupabase().from('services').insert(payload)
    const { data, error } = await query.select().single(); if (error) throw error; return data as ServiceRecord
  },
  async deleteService(id: string) { const { error } = await requireSupabase().from('services').delete().eq('id', id); if (error) throw error },
  async listProjects(): Promise<ProjectRecord[]> { const { data, error } = await requireSupabase().from('projects').select('*').order('created_at', { ascending: false }); if (error) throw error; return addImages(data ?? [], 'project_images', 'project_id') as Promise<ProjectRecord[]> },
  async saveProject(input: Partial<ProjectRecord> & Pick<ProjectRecord, 'title' | 'service_id'>) {
    const payload = { ...input, slug: input.slug || slugify(input.title), description: input.description ?? '', location: input.location ?? '' }
    delete (payload as Partial<ProjectRecord>).project_images
    const client = requireSupabase()
    if (input.id) {
      const { data: current, error } = await client.from('projects').select('service_id').eq('id', input.id).single()
      if (error) throw error
      if (current.service_id !== input.service_id) payload.sort_order = await nextProjectSortOrder(input.service_id)
    } else {
      payload.sort_order = await nextProjectSortOrder(input.service_id)
    }
    const query = input.id ? client.from('projects').update(payload).eq('id', input.id) : client.from('projects').insert(payload)
    const { data, error } = await query.select().single(); if (error) throw error; return data as ProjectRecord
  },
  async setProjectPosition(serviceId: string, projectId: string, position: number) {
    if (!Number.isInteger(position) || position < 1) throw new Error('Project position must be a positive whole number.')
    const client = requireSupabase()
    const { data, error } = await client.from('projects').select('id, sort_order, created_at')
      .eq('service_id', serviceId).order('sort_order').order('created_at', { ascending: false })
    if (error) throw formatSupabaseError(error, 'Unable to load project positions')
    const serviceProjects = data ?? []
    if (position > serviceProjects.length) throw new Error(`Choose a position from 1 to ${serviceProjects.length}.`)
    const currentIndex = serviceProjects.findIndex((project) => project.id === projectId)
    if (currentIndex < 0) throw new Error('The selected project could not be found in this service.')
    const [selectedProject] = serviceProjects.splice(currentIndex, 1)
    serviceProjects.splice(position - 1, 0, selectedProject)
    for (const [sortOrder, project] of serviceProjects.entries()) {
      const { error: updateError } = await client.from('projects').update({ sort_order: sortOrder })
        .eq('id', project.id).eq('service_id', serviceId)
      if (updateError) throw formatSupabaseError(updateError, 'Unable to save project positions')
    }
  },
  async deleteProject(id: string) { const { error } = await requireSupabase().from('projects').delete().eq('id', id); if (error) throw error },
  async uploadProjectImage(projectId: string, file: File) { return uploadImage('project-images', 'project_images', 'project_id', projectId, file) },
  async deleteProjectImage(image: ProjectImage) { await deleteImage('project-images', 'project_images', image) },
  async setProjectImagePosition(projectId: string, imageId: string, position: number) {
    if (!Number.isInteger(position) || position < 1 || position > 5) throw new Error('Image position must be between 1 and 5.')
    const client = requireSupabase()
    const { data: images, error: listError } = await client.from('project_images')
      .select('id, storage_path, sort_order, created_at')
      .eq('project_id', projectId)
      .order('sort_order')
      .order('created_at')
    if (listError) throw formatSupabaseError(listError, 'Unable to load project image positions')
    const currentImages = images ?? []
    if (position > currentImages.length) throw new Error(`Choose a position from 1 to ${currentImages.length}.`)
    const currentIndex = currentImages.findIndex((image) => image.id === imageId)
    if (currentIndex < 0) throw new Error('The selected project image could not be found.')
    const [selectedImage] = currentImages.splice(currentIndex, 1)
    currentImages.splice(position - 1, 0, selectedImage)
    for (const [sortOrder, image] of currentImages.entries()) {
      const { error } = await client.from('project_images').update({ sort_order: sortOrder }).eq('id', image.id).eq('project_id', projectId)
      if (error) throw formatSupabaseError(error, 'Unable to save project image positions')
    }
    if (currentImages.length) {
      const { error: coverUpdateError } = await client.from('projects')
        .update({ cover_image_path: currentImages[0].storage_path })
        .eq('id', projectId)
      if (coverUpdateError) throw formatSupabaseError(coverUpdateError, 'Unable to update project cover')
    }
  },
  async listProducts(): Promise<ProductRecord[]> { const { data, error } = await requireSupabase().from('products').select('*').order('created_at', { ascending: false }); if (error) throw error; return addImages(data ?? [], 'product_images', 'product_id') as Promise<ProductRecord[]> },
  async saveProduct(input: Partial<ProductRecord> & Pick<ProductRecord, 'name' | 'category'>) {
    const payload = { ...input, slug: input.slug || slugify(input.name), description: input.description ?? '', specifications: input.specifications ?? {} }
    delete (payload as Partial<ProductRecord>).product_images
    const query = input.id ? requireSupabase().from('products').update(payload).eq('id', input.id) : requireSupabase().from('products').insert(payload)
    const { data, error } = await query.select().single(); if (error) throw error; return data as ProductRecord
  },
  async deleteProduct(id: string) { const { error } = await requireSupabase().from('products').delete().eq('id', id); if (error) throw error },
  async uploadProductImage(productId: string, file: File) { return uploadImage('product-images', 'product_images', 'product_id', productId, file) },
  async deleteProductImage(image: ProductImage) { await deleteImage('product-images', 'product_images', image) },
  async importWebsiteContentDefaults() {
    const rows = websiteContentDefaults.map(({ section_key, heading, body }) => ({ section_key, heading, body }))
    const { data, error } = await requireSupabase().from('site_content').upsert(rows, { onConflict: 'section_key', ignoreDuplicates: true }).select('section_key')
    if (error) throw error
    return data?.length ?? 0
  },
  async listWebsiteContent() {
    const keys = websiteContentDefaults.map((row) => row.section_key)
    const { data, error } = await requireSupabase().from('site_content').select('id, section_key, heading, body, image_path, updated_at').in('section_key', keys).order('section_key')
    if (error) throw error
    return data ?? []
  },
  async saveWebsiteContent(id: string, input: { heading: string; body: string }) {
    const { data, error } = await requireSupabase().from('site_content').update(input).eq('id', id).select('id, section_key, heading, body, image_path, updated_at').single()
    if (error) throw error
    return data
  },
  async getSettings() {
    const { data, error } = await requireSupabase().from('site_settings').select('*').order('setting_key')
    if (error) throw formatSupabaseError(error, 'Unable to load site settings')
    const rows = data ?? []
    const corrRows = rows.filter((row) => siteSettingKey(row.setting_key) === SITE_CORR_ADD_KEY)
    if (corrRows.length > 1) {
      const preferred = corrRows.find((row) => row.setting_key === SITE_CORR_ADD_KEY) ?? corrRows[0]
      return [...rows.filter((row) => siteSettingKey(row.setting_key) !== SITE_CORR_ADD_KEY), preferred]
        .sort((a, b) => a.setting_key.localeCompare(b.setting_key))
    }
    return rows
  },
  async getLetterheadSettings() {
    const { data, error } = await requireSupabase().from('company_letterhead_settings').select('setting_key, setting_value')
    if (error) throw formatSupabaseError(error, 'Unable to load company letterhead settings')
    const values = { ...companyLetterheadDefaults }
    for (const row of data ?? []) {
      const value = settingString(row.setting_value)
      if (row.setting_key === 'letterhead_logo_path') {
        values.letterhead_logo_path = value && value !== '/edenplay-logo.jpeg'
          ? publicUrl(WEBSITE_IMAGES_BUCKET, value)
          : companyLetterheadDefaults.letterhead_logo_path
      } else {
        values[row.setting_key] = value
      }
    }
    return values
  },
  async saveSiteContactSettings(values: Record<string, string>) {
    const rows = Object.entries(values).map(([setting_key, setting_value]) => ({
      setting_key: siteSettingKey(setting_key),
      setting_value,
    }))
    const { data, error } = await requireSupabase().from('site_settings')
      .upsert(rows, { onConflict: 'setting_key' }).select('*')
    if (error) throw formatSupabaseError(error, 'Unable to save site contact settings')
    if (!data || data.length !== rows.length) throw new Error('Supabase did not confirm all site contact settings were saved.')
    return data
  },
  async saveLetterheadSettings(values: Record<string, string>) {
    const rows = Object.entries(values).map(([setting_key, setting_value]) => ({ setting_key, setting_value }))
    const { data, error } = await requireSupabase().from('company_letterhead_settings')
      .upsert(rows, { onConflict: 'setting_key' }).select('*')
    if (error) throw formatSupabaseError(error, 'Unable to save company letterhead settings')
    if (!data || data.length !== rows.length) throw new Error('Supabase did not confirm all company letterhead settings were saved.')
    return data
  },
  async checkHomepageBannerBucket() {
    const { error } = await requireSupabase().storage.from(WEBSITE_IMAGES_BUCKET).list('homepage', { limit: 1 })
    if (error) throw formatSupabaseError(error, 'Unable to access the existing website-images bucket')
  },
  async getHomepageBanner() {
    const { data, error } = await requireSupabase().from('site_settings')
      .select('setting_value').eq('setting_key', HOMEPAGE_BANNER_SETTING_KEY).maybeSingle()
    if (error) throw formatSupabaseError(error, 'Unable to load the active homepage banner')
    const path = settingString(data?.setting_value)
    return path ? { path, public_url: publicUrl(WEBSITE_IMAGES_BUCKET, path) } : null
  },
  async uploadHomepageBanner(file: File) {
    const allowedTypes: Record<string, string> = {
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
    }
    const extension = file.name.split('.').pop()?.toLowerCase() || ''
    const contentType = allowedTypes[extension]
    if (!contentType || (file.type && file.type.toLowerCase() !== contentType)) {
      throw new Error('Choose a JPG, JPEG, PNG or WEBP image.')
    }
    if (file.size === 0 || file.size > MAX_HOMEPAGE_BANNER_SIZE) {
      throw new Error('Homepage banner must be a non-empty image no larger than 10 MB.')
    }

    await adminRepository.checkHomepageBannerBucket()
    const storedExtension = extension === 'jpeg' ? 'jpg' : extension
    const path = `homepage/banner-${crypto.randomUUID()}.${storedExtension}`
    const { error } = await requireSupabase().storage.from(WEBSITE_IMAGES_BUCKET)
      .upload(path, file, { upsert: false, contentType, cacheControl: '3600' })
    if (error) throw formatSupabaseError(error, 'Homepage banner upload failed')
    return { path, public_url: publicUrl(WEBSITE_IMAGES_BUCKET, path) }
  },
  async publishHomepageBanner(path: string) {
    if (!path.startsWith('homepage/banner-')) throw new Error('Invalid homepage banner storage path.')
    const client = requireSupabase()
    const { data: current, error: currentError } = await client.from('site_settings')
      .select('setting_value').eq('setting_key', HOMEPAGE_BANNER_SETTING_KEY).maybeSingle()
    if (currentError) throw formatSupabaseError(currentError, 'Unable to verify the current homepage banner')

    const { error } = await client.from('site_settings').upsert({
      setting_key: HOMEPAGE_BANNER_SETTING_KEY,
      setting_value: path,
    }, { onConflict: 'setting_key' })
    if (error) throw formatSupabaseError(error, 'Homepage banner publish failed')

    const previousPath = settingString(current?.setting_value)
    let cleanupWarning = ''
    if (previousPath.startsWith('homepage/') && previousPath !== path) {
      const { error: removeError } = await client.storage.from(WEBSITE_IMAGES_BUCKET).remove([previousPath])
      if (removeError) cleanupWarning = formatSupabaseError(removeError, 'Previous banner cleanup failed').message
    }
    return { path, public_url: publicUrl(WEBSITE_IMAGES_BUCKET, path), cleanupWarning }
  },
  async discardHomepageBanner(path: string) {
    if (!path.startsWith('homepage/banner-')) throw new Error('Invalid homepage banner storage path.')
    const { error } = await requireSupabase().storage.from(WEBSITE_IMAGES_BUCKET).remove([path])
    if (error) throw formatSupabaseError(error, 'Unable to discard the uploaded homepage banner')
  },
  async importSiteSettingsDefaults() {
    const rows = Object.entries(siteSettingsDefaults).map(([setting_key, setting_value]) => ({ setting_key: siteSettingKey(setting_key), setting_value }))
    const { data, error } = await requireSupabase().from('site_settings').upsert(rows, { onConflict: 'setting_key', ignoreDuplicates: true }).select('setting_key')
    if (error) throw formatSupabaseError(error, 'Unable to import site settings defaults')
    return data?.length ?? 0
  },
  async saveSetting(settingKey: string, settingValue: unknown) {
    const { data, error } = await requireSupabase().from('site_settings')
      .upsert({ setting_key: siteSettingKey(settingKey), setting_value: settingValue }, { onConflict: 'setting_key' })
      .select('*').single()
    if (error) throw formatSupabaseError(error, 'Unable to save site setting')
    return data
  },
  async uploadLetterheadLogo(file: File) {
    const path = `letterhead/logo-${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
    const client = requireSupabase()
    const uploaded = await client.storage.from('website-images').upload(path, file, { upsert: false, contentType: file.type })
    if (uploaded.error) throw uploaded.error
    const existing = await client.from('company_letterhead_settings').select('setting_value').eq('setting_key', 'letterhead_logo_path').maybeSingle()
    if (existing.error) { await client.storage.from('website-images').remove([path]); throw existing.error }
    const saved = await client.from('company_letterhead_settings').upsert({ setting_key: 'letterhead_logo_path', setting_value: path }, { onConflict: 'setting_key' })
    if (saved.error) { await client.storage.from('website-images').remove([path]); throw saved.error }
    const oldValue = existing.data?.setting_value
    const oldPath = typeof oldValue === 'string' ? oldValue : (oldValue as { value?: string } | null)?.value
    if (oldPath && oldPath !== path && oldPath.startsWith('letterhead/')) await client.storage.from('website-images').remove([oldPath])
    return { path, public_url: publicUrl('website-images', path) }
  },
  async removeLetterheadLogo() {
    const client = requireSupabase()
    const existing = await client.from('company_letterhead_settings').select('setting_value').eq('setting_key', 'letterhead_logo_path').maybeSingle()
    if (existing.error) throw existing.error
    const oldValue = existing.data?.setting_value
    const oldPath = typeof oldValue === 'string' ? oldValue : (oldValue as { value?: string } | null)?.value
    const saved = await client.from('company_letterhead_settings').upsert({ setting_key: 'letterhead_logo_path', setting_value: '/edenplay-logo.jpeg' }, { onConflict: 'setting_key' })
    if (saved.error) throw saved.error
    if (oldPath && oldPath.startsWith('letterhead/')) await client.storage.from('website-images').remove([oldPath])
  },
  async deleteSetting(id: string) {
    const { error } = await requireSupabase().from('site_settings').delete().eq('id', id)
    if (error) throw formatSupabaseError(error, 'Unable to delete site setting')
  },
}

async function uploadImage(bucket: string, table: 'project_images' | 'product_images', foreignKey: 'project_id' | 'product_id', parentId: string, file: File) {
  if (table === 'project_images') {
    const client = requireSupabase()
    const existingCount = await client.from(table).select('id', { count: 'exact', head: true }).eq(foreignKey, parentId)
    if (existingCount.error) throw existingCount.error
    if ((existingCount.count ?? 0) >= 5) throw new Error('Maximum 5 project images allowed.')
  }
  const path = `${parentId}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
  const client = requireSupabase()
  const uploaded = await client.storage.from(bucket).upload(path, file, { upsert: false, contentType: file.type })
  if (uploaded.error) throw uploaded.error
  let sortOrder = 0
  if (table === 'project_images') {
    const existing = await client.from(table).select('sort_order').eq(foreignKey, parentId).order('sort_order', { ascending: false }).limit(1).maybeSingle()
    if (existing.error) { await client.storage.from(bucket).remove([path]); throw existing.error }
    sortOrder = (existing.data?.sort_order ?? -1) + 1
  }
  const inserted = await client.from(table).insert({ [foreignKey]: parentId, storage_path: path, alt_text: file.name, sort_order: sortOrder }).select().single()
  if (inserted.error) { await client.storage.from(bucket).remove([path]); throw inserted.error }
  if (table === 'project_images') {
    await client.from('projects').update({ cover_image_path: path }).eq('id', parentId).is('cover_image_path', null)
  }
  return { ...inserted.data, public_url: publicUrl(bucket, path) }
}

async function deleteImage(bucket: string, table: 'project_images' | 'product_images', image: ProjectImage | ProductImage) {
  const client = requireSupabase()
  const removed = image.storage_path.startsWith('http://') || image.storage_path.startsWith('https://') || image.storage_path.startsWith('/') ? { error: null } : await client.storage.from(bucket).remove([image.storage_path]); if (removed.error) throw removed.error
  const { error } = await client.from(table).delete().eq('id', image.id); if (error) throw error
}
