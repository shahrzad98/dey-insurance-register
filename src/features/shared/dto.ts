export type NamedListItem = { id: number; name: string }

type County = NamedListItem & {
  is_active: boolean
  fanavaran_code: string | null
  name_split: string
  province: NamedListItem & {
    is_active: boolean
    code: string
    name_split: string
    creator_user: number
    country: number
  }
  creator_user: {
    id: number
    first_name: string
    last_name: string
    username: string
  }
}

export type CountiesResponse = County[]
