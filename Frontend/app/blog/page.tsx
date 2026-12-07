import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Blog from "./components/Blog";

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
      <BreadcrumbBanner
        eyebrow="NEWS, IDEAS & INSPIRATION"
        title="Explore Our "
        accent="Insights"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Insights" }]}
        image="/img/breadcrumb/1.png"
      />

      <Blog />
    </main>
  );
};

export default BlogPage;
