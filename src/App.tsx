import { useEffect, useRef, useState } from 'react'
import type { Product, Project, Service } from './data/catalog'
import { products as localProducts, services as catalogServices } from './data/catalog'
import { projectRepository } from './services/projectRepository'
import { productRepository } from './services/productRepository'
import { publicRepository } from './services/publicRepository'
import { whoWeAreRepository, type WhoWeAreMember, type WhoWeArePublicContent } from './services/whoWeAreRepository'
import { companyLetterheadDefaults, contentHeadingEmphasis, siteSettingsDefaults, websiteContentDefaults } from './data/websiteContent'
import './App.css'

type IconName = 'arrow' | 'menu' | 'close' | 'pin' | 'spark' | 'check' | 'instagram' | 'linkedin' | 'facebook' | 'youtube' | 'team' | 'contract' | 'support' | 'warranty' | 'performance' | 'solutions' | 'whatsapp'

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }
  if (name === 'arrow') return <svg {...common}><path d="M5 12h13M13 6l6 6-6 6" /></svg>
  if (name === 'menu') return <svg {...common}><path d="M4 7h16M4 12h16M4 17h16" /></svg>
  if (name === 'close') return <svg {...common}><path d="M6 6l12 12M18 6 6 18" /></svg>
  if (name === 'pin') return <svg {...common}><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></svg>
  if (name === 'spark') return <svg {...common}><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3ZM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></svg>
  if (name === 'instagram') return <svg {...common}><rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r=".7" fill="currentColor" stroke="none" /></svg>
  if (name === 'linkedin') return <svg {...common}><path d="M6 9v9M6 6.2v.1M10 18v-5a3 3 0 0 1 6 0v5M10 10v8" /><rect x="4" y="4" width="16" height="16" rx="2" /></svg>
  if (name === 'facebook') return <svg {...common}><path d="M14 8h2V4.5h-2.5A4.5 4.5 0 0 0 9 9v2H6v3.5h3V20h3.5v-5.5H15L16 11h-3.5V9a1 1 0 0 1 1-1Z" /></svg>
  if (name === 'youtube') return <svg {...common}><path d="m10 9 5 3-5 3V9Z" /><rect x="3" y="5" width="18" height="14" rx="4" /></svg>
  if (name === 'team') return <svg {...common}><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2" /><path d="M3.5 19v-1.5A5.5 5.5 0 0 1 9 12a5.5 5.5 0 0 1 5.5 5.5V19M14 13.5A4.5 4.5 0 0 1 20 18v1" /></svg>
  if (name === 'contract') return <svg {...common}><path d="M7 3h8l4 4v14H7V3Z" /><path d="M15 3v5h4M10 12h6M10 16h6M10 8h2" /></svg>
  if (name === 'support') return <svg {...common}><path d="M4 13v-2a8 8 0 0 1 16 0v2M4 13h3v6H5a2 2 0 0 1-2-2v-2a2 2 0 0 1 1-2ZM20 13h-3v6h2a2 2 0 0 0 2-2v-2a2 2 0 0 0-1-2ZM17 19c-1 2-3 2-5 2" /></svg>
  if (name === 'warranty') return <svg {...common}><path d="M12 3 20 6v5c0 5-3.4 8.5-8 10-4.6-1.5-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></svg>
  if (name === 'performance') return <svg {...common}><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /><path d="m3 8 6-4 5 5 7-6" /></svg>
  if (name === 'solutions') return <svg {...common}><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></svg>
  if (name === 'whatsapp') return <svg {...common}><path d="M20.5 11.7a8.5 8.5 0 0 1-12.6 7.5L3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 20.5 11.7Z" /><path d="M8.8 7.7c-.2-.4-.4-.4-.7-.4h-.5c-.2 0-.5.1-.7.3-.6.6-.9 1.4-.9 2.2 0 1.3.6 2.8 1.7 3.9 1.1 1.2 2.8 2.2 4.9 2.7.7.2 1.3.1 1.8-.1.6-.3 1-1 1.1-1.6.1-.3 0-.6-.2-.7l-1.8-.8c-.3-.1-.6-.1-.8.2l-.6.7c-.2.2-.4.2-.7.1-1-.4-1.8-.9-2.5-1.6-.7-.7-1.2-1.5-1.4-2.3-.1-.3 0-.5.2-.7l.5-.5c.2-.2.2-.4.1-.7l-.6-1.7Z" /></svg>
  return <svg {...common}><path d="m5 12 4 4L19 6" /></svg>
}

const currentYear = new Date().getFullYear()
const enquiryReturnScrollKey = 'edenplay.enquiry.returnScrollY'
type PublicContentRow = { section_key: string; heading: string; body: string; image_path: string | null; image_url: string }
const defaultWebsiteContent = Object.fromEntries(websiteContentDefaults.map(({ section_key, heading, body }) => [
  section_key,
  { section_key, heading, body, image_path: null, image_url: '' },
])) as Record<string, PublicContentRow>

function Logo({ companyName }: { companyName: string }) {
  return <a className="logo" href="#top" aria-label={`${companyName} home`}><img src="/edenplay-logo.jpeg" alt="" /></a>
}

function waitForImage(image: HTMLImageElement) {
  if (image.complete) {
    return image.naturalWidth > 0
      ? Promise.resolve()
      : Promise.reject(new Error('The company logo could not be loaded.'))
  }

  return new Promise<void>((resolve, reject) => {
    const finish = () => {
      image.removeEventListener('load', finish)
      image.removeEventListener('error', finish)
      if (image.naturalWidth > 0) resolve()
      else reject(new Error('The company logo could not be loaded.'))
    }
    image.addEventListener('load', finish, { once: true })
    image.addEventListener('error', finish, { once: true })
  })
}

async function printLetterhead(documentElement: HTMLElement | null) {
  if (!documentElement) throw new Error('The letterhead document is missing.')
  const logo = documentElement.querySelector<HTMLImageElement>('.terms-letterhead img')
  if (!logo) throw new Error('The company logo is missing from this letterhead.')

  await document.fonts.ready
  await Promise.all(Array.from(documentElement.querySelectorAll('img')).map(async (image) => {
    try {
      await waitForImage(image)
    } catch (error) {
      if (image !== logo) throw error
      logo.src = '/edenplay-logo.jpeg'
      await waitForImage(logo)
    }
  }))

  const previewWidth = documentElement.getBoundingClientRect().width
  const originalWidth = documentElement.style.width
  const originalMaxWidth = documentElement.style.maxWidth
  const originalMarginInline = documentElement.style.marginInline
  documentElement.style.width = `${previewWidth}px`
  documentElement.style.maxWidth = 'none'
  documentElement.style.marginInline = 'auto'
  try {
    window.print()
  } finally {
    documentElement.style.width = originalWidth
    documentElement.style.maxWidth = originalMaxWidth
    documentElement.style.marginInline = originalMarginInline
  }
}

function requestLetterheadPrint(documentElement: HTMLElement | null) {
  void printLetterhead(documentElement).catch((error: unknown) => {
    console.error('Unable to print letterhead:', error)
  })
}

function requestAgreementPrint(documentElement: HTMLElement | null) {
  if (!documentElement?.matches('.agreement-document') || documentElement.querySelectorAll('.agreement-page').length !== 7) {
    console.error('Unable to print the construction agreement: its 7-page document is missing.')
    return
  }

  document.body.classList.add('printing-agreement')
  try {
    window.print()
  } finally {
    document.body.classList.remove('printing-agreement')
  }
}

function handleLetterheadLogoError(image: HTMLImageElement) {
  if (image.src.endsWith('/edenplay-logo.jpeg')) {
    image.hidden = true
    return
  }
  image.src = '/edenplay-logo.jpeg'
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: 'instagram' | 'facebook' | 'linkedin' | 'youtube' }) {
  const destination = href.trim()
  if (!destination || destination === '#') return null
  return <a
    href={destination}
    aria-label={`EdenPlay on ${label}`}
    target="_blank"
    rel="noreferrer"
  ><Icon name={icon} size={17} /></a>
}

const termsSections = [
  { title: '1. Payment Policy', items: [
    'The client must make the initial 30% payment upon signing the agreement.',
    'The cumulative payment must reach 50% upon delivery of the agreed materials at the project site.',
    'The cumulative payment must reach 80% when approximately half of the agreed project work is completed.',
    'The remaining 20% must be paid upon completion and handover of the project.',
    'Any delay in payment may result in temporary suspension of work after written notice to the client.',
    "Any additional work outside the approved scope shall be charged separately with the client's written approval.",
    'All applicable taxes and GST shall be payable as per prevailing laws.',
  ] },
  { title: '2. Refund & Cancellation Policy', items: [
    'The initial advance payment is used for project planning, labour arrangements, procurement and other necessary project preparations.',
    'If the client cancels the project before material procurement or delivery, any refund shall be calculated after deducting actual and documented expenses already incurred.',
    "Once project materials have been delivered to the client's project site, payments attributable to delivered materials and non-returnable or specially procured materials shall be non-refundable.",
    "Materials specifically purchased, manufactured or ordered for the client's project cannot be returned for a refund merely because the client changes their decision.",
    'If the project is cancelled after material delivery, the client remains responsible for the cost of delivered materials, completed work and other approved expenses incurred up to the cancellation date.',
    'Any remaining recoverable amount, if applicable, shall be settled after preparing the final project account.',
    'If EdenPlay is unable to perform the agreed work due to its own material breach, the parties shall settle the matter according to the agreement and applicable law. Unused amounts due to the client shall be refunded where legally payable.',
    'Refund requests must be submitted in writing.',
  ] },
  { title: '3. Material Delivery Policy', items: [
    'Materials shall be procured according to the approved BOQ and project specifications.',
    'Material delivery shall be arranged according to the project schedule.',
    'The client or authorized representative should be available to inspect and acknowledge the delivered materials.',
    'Once materials are delivered, the client shall provide reasonable security and protection for materials at the site.',
    'Any material shortage, damage or discrepancy must be reported promptly and documented.',
    'Any change in material specifications requested by the client may result in additional costs.',
  ] },
  { title: '4. Construction Quality Policy', items: [
    'Construction shall be carried out according to the mutually approved specifications.',
    'Materials shall meet the agreed quality and technical requirements.',
    'The client may inspect the work during reasonable working hours.',
    'Any defect attributable to workmanship or supplied materials shall be addressed according to the agreed defect liability and warranty terms.',
    'Any variation from the approved design must be authorized in writing by both parties.',
  ] },
  { title: '5. Project Timeline & Delay Policy', items: [
    'The project shall commence on the agreed commencement date, subject to site readiness and receipt of the required advance payment.',
    'Delays caused by weather conditions, natural disasters, government restrictions, material shortages, transport interruptions or other circumstances beyond reasonable control may extend the completion timeline.',
    "Delays caused by the client's failure to provide site access, approvals or scheduled payments may also extend the timeline.",
    'EdenPlay shall inform the client of significant delays and the revised expected completion date.',
    'Any delay penalties, if applicable, must be separately agreed upon in writing.',
  ] },
  { title: '6. Client Responsibilities', items: [
    'Provide clear and lawful access to the project site.',
    'Ensure that the site is legally available for the proposed construction.',
    'Obtain necessary permissions, approvals and institutional authorizations unless otherwise agreed in writing.',
    'Provide accurate site measurements and project requirements.',
    'Make payments according to the agreed schedule.',
    'Provide necessary electricity, water and site facilities if included in the agreed scope.',
    'Appoint an authorized person for project coordination and inspection.',
  ] },
  { title: '7. Additional Work & Changes', items: [
    'Work not included in the approved quotation or BOQ shall be treated as additional work.',
    'Additional work shall not commence without written approval.',
    'Additional work may require a revised quotation, payment schedule and completion timeline.',
    'Verbal instructions shall not automatically modify the original agreement.',
  ] },
  { title: '8. Site Safety & Liability Policy', items: [
    'EdenPlay shall take reasonable safety precautions during construction.',
    'The client shall restrict unauthorized access to active construction areas.',
    'Both parties shall cooperate to maintain a safe working environment.',
    'Each party shall be responsible for losses or damages arising from its own negligence or breach, subject to applicable law.',
    'Materials delivered to the site shall be protected through mutually agreed security arrangements.',
  ] },
  { title: '9. Warranty & Defect Liability Policy', items: [
    'Any warranty shall be limited to the specific materials, equipment and workmanship covered by the approved quotation or separate written warranty.',
    'Defects arising from poor workmanship attributable to EdenPlay shall be addressed during the agreed defect liability period.',
    'Damage caused by misuse, unauthorized modifications, accidents, improper maintenance, normal wear and tear or events beyond reasonable control shall not be covered unless otherwise agreed.',
    'The agreed warranty period shall be recorded in the project quotation or written warranty certificate.',
    'Agreed Warranty / Defect Liability Period: __________ Months.',
  ] },
  { title: '10. Project Completion & Handover Policy', items: [
    'The project shall be considered ready for handover when the agreed scope of work has been completed.',
    'The client or authorized representative shall inspect the completed work.',
    'Any outstanding defects or incomplete items within the agreed scope shall be recorded and addressed within a mutually agreed reasonable period.',
    'The final payment shall become due according to the agreed payment milestone upon completion and handover.',
    'A written completion or handover certificate may be issued after final settlement.',
  ] },
  { title: '11. Termination Policy', items: [
    'Either party may seek termination of the agreement by providing written notice.',
    'Any outstanding payments, completed work, delivered materials and approved expenses shall be calculated up to the termination date.',
    'Any breach of contractual obligations shall be addressed through written notice and a reasonable opportunity to rectify it, where appropriate.',
    'Final settlement shall be made in accordance with the agreement and applicable law.',
  ] },
  { title: '12. Dispute Resolution', items: [
    'Both parties shall first attempt to resolve disputes through mutual discussion.',
    'If a mutual resolution is not possible, the parties may pursue mediation or other lawful dispute resolution methods.',
    'Any unresolved dispute shall be subject to applicable Indian laws and the competent courts having jurisdiction as agreed in the contract and permitted by law.',
  ] },
  { title: '13. General Conditions', items: [
    'This agreement and its attached documents constitute the understanding between both parties regarding the project.',
    'Any amendment must be made in writing and signed or otherwise formally accepted by both parties.',
    "Neither party may transfer its contractual obligations without the other party's written consent, except as permitted by law.",
    'If any provision is found unenforceable, the remaining valid provisions shall continue to apply.',
    'Both parties shall retain a signed copy of the agreement and its attachments.',
  ] },
  { title: '14. Final Declaration', items: [
    'The client confirms that they have read and understood all the Terms, Conditions, Payment Rules, Refund Rules and Policies of EdenPlay.',
    'The client voluntarily agrees to follow the terms mentioned in this agreement.',
  ] },
]

const warrantyDocument: Record<string, { heading: string; body: string }> = {
  'warranty-title': { heading: 'WARRANTY & MAINTENANCE', body: '' },
  'warranty-project-name': { heading: 'Project Name', body: '__________________________________' },
  'warranty-client-school': { heading: 'Client / School', body: '__________________________________' },
  'warranty-project-location': { heading: 'Project Location', body: '__________________________________' },
  'warranty-contract-date': { heading: 'Contract Date', body: '____ / ____ / ______' },
  'warranty-handover-date': { heading: 'Handover Date', body: '____ / ____ / ______' },
  'warranty-period': { heading: 'Warranty Period', body: '______ Months' },
  'warranty-valid-from': { heading: 'Warranty Valid From', body: '____ / ____ / ______' },
  'warranty-valid-until': { heading: 'Warranty Valid Until', body: '____ / ____ / ______' },
  'warranty-1-heading': { heading: '1. WARRANTY COVERAGE', body: '' },
  'warranty-1-body': { heading: '', body: 'EdenPlay provides warranty coverage for defects arising from workmanship and materials supplied by the contractor, subject to the agreed project specifications and conditions.' },
  'warranty-1-coverage': { heading: '', body: 'Coverage may include construction workmanship defects; installation-related defects; defects in materials supplied by EdenPlay; flooring or surface defects arising from faulty workmanship; and other items specifically covered in the approved quotation or warranty certificate.' },
  'warranty-2-heading': { heading: '2. WARRANTY CONDITIONS', body: '' },
  'warranty-2-1': { heading: '', body: 'Warranty begins from the official project handover date.' },
  'warranty-2-2': { heading: '', body: 'The client must use the playground/court for its intended purpose.' },
  'warranty-2-3': { heading: '', body: 'Any warranty claim must be reported to EdenPlay in writing during the warranty period.' },
  'warranty-2-4': { heading: '', body: 'EdenPlay may inspect the reported issue before approving repair work.' },
  'warranty-2-5': { heading: '', body: 'Genuine defects covered under warranty shall be repaired without additional labour or material charges, subject to the agreed warranty terms.' },
  'warranty-2-6': { heading: '', body: 'Warranty does not automatically extend to the entire project if only specific components or materials are covered in the original quotation.' },
  'warranty-3-heading': { heading: '3. WARRANTY EXCLUSIONS', body: '' },
  'warranty-3-body': { heading: '', body: 'Warranty does not cover damage or defects caused by misuse, negligence or improper handling; heavy vehicles or equipment used on the sports surface without approval; natural disasters, floods, earthquakes or other force majeure events; unauthorised drilling, cutting, modification or repair; poor drainage or water accumulation outside the contractor\'s agreed scope; normal wear and tear; third-party damage, vandalism or external activities; or failure to carry out routine maintenance.' },
  'warranty-4-heading': { heading: '4. MAINTENANCE RESPONSIBILITIES', body: '' },
  'warranty-4-body': { heading: '', body: 'The client/school shall be responsible for regular cleaning; keeping drainage channels clear; preventing unnecessary water accumulation; avoiding sharp objects, chemicals or unsuitable equipment on the surface; periodic inspection of flooring, markings, fencing and sports equipment; promptly reporting visible defects or damage; and avoiding unauthorised repairs or modifications.' },
  'warranty-5-heading': { heading: '5. MAINTENANCE SERVICES BY EdenPlay', body: '' },
  'warranty-5-intro': { heading: '', body: 'EdenPlay may provide inspection, repair and maintenance services upon the client\'s request.' },
  'warranty-5-visits': { heading: 'Routine maintenance visits', body: '____________________' },
  'warranty-5-included': { heading: 'Number of included visits', body: '____________________' },
  'warranty-5-charges': { heading: 'Additional visit charges', body: 'As per separate quotation.' },
  'warranty-5-contract': { heading: 'Paid maintenance contract period (if applicable)', body: '____________________' },
  'warranty-5-approval': { heading: '', body: 'Any paid maintenance service must be approved by the client before work begins.' },
  'warranty-6-heading': { heading: '6. WARRANTY CLAIM PROCEDURE', body: '' },
  'warranty-6-1': { heading: '', body: 'Submit a written complaint to EdenPlay.' },
  'warranty-6-2': { heading: '', body: 'Mention the project name and handover date.' },
  'warranty-6-3': { heading: '', body: 'Describe the defect and its location.' },
  'warranty-6-4': { heading: '', body: 'Attach photographs or videos wherever possible.' },
  'warranty-6-5': { heading: '', body: 'Allow the contractor reasonable access to inspect the affected area.' },
  'warranty-7-heading': { heading: '7. WARRANTY RESPONSE & REPAIR', body: '' },
  'warranty-7-response': { heading: 'Initial response target', body: 'Within ______ working days of receiving the complaint.' },
  'warranty-7-inspection': { heading: 'Inspection schedule', body: 'To be mutually agreed.' },
  'warranty-7-repair': { heading: 'Repair timeline', body: 'Depending on the nature of the defect, material availability and site conditions.' },
  'warranty-7-delay': { heading: '', body: 'Delays due to weather, access restrictions or circumstances beyond reasonable control shall be communicated to the client.' },
  'warranty-8-heading': { heading: '8. CLIENT ACKNOWLEDGEMENT', body: '' },
  'warranty-8-body': { heading: '', body: 'The client confirms that the warranty conditions, exclusions and maintenance responsibilities have been explained and understood.' },
  'warranty-8-agreement': { heading: '', body: 'This document shall be read together with the original construction agreement, approved quotation and project specifications. In case of inconsistency, the specific written warranty terms agreed by both parties shall apply, subject to applicable law.' },
  'warranty-9-heading': { heading: '9. SIGNATURES', body: '' },
  'warranty-9-client-heading': { heading: 'FOR THE CLIENT / SCHOOL', body: '' },
  'warranty-9-client-name': { heading: 'Name', body: '______________________________' },
  'warranty-9-client-designation': { heading: 'Designation', body: '_________________________' },
  'warranty-9-client-signature': { heading: 'Signature & School Seal', body: '_____________' },
  'warranty-9-client-date': { heading: 'Date', body: '____ / ____ / ______' },
  'warranty-9-company-heading': { heading: 'FOR EdenPlay', body: '' },
  'warranty-9-company-signatory': { heading: 'Authorised Signatory', body: '__________________' },
  'warranty-9-company-signature': { heading: 'Signature', body: '__________________________' },
  'warranty-9-company-date': { heading: 'Date', body: '____ / ____ / ______' },
  'warranty-9-witness1': { heading: 'Witness 1', body: '________________________' },
  'warranty-9-witness2': { heading: 'Witness 2', body: '________________________' },
}

function ServiceCard({ service, onSelect }: { service: Service; onSelect: (slug: string) => void }) {
  const openProjects = () => onSelect(service.slug)
  return <article className="service-card" role="button" tabIndex={0} onClick={openProjects} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openProjects() } }}><div className="service-image"><img src={service.image} alt="" loading="lazy" /><span className="service-number">{service.number}</span></div><div className="service-content"><h3>{service.title}</h3><p>{service.text}</p><a href="#projects" onClick={(event) => { event.preventDefault(); event.stopPropagation(); openProjects() }} aria-label={`View projects for ${service.title}`}>View Projects <Icon name="arrow" size={18} /></a></div></article>
}

function FounderProfileSections({ member }: { member: WhoWeAreMember }) {
  return <>
    <p>{member.introduction}</p>
    {member.qualifications && <div className="who-profile-section"><h4>Qualifications</h4><p>{member.qualifications}</p></div>}
    {member.areas_of_interest && <div className="who-profile-section"><h4>Areas of Interest</h4><p>{member.areas_of_interest}</p></div>}
  </>
}

function ProductCard({ product, onEnquire, whatsappNumber }: { product: Product; onEnquire: (product: Product) => void; whatsappNumber: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [imageIndex, setImageIndex] = useState(0)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const images = product.images.filter(Boolean)
  const hasMultipleImages = images.length > 1
  const categoryLabel = product.category === 'sports' ? 'Sports Turf & Infrastructure' : 'Kids Play & Playground Equipment'
  const moveImage = (direction: -1 | 1) => {
    setImageIndex((current) => (current + direction + images.length) % images.length)
  }
  const whatsappMessage = `Hello EdenPlay, I am interested in ${product.title}. Please share more details and pricing.`

  return <article id={`product-${product.slug}`} className="product-card"><div className="product-image"><img src={images[0]} alt="" loading="lazy" /></div><div className="product-card-content"><h3>{product.title}</h3><p>{product.description}</p><button onClick={() => { setImageIndex(0); setIsPreviewOpen(false); setIsOpen(true) }}>View Product <Icon name="arrow" size={17} /></button></div>{isOpen && <div className="product-modal" role="dialog" aria-modal="true" aria-label={`${product.title} details`} onClick={() => setIsOpen(false)}><div className="product-dialog" onClick={(event) => event.stopPropagation()}><button className="product-dialog-close" onClick={() => setIsOpen(false)} aria-label="Close product details"><Icon name="close" size={22} /></button><div className="product-gallery"><div className="product-image-stage"><button className="product-main-image" type="button" onClick={() => setIsPreviewOpen(true)} aria-label={`View full-size image of ${product.title}`}><img src={images[imageIndex]} alt={product.title} /></button>{hasMultipleImages && <><button className="product-image-nav product-image-prev" type="button" onClick={() => moveImage(-1)} aria-label="Previous product image"><Icon name="arrow" size={22} /></button><button className="product-image-nav product-image-next" type="button" onClick={() => moveImage(1)} aria-label="Next product image"><Icon name="arrow" size={22} /></button></>}</div>{hasMultipleImages && <div className="product-thumbs">{images.map((image, index) => <button className={index === imageIndex ? 'is-active' : ''} key={`${image}-${index}`} onClick={() => setImageIndex(index)} aria-label={`View product image ${index + 1}`} aria-pressed={index === imageIndex}><img src={image} alt="" loading="lazy" /></button>)}</div>}</div><div className="product-detail"><span>{categoryLabel}</span><h3>{product.title}</h3><p>{product.description}</p><h4>Features</h4><ul>{product.features.map((feature) => <li key={feature}>{feature}</li>)}</ul><h4>Applications</h4><p>{product.applications}</p><h4>Specifications</h4><p className="product-spec">{product.specifications}</p><div className="product-enquiry"><button className="button button-green" onClick={() => { setIsOpen(false); onEnquire(product) }}>Enquire Now <Icon name="arrow" size={16} /></button>{whatsappNumber ? <a className="product-whatsapp" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noreferrer">WhatsApp enquiry <Icon name="arrow" size={16} /></a> : <span className="product-whatsapp is-disabled">WhatsApp enquiry</span>}<p className="product-whatsapp-note" role="status">{whatsappNumber ? '' : 'WhatsApp is unavailable. Please ask the admin to add a number in Site Settings.'}</p></div></div></div>{isPreviewOpen && <div className="product-image-preview" role="dialog" aria-modal="true" aria-label={`${product.title} full-size image`} onClick={(event) => { event.stopPropagation(); setIsPreviewOpen(false) }}><button type="button" className="product-preview-close" aria-label="Close full-size image preview" onClick={() => setIsPreviewOpen(false)}><Icon name="close" size={24} /></button><img src={images[imageIndex]} alt={`${product.title} full-size`} onClick={(event) => event.stopPropagation()} /></div>}</div>}</article>
}


function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [serviceItems, setServiceItems] = useState<Service[]>(catalogServices)
  const [websiteContent, setWebsiteContent] = useState(defaultWebsiteContent)
  const [siteSettings, setSiteSettings] = useState(siteSettingsDefaults)
  const [letterheadSettings, setLetterheadSettings] = useState(companyLetterheadDefaults)
  const [homepageBannerUrl, setHomepageBannerUrl] = useState('/image/Groundcraft-banner.png')
  const [whoWeAreContent, setWhoWeAreContent] = useState<WhoWeArePublicContent | null>(null)
  const [whoWeAreLoading, setWhoWeAreLoading] = useState(true)
  const [selectedService, setSelectedService] = useState('all')
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [activeImageIndex, setActiveImageIndex] = useState(0)
  const [sportsMenuOpen, setSportsMenuOpen] = useState(false)
  const [kidsMenuOpen, setKidsMenuOpen] = useState(false)
  const [termsOpen, setTermsOpen] = useState(false)
  const [warrantyOpen, setWarrantyOpen] = useState(false)
  const [agreementOpen, setAgreementOpen] = useState(false)
  const [settlementOpen, setSettlementOpen] = useState(false)
  const [warrantyClaimMessage, setWarrantyClaimMessage] = useState('')
  const productsMenuRef = useRef<HTMLDetailsElement>(null)
  const exploreMenuRef = useRef<HTMLDetailsElement>(null)
  const navigationRef = useRef<HTMLElement>(null)
  const menuToggleRef = useRef<HTMLButtonElement>(null)
  const siteSettingsEmail = siteSettings.email.trim()
  const hasConfiguredEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(siteSettingsEmail)
  const closeMenu = () => {
    setMenuOpen(false)
    if (window.matchMedia('(max-width: 800px)').matches) exploreMenuRef.current?.removeAttribute('open')
  }
  const prepareEnquiryNavigation = () => {
    closeMenu()
    window.sessionStorage.setItem(enquiryReturnScrollKey, String(window.scrollY))
  }
  useEffect(() => {
    const closeMobileMenuOnOutsideTap = (event: PointerEvent) => {
      if (!window.matchMedia('(max-width: 800px)').matches || !(event.target instanceof Node)) return

      const target = event.target
      const tappedNavigation = navigationRef.current?.contains(target) || menuToggleRef.current?.contains(target)
      if (tappedNavigation) {
        if (!exploreMenuRef.current?.contains(target)) exploreMenuRef.current?.removeAttribute('open')
        return
      }

      closeMenu()
    }

    document.addEventListener('pointerdown', closeMobileMenuOnOutsideTap)
    return () => document.removeEventListener('pointerdown', closeMobileMenuOnOutsideTap)
  }, [])
  useEffect(() => {
    const scrollToCurrentHash = (behavior: ScrollBehavior) => {
      const target = window.location.hash
        ? document.getElementById(window.location.hash.slice(1))
        : null
      if (target) target.scrollIntoView({ behavior, block: 'start' })
      else window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
    }
    let restorationFrame = 0
    const restoreEnquiryScroll = () => {
      const savedScrollPosition = window.sessionStorage.getItem(enquiryReturnScrollKey)
      if (savedScrollPosition === null) return false
      window.sessionStorage.removeItem(enquiryReturnScrollKey)
      const parsedTop = Number(savedScrollPosition)
      const top = Number.isFinite(parsedTop) ? parsedTop : 0
      const deadline = performance.now() + 2000
      const restoreWhenReady = () => {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight
        if (maxScroll >= top || performance.now() >= deadline) {
          window.scrollTo({ top, left: 0, behavior: 'auto' })
        } else {
          restorationFrame = window.requestAnimationFrame(restoreWhenReady)
        }
      }
      restorationFrame = window.requestAnimationFrame(restoreWhenReady)
      return true
    }
    const initialScroll = window.requestAnimationFrame(() => {
      if (!restoreEnquiryScroll()) scrollToCurrentHash('auto')
    })
    const handleHashChange = () => scrollToCurrentHash('smooth')
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) restoreEnquiryScroll()
    }
    window.addEventListener('hashchange', handleHashChange)
    window.addEventListener('pageshow', handlePageShow)
    return () => {
      window.cancelAnimationFrame(initialScroll)
      window.cancelAnimationFrame(restorationFrame)
      window.removeEventListener('hashchange', handleHashChange)
      window.removeEventListener('pageshow', handlePageShow)
    }
  }, [])
  useEffect(() => {
    if (!termsOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setTermsOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [termsOpen])
  useEffect(() => {
    if (!warrantyOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setWarrantyOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [warrantyOpen])
  useEffect(() => {
    if (!agreementOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setAgreementOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [agreementOpen])
  useEffect(() => {
    if (!settlementOpen) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSettlementOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [settlementOpen])
  useEffect(() => {
    Promise.all([projectRepository.list(), publicRepository.services()])
      .then(([projectRows, serviceRows]) => { setProjects(projectRows); setServiceItems(serviceRows) })
      .catch((error) => {
        console.error('Unable to load public projects or services.', error)
        setProjects([])
      })
  }, [])
  useEffect(() => {
    publicRepository.contentSections(websiteContentDefaults.map((row) => row.section_key))
      .then((rows) => setWebsiteContent((current) => {
        const content = { ...current }
        for (const row of rows) {
          const fallback = current[row.section_key]
          if (!fallback) continue
          content[row.section_key] = {
            ...fallback,
            heading: row.heading ?? fallback.heading,
            body: row.body ?? fallback.body,
            image_path: row.image_path ?? null,
            image_url: row.image_url || '',
          }
        }
        return content
      }))
      .catch((error) => console.error('Unable to load website content; retaining source content.', error))
  }, [])
  useEffect(() => {
    publicRepository.settings()
      .then((values) => setSiteSettings((current) => ({
        ...current,
        ...Object.fromEntries(Object.entries(values).map(([key, value]) => [key, typeof value === 'string' ? value : String(value ?? '')])),
      })))
      .catch((error) => console.error('Unable to load site settings; retaining source settings.', error))
  }, [])
  useEffect(() => {
    publicRepository.letterheadSettings()
      .then((values) => setLetterheadSettings((current) => ({ ...current, ...values })))
      .catch((error) => console.error('Unable to load company letterhead settings; retaining letterhead defaults.', error))
  }, [])
  useEffect(() => {
    let cancelled = false
    publicRepository.homepageBanner()
      .then((url) => {
        if (!url) return
        const image = new Image()
        image.onload = () => { if (!cancelled) setHomepageBannerUrl(url) }
        image.onerror = () => console.error('Unable to load the published homepage banner; keeping the existing fallback image.')
        image.src = url
      })
      .catch((error) => console.error('Unable to load the published homepage banner; keeping the existing fallback image.', error))
    return () => { cancelled = true }
  }, [])
  useEffect(() => {
    whoWeAreRepository.publicContent()
      .then(setWhoWeAreContent)
      .catch((error) => {
        console.error('Unable to load Who We Are from Supabase; showing the existing source content.', error)
        setWhoWeAreContent(whoWeAreRepository.fallbackContent())
      })
      .finally(() => setWhoWeAreLoading(false))
  }, [])
  const [products, setProducts] = useState<Product[]>(localProducts)
  useEffect(() => { productRepository.list().then(setProducts) }, [])
  const openProjects = (serviceSlug = 'all') => {
    setSelectedService(serviceSlug)
    window.requestAnimationFrame(() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const sportsServices = serviceItems.filter((service) => service.category === 'sports')
  const learningServices = serviceItems.filter((service) => service.category === 'learning')
  const services = serviceItems
  const visibleProjects = selectedService === 'all' ? projects : projects.filter((project) => project.serviceSlug === selectedService)
  const selectedServiceLabel = selectedService === 'all' ? 'All Projects' : serviceItems.find((service) => service.slug === selectedService)?.title ?? 'Projects'
  const activeImage = activeProject?.images[activeImageIndex]
  const projectNavigationList = activeProject
    ? projects.filter((project) => project.serviceSlug === activeProject.serviceSlug)
    : []
  const activeProjectIndex = activeProject ? projectNavigationList.findIndex((project) => project.slug === activeProject.slug) : -1
  const navigateProject = (direction: -1 | 1) => {
    const nextProject = projectNavigationList[activeProjectIndex + direction]
    if (!nextProject) return
    setActiveProject(nextProject)
    setActiveImageIndex(0)
  }
  const sportsProducts = products.filter((product) => product.category === 'sports')
  const kidsProducts = products.filter((product) => product.category === 'kids')
  const enquireAbout = (product: Product) => {
    prepareEnquiryNavigation()
    window.location.assign(`/enquiry?product=${encodeURIComponent(product.title)}`)
  }
  const scrollToProductTarget = (targetId: string) => {
    window.history.pushState(null, '', `#${targetId}`)
    window.requestAnimationFrame(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const selectProduct = (slug: string) => { scrollToProductTarget(`product-${slug}`); productsMenuRef.current?.removeAttribute('open'); closeMenu() }
  const selectProductCategory = (categoryId: 'products-sports' | 'products-kids') => { scrollToProductTarget(categoryId) }
  const renderHeading = (key: string) => {
    const heading = websiteContent[key]?.heading || ''
    const emphasis = contentHeadingEmphasis[key]
    if (!emphasis || !heading.endsWith(emphasis)) return heading
    return <>{heading.slice(0, -emphasis.length)}<em>{emphasis}</em></>
  }
  const setting = (key: string) => siteSettings[key] ?? siteSettingsDefaults[key] ?? ''
  const letterheadSetting = (key: string) => letterheadSettings[key] ?? companyLetterheadDefaults[key] ?? ''
  const warranty = (key: string) => warrantyDocument[key] || { heading: '', body: '' }
  const phoneAndWhatsapp = [...new Set([setting('phone'), setting('whatsapp')].filter(Boolean))].join(' · ')
  const whatsappNumberRaw = setting('whatsapp').replace(/[^\d+]/g, '')
  const whatsappNumber = whatsappNumberRaw
    ? whatsappNumberRaw.replace(/^\+/, '').startsWith('91')
      ? whatsappNumberRaw.replace(/^\+/, '')
      : `91${whatsappNumberRaw.replace(/^\+/, '')}`
    : ''
  const submitWarrantyClaim = () => {
    const recipient = setting('email').trim()
    if (!recipient || ['Business email to be provided', 'Contact number to be provided'].includes(recipient)) {
      setWarrantyClaimMessage('Company email is not configured. Please contact EdenPlay directly to submit a warranty claim.')
      return
    }
    const subject = 'Warranty Claim – EdenPlay – [Project Name]'
    const body = `Dear EdenPlay Team,\n\nI would like to submit a warranty claim.\n\nProject Name:\nClient / School Name:\nProject Location:\nHandover Date:\nWarranty Period:\nDefect / Issue Description:\nLocation of Defect:\nDate When Issue Was Noticed:\nContact Person:\nMobile Number:\n\nI have attached photographs/videos of the reported issue for your review.\n\nRegards,\nClient Name:`
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    const mailtoUrl = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    const gmailWindow = window.open(gmailUrl, '_blank', 'noopener,noreferrer')
    if (!gmailWindow) window.location.href = mailtoUrl
    setWarrantyClaimMessage('Email draft opened. Please attach photographs/videos and press Send. Your claim has not been submitted automatically.')
  }
  const renderAgreementPolicies = (start: number, end: number) => termsSections.slice(start, end).map((section) => <section className="terms-section" key={section.title}>
    <h3>{section.title}</h3>
    <ol>{section.items.map((item) => <li key={item}>{item}</li>)}</ol>
  </section>)

  return <div id="top">
    <header className="site-header"><div className="container header-inner">
      <div className="header-actions"><a className="header-cta" href="/enquiry" onClick={prepareEnquiryNavigation}>Start a conversation <Icon name="arrow" size={16} /></a><div className="header-contact-actions"><a className="header-cta header-contact" href="#contact" onClick={closeMenu}>Contact Us <Icon name="arrow" size={16} /></a>{whatsappNumber && <a className="header-whatsapp" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><Icon name="whatsapp" size={14} /><span>Chat on WhatsApp</span></a>}</div></div>
      <nav ref={navigationRef} className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
        <a href="#top" onClick={closeMenu}>Home</a>
        <a href="#about" onClick={closeMenu}>Intro</a>
        <a href="#services" onClick={closeMenu}>Our Services</a>
        <a href="#projects" onClick={() => { openProjects(); closeMenu() }}>Our Project</a>
        <a href="#who-we-are" onClick={closeMenu}>Who We Are</a>
        <a href="#why-groundcraft" onClick={closeMenu}>Why EdenPlay</a>
        <details className="explore-menu product-menu" ref={productsMenuRef}>
          <summary>Products <Icon name="arrow" size={14} /></summary>
          <div className="products-mega-dropdown">
            <div className={`product-category-menu${sportsMenuOpen ? ' is-open' : ''}`}>
              <div className="product-parent-row"><a href="#products-sports" onClick={(event) => { event.preventDefault(); setSportsMenuOpen(true); selectProductCategory('products-sports') }}>Sports Turf &amp; Infrastructure</a><button type="button" aria-label="Expand Sports Turf & Infrastructure products" aria-expanded={sportsMenuOpen} onClick={() => setSportsMenuOpen(!sportsMenuOpen)}><Icon name="arrow" size={14} /></button></div>
              <div className="product-submenu">{sportsProducts.map((product) => <a href={`#product-${product.slug}`} key={product.slug} onClick={(event) => { event.preventDefault(); selectProduct(product.slug) }}>{product.title}</a>)}</div>
            </div>
            <div className={`product-category-menu${kidsMenuOpen ? ' is-open' : ''}`}>
              <div className="product-parent-row"><a href="#products-kids" onClick={(event) => { event.preventDefault(); setKidsMenuOpen(true); selectProductCategory('products-kids') }}>Kids Play &amp; Playground Equipment</a><button type="button" aria-label="Expand Kids Play and Playground Equipment products" aria-expanded={kidsMenuOpen} onClick={() => setKidsMenuOpen(!kidsMenuOpen)}><Icon name="arrow" size={14} /></button></div>
              <div className="product-submenu">{kidsProducts.map((product) => <a href={`#product-${product.slug}`} key={product.slug} onClick={(event) => { event.preventDefault(); selectProduct(product.slug) }}>{product.title}</a>)}</div>
            </div>
          </div>
        </details>
        <details className="explore-menu" ref={exploreMenuRef}>
          <summary>More <Icon name="arrow" size={14} /></summary>
          <div className="explore-dropdown">
            <a href="#terms" onClick={(event) => { event.preventDefault(); setTermsOpen(true); closeMenu() }}>Terms &amp; Conditions</a>
            <a href="#warranty-maintenance" onClick={(event) => { event.preventDefault(); setWarrantyOpen(true); closeMenu() }}>Warranty &amp; Maintenance</a>
            <a href="#agreement" onClick={(event) => { event.preventDefault(); setAgreementOpen(true); closeMenu() }}>Agreement</a>
            <a href="#settlement-maintenance" onClick={(event) => { event.preventDefault(); setSettlementOpen(true); closeMenu() }}>Final Settlement &amp; Maintenance Guide</a>
          </div>
        </details>
      </nav>
      <button ref={menuToggleRef} className="menu-toggle" onClick={() => { if (menuOpen) closeMenu(); else setMenuOpen(true) }} aria-label={menuOpen ? 'Close menu' : 'Open menu'}><Icon name={menuOpen ? 'close' : 'menu'} /></button>
    </div></header>

    <main>    <section className="products section" id="products"><div className="container"><div className="section-heading products-heading"><div><p className="eyebrow"><span /> {websiteContent['products-label'].heading}</p><h2>{renderHeading('products-overview')}</h2></div><p>{websiteContent['products-overview'].body}</p></div><div className="product-category" id="products-sports"><div className="product-category-heading"><span>01</span><h3>Sports Turf <em>&amp; Infrastructure</em></h3></div><div className="product-grid">{sportsProducts.map((product) => <ProductCard product={product} key={product.slug} onEnquire={enquireAbout} whatsappNumber={whatsappNumber} />)}</div></div><div className="product-category" id="products-kids"><div className="product-category-heading"><span>02</span><h3>Kids Play <em>&amp; Playground Equipment</em></h3></div><div className="product-grid">{kidsProducts.map((product) => <ProductCard product={product} key={product.slug} onEnquire={enquireAbout} whatsappNumber={whatsappNumber} />)}</div></div></div></section>
      <section className="hero"><div className="hero-image" style={{ backgroundImage: `url("${homepageBannerUrl}")` }} /><div className="hero-scrim" /></section>

      <section className="intro section" id="about"><div className="container intro-grid"><div><p className="intro-eyebrow">{websiteContent['intro-label'].heading}</p><h2>{websiteContent.intro.heading}</h2>{websiteContent.intro.image_url && <img className="intro-content-image" src={websiteContent.intro.image_url} alt="EdenPlay introduction" loading="lazy" />}</div><div className="intro-copy"><p>{websiteContent.intro.body}</p></div></div></section>

      <section className="services section section-dark" id="services"><div className="container"><div className="section-heading"><div><p className="eyebrow light"><span /> {websiteContent['services-label'].heading}</p><h2>{renderHeading('services-overview')}</h2></div><p>{websiteContent['services-overview'].body}</p></div><div className="service-category"><div className="service-category-heading"><span>01</span><h3>Sports Grounds <em>&amp; Courts</em></h3></div><div className="service-grid">{sportsServices.map((service) => <ServiceCard service={service} key={service.title} onSelect={openProjects} />)}</div></div><div className="service-category service-category-learning"><div className="service-category-heading"><span>02</span><h3>Kids Playgrounds <em>&amp; Learning Spaces</em></h3></div><div className="service-grid">{learningServices.map((service) => <ServiceCard service={service} key={service.title} onSelect={openProjects} />)}</div></div></div></section>

      <section className="projects section" id="projects"><div className="container"><div className="section-heading projects-heading"><div><p className="eyebrow"><span /> {websiteContent['projects-label'].heading}</p><h2>{renderHeading('projects-overview')}</h2></div><p>{websiteContent['projects-overview'].body}</p></div><div className="project-filters" aria-label="Project categories"><button className={selectedService === 'all' ? 'is-active' : ''} onClick={() => setSelectedService('all')}>All Projects</button>{services.map((service) => <button key={service.slug} className={selectedService === service.slug ? 'is-active' : ''} onClick={() => setSelectedService(service.slug)}>{service.title}</button>)}</div><div className="project-selection-label"><span>Showing</span><strong>{selectedServiceLabel}</strong></div><div className="project-grid">{visibleProjects.map((project, index) => <button className={`project-card project-${(index % 3) + 1}`} key={project.slug} onClick={() => { setActiveProject(project); setActiveImageIndex(0) }} aria-label={`Open project gallery and details for ${project.title}`}><span className="project-image">{project.images[0] ? <img src={project.images[0]} alt={project.title} loading="lazy" /> : null}</span><span className="project-overlay"><span>{project.category}</span><h3>{project.title}</h3><small>{project.location}</small><Icon name="arrow" size={21} /></span></button>)}</div>{visibleProjects.length === 0 && <p className="empty-projects">No published projects are available for this category yet.</p>}</div></section>

      <section className="who-we-are section" id="who-we-are">
        <div className="container">
          <div className="who-intro">
            <div>
              <p className="eyebrow"><span /> Our company</p>
              <h2>{whoWeAreContent?.intro?.heading || 'Who We Are'}</h2>
            </div>
            <div className="who-intro-copy">
              {whoWeAreLoading ? <p className="who-state">Loading company introduction…</p>
                : <>
                  {whoWeAreContent?.source === 'fallback' && <p className="who-state" role="status">
                    {whoWeAreContent.fallbackReason === 'empty'
                      ? 'Showing the existing website content until Who We Are records are added.'
                      : 'Showing the existing website content while Supabase data is unavailable.'}
                  </p>}
                  {whoWeAreContent?.intro && <>
                    {whoWeAreContent.intro.image_url && <img className="who-intro-image" src={whoWeAreContent.intro.image_url} alt="" loading="lazy" />}
                    {whoWeAreContent.intro.body && <p>{whoWeAreContent.intro.body}</p>}
                    {whoWeAreContent.intro.details && <p>{whoWeAreContent.intro.details}</p>}
                  </>}
                </>}
            </div>
          </div>
          {whoWeAreLoading ? <p className="who-state">Loading team profiles…</p> : <>
            <div className="who-leadership">
              {whoWeAreContent?.founders.map((member) => <article className="who-founder" key={member.id}>
                <div className="who-founder-photo">{member.image_url ? <img src={member.image_url} alt={member.name} loading="lazy" /> : 'Founder photo to be added'}</div>
                <div className="who-founder-copy"><span className="who-role">{member.designation}</span><h3>{member.name}</h3><FounderProfileSections member={member} /></div>
              </article>)}
              {whoWeAreContent?.coFounders.map((member) => <article className="who-cofounder" key={member.id}>
                {member.image_url && <img className="who-cofounder-photo" src={member.image_url} alt={member.name} loading="lazy" />}
                <span className="who-role">{member.designation}</span><h3>{member.name}</h3><FounderProfileSections member={member} />
              </article>)}
              {!whoWeAreContent?.founders.length && !whoWeAreContent?.coFounders.length && <p className="who-state">Founder and co-founder profiles have not been added yet.</p>}
            </div>
            <div className="who-team">
              <div className="who-team-heading"><h3>Our Professionals</h3><p>Meet the professionals who bring each project to life.</p></div>
              {whoWeAreContent?.professionals.length ? <div className="who-team-grid">{whoWeAreContent.professionals.map((member) => <article className="who-member" key={member.id}>
                {member.image_url && <img className="who-member-photo" src={member.image_url} alt={member.name} loading="lazy" />}
                <span className="who-role">{member.designation}</span><h3>{member.name}</h3><p>{member.introduction}</p>
              </article>)}</div> : <p className="who-state">Professional profiles have not been added yet.</p>}
            </div>
          </>}
        </div>
      </section>

      <section className="why section" id="why-groundcraft">
        <div className="container">
          <div className="why-heading">
            <p className="eyebrow"><span /> Why EdenPlay</p>
            <h2>Why Choose EdenPlay?</h2>
            <h3>Built on Expertise. Backed by Commitment.</h3>
            <p>At EdenPlay, we believe that building a sports facility or recreational space is more than just completing a project. It is about creating something reliable, functional and built to last.</p>
          </div>
          <div className="why-card-grid">
            <article className="why-card"><div className="why-card-icon"><Icon name="team" size={24} /></div><span>01</span><h3>An Experienced Professional Team</h3><p>Our team includes experienced civil engineers, architects, project managers and skilled professionals who understand every stage of project development.</p></article>
            <article className="why-card"><div className="why-card-icon"><Icon name="contract" size={24} /></div><span>02</span><h3>Genuine Contracts &amp; Clear Commitments</h3><p>Every project begins with clear scope, transparent terms and documented commitments. What we agree upon is what we aim to deliver.</p></article>
            <article className="why-card"><div className="why-card-icon"><Icon name="support" size={24} /></div><span>03</span><h3>Dedicated Customer Support</h3><p>Our relationship doesn't end after installation. We provide support to help clients with their queries, service requirements and project-related concerns.</p></article>
            <article className="why-card"><div className="why-card-icon"><Icon name="warranty" size={24} /></div><span>04</span><h3>Warranty &amp; Hassle-Free Claims</h3><p>Eligible products and installations come with applicable warranty support, with a straightforward process for raising warranty claims.</p></article>
            <article className="why-card"><div className="why-card-icon"><Icon name="performance" size={24} /></div><span>05</span><h3>Built for Long-Term Performance</h3><p>We focus on proper planning, suitable materials and professional execution so facilities are designed for lasting performance rather than repeated reconstruction.</p></article>
            <article className="why-card"><div className="why-card-icon"><Icon name="solutions" size={24} /></div><span>06</span><h3>One Partner. Complete Solutions.</h3><p>From planning and construction to equipment, installation and after-sales support, we bring the essential services together under one roof.</p></article>
          </div>
        </div>
      </section>

      <section className="contact section" id="contact">
        <div className="container contact-grid contact-grid-details">
          <div className="contact-intro">
            <p className="eyebrow"><span /> {websiteContent['contact-label'].heading}</p>
            <h2>{renderHeading('contact-overview')}</h2>
            <p>{websiteContent['contact-overview'].body}</p>
            <div className="contact-facts">
              <div><strong>Company</strong><span>{setting('company_name')}</span><small>{setting('company_description')}</small></div>
              <div><strong>Coverage</strong><span>{setting('coverage')}</span></div>
              <div><strong>Address</strong><span>{setting('address')}</span></div>
              {setting('corr_add').trim() && <div><strong>Corr. Add</strong><span>{setting('corr_add')}</span></div>}
              <div><strong>Phone &amp; WhatsApp</strong><span>{phoneAndWhatsapp.split(/([,;|/·])/g).map((part, index) => {
                const digits = part.replace(/\D/g, '')
                if (digits.length < 7) return part
                const dialNumber = `${part.trim().startsWith('+') ? '+' : ''}${digits}`
                return <a key={index} href={`tel:${dialNumber}`}>{part}</a>
              })}</span></div>
              <div><strong>Email</strong><span>{hasConfiguredEmail ? <a href={`mailto:${siteSettingsEmail}`}>{siteSettingsEmail}</a> : setting('email')}</span></div>
            </div>
            <div className="social-links">
              <strong>{setting('social_follow_label')}</strong>
              <div>
                <SocialLink href={setting('instagram_url')} label="Instagram" icon="instagram" />
                <SocialLink href={setting('linkedin_url')} label="LinkedIn" icon="linkedin" />
                <SocialLink href={setting('facebook_url')} label="Facebook" icon="facebook" />
                <SocialLink href={setting('youtube_url')} label="YouTube" icon="youtube" />
              </div>
              <small>{setting('social_links_note')}</small>
            </div>
          </div>
        </div>
      </section>
    </main>
    {termsOpen && <div className="terms-modal" role="dialog" aria-modal="true" aria-label="Terms and Conditions" onClick={() => setTermsOpen(false)}>
      <article className="terms-document" onClick={(event) => event.stopPropagation()}>
        <div className="terms-toolbar">
          <span>{letterheadSetting('company_name') || 'EdenPlay'}</span>
          <div>
            <button type="button" onClick={(event) => requestLetterheadPrint(event.currentTarget.closest('.terms-document'))}>Print / Save PDF</button>
            <button type="button" className="terms-close" onClick={() => setTermsOpen(false)} aria-label="Close Terms and Conditions"><Icon name="close" size={20} /></button>
          </div>
        </div>
        <header className="terms-header">
          <div className="terms-letterhead">
            <img src={letterheadSetting('letterhead_logo_path')} alt="" onError={(event) => handleLetterheadLogoError(event.currentTarget)} />
            <address>
              <p>Address: {letterheadSetting('address')}</p>
              {letterheadSetting('corr_add').trim() && <p>Corr. Add: {letterheadSetting('corr_add')}</p>}
              <p>Phone: {letterheadSetting('phone')}</p>
              <p>Email: {letterheadSetting('email')}</p>
              <p>Website: {letterheadSetting('website_url') || 'Website address to be provided'}</p>
            </address>
          </div>
          <div className="terms-brand">
            <h2>{letterheadSetting('company_name') || 'EdenPlay'}</h2>
            <p>{letterheadSetting('letterhead_tagline') || 'Sports Infrastructure and Playground Solution'}</p>
          </div>
          <h3>TERMS &amp; CONDITIONS</h3>
        </header>
        <div className="terms-sections">
          {termsSections.map((section) => <section className="terms-section" key={section.title}>
            <h3>{section.title}</h3>
            <ol>{section.items.map((item) => <li key={item}>{item}</li>)}</ol>
          </section>)}
        </div>
        <section className="terms-section terms-acceptance">
          <h3>CLIENT ACCEPTANCE</h3>
          <div className="terms-signature-grid">
            <div><strong>Client</strong><p>Name: ______________________________</p><p>Signature: ______________________________</p><p>Date: ____ / ____ / ______</p></div>
            <div><strong>EdenPlay</strong><p>Authorized Representative: ______________________________</p><p>Signature: ______________________________</p><p>Date: ____ / ____ / ______</p></div>
            <div><strong>Company Stamp / Seal</strong><p>______________________________________</p></div>
          </div>
          <p className="terms-retain">Both parties should retain a signed copy of this agreement and all attached quotations, BOQs and approved variations.</p>
        </section>
      </article>
    </div>}
    {agreementOpen && <div className="terms-modal agreement-modal" role="dialog" aria-modal="true" aria-label="Construction Work Agreement" onClick={() => setAgreementOpen(false)}>
      <article className="terms-document agreement-document" onClick={(event) => event.stopPropagation()}>
        <div className="terms-toolbar">
          <span>{letterheadSetting('company_name') || 'EdenPlay'}</span>
          <div>
            <button type="button" onClick={(event) => requestAgreementPrint(event.currentTarget.closest('.agreement-document'))}>Print</button>
            <button type="button" className="terms-close" onClick={() => setAgreementOpen(false)} aria-label="Close Agreement"><Icon name="close" size={20} /></button>
          </div>
        </div>
        <section className="agreement-page">
          <div className="agreement-page-content">
            <div className="agreement-stamp-area" aria-label="Blank area reserved for ₹500 stamp paper">
              <span>₹500 STAMP PAPER</span>
              <div />
            </div>
            <h1 className="agreement-title">CONSTRUCTION WORK AGREEMENT</h1>
            <div className="agreement-meta"><div><strong>Agreement No.</strong><span>____________________________</span></div><div><strong>Date</strong><span>____ / ____ / ______</span></div></div>
            <p className="agreement-intro">This Construction Work Agreement is made between the following two parties:</p>
            <section className="agreement-section">
              <h3>1. FIRST PARTY — CLIENT</h3>
              <div className="agreement-fields">
                <div><strong>Client / Institution Name</strong><span>______________________________________________</span></div>
                <div><strong>Owner / Principal / Authorized Person</strong><span>________________________________</span></div>
                <div><strong>Address</strong><span>______________________________________________________________</span></div>
                <div><strong>Mobile Number</strong><span>__________________________</span></div>
                <div><strong>Email</strong><span>__________________________</span></div>
              </div>
            </section>
            <section className="agreement-section">
              <h3>2. SECOND PARTY — CONTRACTOR</h3>
              <div className="agreement-fields">
                <div><strong>Business Name</strong><span>EdenPlay</span></div>
                <div><strong>Owner / Authorized Representative</strong><span>____________________________________</span></div>
                <div><strong>Business Address</strong><span>______________________________________________________</span></div>
                <div><strong>Mobile Number</strong><span>__________________________</span></div>
                <div><strong>Email</strong><span>__________________________</span></div>
              </div>
            </section>
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content">
            <section className="agreement-section">
              <h3>3. PROJECT DETAILS</h3>
              <div className="agreement-fields">
                <div><strong>Project Name</strong><span>__________________________________________________________</span></div>
                <div><strong>Project Location</strong><span>_____________________________________________________</span></div>
                <div><strong>Type of Project</strong><span>______________________________________________________</span></div>
                <div><strong>Total Area / Dimensions</strong><span>_______________________________________________</span></div>
                <div><strong>Work Commencement Date</strong><span>__________________</span></div>
                <div><strong>Expected Completion Date</strong><span>__________________</span></div>
              </div>
            </section>
            <section className="agreement-section">
              <h3>4. SCOPE OF WORK</h3>
              <p>EdenPlay agrees to undertake the construction and development work as mutually approved by the client.</p>
              <p>Work may include:</p>
              <ol>
                <li>Site preparation and ground development;</li>
                <li>Civil construction and concrete flooring;</li>
                <li>Sports court construction and surface preparation;</li>
                <li>Sports flooring, painting and line marking;</li>
                <li>Installation of sports equipment, where included in the quotation; and</li>
                <li>Other agreed construction and infrastructure work.</li>
              </ol>
              <p>The exact scope, material specifications, quantities and measurements shall be mentioned in the approved quotation and Bill of Quantities (BOQ), attached to this agreement.</p>
            </section>
            <section className="agreement-section">
              <h3>5. TOTAL PROJECT COST</h3>
              <div className="agreement-cost">
                <div><strong>Basic Contract Amount</strong><span>₹__________________</span></div>
                <div><strong>GST</strong><span>₹__________________</span></div>
                <div><strong>Other Approved Charges</strong><span>₹__________________</span></div>
                <div className="agreement-total"><strong>TOTAL CONTRACT VALUE</strong><span>₹__________________</span></div>
                <div><strong>Amount in Words</strong><span>_______________________________________________________</span></div>
              </div>
            </section>
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content">
            <section className="agreement-section">
              <h3>6. PAYMENT SCHEDULE</h3>
              <p>The client agrees to release payments according to the following project milestones:</p>
              <table className="agreement-table">
                <thead><tr><th>Project milestone</th><th>Total payment due</th></tr></thead>
                <tbody>
                  <tr><td>At the time of agreement signing</td><td>30%</td></tr>
                  <tr><td>Upon delivery of materials at the project site</td><td>50%</td></tr>
                  <tr><td>Upon completion of approximately 50% of the work</td><td>80%</td></tr>
                  <tr><td>Upon completion and final handover</td><td>100%</td></tr>
                </tbody>
              </table>
              <p><strong>Payment clarification:</strong> Percentages are cumulative, not additional: 30% at signing; an additional 20% at material delivery (50% cumulative); an additional 30% at approximately 50% work completion (80% cumulative); and the remaining 20% at final completion and handover.</p>
              <p>Payments shall be documented. Applicable GST shall be charged as specified in the quotation.</p>
            </section>
            <section className="agreement-section">
              <h3>7. PROJECT APPROVAL</h3>
              <p>Both parties confirm that they have reviewed and accepted the project scope, quotation, BOQ, payment schedule and attached policies.</p>
            </section>
            <section className="agreement-section agreement-signature-section">
              <h3>8. SIGNATURES AND ACCEPTANCE</h3>
              <p>By signing below, both parties confirm that they have read, understood and agreed to this Construction Work Agreement and its attached Terms &amp; Conditions and Policies.</p>
              <div className="agreement-signature-grid">
                <div><strong>FIRST PARTY — CLIENT</strong><p>Name: ______________________________</p><p>Designation: _________________________</p><p>Signature: ___________________________</p><p>Date: _______________________________</p></div>
                <div><strong>SECOND PARTY — EdenPlay</strong><p>Authorized Person: ___________________</p><p>Designation: _________________________</p><p>Signature: ___________________________</p><p>Date: _______________________________</p></div>
                <div><strong>WITNESS 1</strong><p>Name: ______________________________</p><p>Address: ____________________________</p><p>Signature: ___________________________</p></div>
                <div><strong>WITNESS 2</strong><p>Name: ______________________________</p><p>Address: ____________________________</p><p>Signature: ___________________________</p></div>
              </div>
            </section>
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content">
            <div className="agreement-part-divider"><strong>PART 2</strong><span>Terms, Conditions &amp; Company Policies</span></div>
            {renderAgreementPolicies(0, 2)}
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content agreement-policies">
            {renderAgreementPolicies(2, 6)}
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content agreement-policies">
            {renderAgreementPolicies(6, 10)}
          </div>
        </section>

        <section className="agreement-page">
          <div className="agreement-page-content agreement-policies">
            {renderAgreementPolicies(10, 14)}
            <section className="terms-section terms-acceptance">
              <h3>CLIENT ACCEPTANCE</h3>
              <div className="terms-signature-grid">
                <div><strong>Client</strong><p>Name: ______________________________</p><p>Signature: ______________________________</p><p>Date: ____ / ____ / ______</p></div>
                <div><strong>EdenPlay</strong><p>Authorized Representative: ______________________________</p><p>Signature: ______________________________</p><p>Date: ____ / ____ / ______</p></div>
                <div><strong>Company Stamp / Seal</strong><p>______________________________________</p></div>
              </div>
              <p className="terms-retain">Both parties should retain a signed copy of this agreement and all attached quotations, BOQs and approved variations.</p>
            </section>
          </div>
        </section>
      </article>
    </div>}
    {warrantyOpen && <div className="terms-modal warranty-modal" role="dialog" aria-modal="true" aria-label="Warranty and Maintenance" onClick={() => setWarrantyOpen(false)}>
      <div className="warranty-viewer" onClick={(event) => event.stopPropagation()}>
        <div className="warranty-claim-bar">
          <button type="button" className="warranty-claim-button" onClick={submitWarrantyClaim}>SUBMIT WARRANTY CLAIM</button>
          {warrantyClaimMessage && <p className="warranty-claim-feedback" role="status">{warrantyClaimMessage}</p>}
        </div>
        <article className="terms-document warranty-document">
        <div className="terms-toolbar">
          <span>{letterheadSetting('company_name') || 'EdenPlay'}</span>
          <div>
            <button type="button" onClick={(event) => requestLetterheadPrint(event.currentTarget.closest('.terms-document'))}>Print / Save PDF</button>
            <button type="button" className="terms-close" onClick={() => setWarrantyOpen(false)} aria-label="Close Warranty and Maintenance"><Icon name="close" size={20} /></button>
          </div>
        </div>
        <header className="terms-header">
          <div className="terms-letterhead">
            <img src={letterheadSetting('letterhead_logo_path')} alt="" onError={(event) => handleLetterheadLogoError(event.currentTarget)} />
            <address>
              <p>Address: {letterheadSetting('address')}</p>
              {letterheadSetting('corr_add').trim() && <p>Corr. Add: {letterheadSetting('corr_add')}</p>}
              <p>Phone: {letterheadSetting('phone')}</p>
              <p>Email: {letterheadSetting('email')}</p>
              <p>Website: {letterheadSetting('website_url') || 'Website address to be provided'}</p>
            </address>
          </div>
          <div className="terms-brand">
            <h2>{letterheadSetting('company_name') || 'EdenPlay'}</h2>
            <p>{letterheadSetting('letterhead_tagline') || 'Sports Infrastructure and Playground Solution'}</p>
          </div>
          <h3>{warranty('warranty-title').heading || 'WARRANTY & MAINTENANCE'}</h3>
        </header>
        <div className="warranty-details">
          {['warranty-project-name','warranty-client-school','warranty-project-location','warranty-contract-date','warranty-handover-date','warranty-period','warranty-valid-from','warranty-valid-until'].map((key) => <div className="warranty-field" key={key}><strong>{warranty(key).heading}</strong><span>{warranty(key).body}</span></div>)}
        </div>
        <div className="terms-sections warranty-sections">
          <section className="terms-section">
            <h3>{warranty('warranty-1-heading').heading}</h3>
            <p>{warranty('warranty-1-body').body}</p><p>{warranty('warranty-1-coverage').body}</p>
          </section>
          <section className="terms-section">
            <h3>{warranty('warranty-2-heading').heading}</h3>
            <ol>{['warranty-2-1','warranty-2-2','warranty-2-3','warranty-2-4','warranty-2-5','warranty-2-6'].map((key) => <li key={key}>{warranty(key).body}</li>)}</ol>
          </section>
          <section className="terms-section"><h3>{warranty('warranty-3-heading').heading}</h3><p>{warranty('warranty-3-body').body}</p></section>
          <section className="terms-section"><h3>{warranty('warranty-4-heading').heading}</h3><p>{warranty('warranty-4-body').body}</p></section>
          <section className="terms-section">
            <h3>{warranty('warranty-5-heading').heading}</h3><p>{warranty('warranty-5-intro').body}</p>
            <div className="warranty-fields-grid">
              {['warranty-5-visits','warranty-5-included','warranty-5-charges','warranty-5-contract'].map((key) => <div className="warranty-field" key={key}><strong>{warranty(key).heading}</strong><span>{warranty(key).body}</span></div>)}
            </div>
            <p>{warranty('warranty-5-approval').body}</p>
          </section>
          <section className="terms-section warranty-claim-section">
            <h3>{warranty('warranty-6-heading').heading}</h3>
            <p>Clients can submit warranty claims directly through the <strong>Submit Warranty Claim</strong> button available at the top of this Warranty &amp; Maintenance page (available on website).</p>
            <p>To submit a claim, provide the project name, handover date, details of the defect and its location. Please attach photographs or videos of the reported issue wherever possible.</p>
            <p>EdenPlay may contact the client for further information or arrange an inspection of the reported issue.</p>
          </section>
          <section className="terms-section">
            <h3>{warranty('warranty-7-heading').heading}</h3>
            {['warranty-7-response','warranty-7-inspection','warranty-7-repair'].map((key) => <p className="warranty-lined" key={key}><strong>{warranty(key).heading}: </strong>{warranty(key).body}</p>)}
            <p>{warranty('warranty-7-delay').body}</p>
          </section>
          <section className="terms-section"><h3>{warranty('warranty-8-heading').heading}</h3><p>{warranty('warranty-8-body').body}</p><p>{warranty('warranty-8-agreement').body}</p></section>
          <section className="terms-section terms-acceptance warranty-signatures">
            <h3>{warranty('warranty-9-heading').heading}</h3>
            <div className="terms-signature-grid">
              <div><strong>{warranty('warranty-9-client-heading').heading}</strong>{['warranty-9-client-name','warranty-9-client-designation','warranty-9-client-signature','warranty-9-client-date'].map((key) => <p key={key}><strong>{warranty(key).heading}: </strong>{warranty(key).body}</p>)}</div>
              <div><strong>{warranty('warranty-9-company-heading').heading}</strong>{['warranty-9-company-signatory','warranty-9-company-signature','warranty-9-company-date','warranty-9-witness1','warranty-9-witness2'].map((key) => <p key={key}><strong>{warranty(key).heading}: </strong>{warranty(key).body}</p>)}</div>
            </div>
          </section>
        </div>
        </article>
      </div>
    </div>}
    {settlementOpen && <div className="terms-modal settlement-modal" role="dialog" aria-modal="true" aria-label="Final Settlement and Maintenance Guide" onClick={() => setSettlementOpen(false)}>
      <article className="terms-document settlement-document" onClick={(event) => event.stopPropagation()}>
        <div className="terms-toolbar">
          <span>{letterheadSetting('company_name') || 'EdenPlay'}</span>
          <div>
            <button type="button" onClick={(event) => requestLetterheadPrint(event.currentTarget.closest('.terms-document'))}>Print / Save PDF</button>
            <button type="button" className="terms-close" onClick={() => setSettlementOpen(false)} aria-label="Close Final Settlement and Maintenance Guide"><Icon name="close" size={20} /></button>
          </div>
        </div>
        <header className="terms-header">
          <div className="terms-letterhead">
            <img src={letterheadSetting('letterhead_logo_path')} alt="" onError={(event) => handleLetterheadLogoError(event.currentTarget)} />
            <address>
              <p>Address: {letterheadSetting('address')}</p>
              {letterheadSetting('corr_add').trim() && <p>Corr. Add: {letterheadSetting('corr_add')}</p>}
              <p>Phone: {letterheadSetting('phone')}</p>
              <p>Email: {letterheadSetting('email')}</p>
              <p>Website: {letterheadSetting('website_url') || 'Website address to be provided'}</p>
            </address>
          </div>
          <div className="terms-brand">
            <h2>{letterheadSetting('company_name') || 'EdenPlay'}</h2>
            <p>{letterheadSetting('letterhead_tagline') || 'Sports Infrastructure and Playground Solution'}</p>
          </div>
          <h3>FINAL SETTLEMENT &amp; MAINTENANCE GUIDE</h3>
        </header>
        <div className="settlement-content">
          <div className="settlement-project-fields">
            <div><strong>Project Name</strong><span>________________________________</span></div>
            <div><strong>Project Location</strong><span>____________________________</span></div>
            <div><strong>Client / School</strong><span>________________________________</span></div>
            <div><strong>Contractor</strong><span>EdenPlay</span></div>
            <div><strong>Original Contract Date</strong><span>____ / ____ / ______</span></div>
            <div><strong>Work Completion Date</strong><span>____ / ____ / ______</span></div>
          </div>

          <section className="settlement-section">
            <h3>1. FINAL PAYMENT SETTLEMENT</h3>
            <table className="settlement-table">
              <thead><tr><th>Particulars</th><th>Amount (₹)</th></tr></thead>
              <tbody>
                <tr><td>Total Contract Amount</td><td>____________________</td></tr>
                <tr><td>Extra Work Amount (if any)</td><td>____________________</td></tr>
                <tr><td>Total Project Cost</td><td>____________________</td></tr>
                <tr><td>Total Payment Received</td><td>____________________</td></tr>
                <tr><td>Final Outstanding Amount</td><td>____________________</td></tr>
              </tbody>
            </table>
            <div className="settlement-checkboxes">
              <strong>Payment Status:</strong>
              <label>[ ] Fully Settled</label>
              <label>[ ] Partially Settled – Balance Pending</label>
            </div>
            <div className="settlement-fields">
              <div><strong>Payment Mode</strong><span>Cash / Bank Transfer / UPI / Cheque</span></div>
              <div><strong>Transaction Reference</strong><span>______________________________________________</span></div>
            </div>
          </section>

          <section className="settlement-section">
            <h3>2. WORK COMPLETION &amp; HANDOVER</h3>
            <p>The client acknowledges that the completed project has been inspected and handed over, subject to any pending items or observations recorded below.</p>
            <p><strong>Pending work / defects / observations (if any):</strong></p>
            <div className="settlement-lines"><span /><span /></div>
          </section>

          <section className="settlement-section">
            <h3>3. MAINTENANCE RULES &amp; CONDITIONS</h3>
            <ol>
              <li><strong>Maintenance Responsibility:</strong> After handover, the client shall be responsible for routine cleaning, daily upkeep and proper use of the playground/court.</li>
              <li><strong>Proper Usage:</strong> The playground and sports facilities must be used for their intended purpose. Misuse, overloading, unauthorised modifications or careless handling may cause damage.</li>
              <li><strong>Damage Due to Misuse:</strong> Any damage caused by negligence, misuse, vandalism, unauthorised alterations or third-party activities shall be repaired at the client&apos;s cost.</li>
              <li><strong>Routine Inspection:</strong> The client should periodically inspect flooring, markings, fencing, drainage and sports equipment to identify maintenance requirements.</li>
              <li><strong>Water &amp; Drainage:</strong> The client shall keep drainage channels clear and avoid water accumulation on the playing surface.</li>
              <li><strong>Structural Changes:</strong> No drilling, cutting, modification or additional construction shall be carried out without appropriate technical advice.</li>
              <li><strong>Contractor Maintenance Support:</strong> EdenPlay may provide maintenance and repair services upon the client&apos;s request. Such services shall be separately quoted unless included in the original contract.</li>
              <li><strong>Warranty / Defect Liability:</strong> Defects arising from workmanship or materials supplied by the contractor shall be handled according to the warranty period and conditions in the original contract or a separate warranty certificate. Damage due to misuse, poor maintenance or external causes is excluded.</li>
              <li><strong>Maintenance Period:</strong> The agreed maintenance/warranty period shall be ______ months from the date of handover.</li>
              <li>Clients can submit warranty claims directly through the <strong>Submit Warranty Claim</strong> button available at the top of this Warranty &amp; Maintenance page (available on website).</li>
            </ol>
          </section>

          <section className="settlement-section">
            <h3>4. FINAL SETTLEMENT DECLARATION</h3>
            <p>Both parties confirm that the above payment details and project handover status are correct to the best of their knowledge. Once all outstanding amounts and recorded obligations have been fulfilled, the parties shall treat the financial settlement of this project as complete, subject to applicable warranty obligations, pending claims expressly recorded in this document and rights available under applicable law.</p>
          </section>

          <section className="settlement-section settlement-signatures">
            <h3>5. SIGNATURES</h3>
            <div className="settlement-signature-grid">
              <div><strong>FOR THE CLIENT / SCHOOL</strong><p>Name: _______________________________</p><p>Designation: __________________________</p><p>Signature &amp; Seal: ______________________</p><p>Date: ____ / ____ / ______</p></div>
              <div><strong>FOR EdenPlay</strong><p>Authorised Signatory: __________________</p><p>Signature: ____________________________</p><p>Date: ____ / ____ / ______</p></div>
              <div><strong>WITNESS 1</strong><p>Name: _______________________________</p><p>Signature: ____________________________</p></div>
              <div><strong>WITNESS 2</strong><p>Name: _______________________________</p><p>Signature: ____________________________</p></div>
            </div>
          </section>
        </div>
      </article>
    </div>}
    {activeProject && <div className="gallery-modal" role="dialog" aria-modal="true" aria-label={`${activeProject.title} project details and gallery`} onClick={() => setActiveProject(null)}>
      <div className="gallery-dialog" onClick={(event) => event.stopPropagation()}>
        <button className="gallery-close" onClick={() => setActiveProject(null)} aria-label="Close gallery"><Icon name="close" size={22} /></button>
        {activeImage && <div className="gallery-viewer">
          <img src={activeImage} alt={`${activeProject.title} ${activeImageIndex + 1}`} />
          <button className="gallery-control gallery-prev" onClick={() => navigateProject(-1)} disabled={activeProjectIndex <= 0} aria-label="Previous project"><Icon name="arrow" size={22} /></button>
          <button className="gallery-control gallery-next" onClick={() => navigateProject(1)} disabled={activeProjectIndex < 0 || activeProjectIndex >= projectNavigationList.length - 1} aria-label="Next project"><Icon name="arrow" size={22} /></button>
        </div>}
        <div className="gallery-details">
          <span>{activeProject.category}</span><h3>{activeProject.title}</h3>
          {activeProject.location && <p className="gallery-location"><strong>Location:</strong> {activeProject.location}</p>}
          {activeProject.description && <p className="gallery-description">{activeProject.description}</p>}
          <button className="gallery-back" onClick={() => setActiveProject(null)}>← Back to {selectedServiceLabel}</button>
        </div>
        {activeProject.images.length > 0 && <div className="gallery-thumbs">{activeProject.images.map((image, index) => <button key={image} className={index === activeImageIndex ? 'is-active' : ''} onClick={() => setActiveImageIndex(index)} aria-label={`View image ${index + 1}`}><img src={image} alt={`${activeProject.title} thumbnail ${index + 1}`} /></button>)}</div>}
      </div>
    </div>}
    <footer className="site-footer"><div className="container footer-inner"><Logo companyName={setting('company_name')} /><p>{setting('footer_tagline')}</p><span>{setting('footer_copyright').replace('{year}', String(currentYear))}</span></div></footer>
  </div>
}

export default App









