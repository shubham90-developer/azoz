import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { Metadata } from "next";
import CareerDetails from "./components/CareerDetails";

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

const CareerDetailsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="GROW WITH US"
        title="Build Your Future "
        accent="With Us"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Careers" }]}
        image="/img/breadcrumb/1.png"
      />

      <CareerDetails />
    </main>
  );
};

export default CareerDetailsPage;
