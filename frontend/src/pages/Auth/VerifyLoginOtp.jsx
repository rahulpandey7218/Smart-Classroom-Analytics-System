import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { Mail, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { toast } from 'react-toastify'
import { getDashboardRoute, getRoleConfig } from '../../constants/roles'

const VerifyLoginOtp = () => {
  const location = useLocation()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const { verifyLogin } = useAuth()
  const navigate = useNavigate()
  const email = location.state?.email
  const role = location.state?.role || 'student'
  const roleConfig = getRoleConfig(role)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const success = await verifyLogin(email, otp, role)
      if (success) {
        navigate(getDashboardRoute(role))
      }
    } catch (err) {
      console.error('OTP verification failed:', err)
      toast.error(err.response?.data?.message || err.message || 'Verification failed')
    } finally {
      setLoading(false)
    }
  }

  if (!email) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No email found. Please login again.</p>
          <Link to={roleConfig.loginPath} className="text-blue-600 hover:underline">
            Go to Login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Verify {roleConfig.label} Login
            </h1>
            <p className="text-gray-600">
              We sent an OTP to <span className="font-medium">{email}</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter OTP
              </label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                required
                maxLength={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-2xl tracking-widest"
                placeholder="000000"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? 'Verifying...' : (
                <>
                  Verify
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Didn't receive the OTP?{' '}
            <Link to={roleConfig.loginPath} className="text-blue-600 font-medium hover:underline">
              Resend OTP
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default VerifyLoginOtp
