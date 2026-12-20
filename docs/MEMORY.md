# CSE Mantra Project Memory

Keep only stable, verified project facts and decisions here. Feature details belong in `PRD.md`, implementation structure in `ARCHITECTURE.md`, visual guidance in `DESIGN.md`, and status in `TASKS.md`.

## Verified project facts

- The project is a Next.js 16.5.0 App Router application using React, TypeScript, and Tailwind CSS 4.
- The website is the first client; Android is a later goal, with a shared backend planned.
- Student-facing content should be available without login.
- The official logo is `public/cse-mantra-logo.png`; skill logos are in `public/logos/`.
- Shared UI includes `SiteHeader`, `SiteFooter`, `PortalShell`, and `VideoSuggestionsSection`.
- Existing programming routes cover C, C++, Python, Java, JavaScript, HTML, CSS, SQL, and React.
- Current University Portal routes stop at semester selection; subject listings are not implemented yet.

## Academic source caveat

The reviewed MAKAUT PDF is a study/reference compilation, not a confirmed 2025–26 CSE registration sheet. It combines first-year subject data with a separate CSE 2023–24 reference for Semesters 3–8. It shows group alternatives in Semesters 1–2, does not specify credits for Semesters 3–8, and contains no unit-wise syllabus. Keep these limitations visible when using the extracted data.

## Approved portal decisions

- Homepage entry is “University Portal”; MAKAUT is shown only after entering that portal.
- The portal begins with MAKAUT and B.Tech CSE and contains eight semesters.
- Missing credits are displayed as “Not specified in source”.
- The approved current portal frontend phase ends at semester subject listings; resource detail pages, backend, database, authentication, and Admin Dashboard remain separate future work.
- Preserve existing Programming and DSA functionality during portal work.

## Working guidance

- Check the latest user request and branch state before acting; this memory file does not grant approval for implementation or publication.
- Read the relevant installed Next.js guide before coding, as required by `AGENTS.md`.
