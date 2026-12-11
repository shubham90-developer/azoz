import Banner from "@/app/pages/Banner";
import { Metadata } from "next";
import ProjectsDetails from "./components/ProjectsDetails";
import ProjectsBreadcrumb from "../../projectsBreadcrumb";

export const metadata: Metadata = {
  title: "Our Projects | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "See our completed operable wall, movable partition and interior projects across the UAE and GCC: specifications, applications and photo galleries.",
  openGraph: {
    title: "Our Projects | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Discover our portfolio of operable wall systems, movable partitions and customised interior solutions delivered across the UAE and GCC.",
    type: "website",
  },
};

const ProjectsDetailsPage = () => {
  return (
    <main>
      {/* English / Arabic banner, follows the language toggle */}
      <ProjectsBreadcrumb page="detail" />
      <ProjectsDetails />
      <Banner />
    </main>
  );
};

export default ProjectsDetailsPage;
