import { configureStore } from "@reduxjs/toolkit";
import { bannerApi } from "./bannerApi";
import { trustedClientsApi } from "./trustedClientsApi";
import { homeAboutApi } from "./homeAboutApi";
import { workProcessApi } from "./workProcessApi";
import { homeFaqApi } from "./homeFaqApi";
import { counterApi } from "./counterApi";
import { servicesApi } from "./servicesApi";
import { insightsApi } from "./insightsApi";
import { projectsApi } from "./projectsAPi";

import { siteSettingsApi } from "./settingApi";

// A function (not a single shared store) so every request/render tree gets its own store
export const makeStore = () =>
  configureStore({
    reducer: {
      [siteSettingsApi.reducerPath]: siteSettingsApi.reducer,
      [bannerApi.reducerPath]: bannerApi.reducer,
      [trustedClientsApi.reducerPath]: trustedClientsApi.reducer,
      [homeAboutApi.reducerPath]: homeAboutApi.reducer,
      [workProcessApi.reducerPath]: workProcessApi.reducer,
      [homeFaqApi.reducerPath]: homeFaqApi.reducer,
      [counterApi.reducerPath]: counterApi.reducer,
      [servicesApi.reducerPath]: servicesApi.reducer,
      [insightsApi.reducerPath]: insightsApi.reducer,
      [projectsApi.reducerPath]: projectsApi.reducer,
    },
    middleware: (getDefault) =>
      getDefault().concat(
        siteSettingsApi.middleware,
        bannerApi.middleware,
        trustedClientsApi.middleware,
        homeAboutApi.middleware,
        workProcessApi.middleware,
        homeFaqApi.middleware,
        counterApi.middleware,
        servicesApi.middleware,
        insightsApi.middleware,
        projectsApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
