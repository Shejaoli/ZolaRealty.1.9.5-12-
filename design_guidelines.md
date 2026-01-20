# Design Guidelines: Real Estate Listing Detail Page

## Design Approach
**Reference-Based**: Combining Airbnb's property showcase photography, Sotheby's luxury presentation, and Stripe's professional restraint. Navy Blue (#0F172A) as primary creates trust and sophistication, Burnt Orange (#C2410C) as accent provides warmth and urgency for CTAs.

## Color System
**Primary**: Navy Blue #0F172A (headers, text, primary buttons)
**Accent**: Burnt Orange #C2410C (CTAs, highlights, active states)
**Neutrals**: Slate grays (#F8FAFC, #E2E8F0, #64748B) for backgrounds and borders
**Success**: Emerald green for availability badges
**Text**: Navy Blue for primary, Slate-600 for secondary

## Typography System
**Font Families** (Google Fonts):
- Display: Inter (700, 600) - Property titles, section headers
- Body: Inter (400, 500) - Descriptions, specs, forms
- Accent: Playfair Display (600) - Price, luxury touches

**Type Scale**:
- Property Title: 2.5rem (bold)
- Price: 2rem (Playfair Display, semibold)
- Section Headers: 1.5rem
- Body: 1rem
- Metadata: 0.875rem

## Layout System
**Spacing Primitives**: Tailwind units of 4, 6, 8, 12, 16, 24
**Container**: max-w-7xl with px-6
**Section Padding**: py-16 desktop, py-12 mobile

## Page Structure

### Image Gallery Section (Top)
**Main Gallery Layout**:
- Primary hero image: Full-width, 60vh height
- Thumbnail strip overlay (bottom-right): 4-5 preview thumbnails (100px each) with "+12 photos" indicator
- Controls: Full-screen view button, navigation arrows, favorite heart icon
- Image counter overlay (top-left): "1 / 24"
- All overlays: Blurred background with white text

### Content Grid (Two-Column Desktop)
**Left Column (65% width)**:

**Property Header**:
- Price (Burnt Orange, Playfair Display, large)
- Full address with location pin icon
- Property status badge (For Sale/Under Contract)
- Share and save icons

**Key Details Grid**:
- 4-column grid: Bedrooms, Bathrooms, Square Footage, Lot Size
- Large numbers with small labels, icons above numbers

**Description Section**:
- Section header "About This Property"
- Rich paragraph content (max-w-prose)
- "Show More" expansion if text exceeds 5 lines

**Features & Amenities**:
- Section header
- Multi-column checklist (2 columns): checkmarks in Burnt Orange
- Categories: Interior, Exterior, Community

**Location & Neighborhood**:
- Embedded map (400px height)
- Nearby amenities list with distance indicators
- Walkability/transit score badges

**Right Column (35% width, Sticky)**:

**Contact Agent Card**:
- Agent photo (circular, 80px)
- Name, title, company
- Contact form fields: Name, Email, Phone, Message
- Primary CTA button "Request Information" (Burnt Orange background)
- Secondary button "Schedule Tour"
- Agent credentials/certifications

**Property Quick Stats**:
- Listing ID, Days on Market, Property Type
- Year Built, HOA Fees, Tax Information

**Similar Properties Section** (Below Grid):
- Section header "Similar Listings"
- 3-column grid of property cards (same style as existing guidelines)

## Component Details

### Image Gallery Component
- Main image with smooth transitions
- Thumbnail grid appears on hover
- Click opens full-screen lightbox with keyboard navigation
- All gallery controls have blurred backgrounds for visibility

### Contact Form
- Input fields: 1px Navy Blue border, rounded corners
- Focus state: 2px Burnt Orange ring
- Labels above fields (Navy Blue)
- Submit button: Burnt Orange background, white text
- Form includes privacy notice below submit

### Property Specifications Table
- Clean two-column layout (label: value)
- Alternating subtle background for rows
- Section dividers between categories
- Icons next to key specs

## Icons
**Heroicons** (outline): bed, bath, ruler, map-pin, heart, share, phone, envelope, check-circle, arrow-right, camera

## Images

### Hero Gallery
**Primary Images**: Professional real estate photography showcasing property exterior, living spaces, kitchen, bedrooms, bathrooms, backyard. High-resolution, properly lit. 24+ images total.

### Map Integration
**Interactive Map**: Embedded Google Maps or Mapbox showing property location with surrounding area context.

### Agent Photo
**Professional Headshot**: High-quality portrait on neutral background, circular crop.

## Animations
**Purposeful Only**:
- Gallery transitions: 300ms fade
- Sticky sidebar: Smooth scroll behavior
- Form focus: 200ms border color transition
- Card hover: translateY(-2px) shadow increase

## Accessibility
- Gallery keyboard navigation (arrow keys)
- Form labels visible and associated
- Focus indicators: 2px Burnt Orange ring
- Alt text for all images
- ARIA labels for icon buttons
- Contact form validation messages