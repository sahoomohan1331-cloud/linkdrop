import axios from 'axios'

const BACKEND_URL = import.meta.env.DEV ? '' : 'https://linkdrop-1owu.onrender.com'
const api = axios.create({ baseURL: `${BACKEND_URL}/api` })

// Attach JWT to every request automatically
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('linkdrop_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export default api
