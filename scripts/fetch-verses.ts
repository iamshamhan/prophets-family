// Downloads the verses the stories cite. The text is stored exactly as received.
import { writeFileSync } from 'node:fs'
import { stories } from '../src/data/stories'

const KEY = 'english_saheeh'
const API = 'https://quranenc.com/api/v1'

async function get(path: string) {
  const r = await fetch(API + path, { signal: AbortSignal.timeout(30_000) })
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`)
  return r.json()
}

async function main() {
  const refs = [...new Set(stories.flatMap(s => s.verses))]
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const { translations } = await get('/translations/list/en')
  const edition = translations.find((t: { key: string }) => t.key === KEY)
  if (!edition) throw new Error(`Edition ${KEY} was not found`)

  const entries: [string, object][] = []
  for (let i = 0; i < refs.length; i += 8) {
    entries.push(...await Promise.all(refs.slice(i, i + 8).map(async (ref): Promise<[string, object]> => {
      const { result } = await get(`/translation/aya/${KEY}/${ref.replace(':', '/')}`)
      if (!result?.arabic_text || !result?.translation) throw new Error(`${ref}: no text came back`)
      return [ref, { arabic: result.arabic_text, translation: result.translation, footnotes: result.footnotes ?? '' }]
    })))
  }
  // Written only once everything has arrived, so a failure leaves the old file alone.
  writeFileSync('src/data/verses.json', JSON.stringify({
    edition: { key: KEY, title: edition.title, version: edition.version },
    verses: Object.fromEntries(entries),
  }, null, 2) + '\n')
  console.log(`Saved ${refs.length} verses, version ${edition.version}`)
}

main().catch(e => {
  console.error(`Verses were not updated. ${e.message}`)
  process.exit(1)
})
