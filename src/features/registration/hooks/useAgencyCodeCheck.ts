import { useDebouncedValue } from '@mantine/hooks'
import { useQuery } from '@tanstack/react-query'

import { isNumericAgencyCode } from '../../shared/utils/general'
import { normalizeDigits } from '../../shared/utils/normalize'
import { checkAgencyCode } from '../api/queries'

export function useAgencyCodeCheck(agencyCode: string) {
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
  const currentCheck =
    canCheck && !agencyCheck.isFetching ? agencyCheck : undefined
  const isChecking = isNumeric && !currentCheck
  const checkResult = currentCheck?.isSuccess ? currentCheck.data : undefined
  const lookupMessage =
    currentCheck?.error?.message ??
    (checkResult === 'registered'
      ? `کد نمایندگی ${agencyCode.trim()} قبلاً ثبت شده است.`
      : undefined)

  return { normalizedCode, isNumeric, isChecking, checkResult, lookupMessage }
}
