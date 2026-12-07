'use client'
import TextFormInput from '@/components/form/TextFormInput'
import Link from 'next/link'
import { Button, FormCheck } from 'react-bootstrap'
import useSignIn from './useSignIn'
import PasswordFormInput from '@/components/form/PasswordFormInput'

const LoginFrom = () => {
  const { loading, login, control, step, maskedEmail, otpControl, verifyOtp, verifying, resendOtp, resending, cooldown, backToCredentials } =
    useSignIn()

  if (step === 'otp') {
    return (
      <form className="authentication-form" onSubmit={verifyOtp}>
        <p className="text-muted text-center mb-3">
          Enter the 6-digit OTP sent to <strong>{maskedEmail}</strong>
        </p>

        <TextFormInput
          control={otpControl}
          name="otp"
          containerClassName="mb-3"
          label="OTP"
          id="signin-otp-id"
          placeholder="Enter 6-digit OTP"
          inputMode="numeric"
          maxLength={6}
          autoComplete="one-time-code"
        />

        <div className="mb-3 text-center d-grid">
          <Button variant="primary" type="submit" disabled={verifying}>
            {verifying ? 'Verifying...' : 'Verify & Sign In'}
          </Button>
        </div>

        <div className="text-center mb-2">
          <Button variant="link" className="p-0" onClick={resendOtp} disabled={resending || cooldown > 0}>
            {cooldown > 0 ? `Resend OTP in ${cooldown}s` : 'Resend OTP'}
          </Button>
        </div>

        <div className="text-center">
          <Button variant="link" className="p-0 text-dark fw-bold" onClick={backToCredentials}>
            Back to Sign In
          </Button>
        </div>
      </form>
    )
  }

  return (
    <form className="authentication-form" onSubmit={login}>
      <TextFormInput control={control} name="email" containerClassName="mb-3" label="Email" id="email-id" placeholder="Enter your email" />

      <PasswordFormInput
        control={control}
        name="password"
        containerClassName="mb-3"
        placeholder="Enter your password"
        id="password-id"
        label={
          <>
            <label className="form-label" htmlFor="example-password">
              Password
            </label>
          </>
        }
      />
      <div className="mb-3 d-flex justify-content-between align-items-center">
        <FormCheck label="Remember me" id="sign-in" />
        <Link href="/auth/forgot-password" className="small text-decoration-none">
          Forgot password?
        </Link>
      </div>
      <div className="mb-1 text-center d-grid">
        <Button variant="primary" type="submit" disabled={loading}>
          Sign In
        </Button>
      </div>
    </form>
  )
}

export default LoginFrom
