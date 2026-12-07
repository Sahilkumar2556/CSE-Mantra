import type { Metadata } from "next";
import PortalShell from "../../../components/PortalShell";

export const metadata: Metadata = {
  title: "B.Tech CSE Semesters | MAKAUT | CSE Mantra",
  description: "Choose one of the eight semesters for B.Tech Computer Science and Engineering.",
};

const semesters = [
  "1st Semester",
  "2nd Semester",
  "3rd Semester",
  "4th Semester",
  "5th Semester",
  "6th Semester",
  "7th Semester",
  "8th Semester",
];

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
          {semesters.map((semester, index) => (
            <article className="semester-card" key={semester}>
              <span className="semester-number">0{index + 1}</span>
              <h3>{semester}</h3>
              <span className="semester-accent" aria-hidden="true" />
            </article>
          ))}
        </div>
      </section>
    </PortalShell>
  );
}
