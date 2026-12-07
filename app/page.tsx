import Link from "next/link";
import Image from "next/image";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { PROGRAMMING_SKILLS, PROGRAMMING_SKILL_DETAILS } from "./lib/programming";

const programmingLanguages = PROGRAMMING_SKILLS.map((name) => ({
  name,
  ...PROGRAMMING_SKILL_DETAILS[name],
  href: `/programming/${PROGRAMMING_SKILL_DETAILS[name].slug}`,
}));

const dsaResources = [
  {
    number: "01",
    title: "Topics & subtopics",
    description: "Build understanding one concept at a time.",
  },
  {
    number: "02",
    title: "Notes",
    description: "Keep clear explanations close as you learn.",
  },
  {
    number: "03",
    title: "Video suggestions",
    description: "Find helpful explanations for the ideas you study.",
  },
];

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

export default function Home() {
  return (
    <>
      <SiteHeader active="home" />

      <main>
        <section className="hero-section" id="home">
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-inner page-container">
            <div className="hero-copy">
              <p className="eyebrow"><span className="eyebrow-dot" /> YOUR CSE LEARNING SPACE</p>
              <h1>Learn.<br />Practice.<br /><span>Grow.</span></h1>
              <p className="hero-description">
                CSE Mantra brings your Computer Science journey into one clear,
                welcoming place. Explore concepts, find resources and keep
                moving forward at your own pace.
              </p>
              <div className="hero-actions">
                <Link className="button button-primary" href="/university-portal">
                  Explore University Portal <ArrowIcon />
                </Link>
                <a className="text-link" href="#programming">Browse programming</a>
              </div>
              <div className="hero-note"><span className="note-check">✓</span> Open learning, made for CSE students</div>
            </div>

            <div className="hero-art" aria-label="Abstract illustration of a learning journey">
              <div className="art-orbit orbit-one" />
              <div className="art-orbit orbit-two" />
              <div className="art-spark spark-one"><SparkIcon /></div>
              <div className="art-spark spark-two"><SparkIcon /></div>
              <div className="art-dot dot-one" />
              <div className="art-dot dot-two" />
              <div className="art-card art-card-back">
                <div className="art-card-top"><span /><span /><span /></div>
                <div className="art-lines"><i /><i /><i /><i /></div>
              </div>
              <div className="art-card art-card-front">
                <div className="art-card-label"><span className="art-card-icon"><SparkIcon /></span><span>YOUR NEXT CHAPTER</span></div>
                <div className="art-title-line" />
                <div className="art-subtitle-line" />
                <div className="art-progress-row"><span className="progress-badge">01</span><span className="progress-line" /><span className="progress-badge muted">02</span><span className="progress-line short" /><span className="progress-badge muted">03</span></div>
                <div className="art-bottom-label"><span>Learn something new</span><span className="art-arrow"><ArrowIcon /></span></div>
              </div>
              <div className="floating-tag tag-blue"><span className="tag-mark">&lt;/&gt;</span><span>Think in code</span></div>
              <div className="floating-tag tag-green"><span className="tag-mark">✳</span><span>Grow every day</span></div>
            </div>
          </div>
          <a className="scroll-cue" href="#university-portal" aria-label="Scroll to University Portal"><span /> SCROLL TO EXPLORE</a>
        </section>

        <section className="section portal-section" id="university-portal">
          <div className="page-container">
            <div className="section-heading section-heading-row">
              <div>
                <p className="eyebrow"><span className="eyebrow-dot blue-dot" /> UNIVERSITY PORTAL</p>
                <h2>Your university.<br /><span>Your CSE path.</span></h2>
              </div>
              <p className="section-intro">A focused starting point for university learning. We’re beginning with MAKAUT B.Tech Computer Science & Engineering.</p>
            </div>

            <article className="university-card">
              <div className="university-visual" aria-hidden="true">
                <div className="university-visual-ring ring-large" />
                <div className="university-visual-ring ring-small" />
                <div className="university-monogram">M<span>.</span></div>
                <div className="university-visual-caption">YOUR CAMPUS, IN ONE PLACE</div>
              </div>
              <div className="university-content">
                <span className="content-label"><span className="label-line" /> FIRST UNIVERSITY</span>
                <h3>MAKAUT</h3>
                <p className="university-program">B.Tech <span>·</span> Computer Science &amp; Engineering</p>
                <p className="university-description">A dedicated space for your course journey, from semester learning to the resources that help concepts stick.</p>
                <div className="university-tags"><span>Semester-wise learning</span><span>CSE focused</span></div>
                <Link className="card-link" href="/university-portal">Explore MAKAUT portal <ArrowIcon /></Link>
              </div>
              <div className="university-card-index" aria-hidden="true">01</div>
            </article>
          </div>
        </section>

        <section className="section programming-section" id="programming">
          <div className="page-container">
            <div className="section-heading section-heading-row">
              <div>
                <p className="eyebrow"><span className="eyebrow-dot green-dot" /> PROGRAMMING</p>
                <h2>Make ideas<br /><span>work in code.</span></h2>
              </div>
              <p className="section-intro">Explore the tools and languages that power the digital world. Pick a language and start building your understanding.</p>
            </div>
            <div className="language-grid">
              {programmingLanguages.map((language, index) => (
                <Link className="language-card" href={language.href} key={language.name}>
                    <div className="language-icon">
                      <Image
                        className="language-logo"
                        src={language.logo}
                        alt=""
                        width={language.width}
                        height={language.height}
                        sizes="(max-width: 760px) 26px, 30px"
                      />
                    </div>
                    <div className="language-card-copy"><span className="language-index">0{index + 1} / LANGUAGE</span><h3>{language.name}</h3></div>
                    <span className="language-arrow" aria-hidden="true"><ArrowIcon /></span>
                </Link>
              ))}
            </div>
            <p className="more-languages"><span>+</span> More technologies will find their place here.</p>
          </div>
        </section>

        <section className="dsa-section" id="dsa">
          <div className="dsa-decoration dsa-decoration-one" aria-hidden="true" />
          <div className="dsa-decoration dsa-decoration-two" aria-hidden="true" />
          <div className="page-container dsa-container">
            <div className="dsa-copy">
              <p className="eyebrow light-eyebrow"><span className="eyebrow-dot" /> DATA STRUCTURES &amp; ALGORITHMS</p>
              <h2>Think deeper.<br /><span>Solve smarter.</span></h2>
              <p>Build the problem-solving habits behind great software. Your DSA journey gets its own space, with concepts and learning resources organized to help you progress.</p>
              <a className="button button-light" href="#dsa-resources">Explore the DSA space <ArrowIcon /></a>
            </div>
            <div className="dsa-resources" id="dsa-resources">
              {dsaResources.map((resource) => (
                <article className="dsa-resource-card" key={resource.number}>
                  <span className="resource-number">{resource.number}</span>
                  <div><h3>{resource.title}</h3><p>{resource.description}</p></div>
                  <span className="resource-arrow" aria-hidden="true"><ArrowIcon /></span>
                </article>
              ))}
              <div className="dsa-footnote"><span className="footnote-dot" /> A dedicated space for your next challenge.</div>
            </div>
          </div>
        </section>

        <section className="about-strip" id="about">
          <div className="page-container about-inner">
            <div className="about-icon"><SparkIcon /></div>
            <div><p className="eyebrow">ABOUT CSE MANTRA</p><h2>Made for the way <span>you learn.</span></h2></div>
            <p className="about-description">A growing learning space for Computer Science &amp; Engineering students—thoughtfully organized, easy to explore and open to everyone.</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
