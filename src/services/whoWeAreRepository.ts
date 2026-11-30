import { requireSupabase } from './supabaseClient'

export type WhoWeAreMemberType = 'founder' | 'co-founder' | 'professional'

export type WhoWeAreIntro = {
  id?: string
  section_key: string
  heading: string
  body: string
  details: string
  image_path: string | null
  image_url?: string
}

export type WhoWeAreMember = {
  id: string
  slug: string | null
  member_type: WhoWeAreMemberType
  name: string
  designation: string
  introduction: string
  qualifications: string
  areas_of_interest: string
  image_path: string | null
  image_url?: string
  sort_order: number
  is_published: boolean
  created_at: string
  updated_at: string
}

export type WhoWeArePublicContent = {
  intro: WhoWeAreIntro | null
  founders: WhoWeAreMember[]
  coFounders: WhoWeAreMember[]
  professionals: WhoWeAreMember[]
  source: 'supabase' | 'fallback'
  fallbackReason?: 'empty' | 'unavailable'
}

type WhoWeAreIntroRow = {
  id?: string
  section_key: string
  heading: string | null
  body: string | null
  details?: string | null
  image_path: string | null
}

type WhoWeAreMemberRow = {
  id: string
  slug: string | null
  member_type?: string | null
  person_type?: string | null
  name: string | null
  designation: string | null
  introduction?: string | null
  biography?: string | null
  qualifications?: string | null
  areas_of_interest?: string | null
  image_path: string | null
  sort_order?: number | null
  display_order?: number | null
  is_published: boolean
  created_at: string
  updated_at: string
}

export const whoWeAreDefaults = {
  intro: {
    section_key: 'who-we-are',
    heading: 'Who We Are',
    body: 'EdenPlay is a Bihar-based sports and recreational infrastructure company serving clients across India. Replace this text with the approved company story and values.',
    details: 'Detailed company description to be added when approved.',
    image_path: null,
  },
  members: [
    { slug: 'founder', member_type: 'founder', name: 'Founder Name', designation: 'Founder', introduction: 'Founder biography placeholder. Add approved details about the founder’s background, vision and leadership experience.', qualifications: '', areas_of_interest: '', sort_order: 0 },
    { slug: 'co-founder', member_type: 'co-founder', name: 'Co-Founder Name', designation: 'Co-Founder', introduction: 'Co-founder biography placeholder. Add approved details about the co-founder’s background and role.', qualifications: '', areas_of_interest: '', sort_order: 1 },
    { slug: 'engineer', member_type: 'professional', name: 'Name to be added', designation: 'Engineer', introduction: 'Approved engineer profile description to be added.', qualifications: '', areas_of_interest: '', sort_order: 2 },
    { slug: 'architect', member_type: 'professional', name: 'Name to be added', designation: 'Architect', introduction: 'Approved architect profile description to be added.', qualifications: '', areas_of_interest: '', sort_order: 3 },
    { slug: 'project-manager', member_type: 'professional', name: 'Name to be added', designation: 'Project Manager', introduction: 'Approved project manager profile description to be added.', qualifications: '', areas_of_interest: '', sort_order: 4 },
    { slug: 'site-supervisor', member_type: 'professional', name: 'Name to be added', designation: 'Site Supervisor', introduction: 'Approved site supervisor profile description to be added.', qualifications: '', areas_of_interest: '', sort_order: 5 },
    { slug: 'other-professional', member_type: 'professional', name: 'Name to be added', designation: 'Other Professional', introduction: 'Approved professional profile description to be added.', qualifications: '', areas_of_interest: '', sort_order: 6 },
  ] satisfies Array<Omit<WhoWeAreMember, 'id' | 'image_path' | 'image_url' | 'created_at' | 'updated_at' | 'is_published'>>,
}

const publicUrl = (path: string | null) => {
  if (!path) return ''
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) return path
  return requireSupabase().storage.from('website-images').getPublicUrl(path).data.publicUrl
}

const edenPlayBrandText = (value: string) => value
  .replace(/groundcraft\s*infra/gi, 'EdenPlay')
  .replace(/groundcraft/gi, 'EdenPlay')
  .replace(/GROUNDCRAFT\s+INFRA/gi, 'EdenPlay')
  .replace(/GroundCraft(?:\s+Infra)?/g, 'EdenPlay')
  .replace(/Groundcraft(?:\s+infra)?/g, 'EdenPlay')

const normalize = (value: string) => value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
const slugify = (value: string) => normalize(value).replace(/\s+/g, '-')

const mapIntro = (row: WhoWeAreIntroRow | null): WhoWeAreIntro | null => row ? {
  id: row.id,
  section_key: row.section_key,
  heading: edenPlayBrandText(row.heading || ''),
  body: edenPlayBrandText(row.body || ''),
  details: edenPlayBrandText(row.details || ''),
  image_path: row.image_path || null,
  image_url: publicUrl(row.image_path || null),
} : null

const getMemberType = (row: WhoWeAreMemberRow): WhoWeAreMemberType => {
  const memberType = row.member_type || row.person_type
  if (memberType === 'founder' || memberType === 'co-founder' || memberType === 'professional') return memberType
  const designation = normalize(row.designation || '')
  if (designation.includes('co founder')) return 'co-founder'
  if (designation.includes('founder')) return 'founder'
  return 'professional'
}

const mapMember = (row: WhoWeAreMemberRow): WhoWeAreMember => ({
  id: row.id,
  slug: row.slug || null,
  member_type: getMemberType(row),
  name: edenPlayBrandText(row.name || ''),
  designation: edenPlayBrandText(row.designation || ''),
  introduction: edenPlayBrandText(row.introduction || row.biography || ''),
  qualifications: edenPlayBrandText(row.qualifications || ''),
  areas_of_interest: edenPlayBrandText(row.areas_of_interest || ''),
  image_path: row.image_path || null,
  image_url: publicUrl(row.image_path || null),
  sort_order: row.sort_order ?? row.display_order ?? 0,
  is_published: row.is_published,
  created_at: row.created_at,
  updated_at: row.updated_at,
})

const fallbackMembers = (): WhoWeAreMember[] => whoWeAreDefaults.members.map((member) => ({
  ...member,
  id: `source-${member.slug}`,
  image_path: null,
  is_published: true,
  created_at: '',
  updated_at: '',
}))

export const whoWeAreRepository = {
  fallbackContent(fallbackReason: 'empty' | 'unavailable' = 'unavailable'): WhoWeArePublicContent {
    const members = fallbackMembers()
    return {
      intro: mapIntro(whoWeAreDefaults.intro),
      founders: members.filter((member) => member.member_type === 'founder'),
      coFounders: members.filter((member) => member.member_type === 'co-founder'),
      professionals: members.filter((member) => member.member_type === 'professional'),
      source: 'fallback',
      fallbackReason,
    }
  },

  async publicContent(): Promise<WhoWeArePublicContent> {
    const client = requireSupabase()
    const [introResult, memberResult] = await Promise.all([
      client.from('site_content').select('*').eq('section_key', 'who-we-are').maybeSingle(),
      client.from('team_members').select('*').eq('is_published', true).order('sort_order').order('created_at').order('id'),
    ])
    if (introResult.error) throw introResult.error
    if (memberResult.error) throw memberResult.error
    const members = (memberResult.data ?? []).map(mapMember)
    const seeded = Boolean(introResult.data?.who_we_are_seeded)
    const useMemberFallback = members.length === 0 && !seeded
    const fallback = this.fallbackContent('empty')
    const intro = mapIntro(introResult.data) || fallback.intro
    return {
      intro,
      founders: useMemberFallback ? fallback.founders : members.filter((member) => member.member_type === 'founder'),
      coFounders: useMemberFallback ? fallback.coFounders : members.filter((member) => member.member_type === 'co-founder'),
      professionals: useMemberFallback ? fallback.professionals : members.filter((member) => member.member_type === 'professional'),
      source: !introResult.data || useMemberFallback ? 'fallback' : 'supabase',
      fallbackReason: !introResult.data || useMemberFallback ? 'empty' : undefined,
    }
  },

  async seedDefaults() {
    const client = requireSupabase()
    const seedState = await client.from('site_content').select('who_we_are_seeded').eq('section_key', 'who-we-are').maybeSingle()
    if (seedState.error) throw seedState.error
    if (seedState.data?.who_we_are_seeded) return

    const intro = await client.from('site_content').upsert(
      { ...whoWeAreDefaults.intro, who_we_are_seeded: false },
      { onConflict: 'section_key', ignoreDuplicates: true },
    )
    if (intro.error) throw intro.error

    const existing = await client.from('team_members').select('slug, member_type, name, designation')
    if (existing.error) throw existing.error
    const toInsert = whoWeAreDefaults.members.filter((candidate) => !(existing.data ?? []).some((row) => {
      const designation = normalize(row.designation || '')
      return row.slug === candidate.slug ||
        row.member_type === candidate.member_type && designation.includes(normalize(candidate.designation)) ||
        normalize(row.name || '') === normalize(candidate.name) && designation === normalize(candidate.designation)
    })).map((member) => ({ ...member, is_published: true }))

    if (toInsert.length) {
      const members = await client.from('team_members').upsert(toInsert, { onConflict: 'slug', ignoreDuplicates: true })
      if (members.error) throw members.error
    }

    const savedState = await client.from('site_content').update({ who_we_are_seeded: true }).eq('section_key', 'who-we-are')
    if (savedState.error) throw savedState.error
  },

  async adminContent() {
    const client = requireSupabase()
    const [introResult, memberResult] = await Promise.all([
      client.from('site_content').select('id, section_key, heading, body, details, image_path').eq('section_key', 'who-we-are').maybeSingle(),
      client.from('team_members').select('*').order('sort_order').order('created_at').order('id'),
    ])
    if (introResult.error) throw introResult.error
    if (memberResult.error) throw memberResult.error
    return {
      intro: mapIntro(introResult.data),
      members: (memberResult.data ?? []).map(mapMember),
    }
  },

  async saveIntro(input: Omit<WhoWeAreIntro, 'id' | 'image_url'>) {
    const { data, error } = await requireSupabase().from('site_content').upsert(input, { onConflict: 'section_key' }).select('id, section_key, heading, body, details, image_path').single()
    if (error) throw error
    return mapIntro(data)
  },

  async saveMember(input: Omit<WhoWeAreMember, 'id' | 'image_url' | 'created_at' | 'updated_at'> & { id?: string }) {
    const client = requireSupabase()
    const id = input.id || crypto.randomUUID()
    const payload = {
      ...input,
      id,
      slug: input.slug || `${slugify(`${input.designation}-${input.name}`)}-${id.slice(0, 8)}`,
    }
    const query = input.id
      ? client.from('team_members').update(payload).eq('id', input.id)
      : client.from('team_members').insert(payload)
    const { data, error } = await query.select('*').single()
    if (error) throw error
    return mapMember(data)
  },

  async uploadImage(file: File, folder: string) {
    const path = `who-we-are/${folder}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, '-')}`
    const { error } = await requireSupabase().storage.from('website-images').upload(path, file, { upsert: false, contentType: file.type })
    if (error) throw error
    return path
  },

  async deleteMember(id: string) {
    const { error } = await requireSupabase().from('team_members').delete().eq('id', id)
    if (error) throw error
  },

  async setMemberActive(id: string, isActive: boolean) {
    const { error } = await requireSupabase().from('team_members').update({ is_published: isActive }).eq('id', id)
    if (error) throw error
  },

  async reorderMembers(members: WhoWeAreMember[]) {
    const client = requireSupabase()
    for (const [sort_order, member] of members.entries()) {
      const { error } = await client.from('team_members').update({ sort_order }).eq('id', member.id)
      if (error) throw error
    }
  },
}
