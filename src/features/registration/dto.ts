export type CheckAgencyCodeResponse = {
  status_code: number
  message: string
  is_success: boolean
  error_details: null
  response: string
}

type InsuranceBranch = {
  id: number
  name: string
  insurance: number
  province: number
  county: number
}

export type InsuranceBranchesResponse = {
  status_code: number
  message: string
  is_success: boolean
  error_details: null
  response: InsuranceBranch[]
}

type SignupFields = {
  address: string
  agent_code: string
  city_code: string
  county: string | number
  first_name: string
  insurance_branch: string | number
  last_name: string
  phone: string
  phone_number: string
  province: string | number
}

export type SignupRequest = SignupFields &
  (
    | { agency_type: 'real'; name?: never }
    | { agency_type: 'legal'; name: string }
  )

export type ApiErrorDetails = {
  error_details?: { code?: string; fa_details?: unknown } | null
  fa_details?: unknown
}

type SignupToken = { access: string }

export type SignupResponse =
  | SignupToken
  | (ApiErrorDetails & {
      is_success: boolean
      response: SignupToken | string | null
    })
