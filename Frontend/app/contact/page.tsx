import { Metadata } from "next";
import ContactBanner from "./components/ContactBanner";
import Contact from "./components/Contact";

export const metadata: Metadata = {
  title: "Contact Us | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Get in touch with ALTHARWANEYA INTERIOR SOLUTIONS for expert advice on operable wall systems, movable partitions, acoustic solutions, and customised interior design services across the UAE.",
  openGraph: {
    title: "Contact Us | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Contact ALTHARWANEYA INTERIOR SOLUTIONS to discuss your interior design requirements, operable walls, movable partitions, and customised space solutions. Our team is ready to assist you.",
    type: "website",
  },
};

const ContactPage = () => {
  return (
    <main>
      <ContactBanner />
      <Contact />
    </main>
  );
};

export default ContactPage;
