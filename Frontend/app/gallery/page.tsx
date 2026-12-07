import { Metadata } from "next";
import BreadcrumbBanner from "../components/BreadcrumbBanner";
import Gallery from "./components/Gallery";

export const metadata: Metadata = {
  title: "Our Gallery | ALTHARWANEYA INTERIOR SOLUTIONS UAE",
  description:
    "Explore the gallery of ALTHARWANEYA INTERIOR SOLUTIONS featuring interior design projects, operable wall installations, movable partitions, acoustic solutions, and modern interior spaces across the UAE.",
  openGraph: {
    title: "Our Gallery | ALTHARWANEYA INTERIOR SOLUTIONS",
    description:
      "Take a closer look at our completed interior projects, innovative partition systems, acoustic wall installations, and customised interior solutions through our project gallery.",
    type: "website",
  },
};

const GalleryPage = () => {
  return (
    <main>
      <BreadcrumbBanner
        eyebrow="OUR WORK IN PICTURES"
        title="Explore Our "
        accent="Gallery"
        breadcrumb={[{ label: "Home", href: "/" }, { label: "Gallery" }]}
        image="/img/breadcrumb/1.png"
      />

      <Gallery />
    </main>
  );
};

export default GalleryPage;
