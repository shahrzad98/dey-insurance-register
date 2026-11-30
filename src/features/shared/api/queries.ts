import type { NamedListItem } from '../dto'
import { getCounties, getProvinces } from './endpoints'

export function toSelectOptions(items: NamedListItem[]) {
  return items.map(({ id, name }) => ({ value: String(id), label: name }))
}

export async function fetchProvinceOptions(signal: AbortSignal) {
  const { data } = await getProvinces({ signal })
  return toSelectOptions(data)
}

export async function fetchCountyOptions(
  province: string,
  signal: AbortSignal,
) {
  const { data } = await getCounties({ province }, { signal })
  return toSelectOptions(data)
}
