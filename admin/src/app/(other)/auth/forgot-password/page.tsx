import { Metadata } from 'next'
import ForgotPassword from './forgetPassword'

export const metadata: Metadata = { title: 'Forgot Password' }

const page = () => {
  return <ForgotPassword />
}

export default page
