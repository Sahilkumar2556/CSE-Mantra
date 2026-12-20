# CSE Mantra Product Requirements

## Product summary

CSE Mantra is a student-facing learning platform focused only on B.Tech Computer Science & Engineering (CSE). It organizes university learning, programming topics, DSA material, and learning resources into a clear, responsive experience.

The website is the first client. An Android application may follow later and should use the same backend and published content.

## Users

- **Students:** Browse educational content without creating an account.
- **Administrators (future):** Manage content through a separate secure dashboard. Admin functionality is not part of the current frontend-only work.

## Product principles

- Keep student content open without login.
- Use verified academic source material and preserve its names, codes, type labels, spelling, and stated limitations.
- Never invent subjects, credits, syllabus units, notes, PDFs, videos, or question papers.
- Clearly label provisional or incomplete academic information.
- Keep pages responsive, accessible, and consistent with the CSE Mantra identity.
- Keep content structures maintainable and compatible with a future shared backend.

## Student journeys and requirements

### University Portal

The expected navigation is:

`Home → University Portal → MAKAUT → B.Tech Computer Science & Engineering → Semester 1–8 → Subject listing`

- The homepage presents a general University Portal entry; it does not feature MAKAUT directly.
- MAKAUT is the initial and only university in the portal.
- The course is B.Tech Computer Science & Engineering (CSE).
- The semester selection contains exactly eight semesters.
- Semester cards link to a listing of that semester's subjects.
- Each subject card displays the source-provided subject name, code, type, and credits. Missing credits are shown as **“Not specified in source”**.
- Group alternatives and elective choices remain distinguishable.
- The current University Portal frontend scope ends at subject listings. Subject detail resources are future work unless separately approved.

### Subject resources (planned)

When subject detail pages are approved, each is intended to provide separate Syllabus, Notes, Video Suggestions, and PYQs sections. Empty states must be shown until verified resources exist. No fake or placeholder academic resources should be represented as real content.

### Programming and DSA

- Programming includes C, C++, Python, Java, JavaScript, HTML, CSS, SQL, and React.
- Each technology page organizes Topics & Subtopics, Notes, and Video Suggestions.
- DSA remains a separate learning area with the same three-section structure.
- Video recommendations use manually provided titles and channel names, validated YouTube video or playlist URLs, a thumbnail fallback, and category separation (Complete Playlist, One Shot, Revision).
- Recommendations must belong to the correct technology or subject. Do not show fabricated recommendations.

### Content management (future)

A separate secure Admin Dashboard is planned to manage subjects, syllabus units, notes PDFs, YouTube recommendations, and PYQ PDFs. It should support draft and publish workflows and content ordering. No login, database, or Admin Dashboard is part of the present University Portal frontend phase.

## Academic source and data limitations

The supplied MAKAUT PDF was reviewed as a **reference compilation**, not as a confirmed 2025–26 CSE registration sheet. It combines first-year material with a separate CSE 2023–24 curriculum reference for Semesters 3–8. Semester 1 and 2 include Group A/Group B alternatives. Credits for Semesters 3–8 are not stated, and the PDF contains no unit-wise syllabus. Display these limitations wherever the provisional data is shown and verify against the student's college registration sheet before describing it as current or official.

## Visual requirements

Use a premium, clean, responsive educational design with the approved palette:

- Blue: `#2563EB`
- White: `#FFFFFF`
- Green: `#16A34A`
- Dark text: `#0F172A`
- Light background: `#F8FAFC`
- Light blue: `#DBEAFE`

Use the supplied logo at `public/cse-mantra-logo.png`. Keep its proportions. The logo itself is the navbar brand; do not add a duplicate brand name beside it. Keep existing footer logo placement unless a later request changes it.

## Current scope and acceptance criteria

For the University Portal frontend phase, acceptance requires that the navigation path works end to end through subject listings, there are exactly eight distinct responsive semester cards, subject cards show only source-supported information, the homepage does not expose MAKAUT directly, and existing Programming/DSA functionality is preserved. No backend, database, authentication, Admin Dashboard, or subject resource content is included in that phase.
