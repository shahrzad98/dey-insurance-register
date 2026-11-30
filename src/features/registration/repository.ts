import { apiClient } from '../../infrastructure/http/axios.client'
import type { SignupRequest, SignupResponse } from './dto'

const signupPath = '/api/v2/app/DEY/agent/verification/signup/'

export const registrationApi = {
  async checkAgencyCode(agentCode: string) {
    const { data } = await apiClient.post<unknown>(
      `${signupPath}check_agency_code/`,
      { agent_code: agentCode },
    )
    return data
  },

  async getProvinces() {
    const { data } = await apiClient.get<unknown>('/base/provinces_wop/')
    return data
  },

  async getCounties(province: string | number) {
    const { data } = await apiClient.get<unknown>('/base/counties_wop/', {
      params: { province },
    })
    return data
  },

  async searchInsuranceBranches(name: string, province: string | number) {
    const { data } = await apiClient.get<unknown>(
      '/api/v2/app/selection_item/insurance_branch/wop_list/',
      { params: { name, insurance: 'DEY', province } },
    )
    return data
  },

  async signup(payload: SignupRequest) {
    const { data } = await apiClient.post<SignupResponse>(signupPath, payload)
    return data
  },
}
