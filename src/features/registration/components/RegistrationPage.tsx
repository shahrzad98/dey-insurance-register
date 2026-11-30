import { Paper } from '@mantine/core'
import { RegistrationForm } from './RegistrationForm'

export function RegistrationPage() {
  return (
    <main
      className="registration-tokens relative [container-type:inline-size] mx-auto min-h-svh w-full max-w-[430px] pb-[min(4.4vw,19px)] bg-[#f6f6f8]"
      aria-label="ثبت نام نمایندگی بیمه دی"
    >
      <header className="relative h-[20cqi] pt-[5.2cqi] before:absolute before:inset-x-0 before:top-0 before:h-[55cqi] before:rounded-b-[6cqi] before:bg-[var(--brand)]">
        <img
          className="relative mx-auto block h-auto w-[20.5cqi] translate-x-[3.8cqi]"
          src={`${import.meta.env.BASE_URL}day-insurance-logo.png`}
          alt="بیمه دی"
        />
      </header>
      <Paper
        className="relative mx-[6cqi] rounded-[var(--control-radius)] bg-[var(--surface)] p-[var(--registration-card-padding)] shadow-[0_1px_2px_#0004] [--registration-card-padding:4cqi]"
        component="section"
        aria-label="فرم ثبت نام"
      >
        <RegistrationForm />
      </Paper>
    </main>
  )
}
