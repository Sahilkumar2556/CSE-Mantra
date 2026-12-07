import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "React | CSE Mantra",
  description: "Explore React topics and learning resources on CSE Mantra.",
};

export default function ReactProgrammingPage() {
  return <ProgrammingLearningPage skill="React" />;
}
