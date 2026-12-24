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

import { whyChooseUsApi } from "./whyChooseUsApi";
import { globalFootprintApi } from "./globalFootprintApi";
import { industriesApi } from "./industriesApi";
import { careersApi } from "./careersApi";
import { galleryApi } from "./galleryApi";
import { testimonialsApi } from "./testimonialsApi";
import { privacyPolicyApi } from "./privacyPolicyApi";
import { termsAndConditionsApi } from "./termsAndConditionsApi";
import { serviceAreasApi } from "./serviceAreasApi";
import { appointmentBannerApi } from "./appointmentBannerApi";
import { contactPageApi } from "./contactPageApi";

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
      [whyChooseUsApi.reducerPath]: whyChooseUsApi.reducer,
      [globalFootprintApi.reducerPath]: globalFootprintApi.reducer,
      [industriesApi.reducerPath]: industriesApi.reducer,
      [careersApi.reducerPath]: careersApi.reducer,
      [galleryApi.reducerPath]: galleryApi.reducer,
      [testimonialsApi.reducerPath]: testimonialsApi.reducer,
      [privacyPolicyApi.reducerPath]: privacyPolicyApi.reducer,
      [termsAndConditionsApi.reducerPath]: termsAndConditionsApi.reducer,
      [serviceAreasApi.reducerPath]: serviceAreasApi.reducer,
      [appointmentBannerApi.reducerPath]: appointmentBannerApi.reducer,
      [contactPageApi.reducerPath]: contactPageApi.reducer,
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
        whyChooseUsApi.middleware,
        globalFootprintApi.middleware,
        industriesApi.middleware,
        careersApi.middleware,
        galleryApi.middleware,
        testimonialsApi.middleware,
        privacyPolicyApi.middleware,
        termsAndConditionsApi.middleware,
        serviceAreasApi.middleware,
        appointmentBannerApi.middleware,
        contactPageApi.middleware,
      ),
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
