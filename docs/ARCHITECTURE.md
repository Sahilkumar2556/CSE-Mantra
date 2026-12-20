# CSE Mantra Architecture

## Current stack

- Next.js `16.5.0` with the App Router
- React `19.3.1`
- TypeScript
- Tailwind CSS `4.3.3` with the existing global stylesheet in `app/globals.css`
- Static assets served from `public/`

Avoid adding packages unless an approved requirement cannot be met with the current stack.

## Current application structure

```text
app/
  page.tsx                         Homepage
  layout.tsx                       Root layout and metadata
  globals.css                      Shared design system and responsive styles
  components/
    SiteHeader.tsx                 Main site header and navigation
    SiteFooter.tsx                 Main site footer
    PortalShell.tsx                University Portal header, breadcrumbs, and page frame
    VideoSuggestionsSection.tsx    Shared video recommendations UI
  lib/
    programming.ts                 Programming topic/page data
    video-recommendations.ts       Video recommendation model and data
    youtube.ts                     YouTube URL and thumbnail helpers
  programming/                     Nine technology learning routes
  university-portal/               University, course, and semester routes
public/
  cse-mantra-logo.png              Official CSE Mantra logo
  logos/                           Supplied technology logos
```

Current University Portal routes:

- `/university-portal`
- `/university-portal/makaut`
- `/university-portal/makaut/btech-cse`

The existing semester route currently renders the eight semester cards. The subject-listing route and centralized MAKAUT subject data are not present yet.

## University Portal frontend route plan

The approved navigation model is:

- `/` — homepage with a general University Portal entry
- `/university-portal` — available university selection (initially MAKAUT)
- `/university-portal/makaut` — available course selection (B.Tech CSE)
- `/university-portal/makaut/btech-cse` — semester selection
- `/university-portal/makaut/btech-cse/semester/[semester]` — subject listing for semester `1` through `8`

Use the existing routes and `PortalShell`. Keep the semester subject catalogue in a centralized data module rather than duplicating data in pages. Use reusable semester illustration and subject card components where they make the UI clearer. The Next.js 16 page convention uses asynchronous `params` for dynamic route segments; consult installed documentation before implementing route handlers or pages.

## Content data boundaries

Current content is statically defined in TypeScript. There is no database or backend integration. Provisional MAKAUT data should carry enough structure to preserve:

- Semester number
- Subject code and original name
- Exact subject type label
- Credits as a source value or missing value
- Group or elective alternatives
- Source/version notes and limitations

Represent alternative offerings as alternatives; do not invent pairings when a source only says that allocation varies. Represent unspecified Semesters 3–8 credits as missing data and render the approved **“Not specified in source”** label.

## Video recommendation model

The shared model supports skill/technology identity, category, YouTube URL, manually entered title and channel, thumbnail fallback, publication status, and ordering. Student-facing components should display published recommendations for the exact selected technology or subject. Admin editing and persistence are future work.

## Future shared backend

The web application is the first client. The planned backend should expose the same published content to the website and a later Android application. Keep transport and persistence choices open until separately approved. A future admin interface must be isolated from public student routes and enforce secure authentication and authorization server-side. Draft content must not leak into public pages.

## Rendering and styling

- Prefer server-rendered App Router pages for static content and navigation.
- Use `next/link` for internal routes and `next/image` for supplied raster assets.
- Keep shared site and portal components in `app/components/`.
- Keep global styling in `app/globals.css`; use portal-scoped styles for portal-only refinements so Programming and DSA styles are not unintentionally changed.
- Use local SVG/CSS illustrations when no appropriate supplied semester art exists; do not add remote image URLs.
