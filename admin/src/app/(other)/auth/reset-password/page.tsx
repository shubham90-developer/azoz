import { Metadata } from 'next'
import { Suspense } from 'react'
import ResetPassword from './resetPassword'

export const metadata: Metadata = { title: 'Reset Password' }

const page = () => {
  // ResetPassword reads ?email= with useSearchParams, which needs a Suspense boundary
  return (
    <Suspense>
      <ResetPassword />
    </Suspense>
  )
}

export default page
