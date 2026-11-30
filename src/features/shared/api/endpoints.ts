import { apiClient } from '../../../infrastructure/http/axios.client'
import type { EndpointOptions } from '../../../infrastructure/http/http.interface'

export const getProvinces = (options?: EndpointOptions) =>
  apiClient.get<unknown>('/base/provinces_wop/', options)

export const getCounties = (
  params: { province: string | number },
  options?: EndpointOptions,
) => apiClient.get<unknown>('/base/counties_wop/', { ...options, params })
