import type { Metadata } from "next";
import Link from "next/link";
import PortalShell from "../../components/PortalShell";

export const metadata: Metadata = {
  title: "MAKAUT | CSE Mantra",
  description: "Choose the B.Tech Computer Science and Engineering course at MAKAUT.",
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function MakautPage() {
  return (
    <PortalShell
      backHref="/university-portal"
      backLabel="Back to Universities"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "University Portal", href: "/university-portal" },
        { label: "MAKAUT" },
      ]}
    >
      <section className="portal-intro">
        <p className="eyebrow"><span className="eyebrow-dot blue-dot" /> UNIVERSITY</p>
        <h1>MAKAUT<span className="heading-period">.</span></h1>
        <p>Choose a course to continue to its semester selection.</p>
      </section>

      <section className="portal-options" aria-labelledby="available-courses">
        <div className="portal-section-heading">
          <div>
            <p className="portal-overline">YOUR UNIVERSITY</p>
            <h2 id="available-courses">Available course</h2>
          </div>
          <span className="portal-count">01 <span>COURSE</span></span>
        </div>

        <Link className="portal-choice-card course-choice" href="/university-portal/makaut/btech-cse">
          <span className="course-icon" aria-hidden="true"><span>CSE</span><i /></span>
          <span className="choice-copy">
            <span className="choice-eyebrow">BACHELOR OF TECHNOLOGY</span>
            <span className="choice-title course-title">B.Tech Computer Science &amp; Engineering <span>(CSE)</span></span>
            <span className="choice-description">Continue to choose a semester.</span>
          </span>
          <span className="choice-action">View semesters <ArrowIcon /></span>
          <span className="choice-corner" aria-hidden="true">↗</span>
        </Link>
      </section>
    </PortalShell>
  );
}
