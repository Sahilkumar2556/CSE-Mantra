import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import VideoSuggestionsSection from "../components/VideoSuggestionsSection";
import { videoRecommendations } from "../lib/video-recommendations";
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
  const recommendations = videoRecommendations.filter(
    (recommendation) => recommendation.skill === skill
  );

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

          <section className="python-learning-section" aria-labelledby="programming-notes-heading">
            <div className="python-section-heading">
              <p className="python-section-label">02 <span>STUDY MATERIAL</span></p>
              <h2 id="programming-notes-heading">Notes</h2>
            </div>
            <div className="python-resource-grid">
              {["Notes", "PDF Resources"].map((resource) => (
                <article className="python-resource-card" key={resource}>
                  <span className="python-resource-mark" aria-hidden="true">{resource === "Notes" ? "N" : "PDF"}</span>
                  <div>
                    <h3>{resource}</h3>
                    <p>Resources will appear here when they are available.</p>
                  </div>
                  <span className="python-resource-status">COMING SOON</span>
                </article>
              ))}
            </div>
          </section>

          <VideoSuggestionsSection recommendations={recommendations} />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
