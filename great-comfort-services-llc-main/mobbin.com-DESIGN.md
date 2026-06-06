# Design System Inspired by Mobbin

## 1. Visual Theme & Atmosphere

Mobbin's design system embodies a clean, minimalist aesthetic that prioritizes clarity and accessibility for design professionals. The interface exudes professionalism through a restrained color palette, generous whitespace, and refined typography. The system balances a contemporary dark-influenced neutral foundation with subtle accent highlights, creating an environment where curated design inspiration takes visual center stage. The overall mood is inviting yet professional, with an emphasis on discoverability and seamless navigation through vast repositories of UI/UX examples.

**Key Characteristics**
- Minimalist, distraction-free interface design
- Heavy use of neutral grayscale with selective color accents
- Clean typography with generous whitespace
- Refined button treatments with varied semantic states
- Modern, accessible interaction patterns
- Professional yet approachable aesthetic

## 2. Color Palette & Roles

### Primary
- **Charcoal** (`#141414`): Primary text color, dominant interface element, used in 651 instances for maximum contrast and readability
- **Dark Slate** (`#1D1F27`): Secondary dark tone used for supporting UI elements and container backgrounds

### Accent Colors
- **Coral** (`#FF715B`): Call-to-action highlight and brand accent for premium features
- **Slate Blue** (`#3C5CCF`): Secondary accent for interactive elements and data visualization
- **Warm Gray** (`#6D6156`): Tertiary accent for subtle design details

### Interactive
- **Black** (`#000000`): Highest contrast interactive states and semantic emphasis
- **Deep Charcoal** (`#404040`): Button backgrounds and hover states

### Neutral Scale
- **Light Gray** (`#ADADAD`): Secondary text, disabled states, and subtle dividers (used 104 times)
- **Medium Gray** (`#707070`): Tertiary text, placeholder text, and supporting content (used 50 times)
- **Off-White** (`#EDEDED`): Subtle background tints and light containers
- **Light Neutral** (`#C2C2C2`): Border strokes and fine dividers

### Surface & Borders
- **White** (`#FFFFFF`): Primary surface background and card containers (used 68 times)
- **Semi-Transparent Black** (`#0000`): Overlay states and transparent modals

## 3. Typography Rules

### Font Family
- **Primary Font:** Saans with fallback to `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- **Secondary Font:** Saans (system font stack) for all text roles

### Hierarchy

| Role | Font | Size | Weight | Line Height | Letter Spacing | Notes |
|------|------|------|--------|-------------|----------------|-------|
| Display/H1 | Saans | 80px | 652 | 80px | 0px | Hero headline, maximum impact |
| Heading/H2 | Saans | 24px | 600 | 32px | 0px | Section headings and major titles |
| Subheading | Saans | 20px | 600 | 28px | 0px | Secondary titles and emphasis |
| Body | Saans | 20px | 440 | 26px | 0px | Primary content and descriptions |
| Body Secondary | Saans | 16px | 400 | 24px | 0px | Navigation, secondary text |
| Small | Saans | 14px | 400 | 20px | 0px | Captions, helper text, metadata |
| Button | Saans | 16px | 600 | 22px | 0px | Interactive button labels |
| Link | Saans | 16px | 400 | 24px | 0px | Inline and standalone links |
| Code | Saans | 12px | 400 | 18px | 0px | Code blocks and monospace content |

### Principles
- Generous line height (120–130% of font size) ensures readability across device sizes
- Weight contrast (400, 440, 600, 652) creates clear visual hierarchy
- All typography uses Saans for consistent brand voice
- Larger base sizes (16px minimum) support accessibility and reduce cognitive load
- Letter spacing remains consistent at 0px for professional polish

## 4. Component Stylings

### Buttons

#### Primary Button
- **Background:** `#141414`
- **Text Color:** `#FFFFFF`
- **Font Size:** `16px`
- **Font Weight:** `600`
- **Padding:** `12px 24px`
- **Border Radius:** `9999px`
- **Height:** `40px`
- **Line Height:** `22px`
- **Border:** `0px solid transparent`
- **Box Shadow:** `none`
- **Hover State:** Background `#000000`, text `#FFFFFF`
- **Active State:** Background `#0A0A0A`, text `#FFFFFF`
- **Disabled State:** Background `#707070`, text `#FFFFFF`, opacity `0.6`

#### Secondary Button
- **Background:** `rgba(237, 237, 237, 0.72)`
- **Text Color:** `#141414`
- **Font Size:** `16px`
- **Font Weight:** `600`
- **Padding:** `12px 24px`
- **Border Radius:** `9999px`
- **Height:** `40px`
- **Line Height:** `22px`
- **Border:** `1px solid #EDEDED`
- **Box Shadow:** `none`
- **Hover State:** Background `#FFFFFF`, border `1px solid #C2C2C2`
- **Active State:** Background `#E0E0E0`, border `1px solid #ADADAD`

#### Ghost Button
- **Background:** `rgba(0, 0, 0, 0)`
- **Text Color:** `#ADADAD`
- **Font Size:** `16px`
- **Font Weight:** `600`
- **Padding:** `12px 20px`
- **Border Radius:** `12px`
- **Height:** `36px`
- **Line Height:** `22px`
- **Border:** `0px solid transparent`
- **Box Shadow:** `none`
- **Hover State:** Background `rgba(173, 173, 173, 0.1)`, text `#141414`
- **Active State:** Background `rgba(173, 173, 173, 0.2)`, text `#000000`

#### Tertiary Button
- **Background:** `rgba(0, 0, 0, 0)`
- **Text Color:** `#141414`
- **Font Size:** `16px`
- **Font Weight:** `400`
- **Padding:** `10px 16px`
- **Border Radius:** `12px`
- **Height:** `36px`
- **Line Height:** `24px`
- **Border:** `0px solid transparent`
- **Box Shadow:** `none`
- **Hover State:** Background `rgba(0, 0, 0, 0.05)`, text `#000000`

### Navigation Bar
- **Background:** `rgba(237, 237, 237, 0.72)`
- **Text Color:** `#141414`
- **Font Size:** `16px`
- **Font Weight:** `400`
- **Padding:** `8px 24px`
- **Border Radius:** `9999px`
- **Height:** `60px`
- **Line Height:** `24px`
- **Border:** `0px solid transparent`
- **Box Shadow:** `rgba(0, 0, 0, 0.04) 0px 1px 2px 0px`
- **Active Link:** Font weight `600`, text color `#000000`
- **Hover Link:** Text color `#404040`

### Cards & Containers
- **Background:** `#FFFFFF`
- **Border Radius:** `12px`
- **Border:** `1px solid #EDEDED`
- **Box Shadow:** `rgba(0, 0, 0, 0.04) 0px 1px 2px 0px`
- **Padding:** `24px`
- **Hover State:** Box shadow `rgba(0, 0, 0, 0.08) 0px 4px 8px 0px`, border `1px solid #C2C2C2`

### Inputs & Forms
- **Background:** `#FFFFFF`
- **Text Color:** `#141414`
- **Placeholder Color:** `#707070`
- **Font Size:** `16px`
- **Padding:** `12px 16px`
- **Border Radius:** `8px`
- **Border:** `1px solid #EDEDED`
- **Height:** `44px`
- **Focus State:** Border `1px solid #3C5CCF`, box shadow `0px 0px 0px 3px rgba(60, 92, 207, 0.1)`
- **Error State:** Border `1px solid #FF715B`, text color `#FF715B`
- **Disabled State:** Background `#EDEDED`, text color `#ADADAD`, border `1px solid #C2C2C2`

### Links
- **Text Color:** `#141414`
- **Font Size:** `16px`
- **Font Weight:** `400`
- **Text Decoration:** `none`
- **Padding:** `0px`
- **Border Radius:** `0px`
- **Hover State:** Text color `#3C5CCF`, text decoration `underline`
- **Active State:** Text color `#000000`
- **Disabled State:** Text color `#ADADAD`, cursor `not-allowed`

### Badges
- **Background:** `#ADADAD`
- **Text Color:** `#FFFFFF`
- **Font Size:** `12px`
- **Font Weight:** `600`
- **Padding:** `4px 8px`
- **Border Radius:** `6px`
- **Height:** `24px`
- **New Badge Background:** `#141414`
- **Updated Badge Background:** `#707070`

## 5. Layout Principles

### Spacing System

The spacing system uses an 8px base unit, scaling across all components and layouts:

- **4px:** Micro-spacing between icon and text, tight component pairs
- **8px:** Component internal padding, minimal gaps
- **12px:** Button and input padding, small group spacing
- **16px:** Horizontal gaps between navigation items, section dividers
- **20px:** Card padding, medium spacing between elements
- **24px:** Container padding, heading spacing
- **28px:** Section spacing
- **32px:** Major layout spacing, container separation
- **40px:** Large content gaps, section breaks
- **48px:** Hero section margins, major grouping
- **64px:** Page section separation
- **80px:** Maximum top/bottom page padding

### Grid & Container

- **Max Container Width:** `1440px` for large screens
- **Grid Columns:** 12-column grid for web, 1-column for mobile
- **Gutter:** `24px` horizontal margin between columns
- **Side Margins:** `24px` on desktop, `16px` on tablet, `12px` on mobile
- **Section Pattern:** Hero → Navigation → Content → Footer with consistent spacing

### Whitespace Philosophy

Mobbin employs a generous whitespace approach that prioritizes breathing room and visual clarity. Margins and padding are intentional, creating visual pauses between content sections. Whitespace is used strategically to guide user attention toward design inspirations and reduce cognitive friction. Container backgrounds remain white or near-white to maintain focus on content while darker neutral text ensures legibility.

### Border Radius Scale

- **4px:** Micro-interactive elements, subtle badges
- **6px:** Small badges and tags
- **8px:** Form inputs, small cards
- **12px:** Medium cards, button variants, modals
- **16px 16px 0px 0px:** Image corners (asymmetric for gallery cards)
- **9999px:** Buttons and navigation bars (pill shape for maximum affordance)

## 6. Depth & Elevation

| Level | Treatment | Use |
|-------|-----------|-----|
| Flat | No shadow | Neutral text, backgrounds, primary surfaces |
| Subtle | `rgba(0, 0, 0, 0.04) 0px 1px 2px 0px` | Navigation bars, default cards, borders |
| Raised | `rgba(0, 0, 0, 0.08) 0px 4px 8px 0px` | Hover card states, floating elements, overlays |
| Elevated | `rgba(0, 0, 0, 0.12) 0px 8px 16px 0px` | Modals, dropdowns, dialogs, tooltips |
| Maximum | `rgba(0, 0, 0, 0.16) 0px 12px 24px 0px` | Full-screen overlays, priority notifications |

**Shadow Philosophy:** Mobbin uses restrained, subtle shadows that enhance depth without creating visual noise. Shadows employ low-opacity black (`rgba(0, 0, 0, 0.04–0.16)`) at specific vertical offsets (1px–12px) to suggest hovering above the page surface. Inset borders (`oklab(0.37054 0.0000169128 0.00000742078 / 0.16) 0px 0px 0px 1px inset`) provide discrete visual separation for form elements. The system prioritizes transparency and subtlety, keeping attention on content rather than chrome.

## 7. Do's and Don'ts

### Do
- Use `#141414` for all primary text and default interactive states
- Apply pill-shaped buttons (`border-radius: 9999px`) for primary and secondary CTAs
- Maintain minimum `16px` font sizes for body copy across all breakpoints
- Use generous whitespace (24px–48px) between major content sections
- Stack navigation items horizontally on desktop with 8px padding
- Apply hover states with subtle background color shifts (5–10% opacity increase)
- Use the full Saans font family with weight variations (400, 600, 652) for hierarchy
- Leverage `#EDEDED` borders for subtle visual separation
- Implement focus states with `#3C5CCF` accent color and 3px outline blur

### Don't
- Use text colors lighter than `#707070` for primary content; restrict to secondary/disabled states
- Apply box shadows without appropriate vertical offset; maintain minimum 1px drop distance
- Use `border-radius` values outside the defined scale (4px, 6px, 8px, 12px, 9999px)
- Mix font families; Saans is the exclusive typeface system-wide
- Create buttons with padding below `12px` or above `24px` horizontally
- Use `#FF715B` coral accent in more than 2–3 elements per page (reserve for CTAs and alerts)
- Neglect line-height adjustments when font sizes exceed 24px; maintain 120–130% ratio
- Apply strong shadows to elements that should fade into the background
- Set font weights other than 400, 440, 600, or 652

## 8. Responsive Behavior

### Breakpoints

| Name | Width | Key Changes |
|------|-------|-------------|
| Mobile | 320px–767px | Single column, 12px side margins, 16px spacing, font size -2px from base |
| Tablet | 768px–1023px | 2 columns, 16px side margins, 20px spacing, reduced padding on cards |
| Desktop | 1024px–1439px | 3–4 columns, 24px side margins, 24px+ spacing, full component sizes |
| Large | 1440px+ | 12-column grid, centered max-width container, 40px+ spacing, expanded typography |

### Touch Targets

- **Minimum Touch Size:** `44px × 44px` for all interactive elements (buttons, links, form inputs)
- **Button Height:** `40px` desktop, `44px` mobile for comfortable tapping
- **Link Padding:** Minimum `8px` horizontal padding for clickable text
- **Icon Spacing:** Minimum `6px` space between icon and text on mobile
- **Navigation Items:** Minimum `48px` vertical height for mobile navigation

### Collapsing Strategy

- **Navigation:** Collapses from horizontal pill bar to stacked vertical menu below 768px; hamburger menu toggle at 767px
- **Container:** Shifts from 1440px fixed width to full width with 12px margins below 768px
- **Grid:** Transitions from 12-column to 3-column at 1024px, 2-column at 768px, 1-column at 480px
- **Typography:** Reduces by 2–4px on mobile for display/H1 and body; maintains minimum 16px
- **Spacing:** Reduces margins and padding by 25–50% on mobile (e.g., 24px → 16px, 48px → 24px)
- **Cards:** Switches from 2–4 per row to single-column stack below 768px; adjusts padding from 24px to 16px
- **Images:** Enforces max-width 100% with aspect ratio preservation; removes fixed heights below 768px

## 9. Agent Prompt Guide

### Quick Color Reference

- **Primary CTA:** Charcoal (`#141414`)
- **Secondary CTA:** Light Gray (`#ADADAD`)
- **Accent Highlight:** Coral (`#FF715B`)
- **Text:** Charcoal (`#141414`)
- **Secondary Text:** Medium Gray (`#707070`)
- **Disabled Text:** Light Gray (`#ADADAD`)
- **Background:** White (`#FFFFFF`)
- **Borders:** Off-White (`#EDEDED`)
- **Hover/Focus:** Deep Charcoal (`#404040`) or Slate Blue (`#3C5CCF`)

### Iteration Guide

1. **All text defaults to Saans font family** with weights 400 (regular), 440 (medium), 600 (semibold), or 652 (bold); fallback to system sans-serif if unavailable.

2. **Primary buttons use pill shape** (`border-radius: 9999px`) with `#141414` background, `#FFFFFF` text, minimum `12px` horizontal padding, `40px` height.

3. **Form inputs require** `16px` font size, `12px` padding, `8px` border-radius, `#EDEDED` border, `44px` height on mobile; focus state shifts border to `#3C5CCF` with `3px` blur shadow.

4. **Navigation bar uses semi-transparent background** `rgba(237, 237, 237, 0.72)` with `9999px` border-radius, `8px` padding, `60px` height, and subtle box shadow `rgba(0, 0, 0, 0.04) 0px 1px 2px 0px`.

5. **Cards maintain white background** with `12px` border-radius, `1px #EDEDED` border, `24px` padding; hover state applies stronger shadow `rgba(0, 0, 0, 0.08) 0px 4px 8px 0px`.

6. **Spacing follows 8px base unit scale:** 4px, 8px, 12px, 16px, 20px, 24px, 28px, 32px, 40px, 48px, 64px, 80px; use appropriate scale for layout, not arbitrary values.

7. **Shadow system is restrained:** Subtle `rgba(0, 0, 0, 0.04)` for default, `rgba(0, 0, 0, 0.08)` for hover, `rgba(0, 0, 0, 0.12)` for modals, `rgba(0, 0, 0, 0.16)` for overlays; vertical offset 1px–12px depending on elevation.

8. **Typography hierarchy uses 80px for hero**, 24px for headings, 20px for body, 16px for secondary text, 14px for captions; maintain line-height 120–130% of font size across all roles.

9. **Breakpoints at 480px, 768px, 1024px, 1440px** with responsive adjustments: reduce margins 25–50% on mobile, stack columns single-width below 768px, expand to 3–4 columns above 1024px.

10. **Accent colors are sparse:** Coral `#FF715B` reserved for alerts and premium CTAs (max 2–3 instances per page); Slate Blue `#3C5CCF` for focus states and secondary interactions; Warm Gray `#6D6156` for subtle design details only.