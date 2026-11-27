import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  whoWeAreRepository,
  type WhoWeAreIntro,
  type WhoWeAreMember,
  type WhoWeAreMemberType,
} from './services/whoWeAreRepository'

type MemberDraft = {
  id?: string
  slug: string | null
  member_type: WhoWeAreMemberType
  name: string
  designation: string
  introduction: string
  qualifications: string
  areas_of_interest: string
  image_path: string | null
  sort_order: number
  is_published: boolean
}

const emptyIntro = (): WhoWeAreIntro => ({
  section_key: 'who-we-are',
  heading: '',
  body: '',
  details: '',
  image_path: null,
})

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) return error.message
  if (error && typeof error === 'object') {
    const message = 'message' in error && typeof error.message === 'string' ? error.message.trim() : ''
    const details = 'details' in error && typeof error.details === 'string' ? error.details.trim() : ''
    const hint = 'hint' in error && typeof error.hint === 'string' ? error.hint.trim() : ''
    const parts = [message, details, hint].filter(Boolean)
    if (parts.length) return parts.join(' ')
  }
  return String(error)
}

export default function WhoWeAreAdmin() {
  const [intro, setIntro] = useState<WhoWeAreIntro>(emptyIntro())
  const [members, setMembers] = useState<WhoWeAreMember[]>([])
  const [loading, setLoading] = useState(true)
  const [introEditing, setIntroEditing] = useState(false)
  const [introPhoto, setIntroPhoto] = useState<File | null>(null)
  const [memberDraft, setMemberDraft] = useState<MemberDraft | null>(null)
  const [memberPhoto, setMemberPhoto] = useState<File | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const load = async (seed = false) => {
    setLoading(true)
    setError('')
    try {
      if (seed) await whoWeAreRepository.seedDefaults()
      const data = await whoWeAreRepository.adminContent()
      setIntro(data.intro || emptyIntro())
      setMembers(data.members)
    } catch (loadError) {
      setError(getErrorMessage(loadError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { void load(true) }, [])

  const saveIntro = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      const imagePath = introPhoto
        ? await whoWeAreRepository.uploadImage(introPhoto, 'company')
        : intro.image_path
      const saved = await whoWeAreRepository.saveIntro({
        section_key: 'who-we-are',
        heading: intro.heading,
        body: intro.body,
        details: intro.details,
        image_path: imagePath,
      })
      if (saved) setIntro(saved)
      setIntroPhoto(null)
      setIntroEditing(false)
      setMessage('Company introduction saved.')
      await load()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    }
  }

  const startNewMember = () => {
    const professionals = members.filter((member) => member.member_type === 'professional')
    setMemberDraft({
      slug: null,
      member_type: 'professional',
      name: '',
      designation: '',
      introduction: '',
      qualifications: '',
      areas_of_interest: '',
      image_path: null,
      sort_order: professionals.length ? Math.max(...professionals.map((member) => member.sort_order)) + 1 : 0,
      is_published: true,
    })
    setMemberPhoto(null)
    setError('')
  }

  const editMember = (member: WhoWeAreMember) => {
    setMemberDraft({
      id: member.id,
      slug: member.slug,
      member_type: member.member_type,
      name: member.name,
      designation: member.designation,
      introduction: member.introduction,
      qualifications: member.qualifications,
      areas_of_interest: member.areas_of_interest,
      image_path: member.image_path,
      sort_order: member.sort_order,
      is_published: member.is_published,
    })
    setMemberPhoto(null)
    setError('')
  }

  const saveMember = async (event: FormEvent) => {
    event.preventDefault()
    if (!memberDraft) return
    setError('')
    setMessage('')
    try {
      const imagePath = memberPhoto
        ? await whoWeAreRepository.uploadImage(memberPhoto, 'profiles')
        : memberDraft.image_path
      await whoWeAreRepository.saveMember({ ...memberDraft, image_path: imagePath })
      setMemberDraft(null)
      setMemberPhoto(null)
      setMessage('Profile saved.')
      await load()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
    }
  }

  const deleteMember = async (member: WhoWeAreMember) => {
    if (!confirm(`Delete ${member.name} (${member.designation})? This removes the profile from the public content.`)) return
    setError('')
    setMessage('')
    try {
      await whoWeAreRepository.deleteMember(member.id)
      setMessage('Profile deleted.')
      await load()
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
    }
  }

  const toggleMember = async (member: WhoWeAreMember) => {
    setError('')
    setMessage('')
    try {
      await whoWeAreRepository.setMemberActive(member.id, !member.is_published)
      setMessage(member.is_published ? 'Profile deactivated.' : 'Profile activated.')
      await load()
    } catch (toggleError) {
      setError(getErrorMessage(toggleError))
    }
  }

  const moveMember = async (group: WhoWeAreMember[], index: number, direction: -1 | 1) => {
    const destination = index + direction
    if (!group[destination]) return
    setError('')
    setMessage('')
    try {
      const reordered = [...group]
      const [moved] = reordered.splice(index, 1)
      reordered.splice(destination, 0, moved)
      await whoWeAreRepository.reorderMembers(reordered)
      setMessage('Display order updated.')
      await load()
    } catch (orderError) {
      setError(getErrorMessage(orderError))
    }
  }

  const groups: Array<{ type: WhoWeAreMemberType; title: string }> = [
    { type: 'founder', title: 'Founder' },
    { type: 'co-founder', title: 'Co-Founder' },
    { type: 'professional', title: 'Other Professionals' },
  ]
  const isFounderProfile = memberDraft?.member_type === 'founder' || memberDraft?.member_type === 'co-founder'

  return <>
    <div className="admin-page-heading">
      <div>
        <p className="admin-kicker">Content management</p>
        <h1>Who We Are</h1>
        <p>Edit the company introduction and public team profiles.</p>
      </div>
      <span className="status-pill">Supabase connected</span>
    </div>

    {message && <div className="admin-notice" role="status">{message}</div>}
    {error && <div className="admin-error" role="alert">{error}</div>}

    <section className="who-admin-section">
      <div className="who-admin-section-heading">
        <div><p className="admin-kicker">Company Introduction</p><h2>Introduction content</h2></div>
        {!introEditing && <button className="admin-secondary" type="button" onClick={() => setIntroEditing(true)}>Edit introduction</button>}
      </div>
      {introEditing ? <form className="editor-panel" onSubmit={saveIntro}>
        <label>Heading<input required value={intro.heading} onChange={(event) => setIntro({ ...intro, heading: event.target.value })} /></label>
        <label>Company introduction<textarea rows={3} value={intro.body} onChange={(event) => setIntro({ ...intro, body: event.target.value })} /></label>
        <label>Detailed description<textarea rows={5} value={intro.details} onChange={(event) => setIntro({ ...intro, details: event.target.value })} /></label>
        <label>Optional image<input type="file" accept="image/*" onChange={(event) => setIntroPhoto(event.target.files?.[0] || null)} /></label>
        {intro.image_url && <div className="who-admin-current-image"><img src={intro.image_url} alt="Current company introduction" /><button className="image-delete" type="button" onClick={() => setIntro({ ...intro, image_path: null, image_url: '' })}>Remove image from content</button></div>}
        <div className="admin-toolbar"><button className="admin-primary" type="submit">Save changes</button><button className="admin-secondary" type="button" onClick={() => { setIntroEditing(false); setIntroPhoto(null); void load() }}>Cancel</button></div>
      </form> : <div className="admin-record-card who-admin-intro-card">
        {intro.image_url && <img src={intro.image_url} alt="" />}
        <div><strong>{intro.heading || 'Untitled introduction'}</strong><span>{intro.body || 'No company introduction saved.'}</span>{intro.details && <span>{intro.details}</span>}</div>
      </div>}
    </section>

    <section className="who-admin-section">
      <div className="who-admin-section-heading">
        <div><p className="admin-kicker">People</p><h2>Founder and team profiles</h2></div>
        {!memberDraft && <button className="admin-primary" type="button" onClick={startNewMember}>+ Add new member</button>}
      </div>
      {memberDraft && <form className="editor-panel" onSubmit={saveMember}>
        <div className="who-admin-form-grid">
          <label>Profile type<select required value={memberDraft.member_type} onChange={(event) => {
            const memberType = event.target.value as WhoWeAreMemberType
            setMemberDraft({ ...memberDraft, member_type: memberType, ...(memberType === 'professional' ? { qualifications: '', areas_of_interest: '' } : {}) })
          }}><option value="founder">Founder</option><option value="co-founder">Co-Founder</option><option value="professional">Professional</option></select></label>
          <label>Name<input required value={memberDraft.name} onChange={(event) => setMemberDraft({ ...memberDraft, name: event.target.value })} /></label>
          <label>Designation<input required value={memberDraft.designation} onChange={(event) => setMemberDraft({ ...memberDraft, designation: event.target.value })} /></label>
          <label>Display order<input type="number" value={memberDraft.sort_order} onChange={(event) => setMemberDraft({ ...memberDraft, sort_order: Number(event.target.value) })} /></label>
        </div>
        <label>Description / biography<textarea rows={4} value={memberDraft.introduction} onChange={(event) => setMemberDraft({ ...memberDraft, introduction: event.target.value })} /></label>
        {isFounderProfile && <div className="who-admin-member-details">
          <label>Qualifications<textarea rows={3} value={memberDraft.qualifications} onChange={(event) => setMemberDraft({ ...memberDraft, qualifications: event.target.value })} /></label>
          <label>Areas of Interest<textarea rows={3} value={memberDraft.areas_of_interest} onChange={(event) => setMemberDraft({ ...memberDraft, areas_of_interest: event.target.value })} /></label>
        </div>}
        <label>Optional profile photo<input type="file" accept="image/*" onChange={(event) => setMemberPhoto(event.target.files?.[0] || null)} /></label>
        {memberDraft.image_path && !memberPhoto && <button className="image-delete" type="button" onClick={() => setMemberDraft({ ...memberDraft, image_path: null })}>Remove photo from profile</button>}
        <label className="checkbox-label"><input type="checkbox" checked={memberDraft.is_published} onChange={(event) => setMemberDraft({ ...memberDraft, is_published: event.target.checked })} /> Active on public website</label>
        <div className="admin-toolbar"><button className="admin-primary" type="submit">Save changes</button><button className="admin-secondary" type="button" onClick={() => { setMemberDraft(null); setMemberPhoto(null) }}>Cancel</button></div>
      </form>}

      {loading ? <p className="admin-muted">Loading Who We Are content…</p> : members.length === 0 ? <div className="admin-empty"><strong>No team profiles found</strong><span>Defaults are imported once when this page first loads.</span></div> : groups.map((group) => {
        const groupMembers = members.filter((member) => member.member_type === group.type).sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at))
        if (!groupMembers.length) return null
        return <div className="who-admin-group" key={group.type}>
          <h3>{group.title}</h3>
          <div className="admin-table">{groupMembers.map((member, index) => <article className="admin-record-card who-admin-member" key={member.id}>
            {member.image_url ? <img src={member.image_url} alt="" /> : <div className="who-admin-avatar">No photo</div>}
            <div className="who-admin-member-content">
              <span className="row-status">{member.is_published ? 'Active' : 'Inactive'} · Order {member.sort_order}</span>
              <strong>{member.name}</strong>
              <span>{member.designation}</span>
              <span>{member.introduction || 'No description saved.'}</span>
              {member.member_type !== 'professional' && (member.qualifications || member.areas_of_interest) && <div className="who-admin-member-details">
                {member.qualifications && <span><b>Qualifications:</b> {member.qualifications}</span>}
                {member.areas_of_interest && <span><b>Areas of Interest:</b> {member.areas_of_interest}</span>}
              </div>}
            </div>
            <div className="who-admin-actions">
              <button type="button" onClick={() => editMember(member)}>Edit</button>
              <button type="button" onClick={() => toggleMember(member)}>{member.is_published ? 'Deactivate' : 'Activate'}</button>
              <button type="button" onClick={() => void moveMember(groupMembers, index, -1)} disabled={index === 0} aria-label={`Move ${member.name} up`}>Move up</button>
              <button type="button" onClick={() => void moveMember(groupMembers, index, 1)} disabled={index === groupMembers.length - 1} aria-label={`Move ${member.name} down`}>Move down</button>
              <button type="button" onClick={() => void deleteMember(member)}>Delete</button>
            </div>
          </article>)}</div>
        </div>
      })}
    </section>
  </>
}
