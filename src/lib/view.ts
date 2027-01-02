import { HEIGHT, HOUSEHOLD } from './layout'

/** The screen, in CSS pixels. */
export type Frame = { w: number; h: number }
export type Place = { x: number; t: number; zoom: number }

export const FOV = 50
const HALF_TAN = Math.tan((FOV * Math.PI) / 360)

/** Past the last step, zooming opens the story of the star in view. */
export const MAX_ZOOM = 3.4

// The whole tree, with room for the names at its edges.
const BOX = { left: -17, right: 17, bottom: HEIGHT - 4.2, top: 2.1 }
const WIDTH = BOX.right - BOX.left
const TALL = BOX.top - BOX.bottom
// The household of Muhammad ﷺ stands below him, and only comes into reach when closer in.
const BELOW = HOUSEHOLD - 1

/** Strips of the screen kept for the header, the title and the dock. */
const insets = ({ w, h }: Frame) =>
  h <= 520 ? { top: 62, bottom: 3, side: 10 } : w <= 700 ? { top: h < 700 ? 64 : 92, bottom: 76, side: 4 } : { top: 82, bottom: 20, side: 50 }

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

/** How the tree fits this screen. `stretch` fills the width of the screen, so names have room. */
export function fit(frame: Frame) {
  const edge = insets(frame)
  const w = Math.max(1, frame.w - 2 * edge.side)
  const h = Math.max(1, frame.h - edge.top - edge.bottom)
  const widest = frame.h <= 520 ? 2.9 : 1.35
  const stretch = Math.max(0.8, Math.min(w / h, widest) / (WIDTH / TALL))
  const whole = Math.min(h / TALL, w / (WIDTH * stretch))
  // Apart from the whole tree, each step is about the same size on every screen.
  const steps = [whole, Math.min(whole * 2.6, Math.max(whole * 1.5, 24)), Math.max(whole * 3, 54), Math.max(whole * 6, 105)]
  return { w, h, stretch, whole, steps, drop: (edge.top - edge.bottom) / 2 }
}

/** Pixels for one unit of the tree. */
export const scaleAt = (frame: Frame, zoom: number) => {
  const { steps } = fit(frame)
  const i = Math.min(2, Math.max(0, Math.floor(zoom)))
  return steps[i] * (steps[i + 1] / steps[i]) ** (zoom - i)
}

/** How much more zoom makes things this many times bigger. */
export const zoomFor = (frame: Frame, zoom: number, times: number) => {
  const { steps } = fit(frame)
  const i = Math.min(2, Math.floor(zoom))
  return Math.log(times) / Math.log(steps[i + 1] / steps[i])
}

export const distanceAt = (frame: Frame, scale: number) => frame.h / (2 * HALF_TAN * scale)

/** Keeps the tree in view: fixed in the middle when it is seen whole, free to move when closer. */
export function keepInView(frame: Frame, { x, t, zoom }: Place): Place {
  const { w, h, stretch } = fit(frame)
  const scale = scaleAt(frame, zoom)
  // How far past the edge the view may go: enough to bring the outermost people well in from the side.
  const free = (size: number, view: number, past: number) => Math.max(0, size / 2 - (view / 2) * (1 - past * Math.min(1, zoom)))
  const fx = zoom ? free(WIDTH, w / scale / stretch, 0.8) : 0
  const below = BELOW * Math.min(1, zoom)
  const middle = (BOX.top + BOX.bottom - below) / 2
  const fy = zoom ? free(TALL + below, h / scale, 0.5) : 0
  return { x: fx ? clamp(x, -fx, fx) : 0, t: clamp(t * HEIGHT, middle - fy, middle + fy) / HEIGHT, zoom }
}

/** Zoom while the point under the finger or mouse stays where it is. `at` is in screen pixels. */
export function zoomAround(frame: Frame, place: Place, zoom: number, at?: { x: number; y: number }): Place {
  if (!at) return keepInView(frame, { ...place, zoom })
  const { stretch, drop } = fit(frame)
  const change = 1 / scaleAt(frame, place.zoom) - 1 / scaleAt(frame, zoom)
  const px = at.x - frame.w / 2
  const py = at.y - frame.h / 2 - drop
  return keepInView(frame, { x: place.x + (px * change) / stretch, t: place.t - (py * change) / HEIGHT, zoom })
}
