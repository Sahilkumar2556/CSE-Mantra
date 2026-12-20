# CSE Mantra Project Tasks

This is a lightweight roadmap. Update status only after verifying the repository state and current user approval. “Current phase” means the latest approved scope, not permission to begin future phases.

## Current repository baseline

- Homepage, branding, programming cards, and DSA homepage section exist.
- Programming learning routes exist for C, C++, Python, Java, JavaScript, HTML, CSS, SQL, and React.
- Shared programming learning UI, video suggestion UI, and YouTube helpers exist.
- University Portal routes exist for university selection, MAKAUT course selection, and the B.Tech CSE semester selection.
- The current homepage still features MAKAUT directly; the approved portal flow requires only a general University Portal entry on the homepage.
- Semester cards are present but need distinct illustrations and working links.
- A semester subject-listing route and centralized MAKAUT subject data are not yet present.
- No backend, database, authentication, or Admin Dashboard is present.

## University Portal frontend

**Status: Planned; implementation awaits explicit approval after the documentation step.**

- [ ] Replace the homepage MAKAUT feature with a general University Portal entry.
- [ ] Preserve and verify the path `/university-portal` → MAKAUT → B.Tech CSE → semesters.
- [ ] Give each of the eight semester cards a distinct local illustration and a working subject-listing link.
- [ ] Add a dynamic semester subject-listing route for Semesters 1–8.
- [ ] Add centralized provisional subject data using only the reviewed reference report.
- [ ] Preserve alternative group/elective subjects and exact source wording.
- [ ] Display missing credits as “Not specified in source”.
- [ ] Show that the PDF is a reference compilation, not a confirmed 2025–26 registration sheet.
- [ ] Keep the scope at subject listings; do not add subject resource details unless separately approved.
- [ ] Verify responsive layouts and navigation without changing Programming or DSA behavior.
- [ ] Run `npm run lint` and `npm run build` after implementation; fix and report any failures.

## Future academic resources

- [ ] Subject detail pages with separate Syllabus, Notes, Video Suggestions, and PYQs sections.
- [ ] Add only verified unit-wise syllabus, notes/PDFs, YouTube links, and previous-year papers when provided.
- [ ] Support draft and published resource states through a future Admin Dashboard.

## Future platform work

- [ ] Design and implement a secure Admin Dashboard.
- [ ] Select and implement the shared backend/database after requirements and hosting decisions are approved.
- [ ] Build an Android client against the shared backend after the website content model is established.

## Completion notes

Record completed work with date, scope, changed files/routes, checks run, and known limitations. Do not mark work complete solely because a route or placeholder exists; verify the relevant acceptance criteria.
