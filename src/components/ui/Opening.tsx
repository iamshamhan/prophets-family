'use client'
import { useLinkStatus } from 'next/link'

/** Shows that a tap was felt while the story is still on its way. Goes inside a Link. */
export function Opening() {
  const { pending } = useLinkStatus()
  return pending ? <i className="opening" aria-hidden="true" /> : null
}
