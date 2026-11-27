# GroundCraft static content import preview

Generated from the current public website source in [src/data/catalog.ts](../src/data/catalog.ts) and [src/App.tsx](../src/App.tsx).

No Supabase insert, update, delete, or Storage upload was executed while preparing this preview.

## Exact records found

- Services: **10**
- Products: **18**
- Projects: **10** (`sampleProjects`, currently labelled as temporary sample gallery content in the public UI)
- Product image references: **36** (2 per static product)
- Project image references: **40** (4 per static project)
- Local public image assets referenced by the catalogue: **1** (`public/images/kids-playground-equipment.png`)
- Intro content: **1** static `site_content` candidate (`section_key = intro`)

## Services

Cricket Grounds & Turf; Rugby Grounds; Football Grounds; Basketball Courts; Badminton Courts; Volleyball Courts; Athletics & Running Tracks; Kids Playgrounds; Kids Classroom Construction; School Furniture & Play Equipment.

## Products

### Sports

Artificial Grass; Cricket Pitch; Flood Lights; Sports Nets; Seaming Tape; Rubber Granules; Silica Sand; Turf Nets; Turf Adhesive.

### Kids

Kids Swings; Playground Slides; Seesaw; Climbing Frames / Jungle Gym; Spring Riders; Merry-Go-Round; Indoor Play Equipment; Montessori Equipment; Kids Classroom Furniture.

## Projects

Cricket Training Ground; Rugby Community Field; Football Turf Arena; Basketball Court; Badminton Hall; Volleyball Court; Athletics Running Track; Outdoor Play Area; Early Learning Classroom; School Furniture & Play Equipment.

## Import safety

The Admin Panel importer in [adminRepository.ts](../src/services/adminRepository.ts) checks every service, product, and project by stable `slug` before inserting. Existing rows are skipped and never overwritten. Product features, applications, and specifications are stored together in the existing `products.specifications` JSON column. Image references are inserted in display order into `product_images` and `project_images`; external references are preserved without attempting to delete them from Storage.

Static projects are imported as drafts because the source names the collection `sampleProjects`. This prevents the site from presenting sample records as confirmed completed projects. Static products are imported as published catalogue records.

The import remains manual and confirmation-gated in the Admin Panel. It has not been executed.
