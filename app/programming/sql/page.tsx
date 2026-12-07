import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "SQL | CSE Mantra",
  description: "Explore SQL topics and learning resources on CSE Mantra.",
};

export default function SqlProgrammingPage() {
  return <ProgrammingLearningPage skill="SQL" />;
}
