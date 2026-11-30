import { isAxiosError } from 'axios'

import { toSelectOptions } from '../../shared/api/queries'
import { getInsuranceBranches, postCheckAgencyCode } from './endpoints'

export async function fetchBranchOptions(
  province: string,
  name: string,
  signal: AbortSignal,
) {
  const { data } = await getInsuranceBranches(
    { province, name, insurance: 'DEY' },
    { signal },
  )
  if (!data.is_success) {
    throw new Error('دریافت شعب بیمه انجام نشد.')
  }
  return toSelectOptions(data.response)
}

export async function checkAgencyCode(agentCode: string) {
  try {
    const { data } = await postCheckAgencyCode({ agent_code: agentCode })
    const exists =
      typeof data === 'object' && data !== null && 'exists' in data
        ? data.exists
        : data

    if (typeof exists === 'boolean') {
      return exists ? 'registered' : 'available'
    }
    if (
      data === '' ||
      data === null ||
      (typeof data === 'object' &&
        'is_success' in data &&
        data.is_success === true)
    ) {
      return 'available'
    }
    throw new Error('Unexpected agency code check response')
  } catch (error) {
    if (
      isAxiosError<{
        error_details?: { fa_details?: unknown }
        fa_details?: unknown
      }>(error)
    ) {
      const data = error.response?.data
      const details = [data?.error_details?.fa_details, data?.fa_details].find(
        (value): value is string =>
          typeof value === 'string' && value.trim().length > 0,
      )
      if (details) {
        throw new Error(details, { cause: error })
      }
      if (error.response?.status === 409) {
        return 'registered'
      }
    }
    throw new Error('استعلام کد نمایندگی انجام نشد.', { cause: error })
  }
}
