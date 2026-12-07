'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'
import { yupResolver } from '@hookform/resolvers/yup'

import { useNotificationContext } from '@/context/useNotificationContext'
import { useLoginMutation, useResendSigninOtpMutation, useVerifySigninOtpMutation } from '@/store/apiSlice'
import { setCredentials } from '@/store/authSlice'
import { useAppDispatch } from '@/hooks/useAppDispatch'

const DEFAULT_RESEND_SECONDS = 30

const loginFormSchema = yup.object({
  email: yup.string().email('Please enter valid email').required('Email is required'),

  password: yup.string().required('Password is required'),
})

const otpFormSchema = yup.object({
  otp: yup
    .string()
    .matches(/^\d{6}$/, 'OTP must be a 6-digit code')
    .required('OTP is required'),
})

type LoginFormFields = yup.InferType<typeof loginFormSchema>
type OtpFormFields = yup.InferType<typeof otpFormSchema>

const useSignIn = () => {
  const [loginUser, { isLoading }] = useLoginMutation()
  const [verifySigninOtp, { isLoading: isVerifying }] = useVerifySigninOtpMutation()
  const [resendSigninOtp, { isLoading: isResending }] = useResendSigninOtpMutation()

  const dispatch = useAppDispatch()

  const router = useRouter()

  const { showNotification } = useNotificationContext()

  // 'credentials' = email + password, 'otp' = enter the code emailed after a correct password
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials')
  const [otpEmail, setOtpEmail] = useState('')
  const [maskedEmail, setMaskedEmail] = useState('')
  const [cooldown, setCooldown] = useState(0)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const { control, handleSubmit } = useForm<LoginFormFields>({
    resolver: yupResolver(loginFormSchema),

    defaultValues: {
      email: '',
      password: '',
    },
  })

  const {
    control: otpControl,
    handleSubmit: handleOtpSubmit,
    reset: resetOtpForm,
  } = useForm<OtpFormFields>({
    resolver: yupResolver(otpFormSchema),
    defaultValues: { otp: '' },
  })

  // step 1: email + password -> OTP is emailed
  const login = handleSubmit(async (values: LoginFormFields) => {
    try {
      const result = await loginUser(values).unwrap()

      setOtpEmail(values.email.trim().toLowerCase())
      setMaskedEmail(result.maskedEmail || values.email)
      setCooldown(result.resendAfterSeconds || DEFAULT_RESEND_SECONDS)
      resetOtpForm({ otp: '' })
      setStep('otp')

      showNotification({
        message: result.message || 'An OTP has been sent to your email address',
        variant: 'success',
      })
    } catch (error: any) {
      showNotification({
        message: error?.data?.message || 'Login failed',
        variant: 'danger',
      })
    }
  })

  // step 2: OTP -> token is issued
  const verifyOtp = handleOtpSubmit(async (values: OtpFormFields) => {
    try {
      const result = await verifySigninOtp({ email: otpEmail, otp: values.otp }).unwrap()

      // setCredentials persists token + user (localStorage) and sets the cookie read by middleware.ts
      dispatch(setCredentials({ token: result.token, user: result.data }))

      showNotification({
        message: result.message || 'Login successful',
        variant: 'success',
      })

      // honour ?redirect=/some/page set by middleware (same-origin paths only)
      const redirect = new URLSearchParams(window.location.search).get('redirect')
      router.replace(redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/dashboard')
      router.refresh()
    } catch (error: any) {
      showNotification({
        message: error?.data?.message || 'Unable to verify OTP',
        variant: 'danger',
      })
    }
  })

  const resendOtp = async () => {
    try {
      const result = await resendSigninOtp({ email: otpEmail }).unwrap()
      setCooldown(result.resendAfterSeconds || DEFAULT_RESEND_SECONDS)
      showNotification({
        message: result.message || 'A new OTP has been sent',
        variant: 'success',
      })
    } catch (error: any) {
      showNotification({
        message: error?.data?.message || 'Unable to resend OTP',
        variant: 'danger',
      })
    }
  }

  const backToCredentials = () => {
    resetOtpForm({ otp: '' })
    setStep('credentials')
  }

  return {
    loading: isLoading,
    login,
    control,

    // 2-step sign-in
    step,
    maskedEmail,
    otpControl,
    verifyOtp,
    verifying: isVerifying,
    resendOtp,
    resending: isResending,
    cooldown,
    backToCredentials,
  }
}

export default useSignIn
