'use client'
import Link from 'next/link'
import { useLayoutEffect } from 'react'
import { type PerspectiveCamera, Vector3 } from 'three'
import { people, personById } from '@/data/people'
import type { Person } from '@/data/schema'
import { positions } from '@/lib/layout'
import { levelOf, tiers } from '@/lib/tiers'
import { useSky } from '@/state/sky'
import { Opening } from '../ui/Opening'
import { branchWords, links, type Word } from './links'

type Spot = {
  at: Vector3; tier: number; rank: number; el: HTMLElement | null; w: number; h: number
  id?: string; word?: Word; shown?: boolean; style?: string
}
const spots = new Map<string, Spot>()

people.forEach(p => spots.set(p.id, {
  at: new Vector3(...positions[p.id]), tier: tiers[p.id], rank: p.id === 'muhammad' ? 0 : 1 + tiers[p.id],
  el: null, w: 0, h: 0, id: p.id,
}))
/** What each line says, in place. Where there is more to say, it is a button. */
const words = [
  ...links.filter(l => l.word).map(l => ({ key: `${l.from}>${l.to}`, kind: l.kind, word: l.word!, link: l })),
  ...branchWords.map((word, i) => ({ key: `shared-${i}`, kind: 'descent' as const, word, link: undefined })),
]
words.forEach(({ key, word }) => spots.set(key, { at: new Vector3(...word.at), tier: word.from, rank: 4, el: null, w: 0, h: 0, word }))

const ordered = [...spots.values()].sort((a, b) => a.rank - b.rank)
const p = new Vector3()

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
  covers = [...document.querySelectorAll('.top, .dock, .zoom, .pill, .chip, .key, .intro:not(.gone) > *')]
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

/** Puts each name under its star. Who is named, and how much is said, depends on how close the view is. */
export function placeLabels(camera: PerspectiveCamera, width: number, height: number, zoom: number, stretch: number) {
  const { focused, here } = useSky.getState()
  const level = levelOf(zoom)
  // How much of a name's button is above the middle of its star.
  const lift = level ? 22 : height <= 520 ? 6 : width <= 700 ? 9 : 13
  const taken: Box[] = []
  // The prophet named in the dock always keeps its name.
  const first = spots.get(focused ?? here)!
  const place = (s: Spot) => {
    if (!s.el) return
    p.copy(s.at)
    p.x *= stretch
    p.project(camera)
    const x = (p.x * 0.5 + 0.5) * width
    const y = (-p.y * 0.5 + 0.5) * height
    const side = s.word?.side
    const top = !side ? y - lift : side === 'above' ? y - s.h - 2 : side === 'below' ? y + 3 : y - s.h - Math.max(4, lift - 8)
    // Near an edge, slide the name back in so that it is never cut off.
    const left = side === 'right' ? x + 7 : side === 'left' ? x - s.w - 7 : side ? x - s.w / 2 : x > 0 && x < width ? Math.min(width - s.w - EDGE, Math.max(EDGE, x - s.w / 2)) : x - s.w / 2
    const box: Box = [left, top, left + s.w, top + s.h]
    const seen = (s.tier <= level || s.id === focused) && level <= (s.word?.to ?? 3) && p.z < 1 && box[0] >= 0 && box[2] <= width && box[3] > 0 && top < height
    const hits = (slack: number) => (b: Box) =>
      box[0] + slack < b[2] && box[2] - slack > b[0] && box[1] + slack < b[3] && box[3] - slack > b[1]
    // A name already showing may touch its neighbour a little, so names don't flicker while moving.
    const clash = seen && (covers.some(hits(0)) || taken.some(hits(!level || s.word ? 8 : s.shown ? 5 : 0)))
    const show = seen && (!clash || s.id === focused)
    if (show) taken.push(box)
    // Off screen and already hidden: nothing to draw.
    if (!show && !s.shown && !seen) return
    s.shown = show
    const transform = `translate3d(${box[0].toFixed(1)}px, ${top.toFixed(1)}px, 0)`
    const across = `${(x - box[0]).toFixed(0)}px`
    const style = `${transform} ${show} ${across}`
    if (style === s.style) return
    s.style = style
    s.el.style.transform = transform
    s.el.style.opacity = show ? '1' : '0'
    s.el.style.setProperty('--star', across)
    s.el.style.visibility = show ? 'visible' : 'hidden'
  }
  place(first)
  for (const s of ordered) if (s !== first) place(s)
}

// "Hafsah" is enough in the sky. Names shared by several people stay whole.
const first = (name: string) => name.split(/ (?:bint|ibn) /)[0]
const shared = new Set(people.map(q => first(q.name)).filter((n, i, all) => all.indexOf(n) !== i))
const skyName = (person: { name: string }) => (shared.has(first(person.name)) ? person.name : first(person.name))

const Name = ({ person }: { person: Person }) =>
  <span className="label-name">{skyName(person)}{person.honorific && <small> {person.honorific}</small>}</span>

export function Labels() {
  const litPath = useSky(s => s.litPath)
  const focused = useSky(s => s.focused)
  const showNote = useSky(s => s.showNote)
  const near = useSky(s => s.here)
  const level = useSky(s => levelOf(s.zoom))
  useLayoutEffect(measureSoon, [level, litPath, focused])
  return (
    <div className="labels" data-level={level}>
      {people.map(person => (
        <Link
          key={person.id} ref={attach(person.id)} href={`/p/${person.id}/`} prefetch={false} scroll={false} draggable={false}
          className={`label label-${person.kind}${person.id === 'muhammad' ? ' label-last' : ''}`}
          data-star={person.id} data-lit={litPath.includes(person.id) || undefined} data-near={near === person.id || undefined} data-open={focused === person.id || undefined}
          aria-label={`${person.name}${person.honorific ? ` ${person.honorific}` : ''}`}
        >
          {person.kind === 'prophet' && <span className="label-ar" lang="ar" dir="rtl">{person.arabic}</span>}
          <Name person={person} />
          <span className="label-short" aria-hidden="true">{person.short}</span>
          <Opening />
        </Link>
      ))}
      {words.map(({ key, kind, word, link }) => link?.note ? (
        <button
          key={key} ref={attach(key)} type="button" className={`label word word-${kind}`} data-line={key} onClick={() => showNote(link.note!)}
          aria-label={`${word.text}. More about the line from ${personById.get(link.from)!.name} to ${personById.get(link.to)!.name}`}
        >{word.text}<i aria-hidden="true">?</i></button>
      ) : <span key={key} ref={attach(key)} className={`label word word-${kind}`} data-line={key} aria-hidden="true">{word.text}</span>)}
    </div>
  )
}
