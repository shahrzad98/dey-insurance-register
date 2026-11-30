import { apiClient } from '../../../infrastructure/http/axios.client'
import type { EndpointOptions } from '../../../infrastructure/http/http.interface'
import type {
  CheckAgencyCodeResponse,
  InsuranceBranchesResponse,
  SignupRequest,
  SignupResponse,
} from '../dto'

const signupPath = '/api/v2/app/DEY/agent/verification/signup/'

export const postCheckAgencyCode = (
  payload: { agent_code: string },
  options?: EndpointOptions,
) =>
  apiClient.post<
    CheckAgencyCodeResponse | { exists: boolean } | boolean | '' | null
  >(`${signupPath}check_agency_code/`, payload, options)

export const getInsuranceBranches = (
  params: { name: string; insurance: string; province: string | number },
  options?: EndpointOptions,
) =>
  apiClient.get<InsuranceBranchesResponse>(
    '/api/v2/app/selection_item/insurance_branch/wop_list/',
    {
      ...options,
      params,
    },
  )

export const postSignup = (payload: SignupRequest, options?: EndpointOptions) =>
  apiClient.post<SignupResponse>(signupPath, payload, options)
