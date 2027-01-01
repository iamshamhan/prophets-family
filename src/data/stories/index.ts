import type { Story } from '../schema'
import { early } from './early'
import { ibrahim } from './ibrahim'
import { ibrahimFamily } from './ibrahim-family'
import { israel } from './children-of-israel'
import { muhammad } from './muhammad'

export const stories: Story[] = [...early, ibrahim, ...ibrahimFamily, ...israel, muhammad]
const byId = new Map(stories.map(s => [s.id, s]))
export const getStory = (id: string): Story | undefined => byId.get(id)
