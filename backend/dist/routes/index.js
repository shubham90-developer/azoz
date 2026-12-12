"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bannerRoute_1 = require("../modules/home-banner/bannerRoute");
const homeAboutRoute_1 = require("../modules/home-about/homeAboutRoute");
const routes_1 = require("../modules/work-process/routes");
const routes_2 = require("../modules/home-faq/routes");
const routes_3 = require("../modules/counter/routes");
const routes_4 = require("../modules/services/routes");
const route_1 = require("../modules/projects/route");
const route_2 = require("../modules/trusted-clients/route");
const routes_5 = require("../modules/insights/routes");
const routes_6 = require("../modules/settings/routes");
const admin_routes_1 = require("../modules/admin-auth/admin.routes");
const router = (0, express_1.Router)();
const moduleRoutes = [
    {
        path: "/banners",
        route: bannerRoute_1.homeBnnerRouter,
    },
    {
        path: "/home-about",
        route: homeAboutRoute_1.homeAboutRouter,
    },
    {
        path: "/work-process",
        route: routes_1.workProcessRouter,
    },
    {
        path: "/home-faq",
        route: routes_2.homeFaqRouter,
    },
    {
        path: "/counter",
        route: routes_3.counterRouter,
    },
    {
        path: "/services",
        route: routes_4.serviceRouter,
    },
    {
        path: "/projects",
        route: route_1.projectRouter,
    },
    {
        path: "/trusted-clients",
        route: route_2.trustedClientsRouter,
    },
    {
        path: "/dynamic-insights",
        route: routes_5.dynamicInsightRouter,
    },
    {
        path: "/settings",
        route: routes_6.siteSettingsRouter,
    },
    {
        path: "/admin-auth",
        route: admin_routes_1.adminAuthRouter,
    },
];
moduleRoutes.forEach((route) => router.use(route.path, route.route));
exports.default = router;
