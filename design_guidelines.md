# Design Guidelines: High-End Real Estate Platform

## Design Approach
**Reference-Based**: Drawing from Airbnb's property card aesthetics, Stripe's professional restraint, and luxury real estate platforms like Sotheby's. This creates sophistication while maintaining marketplace functionality.

## Typography System

**Font Families** (Google Fonts):
- Display: Inter (700, 600) - Headers, property prices
- Body: Inter (400, 500) - Descriptions, metadata
- Accent: Playfair Display (600) - Featured headlines, luxury touches

**Type Scale**:
- Hero Headline: 3.5rem/4.5rem (desktop/mobile)
- Section Headers: 2.5rem/3rem
- Property Titles: 1.5rem
- Body Text: 1rem
- Metadata: 0.875rem
- Price Tags: 1.75rem (semibold)

## Layout System

**Spacing Primitives**: Tailwind units of 2, 4, 6, 8, 12, 16, 24
- Component padding: p-6, p-8
- Section spacing: py-16, py-24
- Grid gaps: gap-4, gap-6, gap-8
- Container: max-w-7xl with px-6

**Grid Strategy**:
- Property Cards: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Blog Grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Featured Properties: 2-column asymmetric split

## Component Library

### Navigation
**Sticky Header** with backdrop blur:
- Logo (left), search bar (center), user menu + CTA button (right)
- Secondary nav: Property Types, Locations, For Sale/Rent tabs
- Mobile: Hamburger menu with slide-out drawer

### Property Cards
**Elevated Card Design**:
- Large image (16:10 ratio) with badge overlays (Featured/New/Sold)
- Price (prominent, top-right overlay with blur background)
- Property title, location with pin icon
- Key specs: beds, baths, sqft in icon grid
- Favorite heart icon (top-right)
- Subtle shadow on hover with 2px lift transform

### Search & Filters
**Inline Filter Bar**:
- Location autocomplete, price range slider, property type chips
- Advanced filters in expandable panel
- Active filter pills with dismiss option

### Hero Section (Homepage)
**Full-Width Split Layout** (60/40):
- Left: Large hero image showcase (high-end property exterior/interior)
- Right: Search overlay card with blur background containing:
  - Headline: "Find Your Dream Property"
  - Subheadline describing unique value
  - Location search + Quick filters
  - Primary CTA: "Start Searching"
- Height: 85vh on desktop, stacks on mobile

### Blog Components
**Magazine-Style Cards**:
- Large feature image (2:1 ratio)
- Category tag, reading time, date
- Title (Playfair Display accent)
- Author info with avatar
- Excerpt preview (2 lines max)

### Footer
**Three-Column Layout**:
- Company info + social links
- Quick navigation (Buy, Sell, Rent, Blog)
- Newsletter signup with inline form
- Contact info, trust badges, legal links

## Animations
**Minimal & Purposeful**:
- Card hover: translateY(-2px) + shadow increase
- Image lazy load: subtle fade-in
- Filter panel: slide-down expansion
- All transitions: 200-300ms ease-in-out

## Images

### Homepage Hero
**Primary Image**: Luxury property exterior at golden hour - modern architecture with clean lines, floor-to-ceiling windows. Professional real estate photography quality.

### Property Listings
**Card Images**: Mix of exterior shots, living rooms, kitchens - all professional photography. Consistent 16:10 aspect ratio across all cards.

### Blog
**Featured Images**: Lifestyle imagery - moving boxes, interior design, neighborhood scenes, market charts. 2:1 aspect ratio for horizontal cards.

### About/Contact Sections  
**Team Photos**: Professional headshots in consistent style. Office environment shots for credibility.

## Icons
**Heroicons** (outline style via CDN) for UI elements: search, filter, heart, bed, bath, location pin, arrow, menu, close, user profile.

## Accessibility
- Form inputs with visible labels, consistent border treatment in both modes
- Focus states: 2px accent color ring
- Min touch targets: 44x44px
- ARIA labels on icon-only buttons
- Color contrast meets WCAG AA in both light/dark modes

## Dark Mode Strategy
Theme toggle in header. Implement using CSS custom properties or Tailwind dark: variant. Key differences:
- Background transitions smoothly between modes
- Maintain card elevation through subtle borders in dark mode
- Property images remain vibrant, UI elements adjust
- Search overlays with appropriate blur + background opacity