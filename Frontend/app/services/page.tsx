import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Services from "./components/Services";
import Banner from "../pages/Banner";

export const metadata: Metadata = {
  title: "Our Services | Operable Walls & Movable Partitions UAE",
  description:
    "Explore premium operable wall systems, movable partitions, acoustic sliding folding walls, and flexible interior space solutions by ALTHARWANEYA INTERIOR SOLUTIONS across the UAE and GCC.",
  openGraph: {
    title:
      "Our Services | ALTHARWANEYA INTERIOR SOLUTIONS – AZOZ OPERABLE WALL UAE",
    description:
      "Discover advanced operable wall systems, movable partitions, acoustic sliding folding walls, and customised interior partition solutions across the UAE and GCC.",
    type: "website",
  },
};
const ServicesPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="ALTHARWANEYA INTERIOR SOLUTIONS"
        title="Solutions for every "
        accent="corner"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
        image="/img/breadcrumb/1.png"
      />
      <Services />
      <Banner />
    </main>
  );
};

export default ServicesPage;
