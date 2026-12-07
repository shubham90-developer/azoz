import { apiSlice } from './apiSlice'

export interface DashboardRecentEnquiry {
  _id: string
  name: string
  companyName?: string
  email: string
  service: string
  language: 'en' | 'ar'
  status: 'new' | 'contacted' | 'in_progress' | 'closed'
  createdAt: string
}

export interface DashboardStats {
  enquiries: {
    total: number
    thisMonth: number
    lastMonth: number
    byStatus: Record<string, number>
    byLanguage: Record<string, number>
    monthly: { label: string; count: number }[]
    topServices: { name: string; count: number }[]
    recent: DashboardRecentEnquiry[]
  }
  content: {
    services: number
    testimonials: number
    articles: number
    publishedArticles: number
  }
}

// Injected into the existing apiSlice (already registered in the store, sends the Bearer token)
export const dashboardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // GET /dashboard/stats
    getDashboardStats: builder.query<DashboardStats, void>({
      query: () => '/dashboard/stats',
      transformResponse: (res: { data: DashboardStats }) => res.data,
    }),
  }),
})

export const { useGetDashboardStatsQuery } = dashboardApi
