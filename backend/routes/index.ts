import { Router } from "express";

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

const router = Router();

const moduleRoutes = [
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
  {
    path: "/trusted-clients",
    route: trustedClientsRouter,
  },
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
