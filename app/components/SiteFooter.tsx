import Image from "next/image";
import Link from "next/link";

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
      <path d="M4.25 10h11.5m-5-5 5 5-5 5" />
    </svg>
  );
}

function SparkIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <path d="m12 2 1.9 7.1L21 12l-7.1 1.9L12 21l-1.9-7.1L3 12l7.1-2.9L12 2Z" />
      <path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" />
    </svg>
  );
}

export default function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="page-container">
        <div className="footer-main">
          <div className="footer-brand-block">
            <Link className="brand footer-brand" href="/#home" aria-label="CSE Mantra home">
              <Image
                className="brand-logo"
                src="/cse-mantra-logo.png"
                alt=""
                width={2172}
                height={724}
                sizes="(max-width: 760px) 94px, 116px"
              />
              <span className="brand-name">CSE <span>Mantra</span></span>
            </Link>
            <p>A little more clarity for every step of your CSE journey.</p>
          </div>
          <div className="footer-column">
            <h3>Explore</h3>
            <Link href="/university-portal">University Portal</Link>
            <Link href="/#programming">Programming</Link>
            <Link href="/#dsa">DSA</Link>
          </div>
          <div className="footer-column">
            <h3>About</h3>
            <Link href="/#about">Our purpose</Link>
            <Link href="/#contact">Contact</Link>
            <Link href="/#home">Back to top <span aria-hidden="true">↑</span></Link>
          </div>
          <div className="footer-contact">
            <span className="footer-contact-icon"><SparkIcon /></span>
            <p>Good learning starts with a curious mind.</p>
            <Link href="/#home">Keep exploring <ArrowIcon /></Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© CSE Mantra</span>
          <span>Learn at your own pace. Grow in your own way.</span>
          <Link href="/#home">Back to top ↑</Link>
        </div>
      </div>
    </footer>
  );
}
