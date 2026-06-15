import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { User, Mail, Lock, ArrowRight } from 'lucide-react'
import { motion } from 'framer-motion'
import { getRoleConfig, PRE_APPROVED_ROLES } from '../../constants/roles'

const Register = ({ role = 'student' }) => {
  const roleConfig = getRoleConfig(role)
  const isPreApprovedRole = PRE_APPROVED_ROLES.includes(role)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    
    const result = await register({ ...formData, role })
    if (result) {
      navigate('/verify-register', { state: { email: formData.email.trim().toLowerCase(), role } })
    }
    setLoading(false)
  }

  const handleChange = (e) => {
    const value = e.target.name === 'email' ? e.target.value.trimStart() : e.target.value

    setFormData({
      ...formData,
      [e.target.name]: value,
    })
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
            <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">
              {roleConfig.label} {isPreApprovedRole ? 'Activation' : 'Signup'}
            </p>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {isPreApprovedRole ? 'Activate Account' : 'Create Account'}
            </h1>
            <p className="text-gray-600">
              {isPreApprovedRole
                ? `Use the ${roleConfig.label.toLowerCase()} email already added by the institution`
                : `Create your ${roleConfig.label.toLowerCase()} account`}
            </p>
          </div>

          <div className="mb-6 rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {roleConfig.note}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Full Name
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your full name"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Enter your password"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {loading ? (isPreApprovedRole ? 'Activating Account...' : 'Creating Account...') : (
                <>
                  {isPreApprovedRole ? 'Activate Account' : 'Create Account'}
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-gray-600">
            Already have an account?{' '}
            <Link to={roleConfig.loginPath} className="text-blue-600 font-medium hover:underline">
              Sign In
            </Link>
          </p>
          <p className="mt-3 text-center">
            <Link to="/" className="text-sm text-gray-500 hover:text-gray-900">
              Back to landing page
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}

export default Register
