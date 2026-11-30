import { isNumericAgencyCode } from '../shared/utils/general'
import { normalizeDigits } from '../shared/utils/normalize'

const iranianLandlineNumber = /^[0-9]{8}$/
const iranianMobileNumber = /^09[0-9]{9}$/

// Geographic area codes from Iran's ITU E.164 numbering plan.
const iranianAreaCode =
  /^0?(?:1[137]|2[134568]|3[1458]|4[145]|5[1468]|6[16]|7[1467]|8[13467])$/

type RegistrationFields = {
  agencyCode: string
  firstName: string
  lastName: string
  mobileNumber: string
  provinceId: string | null
  cityId: string | null
  address: string
  branchId: string | null
  phoneNumber: string
  areaCode: string
  agencyType: string
  agencyName: string
}

export function validateRegistrationFields(fields: RegistrationFields) {
  const mobileNumber = normalizeDigits(fields.mobileNumber)
  const phoneNumber = normalizeDigits(fields.phoneNumber)
  const areaCode = normalizeDigits(fields.areaCode)

  return {
    agencyCode: !fields.agencyCode
      ? 'کد نمایندگی را وارد کنید.'
      : isNumericAgencyCode(fields.agencyCode)
        ? undefined
        : 'کد نمایندگی را به‌صورت عدد وارد کنید.',
    firstName: fields.firstName.trim() ? undefined : 'نام را وارد کنید.',
    lastName: fields.lastName.trim() ? undefined : 'نام خانوادگی را وارد کنید.',
    mobileNumber: !mobileNumber
      ? 'شماره موبایل را وارد کنید.'
      : iranianMobileNumber.test(mobileNumber)
        ? undefined
        : 'شماره موبایل را با ۱۱ رقم و با ۰۹ وارد کنید.',
    province: fields.provinceId ? undefined : 'استان را انتخاب کنید.',
    city: fields.cityId ? undefined : 'شهر را انتخاب کنید.',
    address: fields.address.trim() ? undefined : 'آدرس را وارد کنید.',
    branch: fields.branchId ? undefined : 'شعبه بیمه را انتخاب کنید.',
    phoneNumber: !phoneNumber
      ? 'تلفن ثابت را وارد کنید.'
      : iranianLandlineNumber.test(phoneNumber)
        ? undefined
        : 'تلفن ثابت را با ۸ رقم وارد کنید.',
    areaCode: !areaCode
      ? 'کد را وارد کنید.'
      : iranianAreaCode.test(areaCode)
        ? undefined
        : 'کد نامعتبر است.',
    agencyName:
      fields.agencyType === 'company' && !fields.agencyName.trim()
        ? 'نام نمایندگی را وارد کنید.'
        : undefined,
  }
}
