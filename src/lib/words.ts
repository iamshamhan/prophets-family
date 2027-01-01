import { personById } from '@/data/people'
import type { Person } from '@/data/schema'

export const fullName = (p: Person) => `${p.name}${p.honorific ? ` ${p.honorific}` : ''}`
export const nameOf = (id: string) => fullName(personById.get(id)!)
