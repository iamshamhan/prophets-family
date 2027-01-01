'use client'
import Link from 'next/link'
import { type PerspectiveCamera, Vector3 } from 'three'
import { people, personById } from '@/data/people'
import { nearestStop, positions, stops } from '@/lib/layout'
import { useSky } from '@/state/sky'
import { Opening } from '../ui/Opening'
import { links } from './links'

/** How far away a name can still be read, by kind of star. */
const SIGHT = { prophet: 44, family: 25, forefather: 25 }

type Spot = { at: Vector3; sight: number; rank: number; el: HTMLElement | null; w: number; h: number; id?: string; mark: boolean; shown?: boolean; style?: string }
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
  spot.style = undefined
  spot.w = el?.offsetWidth ?? 0
  spot.h = el?.offsetHeight ?? 0
}

const measure = () => ordered.forEach(s => s.el && ([s.w, s.h] = [s.el.offsetWidth, s.el.offsetHeight]))
if (typeof document !== 'undefined') {
  document.fonts?.ready.then(measure)
  window.addEventListener('resize', () => requestAnimationFrame(measure))
}

type Box = [left: number, top: number, right: number, bottom: number]
const EDGE = 6

/** Where the header and controls sit. Keep in step with globals.css. */
const controls = (w: number, h: number): Box[] =>
  h <= 520 && w > 700
    ? [[0, 0, w, 60], [0, h - 80, 370, h], [w - 260, h - 80, w, h]]
  : w <= 700
    ? [[0, 0, w, 60], [w / 2 - Math.min(210, w / 2), h - 80, w / 2 + Math.min(210, w / 2), h]]
    : [[0, 0, w, 76], [0, 84, 34, h], [w - 124, h - 76, w, h]]

/** Puts each name under its star, hiding names that are far away or would overlap. */
export function placeLabels(camera: PerspectiveCamera, width: number, height: number) {
  const { focused, litPath } = useSky.getState()
  const narrow = width < 700 ? 2 : 1
  const fixed: Box[] = controls(width, height)
  const taken: Box[] = []
  // The "Path of" chip stands above the dock on upright phones.
  if (litPath.length && width <= 700) fixed.push([width / 2 - 130, height - 136, width / 2 + 130, height - 80])
  for (const s of ordered) {
    if (!s.el) continue
    v.copy(s.at).applyMatrix4(camera.matrixWorldInverse)
    const depth = -v.z
    p.copy(s.at).project(camera)
    const x = (p.x * 0.5 + 0.5) * width
    const y = (-p.y * 0.5 + 0.5) * height
    // Names hang below the star; the button also covers the star itself (22px above centre).
    const top = s.mark ? y - s.h / 2 : y - 22
    // Near an edge, slide the name back in so that it is never cut off.
    const left = x > 0 && x < width ? Math.min(width - s.w - EDGE, Math.max(EDGE, x - s.w / 2)) : x - s.w / 2
    const box: Box = [left, top, left + s.w, top + s.h]
    const seen = depth > 1 && depth < s.sight * narrow && box[0] >= 0 && box[2] <= width && box[3] > 0 && top < height
    const hits = (slack: number) => (b: Box) =>
      box[0] + slack < b[2] && box[2] - slack > b[0] && box[1] + slack < b[3] && box[3] - slack > b[1]
    // A name already showing may touch its neighbour a little, so names don't flicker while moving.
    const clash = seen && (fixed.some(hits(0)) || taken.some(hits(s.shown ? 5 : 0)))
    const show = seen && (!clash || s.id === focused)
    if (show) taken.push(box)
    // Off screen and already hidden: nothing to draw.
    if (!show && !s.shown && !seen) continue
    s.shown = show
    const transform = `translate3d(${box[0].toFixed(1)}px, ${top.toFixed(1)}px, 0)`
    const opacity = show ? Math.min(1, (1 - depth / (s.sight * narrow)) * 4).toFixed(1) : '0'
    const star = `${(x - box[0]).toFixed(0)}px`
    const style = `${transform} ${opacity} ${star}`
    if (style === s.style) continue
    s.style = style
    s.el.style.transform = transform
    s.el.style.opacity = opacity
    s.el.style.setProperty('--star', star)
    s.el.style.visibility = show ? 'visible' : 'hidden'
  }
}

// "Hafsah" is enough in the sky. Names shared by several people stay whole.
const first = (name: string) => name.split(/ (?:bint|ibn) /)[0]
const shared = new Set(people.map(q => first(q.name)).filter((n, i, all) => all.indexOf(n) !== i))
const skyName = (person: { name: string }) => (shared.has(first(person.name)) ? person.name : first(person.name))

export function Labels() {
  const litPath = useSky(s => s.litPath)
  const focused = useSky(s => s.focused)
  const showNote = useSky(s => s.showNote)
  const near = useSky(s => stops[nearestStop(s.t)].id)
  return (
    <div className="labels">
      {people.map(person => (
        <Link
          key={person.id} ref={attach(person.id)} href={`/p/${person.id}/`} prefetch={false} scroll={false} draggable={false}
          className={`label label-${person.kind}${person.id === 'muhammad' ? ' label-last' : ''}`}
          data-star={person.id} data-lit={litPath.includes(person.id) || undefined} data-near={near === person.id || undefined} data-open={focused === person.id || undefined}
          aria-label={`${person.name}${person.honorific ? ` ${person.honorific}` : ''}`}
        >
          {person.kind === 'prophet' && <span className="label-ar" lang="ar" dir="rtl">{person.arabic}</span>}
          <span>{skyName(person)}{person.honorific && <small> {person.honorific}</small>}</span>
          <Opening />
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
