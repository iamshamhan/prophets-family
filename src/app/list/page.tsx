import type { Metadata } from 'next'
import Link from 'next/link'
import { FamilyList } from '@/components/ui/FamilyList'

export const metadata: Metadata = { title: 'List view', description: 'Everyone in the family of the prophets, with how each person is related.' }

export default function ListPage() {
  return (
    <div className="page">
      <header className="list-head">
        <h1>Family of the Prophets</h1>
        <p>Everyone in the sky, in order, with how certain each link is.</p>
        <Link href="/">Open the 3D sky</Link>
      </header>
      <FamilyList />
    </div>
  )
}
