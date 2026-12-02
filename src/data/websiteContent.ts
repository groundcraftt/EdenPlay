export type WebsiteContentSeed = {
  section_key: string
  label: string
  heading: string
  body: string
}

export const websiteContentDefaults: WebsiteContentSeed[] = [
  {
    section_key: 'intro',
    label: 'About EdenPlay',
    heading: 'About EdenPlay',
    body: 'EdenPlay is a Bihar-based sports infrastructure and recreational space development company serving clients across India. We plan and build sports grounds, courts and purposeful recreational spaces, along with children’s playgrounds featuring swings, slides and climbing equipment.',
  },
  { section_key: 'intro-label', label: 'Intro eyebrow', heading: 'Bihar-Based. Serving All of India.', body: '' },
  { section_key: 'services-label', label: 'Services eyebrow', heading: 'What we do', body: '' },
  {
    section_key: 'services-overview',
    label: 'Services overview',
    heading: 'Built around the game.',
    body: 'Purposeful planning. Honest materials. Spaces made to last through every season of play.',
  },
  { section_key: 'products-label', label: 'Products eyebrow', heading: 'Product catalogue', body: '' },
  {
    section_key: 'products-overview',
    label: 'Products overview',
    heading: 'Materials and play made purposeful.',
    body: 'Explore the products that support EdenPlay sports environments, playgrounds and learning spaces.',
  },
  { section_key: 'projects-label', label: 'Projects eyebrow', heading: 'Our projects', body: '' },
  {
    section_key: 'projects-overview',
    label: 'Projects overview',
    heading: 'Made for real life.',
    body: 'Every brief is different. Our commitment to thoughtful execution stays the same.',
  },
  { section_key: 'why-label', label: 'Why EdenPlay eyebrow', heading: 'Why EdenPlay', body: '' },
  {
    section_key: 'why-overview',
    label: 'Why EdenPlay overview',
    heading: 'Good spaces start with good questions.',
    body: 'We listen closely, plan carefully and stay involved throughout the build. It is a simple approach, but it changes the result.',
  },
  {
    section_key: 'why-thoughtful',
    label: 'Why EdenPlay: Thoughtful from the start',
    heading: 'Thoughtful from the start',
    body: 'Every detail begins with understanding the people and play the space is for.',
  },
  {
    section_key: 'why-clear',
    label: 'Why EdenPlay: Clear by design',
    heading: 'Clear by design',
    body: 'Practical communication keeps every stage of a project moving with confidence.',
  },
  {
    section_key: 'why-lived-in',
    label: 'Why EdenPlay: Made to be lived in',
    heading: 'Made to be lived in',
    body: 'We care about how a space feels on day one — and years after.',
  },
  { section_key: 'contact-label', label: 'Contact eyebrow', heading: 'Contact EdenPlay', body: '' },
  {
    section_key: 'contact-overview',
    label: 'Contact overview',
    heading: 'Let’s build a place people remember.',
    body: 'EdenPlay is a Bihar-based sports and recreational infrastructure company serving clients across India.',
  },
]

export const siteSettingsDefaults: Record<string, string> = {
  company_name: 'EdenPlay',
  company_description: 'Bihar-based sports and recreational infrastructure company',
  coverage: 'Pan India',
  address: 'Business address to be provided',
  corr_add: '',
  phone: 'Contact number to be provided',
  whatsapp: 'Contact number to be provided',
  email: 'Business email to be provided',
  website_url: '',
  instagram_url: '',
  facebook_url: '',
  linkedin_url: '',
  youtube_url: '',
  footer_tagline: 'Sports infrastructure, thoughtfully built.',
  footer_copyright: '© {year} EdenPlay',
  social_follow_label: 'Follow EdenPlay',
  social_links_note: 'Official social links will be added when provided.',
}

export const companyLetterheadDefaults: Record<string, string> = {
  company_name: 'EdenPlay',
  letterhead_tagline: 'Sports Infrastructure and Playground Solution',
  address: '',
  corr_add: '',
  phone: '',
  email: '',
  website_url: '',
  letterhead_logo_path: '/edenplay-logo.jpeg',
}

export const contentHeadingEmphasis: Record<string, string> = {
  'services-overview': 'the game.',
  'products-overview': 'made purposeful.',
  'projects-overview': 'real life.',
  'why-overview': 'good questions.',
  'contact-overview': 'people remember.',
}
