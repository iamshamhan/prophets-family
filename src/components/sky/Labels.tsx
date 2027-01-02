'use client'
import Link from 'next/link'
import { useLayoutEffect } from 'react'
import { type PerspectiveCamera, Vector3 } from 'three'
import { people, personById } from '@/data/people'
import { nearestStop, positions, stops, type Vec3 } from '@/lib/layout'
import { levelOf, tiers } from '@/lib/tiers'
import { between, wholePositions } from '@/lib/whole'
import { useSky } from '@/state/sky'
import { shown } from './CameraRig'
import { Opening } from '../ui/Opening'
import { links } from './links'

/** How far away a name can still be read, by kind of star. */
const SIGHT = { prophet: 44, family: 25, forefather: 25 }

type Spot = { near: Vec3; whole: Vec3; tier: number; sight: number; rank: number; el: HTMLElement | null; w: number; h: number; id?: string; mark: boolean; shown?: boolean; style?: string }
const spots = new Map<string, Spot>()

people.forEach(p => spots.set(p.id, {
  near: positions[p.id], whole: wholePositions[p.id], tier: tiers[p.id], sight: SIGHT[p.kind], rank: p.id === 'muhammad' ? 0 : p.kind === 'prophet' ? 1 : 2,
  el: null, w: 0, h: 0, id: p.id, mark: false,
}))
const notes = links.filter(l => l.note)
const key = (l: { from: string; to: string }) => `${l.from}>${l.to}`
notes.forEach(l => spots.set(key(l), { near: l.mark, whole: l.mark, tier: Math.max(1, l.tier), sight: 30, rank: 3, el: null, w: 0, h: 0, mark: true }))

const ordered = [...spots.values()].sort((a, b) => a.rank - b.rank)
const p = new Vector3()
const v = new Vector3()
const at = new Vector3()

/** Keeps each name's size true however it changes: another zoom step, a late font, a turned phone. */
const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(changed => {
  for (const { target } of changed) {
    const el = target as HTMLElement
    const spot = spots.get(el.dataset.star ?? el.dataset.line!)
    if (spot?.el === el) [spot.w, spot.h] = [el.offsetWidth, el.offsetHeight]
  }
})

const attach = (id: string) => (el: HTMLElement | null) => {
  const spot = spots.get(id)!
  if (spot.el && spot.el !== el) sizes?.unobserve(spot.el)
  spot.el = el
  if (el) sizes?.observe(el)
  spot.style = undefined
  spot.w = el?.offsetWidth ?? 0
  spot.h = el?.offsetHeight ?? 0
}

type Box = [left: number, top: number, right: number, bottom: number]
const EDGE = 6

/** Everything that stands over the sky, measured where it really is. */
let covers: Box[] = []
function measure() {
  ordered.forEach(s => s.el && ([s.w, s.h] = [s.el.offsetWidth, s.el.offsetHeight]))
  covers = [...document.querySelectorAll('.top, .dock, .zoom, .pill, .chip')]
    .map(e => e.getBoundingClientRect()).filter(r => r.width && r.height).map(r => [r.left, r.top, r.right, r.bottom])
  const rail = document.querySelector('.rail a')?.getBoundingClientRect()
  if (rail?.width) covers.push([0, 84, rail.left + 24, window.innerHeight])
}
/** Measure now and again shortly after, once the controls have settled. */
function measureSoon() {
  measure()
  setTimeout(measure, 80)
  setTimeout(measure, 500)
}
if (typeof document !== 'undefined') {
  document.fonts?.ready.then(measureSoon)
  window.addEventListener('resize', () => requestAnimationFrame(measureSoon))
}

/** Puts each name under its star, hiding names that are far away or would overlap. */
export function placeLabels(camera: PerspectiveCamera, width: number, height: number) {
  const { focused } = useSky.getState()
  const level = levelOf(shown.zoom)
  // Seen whole, every prophet is named, however far away.
  const narrow = shown.open < 1 ? 9 : width < 700 ? 2 : 1
  // How much of a name's button is above the middle of its star.
  const lift = level ? 22 : height <= 520 ? 6 : width <= 700 ? 9 : 13
  const taken: Box[] = []
  for (const s of ordered) {
    if (!s.el) continue
    at.set(...between(s.whole, s.near, shown.open, shown.stretch))
    v.copy(at).applyMatrix4(camera.matrixWorldInverse)
    const depth = -v.z
    p.copy(at).project(camera)
    const x = (p.x * 0.5 + 0.5) * width
    const y = (-p.y * 0.5 + 0.5) * height
    // Names hang below the star; the button also covers the star itself.
    const top = s.mark ? y - s.h / 2 : y - lift
    // Near an edge, slide the name back in so that it is never cut off.
    const left = x > 0 && x < width ? Math.min(width - s.w - EDGE, Math.max(EDGE, x - s.w / 2)) : x - s.w / 2
    const box: Box = [left, top, left + s.w, top + s.h]
    const seen = (s.tier <= level || s.id === focused) && depth > 1 && depth < s.sight * narrow && box[0] >= 0 && box[2] <= width && box[3] > 0 && top < height
    const hits = (slack: number) => (b: Box) =>
      box[0] + slack < b[2] && box[2] - slack > b[0] && box[1] + slack < b[3] && box[3] - slack > b[1]
    // A name already showing may touch its neighbour a little, so names don't flicker while moving.
    // Seen whole, places are set by hand, and only the empty space above a name can touch.
    const clash = seen && (covers.some(hits(0)) || taken.some(hits(!level ? 8 : s.shown ? 5 : 0)))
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
const isWife = (person: { spouses: string[] }) => person.spouses.some(id => personById.get(id)!.kind === 'prophet')
const skyName = (person: { name: string }) => (shared.has(first(person.name)) ? person.name : first(person.name))

export function Labels() {
  const litPath = useSky(s => s.litPath)
  const focused = useSky(s => s.focused)
  const showNote = useSky(s => s.showNote)
  const near = useSky(s => stops[nearestStop(s.t)].id)
  const level = useSky(s => (s.focused ? 1 : levelOf(s.zoom)))
  useLayoutEffect(measureSoon, [level, litPath, focused])
  return (
    <div className="labels" data-level={level}>
      {people.map(person => (
        <Link
          key={person.id} ref={attach(person.id)} href={`/p/${person.id}/`} prefetch={false} scroll={false} draggable={false}
          className={`label label-${person.kind}${person.id === 'muhammad' ? ' label-last' : ''}`}
          data-star={person.id} data-lit={litPath.includes(person.id) || undefined} data-near={near === person.id || undefined} data-open={focused === person.id || undefined}
          aria-label={`${person.name}${person.honorific ? ` ${person.honorific}` : ''}${person.kind === 'family' && isWife(person) ? `, wife of ${person.spouses.map(id => personById.get(id)!.name).join(' and ')}` : ''}`}
        >
          {person.kind === 'prophet' && <span className="label-ar" lang="ar" dir="rtl">{person.arabic}</span>}
          <span className="label-name">{skyName(person)}{person.honorific && <small> {person.honorific}</small>}</span>
          {person.kind === 'family' && isWife(person) && <span className="label-role" aria-hidden="true">Wife</span>}
          <span className="label-short" aria-hidden="true">{person.short}</span>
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
