import Image from "next/image";
import Link from "next/link";

type SiteHeaderProps = {
  active?: "home" | "programming";
};

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-5-5 5 5-5 5" />
    </svg>
  );
}

export default function SiteHeader({ active = "home" }: SiteHeaderProps) {
  const homeAnchor = (id: string) => active === "home" ? `#${id}` : `/#${id}`;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href={homeAnchor("home")} aria-label="CSE Mantra home">
          <Image
            className="brand-logo"
            src="/cse-mantra-logo.png"
            alt=""
            width={2172}
            height={724}
            sizes="(max-width: 760px) 108px, (max-width: 1000px) 128px, 142px"
            preload
          />
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <Link className={`nav-link${active === "home" ? " active" : ""}`} href={homeAnchor("home")}>Home</Link>
          <Link className="nav-link" href="/university-portal">University Portal</Link>
          <Link className={`nav-link${active === "programming" ? " active" : ""}`} href={homeAnchor("programming")}>Programming</Link>
          <Link className="nav-link" href={homeAnchor("dsa")}>DSA</Link>
          <Link className="nav-link" href={homeAnchor("about")}>About</Link>
        </nav>

        <div className="header-actions">
          <Link className="header-admin-link" href="/admin/login">Admin Login</Link>
          <Link className="header-cta" href="/university-portal">
            Start learning <ArrowIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}
