import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "HTML | CSE Mantra",
  description: "Explore HTML topics and learning resources on CSE Mantra.",
};

export default function HtmlProgrammingPage() {
  return <ProgrammingLearningPage skill="HTML" />;
}
