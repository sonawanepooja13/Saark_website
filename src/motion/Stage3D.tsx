import { Suspense, lazy, useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { panelOf, Guard, quality, useMode, useSeen, type Quality } from './studio/core'
import { makeRig } from './product/rig'
import { nameOf } from './products'

const Scene = lazy(() => import('./product/Viewer3D'))
const I = ({ d }: { d: string }) => <svg viewBox="0 0 20 20" aria-hidden="true"><path d={d} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
export const still = (id: string, dark = false) => `/motion/stage/${dark ? 'dark/' : ''}${id}.webp`

/**
 * A product to turn, open and inspect. The 3D code loads when the stage comes near, with a still picture in its place until then.
 * Another `id` changes the product on the same canvas: the camera moves in, the light goes down, and the next product is lit.
 */
export default function Stage3D({ id, dark = false }: { id: string; dark?: boolean }) {
  const box = useRef<HTMLDivElement>(null), drag = useRef<{ x: number; y: number } | null>(null)
  const [shown, setShown] = useState(id), [veil, setVeil] = useState(false), first = useRef(true)
  const rig = useMemo(() => { const r = makeRig(shown, { dark }); r.frame.centred = true; return r }, [shown, dark])
  const [mode, fail] = useMode(), [q, setQ] = useState<Quality>(), [ready, setReady] = useState(false)
  const [open, setOpen] = useState(false), [spot, setSpot] = useState(-1), [full, setFull] = useState(false), [used, setUsed] = useState(false)
  const near = useSeen(box, '400px 0px'), seen = useSeen(box), [mount, setMount] = useState(false)
  const door = !!panelOf(shown)
  // The canvas is released a few seconds after the visitor has moved well away from it.
  useEffect(() => { if (near) { setMount(true); return } const t = setTimeout(() => { setMount(false); setReady(false); first.current = true }, 5000); return () => clearTimeout(t) }, [near])
  useEffect(() => {
    if (id === shown) { setVeil(false); return }
    if (!ready) { setShown(id); setSpot(-1); setOpen(false); return }
    rig.exit(); setVeil(true); setSpot(-1)
    const t = setTimeout(() => { setShown(id); setOpen(false) }, 340); return () => clearTimeout(t)
  }, [id, shown]) // eslint-disable-line
  useEffect(() => {
    setQ(quality())
    const el = box.current!, fit = () => { const r = el.getBoundingClientRect(); if (r.height) rig.frame.aspect = r.width / r.height; dispatchEvent(new Event('saark:draw')) }
    const ro = new ResizeObserver(fit); ro.observe(el); fit()
    const fs = () => setFull(document.fullscreenElement === el); document.addEventListener('fullscreenchange', fs)
    return () => { ro.disconnect(); document.removeEventListener('fullscreenchange', fs) }
  }, [rig])
  useEffect(() => { if (!ready) return; rig.play(setOpen, first.current ? undefined : 1.5); first.current = false; return rig.stop }, [ready, rig])

  const act = (run: () => void) => () => { setUsed(true); run() }
  const setDoor = (v: boolean) => { rig.setDoor(v); setOpen(v); setSpot(-1) }
  const face = (yaw: number) => { setDoor(false); rig.go({ yaw, pitch: 0.05, zoom: 1, ox: 0, oy: 0 }) }
  const down = (e: PointerEvent) => { if (e.button) return; setUsed(true); drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e: PointerEvent) => {
    const d = drag.current; if (!d) return
    const w = box.current!.clientWidth
    rig.go({ yaw: rig.goal.yaw - ((e.clientX - d.x) / w) * 2.6, pitch: rig.goal.pitch + (e.pointerType === 'mouse' ? ((e.clientY - d.y) / w) * 1.4 : 0) })
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const up = () => { drag.current = null }
  const s = rig.spots[spot], live = mode === 'full'
  return (
    <div ref={box} className={`s3d ${full ? 'is-full' : ''} ${dark ? 'is-dark' : ''}`} role="group" aria-label={`3D model: ${nameOf(shown)}`} data-keep-clear="">
      <div className={`s3d-gl ${veil ? 'is-veil' : ''}`} aria-hidden="true">
        {live && q && mount && <Guard onFail={fail}><Suspense fallback={null}><Scene id={shown} rig={rig} q={q} live={seen} box={box} onReady={() => setReady(true)} /></Suspense></Guard>}
        <img key={shown} className={`s3d-still ${ready ? 'is-off' : ''}`} src={still(shown, dark)} alt="" />
      </div>
      {live && <>
        <div className="s3d-drag" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        <div className="pins" key={shown}>{rig.spots.map((x, i) => <button key={x.name} type="button" data-pin={i} hidden className={spot === i ? 'is-on' : ''} aria-label={x.name} onClick={act(() => { setSpot(i); rig.focus(x) })}><i /><span>{x.name}</span></button>)}</div>
        {!ready && <p className="s3d-hint" role="status">Loading 3D model</p>}
        {ready && !used && <p className="s3d-hint">Drag to rotate. Select a dot for details.</p>}
        {s && <div className="pin-card" role="status"><b>{s.name}</b><p>{s.text.replace(' See the specifications below.', '')}</p><button type="button" aria-label="Close" onClick={() => { setSpot(-1); rig.go({ zoom: 1, ox: 0, oy: 0 }) }}><I d="M5 5l10 10M15 5L5 15" /></button></div>}
        <div className="tools" role="toolbar" aria-label="Inspect the product">
          <button type="button" onClick={act(() => face(0))}>Front</button><button type="button" onClick={act(() => face(-1.15))}>Side</button>
          {door && <button type="button" className="tools-door" aria-pressed={open} onClick={act(() => { setDoor(!open); rig.go({ yaw: open ? -0.35 : 0.25, zoom: 1, ox: 0, oy: 0 }) })}>{open ? 'Close door' : 'Open door'}</button>}
          <span className="tools-i">
            <button type="button" aria-label="Zoom in" onClick={act(() => rig.zoom(0.78))}><I d="M10 4v12M4 10h12" /></button><button type="button" aria-label="Zoom out" onClick={act(() => rig.zoom(1.28))}><I d="M4 10h12" /></button>
            <button type="button" aria-label="Reset view" onClick={act(() => { rig.reset(); setOpen(false); setSpot(-1) })}><I d="M4 9a6.5 6.5 0 1 1 1.6 5.2M4 4.5V9h4.5" /></button>
            {document.fullscreenEnabled && <button type="button" aria-label={full ? 'Exit full screen' : 'Full screen'} onClick={act(() => { if (document.fullscreenElement) void document.exitFullscreen(); else box.current!.requestFullscreen().catch(() => {}) })}><I d={full ? 'M8 3v5H3M12 3v5h5M8 17v-5H3M12 17v-5h5' : 'M3 8V3h5M17 8V3h-5M3 12v5h5M17 12v5h-5'} /></button>}
          </span>
        </div>
      </>}
    </div>
  )
}
