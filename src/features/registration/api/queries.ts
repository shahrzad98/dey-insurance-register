import { isAxiosError } from 'axios'

import { toSelectOptions } from '../../shared/api/queries'
import type { ApiErrorDetails, SignupRequest } from '../dto'
import {
  getInsuranceBranches,
  postCheckAgencyCode,
  postSignup,
} from './endpoints'

function getPersianErrorMessage(data?: ApiErrorDetails) {
  return [data?.error_details?.fa_details, data?.fa_details].find(
    (value): value is string =>
      typeof value === 'string' && value.trim().length > 0,
  )
}

function getSignupErrorMessage(data?: ApiErrorDetails) {
  return (
    getPersianErrorMessage(data) ??
    (data?.error_details?.code === 'otp_code_not_verified'
      ? 'برای تکمیل ثبت‌نام، شماره موبایل باید با کد پیامکی تأیید شود.'
      : 'ثبت‌نام انجام نشد. دوباره تلاش کنید.')
  )
}

export async function submitRegistration(payload: SignupRequest) {
  try {
    const { data } = await postSignup(payload)
    if (data && typeof data === 'object') {
      if ('is_success' in data) {
        if (data.is_success === true) {
          return
        }
        throw new Error(getSignupErrorMessage(data))
      }
      if (typeof data.access === 'string' && data.access.trim()) {
        return
      }
    }
    throw new Error(getSignupErrorMessage())
  } catch (error) {
    if (isAxiosError<ApiErrorDetails>(error)) {
      throw new Error(getSignupErrorMessage(error.response?.data), {
        cause: error,
      })
    }
    throw error
  }
}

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
    if (isAxiosError<ApiErrorDetails>(error)) {
      const details = getPersianErrorMessage(error.response?.data)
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
