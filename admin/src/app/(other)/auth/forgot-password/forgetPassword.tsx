'use client'

import logo from '@/assets/images/logo.png'
import authImg from '@/assets/images/auth.jpg'
import TextFormInput from '@/components/form/TextFormInput'
import { useNotificationContext } from '@/context/useNotificationContext'
import { useForgotPasswordMutation } from '@/store/apiSlice'
import { yupResolver } from '@hookform/resolvers/yup'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button, Col, Row } from 'react-bootstrap'
import { useForm } from 'react-hook-form'
import * as yup from 'yup'

const forgotSchema = yup.object({
  email: yup.string().email('Please enter valid email').required('Email is required'),
})

type ForgotFormFields = yup.InferType<typeof forgotSchema>

const ForgotPassword = () => {
  const [forgotPassword, { isLoading }] = useForgotPasswordMutation()
  const router = useRouter()
  const { showNotification } = useNotificationContext()

  const { control, handleSubmit } = useForm<ForgotFormFields>({
    resolver: yupResolver(forgotSchema),
    defaultValues: { email: '' },
  })

  const onSubmit = handleSubmit(async (values: ForgotFormFields) => {
    const email = values.email.trim().toLowerCase()
    try {
      const result = await forgotPassword({ email }).unwrap()

      showNotification({
        message: result.message || 'If an account exists, an OTP has been sent',
        variant: 'success',
      })

      router.push(`/auth/reset-password?email=${encodeURIComponent(email)}`)
    } catch (error: any) {
      showNotification({
        message: error?.data?.message || 'Unable to send OTP',
        variant: 'danger',
      })
    }
  })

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
            <h3 className="fw-bold text-center">Forgot Password?</h3>
            <p className="text-muted text-center mb-4">Enter your admin email and we will send you a one-time password (OTP)</p>

            {/* FORM */}
            <form className="authentication-form" onSubmit={onSubmit}>
              <TextFormInput control={control} name="email" containerClassName="mb-3" label="Email" id="email-id" placeholder="Enter your email" />

              <div className="mb-3 text-center d-grid">
                <Button variant="primary" type="submit" disabled={isLoading}>
                  {isLoading ? 'Sending OTP...' : 'Send OTP'}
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
            <h2 className="fw-bold text-white">Flexible Operable Wall Solutions in the UAE</h2>
            <p className="mb-0">
              Innovative operable walls and movable partition systems that help you manage space with flexibility, style and performance.
            </p>
          </div>
        </Col>
      </Row>
    </div>
  )
}

export default ForgotPassword
