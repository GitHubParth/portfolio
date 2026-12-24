/**
 * The site's one gesture: a surface cracks along a jagged line and tears open
 * in square cells. The front page does it in WebGL; this is the same idea for
 * panels and page changes, on a plain canvas.
 */
const hash = (x: number, y: number) => Math.abs(Math.sin(x * 127.1 + y * 311.7) * 43758.5453) % 1

export function fit(cv: HTMLCanvasElement) {
  const w = cv.clientWidth, h = cv.clientHeight
  if (cv.width !== w || cv.height !== h) {
    cv.width = w
    cv.height = h
  }
  return [w, h] as const
}

/** Paint the cells still closed at progress `p` (0 closed, 1 open). `fill` turns it round: cells arrive instead. */
export function paintRift(cv: HTMLCanvasElement, p: number, colour: string, edge: string, cell: number, fill = false, seed = 0) {
  const c = cv.getContext('2d')
  const [w, h] = fit(cv)
  if (!c || !w) return
  c.clearRect(0, 0, w, h)
  if (p <= 0 && !fill) {
    c.fillStyle = colour
    c.fillRect(0, 0, w, h)
    return
  }
  const open = p * 1.12 - 0.02
  const rows = Math.ceil(h / cell), cols = Math.ceil(w / cell)
  for (let y = 0; y < rows; y++) {
    const crack = cols * (0.5 + (hash(Math.floor(y / 4), 3 + seed) - 0.5) * 0.3 + (hash(y, 9 + seed) - 0.5) * 0.1)
    for (let x = 0; x < cols; x++) {
      const v = (Math.abs(x - crack) / (cols * 0.66)) * 0.74 + hash(x + seed, y) * 0.16 + hash(Math.floor(x / 3), Math.floor(y / 3) + 7) * 0.1
      const isOpen = v < open
      const isEdge = p > 0.3 && p < 0.98 && v <= open && v > open - 0.04
      if (isEdge) c.fillStyle = edge
      else if (isOpen === fill) c.fillStyle = colour
      else continue
      c.fillRect(x * cell, y * cell, cell, cell)
    }
  }
}
