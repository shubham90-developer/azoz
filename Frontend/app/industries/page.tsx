import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Industries from "./components/Industries";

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

const ServicesPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="Our Services"
        title="One partner for a safer"
        accent="cleaner workplace."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Our Services" }]}
        image="/img/breadcrumb/1.webp"
      />
      <Industries />
    </main>
  );
};

export default ServicesPage;
