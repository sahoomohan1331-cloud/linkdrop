import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

// Attach JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('linkdrop_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
