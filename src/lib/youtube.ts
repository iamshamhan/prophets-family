const HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com'])

/** The video id from any usual kind of YouTube link, or null. */
export function youtubeId(link: string): string | null {
  let url: URL
  try { url = new URL(link.trim()) } catch { return null }
  if (!/^https?:$/.test(url.protocol)) return null
  const parts = url.pathname.split('/').filter(Boolean)
  let id: string | null | undefined
  if (url.hostname === 'youtu.be') id = parts[0]
  else if (HOSTS.has(url.hostname)) {
    if (parts[0] === 'watch') id = url.searchParams.get('v')
    else if (['shorts', 'embed', 'live'].includes(parts[0])) id = parts[1]
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null
}
