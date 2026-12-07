import { Metadata } from "next";

import IndustryDetails from "./components/IndustryDetails";
import BreadcrumbBanner from "@/app/components/BreadcrumbBanner";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about MultiServices: integrated security, facility management and maintenance services for safer, cleaner and better-managed sites.",
  openGraph: {
    title: "About Us | MultiServices",
    description:
      "Learn about MultiServices: integrated security, facility management and maintenance services.",
    type: "website",
  },
};

const IndustryDetailsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="Our Services"
        title="One partner for a safer"
        accent="cleaner workplace."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
        image="/img/breadcrumb/1.webp"
      />
      <IndustryDetails />
    </main>
  );
};

export default IndustryDetailsPage;
