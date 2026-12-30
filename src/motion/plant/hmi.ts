import type { Sim } from './sim'

/** SAARK's own HMI pump page with simulated values written into its dial and pump labels. */
export class LiveHmi {
  c = document.createElement('canvas'); img = new Image(); last = ''
  constructor(public n: number) {
    this.c.width = 640; this.c.height = 358
    this.img.onload = () => { this.last = '' }; this.img.src = '/motion/intro/hmi.webp'
  }
  draw(s: Sim) {
    const run = s.pumps.map((p) => p > 0.05), key = `${s.bar.toFixed(1)}${run.join()}${this.img.complete}`
    if (key === this.last || !this.img.naturalWidth) return false
    this.last = key
    const g = this.c.getContext('2d')!; g.drawImage(this.img, 0, 0)
    // pumps: keep as many as this panel controls
    g.fillStyle = '#bcdcf5'
    const n = Math.min(4, this.n), xs = [64, 171, 278, 385]
    if (n < 4) g.fillRect(xs[n] - 50, 85, xs[3] + 45 - (xs[n] - 50), 235)
    for (let i = 0; i < n; i++) { g.fillStyle = '#bcdcf5'; g.fillRect(xs[i] - 40, 288, 80, 30); g.font = '700 26px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = run[i] ? '#0b7a3b' : '#1d3f78'; g.fillText(run[i] ? 'ON' : 'OFF', xs[i], 303) }
    // dial: marks on the real page run 0, 2.0, 2.5, 3.0, 10 around the face
    const P: [number, number][] = [[0, 160], [2, 214], [2.5, 270], [3, 326], [10, 390]], v = Math.max(0, Math.min(10, s.bar))
    let a = 160; for (let i = 0; i < 4; i++) if (v >= P[i][0]) a = P[i][1] + ((v - P[i][0]) / (P[i + 1][0] - P[i][0])) * (P[i + 1][1] - P[i][1])
    const cx = 555, cy = 120, r = (a * Math.PI) / 180
    g.fillStyle = '#e4f3ec'; g.beginPath(); g.arc(cx, cy, 33, 0, 7); g.fill(); g.fillRect(cx - 34, cy + 40, 68, 42); g.beginPath(); g.moveTo(cx - 60, cy + 14); g.lineTo(cx - 10, cy - 8); g.lineTo(cx - 10, cy + 12); g.lineTo(cx - 56, cy + 30); g.fill()
    g.strokeStyle = '#d7263d'; g.lineWidth = 4; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(r) * 42, cy + Math.sin(r) * 42); g.stroke()
    g.fillStyle = '#333b41'; g.beginPath(); g.arc(cx, cy, 9, 0, 7); g.fill(); g.font = '700 24px Arial'; g.fillStyle = '#17212b'; g.textAlign = 'center'; g.fillText(v.toFixed(1), cx - 2, cy + 62)
    return true
  }
}
