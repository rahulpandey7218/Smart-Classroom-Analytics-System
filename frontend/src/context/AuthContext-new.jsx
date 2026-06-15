import { createContext, useContext, useState, useEffect } from 'react'
import { getToken, getUser, setToken, setUser, clearAuth } from '../utils/tokenStorage'
import { authAPI } from '../services/authService'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null)
  const [token, setTokenState] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const initializeAuth = () => {
      const savedToken = getToken()
      const savedUser = getUser()
      
      if (savedToken && savedUser) {
        setTokenState(savedToken)
        setUserState(savedUser)
      }
      
      setLoading(false)
    }
    
    initializeAuth()
  }, [])

  const login = async (email, password, role = 'student') => {
    try {
      const response = await authAPI.login({ email, password, role })
      if (response.data.success) {
        // If login is successful and we get token directly (no OTP required)
        if (response.data.token && response.data.user) {
          setToken(response.data.token)
          setUser(response.data.user)
          setTokenState(response.data.token)
          setUserState(response.data.user)
        }
        toast.success(response.data.message)
        return response.data
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed')
      return false
    }
  }

  const verifyLogin = async (email, otp, role = 'student') => {
    try {
      const response = await authAPI.verifyLoginOtp({ email, otp, role })
      if (response.data.success) {
        setToken(response.data.token)
        setUser(response.data.user)
        setTokenState(response.data.token)
        setUserState(response.data.user)
        toast.success('Login successful!')
        return true
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed')
      return false
    }
  }

  const register = async (data) => {
    try {
      const response = await authAPI.register(data)
      if (response.data.success) {
        toast.success(response.data.message)
        return response.data
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed')
      return false
    }
  }

  const verifyRegister = async (email, otp, role = 'student') => {
    try {
      const response = await authAPI.verifyRegisterOtp({ email, otp, role })
      if (response.data.success) {
        setToken(response.data.token)
        setUser(response.data.user)
        setTokenState(response.data.token)
        setUserState(response.data.user)
        toast.success('Registration successful!')
        return true
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Verification failed')
      return false
    }
  }

  const forgotPassword = async (email) => {
    try {
      const response = await authAPI.forgotPassword({ email })
      if (response.data.success) {
        toast.success(response.data.message)
        return true
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP')
      return false
    }
  }

  const resetPassword = async (data) => {
    try {
      const response = await authAPI.resetPassword(data)
      if (response.data.success) {
        toast.success(response.data.message)
        return true
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reset password')
      return false
    }
  }

  const logout = () => {
    clearAuth()
    setTokenState(null)
    setUserState(null)
    toast.success('Logged out successfully')
  }

  const updateProfile = async (data) => {
    try {
      const response = await authAPI.updateProfile(data)
      if (response.data.success) {
        setUser(response.data.user)
        setUserState(response.data.user)
        toast.success('Profile updated!')
        return true
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
      return false
    }
  }

  const fetchProfile = async () => {
    try {
      const response = await authAPI.getProfile()
      if (response.data.success) {
        setUser(response.data.user)
        setUserState(response.data.user)
      }
    } catch (error) {
      console.error('Failed to fetch profile', error)
    }
  }

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    login,
    verifyLogin,
    register,
    verifyRegister,
    forgotPassword,
    resetPassword,
    logout,
    updateProfile,
    fetchProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
