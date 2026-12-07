import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Banner from "../pages/Banner";
import Projects from "./components/Projects";

export const metadata: Metadata = {
  title: "Our Projects | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Explore our completed interior design projects, operable wall installations, movable partitions, acoustic solutions, and customised interior space transformations across the UAE.",
  openGraph: {
    title: "Our Projects | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Discover our portfolio of innovative interior design projects, operable wall systems, movable partitions, and customised interior solutions delivered across the UAE and GCC.",
    type: "website",
  },
};

const ProjectsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="ALTHARWANEYA INTERIOR SOLUTIONS"
        title="Our Latest "
        accent="Projects"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Projects" }]}
        image="/img/breadcrumb/1.png"
      />

      <Projects />
      <Banner />
    </main>
  );
};

export default ProjectsPage;
