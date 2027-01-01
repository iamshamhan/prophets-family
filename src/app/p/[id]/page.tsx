import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { StoryPanel } from '@/components/story/StoryPanel'
import { people, personById } from '@/data/people'
import { getStory } from '@/data/stories'
import { fullName } from '@/lib/words'

type Props = { params: Promise<{ id: string }> }

export const dynamicParams = false
export const generateStaticParams = () => people.map(p => ({ id: p.id }))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const person = personById.get((await params).id)
  if (!person) return {}
  const title = fullName(person)
  const description = getStory(person.id)?.summary ?? person.short
  return { title, description, openGraph: { title, description } }
}

export default async function PersonPage({ params }: Props) {
  const person = personById.get((await params).id)
  if (!person) notFound()
  return <StoryPanel person={person} />
}
