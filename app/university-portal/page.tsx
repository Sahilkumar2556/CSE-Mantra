import type { Metadata } from "next";
import Link from "next/link";
import PortalShell from "../components/PortalShell";

export const metadata: Metadata = {
  title: "University Portal | CSE Mantra",
  description: "Choose a university to explore its B.Tech CSE learning path.",
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function UniversityPortalPage() {
  return (
    <PortalShell
      backHref="/"
      backLabel="Back to Home"
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: "University Portal" },
      ]}
    >
      <section className="portal-intro">
        <p className="eyebrow"><span className="eyebrow-dot blue-dot" /> UNIVERSITY PORTAL</p>
        <h1>Choose your <span>university.</span></h1>
        <p>Start with your university to find the CSE learning path made for your course.</p>
      </section>

      <section className="portal-options" aria-labelledby="available-universities">
        <div className="portal-section-heading">
          <div>
            <p className="portal-overline">AVAILABLE UNIVERSITY</p>
            <h2 id="available-universities">Your starting point</h2>
          </div>
          <span className="portal-count">01 <span>UNIVERSITY</span></span>
        </div>

        <Link className="portal-choice-card university-choice" href="/university-portal/makaut">
          <span className="choice-monogram" aria-hidden="true">M<span>.</span></span>
          <span className="choice-copy">
            <span className="choice-eyebrow">UNIVERSITY 01</span>
            <span className="choice-title">MAKAUT</span>
            <span className="choice-description">B.Tech Computer Science &amp; Engineering</span>
          </span>
          <span className="choice-action">Explore university <ArrowIcon /></span>
          <span className="choice-corner" aria-hidden="true">↗</span>
        </Link>
      </section>

      <div className="portal-note"><span className="portal-note-mark">✓</span> More university options can be added as verified course content becomes available.</div>
    </PortalShell>
  );
}
