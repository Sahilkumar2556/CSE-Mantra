import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "CSS | CSE Mantra",
  description: "Explore CSS topics and learning resources on CSE Mantra.",
};

export default function CssProgrammingPage() {
  return <ProgrammingLearningPage skill="CSS" />;
}
