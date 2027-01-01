import Link from 'next/link'

export default function Home() {
  return <noscript><p className="notice">The 3D sky needs JavaScript. <Link href="/list/">Open the list instead</Link>.</p></noscript>
}
