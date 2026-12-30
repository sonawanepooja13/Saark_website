import * as THREE from 'three'

/** Fonts here match the narrow grotesque printed on the real units. */
const face = (px: number, w = 700) => `${w} ${px}px "Arial Narrow", Arial, "Helvetica Neue", sans-serif`

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')!] as const
}
export function texture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}
/** Text squeezed or stretched to an exact width, as measured on the photograph. */
export function fit(g: CanvasRenderingContext2D, s: string, x: number, y: number, w: number, px: number, color = '#f3f5f5', weight = 700) {
  g.save()
  g.font = face(px, weight)
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.translate(x, y)
  g.scale(w / g.measureText(s).width, 1)
  g.fillText(s, 0, 0)
  g.restore()
}
export function drawMark(g: CanvasRenderingContext2D, x: number, y: number, w: number, dark = '#2f3336') {
  g.save()
  g.translate(x, y)
  g.scale(w / 200, w / 200)
  g.strokeStyle = '#f06a1d'
  g.lineWidth = 15
  g.stroke(new Path2D('M130 8H45a17 17 0 0 0 0 33h55a19 19 0 0 1 14 34H8'))
  g.strokeStyle = dark
  g.lineWidth = 12
  g.stroke(new Path2D('M130 8h68M130 41h68M130 75h68'))
  g.restore()
}
function wifi(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.strokeStyle = g.fillStyle = '#eef2f3'
  g.lineWidth = r * 0.16
  for (const k of [1, 0.68, 0.36]) {
    g.beginPath()
    g.arc(x, y, r * k, -Math.PI * 0.78, -Math.PI * 0.22)
    g.stroke()
  }
  g.beginPath()
  g.arc(x, y - r * 0.02, r * 0.12, 0, 7)
  g.fill()
}
function icon(g: CanvasRenderingContext2D, kind: string, x: number, y: number, r: number) {
  g.save()
  g.translate(x, y)
  g.scale(r, r)
  g.fillStyle = g.strokeStyle = '#f4f6f6'
  if (kind === 'menu') {
    g.lineWidth = 0.13
    g.beginPath()
    for (let i = 0; i <= 64; i++) {
      const a = (i / 64) * Math.PI * 2
      const q = 0.5 + 0.09 * Math.max(-0.6, Math.min(0.6, Math.sin(a * 8) * 1.6))
      g.lineTo(Math.cos(a) * q, Math.sin(a) * q)
    }
    g.closePath()
    g.stroke()
    g.beginPath()
    g.arc(0, 0, 0.2, 0, 7)
    g.stroke()
  } else if (kind === 'enter') {
    g.fill(new Path2D('M.32-.5h.2V.2H-.12V.44L-.56.1-.12-.24V0H.32Z'))
  } else {
    if (kind === 'dec') g.rotate(Math.PI)
    g.fill(new Path2D('M0-.56 .4-.1H.18V.2H-.18V-.1H-.4ZM-.18 .27H.18V.35H-.18ZM-.18 .42H.18V.5H-.18Z'))
  }
  g.restore()
}

export function meterFace() {
  const [c, g] = canvas(1280, 820)
  g.fillStyle = '#121314'
  g.fillRect(0, 0, 1280, 820)
  fit(g, 'ADVANCE HYDROPNEUMATIC NETWORK', 600, 130, 1010, 58)
  wifi(g, 1130, 95, 46)
  g.fillStyle = '#f2581c'
  g.fillRect(0, 270, 1280, 168)
  fit(g, 'ULTRA WIRELESS WATER METER', 640, 358, 1140, 92)
  ;['SENSOR', 'INTERNET', 'BMS'].forEach((s, i) => fit(g, s, 990 - s.length * 3, 530 + i * 84, s.length * 24, 42))
  g.fillStyle = '#eef2f2'
  g.fillRect(1118, 512, 16, 36)
  ;[14, 24, 36].forEach((h, i) => g.fillRect(1104 + i * 16, 634 - h, 10, h))
  ;[0, 1, 2].forEach((i) => { g.beginPath(); g.arc(1100 + i * 24, 698, 9, 0, 7); g.fill() })
  drawMark(g, 90, 545, 170, '#555b5f')
  fit(g, 'SAARK EXPLORATION Pvt. Ltd.', 178, 650, 250, 20, '#e9eeee', 400)
  fit(g, 'UWWM-01', 580, 735, 150, 34, '#eef2f2', 400)
  fit(g, 'WWW.SAARK.IN', 1040, 765, 270, 38)
  return texture(c)
}

/** Face of the SAARK digital pump controller (DPC02), redrawn from the brochure photograph. */
export function drawDpc(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  g.save(); g.translate(x, y); g.scale(w / 600, h / 600)
  g.fillStyle = '#6d757c'; g.fillRect(0, 0, 600, 600)
  fit(g, 'ADVANCE HYDROPNEUMATIC NETWORK', 290, 82, 460, 36)
  wifi(g, 548, 48, 22)
  g.fillStyle = '#23292b'; g.fillRect(148, 132, 304, 112)
  ;['menu', 'dec', 'inc', 'enter'].forEach((k, i) => {
    const cx = 152 + i * 99
    g.fillStyle = '#eef1f1'; g.beginPath(); g.arc(cx, 318, 31, 0, 7); g.fill()
    g.fillStyle = '#101214'; g.beginPath(); g.arc(cx, 318, 28, 0, 7); g.fill()
    icon(g, k, cx, 318, 25)
    fit(g, k.toUpperCase(), cx, 368, k.length * 13, 20)
  })
  g.fillStyle = '#ef4a1f'; g.fillRect(0, 432, 600, 66)
  fit(g, 'DIGITAL PUMP CONTROLLER', 300, 467, 510, 40)
  drawMark(g, 46, 530, 74, '#1b1e20')
  fit(g, 'DPC02', 300, 572, 70, 22, '#eef2f2', 400); fit(g, 'www.saark.in', 500, 572, 126, 22)
  g.restore()
}
export function lcdTexture(lines: [string, string]) {
  const [c, g] = canvas(512, 176)
  g.fillStyle = '#7fc4ea'; g.fillRect(0, 0, 512, 176)
  g.font = '700 58px "Courier New", monospace'; g.fillStyle = '#12304a'; g.textBaseline = 'middle'; g.textAlign = 'center'
  lines.forEach((l, i) => g.fillText(l, 256, 54 + i * 70))
  return texture(c)
}

/** Fine powder-coat texture: soft, irregular grain, tiled. */
let grain: THREE.DataTexture | null = null
export function powder() {
  if (grain) return grain
  const N = 256, h = new Float32Array(N * N)
  let s = 7
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  for (let i = 0; i < h.length; i++) h[i] = rnd()
  for (let k = 0; k < 3; k++) {
    const o = h.slice()
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) h[y * N + x] = (o[y * N + x] * 2 + o[y * N + ((x + 1) % N)] + o[y * N + ((x + N - 1) % N)] + o[((y + 1) % N) * N + x] + o[((y + N - 1) % N) * N + x]) / 6
  }
  const d = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = (h[y * N + ((x + 1) % N)] - h[y * N + x]) * 5, dy = (h[((y + 1) % N) * N + x] - h[y * N + x]) * 5, l = Math.hypot(dx, dy, 1), i = (y * N + x) * 4
    d[i] = (-dx / l * 0.5 + 0.5) * 255; d[i + 1] = (-dy / l * 0.5 + 0.5) * 255; d[i + 2] = (1 / l * 0.5 + 0.5) * 255; d[i + 3] = 255
  }
  grain = new THREE.DataTexture(d, N, N); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(5, 5); grain.generateMipmaps = true
  grain.minFilter = THREE.LinearMipmapLinearFilter; grain.magFilter = THREE.LinearFilter; grain.anisotropy = 4; grain.needsUpdate = true
  return grain
}
