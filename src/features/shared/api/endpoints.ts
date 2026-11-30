import { apiClient } from '../../../infrastructure/http/axios.client'
import type { EndpointOptions } from '../../../infrastructure/http/http.interface'
import type { CountiesResponse, NamedListItem } from '../dto'

export const getProvinces = (options?: EndpointOptions) =>
  apiClient.get<NamedListItem[]>('/base/provinces_wop/', options)

export const getCounties = (
  params: { province: string | number },
  options?: EndpointOptions,
) =>
  apiClient.get<CountiesResponse>('/base/counties_wop/', { ...options, params })
