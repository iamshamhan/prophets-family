# Prophets' Sky Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A working 3D sky of the prophets' family, with movement, story panels, search and a list view, and Ibrahim (AS) as the one complete draft story.

**Architecture:** People and stories are typed data files with no 3D code in them. Pure functions turn that data into paths, search results and star positions. A persistent 3D sky in the root layout reads them, and each person has a static page shown as a panel over the sky.

**Tech Stack:** Next.js 16.5 (static export), React 19.3, TypeScript, Three.js 0.188, React Three Fiber 9.8, drei 10.7, Zod 4, Vitest 5, Playwright 1.66. Node 24 is installed.

**Spec:** `docs/2027-01-01-prophets-sky-design.md`

**Scope:** Build order steps 1 to 3 of the spec. Steps 4 and 5 (remaining stories, the owner's videos, scholar review) get their own plan once the owner has tried this.

## Global Constraints

- No picture or figure of a prophet, family member or companion. Only light, stars and lettering.
- Never show a disputed link as certain. Solid = direct parent and child. Dotted = descent with names missing or uncertain, or reported kinship.
- Every story and relationship has a source, labelled `quran`, `hadith` (with grading) or `historical`.
- Quran text and translations are never altered. Credit publisher, QuranEnc.com and version.
- Honorifics: `ﷺ` for Muhammad, `(AS)` for the other prophets.
- Simple English. Every story is `draft` until a scholar has checked it, and drafts show a visible "Draft: awaiting scholar review" label.
- YouTube loads only on tap, in the standard player with controls unchanged, at least 200 x 200 px.
- No database, accounts, tracking or autoplaying sound.
- Any prophet reachable in two actions. 30 fps or better on a mid-range phone.
- React must stay `>=19 <19.4` (React Three Fiber's limit). If `next build` rejects TypeScript 7, pin TypeScript 5.9.
- The folder name has a space, so write `package.json` by hand (name `prophets-sky`) and quote paths.

## Review Focus

1. Searching "Noah", "nuh", "Nūḥ" or "نوح": all find Nuh. (Task 2)
2. Opening a shared story link directly, then pressing Back or Close: the sky works and nobody is stranded. (Task 6)
3. The graphics context being lost mid-visit, common on phones: switches to the list with a message, not a black page. (Task 7)
4. Scrolling or dragging during a flight: the visitor's input wins and the camera does not jump. (Task 4)
5. YouTube links pasted as `youtu.be`, `shorts`, `watch?v=...&t=30s`, or a non-YouTube link: the first three work, the last fails validation with the person's name. (Task 5)

## File Structure

| File | Responsibility |
|---|---|
| `src/data/schema.ts` | Zod schemas and types |
| `src/data/people.ts` | All 71 people and their links |
| `src/data/stories/<id>.ts`, `stories/index.ts` | One story per file, and the lookup |
| `src/data/videos.json` | The owner's video links |
| `src/data/verses.json` | Generated verse text, committed |
| `src/lib/graph.ts` | Lineage, family, next and previous |
| `src/lib/search.ts` | Name search |
| `src/lib/layout.ts` | Star positions and the travel path |
| `src/lib/youtube.ts` | Link parsing |
| `src/state/sky.ts` | Shared view state |
| `src/components/sky/*` | Scene, stars, lines, camera |
| `src/components/ui/*` | Time rail, search, buttons, line note |
| `src/components/story/*` | Panel, verses, videos, sources |
| `src/app/*` | Layout, home, `/p/[id]`, `/list` |
| `scripts/fetch-verses.ts`, `scripts/check-launch.ts` | Verse download, launch gate |

---

### Task 1: Project and family data

**Files:** Create `package.json`, `tsconfig.json`, `next.config.ts` (`output: 'export'`, `trailingSlash: true`), `vitest.config.ts`, `.gitignore`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/data/schema.ts`, `src/data/people.ts`. Test: `tests/people.test.ts`.

**Interfaces, produces:**

```ts
type Source = { kind: 'quran' | 'hadith' | 'historical'; ref: string; grading?: string } // grading required for hadith
type ParentLink = { id: string; role: 'father' | 'mother' | 'ancestor'; certainty: 'solid' | 'dotted'; note?: string; sources: Source[] } // note required when dotted
type KinLink = { id: string; label: string; note: string; sources: Source[] }
type Person = {
  id: string; kind: 'prophet' | 'forefather' | 'family'
  name: string; arabic: string; aliases: string[]; honorific?: 'ﷺ' | '(AS)'
  order: number            // approximate era, increasing downward
  parents: ParentLink[]; spouses: string[]; kin: KinLink[]
  placeNote?: string       // required when a prophet other than Adam has no parents
  short: string
}
export const people: Person[]
export const personById: ReadonlyMap<string, Person>
```

**Prophets and links, exact.** All sources must be looked up and confirmed while entering them; the references here are starting points.

| Prophet ids, in order | Link |
|---|---|
| `adam` | none (start) |
| `idris` | no line: scholars differ on his place |
| `nuh` | dotted ancestor `adam` |
| `hud`, `salih` | dotted ancestor `nuh`, historical |
| `ibrahim` | dotted ancestor `nuh` |
| `lut` | no parent; kin `ibrahim`, label "nephew", historical |
| `ismail`, `ishaq` | solid father `ibrahim` (Quran 14:39) |
| `yaqub` | solid father `ishaq` |
| `yusuf` | solid father `yaqub` (Quran 12:4-6) |
| `ayyub` | dotted ancestor `ibrahim` (Quran 6:84) |
| `shuayb` | no line |
| `musa`, `harun` | dotted ancestor `yaqub`; kin to each other, "brother" |
| `dhul-kifl` | no line; note that scholars differ on his prophethood |
| `dawud` | dotted ancestor `yaqub` |
| `sulayman` | solid father `dawud` (Quran 38:30) |
| `ilyas` | dotted ancestor `yaqub` |
| `al-yasa`, `yunus` | dotted ancestor `ibrahim`, note that scholars differ on Quran 6:84-86 |
| `zakariyya` | dotted ancestor `yaqub` |
| `yahya` | solid father `zakariyya` (Quran 19:7) |
| `isa` | solid mother `maryam`; no father |
| `muhammad` | solid father `abdullah`, solid mother `aminah` |

**Forefathers, 21, each the solid father of the one before:** `abdullah`, `abd-al-muttalib`, `hashim`, `abd-manaf`, `qusayy`, `kilab`, `murrah`, `kab`, `luayy`, `ghalib`, `fihr`, `malik`, `nadr`, `kinanah`, `khuzaymah`, `mudrikah`, `ilyas-ibn-mudar`, `mudar`, `nizar`, `maadd`, `adnan`. Then `adnan` has dotted ancestor `ismail`, note: "Scholars agree Adnan descends from Ismail (AS). The names between them are not certain."

**Family, 25:** `hawwa`, `hajar` (mother of `ismail`), `sarah` (mother of `ishaq`), `imran` (dotted ancestor `yaqub`), `maryam` (solid father `imran`), `aminah`; wives of Muhammad ﷺ `khadijah`, `sawdah`, `aishah`, `hafsah`, `zaynab-bint-khuzaymah`, `umm-salamah`, `zaynab-bint-jahsh`, `juwayriyah`, `umm-habibah`, `safiyyah`, `maymunah`; `mariyah` (mother of his son Ibrahim, with a note that scholars differ on her status); children `qasim`, `zaynab-bint-muhammad`, `ruqayyah`, `umm-kulthum`, `fatimah`, `abdullah-ibn-muhammad`, `ibrahim-ibn-muhammad`. All children have solid father `muhammad`; the first six have mother `khadijah`.

- [ ] **Step 1:** `git init`, write config files, install the stack versions above plus `@types/react`, `@types/three`, `tsx`. Scripts: `dev`, `build`, `test` (vitest run), `e2e` (playwright test), `typecheck`.
- [ ] **Step 2: Write failing tests** in `tests/people.test.ts`:

```ts
const count = (k: Person['kind']) => people.filter(p => p.kind === k).length
test('counts', () => { expect([count('prophet'), count('forefather'), count('family')]).toEqual([25, 21, 25]) })
test('ids unique', () => expect(personById.size).toBe(71))
test('every record passes the schema', () => people.forEach(p => personSchema.parse(p)))
test('every referenced id exists', () => people.forEach(p =>
  [...p.parents, ...p.kin].map(l => l.id).concat(p.spouses).forEach(id => expect(personById.has(id), `${p.id} -> ${id}`).toBe(true))))
test('spouses are mutual', () => people.forEach(p => p.spouses.forEach(s => expect(personById.get(s)!.spouses).toContain(p.id))))
test('parents come earlier', () => people.forEach(p => p.parents.forEach(l => expect(personById.get(l.id)!.order).toBeLessThan(p.order))))
test('Isa has only a mother', () => expect(personById.get('isa')!.parents.map(l => [l.id, l.role])).toEqual([['maryam', 'mother']]))
test('Adnan to Ismail is dotted', () => expect(personById.get('adnan')!.parents[0]).toMatchObject({ id: 'ismail', certainty: 'dotted' }))
test('hadith needs grading', () => expect(sourceSchema.safeParse({ kind: 'hadith', ref: 'x' }).success).toBe(false))
test('every parent and kin link has a source', () => people.forEach(p => [...p.parents, ...p.kin].forEach(l => expect(l.sources.length).toBeGreaterThan(0))))
```

- [ ] **Step 3:** `npm test`. Expected: FAIL, modules missing.
- [ ] **Step 4:** Write the schema and the data. Check each source by opening it; if one cannot be confirmed, make the link dotted or remove it, and list it in the commit message.
- [ ] **Step 5:** `npm test`, `npm run typecheck` and `npm run build`. Expected: all pass.
- [ ] **Step 6:** Commit `feat: project and family data`.

### Task 2: Lineage and search

**Files:** Create `src/lib/graph.ts`, `src/lib/search.ts`. Test: `tests/graph.test.ts`, `tests/search.test.ts`.

**Interfaces.** Consumes `people`, `personById`. Produces:

```ts
pathToAdam(id: string): string[] | null  // starts at id, ends at 'adam'; prefers father/ancestor over mother; null if no line
childrenOf(id: string): string[]
neighbours(id: string): { previous?: string; next?: string }  // prophets only, by order; {} for others
searchPeople(query: string): Person[]   // max 8, prophets first; blank query gives []
```

- [ ] **Step 1: Write failing tests:**

```ts
expect(pathToAdam('muhammad')!.slice(0, 2)).toEqual(['muhammad', 'abdullah'])
expect(pathToAdam('muhammad')!.slice(-5)).toEqual(['adnan', 'ismail', 'ibrahim', 'nuh', 'adam'])
expect(pathToAdam('isa')).toEqual(['isa', 'maryam', 'imran', 'yaqub', 'ishaq', 'ibrahim', 'nuh', 'adam'])
expect(pathToAdam('adam')).toEqual(['adam'])
expect(pathToAdam('lut')).toBeNull()
expect(childrenOf('ibrahim').sort()).toEqual(['ishaq', 'ismail'])   // direct children only, not dotted descent
expect(neighbours('adam')).toEqual({ next: 'idris' })
expect(neighbours('muhammad').next).toBeUndefined()
for (const q of ['Noah', 'nuh', 'NUH ', 'Nūḥ', 'نوح', 'نُوح']) expect(searchPeople(q)[0].id).toBe('nuh')
expect(searchPeople('   ')).toEqual([])
expect(searchPeople('zzzz')).toEqual([])
expect(searchPeople('ibrahim')[0].id).toBe('ibrahim')   // the prophet before the son
```

- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Normalise with NFKD, strip combining marks (Latin and Arabic), lower-case, drop apostrophes and hyphens; match prefix before substring across name, Arabic and aliases.
- [ ] **Step 4:** `npm test`. Expected: PASS. Commit `feat: lineage and search`.

### Task 3: Star positions

**Files:** Create `src/lib/layout.ts`. Test: `tests/layout.test.ts`.

**Interfaces, produces:**

```ts
type Vec3 = [number, number, number]
positions: Record<string, Vec3>                       // hand-set, y falls with time
travelPoint(t: number): Vec3                          // t clamped to 0..1, smooth curve
tFor(id: string): number                              // nearest point on the path to that star
```

Ismail's branch runs to negative x, Ishaq's to positive x. They also separate in z. Muhammad ﷺ is at x = 0. His household surrounds him at the same height or above, so he remains the end of the journey.

- [ ] **Step 1: Write failing tests:** every person has a position; no two stars are closer than 1.5 units; each parent is higher than its child, except children of `muhammad`; no star has lower y than `muhammad`; `positions.ismail[0] < 0 < positions.ishaq[0]`; prophets span at least 8 units in z; `tFor('adam')` is below 0.02 and `tFor('muhammad')` above 0.98; `travelPoint(-1)` equals `travelPoint(0)`; `travelPoint` y never rises over 200 samples.
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Set the positions by hand and use a Catmull-Rom curve for the path.
- [ ] **Step 4:** `npm test`. Expected: PASS. Commit `feat: star positions`.

### Task 4: The sky and movement

**Files:** Create `src/state/sky.ts`, `src/components/sky/{Sky,Stars,Lines,Backdrop,CameraRig}.tsx`, `src/components/ui/{TimeRail,SearchBox,SkyButtons,LineNote}.tsx`, `playwright.config.ts`. Modify `src/app/layout.tsx` (sky persists across pages). Test: `tests/sky-state.test.ts`, `e2e/sky.spec.ts`.

**Interfaces.** Consumes Tasks 1 to 3. Produces `useSky()` with:

```ts
{ t: number; look: { yaw: number; pitch: number }; zoom: number
  focused: string | null; returnTo: { t: number; zoom: number } | null
  litPath: string[]; lineNote: string | null; flying: boolean
  travel(dt: number): void; lookBy(yaw: number, pitch: number): void; zoomBy(d: number): void
  focus(id: string): void; release(): void; backToPath(): void; lightPath(id: string): void }
```

`look` is limited to 60 degrees of yaw and 35 of pitch. `zoom` is 0 to 1. Zoom reaching 1 with a star within 6 units focuses it. `travel`, `lookBy` and `zoomBy` cancel a flight, continuing from the camera's present position.

- [ ] **Step 1: Write failing state tests:** limits hold for extreme input; zooming to 1 beside Ibrahim's star focuses `ibrahim`, and with no star within 6 units focuses nobody; `focus` saves `returnTo` and `release` restores it; focusing a second star keeps the first `returnTo`; `travel` during a flight sets `flying` false; `backToPath` zeroes look and zoom; `lightPath('lut')` leaves `litPath` empty and sets a note saying his line is not established.
- [ ] **Step 2:** `npm test`. Expected: FAIL. Implement the state. Expected: PASS.
- [ ] **Step 3: Write failing browser tests** at 1280 x 800 and 390 x 844. Star labels are real buttons named with the person's name, and the sky root exposes `data-t`, `data-focused` and `data-flying`:
  - Home shows Adam's label; scrolling raises `data-t`; scrolling to the end shows Muhammad ﷺ.
  - Search "Moses" then Enter sets `data-focused="musa"`.
  - Each of the 25 rail markers is a named button and focuses its prophet.
  - After dragging, "Back to the path" is visible and restores the view.
  - Selecting the Adnan to Ismail line shows its exact Task 1 note.
  - Wheel input during a flight sets `data-flying="false"`.
- [ ] **Step 4:** Build the scene. Stars are glowing points with instancing for the backdrop (dim, not clickable). Prophet labels show when near; smaller stars' labels show closer in. Muhammad ﷺ is brightest. Lines use the solid and dotted rule, kin lines are dotted, spouses have no line. A dotted line has a tappable midpoint button.
- [ ] **Step 5:** `npm run e2e`. Expected: PASS. Look at screenshots at Adam, Ibrahim and Muhammad ﷺ in both sizes; fix overlapping or unreadable names.
- [ ] **Step 6:** Commit `feat: 3D sky and movement`. **Show the owner and get their reaction before Task 5.**

### Task 5: Verses and videos

**Files:** Create `scripts/fetch-verses.ts`, `src/data/verses.json`, `src/data/videos.json`, `src/data/videos.ts`, `src/lib/youtube.ts`, `src/data/stories/{index,ibrahim}.ts`. Modify `src/data/schema.ts`. Test: `tests/youtube.test.ts`, `tests/stories.test.ts`.

**Interfaces, produces:**

```ts
type Story = { id: string; status: 'draft' | 'reviewed'; reviewer?: string  // reviewer required when reviewed
  meaning?: { text: string; source: Source }; summary: string
  sections: { title: string; body: string; sources: Source[] }[]
  verses: string[]                     // "14:37"
  lessons: string[] }
type Video = { person: string; url: string; title: string; speaker: string }
getStory(id: string): Story | undefined
videosFor(id: string): (Video & { videoId: string })[]
youtubeId(url: string): string | null
verses.json: { edition: { key; title; version }, verses: Record<string, { arabic; translation; footnotes }> }
```

- [ ] **Step 1: Write failing tests:** `youtubeId` returns the 11-character id for `watch?v=ID&t=30s`, `youtu.be/ID`, `shorts/ID` and `embed/ID`, and null for `https://vimeo.com/1`, `https://youtube.com.evil.test/watch?v=ID` and empty text; an invalid video fails with the person id in the message; every story section has a source; every cited verse exists in `verses.json`.
- [ ] **Step 2:** `npm test`. Expected: FAIL.
- [ ] **Step 3:** Write the verse script (`npm run verses`). It collects references from stories and calls `https://quranenc.com/api/v1/translation/aya/english_saheeh/{sura}/{aya}`, and reads the edition title and version from `https://quranenc.com/api/v1/translations/list/en`. Store text exactly as received. On any failure, exit non-zero and leave the existing file untouched. The result is committed so that builds work offline.
- [ ] **Step 4:** Write Ibrahim's story as a draft: early life and the idols, the fire, Hajar and Ismail, the sacrifice, building the Kaaba, his descendants. Confirm every source. Where scholars differ, say so. Leave `videos.json` as `[]`; the owner supplies videos.
- [ ] **Step 5:** `npm run verses`, then `npm test`. Expected: PASS. Commit `feat: verses, videos and first story`.

### Task 6: Story panel

**Files:** Create `src/app/p/[id]/page.tsx`, `src/components/story/{StoryPanel,VerseBlock,VideoCard,SourceList,FamilyLinks}.tsx`. Modify `src/components/sky/CameraRig.tsx`. Test: `e2e/story.spec.ts`.

**Interfaces.** Consumes `getStory`, `videosFor`, `childrenOf`, `neighbours`, `useSky`. Produces a static page for all 71 ids at `/p/<id>/`. The address decides which star is focused, so links, Back and Close agree.

- [ ] **Step 1: Write failing browser tests:**
  - Selecting Ibrahim's star opens `/p/ibrahim/` with name, Arabic, draft label, verse 14:37, sources, and the QuranEnc credit with version.
  - Close returns to `/` at the earlier `data-t` (within 0.01).
  - Opening `/p/khadijah/` directly shows her panel; Close goes to `/` near her star; Back never traps the visitor.
  - A person without a story shows name, relationships and short note, with no empty headings. A prophet without one also says "Full story coming soon".
  - Family links, previous and next move to the right star. Adam has no previous, Muhammad ﷺ no next.
  - With a test video, no request to YouTube happens before the tap; after it, a player of at least 200 x 200 appears with a "Watch on YouTube" link beneath.
  - On a phone the panel fills the height. Escape closes it and focus returns to the star.
  - `/p/nobody/` shows a not-found page linking home.
- [ ] **Step 2:** `npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Build the panel in the spec's section order. Arabic uses `lang="ar" dir="rtl"`. Give each page its own title and description.
- [ ] **Step 4:** `npm run e2e`. Expected: PASS. Commit `feat: story panel`.

### Task 7: List view, fallback and phones

**Files:** Create `src/app/list/page.tsx`, `src/components/ui/FamilyList.tsx`, `src/components/sky/SkyGate.tsx`, `src/lib/quality.ts`. Modify `src/components/sky/{Sky,Backdrop,CameraRig}.tsx`. Test: `tests/quality.test.ts`, `e2e/access.spec.ts`.

**Interfaces, produces:** `qualityFor(d: { width: number; cores: number; memory?: number }): { stars: number; maxPixelRatio: number; glow: boolean }`. `SkyGate` renders the sky when WebGL works, otherwise `FamilyList`.

- [ ] **Step 1: Write failing tests:** a 390-wide device with 4 cores gets fewer stars, a pixel ratio of at most 1.5 and no glow, compared with a 1920-wide one with 12 cores; `/list/` links all 71 people and states in words whether each link is certain; with WebGL disabled, home shows the list; firing `webglcontextlost` shows the list and "The 3D view stopped, so here is the list"; with reduced motion, focusing a star finishes without a flight; keyboard alone can search, open and close a story.
- [ ] **Step 2:** `npm test` and `npm run e2e`. Expected: new tests FAIL.
- [ ] **Step 3:** Implement. Drop quality one step if the average falls below 30 fps for 3 seconds. Pause drawing when the tab is hidden.
- [ ] **Step 4:** Run both again. Expected: PASS. Measure frame rate with 4x CPU slowdown at 390 x 844 and report the number. This is not a substitute for a real phone, which the owner will need to try.
- [ ] **Step 5:** Commit `feat: list view and phone support`.

### Task 8: Launch gate and final check

**Files:** Create `scripts/check-launch.ts`, `README.md`. Test: `tests/check-launch.test.ts`.

**Interfaces, produces:** `launchProblems(people: Person[], stories: Story[]): string[]`, and `npm run check:launch`, which prints problems and exits non-zero if there are any.

- [ ] **Step 1: Write failing tests:** reports each prophet with no story, each `draft` story and each `reviewed` story with no reviewer, by name; returns `[]` when all are complete.
- [ ] **Step 2:** `npm test`. Expected: FAIL. Implement. Expected: PASS.
- [ ] **Step 3:** Write the README in plain language: run the site, add a video, edit a story, refresh verses, mark a story reviewed.
- [ ] **Step 4:** Run unit tests, typecheck, build and browser tests against the built `out/` folder. Expected: PASS. `npm run check:launch` is expected to FAIL now, listing 24 missing stories and Ibrahim's draft.
- [ ] **Step 5:** Commit `feat: launch gate and guide`.
