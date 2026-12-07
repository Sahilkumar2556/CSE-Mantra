import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "Python Programming | CSE Mantra",
  description: "Explore Python topics, future notes and video suggestion categories on CSE Mantra.",
};

export default function PythonProgrammingPage() {
  return <ProgrammingLearningPage skill="Python" />;
}
