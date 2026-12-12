import { Metadata } from "next";
import AboutBanner from "./components/banner";
import OurClients from "../pages/OurClients";
import CompanyOverview from "./components/CompanyOverview";
import AboutUs from "../pages/AboutUs";
import CoreValue from "./components/CoreValue";
import LeadershipTeam from "./components/LeadershipTeam";

// SEO text comes from the admin; the fallback is used if the API is unreachable
export async function generateMetadata(): Promise<Metadata> {
  let seo = { title: "About Us", description: "" };
  try {
    const api =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/v1/api";
    const res = await fetch(`${api}/home-about`, { next: { revalidate: 60 } });
    if (res.ok) seo = (await res.json()).data?.seo ?? seo;
  } catch {
    // keep the fallback
  }
  return { ...seo, openGraph: { ...seo, type: "website" } };
}

const AboutPage = () => {
  return (
    <main>
      <AboutBanner />
      <OurClients />
      <CompanyOverview />
      <AboutUs />
      <CoreValue />
      <LeadershipTeam />
    </main>
  );
};

export default AboutPage;
