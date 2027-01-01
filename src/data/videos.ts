import { z } from 'zod'
import { youtubeId } from '@/lib/youtube'
import { personById } from './people'
import list from './videos.json'

const videoSchema = z.object({ person: z.string(), url: z.string(), title: z.string().min(1), speaker: z.string().min(1) })
export type Video = z.infer<typeof videoSchema> & { videoId: string }

export function parseVideos(raw: unknown): Video[] {
  return z.array(z.unknown()).parse(raw).map((entry, i) => {
    const who = (entry as { person?: string })?.person ?? 'no person given'
    const fail = (why: string) => new Error(`videos.json, entry ${i + 1} (${who}): ${why}`)
    const parsed = videoSchema.safeParse(entry)
    if (!parsed.success) throw fail('needs person, url, title and speaker')
    if (!personById.has(parsed.data.person)) throw fail('this person id does not exist')
    const videoId = youtubeId(parsed.data.url)
    if (!videoId) throw fail(`not a YouTube video link: ${parsed.data.url}`)
    return { ...parsed.data, videoId }
  })
}

// Only the browser tests set DEMO_VIDEO, to check the player without touching the real list.
const demo = process.env.DEMO_VIDEO
  ? [{ person: 'ayyub', url: 'https://youtu.be/aaaaaaaaaaa', title: 'Test video', speaker: 'Test speaker' }]
  : []
const videos = parseVideos([...list, ...demo])

export const videosFor = (id: string) => videos.filter(v => v.person === id)
