import {
  Alert,
  Button,
  CloseButton,
  Loader,
  Radio,
  Select,
  TextInput,
  Textarea,
} from '@mantine/core'
import { useDebouncedValue } from '@mantine/hooks'
import { skipToken, useMutation, useQuery } from '@tanstack/react-query'

import { useRef, useState } from 'react'
import { useController, useForm, useWatch } from 'react-hook-form'
import {
  fetchCountyOptions,
  fetchProvinceOptions,
} from '../../shared/api/queries'
import { normalizeDigits } from '../../shared/utils/normalize'
import { fetchBranchOptions, submitRegistration } from '../api/queries'
import { useAgencyCodeCheck } from '../hooks/useAgencyCodeCheck'
import { type RegistrationFields, registrationValidators } from '../validation'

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

export function RegistrationForm() {
  const {
    control,
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitted },
  } = useForm<RegistrationFields>({
    defaultValues: {
      agencyCode: '',
      firstName: '',
      lastName: '',
      mobileNumber: '',
      province: null,
      city: null,
      address: '',
      branch: null,
      phoneNumber: '',
      areaCode: '',
      agencyType: 'individual',
      agencyName: '',
    },
  })
  const agencyCode = useWatch({ control, name: 'agencyCode' })
  const { normalizedCode, isNumeric, isChecking, checkResult, lookupMessage } =
    useAgencyCodeCheck(agencyCode)
  const submittedFormatError =
    errors.agencyCode?.type === 'format' ? errors.agencyCode.message : undefined
  const agencyCodeError =
    submittedFormatError ??
    (normalizedCode !== '' && !isNumeric
      ? registrationValidators.agencyCode(agencyCode)
      : undefined)

  // RHF focuses errors in registration order.
  const agencyCodeField = register('agencyCode', {
    validate: {
      format: registrationValidators.agencyCode,
      lookup: (value) =>
        normalizeDigits(value) === normalizedCode ? lookupMessage : undefined,
    },
  })
  const firstNameField = register('firstName', {
    validate: registrationValidators.firstName,
  })
  const lastNameField = register('lastName', {
    validate: registrationValidators.lastName,
  })
  const mobileNumberField = register('mobileNumber', {
    validate: registrationValidators.mobileNumber,
  })
  const { field: province } = useController({
    control,
    name: 'province',
    rules: { validate: registrationValidators.province },
  })
  const { field: city } = useController({
    control,
    name: 'city',
    rules: { validate: registrationValidators.city },
  })
  const addressField = register('address', {
    validate: registrationValidators.address,
  })
  const { field: branch } = useController({
    control,
    name: 'branch',
    rules: { validate: registrationValidators.branch },
  })
  const { field: agencyType } = useController({ control, name: 'agencyType' })
  const provinceId = province.value
  const fieldUpdateOptions = { shouldValidate: isSubmitted, shouldDirty: true }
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
    enabled: false,
    retry: false,
  })
  const cities = useQuery({
    queryKey: ['counties', provinceId],
    queryFn:
      provinceId !== null
        ? ({ signal }) => fetchCountyOptions(provinceId, signal)
        : skipToken,
  })
  const [branchSearch, setBranchSearch] = useState('')
  const branchName =
    branchSearch === branch.value?.label ? '' : branchSearch.trim()
  const [debouncedBranchName] = useDebouncedValue(branchName, 300)
  const branchSearchName =
    branchName === '' || branchName === debouncedBranchName ? branchName : null
  const branches = useQuery({
    queryKey: ['insurance-branches', provinceId, branchSearchName],
    queryFn:
      provinceId !== null && branchSearchName !== null
        ? ({ signal }) =>
            fetchBranchOptions(provinceId, branchSearchName, signal)
        : skipToken,
  })
  function onSubmit(values: RegistrationFields) {
    if (signupStarted.current) {
      return
    }

    const code = normalizeDigits(values.agencyCode)
    if (
      checkResult !== 'available' ||
      code !== normalizedCode ||
      values.province === null ||
      values.city === null ||
      values.branch === null
    ) {
      return
    }

    const fields = {
      address: values.address.trim(),
      agent_code: code,
      city_code: normalizeDigits(values.areaCode).padStart(3, '0'),
      county: Number(values.city),
      first_name: values.firstName.trim(),
      insurance_branch: Number(values.branch.value),
      last_name: values.lastName.trim(),
      phone: normalizeDigits(values.phoneNumber),
      phone_number: normalizeDigits(values.mobileNumber),
      province: Number(values.province),
    }

    signupStarted.current = true
    signup.mutate(
      values.agencyType === 'company'
        ? { ...fields, agency_type: 'legal', name: values.agencyName.trim() }
        : { ...fields, agency_type: 'real' },
    )
  }

  return (
    <form
      className="flex flex-col gap-[8.4cqi]"
      noValidate
      onSubmit={(event) => void handleSubmit(onSubmit)(event)}
    >
      <div className="relative">
        {lookupMessage && (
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
            {lookupMessage}
          </Alert>
        )}
        <TextInput
          {...agencyCodeField}
          label="کد نمایندگی"
          aria-required
          inputMode="numeric"
          error={agencyCodeError}
          attributes={{
            input: lookupMessage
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
                  onClick={() => setValue('agencyCode', '', fieldUpdateOptions)}
                />
                {isChecking && (
                  <Loader size="xs" aria-label="در حال استعلام کد نمایندگی" />
                )}
                {checkResult === 'available' && (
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
          {...firstNameField}
          label="نام"
          aria-required
          autoComplete="given-name"
          error={errors.firstName?.message}
          classNames={fieldClasses}
        />
        <TextInput
          {...lastNameField}
          label="نام خانوادگی"
          aria-required
          autoComplete="family-name"
          error={errors.lastName?.message}
          classNames={fieldClasses}
        />
      </div>

      <TextInput
        {...mobileNumberField}
        label="شماره موبایل"
        aria-required
        type="tel"
        dir="ltr"
        autoComplete="tel-national"
        error={errors.mobileNumber?.message}
        classNames={fieldClasses}
        styles={{ input: { textAlign: 'right' } }}
      />

      <Select
        {...province}
        aria-label="استان"
        aria-required
        placeholder="استان"
        data={provinces.data}
        onDropdownOpen={() => {
          if (provinces.data === undefined) {
            void provinces.refetch()
          }
        }}
        onChange={(id) => {
          void province.onChange(id)
          setValue('city', null, fieldUpdateOptions)
          setValue('branch', null, fieldUpdateOptions)
          setBranchSearch('')
        }}
        error={errors.province?.message}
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
        {...city}
        aria-label="شهر"
        aria-required
        placeholder="شهر"
        disabled={provinceId === null}
        data={cities.data}
        error={errors.city?.message}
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
        {...addressField}
        label="آدرس"
        aria-required
        error={errors.address?.message}
        classNames={{
          ...fieldClasses,
          input: 'registration-input min-h-[37.5cqi] resize-none pt-[3cqi]',
        }}
      />

      <Select
        {...branch}
        aria-label="شعبه بیمه"
        aria-required
        placeholder="شعبه بیمه"
        searchable
        disabled={provinceId === null}
        value={branch.value?.value ?? null}
        onChange={(_, option) => branch.onChange(option)}
        searchValue={branchSearch}
        onSearchChange={setBranchSearch}
        data={branches.data}
        error={errors.branch?.message}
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

      <div className="grid grid-cols-[minmax(0,1fr)_20cqi] gap-[4cqi] [&_input]:[direction:ltr] [&_input]:text-right">
        <TextInput
          {...register('phoneNumber', {
            validate: registrationValidators.phoneNumber,
          })}
          aria-label="تلفن ثابت"
          aria-required
          placeholder="تلفن ثابت"
          type="tel"
          error={errors.phoneNumber?.message}
          classNames={fieldClasses}
        />
        <TextInput
          {...register('areaCode', {
            validate: registrationValidators.areaCode,
          })}
          label=" کد"
          aria-label="پیش‌شماره تلفن ثابت"
          aria-required
          type="tel"
          error={errors.areaCode?.message}
          classNames={fieldClasses}
        />
      </div>

      <Radio.Group
        name={agencyType.name}
        label="نوع نمایندگی"
        value={agencyType.value}
        onBlur={agencyType.onBlur}
        onChange={(type) => {
          void agencyType.onChange(type)
          setValue('agencyName', '', fieldUpdateOptions)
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

      <TextInput
        {...register('agencyName', {
          validate: registrationValidators.agencyName,
        })}
        label="نام نمایندگی"
        aria-required
        error={errors.agencyName?.message}
        classNames={fieldClasses}
        wrapperProps={{ hidden: agencyType.value !== 'company' }}
      />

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
