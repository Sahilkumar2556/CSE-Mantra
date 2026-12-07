import Link from "next/link";
import Image from "next/image";

type Breadcrumb = {
  label: string;
  href?: string;
};

type PortalShellProps = {
  backHref: string;
  backLabel: string;
  breadcrumbs: Breadcrumb[];
  children: React.ReactNode;
};

export default function PortalShell({
  backHref,
  backLabel,
  breadcrumbs,
  children,
}: PortalShellProps) {
  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="CSE Mantra home">
            <Image className="brand-logo" src="/cse-mantra-logo.png" alt="" width={2172} height={724} sizes="(max-width: 760px) 108px, (max-width: 1000px) 128px, 142px" preload />
          </Link>

          <nav className="portal-nav" aria-label="Portal navigation">
            <Link href="/">Home</Link>
            <Link className="portal-nav-current" href="/university-portal">
              University Portal
            </Link>
          </nav>

          <Link className="header-cta portal-back-link" href={backHref}>
            <span aria-hidden="true">←</span> {backLabel}
          </Link>
        </div>
      </header>

      <main className="portal-page">
        <div className="page-container">
          <nav className="portal-breadcrumbs" aria-label="Breadcrumb">
            <ol>
              {breadcrumbs.map((breadcrumb, index) => (
                <li key={`${breadcrumb.label}-${index}`}>
                  {breadcrumb.href ? (
                    <Link href={breadcrumb.href}>{breadcrumb.label}</Link>
                  ) : (
                    <span aria-current="page">{breadcrumb.label}</span>
                  )}
                  {index < breadcrumbs.length - 1 && (
                    <span className="breadcrumb-separator" aria-hidden="true">
                      /
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          {children}
        </div>
      </main>
    </>
  );
}
