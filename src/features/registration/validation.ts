import { normalizeDigits } from '../shared/utils/normalize'

const iranianLandlineNumber = /^[0-9]{8}$/

// Geographic area codes from Iran's ITU E.164 numbering plan.
const iranianAreaCode =
  /^0?(?:1[137]|2[134568]|3[1458]|4[145]|5[1468]|6[16]|7[1467]|8[13467])$/

type RegistrationFields = {
  agencyCode: string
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
  const phoneNumber = normalizeDigits(fields.phoneNumber)
  const areaCode = normalizeDigits(fields.areaCode)

  return {
    agencyCode: fields.agencyCode ? undefined : 'کد نمایندگی را وارد کنید.',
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
