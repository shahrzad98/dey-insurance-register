import { Button, Radio, Select, TextInput, Textarea } from '@mantine/core'

import { useState } from 'react'

const previewProvinces = [
  { value: 'tehran', label: 'تهران' },
  { value: 'isfahan', label: 'اصفهان' },
  { value: 'fars', label: 'فارس' },
]

const fieldClasses = {
  root: 'relative',
  input: 'registration-input',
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
  const [agencyType, setAgencyType] = useState('individual')

  return (
    <form
      className="flex flex-col gap-[8.4cqi]"
      onSubmit={(event) => event.preventDefault()}
    >
      <TextInput
        name="agencyCode"
        aria-label="کد نمایندگی"
        placeholder="کد نمایندگی"
        inputMode="numeric"
        classNames={fieldClasses}
      />

      <Select
        name="province"
        aria-label="استان"
        placeholder="استان"
        data={previewProvinces}
        classNames={selectClasses}
        rightSection={<span className="registration-caret" />}
      />

      <Select
        name="city"
        aria-label="شهر"
        placeholder="شهر"
        disabled
        classNames={selectClasses}
        rightSection={<span className="registration-caret" />}
      />

      <Textarea
        name="address"
        label="آدرس"
        classNames={{
          ...fieldClasses,
          input: 'registration-input min-h-[37.5cqi] resize-none pt-[3cqi]',
        }}
      />

      <Select
        name="branch"
        aria-label="شعبه بیمه"
        placeholder="شعبه بیمه"
        searchable
        disabled
        classNames={selectClasses}
        rightSection={<span className="registration-search-icon" />}
      />

      <div className="grid grid-cols-[minmax(0,1fr)_20cqi] gap-[4cqi] [&_input]:[direction:ltr] [&_input]:text-right">
        <TextInput
          name="phoneNumber"
          aria-label="تلفن ثابت"
          placeholder="تلفن ثابت"
          type="tel"
          classNames={fieldClasses}
        />
        <TextInput
          name="areaCode"
          label=" کد"
          type="tel"
          classNames={fieldClasses}
        />
      </div>

      <Radio.Group
        name="agencyType"
        label="نوع نمایندگی"
        value={agencyType}
        onChange={setAgencyType}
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
          classNames={fieldClasses}
        />
      )}

      <Button type="button" fullWidth className="registration-submit">
        ثبت نام
      </Button>
    </form>
  )
}
