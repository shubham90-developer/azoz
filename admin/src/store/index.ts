import { configureStore } from '@reduxjs/toolkit'
import authSlice from './authSlice'
import { apiSlice } from './apiSlice'
import { settingApi } from './settingApi'
import { bannerApi } from './bannerApi'
import { aboutUsApi } from './aboutUsApi'
import { counterApi } from './counterApi'

import { privacyApi } from './privacyPolicyApi'
import { contactApi } from './contactApi'

import { termsApi } from './termsApi'
import { productsApi } from './productsApi'

import { categoryApi } from './categoriesApi'
import ProductEnquiryApi from './productEnquiriesApi'
import { whyChooseUsApi } from './whyChooseUsApi'
import { howToOrderApi } from './howToOrderApi'
import { partnerApi } from './partnerApi'
import { whatWeDoApi } from './whatWeDoApi'
import { whoWeServeApi } from './whoWeServeApi'
import { numbersPresenceApi } from './numbersPresenceApi'
import { howWeWorkApi } from './howWeWorkApi'
import { meetTheTeamApi } from './meettheteamapi'
import { readyToWorkApi } from './readytoworkapi'
import { industriesApi } from './industriesApi'
import { whoWeAreApi } from './whoWeAreApi'
import { ourStoryApi } from './ourStoryApi'
import { globalMarketsApi } from './globalMarketsApi'
import { leadershipApi } from './leadershipApi'
import { servicesApi } from './servicesApi'
import { testimonialApi } from './testimonialApi'
import { faqSectionApi } from './faqSectionApi'
import { blogApi } from './blogApi'
import { enquiryApi } from './enquiryApi'
import { contactContentApi } from './contactContentApi'
import { legalPageApi } from './legalPageApi'
import { siteSettingsApi } from './siteSettingsApi'
import { trustedClientsApi } from './trustedClientsApi'
import { homeAboutApi } from './homeAboutApi'
import { workProcessApi } from './workProcessApi'
import { homeFaqApi } from './homeFaqApi'
import { insightsApi } from './insightsApi'
import { projectsApi } from './projectsApi'
import { contactPageApi } from './contactPageApi'

export const store = configureStore({
  reducer: {
    auth: authSlice,
    [homeFaqApi.reducerPath]: homeFaqApi.reducer,
    [insightsApi.reducerPath]: insightsApi.reducer,
    [workProcessApi.reducerPath]: workProcessApi.reducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
    [categoryApi.reducerPath]: categoryApi.reducer,
    [projectsApi.reducerPath]: projectsApi.reducer,

    [bannerApi.reducerPath]: bannerApi.reducer,
    [aboutUsApi.reducerPath]: aboutUsApi.reducer,
    [counterApi.reducerPath]: counterApi.reducer,
    [ProductEnquiryApi.reducerPath]: ProductEnquiryApi.reducer,
    [whyChooseUsApi.reducerPath]: whyChooseUsApi.reducer,
    [howToOrderApi.reducerPath]: howToOrderApi.reducer,

    [faqSectionApi.reducerPath]: faqSectionApi.reducer,

    [privacyApi.reducerPath]: privacyApi.reducer,

    [contactApi.reducerPath]: contactApi.reducer,

    [termsApi.reducerPath]: termsApi.reducer,
    [productsApi.reducerPath]: productsApi.reducer,

    [settingApi.reducerPath]: settingApi.reducer,
    [partnerApi.reducerPath]: partnerApi.reducer,
    [whatWeDoApi.reducerPath]: whatWeDoApi.reducer,
    [whoWeServeApi.reducerPath]: whoWeServeApi.reducer,
    [numbersPresenceApi.reducerPath]: numbersPresenceApi.reducer,
    [howWeWorkApi.reducerPath]: howWeWorkApi.reducer,
    [meetTheTeamApi.reducerPath]: meetTheTeamApi.reducer,
    [readyToWorkApi.reducerPath]: readyToWorkApi.reducer,
    [industriesApi.reducerPath]: industriesApi.reducer,
    [whoWeAreApi.reducerPath]: whoWeAreApi.reducer,
    [ourStoryApi.reducerPath]: ourStoryApi.reducer,
    [globalMarketsApi.reducerPath]: globalMarketsApi.reducer,
    [leadershipApi.reducerPath]: leadershipApi.reducer,
    [servicesApi.reducerPath]: servicesApi.reducer,
    [testimonialApi.reducerPath]: testimonialApi.reducer,
    [blogApi.reducerPath]: blogApi.reducer,
    [enquiryApi.reducerPath]: enquiryApi.reducer,
    [contactContentApi.reducerPath]: contactContentApi.reducer,
    [legalPageApi.reducerPath]: legalPageApi.reducer,
    [siteSettingsApi.reducerPath]: siteSettingsApi.reducer,
    [trustedClientsApi.reducerPath]: trustedClientsApi.reducer,
    [homeAboutApi.reducerPath]: homeAboutApi.reducer,
    [contactPageApi.reducerPath]: contactPageApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({ serializableCheck: false }).concat(
      homeFaqApi.middleware,
      insightsApi.middleware,
      projectsApi.middleware,
      workProcessApi.middleware,
      apiSlice.middleware,
      categoryApi.middleware,
      bannerApi.middleware,
      ProductEnquiryApi.middleware,
      aboutUsApi.middleware,
      counterApi.middleware,
      faqSectionApi.middleware,
      privacyApi.middleware,
      contactApi.middleware,
      termsApi.middleware,
      productsApi.middleware,
      settingApi.middleware,
      whyChooseUsApi.middleware,
      howToOrderApi.middleware,
      partnerApi.middleware,
      whatWeDoApi.middleware,
      whoWeServeApi.middleware,
      numbersPresenceApi.middleware,
      howWeWorkApi.middleware,
      meetTheTeamApi.middleware,
      readyToWorkApi.middleware,
      industriesApi.middleware,
      whoWeAreApi.middleware,
      ourStoryApi.middleware,
      globalMarketsApi.middleware,
      leadershipApi.middleware,
      servicesApi.middleware,
      testimonialApi.middleware,
      blogApi.middleware,
      enquiryApi.middleware,
      contactContentApi.middleware,
      legalPageApi.middleware,
      siteSettingsApi.middleware,
      trustedClientsApi.middleware,
      homeAboutApi.middleware,
      contactPageApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
