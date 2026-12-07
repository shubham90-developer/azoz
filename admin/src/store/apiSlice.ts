import { createApi } from '@reduxjs/toolkit/query/react'
import { baseQueryWithAuth } from './baseQuery'

export interface LoginRequest {
  email: string
  password: string
}

export interface AdminData {
  _id: string
  name: string
  email: string
  role: string
  status: string
}

export interface LoginResponse {
  success: boolean
  statusCode: number
  message: string
  token: string
  data: AdminData
}

// STEP 1 of sign-in: password was correct, an OTP was emailed (no token yet)
export interface LoginOtpResponse {
  success: boolean
  statusCode: number
  message: string
  requiresOtp: boolean
  maskedEmail: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

// STEP 2 of sign-in: the 6-digit code emailed to the admin
export interface VerifySigninOtpRequest {
  email: string
  otp: string
}

export interface ResendSigninOtpRequest {
  email: string
}

export interface OtpMessageResponse {
  success: boolean
  statusCode: number
  message: string
  resendAfterSeconds?: number
}

export interface ForgotPasswordRequest {
  email: string
}

export interface ResetPasswordRequest {
  email: string
  otp: string
  newPassword: string
}

export interface AdminProfileResponse {
  success: boolean
  data: AdminData
}

// STEP 1 payload: at least one of newEmail / newPassword is required by the backend
export interface RequestChangeOtpRequest {
  currentPassword: string
  newEmail?: string
  newPassword?: string
}

export interface RequestChangeOtpResponse {
  success: boolean
  statusCode: number
  message: string
  expiresInSeconds: number
  resendAfterSeconds: number
}

// STEP 2 payload: the 6-digit code emailed to the admin
export interface ChangeCredentialsRequest {
  otp: string
}

// backend returns a fresh token, same shape as login
export type ChangeCredentialsResponse = LoginResponse

export const apiSlice = createApi({
  reducerPath: 'api',

  baseQuery: baseQueryWithAuth,

  tagTypes: ['Admin'],

  endpoints: (builder) => ({
    // POST /admin-auth/signin  (step 1: checks the password and emails an OTP)
    login: builder.mutation<LoginOtpResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/admin-auth/signin',
        method: 'POST',
        body: credentials,
      }),
    }),

    // POST /admin-auth/signin/verify-otp  (step 2: verifies the OTP, returns the token)
    verifySigninOtp: builder.mutation<LoginResponse, VerifySigninOtpRequest>({
      query: (body) => ({
        url: '/admin-auth/signin/verify-otp',
        method: 'POST',
        body,
      }),
    }),

    // POST /admin-auth/signin/resend-otp
    resendSigninOtp: builder.mutation<OtpMessageResponse, ResendSigninOtpRequest>({
      query: (body) => ({
        url: '/admin-auth/signin/resend-otp',
        method: 'POST',
        body,
      }),
    }),

    // POST /admin-auth/forgot-password  (public: emails an OTP)
    forgotPassword: builder.mutation<OtpMessageResponse, ForgotPasswordRequest>({
      query: (body) => ({
        url: '/admin-auth/forgot-password',
        method: 'POST',
        body,
      }),
    }),

    // POST /admin-auth/reset-password  (public: verifies the OTP and sets the new password)
    resetPassword: builder.mutation<OtpMessageResponse, ResetPasswordRequest>({
      query: (body) => ({
        url: '/admin-auth/reset-password',
        method: 'POST',
        body,
      }),
    }),

    // GET /admin-auth/me  (sends Bearer token via prepareHeaders)
    getMe: builder.query<AdminProfileResponse, void>({
      query: () => ({
        url: '/admin-auth/me',
        method: 'GET',
      }),
      providesTags: ['Admin'],
    }),

    // POST /admin-auth/change-credentials/request-otp  (step 1: emails an OTP)
    requestChangeOtp: builder.mutation<RequestChangeOtpResponse, RequestChangeOtpRequest>({
      query: (body) => ({
        url: '/admin-auth/change-credentials/request-otp',
        method: 'POST',
        body,
      }),
    }),

    // PUT /admin-auth/change-credentials  (step 2: verify OTP + apply, sends Bearer token via prepareHeaders)
    changeCredentials: builder.mutation<ChangeCredentialsResponse, ChangeCredentialsRequest>({
      query: (body) => ({
        url: '/admin-auth/change-credentials',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['Admin'],
    }),
  }),
})

export const {
  useLoginMutation,
  useVerifySigninOtpMutation,
  useResendSigninOtpMutation,
  useForgotPasswordMutation,
  useResetPasswordMutation,
  useGetMeQuery,
  useRequestChangeOtpMutation,
  useChangeCredentialsMutation,
} = apiSlice
