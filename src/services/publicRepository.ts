import type { Product, Project, Service } from '../data/catalog'
import { products as localProducts, services as localServicePresentation } from '../data/catalog'
import { requireSupabase, supabasePublishableKey, supabaseUrl } from './supabaseClient'

const edenPlayBrandText = (value: unknown): unknown => {
  if (typeof value === 'string') {
    return value
      .replace(/groundcraft\s*infra/gi, 'EdenPlay')
      .replace(/groundcraft/gi, 'EdenPlay')
      .replace(/GROUNDCRAFT\s+INFRA/gi, 'EdenPlay')
      .replace(/GroundCraft(?:\s+Infra)?/g, 'EdenPlay')
      .replace(/Groundcraft(?:\s+infra)?/g, 'EdenPlay')
  }
  if (Array.isArray(value)) return value.map(edenPlayBrandText)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, edenPlayBrandText(item)]))
  }
  return value
}

const imageUrl = (bucket: string, path: string) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://')) {
    const marker = `/storage/v1/object/public/${bucket}/`
    const markerIndex = path.indexOf(marker)
    if (markerIndex >= 0) {
      const storagePath = decodeURIComponent(path.slice(markerIndex + marker.length).split('?')[0])
      return requireSupabase().storage.from(bucket).getPublicUrl(storagePath).data.publicUrl
    }
    return path
  }
  if (path.startsWith('/')) return path
  const normalizedPath = path.startsWith(`${bucket}/`) ? path.slice(bucket.length + 1) : path
  return requireSupabase().storage.from(bucket).getPublicUrl(normalizedPath).data.publicUrl
}

export const publicRepository = {
  async sendEnquiry(input: { name: string; phone: string; email: string; interest: string; message: string; website?: string; startedAt: number; attachments?: File[] }) {
    const projectUrl = supabaseUrl
    const publishableKey = supabasePublishableKey
    if (!projectUrl || !publishableKey) throw new Error('Supabase configuration is unavailable.')
    const hasAttachments = Boolean(input.attachments?.length)
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), hasAttachments ? 120000 : 20000)
    try {
      const formPayload = {
        name: input.name,
        phone: input.phone,
        email: input.email,
        interested_in: input.interest,
        message: input.message,
        website: input.website,
        startedAt: input.startedAt,
      }
      const headers: Record<string, string> = {
        apikey: publishableKey,
        Authorization: `Bearer ${publishableKey}`,
      }
      let body: BodyInit
      if (hasAttachments) {
        const formData = new FormData()
        Object.entries(formPayload).forEach(([key, value]) => formData.append(key, String(value ?? '')))
        input.attachments?.forEach((file) => formData.append('attachments', file, file.name))
        body = formData
      } else {
        headers['Content-Type'] = 'application/json'
        body = JSON.stringify(formPayload)
      }
      const response = await fetch(`${projectUrl}/functions/v1/Send-enquiry`, {
        method: 'POST',
        headers,
        body,
        signal: controller.signal,
      })
      const raw = await response.text()
      let data: unknown = null
      if (raw) {
        try { data = JSON.parse(raw) } catch { data = null }
      }
      const payload = typeof data === 'object' && data !== null
        ? data as { success?: unknown; error?: unknown; message?: unknown; id?: unknown }
        : null
      if (!response.ok) {
        if (payload?.error) throw new Error(String(payload.error))
        if (payload?.message) throw new Error(String(payload.message))
        throw new Error(response.status === 500
          ? 'The enquiry service encountered a server error. Please try again later.'
          : 'Unable to send enquiry. Please try again shortly.')
      }
      if (payload?.success !== true) {
        throw new Error(payload?.error
          ? String(payload.error)
          : 'The email service did not confirm delivery. Please try again later.')
      }
      return payload
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new Error('The enquiry request timed out. Please try again.')
      }
      throw error instanceof Error ? error : new Error('Unable to send enquiry. Please try again.')
    } finally {
      window.clearTimeout(timeout)
    }
  },
  async services(): Promise<Service[]> {
    const { data, error } = await requireSupabase().from('services').select('*').eq('is_active', true).order('sort_order')
    if (error) throw error
    if (!data?.length) return localServicePresentation
    const catalogOrder = new Map(localServicePresentation.map((service, index) => [service.slug, index]))
    const orderedRows = [...data].sort((first, second) => {
      const firstOrder = catalogOrder.get(first.slug)
      const secondOrder = catalogOrder.get(second.slug)
      if (firstOrder !== undefined || secondOrder !== undefined) {
        return (firstOrder ?? Number.MAX_SAFE_INTEGER) - (secondOrder ?? Number.MAX_SAFE_INTEGER)
      }
      return first.sort_order - second.sort_order
    })
    return orderedRows.map((row, index) => {
      const presentation = localServicePresentation.find((item) => item.slug === row.slug)
      return { slug: row.slug, number: String(index + 1).padStart(2, '0'), title: row.name, text: row.description, image: presentation?.image || '', category: presentation?.category || 'sports' }
    })
  },
  async products(): Promise<Product[]> {
    const client = requireSupabase()
    const { data, error } = await client.from('products').select('*, product_images(*)').eq('is_published', true).order('created_at', { ascending: false })
    if (error) throw error
    if (!data?.length) return localProducts
    return data.map((row) => { const specs = typeof row.specifications === 'string' ? { specifications: row.specifications } : (row.specifications || {}); return { slug: row.slug, title: row.name, category: row.category === 'kids' ? 'kids' : 'sports', description: row.description, features: Array.isArray(specs.features) ? specs.features : [], applications: typeof specs.applications === 'string' ? specs.applications : '', specifications: typeof specs.specifications === 'string' ? specs.specifications : JSON.stringify(specs), images: (row.product_images ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order).map((image: { storage_path: string }) => imageUrl('product-images', image.storage_path)) } })
  },
  async projects(): Promise<Project[]> {
    const client = requireSupabase()
    const { data, error } = await client.from('projects').select('*, services(slug, name), project_images(*)').eq('is_published', true).order('created_at', { ascending: false })
    if (error) throw error
    if (!data?.length) return []
    const projects = data.map((row) => {
      const images = (row.project_images ?? [])
        .sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)
        .map((image: { storage_path: string }) => imageUrl('project-images', image.storage_path))
        .filter(Boolean)
      const cover = row.cover_image_path ? imageUrl('project-images', row.cover_image_path) : ''
      if (cover && !images.includes(cover)) images.unshift(cover)
      return { slug: row.slug, title: row.title, category: row.services?.name || 'Project', serviceSlug: row.services?.slug || '', sortOrder: row.sort_order ?? 0, location: row.location || '', description: row.description || '', images }
    })
    const serviceSlots = new Map<string, number[]>()
    projects.forEach((project, index) => {
      const slots = serviceSlots.get(project.serviceSlug) ?? []
      slots.push(index)
      serviceSlots.set(project.serviceSlug, slots)
    })
    for (const slots of serviceSlots.values()) {
      const ordered = slots.map((index) => projects[index]).sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
      slots.forEach((index, position) => { projects[index] = ordered[position] })
    }
    return projects
  },
  async content(sectionKey: string) { const { data, error } = await requireSupabase().from('site_content').select('*').eq('section_key', sectionKey).maybeSingle(); if (error) throw error; return data ? edenPlayBrandText({ ...data, image_url: data.image_path ? imageUrl('website-images', data.image_path) : '' }) as typeof data : null },
  async contentSections(sectionKeys: string[]) {
    if (!sectionKeys.length) return []
    const { data, error } = await requireSupabase().from('site_content').select('*').in('section_key', sectionKeys)
    if (error) throw error
    return (data ?? []).map((row) => edenPlayBrandText({
      ...row,
      image_url: row.image_path ? imageUrl('website-images', row.image_path) : '',
    }) as typeof row)
  },
  async homepageBanner() {
    const { data, error } = await requireSupabase().from('site_settings')
      .select('setting_value').eq('setting_key', 'homepage_banner_path').maybeSingle()
    if (error) throw error
    const value = data?.setting_value
    const path = typeof value === 'string'
      ? value
      : value && typeof value === 'object' && 'value' in value && typeof value.value === 'string'
        ? value.value
        : ''
    return path ? imageUrl('website-images', path) : null
  },
  async settings(): Promise<Record<string, unknown>> {
    const { data, error } = await requireSupabase().from('site_settings').select('setting_key, setting_value')
    if (error) throw error
    const values: Record<string, unknown> = {}
    for (const row of data ?? []) {
      if (row.setting_key === 'letterhead_tagline' || row.setting_key === 'letterhead_logo_path') continue
      const value = typeof row.setting_value === 'string'
        ? row.setting_value
        : row.setting_value && typeof row.setting_value === 'object' && 'value' in row.setting_value
          ? row.setting_value.value
          : row.setting_value
      const normalizedKey = row.setting_key.trim().toLowerCase() === 'corr. add' || row.setting_key.trim().toLowerCase() === 'corr_add'
        ? 'corr_add'
        : row.setting_key
      if (normalizedKey === 'corr_add' && normalizedKey in values && row.setting_key !== 'Corr. Add') continue
      values[normalizedKey] = edenPlayBrandText(value)
    }
    return values
  },
  async letterheadSettings(): Promise<Record<string, string>> {
    const { data, error } = await requireSupabase().from('company_letterhead_settings').select('setting_key, setting_value')
    if (error) throw error
    return Object.fromEntries((data ?? []).map((row) => {
      const value = typeof row.setting_value === 'string'
        ? row.setting_value
        : row.setting_value && typeof row.setting_value === 'object' && 'value' in row.setting_value && typeof row.setting_value.value === 'string'
          ? row.setting_value.value
          : ''
      const resolvedValue = row.setting_key === 'letterhead_logo_path'
        ? value ? imageUrl('website-images', value) : '/edenplay-logo.jpeg'
        : value
      return [row.setting_key, edenPlayBrandText(resolvedValue) as string]
    }))
  },
}
