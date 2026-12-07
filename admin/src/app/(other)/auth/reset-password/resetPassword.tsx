'use client'

import logo from '@/assets/images/logo.png'
import authImg from '@/assets/images/auth.jpg'
import PasswordFormInput from '@/components/form/PasswordFormInput'
import TextFormInput from '@/components/form/TextFormInput'
import { useNotificationContext } from '@/context/useNotificationContext'
import { useForgotPasswordMutation, useResetPasswordMutation } from '@/store/apiSlice'
import { yupResolver } from '@hookform/resolvers/yup'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Button, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'

const RESEND_SECONDS = 30

const resetSchema = yup.object({
  otp: yup
    .string()
    .matches(/^\d{6}$/, 'OTP must be a 6-digit code')
    .required('OTP is required'),
  newPassword: yup.string().min(8, 'Password must be at least 8 characters').required('New password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('newPassword')], 'Passwords do not match')
    .required('Please confirm your password'),
})

type ResetFormFields = yup.InferType<typeof resetSchema>

const ResetPassword = () => {
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''

  const router = useRouter()
  const { showNotification } = useNotificationContext()
  const [resetPassword, { isLoading }] = useResetPasswordMutation()
  const [forgotPassword, { isLoading: isResending }] = useForgotPasswordMutation()

  // OTP was just sent from the previous page, so start with the cooldown running
  const [cooldown, setCooldown] = useState(RESEND_SECONDS)

  useEffect(() => {
    if (cooldown <= 0) return
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [cooldown])

  const { control, handleSubmit } = useForm<ResetFormFields>({
    resolver: yupResolver(resetSchema),
    defaultValues: { otp: '', newPassword: '', confirmPassword: '' },
  })

  const onSubmit = handleSubmit(async (values: ResetFormFields) => {
    try {
      const result = await resetPassword({
        email,
        otp: values.otp,
        newPassword: values.newPassword,
      }).unwrap()

      showNotification({
        message: result.message || 'Password reset successfully',
        variant: 'success',
      })

      router.replace('/auth/sign-in')
    } catch (error: any) {
      showNotification({
        message: error?.data?.message || 'Unable to reset password',
        variant: 'danger',
      })
    }
  })

  const resendOtp = async () => {
    try {
      const result = await forgotPassword({ email }).unwrap()
      setCooldown(result.resendAfterSeconds || RESEND_SECONDS)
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

  return (
    <div className="vh-100 overflow-hidden">
      <Row className="h-100 g-0">
        {/* LEFT SIDE (FORM) */}
        <Col lg={5} className="d-flex align-items-center justify-content-center bg-white p-4">
          <div style={{ maxWidth: '400px', width: '100%' }}>
            {/* LOGO */}
            <div className="mb-4 text-center">
              <Image src={logo} height={80} alt="logo" />
            </div>

            {/* TITLE */}
            <h3 className="fw-bold text-center">Reset Password</h3>
            <p className="text-muted text-center mb-4">
              {email ? (
                <>
                  Enter the 6-digit OTP sent to <strong>{email}</strong> and choose a new password
                </>
              ) : (
                'Enter the OTP and choose a new password'
              )}
            </p>

            {!email && (
              <div className="alert alert-warning text-center">
                No email found. <Link href="/auth/forgot-password">Request an OTP again</Link>
              </div>
            )}

            {/* FORM */}
            <form className="authentication-form" onSubmit={onSubmit}>
              <TextFormInput
                control={control}
                name="otp"
                containerClassName="mb-3"
                label="OTP"
                id="otp-id"
                placeholder="Enter 6-digit OTP"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
              />

              <PasswordFormInput
                control={control}
                name="newPassword"
                containerClassName="mb-3"
                label="New Password"
                id="new-password-id"
                placeholder="Enter new password"
              />

              <PasswordFormInput
                control={control}
                name="confirmPassword"
                containerClassName="mb-3"
                label="Confirm Password"
                id="confirm-password-id"
                placeholder="Confirm new password"
              />

              <div className="mb-3 text-center d-grid">
                <Button variant="primary" type="submit" disabled={isLoading || !email}>
                  {isLoading ? 'Resetting...' : 'Reset Password'}
                </Button>
              </div>

              <div className="text-center mb-2">
                <Button variant="link" className="p-0" onClick={resendOtp} disabled={isResending || cooldown > 0 || !email}>
                  {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
                </Button>
              </div>

              <div className="text-center">
                <Link href="/auth/sign-in" className="text-dark fw-bold">
                  Back to Sign In
                </Link>
              </div>
            </form>
          </div>
        </Col>

        {/* RIGHT SIDE (IMAGE) */}
        <Col lg={7} className="d-none d-lg-block position-relative">
          <Image src={authImg} alt="auth" fill className="object-fit-cover" />

          {/* OVERLAY */}
          <div
            className="position-absolute top-0 start-0 w-100 h-100"
            style={{
              background: 'linear-gradient(rgba(0,0,0,0.5), rgba(0,0,0,0.6))',
            }}
          />

          {/* TEXT */}
          <div className="position-absolute bottom-0 p-5 text-white">
            <h2 className="fw-bold text-white">Trusted Audit, Tax & Accounting Experts in the UAE</h2>
            <p className="mb-0">
              Accurate audits, VAT and corporate tax compliance, and business advisory to keep your company financially confident.
            </p>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default ResetPassword
