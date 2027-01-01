import { parseVideos } from '@/data/videos'
import { youtubeId } from '@/lib/youtube'

const ID = 'dQw4w9WgXcQ'
test.each([`https://www.youtube.com/watch?v=${ID}&t=30s`, `https://youtu.be/${ID}?si=x`, `https://youtube.com/shorts/${ID}`, `https://www.youtube.com/embed/${ID}`, ` https://m.youtube.com/watch?v=${ID} `])(
  'reads %s', url => expect(youtubeId(url)).toBe(ID))
test.each(['https://vimeo.com/1', `https://youtube.com.evil.test/watch?v=${ID}`, '', 'https://youtube.com/watch?v=short', `javascript:${ID}`])(
  'refuses %s', url => expect(youtubeId(url)).toBeNull())
test('a bad entry names the person', () => {
  const v = { person: 'musa', url: 'https://vimeo.com/1', title: 't', speaker: 's' }
  expect(() => parseVideos([v])).toThrow(/musa/)
  expect(() => parseVideos([{ ...v, person: 'mosa', url: `https://youtu.be/${ID}` }])).toThrow(/mosa.*does not exist/)
  expect(() => parseVideos([{ person: 'musa' }])).toThrow(/musa/)
})
