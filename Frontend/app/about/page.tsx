import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import OurClients from "../pages/OurClients";
import CompanyOverview from "./components/CompanyOverview";
import AboutUs from "../pages/AboutUs";
import CoreValue from "./components/CoreValue";
import LeadershipTeam from "./components/LeadershipTeam";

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

const AboutPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="ALTHARWANEYA INTERIOR SOLUTIONS"
        title="One Partner for Elegant, Functional & "
        accent="Inspiring Interior Spaces."
        breadcrumb={[{ label: "Home", href: "/" }, { label: "About Us" }]}
        image="/img/breadcrumb/1.png"
      />
      <OurClients />
      <CompanyOverview />
      <AboutUs />
      <CoreValue />
      <LeadershipTeam />
    </main>
  );
};

export default AboutPage;
