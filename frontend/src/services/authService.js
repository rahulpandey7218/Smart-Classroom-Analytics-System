import API from './api'

export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  verifyRegisterOtp: (data) => API.post('/auth/verify-register-otp', data),
  login: (data) => API.post('/auth/login', data),
  verifyLoginOtp: (data) => API.post('/auth/verify-login-otp', data),
  forgotPassword: (data) => API.post('/auth/forgot-password', data),
  resetPassword: (data) => API.post('/auth/reset-password', data),
  getProfile: () => API.get('/auth/profile'),
  updateProfile: (data) => API.put('/auth/profile', data),
  uploadProfileImage: (formData) => API.post('/auth/upload-profile-image', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  }),
}

export default API
