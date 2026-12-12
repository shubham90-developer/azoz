import { Metadata } from "next";
import Blog, { BlogBanner } from "./components/Blog";

export const metadata: Metadata = {
  title: "Insights | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Explore the latest insights, industry trends, expert tips, and informative articles on interior design, operable wall systems, movable partitions, acoustic solutions, and modern workspace design across the UAE.",
  openGraph: {
    title: "Insights & Articles | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Stay updated with the latest interior design trends, innovative partition solutions, acoustic technologies, and expert insights from ALTHARWANEYA INTERIOR SOLUTIONS.",
    type: "website",
  },
};

const BlogPage = () => {
  return (
    <main>
      <BlogBanner />

      <Blog />
    </main>
  );
};

export default BlogPage;
