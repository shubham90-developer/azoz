import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Faq from "./components/Faq";

export const metadata: Metadata = {
  title: "FAQs | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Find answers to frequently asked questions about ALTHARWANEYA INTERIOR SOLUTIONS, including operable wall systems, movable partitions, acoustic solutions, installation, customisation, and interior design services across the UAE.",
  openGraph: {
    title: "Frequently Asked Questions | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Explore answers to common questions about our operable walls, movable partitions, acoustic systems, customised interior solutions, and installation services across the UAE and GCC.",
    type: "website",
  },
};

const FaqPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="HELP & SUPPORT"
        title="Frequently Asked "
        accent="Questions"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "FAQs" }]}
        image="/img/breadcrumb/1.png"
      />

      <Faq />
    </main>
  );
};

export default FaqPage;
