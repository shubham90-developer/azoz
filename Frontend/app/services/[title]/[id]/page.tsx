import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";
import { Metadata } from "next";
import ServicesDetails from "./components/ServicesDetails";

import Places from "./components/Places";
import Faq from "./components/Faq";
import Testimonials from "./components/Testimonials";
import Banner from "@/app/pages/Banner";
import Overview from "./components/Overview";
import Benefits from "./components/Benefits";
import IndustriesWeServe from "./components/IndustriesWeServe";
import WhyChooseUs from "./components/WhyChooseUs";
import SlidingText from "@/app/pages/SlidingText";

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

const ServicesDetailsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="ALTHARWANEYA INTERIOR SOLUTIONS"
        title="Solutions for every "
        accent="corner"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
        image="/img/breadcrumb/1.png"
      />
      <ServicesDetails />
      <Overview />
      <Banner />
      <Benefits />
      <IndustriesWeServe />
      <Places />
      <WhyChooseUs />
      <Faq />
      <SlidingText />
      <Testimonials />
    </main>
  );
};

export default ServicesDetailsPage;
