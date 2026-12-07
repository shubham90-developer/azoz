import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { Metadata } from "next";
import BlogDetails from "./components/BlogDetails";

export const metadata: Metadata = {
  title: "Insights & Articles | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Read expert articles, industry updates, and insights on interior design, operable wall systems, movable partitions, acoustic solutions, and innovative workspace transformations across the UAE.",
  openGraph: {
    title: "Insights & Articles | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Discover expert knowledge, industry trends, and practical insights into modern interior design, acoustic partition systems, and flexible space solutions.",
    type: "article",
  },
};

const BlogDetailsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="NEWS, IDEAS & INSPIRATION"
        title="Insights & "
        accent="Articles"
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Insights", href: "/insights" },
          { label: "Article Details" },
        ]}
        image="/img/breadcrumb/1.png"
      />

      <BlogDetails />
    </main>
  );
};

export default BlogDetailsPage;
