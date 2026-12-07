import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import OurClients from "./components/OurClients";

export const metadata: Metadata = {
  title: "Our Clients | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Discover the valued clients and trusted business partnerships of ALTHARWANEYA INTERIOR SOLUTIONS. We deliver quality interior design, operable wall systems, movable partitions, and customised interior solutions across the UAE.",
  openGraph: {
    title: "Our Clients | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Meet the clients and partners who trust ALTHARWANEYA INTERIOR SOLUTIONS for innovative interior design, acoustic partition systems, and premium space solutions across the UAE and GCC.",
    type: "website",
  },
};

const ClientPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="ALTHARWANEYA INTERIOR SOLUTIONS"
        title="Trusted by "
        accent="Our Clients"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Clients" }]}
        image="/img/breadcrumb/1.png"
      />

      <OurClients />
    </main>
  );
};

export default ClientPage;
