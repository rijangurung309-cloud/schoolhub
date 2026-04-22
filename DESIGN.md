# Design Brief: School Management System

## Tone & Purpose
Professional, approachable, trustworthy. Educational institution feel with modern EdTech sensibility. Data-dense but breathing. Clarity and security paramount — handles sensitive student information.

## Color Palette
| Role | OKLCH | Purpose |
|------|-------|---------|
| Primary | 0.52 0.16 259 | Teal-indigo, trust & education brand |
| Secondary | 0.7 0.15 269 | Lighter indigo, secondary actions |
| Accent | 0.68 0.19 57 | Warm amber, success & engagement highlights |
| Destructive | 0.55 0.22 25 | Red, critical/delete warnings |
| Muted | 0.93 0.01 0 | Neutral grey, disabled/background sections |
| Chart-1 to Chart-5 | Teal, Amber, Indigo, Purple, Blue | Data visualization palette |

## Typography
| Layer | Font | Usage |
|-------|------|-------|
| Display | Figtree | Headings, dashboard titles, navigation |
| Body | DM Sans | Content, labels, descriptions |
| Mono | Geist Mono | Data tables, performance values, codes |

## Structural Zones
- **Header**: White bg, bottom border, contains role badge + logout
- **Sidebar**: Subtle off-white bg, sidebar-primary for active items, collapsible on mobile
- **Content Grid**: Card-based layout with chart cards, summary cards, data tables
- **Cards**: Subtle border + light background for hierarchy, no full shadows (professional, not playful)

## Spacing & Rhythm
Base radius: 8px (0.5rem). Spacing: 4px increments (tight density for data). Dense card grids with breathing room via muted backgrounds for alternate sections.

## Component Patterns
- **Summary Cards**: Icon + metric + trend indicator (success/warning badges using warm accent)
- **Data Tables**: Monospace font, striped rows with muted background, sortable headers
- **Charts**: Teal/indigo primary, amber accent for positives, color-coded legend
- **Forms**: Input with subtle border focus states, validation colors from destructive palette

## Motion
Smooth 300ms transitions via cubic-bezier(0.4, 0, 0.2, 1). Fade-in for page load. Slide-down for modals/dropdowns. No bounce or playful easing — productivity-grade motion.

## Mobile Responsiveness
Sidebar collapses to hamburger menu (sm breakpoint). Grid cards stack to single column. Tables remain scrollable. All touch targets >= 44px.

## Differentiation
Teal primary + warm amber accent creates institutional-yet-inviting feel. Monospace data typography signals precision. Intentional card hierarchy via subtle background colors—not generic flat design.
