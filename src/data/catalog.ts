export type ServiceCategory = 'sports' | 'learning'

export type Service = {
  slug: string
  number: string
  title: string
  text: string
  image: string
  category: ServiceCategory
}

export type Project = {
  slug: string
  title: string
  category: string
  serviceSlug: string
  sortOrder?: number
  location: string
  description: string
  images: string[]
}

export type ProductCategory = 'sports' | 'kids'

export type Product = {
  slug: string
  title: string
  category: ProductCategory
  description: string
  features: string[]
  applications: string
  specifications: string
  images: string[]
}

const image = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=85`

export const sportsServices: Service[] = [
  { slug: 'cricket-grounds-turf', number: '01', title: 'Cricket Grounds & Turf', text: 'Cricket turf, practice pitches, nets, boundary areas and training facilities.', image: image('photo-1531415074968-036ba1b575da'), category: 'sports' },
  { slug: 'football-grounds', number: '02', title: 'Football Grounds', text: 'Full-size, mini, 5-a-side and 7-a-side football turfs.', image: image('photo-1553778263-73a83bab9b0c'), category: 'sports' },
  { slug: 'basketball-courts', number: '03', title: 'Basketball Courts', text: 'Full-size and half-court basketball facilities.', image: image('photo-1546519638-68e109498ffc'), category: 'sports' },
  { slug: 'badminton-courts', number: '04', title: 'Badminton Courts', text: 'Indoor and outdoor badminton facilities.', image: image('photo-1626224583764-f87db24ac4ea'), category: 'sports' },
  { slug: 'volleyball-courts', number: '05', title: 'Volleyball Courts', text: 'Indoor, outdoor and beach volleyball courts.', image: image('photo-1612872087720-bb876e2e67d1'), category: 'sports' },
  { slug: 'athletics-running-tracks', number: '06', title: 'Athletics & Running Tracks', text: 'Running tracks, jogging tracks and athletics facilities.', image: image('photo-1552674605-db6ffd4facb5'), category: 'sports' },
  { slug: 'rugby-grounds', number: '07', title: 'Rugby Grounds', text: 'Rugby fields, mini rugby grounds, goalposts and playing surfaces.', image: image('photo-1571394299833-5d8e724d25e8'), category: 'sports' },
  { slug: 'pickleball', number: '08', title: 'Pickleball', text: 'Professional pickleball court design, construction and installation for schools, clubs and recreational spaces.', image: image('photo-1687102618656-907b757ad5d9'), category: 'sports' },
]

export const learningServices: Service[] = [
  { slug: 'kids-playgrounds', number: '09', title: 'Kids Playgrounds', text: 'Swings, slides, seesaws, climbing frames and complete outdoor play areas.', image: '/images/kids-playground-equipment.png', category: 'learning' },
  { slug: 'kids-classroom-construction', number: '10', title: 'Kids Classroom Construction', text: 'Preschool and kindergarten classroom construction, interiors and child-friendly learning spaces.', image: image('photo-1503676260728-1c00da094a0b'), category: 'learning' },
  { slug: 'school-furniture-play-equipment', number: '11', title: 'School Furniture & Play Equipment', text: "Children's desks, chairs, storage units, educational toys, Montessori equipment and learning materials.", image: image('photo-1588072432836-e10032774350'), category: 'learning' },
]

export const services = [...sportsServices, ...learningServices]

export const products: Product[] = [
  { slug: 'artificial-grass', title: 'Artificial Grass', category: 'sports', description: 'Durable synthetic turf systems for sports grounds and recreational surfaces.', features: ['Consistent playing surface', 'Low routine maintenance', 'Outdoor-ready construction'], applications: 'Football turfs, multi-use grounds and recreational areas.', specifications: 'Pile, density and backing selected to suit the site and sport.', images: [image('photo-1553778263-73a83bab9b0c'), image('photo-1579952363873-27f3bade9f55')] },
  { slug: 'cricket-pitch', title: 'Cricket Pitch', category: 'sports', description: 'Purpose-built cricket pitch solutions for practice and match play.', features: ['Practice and match formats', 'Reliable ball response', 'Integrated ground preparation'], applications: 'Cricket grounds, academies and school sports facilities.', specifications: 'Pitch build-up and surface finish planned for the intended use.', images: [image('photo-1531415074968-036ba1b575da'), image('photo-1540747913346-19e32dc3e97e')] },
  { slug: 'flood-lights', title: 'Flood Lights', category: 'sports', description: 'Efficient sports lighting solutions for clear, extended play hours.', features: ['Even field illumination', 'Outdoor-rated fittings', 'Planning for player visibility'], applications: 'Sports turfs, courts, grounds and training areas.', specifications: 'Lighting layout and output are specified after a site assessment.', images: [image('photo-1461896836934-ffe607ba8211'), image('photo-1518609878373-06d740f60d8b')] },
  { slug: 'sports-nets', title: 'Sports Nets', category: 'sports', description: 'Protective and training nets designed around the sport and site.', features: ['Custom-fit netting', 'Boundary and practice use', 'Weather-conscious materials'], applications: 'Cricket nets, football turfs and multi-sport facilities.', specifications: 'Mesh, height and fixing details vary by application.', images: [image('photo-1508098682722-e99c43a406b2'), image('photo-1531415074968-036ba1b575da')] },
  { slug: 'seaming-tape', title: 'Seaming Tape', category: 'sports', description: 'Installation support material for strong, clean synthetic turf joins.', features: ['Designed for turf seams', 'Clean installation finish', 'Suitable for professional fitting'], applications: 'Artificial grass installation and repair work.', specifications: 'Selected alongside the compatible adhesive and turf system.', images: [image('photo-1586864387967-d02ef85d93e8'), image('photo-1518005020951-eccb494ad742')] },
  { slug: 'rubber-granules', title: 'Rubber Granules', category: 'sports', description: 'Performance infill material for comfort, resilience and ball response.', features: ['Shock-supporting infill', 'Helps turf resilience', 'Suitable for sports surfaces'], applications: 'Synthetic football turf and selected recreational surfaces.', specifications: 'Granule type and quantity depend on turf and performance requirements.', images: [image('photo-1518609878373-06d740f60d8b'), image('photo-1553778263-73a83bab9b0c')] },
  { slug: 'silica-sand', title: 'Silica Sand', category: 'sports', description: 'Graded infill material used in selected turf and sports surface systems.', features: ['Consistent grading', 'Supports turf stability', 'Installation-ready material'], applications: 'Artificial grass systems and sports surface preparation.', specifications: 'Grade and application quantity are selected for the turf specification.', images: [image('photo-1500530855697-b586d89ba3ee'), image('photo-1526232761682-d26e03ac148e')] },
  { slug: 'turf-nets', title: 'Turf Nets', category: 'sports', description: 'Netting systems that help contain play and protect surrounding areas.', features: ['Boundary containment', 'Clear sight lines', 'Site-specific fixing'], applications: 'Football turfs, practice areas and multi-use grounds.', specifications: 'Height, mesh and support posts are planned to suit the site.', images: [image('photo-1579952363873-27f3bade9f55'), image('photo-1517466787929-bc90951d0974')] },
  { slug: 'turf-adhesive', title: 'Turf Adhesive', category: 'sports', description: 'Professional bonding material for reliable artificial turf installation.', features: ['Made for turf systems', 'Supports durable seams', 'Used with compatible tape'], applications: 'Synthetic turf joins, edges and installation details.', specifications: 'Product compatibility and curing requirements should be confirmed before use.', images: [image('photo-1586864387967-d02ef85d93e8'), image('photo-1596464716127-f2a82984de30')] },
  { slug: 'kids-swings', title: 'Kids Swings', category: 'kids', description: 'Playground swing sets designed for safe, active outdoor movement.', features: ['Child-friendly play motion', 'Robust support structure', 'Outdoor playground use'], applications: 'Schools, parks, preschools and residential play areas.', specifications: 'Configuration, seats and safety surfacing depend on the installation site.', images: [image('photo-1596464716127-f2a82984de30'), image('photo-1560089000-7433a4ebbd64')] },
  { slug: 'playground-slides', title: 'Playground Slides', category: 'kids', description: 'Colourful slide elements for engaging outdoor play environments.', features: ['Single and multi-play formats', 'Smooth child-friendly surfaces', 'Can be combined with towers'], applications: 'Kids playgrounds, schools and recreation spaces.', specifications: 'Height, access and landing area are selected for age group and site.', images: [image('photo-1596464716127-f2a82984de30'), image('photo-1564429238961-4f68f5c8f1aa')] },
  { slug: 'seesaw', title: 'Seesaw', category: 'kids', description: 'Classic balance-play equipment for shared playground experiences.', features: ['Interactive group play', 'Strong central support', 'Outdoor-ready finish'], applications: 'Schools, parks, playgrounds and community spaces.', specifications: 'Seat layout and safety clearance are confirmed during planning.', images: [image('photo-1564429238961-4f68f5c8f1aa'), image('photo-1576013551627-0cc20b96c2a7')] },
  { slug: 'climbing-frames-jungle-gym', title: 'Climbing Frames / Jungle Gym', category: 'kids', description: 'Climbing structures that encourage movement, coordination and exploration.', features: ['Multiple climbing routes', 'Active physical play', 'Modular playground planning'], applications: 'Outdoor play areas, schools and recreational campuses.', specifications: 'Layout, height and fall zone are tailored to the intended age group.', images: [image('photo-1560089000-7433a4ebbd64'), image('photo-1596464716127-f2a82984de30')] },
  { slug: 'spring-riders', title: 'Spring Riders', category: 'kids', description: 'Compact spring-mounted riders for imaginative playground play.', features: ['Space-efficient format', 'Imaginative themes', 'Robust spring base'], applications: 'Preschools, playgrounds, parks and school campuses.', specifications: 'Rider design and anchoring are chosen for the site and user group.', images: [image('photo-1560785496-3c9d27877182'), image('photo-1576013551627-0cc20b96c2a7')] },
  { slug: 'merry-go-round', title: 'Merry-Go-Round', category: 'kids', description: 'Shared rotating play equipment for lively outdoor spaces.', features: ['Group participation', 'Stable platform design', 'Playground-ready construction'], applications: 'Schools, parks, play areas and community recreation spaces.', specifications: 'Capacity and clearance are confirmed with the site layout.', images: [image('photo-1576013551627-0cc20b96c2a7'), image('photo-1564429238961-4f68f5c8f1aa')] },
  { slug: 'indoor-play-equipment', title: 'Indoor Play Equipment', category: 'kids', description: 'Indoor play systems for active, structured spaces in schools and centres.', features: ['Indoor-friendly materials', 'Multi-activity play', 'Designed for supervised spaces'], applications: 'Indoor playrooms, preschools, malls and activity centres.', specifications: 'Room dimensions, age group and floor protection guide the final system.', images: [image('photo-1560089000-7433a4ebbd64'), image('photo-1509062522246-3755977927d7')] },
  { slug: 'montessori-equipment', title: 'Montessori Equipment', category: 'kids', description: 'Purposeful learning and play equipment for child-led development spaces.', features: ['Hands-on learning support', 'Age-appropriate formats', 'Organised classroom use'], applications: 'Montessori rooms, preschools and early-learning classrooms.', specifications: 'Selection varies by learning objective, room and age group.', images: [image('photo-1588072432836-e10032774350'), image('photo-1503676260728-1c00da094a0b')] },
  { slug: 'kids-classroom-furniture', title: 'Kids Classroom Furniture', category: 'kids', description: 'Child-scaled furniture for comfortable, practical learning environments.', features: ['Child-friendly proportions', 'Durable classroom surfaces', 'Flexible room planning'], applications: 'Preschools, kindergartens and children’s learning spaces.', specifications: 'Desk, chair, storage and finish choices depend on the room plan.', images: [image('photo-1503676260728-1c00da094a0b'), image('photo-1588072432836-e10032774350')] },
]

export const sampleProjects: Project[] = [
  { slug: 'cricket-training-ground', title: 'Cricket Training Ground', category: 'Cricket Grounds & Turf', serviceSlug: 'cricket-grounds-turf', location: 'Sample project location', description: '', images: [image('photo-1531415074968-036ba1b575da'), image('photo-1540747913346-19e32dc3e97e'), image('photo-1579952363873-27f3bade9f55'), image('photo-1575361204480-aadea25e6e68')] },
  { slug: 'rugby-community-field', title: 'Rugby Community Field', category: 'Rugby Grounds', serviceSlug: 'rugby-grounds', location: 'Sample project location', description: '', images: [image('photo-1518609878373-06d740f60d8b'), image('photo-1508098682722-e99c43a406b2'), image('photo-1526232761682-d26e03ac148e'), image('photo-1551958219-acbc608c6377')] },
  { slug: 'football-turf-arena', title: 'Football Turf Arena', category: 'Football Grounds', serviceSlug: 'football-grounds', location: 'Sample project location', description: '', images: [image('photo-1553778263-73a83bab9b0c'), image('photo-1579952363873-27f3bade9f55'), image('photo-1526232761682-d26e03ac148e'), image('photo-1517466787929-bc90951d0974')] },
  { slug: 'basketball-court', title: 'Basketball Court', category: 'Basketball Courts', serviceSlug: 'basketball-courts', location: 'Sample project location', description: '', images: [image('photo-1546519638-68e109498ffc'), image('photo-1518407613690-d9fc990e795f'), image('photo-1505666287802-931dc83948e9'), image('photo-1579952363873-27f3bade9f55')] },
  { slug: 'badminton-hall', title: 'Badminton Hall', category: 'Badminton Courts', serviceSlug: 'badminton-courts', location: 'Sample project location', description: '', images: [image('photo-1626224583764-f87db24ac4ea'), image('photo-1595435934249-5df7ed86e1c0'), image('photo-1546519638-68e109498ffc'), image('photo-1552674605-db6ffd4facb5')] },
  { slug: 'volleyball-court', title: 'Volleyball Court', category: 'Volleyball Courts', serviceSlug: 'volleyball-courts', location: 'Sample project location', description: '', images: [image('photo-1612872087720-bb876e2e67d1'), image('photo-1521412644187-c49fa049e84d'), image('photo-1518609878373-06d740f60d8b'), image('photo-1553778263-73a83bab9b0c')] },
  { slug: 'running-track', title: 'Athletics Running Track', category: 'Athletics & Running Tracks', serviceSlug: 'athletics-running-tracks', location: 'Sample project location', description: '', images: [image('photo-1552674605-db6ffd4facb5'), image('photo-1461896836934-ffe607ba8211'), image('photo-1530137073520-4e7c3c6b8f4c'), image('photo-1483721310020-03333e577078')] },
  { slug: 'outdoor-play-area', title: 'Outdoor Play Area', category: 'Kids Playgrounds', serviceSlug: 'kids-playgrounds', location: 'Sample project location', description: '', images: [image('photo-1560089000-7433a4ebbd64'), image('photo-1596464716127-f2a82984de30'), image('photo-1564429238961-4f68f5c8f1aa'), image('photo-1576013551627-0cc20b96c2a7')] },
  { slug: 'early-learning-classroom', title: 'Early Learning Classroom', category: 'Kids Classroom Construction', serviceSlug: 'kids-classroom-construction', location: 'Sample project location', description: '', images: [image('photo-1503676260728-1c00da094a0b'), image('photo-1588072432836-e10032774350'), image('photo-1509062522246-3755977927d7'), image('photo-1497486751825-1233686d5d80')] },
  { slug: 'school-play-equipment', title: 'School Furniture & Play Equipment', category: 'School Furniture & Play Equipment', serviceSlug: 'school-furniture-play-equipment', location: 'Sample project location', description: '', images: [image('photo-1588072432836-e10032774350'), image('photo-1560785496-3c9d27877182'), image('photo-1509062522246-3755977927d7'), image('photo-1544717305-2782549b5136')] },
]
