import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import PublishedProgrammingResources from "./PublishedProgrammingResources";
import {
  PROGRAMMING_SKILL_DETAILS,
  PROGRAMMING_TOPICS,
  type ProgrammingSkill,
} from "../lib/programming";

type ProgrammingLearningPageProps = {
  skill: ProgrammingSkill;
};

export default function ProgrammingLearningPage({ skill }: ProgrammingLearningPageProps) {
  const skillDetails = PROGRAMMING_SKILL_DETAILS[skill];

  return (
    <>
      <SiteHeader active="programming" />

      <main className="python-page">
        <div className="page-container">
          <nav className="python-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/#programming">Programming</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{skill}</span>
          </nav>

          <header className="python-page-heading">
            <div className="python-heading-logo">
              <Image
                src={skillDetails.logo}
                alt=""
                width={skillDetails.width}
                height={skillDetails.height}
                priority
              />
            </div>
            <div>
              <p className="eyebrow"><span className="eyebrow-dot green-dot" /> PROGRAMMING LANGUAGE</p>
              <h1>{skill} <span>Learning Path</span></h1>
              <p className="python-heading-description">
                Explore {skill} topics and find learning resources as they become available.
              </p>
            </div>
          </header>

          <section className="python-learning-section" aria-labelledby="programming-topics-heading">
            <div className="python-section-heading">
              <p className="python-section-label">01 <span>LEARNING MAP</span></p>
              <h2 id="programming-topics-heading">Topics &amp; Subtopics</h2>
            </div>
            <div className="python-topic-grid">
              {PROGRAMMING_TOPICS[skill].map((topic) => (
                <article className="python-topic-card" key={topic.title}>
                  <h3>{topic.title}</h3>
                  <ul>
                    {topic.subtopics.map((subtopic) => <li key={subtopic}>{subtopic}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <Suspense fallback={<p className="admin-loading">Loading published learning resources...</p>}>
            <PublishedProgrammingResources skill={skill} />
          </Suspense>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
