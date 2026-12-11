import { Metadata } from "next";
import Banner from "../pages/Banner";
import Projects from "./components/Projects";
import ProjectsBreadcrumb from "./projectsBreadcrumb";

// Metadata is built on the server, where the visitor's language isn't known,
// so it stays in English (search engines read this version).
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
      {/* English / Arabic banner, follows the language toggle */}
      <ProjectsBreadcrumb page="list" />
      <Projects />
      <Banner />
    </main>
  );
};

export default ProjectsPage;
