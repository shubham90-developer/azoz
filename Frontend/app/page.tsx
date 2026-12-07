import React from "react";
import HomeBanner from "./pages/HomeBanner";
import OurClients from "./pages/OurClients";
import Counter from "./pages/Counter";
import WhyChooseUs from "./pages/WhyChooseUs";
import AboutUs from "./pages/AboutUs";
import GlobalFootprint from "./pages/GlobalFootprint";
import Blog from "./pages/Blog";
import SlidingText from "./pages/SlidingText";
import WorkProcess from "./pages/WorkProcess";
import OurProjects from "./pages/OurProjects";
import Services from "./pages/Services";

const page = () => {
  return (
    <>
      <HomeBanner />
      <OurClients />
      <Services />
      <AboutUs />
      <WorkProcess />
      <Counter />
      <GlobalFootprint />
      <OurProjects />
      <WhyChooseUs />
      <SlidingText />
      <Blog />
    </>
  );
};

export default page;
