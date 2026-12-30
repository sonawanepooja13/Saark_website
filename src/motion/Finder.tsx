import { useState } from 'react'
import { nameOf } from './products'
import { openProductPage, productHref } from '../lib/route'
import { PRODUCTS } from './catalogue'

type End = { id: string; why: string }
type Ask = { q: string; options: [string, Ask | End][] }
const end = (id: string, why: string): End => ({ id, why })

/** Every answer leads to a product in products.ts. Pump counts follow the brochure specifications. */
const control = (n: string, single: End, multi: End, fixed: End): [string, Ask] => [n, { q: 'How should they run?', options: [['One drive, shared', single], ['Several drives', multi], ['Fixed speed', fixed]] }]
const FIXED = end('fixed-speed-panels', 'Digital pump controller with an LCD. Available for 2, 3 or 4 pumps.')
const UP4 = end('2-pump-single-vfd-panel', 'One drive with a 7-inch HMI. This design is specified for up to 4 pumps.')
const UP6 = end('2-pump-multi-vfd-panel', 'Several pumps on their own drives at once. This design is specified for up to 6 pumps.')
const START: Ask = {
  q: 'What do you need to control?',
  options: [
    ['Water supply pumps', { q: 'How many pumps?', options: [
      control('2', end('2-pump-single-vfd-panel', 'One drive for two pumps, with live pressure on a 7-inch HMI.'), end('2-pump-multi-vfd-panel', 'Both pumps can run together, with live monitoring on a 7-inch HMI.'), FIXED),
      control('3', end('3-pump-single-vfd-panel', 'One drive for three pumps, with an HMI and a selector switch for each pump.'), end('3-pump-multi-vfd-panel', 'Multiple drives for three pumps, in a ventilated enclosure.'), FIXED),
      control('4', UP4, UP6, FIXED),
      ['5 or 6', UP6],
    ] }],
    ['HVAC pumps', { q: 'How many pumps?', options: [
      ['4', end('hvac-4-pump-panel', 'For chilled water and condenser pumps, with onboard data logging.')],
      ['5', end('hvac-5-pump-panel', 'Five-pump multi-VFD panel in a double-door ventilated enclosure.')],
      ['6', end('hvac-6-pump-panel', 'Six-pump multi-VFD panel in a double-door ventilated enclosure.')],
    ] }],
    ['A treatment plant', { q: 'Which kind of plant?', options: [
      ['Sewage (STP)', end('stp-control-panel', 'Fully automatic plant operation with an HMI and process timers.')],
      ['Water (WTP)', end('wtp-control-panel', 'Fully automatic plant operation with an HMI and process timers.')],
      ['Reverse osmosis (RO)', end('ro-iot-panel', 'Manages the raw water and high-pressure pumps, and is IoT ready.')],
    ] }],
    ['Fire pumps', { q: 'What do you need?', options: [
      ['Pump control', end('fire-fighting-panel', 'For electric and diesel fire pumps, with pressure-switch auto-start.')],
      ['Status on laptop and phone', end('fire-bms-integration', 'Connects the fire panel to the SAARK BMS.')],
    ] }],
    ['Tank levels', { q: 'What is the tank like?', options: [
      ['Up to 10 feet deep', end('ultrasonic-level-controller', 'Non-contact, maintenance-free sensing with live volume in litres.')],
      ['Deeper, or with foam or steam', end('hydrostatic-level-controller', 'A submersible sensor that foam and steam do not affect.')],
    ] }],
    ['A whole building', { q: 'Where will you watch it?', options: [
      ['One system for everything', end('building-management-system', 'Water, fire, lifts, generators and more on one platform.')],
      ['In a browser', end('web-dashboard', 'Pumps, tanks and valves, organised by building service.')],
      ['On a phone', end('mobile-application', 'Tank levels, pump status and fault alerts in your hand.')],
    ] }],
  ],
}

/** A few questions that lead to one product, and an enquiry with the answers filled in. */
/** Products an answer can still lead to. */
const leads = (a: Ask | End): string[] => 'q' in a ? [...new Set(a.options.flatMap((o) => leads(o[1])))] : [a.id]
export default function Finder({ onOpenQuote }: { onOpenQuote: (p: { model: string; title: string; note?: string }) => void }) {
  const [picks, setPicks] = useState<number[]>([])
  const asks: Ask[] = [START]
  let found: End | undefined
  for (const k of picks) { const next = asks[asks.length - 1].options[k][1]; if ('q' in next) asks.push(next); else found = next }
  const id = found?.id, left = leads(asks[asks.length - 1])
  const quote = () => onOpenQuote({ model: '3D', title: nameOf(id!), note: picks.map((k, i) => `${asks[i].q} ${asks[i].options[k][0]}`).join('\n') })
  return (
    <section id="find" className="find" aria-labelledby="find-title">
      <div className="find-ask">
        <h2 id="find-title">Find the right product</h2><p>Answer two or three questions and we will point you to it.</p>
        {asks.map((a, i) => (
          <div key={`${i}${picks.slice(0, i)}`} className={`find-q ${i ? '' : 'is-first'}`} role="group" aria-label={a.q}>
            <h3>{a.q}</h3>
            <div>{a.options.map(([n], k) => <button key={n} type="button" aria-pressed={picks[i] === k} onClick={() => setPicks([...picks.slice(0, i), k])}>{!i && <img src={`/motion/stage/${leads(a.options[k][1])[0]}.webp`} alt="" loading="lazy" />}<span>{n}</span></button>)}</div>
          </div>
        ))}
      </div>
      <div className="find-out" data-keep-clear="" aria-live="polite">
        {id ? (
          <div key={id} className="find-card">
            <img src={`/motion/stage/${id}.webp`} alt="" />
            <h3>{PRODUCTS[id].name}</h3><p>{found!.why}</p>
            <div className="row"><a className="btn btn-main" href={productHref(id)} onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); openProductPage(id, e.currentTarget.closest('.find-card')!.querySelector('img')) }}>Open product page</a><button type="button" className="btn" onClick={quote}>Request Quote</button><button type="button" className="link" onClick={() => setPicks([])}>Start again</button></div>
          </div>
        ) : <div className="find-left"><p>{left.length} products can still match</p><ul>{left.map((p) => <li key={p}><img src={`/motion/stage/${p}.webp`} alt="" loading="lazy" /><span>{nameOf(p)}</span></li>)}</ul></div>}
      </div>
    </section>
  )
}
