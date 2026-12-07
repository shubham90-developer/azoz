import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import PrivacyPolicy from "./components/PrivacyPolicy";

export const metadata: Metadata = {
  title: "Privacy Policy | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Read the privacy policy of ALTHARWANEYA INTERIOR SOLUTIONS to understand how we collect, use, protect, and manage your personal information when you visit our website or contact us about our services.",
  openGraph: {
    title: "Privacy Policy | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Learn how ALTHARWANEYA INTERIOR SOLUTIONS handles personal information, protects user privacy, and manages data collected through our website and services.",
    type: "website",
  },
};

const PrivacyPolicyPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="LEGAL INFORMATION"
        title="Your Privacy "
        accent="Matters"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Privacy Policy" }]}
        image="/img/breadcrumb/1.png"
      />

      <PrivacyPolicy />
    </main>
  );
};

export default PrivacyPolicyPage;
