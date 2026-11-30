import axios from 'axios'

import type { HttpClient } from './http.interface'

export const apiClient: HttpClient = axios.create({
  baseURL: import.meta.env.DEV
    ? '/api-proxy'
    : import.meta.env.VITE_API_BASE_URL || 'https://stage-api.sanaap.co',
})
