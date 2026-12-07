import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Career from "./components/Career";

export const metadata: Metadata = {
  title: "Careers | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Explore career opportunities at ALTHARWANEYA INTERIOR SOLUTIONS. Join our team and grow your career in interior design, operable wall systems, movable partitions, and innovative interior solutions across the UAE.",
  openGraph: {
    title: "Careers | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Build your future with ALTHARWANEYA INTERIOR SOLUTIONS. Discover career opportunities and become part of a team delivering innovative interior design and partition solutions.",
    type: "website",
  },
};

const CareerPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="GROW WITH US"
        title="Build Your Future "
        accent="With Us"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Careers" }]}
        image="/img/breadcrumb/1.png"
      />

      <Career />
    </main>
  );
};

export default CareerPage;
