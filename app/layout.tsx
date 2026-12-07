import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CSE Mantra | Learn. Practice. Grow.",
  description:
    "A welcoming learning space for Computer Science and Engineering students. Explore university learning, programming and problem-solving resources.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
