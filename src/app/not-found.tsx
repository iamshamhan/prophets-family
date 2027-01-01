import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="panel lone">
      <h1>No star here</h1>
      <p className="lead">This page does not exist. The name may be spelled another way.</p>
      <p><Link href="/">Go to the sky</Link> or <Link href="/list/">see everyone in a list</Link>.</p>
    </main>
  )
}
