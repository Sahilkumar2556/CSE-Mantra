import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "JavaScript Programming | CSE Mantra",
  description: "Explore JavaScript programming topics and learning resources on CSE Mantra.",
};

export default function JavaScriptProgrammingPage() {
  return <ProgrammingLearningPage skill="JavaScript" />;
}
