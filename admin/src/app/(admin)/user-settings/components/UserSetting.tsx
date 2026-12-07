'use client'

import React, { useEffect, useRef, useState } from 'react'

import { Card, CardBody, CardHeader, CardTitle, Col, Modal, Row } from 'react-bootstrap'

import { toast } from 'react-toastify'

import { useChangeCredentialsMutation, useGetMeQuery, useRequestChangeOtpMutation } from '@/store/apiSlice'
import type { RequestChangeOtpRequest } from '@/store/apiSlice'
import { setCredentials } from '@/store/authSlice'
import { useAppDispatch } from '@/hooks/useAppDispatch'

interface CredentialsFormState {
  currentPassword: string
  newEmail: string
  newPassword: string
  confirmPassword: string
}

const initialFormData: CredentialsFormState = {
  currentPassword: '',
  newEmail: '',
  newPassword: '',
  confirmPassword: '',
}

const UserSetting = () => {
  const dispatch = useAppDispatch()

  const { data: meData, isLoading, isError } = useGetMeQuery()

  const [requestChangeOtp, { isLoading: isRequestingOtp }] = useRequestChangeOtpMutation()

  const [changeCredentials, { isLoading: isVerifying }] = useChangeCredentialsMutation()

  const isSubmitting = isRequestingOtp

  // ---- 2-step verification (email OTP) state ----
  const [showOtpModal, setShowOtpModal] = useState(false)
  const [otp, setOtp] = useState('')
  const [otpInfo, setOtpInfo] = useState('')
  const [resendIn, setResendIn] = useState(0)
  // the validated step-1 payload, kept so "Resend OTP" can reuse it
  const pendingPayload = useRef<RequestChangeOtpRequest | null>(null)

  // resend cooldown timer
  useEffect(() => {
    if (resendIn <= 0) return

    const t = setTimeout(() => setResendIn((s) => s - 1), 1000)

    return () => clearTimeout(t)
  }, [resendIn])

  const admin = meData?.data

  const currentEmail = admin?.email || ''

  const [formData, setFormData] = useState<CredentialsFormState>(initialFormData)

  useEffect(() => {
    if (!currentEmail) {
      return
    }

    setFormData((prev) => ({
      ...prev,

      newEmail: currentEmail,
    }))
  }, [currentEmail])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target

    setFormData((prev) => ({
      ...prev,

      [name]: value,
    }))
  }

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const newEmail = formData.newEmail.trim().toLowerCase()

    const emailChanged = !!newEmail && newEmail !== currentEmail.toLowerCase()

    const passwordChanged = !!formData.newPassword

    // ---------- VALIDATION ----------

    if (!formData.currentPassword) {
      toast.error('Please enter your current password')

      return
    }

    if (!emailChanged && !passwordChanged) {
      toast.error('Change your email or enter a new password')

      return
    }

    if (passwordChanged) {
      if (formData.newPassword.length < 8) {
        toast.error('New password must be at least 8 characters')

        return
      }

      if (formData.newPassword !== formData.confirmPassword) {
        toast.error('New password and confirm password do not match')

        return
      }
    }

    // STEP 1: verify current password + email an OTP (nothing is changed yet)
    const payload: RequestChangeOtpRequest = {
      currentPassword: formData.currentPassword,

      ...(emailChanged && { newEmail }),

      ...(passwordChanged && { newPassword: formData.newPassword }),
    }

    pendingPayload.current = payload

    await sendOtp(payload, true)
  }

  const sendOtp = async (payload: RequestChangeOtpRequest, openModal: boolean) => {
    try {
      const res = await requestChangeOtp(payload).unwrap()

      toast.success(res.message || 'OTP sent to your email')

      setOtpInfo(res.message)
      setResendIn(res.resendAfterSeconds ?? 30)
      setOtp('')

      if (openModal) setShowOtpModal(true)
    } catch (error: any) {
      console.error('Request OTP Error:', error)

      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  const handleResendOtp = async () => {
    if (!pendingPayload.current || resendIn > 0) return

    await sendOtp(pendingPayload.current, false)
  }

  const closeOtpModal = () => {
    if (isVerifying) return

    setShowOtpModal(false)
    setOtp('')
  }

  // STEP 2: verify OTP, backend applies the change and returns a fresh token
  const onVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!/^\d{6}$/.test(otp)) {
      toast.error('Enter the 6-digit OTP')

      return
    }

    try {
      const res = await changeCredentials({ otp }).unwrap()

      toast.success(res.message || 'Credentials updated successfully')

      // The old token is revoked server-side after a credential change; keep the session on the fresh one.
      dispatch(setCredentials({ token: res.token, user: res.data }))

      // clear password fields, keep the (new) email
      setFormData((prev) => ({
        ...prev,

        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      }))

      pendingPayload.current = null
      setShowOtpModal(false)
      setOtp('')
    } catch (error: any) {
      console.error('Change Credentials Error:', error)

      toast.error(error?.data?.message || 'Something went wrong')
    }
  }

  // ===================================================
  // LOADING
  // ===================================================

  if (isLoading) {
    return (
      <div className="py-5 text-center">
        <div className="spinner-border text-primary" />

        <div className="mt-2">Loading profile...</div>
      </div>
    )
  }

  // ===================================================
  // ERROR
  // ===================================================

  if (isError) {
    return <div className="alert alert-danger">Unable to load admin profile.</div>
  }

  // ===================================================
  // UI
  // ===================================================

  return (
    <>
      <Row>
        <Col xl={12}>
          <form onSubmit={onSubmit} autoComplete="off">
            {/* =========================================
              CHANGE CREDENTIALS
          ========================================= */}

            <Card>
              <CardHeader>
                <CardTitle as="h4" className="mb-0">
                  Change Email & Password
                </CardTitle>
              </CardHeader>

              <CardBody>
                <Row>
                  {/* CURRENT PASSWORD */}

                  <Col md={12}>
                    <div className="mb-3">
                      <label className="form-label">Current Password</label>

                      <input
                        type="password"
                        name="currentPassword"
                        value={formData.currentPassword}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Enter current password"
                        autoComplete="current-password"
                        required
                      />

                      <small className="text-muted">Required to confirm any change.</small>
                    </div>
                  </Col>

                  {/* EMAIL */}

                  <Col md={12}>
                    <div className="mb-3">
                      <label className="form-label">Email Address</label>

                      <input
                        type="email"
                        name="newEmail"
                        value={formData.newEmail}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Enter email address"
                        autoComplete="off"
                      />
                    </div>
                  </Col>

                  {/* NEW PASSWORD */}

                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label">New Password</label>

                      <input
                        type="password"
                        name="newPassword"
                        value={formData.newPassword}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Leave blank to keep current password"
                        autoComplete="new-password"
                      />
                    </div>
                  </Col>

                  {/* CONFIRM PASSWORD */}

                  <Col md={6}>
                    <div className="mb-3">
                      <label className="form-label">Confirm New Password</label>

                      <input
                        type="password"
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        className="form-control"
                        placeholder="Re-enter new password"
                        autoComplete="new-password"
                      />
                    </div>
                  </Col>

                  {/* SUBMIT */}

                  <Col md={12}>
                    <button type="submit" className="btn btn-primary px-4" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" />
                          Saving...
                        </>
                      ) : (
                        'Update Credentials'
                      )}
                    </button>
                  </Col>
                </Row>
              </CardBody>
            </Card>
          </form>
        </Col>
      </Row>

      {/* =========================================
        OTP VERIFICATION MODAL (step 2)
    ========================================= */}

      <Modal show={showOtpModal} onHide={closeOtpModal} centered backdrop="static">
        <form onSubmit={onVerifyOtp} autoComplete="off">
          <Modal.Header closeButton={!isVerifying}>
            <Modal.Title as="h5">Verify it&apos;s you</Modal.Title>
          </Modal.Header>

          <Modal.Body>
            <p className="text-muted mb-3">{otpInfo || 'We sent a 6-digit code to your email.'} Enter it below to confirm your changes.</p>

            <label className="form-label">6-digit OTP</label>

            <input
              type="text"
              inputMode="numeric"
              pattern="\d{6}"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              className="form-control text-center fs-4"
              placeholder="______"
              autoComplete="one-time-code"
              autoFocus
              required
            />

            <div className="mt-2 text-end">
              <button type="button" className="btn btn-link p-0" onClick={handleResendOtp} disabled={resendIn > 0 || isRequestingOtp}>
                {resendIn > 0 ? `Resend OTP in ${resendIn}s` : 'Resend OTP'}
              </button>
            </div>
          </Modal.Body>

          <Modal.Footer>
            <button type="button" className="btn btn-light" onClick={closeOtpModal} disabled={isVerifying}>
              Cancel
            </button>

            <button type="submit" className="btn btn-primary px-4" disabled={isVerifying || otp.length !== 6}>
              {isVerifying ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" />
                  Verifying...
                </>
              ) : (
                'Verify & Update'
              )}
            </button>
          </Modal.Footer>
        </form>
      </Modal>
    </>
  )
}

export default UserSetting
