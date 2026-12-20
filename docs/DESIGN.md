# CSE Mantra Design System

## Brand

CSE Mantra is a premium, clear, welcoming learning platform for B.Tech CSE students. Keep layouts calm and uncluttered, use generous spacing, clear hierarchy, rounded cards, subtle borders/shadows, and concise labels.

Use the supplied official logo at `public/cse-mantra-logo.png`. Preserve its wide aspect ratio. In the navbar, use the full logo as the single brand identity without separate adjacent “CSE Mantra” text. Preserve the existing footer logo treatment unless specifically requested otherwise.

## Color palette

| Role | Value |
|---|---|
| Primary blue | `#2563EB` |
| White | `#FFFFFF` |
| Green | `#16A34A` |
| Dark text | `#0F172A` |
| Light background | `#F8FAFC` |
| Light blue | `#DBEAFE` |

Use blue for primary actions and navigation emphasis, green for progress/positive accents, dark text for readable content, and light surfaces for card backgrounds. Maintain sufficient text contrast.

## Layout and components

- Design for phone, tablet, and desktop widths.
- Keep consistent content widths, spacing, button treatments, typography, breadcrumbs, and card interaction states.
- Use subtle hover/focus states and visible keyboard focus.
- Keep interaction targets clear and make clickable cards keyboard accessible.
- Use the existing `SiteHeader`, `SiteFooter`, and `PortalShell` where appropriate.
- Use a distinct, relevant local illustration for each semester; do not reuse one illustration eight times or use unrelated remote images.

## Navigation rules

- Main navigation includes Home, University Portal, Programming, DSA, and About.
- The homepage may link to University Portal but should not show MAKAUT directly.
- MAKAUT appears after entering `/university-portal`.
- University Portal breadcrumbs and back links should show the student's position in the route.

## University Portal content presentation

- Use the hierarchy University Portal → MAKAUT → B.Tech CSE → semester selection → subject listing.
- Show exactly eight semester cards, each with semester number, semester name, B.Tech CSE label, its own illustration, and a clear click affordance.
- Subject cards show name, code, type, and credits. Show **“Not specified in source”** where the source does not state credits.
- Keep group/elective alternatives distinguishable.
- Display the reference-compilation/registration-sheet caveat prominently with provisional academic data.
- Do not show fabricated syllabus units, notes, video recommendations, or PYQs.

## Empty states and media

Use concise, helpful empty states for resources that have not been provided. Video cards may use a YouTube thumbnail only when derived from a validated YouTube URL; otherwise use a neutral placeholder. Never use random imagery.
