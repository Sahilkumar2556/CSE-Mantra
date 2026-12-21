import type { Metadata } from "next";
import Link from "next/link";
import PortalShell from "../../../components/PortalShell";

export const metadata: Metadata = {
  title: "B.Tech CSE Semesters | MAKAUT | CSE Mantra",
  description: "Choose one of the eight semesters for B.Tech Computer Science and Engineering.",
};

const semesters = [
  { title: "1st Semester", icon: "atom" },
  { title: "2nd Semester", icon: "terminal" },
  { title: "3rd Semester", icon: "binary" },
  { title: "4th Semester", icon: "cpu" },
  { title: "5th Semester", icon: "database" },
  { title: "6th Semester", icon: "network" },
  { title: "7th Semester", icon: "brain" },
  { title: "8th Semester", icon: "graduation" },
] as const;

type SemesterIconName = (typeof semesters)[number]["icon"];

function SemesterIcon({ name }: { name: SemesterIconName }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {name === "atom" && (
        <>
          <ellipse cx="12" cy="12" rx="9" ry="3.8" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="9" ry="3.8" transform="rotate(120 12 12)" />
          <circle cx="12" cy="12" r="1" fill="currentColor" />
        </>
      )}
      {name === "terminal" && (
        <>
          <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
          <path d="m7.5 9 3 3-3 3M13 15h3.5" />
        </>
      )}
      {name === "binary" && (
        <>
          <circle cx="7" cy="7" r="3" />
          <circle cx="17" cy="17" r="3" />
          <path d="M9.2 9.2 14.8 14.8M16 7h3M17.5 5.5v3M5.5 16v3M4 17.5h3" />
        </>
      )}
      {name === "cpu" && (
        <>
          <rect x="6" y="6" width="12" height="12" rx="2" />
          <path d="M9.5 9.5h5v5h-5zM9 2.5v3M15 2.5v3M9 18.5v3M15 18.5v3M2.5 9h3M2.5 15h3M18.5 9h3M18.5 15h3" />
        </>
      )}
      {name === "database" && (
        <>
          <ellipse cx="12" cy="5.5" rx="8" ry="3" />
          <path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
        </>
      )}
      {name === "network" && (
        <>
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.8 12h16.4M12 3.5a13 13 0 0 1 0 17M12 3.5a13 13 0 0 0 0 17M5.5 6.5h13M5.5 17.5h13" />
        </>
      )}
      {name === "brain" && (
        <>
          <path d="M12 5.2a3.2 3.2 0 0 0-5.8 1.9 3.4 3.4 0 0 0-1.1 6.1 3.1 3.1 0 0 0 4.1 4.7H12M12 5.2a3.2 3.2 0 0 1 5.8 1.9 3.4 3.4 0 0 1 1.1 6.1 3.1 3.1 0 0 1-4.1 4.7H12M12 5.2v14.5M7.5 10h2M14.5 13h2" />
          <path d="M9.5 10v3h-2M14.5 13v3h2" />
        </>
      )}
      {name === "graduation" && (
        <>
          <path d="m2.5 9 9.5-5 9.5 5-9.5 5-9.5-5Z" />
          <path d="M6 11v5c3.5 2.8 8.5 2.8 12 0v-5M21.5 9v6" />
          <circle cx="21.5" cy="16.5" r="1" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export default function BTechCseSemestersPage() {
  return (
    <PortalShell
      backHref="/university-portal/makaut"
      backLabel="Back to MAKAUT"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "University Portal", href: "/university-portal" },
        { label: "MAKAUT", href: "/university-portal/makaut" },
        { label: "B.Tech CSE" },
      ]}
    >
      <section className="portal-intro semester-intro">
        <p className="eyebrow"><span className="eyebrow-dot green-dot" /> MAKAUT <span className="intro-divider">/</span> B.TECH CSE</p>
        <h1>Choose a <span>semester.</span></h1>
        <p>B.Tech Computer Science &amp; Engineering</p>
      </section>

      <section className="portal-options semester-options" aria-labelledby="semester-heading">
        <div className="portal-section-heading">
          <div>
            <p className="portal-overline">COURSE STRUCTURE</p>
            <h2 id="semester-heading">Select your semester</h2>
          </div>
          <span className="portal-count">08 <span>SEMESTERS</span></span>
        </div>

        <div className="semester-grid" aria-label="Eight semesters">
          {semesters.map((semester, index) => {
            const semesterNumber = index + 1;
            return (
              <Link
                className="semester-card semester-card-link"
                href={`/university-portal/makaut/btech-cse/semester-${semesterNumber}`}
                key={semester.title}
              >
                <span className="semester-number">0{semesterNumber}</span>
                <h3>{semester.title}</h3>
                <span className="semester-accent" aria-hidden="true">
                  <SemesterIcon name={semester.icon} />
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </PortalShell>
  );
}
