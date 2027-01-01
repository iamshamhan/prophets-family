import Link from 'next/link'
import { people } from '@/data/people'
import type { Person, Source } from '@/data/schema'
import { getStory } from '@/data/stories'
import verseFile from '@/data/verses.json'
import { videosFor } from '@/data/videos'
import { childrenOf, neighbours, pathToAdam } from '@/lib/graph'
import { fullName, nameOf } from '@/lib/words'
import { LightPath } from './LightPath'
import { PanelShell } from './PanelShell'
import { VideoCard } from './VideoCard'

const verses = verseFile.verses as Record<string, { arabic: string; translation: string; footnotes: string }>
const KIND = { quran: 'Quran', hadith: 'Hadith', historical: 'Historical reports' }

const To = ({ id }: { id: string }) => <Link href={`/p/${id}/`} scroll={false} prefetch={false}>{nameOf(id)}</Link>
const Names = ({ ids }: { ids: string[] }) => <>{ids.map((id, i) => <span key={id}>{i > 0 && ', '}<To id={id} /></span>)}</>

const sourceText = (s: Source) => `${s.ref}${s.grading ? ` (${s.grading})` : ''}`

function Family({ p }: { p: Person }) {
  const direct = p.parents.filter(l => l.role !== 'ancestor')
  const ancestor = p.parents.find(l => l.role === 'ancestor')
  const descendants = people.filter(c => c.parents.some(l => l.id === p.id && l.role === 'ancestor')).map(c => c.id)
  const children = childrenOf(p.id)
  const spouses = p.spouses
  const spouseWord = p.id === 'muhammad' || p.id === 'ibrahim' ? 'Wives' : 'Married to'
  return (
    <section>
      <h2>Family</h2>
      <dl>
        {direct.length > 0 && <><dt>{direct.length > 1 ? 'Parents' : direct[0].role === 'mother' ? 'Mother' : 'Father'}</dt><dd><Names ids={direct.map(l => l.id)} /></dd></>}
        {p.id === 'isa' && <><dt>Father</dt><dd>None. He was born by the command of Allah.</dd></>}
        {ancestor && <><dt>Descendant of</dt><dd><To id={ancestor.id} /><p>{ancestor.note}</p></dd></>}
        {p.kin.map(k => <div key={k.id}><dt>{k.label[0].toUpperCase() + k.label.slice(1)} of</dt><dd><To id={k.id} /><p>{k.note}</p></dd></div>)}
        {spouses.length > 0 && <><dt>{spouseWord}</dt><dd><Names ids={spouses} /></dd></>}
        {children.length > 0 && <><dt>Children shown here</dt><dd><Names ids={children} /></dd></>}
        {descendants.length > 0 && <><dt>Later descendants</dt><dd><Names ids={descendants} /><p>These lines are dotted. Names in between are missing, and scholars differ on some of these links.</p></dd></>}
        {p.placeNote && <><dt>Place in the family</dt><dd>{p.placeNote}</dd></>}
      </dl>
      {p.id !== 'adam' && pathToAdam(p.id) && <LightPath id={p.id} />}
    </section>
  )
}

export function StoryPanel({ person: p }: { person: Person }) {
  const story = getStory(p.id)
  const videos = videosFor(p.id)
  const { previous, next } = neighbours(p.id)

  const sources = [...p.sources, ...p.parents.flatMap(l => l.sources), ...p.kin.flatMap(k => k.sources), ...(story?.sections.flatMap(s => s.sources) ?? [])]
  const unique = [...new Map(sources.map(s => [s.ref, s])).values()]

  return (
    <PanelShell
      id={p.id} key={p.id}
      previous={previous ? { id: previous, name: nameOf(previous) } : undefined} next={next ? { id: next, name: nameOf(next) } : undefined}
    >
      <header>
        <p className="name-ar" lang="ar" dir="rtl">{p.arabic}</p>
        <h1 id="who">{fullName(p)}</h1>
        {story?.meaning && <p className="meaning">{story.meaning.text}</p>}
        {story?.status === 'draft' && <p className="draft">Draft: awaiting scholar review</p>}
      </header>
      <p className="lead">{story?.summary ?? p.short}</p>
      {p.kind === 'prophet' && !story && <p>Full story coming soon.</p>}

      {story?.sections.map(s => (
        <section key={s.title}>
          <h2>{s.title}</h2>
          <p>{s.body}</p>
          <p className="cite">{s.sources.map(sourceText).join(' · ')}</p>
        </section>
      ))}

      <Family p={p} />

      {story && (
        <section>
          <h2>From the Quran</h2>
          {story.verses.map(ref => (
            <figure key={ref} className="verse">
              <blockquote>
                <p lang="ar" dir="rtl">{verses[ref].arabic}</p>
                <p>{verses[ref].translation}</p>
              </blockquote>
              <figcaption><a href={`https://quran.com/${ref.replace(':', '/')}`} target="_blank" rel="noopener noreferrer">Quran {ref}</a></figcaption>
              {verses[ref].footnotes && <details><summary>Translator’s notes</summary><p>{verses[ref].footnotes}</p></details>}
            </figure>
          ))}
          <p className="cite">{verseFile.edition.title}, version {verseFile.edition.version}, from <a href="https://quranenc.com" target="_blank" rel="noopener noreferrer">QuranEnc.com</a>.</p>
        </section>
      )}

      {videos.length > 0 && (
        <section>
          <h2>Watch</h2>
          <ul className="videos">{videos.map(v => <VideoCard key={v.videoId} video={v} />)}</ul>
        </section>
      )}

      {story && (
        <section>
          <h2>What we can learn</h2>
          <ul className="lessons">{story.lessons.map(l => <li key={l}>{l}</li>)}</ul>
        </section>
      )}

      <section>
        <h2>Sources</h2>
        <dl className="sources">
          {(Object.keys(KIND) as Source['kind'][]).map(kind => {
            const group = unique.filter(s => s.kind === kind)
            if (!group.length) return null
            return (
              <div key={kind}>
                <dt>{KIND[kind]}</dt>
                <dd>{group.map(s => <span key={s.ref}>{sourceText(s).replace(/^Quran /, '')}</span>)}</dd>
              </div>
            )
          })}
        </dl>
      </section>

      {(previous || next) && (
        <nav className="steps" aria-label="Previous and next prophet">
          {previous && <Link href={`/p/${previous}/`} scroll={false} rel="prev"><small>Previous</small>{nameOf(previous)}</Link>}
          {next && <Link href={`/p/${next}/`} scroll={false} rel="next"><small>Next</small>{nameOf(next)}</Link>}
        </nav>
      )}
    </PanelShell>
  )
}
