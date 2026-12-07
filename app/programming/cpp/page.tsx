import type { Metadata } from "next";
import ProgrammingLearningPage from "../ProgrammingLearningPage";

export const metadata: Metadata = {
  title: "C++ Programming | CSE Mantra",
  description: "Explore C++ programming topics and learning resources on CSE Mantra.",
};

export default function CppProgrammingPage() {
  return <ProgrammingLearningPage skill="C++" />;
}
