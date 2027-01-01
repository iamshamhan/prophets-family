'use client'
import { useState } from 'react'
import type { Video } from '@/data/videos'

export function VideoCard({ video }: { video: Video }) {
  const [playing, setPlaying] = useState(false)
  return (
    <li className="video">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.videoId}?autoplay=1`} title={video.title}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} aria-label={`Play ${video.title}`}>
          <svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true"><path d="M17 12v24l20-12z" fill="currentColor" /></svg>
          <span>Play. The video loads from YouTube.</span>
        </button>
      )}
      <p><strong>{video.title}</strong> {video.speaker}</p>
      <a href={`https://www.youtube.com/watch?v=${video.videoId}`} target="_blank" rel="noopener noreferrer">Watch on YouTube</a>
    </li>
  )
}
