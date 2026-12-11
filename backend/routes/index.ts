import { Router } from "express";

import { homeBnnerRouter } from "../modules/home-banner/bannerRoute";
import { homeAboutRouter } from "../modules/home-about/homeAboutRoute";
import { workProcessRouter } from "../modules/work-process/routes";
import { homeFaqRouter } from "../modules/home-faq/routes";
import { counterRouter } from "../modules/counter/routes";
import { serviceRouter } from "../modules/services/routes";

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
];

moduleRoutes.forEach((route) => router.use(route.path, route.route));

export default router;
