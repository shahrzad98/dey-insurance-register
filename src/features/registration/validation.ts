import type { ComboboxItem } from '@mantine/core'

import { isNumericAgencyCode } from '../shared/utils/general'
import { normalizeDigits } from '../shared/utils/normalize'

const iranianLandlineNumber = /^[0-9]{8}$/
const iranianMobileNumber = /^09[0-9]{9}$/

// Geographic area codes from Iran's ITU E.164 numbering plan.
const iranianAreaCode =
  /^0?(?:1[137]|2[134568]|3[1458]|4[145]|5[1468]|6[16]|7[1467]|8[13467])$/

export type RegistrationFields = {
  agencyCode: string
  firstName: string
  lastName: string
  mobileNumber: string
  province: string | null
  city: string | null
  address: string
  branch: ComboboxItem | null
  phoneNumber: string
  areaCode: string
  agencyType: 'individual' | 'company'
  agencyName: string
}

export const registrationValidators = {
  agencyCode: (value: string) => {
    const code = normalizeDigits(value)
    return !code
      ? 'کد نمایندگی را وارد کنید.'
      : isNumericAgencyCode(code)
        ? undefined
        : 'کد نمایندگی را به‌صورت عدد وارد کنید.'
  },
  firstName: (value: string) =>
    value.trim() ? undefined : 'نام را وارد کنید.',
  lastName: (value: string) =>
    value.trim() ? undefined : 'نام خانوادگی را وارد کنید.',
  mobileNumber: (value: string) => {
    const mobileNumber = normalizeDigits(value)
    return !mobileNumber
      ? 'شماره موبایل را وارد کنید.'
      : iranianMobileNumber.test(mobileNumber)
        ? undefined
        : 'شماره موبایل را با ۱۱ رقم و با ۰۹ وارد کنید.'
  },
  province: (value: RegistrationFields['province']) =>
    value ? undefined : 'استان را انتخاب کنید.',
  city: (value: RegistrationFields['city']) =>
    value ? undefined : 'شهر را انتخاب کنید.',
  address: (value: string) => (value.trim() ? undefined : 'آدرس را وارد کنید.'),
  branch: (value: RegistrationFields['branch']) =>
    value?.value ? undefined : 'شعبه بیمه را انتخاب کنید.',
  phoneNumber: (value: string) => {
    const phoneNumber = normalizeDigits(value)
    return !phoneNumber
      ? 'تلفن ثابت را وارد کنید.'
      : iranianLandlineNumber.test(phoneNumber)
        ? undefined
        : 'تلفن ثابت را با ۸ رقم وارد کنید.'
  },
  areaCode: (value: string) => {
    const areaCode = normalizeDigits(value)
    return !areaCode
      ? 'کد را وارد کنید.'
      : iranianAreaCode.test(areaCode)
        ? undefined
        : 'کد نامعتبر است.'
  },
  agencyName: (value: string, { agencyType }: RegistrationFields) =>
    agencyType === 'company' && !value.trim()
      ? 'نام نمایندگی را وارد کنید.'
      : undefined,
}
