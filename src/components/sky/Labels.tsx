'use client'
import Link from 'next/link'
import { type PerspectiveCamera, Vector3 } from 'three'
import { people, personById } from '@/data/people'
import { positions } from '@/lib/layout'
import { useSky } from '@/state/sky'
import { links } from './links'

/** How far away a name can still be read, by kind of star. */
const SIGHT = { prophet: 44, family: 25, forefather: 25 }

type Spot = { at: Vector3; sight: number; rank: number; el: HTMLElement | null; w: number; h: number; id?: string; mark: boolean }
const spots = new Map<string, Spot>()

people.forEach(p => spots.set(p.id, {
  at: new Vector3(...positions[p.id]), sight: SIGHT[p.kind], rank: p.id === 'muhammad' ? 0 : p.kind === 'prophet' ? 1 : 2,
  el: null, w: 0, h: 0, id: p.id, mark: false,
}))
const notes = links.filter(l => l.note)
const key = (l: { from: string; to: string }) => `${l.from}>${l.to}`
notes.forEach(l => spots.set(key(l), { at: new Vector3(...l.mark), sight: 30, rank: 3, el: null, w: 0, h: 0, mark: true }))

const ordered = [...spots.values()].sort((a, b) => a.rank - b.rank)
const p = new Vector3()
const v = new Vector3()

const attach = (id: string) => (el: HTMLElement | null) => {
  const spot = spots.get(id)!
  spot.el = el
  spot.w = el?.offsetWidth ?? 0
  spot.h = el?.offsetHeight ?? 0
}

if (typeof document !== 'undefined') {
  document.fonts?.ready.then(() => ordered.forEach(s => s.el && ([s.w, s.h] = [s.el.offsetWidth, s.el.offsetHeight])))
}

/** Puts each name under its star, hiding names that are far away or would overlap. */
export function placeLabels(camera: PerspectiveCamera, width: number, height: number) {
  const { focused } = useSky.getState()
  const narrow = width < 700 ? 1.85 : 1
  const taken: [number, number, number, number][] = []
  for (const s of ordered) {
    if (!s.el) continue
    v.copy(s.at).applyMatrix4(camera.matrixWorldInverse)
    const depth = -v.z
    p.copy(s.at).project(camera)
    const x = (p.x * 0.5 + 0.5) * width
    const y = (-p.y * 0.5 + 0.5) * height
    // Names hang below the star; the button also covers the star itself (22px above centre).
    const top = s.mark ? y - s.h / 2 : y - 22
    const box: [number, number, number, number] = [x - s.w / 2, top, x + s.w / 2, top + s.h]
    const seen = depth > 1 && depth < s.sight * narrow && box[2] > 0 && box[0] < width && box[3] > 0 && top < height
    const clash = seen && taken.some(b => box[0] < b[2] && box[2] > b[0] && box[1] < b[3] && box[3] > b[1])
    const show = seen && (!clash || s.id === focused)
    if (show) {
      taken.push(box)
      s.el.style.transform = `translate3d(${box[0].toFixed(1)}px, ${top.toFixed(1)}px, 0)`
      s.el.style.opacity = String(Math.min(1, (1 - depth / (s.sight * narrow)) * 4).toFixed(2))
    }
    s.el.style.visibility = show ? 'visible' : 'hidden'
  }
}

export function Labels() {
  const litPath = useSky(s => s.litPath)
  const focused = useSky(s => s.focused)
  const showNote = useSky(s => s.showNote)
  return (
    <div className="labels">
      {people.map(person => (
        <Link
          key={person.id} ref={attach(person.id)} href={`/p/${person.id}/`} prefetch={false} scroll={false} draggable={false}
          className={`label label-${person.kind}${person.id === 'muhammad' ? ' label-last' : ''}`}
          data-star={person.id} data-lit={litPath.includes(person.id) || undefined} data-open={focused === person.id || undefined}
          aria-label={`${person.name}${person.honorific ? ` ${person.honorific}` : ''}`}
        >
          {person.kind === 'prophet' && <span className="label-ar" lang="ar" dir="rtl">{person.arabic}</span>}
          <span>{person.name}{person.honorific && <small> {person.honorific}</small>}</span>
        </Link>
      ))}
      {notes.map(l => (
        <button
          key={key(l)} ref={attach(key(l))} type="button" className="label mark" data-line={key(l)} onClick={() => showNote(l.note!)}
          aria-label={`Why is the line from ${personById.get(l.from)!.name} to ${personById.get(l.to)!.name} dotted?`}
        >?</button>
      ))}
    </div>
  )
}
