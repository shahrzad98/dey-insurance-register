import {
  Alert,
  Button,
  CloseButton,
  type ComboboxItem,
  Loader,
  Radio,
  Select,
  TextInput,
  Textarea,
} from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { skipToken, useMutation, useQuery } from '@tanstack/react-query'

import { useRef, useState, type SubmitEvent } from 'react'
import {
  fetchCountyOptions,
  fetchProvinceOptions,
} from '../../shared/api/queries'
import { isNumericAgencyCode } from '../../shared/utils/general'
import { normalizeDigits } from '../../shared/utils/normalize'
import {
  checkAgencyCode,
  fetchBranchOptions,
  submitRegistration,
} from '../api/queries'
import { validateRegistrationFields } from '../validation'

const fieldClasses = {
  root: 'relative min-w-0',
  input: 'registration-input',
  error:
    'mt-1 text-[length:clamp(11px,3cqi,13px)] text-[color:var(--mantine-color-red-9)]',
  label:
    'absolute z-[1] start-[2.6cqi] top-0 -translate-y-1/2 bg-[var(--surface)] px-[1.3cqi] text-[length:max(7px,2.8cqi)] font-normal text-[var(--muted)]',
}

const selectClasses = { ...fieldClasses, section: 'w-[max(15px,6cqi)]' }
const radioClasses = {
  root: 'group registration-radio-option',
  radio: 'registration-radio',
  icon: 'hidden',
  label:
    'cursor-pointer ps-[2.3cqi] text-[length:var(--field-font-size)] group-data-[checked]:font-semibold',
}

function InsuranceBranchSelect({
  provinceId,
  branch,
  onChange,
  error,
}: {
  provinceId: string | null
  branch: ComboboxItem | null
  onChange: (branch: ComboboxItem | null) => void
  error?: string
}) {
  const [search, setSearch] = useState('')
  const name = search === branch?.label ? '' : search.trim()
  const [debouncedName] = useDebouncedValue(name, 300)
  const searchName = name === debouncedName ? name : null
  const branches = useQuery({
    queryKey: ['insurance-branches', provinceId, searchName],
    queryFn:
      provinceId !== null && searchName !== null
        ? ({ signal }) => fetchBranchOptions(provinceId, searchName, signal)
        : skipToken,
  })

  return (
    <Select
      name="branch"
      aria-label="شعبه بیمه"
      aria-required
      placeholder="شعبه بیمه"
      searchable
      disabled={provinceId === null}
      value={branch?.value ?? null}
      onChange={(_, option) => onChange(option)}
      searchValue={search}
      onSearchChange={setSearch}
      data={branches.data}
      error={error}
      filter={({ options }) => options}
      nothingFoundMessage={
        <span role="status">
          {branches.isError
            ? 'دریافت شعب بیمه انجام نشد.'
            : branches.isPending
              ? 'در حال دریافت شعب بیمه…'
              : 'شعبه‌ای یافت نشد.'}
        </span>
      }
      classNames={selectClasses}
      rightSection={<span className="registration-search-icon" />}
    />
  )
}

export function RegistrationForm() {
  const [agencyType, setAgencyType] = useState('individual')
  const [agencyCode, setAgencyCode] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [mobileNumber, setMobileNumber] = useState('')
  const [provinceId, setProvinceId] = useState<string | null>(null)
  const [cityId, setCityId] = useState<string | null>(null)
  const [branch, setBranch] = useState<ComboboxItem | null>(null)
  const [address, setAddress] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [areaCode, setAreaCode] = useState('')
  const [agencyName, setAgencyName] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const signupStarted = useRef(false)
  const signup = useMutation({
    mutationFn: submitRegistration,
    retry: false,
    onError: () => {
      signupStarted.current = false
    },
  })
  const provinces = useQuery({
    queryKey: ['provinces'],
    queryFn: ({ signal }) => fetchProvinceOptions(signal),
  })
  const cities = useQuery({
    queryKey: ['counties', provinceId],
    queryFn:
      provinceId !== null
        ? ({ signal }) => fetchCountyOptions(provinceId, signal)
        : skipToken,
  })
  const normalizedCode = normalizeDigits(agencyCode)
  const [debouncedCode] = useDebouncedValue(normalizedCode, 400)
  const isNumeric = isNumericAgencyCode(normalizedCode)
  const canCheck = isNumeric && normalizedCode === debouncedCode
  const agencyCheck = useQuery({
    queryKey: ['agency-code', debouncedCode],
    queryFn: () => checkAgencyCode(debouncedCode),
    enabled: canCheck,
    retry: false,
  })
  const isChecking = isNumeric && (!canCheck || agencyCheck.isFetching)
  const result =
    canCheck && agencyCheck.isSuccess && !isChecking
      ? agencyCheck.data
      : undefined
  const checkFailed = canCheck && !isChecking && agencyCheck.isError
  const message = checkFailed
    ? agencyCheck.error.message
    : result === 'registered'
      ? `کد نمایندگی ${agencyCode.trim()} قبلاً ثبت شده است.`
      : undefined
  const fieldErrors = validateRegistrationFields({
    agencyCode: normalizedCode,
    firstName,
    lastName,
    mobileNumber,
    provinceId,
    cityId,
    address,
    branchId: branch?.value ?? null,
    phoneNumber,
    areaCode,
    agencyType,
    agencyName,
  })
  const errors = hasSubmitted ? fieldErrors : undefined

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (signupStarted.current) {
      return
    }

    setHasSubmitted(true)
    if (
      Object.values(fieldErrors).some(Boolean) ||
      result !== 'available' ||
      provinceId === null ||
      cityId === null ||
      branch === null
    ) {
      const form = event.currentTarget
      requestAnimationFrame(() => {
        form
          .querySelector<HTMLElement>('[aria-invalid="true"]:not(:disabled)')
          ?.focus()
      })
      return
    }

    const fields = {
      address: address.trim(),
      agent_code: normalizedCode,
      city_code: normalizeDigits(areaCode).padStart(3, '0'),
      county: Number(cityId),
      first_name: firstName.trim(),
      insurance_branch: Number(branch.value),
      last_name: lastName.trim(),
      phone: normalizeDigits(phoneNumber),
      phone_number: normalizeDigits(mobileNumber),
      province: Number(provinceId),
    }

    signupStarted.current = true
    signup.mutate(
      agencyType === 'company'
        ? { ...fields, agency_type: 'legal', name: agencyName.trim() }
        : { ...fields, agency_type: 'real' },
    )
  }

  return (
    <form
      className="flex flex-col gap-[8.4cqi]"
      noValidate
      onSubmit={handleSubmit}
    >
      <div className="relative">
        {message && (
          <Alert
            id="agency-code-feedback"
            className="absolute -inset-x-[var(--registration-card-padding)] bottom-full z-10 mb-[8.4cqi] max-h-[15.6cqi] overflow-y-auto p-[min(16px,4cqi)] [overflow-wrap:anywhere]"
            classNames={{
              wrapper: 'items-center',
              icon: 'mt-0 me-[min(10px,2.4cqi)] flex size-[max(20px,6.4cqi)] shrink-0 items-center justify-center rounded-[26%] bg-[#ffa149] text-white',
              message: 'text-[clamp(12px,3.3cqi,14px)]',
            }}
            color="orange"
            icon={
              <svg aria-hidden="true" viewBox="0 0 20 20" className="size-1/2">
                <path
                  fill="currentColor"
                  fillRule="evenodd"
                  d="M8.3 2.8a2 2 0 0 1 3.4 0l7.4 12.6a1.8 1.8 0 0 1-1.6 2.6h-15A1.8 1.8 0 0 1 .9 15.4L8.3 2.8ZM10 6a.8.8 0 0 0-.8.8v4.4a.8.8 0 0 0 1.6 0V6.8A.8.8 0 0 0 10 6Zm0 9.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                />
              </svg>
            }
          >
            {message}
          </Alert>
        )}
        <TextInput
          name="agencyCode"
          label="کد نمایندگی"
          aria-required
          inputMode="numeric"
          value={agencyCode}
          onChange={(event) => setAgencyCode(event.currentTarget.value)}
          error={
            hasSubmitted || (normalizedCode !== '' && !isNumeric)
              ? fieldErrors.agencyCode
              : undefined
          }
          attributes={{
            input: message
              ? {
                  'aria-invalid': true,
                  'aria-describedby': 'agency-code-feedback',
                }
              : undefined,
          }}
          classNames={fieldClasses}
          styles={{ input: { textAlign: 'left' } }}
          leftSectionWidth={64}
          leftSection={
            agencyCode && (
              <div className="flex flex-row-reverse items-center gap-1">
                <CloseButton
                  type="button"
                  size="sm"
                  aria-label="پاک کردن کد نمایندگی"
                  onClick={() => setAgencyCode('')}
                />
                {isChecking && (
                  <Loader size="xs" aria-label="در حال استعلام کد نمایندگی" />
                )}
                {result === 'available' && (
                  <span
                    role="status"
                    aria-label="کد نمایندگی قابل ثبت است"
                    className="grid size-4 place-items-center rounded-full border border-current text-xs leading-none text-[#008765]"
                  >
                    <span aria-hidden="true">✓</span>
                  </span>
                )}
              </div>
            )
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-[4cqi]">
        <TextInput
          name="firstName"
          label="نام"
          aria-required
          autoComplete="given-name"
          value={firstName}
          onChange={(event) => setFirstName(event.currentTarget.value)}
          error={errors?.firstName}
          classNames={fieldClasses}
        />
        <TextInput
          name="lastName"
          label="نام خانوادگی"
          aria-required
          autoComplete="family-name"
          value={lastName}
          onChange={(event) => setLastName(event.currentTarget.value)}
          error={errors?.lastName}
          classNames={fieldClasses}
        />
      </div>

      <TextInput
        name="mobileNumber"
        label="شماره موبایل"
        aria-required
        type="tel"
        dir="ltr"
        autoComplete="tel-national"
        value={mobileNumber}
        onChange={(event) => setMobileNumber(event.currentTarget.value)}
        error={errors?.mobileNumber}
        classNames={fieldClasses}
        styles={{ input: { textAlign: 'right' } }}
      />

      <Select
        name="province"
        aria-label="استان"
        aria-required
        placeholder="استان"
        data={provinces.data}
        value={provinceId}
        onChange={(id) => {
          setProvinceId(id)
          setCityId(null)
          setBranch(null)
        }}
        error={errors?.province}
        nothingFoundMessage={
          <span role="status">
            {provinces.isError
              ? 'دریافت استان‌ها انجام نشد.'
              : provinces.isPending
                ? 'در حال دریافت استان‌ها…'
                : 'استانی یافت نشد.'}
          </span>
        }
        classNames={selectClasses}
        rightSection={<span className="registration-caret" />}
      />

      <Select
        name="city"
        aria-label="شهر"
        aria-required
        placeholder="شهر"
        disabled={provinceId === null}
        data={cities.data}
        value={cityId}
        onChange={setCityId}
        error={errors?.city}
        nothingFoundMessage={
          <span role="status">
            {cities.isError
              ? 'دریافت شهرها انجام نشد.'
              : cities.isPending
                ? 'در حال دریافت شهرها…'
                : 'شهری یافت نشد.'}
          </span>
        }
        classNames={selectClasses}
        rightSection={<span className="registration-caret" />}
      />

      <Textarea
        name="address"
        label="آدرس"
        aria-required
        value={address}
        onChange={(event) => setAddress(event.currentTarget.value)}
        error={errors?.address}
        classNames={{
          ...fieldClasses,
          input: 'registration-input min-h-[37.5cqi] resize-none pt-[3cqi]',
        }}
      />

      <InsuranceBranchSelect
        key={provinceId}
        provinceId={provinceId}
        branch={branch}
        onChange={setBranch}
        error={errors?.branch}
      />

      <div className="grid grid-cols-[minmax(0,1fr)_20cqi] gap-[4cqi] [&_input]:[direction:ltr] [&_input]:text-right">
        <TextInput
          name="phoneNumber"
          aria-label="تلفن ثابت"
          aria-required
          placeholder="تلفن ثابت"
          type="tel"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.currentTarget.value)}
          error={errors?.phoneNumber}
          classNames={fieldClasses}
        />
        <TextInput
          name="areaCode"
          label=" کد"
          aria-label="پیش‌شماره تلفن ثابت"
          aria-required
          type="tel"
          value={areaCode}
          onChange={(event) => setAreaCode(event.currentTarget.value)}
          error={errors?.areaCode}
          classNames={fieldClasses}
        />
      </div>

      <Radio.Group
        name="agencyType"
        label="نوع نمایندگی"
        value={agencyType}
        onChange={(type) => {
          setAgencyType(type)
          if (type !== 'company') {
            setAgencyName('')
          }
        }}
        classNames={{
          root: 'flex min-h-[8.5cqi] items-center gap-[3.4cqi] [&>[role=radiogroup]]:min-w-0 [&>[role=radiogroup]]:flex-1',
          label:
            'flex-none text-[length:var(--field-font-size)] font-normal text-[var(--muted)]',
        }}
      >
        <div className="flex items-center justify-between gap-[4cqi] pe-[3.5cqi]">
          <Radio
            value="individual"
            label="حقیقی"
            color="pink.8"
            classNames={radioClasses}
          />
          <Radio
            value="company"
            label="حقوقی"
            color="pink.8"
            classNames={radioClasses}
          />
        </div>
      </Radio.Group>

      {agencyType === 'company' && (
        <TextInput
          name="agencyName"
          label="نام نمایندگی"
          aria-required
          value={agencyName}
          onChange={(event) => setAgencyName(event.currentTarget.value)}
          error={errors?.agencyName}
          classNames={fieldClasses}
        />
      )}

      <Button
        type="submit"
        fullWidth
        loading={signup.isPending}
        disabled={isChecking || signup.isSuccess}
        className="registration-submit"
      >
        ثبت نام
      </Button>

      {signup.isError && (
        <Alert color="red" className="-mt-[4.8cqi] [overflow-wrap:anywhere]">
          {signup.error.message}
        </Alert>
      )}
      {signup.isSuccess && (
        <Alert role="status" color="green" className="-mt-[4.8cqi]">
          ثبت‌نام انجام شد.
        </Alert>
      )}
    </form>
  )
}
