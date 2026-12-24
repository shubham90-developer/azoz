import { Router } from "express";

// Existing modules
import { homeBnnerRouter } from "../modules/home-banner/bannerRoute";
import { homeAboutRouter } from "../modules/home-about/homeAboutRoute";
import { workProcessRouter } from "../modules/work-process/routes";
import { homeFaqRouter } from "../modules/home-faq/routes";
import { counterRouter } from "../modules/counter/routes";
import { serviceRouter } from "../modules/services/routes";
import { projectRouter } from "../modules/projects/route";
import { trustedClientsRouter } from "../modules/trusted-clients/route";
import { dynamicInsightRouter } from "../modules/insights/routes";
import { siteSettingsRouter } from "../modules/settings/routes";
import { adminAuthRouter } from "../modules/admin-auth/admin.routes";

// New modules
import { whyChooseUsRouter } from "../modules/why-choose-us/routes";
import { globalFootprintRouter } from "../modules/global-footprint/routes";
import { industriesRouter } from "../modules/industries/routes";
import { careersRouter } from "../modules/careers/routes";
import { galleryRouter } from "../modules/gallery/routes";
import { testimonialsRouter } from "../modules/testimonials/routes";
import { privacyPolicyRouter } from "../modules/privacy-policy/routes";
import { termsAndConditionsRouter } from "../modules/terms-and-conditions/routes";
import { serviceAreasRouter } from "../modules/service-areas/routes";
import { appointmentBannerRouter } from "../modules/appointment-banner/routes";
import { careerApplicationsRouter } from "../modules/career-applications/routes";
import { contactRouter } from "../modules/contact/routes";

const router = Router();

const moduleRoutes = [
  // Existing routes
  {
    path: "/banners",
    route: homeBnnerRouter,
  },
  {
    path: "/home-about",
    route: homeAboutRouter,
  },
  {
    path: "/work-process",
    route: workProcessRouter,
  },
  {
    path: "/home-faq",
    route: homeFaqRouter,
  },
  {
    path: "/counter",
    route: counterRouter,
  },
  {
    path: "/services",
    route: serviceRouter,
  },
  {
    path: "/projects",
    route: projectRouter,
  },
  {
    path: "/trusted-clients",
    route: trustedClientsRouter,
  },
  {
    path: "/dynamic-insights",
    route: dynamicInsightRouter,
  },
  {
    path: "/settings",
    route: siteSettingsRouter,
  },
  {
    path: "/admin-auth",
    route: adminAuthRouter,
  },

  // New routes
  {
    path: "/why-choose-us",
    route: whyChooseUsRouter,
  },
  {
    path: "/global-footprint",
    route: globalFootprintRouter,
  },
  {
    path: "/industries",
    route: industriesRouter,
  },
  {
    path: "/careers",
    route: careersRouter,
  },
  {
    path: "/gallery",
    route: galleryRouter,
  },
  {
    path: "/testimonials",
    route: testimonialsRouter,
  },
  {
    path: "/privacy-policy",
    route: privacyPolicyRouter,
  },
  {
    path: "/terms-and-conditions",
    route: termsAndConditionsRouter,
  },
  {
    path: "/service-areas",
    route: serviceAreasRouter,
  },
  {
    path: "/appointment-banner",
    route: appointmentBannerRouter,
  },
  {
    path: "/career-applications",
    route: careerApplicationsRouter,
  },
  {
    path: "/contact",
    route: contactRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
