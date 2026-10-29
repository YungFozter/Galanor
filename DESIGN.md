---
name: Nocturne Atelier
colors:
  surface: '#131315'
  surface-dim: '#131315'
  surface-bright: '#39393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1b1b1d'
  surface-container: '#201f21'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353437'
  on-surface: '#e5e1e4'
  on-surface-variant: '#d3c4b2'
  inverse-surface: '#e5e1e4'
  inverse-on-surface: '#313032'
  outline: '#9c8f7e'
  outline-variant: '#4f4537'
  surface-tint: '#f3be65'
  primary: '#f3be65'
  on-primary: '#432c00'
  primary-container: '#d4a24c'
  on-primary-container: '#563a00'
  inverse-primary: '#7e5700'
  secondary: '#ffb77b'
  on-secondary: '#4d2700'
  secondary-container: '#7a4100'
  on-secondary-container: '#ffb270'
  tertiary: '#c8c6ca'
  on-tertiary: '#303033'
  tertiary-container: '#acaaae'
  on-tertiary-container: '#3f3f42'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#ffdeac'
  primary-fixed-dim: '#f3be65'
  on-primary-fixed: '#281900'
  on-primary-fixed-variant: '#604100'
  secondary-fixed: '#ffdcc2'
  secondary-fixed-dim: '#ffb77b'
  on-secondary-fixed: '#2e1500'
  on-secondary-fixed-variant: '#6d3a00'
  tertiary-fixed: '#e4e1e5'
  tertiary-fixed-dim: '#c8c6ca'
  on-tertiary-fixed: '#1b1b1e'
  on-tertiary-fixed-variant: '#47464a'
  background: '#131315'
  on-background: '#e5e1e4'
  surface-variant: '#353437'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '600'
    lineHeight: 56px
    letterSpacing: -0.02em
  display-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 36px
    fontWeight: '600'
    lineHeight: 44px
    letterSpacing: -0.01em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 26px
    fontWeight: '600'
    lineHeight: 34px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '500'
    lineHeight: 32px
    letterSpacing: 0em
  headline-sm:
    fontFamily: Playfair Display
    fontSize: 20px
    fontWeight: '500'
    lineHeight: 28px
    letterSpacing: 0em
  title-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 26px
    letterSpacing: -0.01em
  title-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0em
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
    letterSpacing: 0em
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 18px
    letterSpacing: 0.01em
  label-lg:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.02em
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.03em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.06em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.5rem
  gutter-sm: 1rem
  margin: 2rem
  margin-sm: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.5rem
  space-xl: 2rem
---

## Brand & Style

This design system establishes a modern, premium dark aesthetic tailored for upscale barbershop operations, appointment scheduling, and artisanal grooming management. The interface evokes the ambiance of an exclusive, low-lit private parlor—tactile, disciplined, and bespoke.

The visual direction marries high-end editorial refinement with utilitarian operational efficiency:
- **Atmospheric Depth:** Deep charcoal foundations punctuated by subtle metallic accents, avoiding pitch-black monotony through warm undertones.
- **Craftsmanship & Heritage:** Editorial serif accents reflect classic grooming heritage and mastery, balanced by clinical sans-serif precision for operational data and workflow tracking.
- **Tactile Restraint:** Components feel crafted rather than flat, utilizing hairline metallic borders, subdued inner bevels, and warm volumetric glows instead of generic elevation drops.

## Colors

The palette relies on deliberate contrast hierarchies built upon rich, smoky dark values accented by warm gold and burnished copper.

### Palette Architecture
- **Canvas Base (`#0E0E10`):** Core application backdrop, anchoring focus and mitigating eye strain during extended operational shifts.
- **Surface & Cards (`#1A1A1D`):** Elevated container layer providing soft, textural separation from the canvas.
- **Subtle Borders (`#2A2A2E`):** Hairline delineations creating razor-sharp containment without visual noise.
- **Primary Accent (`#D4A24C` - Warm Gold / Amber):** Reserved for primary interactions, high-value status indicators, active appointments, and key metrics.
- **Secondary Accent (`#B87333` - Copper):** Applied to badges, secondary timelines, VIP indicators, and hover transition states.
- **Text Primary (`#F5F5F5`):** High legibility off-white for headers, client names, and active values.
- **Text Muted (`#9A9A9F`):** Medium-low contrast gray for metadata, timestamps, input placeholders, and inactive states.
- **Functional Semantics:**
  - **Success (`#4ADE80`):** Completed bookings, confirmed revenue, active chairs.
  - **Danger (`#EF4444`):** Cancellations, no-shows, overdue inventory, destructive prompts.

## Typography

The typographic system balances prestige with data density:
- **Playfair Display:** Applied exclusively to high-level headers, customer-facing names, revenue showcases, and service titles to communicate bespoke craft.
- **Inter:** Drives all functional interactions, tables, form inputs, time trackers, and navigation items. Tabular figures (`tnum`) should be enabled for time slots, prices, and metrics to ensure numeric alignment.
- **Case Styling:** `label-sm` is suited for uppercase tracking (e.g., appointment status labels, chair designations, table column headers) with widened letter-spacing (`0.06em`).

## Layout & Spacing

The layout model is anchored on an 8pt spatial baseline using a responsive fluid grid.

### Grid & Breakpoints
- **Desktop (1280px+):** 12-column grid with `2rem` outer margin and `1.5rem` gutters. Accommodates multi-chair schedule timelines, split-pane client folios, and real-time ledger sidebars.
- **Tablet (768px - 1279px):** 8-column grid with `1.5rem` outer margins and `1rem` gutters. Timeline views collapse to single-chair focus or toggleable barber columns.
- **Mobile (< 768px):** 4-column grid with `1rem` outer margins and `1rem` gutters. Views stack into vertical appointment cards with bottom-sheet modals for quick booking adjustments.

### Spacing Guidelines
- Compact components (chips, inline badges, dense table rows) use `space-xs` and `space-sm`.
- Standard interactive elements (input field padding, button insets, list-item gaps) use `space-md`.
- Structural containers (cards, modal viewports, master-detail gaps) use `space-lg` to `space-xl`.

## Elevation & Depth

Visual hierarchy is maintained via surface-layer luminosity, crisp 1px structural outlines, and warm ambient luminance.

### Elevation Levels
- **Level 0 (Canvas):** Pure `#0E0E10` background.
- **Level 1 (Default Containers & Cards):** `#1A1A1D` surface bounded by a solid `1px` border in `#2A2A2E`. Shadow: `0 4px 16px rgba(0, 0, 0, 0.45)`.
- **Level 2 (Interactive Floating / Hover):** Elevated cards, dropdown menus, and popovers maintain the `#1A1A1D` background with an intensified border (`#3A3A40`). Shadow: `0 8px 24px rgba(0, 0, 0, 0.65)`.
- **Level 3 (Modals & Overlays):** Deep modals framed by `#2A2A2E` borders over an 80% opacity `#0E0E10` backdrop blur (12px). Shadow: `0 20px 48px rgba(0, 0, 0, 0.8)`.

### Ambient Amber Glows
For active appointments, highlighted VIP tiers, or critical CTAs, layer an atmospheric outer glow:
- `box-shadow: 0 0 20px -4px rgba(212, 162, 76, 0.25)`
- On hover, enhance to: `0 0 28px -2px rgba(212, 162, 76, 0.4)`

## Shapes

The design uses a 14px (`0.875rem`) standard corner radius for primary structures, striking a balance between modern softness and technical geometry.

### Radius Scale
- **Containers, Cards, & Modals:** Standard `14px` border radius.
- **Buttons, Inputs, & Interactive Controls:** Standard `14px` border radius to match card containers seamlessly.
- **Small Controls & Chips:** Reduced `8px` (`0.5rem`) radius for visual density.
- **Avatars & Status Dots:** Fully circular (`rounded-full` / `9999px`).

## Components

### Buttons
- **Primary:** Background `#D4A24C`, label `#0E0E10` (weight 600, Inter). Height: 44px. Hover: shifts to `#E2B35E` with warm amber glow `0 0 16px rgba(212, 162, 76, 0.35)`.
- **Secondary:** Background `#1A1A1D`, border `1px solid #2A2A2E`, label `#F5F5F5`. Hover: border shifts to `#B87333` (copper) and background to `#222226`.
- **Ghost:** Transparent background, label `#9A9A9F`. Hover: label `#F5F5F5`, background `rgba(255, 255, 255, 0.04)`.
- **Danger:** Background `#EF4444` at 10% opacity, border `1px solid rgba(239, 68, 68, 0.3)`, label `#EF4444`. Hover: Background at 20% opacity.

### Cards
- Constructed with `#1A1A1D` surface, `1px` border in `#2A2A2E`, and `14px` corner radii.
- Internal padding: `1.25rem` (`20px`) or `1.5rem` (`24px`).
- Card Headers use Playfair Display (`headline-sm` or `headline-md`) paired with muted Inter metadata labels.

### Input Fields & Controls
- **Text Inputs:** Height 44px, background `#121214`, border `1px solid #2A2A2E`, text `#F5F5F5`, placeholder `#9A9A9F`. Focus: border color `#D4A24C` with `0 0 0 1px #D4A24C` ring and an ambient amber micro-glow.
- **Checkboxes & Radios:** Size 18px. Unchecked: border `1.5px solid #2A2A2E`, background `#121214`. Checked: background `#D4A24C`, icon/check `#0E0E10`.
- **Chips & Tags:** Height 28px, padding `0 10px`, radius `8px`. Dark surface (`#121214`), `1px solid #2A2A2E`. For VIP or Gold status: border `1px solid #D4A24C`, text `#D4A24C`, background `rgba(212, 162, 76, 0.08)`.

### Lists & Tables
- Divided by hairline borders `1px solid #2A2A2E`.
- Row hover transitions to `#202024`.
- Column labels use `label-sm` uppercase with `#9A9A9F`.

### Domain-Specific Components
- **Chair / Barber Schedule Tile:** Timeline appointment card displaying service name, client details, duration progress bar (tinted `#D4A24C`), and barber tag. Active appointments feature the signature ambient amber glow around the card perimeter.
- **Service Folio Item:** Collapsible drawer item with haircut specifications, formula notes, blade guards, and beverage preference, cleanly formatted using monospaced numeric specs within Inter body text.