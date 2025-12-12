import axios from 'axios'

const api = axios.create({
  baseURL: process.env.VUE_APP_API_URL || 'http://localhost:3000/api',
  withCredentials: true
})

// Request interceptor
api.interceptors.request.use(
  config => {
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  response => {
    return response
  },
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('user')

      const currentPath = window.location.pathname
      const shouldRedirect = currentPath !== '/login' && currentPath !== '/register'

      if (shouldRedirect) {
        window.location.href = '/login'
      }
    }
    return Promise.reject(error)
  }
)

export default api
