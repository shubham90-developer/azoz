import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import TermsConditions from "./components/TermsConditions";

export const metadata: Metadata = {
  title: "Terms & Conditions | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Review the terms and conditions governing the use of the ALTHARWANEYA INTERIOR SOLUTIONS website, including website access, service information, intellectual property, and user responsibilities.",
  openGraph: {
    title: "Terms & Conditions | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Read the terms and conditions for using the ALTHARWANEYA INTERIOR SOLUTIONS website and learn about our website policies, service information, and user responsibilities.",
    type: "website",
  },
};

const TermsConditionsPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="LEGAL INFORMATION"
        title="Terms & "
        accent="Conditions"
        breadcrumb={[
          { label: "Home", href: "/" },
          { label: "Terms & Conditions" },
        ]}
        image="/img/breadcrumb/1.png"
      />

      <TermsConditions />
    </main>
  );
};

export default TermsConditionsPage;
