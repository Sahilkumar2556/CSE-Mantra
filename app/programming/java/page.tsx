import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "Java Programming | CSE Mantra",
  description: "Explore Java programming topics and learning resources on CSE Mantra.",
};

export default function JavaProgrammingPage() {
  return <ProgrammingLearningPage skill="Java" />;
}
