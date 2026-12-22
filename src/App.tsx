import { useEffect, useRef, useState, type CSSProperties } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import { me, projects } from './projects'
gsap.registerPlugin(ScrollTrigger, useGSAP)
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches

/** The name. Letters near the pointer stretch, the rest squeeze, and the word always fills the line. */
function Name() {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = box.current!, ls = [...el.children] as HTMLElement[], n = ls.length, w = ls.map(() => 100)
    let px = -1, seen = 0, raf = 0, live = true
    const fit = () => { ls.forEach(l => { l.style.fontVariationSettings = '"wdth" 100' }); el.style.fontSize = '100px'; const sum = ls.reduce((s, l) => s + l.offsetWidth, 0); el.style.fontSize = el.clientWidth / sum * 100 * .985 + 'px' }
    const move = (e: PointerEvent) => { px = (e.clientX - el.getBoundingClientRect().left) / el.clientWidth; seen = performance.now() }
    const loop = (t: number) => {
      if (!live) return; raf = requestAnimationFrame(loop); if (el.getBoundingClientRect().bottom < 0) return
      const p = px >= 0 && t - seen < 2500 ? px : .5 + Math.sin(t / 1900) * .5
      const g = ls.map((_, i) => Math.exp(-(((i + .5) / n - p) ** 2) / .035)), mean = g.reduce((a, b) => a + b) / n
      ls.forEach((l, i) => { w[i] += (Math.min(150, Math.max(50, 100 + (g[i] - mean) * 78)) - w[i]) * .09; l.style.fontVariationSettings = `"wdth" ${w[i].toFixed(1)}` })
      // Glyph widths are not perfectly linear, so correct the remainder
      const sum = ls.reduce((s, l) => s + l.offsetWidth, 0); el.style.setProperty('--fix', String(el.clientWidth / sum))
    }
    document.fonts.load('900 100px "Anybody Variable"').then(() => { if (!live) return; fit(); if (!calm) raf = requestAnimationFrame(loop) })
    const ro = new ResizeObserver(fit); ro.observe(el); addEventListener('pointermove', move)
    return () => { live = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', move) }
  }, [])
  return <div className="name" ref={box} aria-hidden="true">{[...'MANMITH'].map((l, i) => <span key={i}>{l}</span>)}</div>
}

const script = {
  'What does a cleaning cost?': ['A cleaning is ₹1,200 and takes about 40 minutes. Want me to find you a time?', null],
  'Are you open on Sunday?': ['Yes, 10 am to 2 pm on Sundays. Mornings fill up first.', null],
  'Book me for tomorrow at 5': ['Done. Tomorrow at 5:00 pm with Dr. Rao. I will remind you two hours before.', '5:00'],
} as const
type Q = keyof typeof script
function Desk() {
  const [log, setLog] = useState<{ me: boolean; t: string }[]>([{ me: false, t: 'Hi, this is the clinic. How can I help?' }]), [typing, setTyping] = useState(false), [booked, setBooked] = useState(false), [used, setUsed] = useState<Q[]>([])
  const end = useRef<HTMLDivElement>(null), timer = useRef(0)
  useEffect(() => { const b = end.current!; b.scrollTo({ top: b.scrollHeight, behavior: calm ? 'auto' : 'smooth' }) }, [log, typing])
  useEffect(() => () => clearTimeout(timer.current), [])
  const ask = (q: Q) => { setLog(l => [...l, { me: true, t: q }]); setUsed(u => [...u, q]); setTyping(true); timer.current = window.setTimeout(() => { setTyping(false); setLog(l => [...l, { me: false, t: script[q][0] }]); if (script[q][1]) setBooked(true) }, calm ? 0 : 1100) }
  const left = (Object.keys(script) as Q[]).filter(q => !used.includes(q))
  return <section id="desk"><div className="wrap desk"><div><h2>Ask my AI receptionist something</h2><p>I can set this up for a clinic, a salon or an agency. It answers on WhatsApp day and night, and the booking lands in your calendar.</p>
    <div className="day" aria-label="Tomorrow's calendar"><p>Tomorrow</p>{['3:00', '4:00', '5:00', '6:00'].map(h => { const mine = h === '5:00' && booked, busy = h === '4:00'; return <div key={h}><span>{h} pm</span><b className={mine ? 'mine' : busy ? 'busy' : ''}>{mine ? 'New booking, cleaning' : busy ? 'Taken' : 'Free'}</b></div> })}</div></div>
    <div className="phone"><p className="who">Clinic front desk<span>Scripted demo</span></p><div className="chat" ref={end} role="log" aria-live="polite">{log.map((m, i) => <p key={i} className={m.me ? 'mine' : ''}>{m.t}</p>)}{typing && <p className="dots" aria-label="Typing"><i /><i /><i /></p>}</div>
      <div className="asks">{left.map(q => <button key={q} disabled={typing} onClick={() => ask(q)}>{q}</button>)}{!left.length && <button disabled={typing} onClick={() => { setLog(l => l.slice(0, 1)); setUsed([]); setBooked(false) }}>Start again</button>}</div></div></div></section>
}

const needs = ['a website', 'an AI front desk', 'a web app', 'help with an existing product'], whens = ['this month', 'in one to three months', 'when we find the right plan']
function Contact() {
  const [need, setNeed] = useState(needs[0]), [when, setWhen] = useState(whens[0]), [copied, setCopied] = useState('')
  const copy = async () => { try { await navigator.clipboard.writeText(me.email); setCopied('Copied') } catch { setCopied('Select the address above to copy it') } }
  const body = `Hi Manmith,\n\nI need ${need}, ${when}.\n\nAbout my business:\n`
  return <section id="contact"><div className="wrap"><h2>Tell me what you need</h2>
    <p className="brief">I need <label><span className="sr">What you need</span><select id="need" value={need} onChange={e => setNeed(e.target.value)}>{needs.map(n => <option key={n}>{n}</option>)}</select></label> <label><span className="sr">When</span><select id="when" value={when} onChange={e => setWhen(e.target.value)}>{whens.map(n => <option key={n}>{n}</option>)}</select></label></p>
    <div className="row"><a className="btn" href={`mailto:${me.email}?subject=${encodeURIComponent('I need ' + need)}&body=${encodeURIComponent(body)}`}>Write the email</a><button className="btn line" onClick={copy}>Copy my address</button><span role="status">{copied}</span></div>
    <footer><a href={'mailto:' + me.email}>{me.email}</a><a href={me.github}>GitHub</a><a href={me.linkedin}>LinkedIn</a><span>Hyderabad, India</span></footer></div></section>
}

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => { if (calm) return; const l = new Lenis({ anchors: true }); l.on('scroll', ScrollTrigger.update); const f = (t: number) => l.raf(t * 1000); gsap.ticker.add(f); gsap.ticker.lagSmoothing(0); return () => { gsap.ticker.remove(f); l.destroy() } }, [])
  useGSAP(() => {
    if (calm) return
    gsap.from('.name span', { yPercent: 110, duration: 1.1, stagger: .06, ease: 'power4.out' })
    gsap.from('.pitch > *', { y: 30, opacity: 0, duration: .9, stagger: .1, delay: .45, ease: 'power3.out' })
    gsap.utils.toArray<HTMLElement>('.proj').forEach((p, i, all) => {
      gsap.fromTo(p.querySelector('.shots'), { y: 120, rotateX: 14 }, { y: 0, rotateX: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'top top', scrub: true } })
      const s = p.querySelector('.second'); if (s) gsap.fromTo(s, { x: 90, y: 60 }, { x: 0, y: 0, ease: 'none', scrollTrigger: { trigger: p, start: 'top 60%', end: 'top top', scrub: true } })
      if (i < all.length - 1) gsap.to(p.querySelector('.in'), { scale: .93, opacity: .35, ease: 'none', scrollTrigger: { trigger: all[i + 1], start: 'top bottom', end: 'top top', scrub: true } })
    })
    gsap.utils.toArray<HTMLElement>('.offer li').forEach(l => gsap.fromTo(l, { '--p': 0 }, { '--p': 1, duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: l, start: 'top 88%' } }))
  }, { scope: root })
  return <div ref={root}>
    <a className="skip" href="#work">Skip to work</a>
    <header className="nav"><a href="#top">Manmith Gopari</a><nav aria-label="Main"><a href="#work">Work</a><a href="#offer">Services</a><a href="#contact">Contact</a></nav></header>
    <main id="top">
      <section className="hero"><div className="pitch"><h1><span className="sr">Manmith Gopari. </span>I build websites and AI systems that bring businesses customers</h1><div><p>Full stack developer in Hyderabad. I take a project from the first sketch to the live site, and I stay to keep it running.</p><div className="row"><a className="btn" href="#contact">Start a project</a><a className="btn line" href="#work">See the work</a></div></div></div><Name /></section>
      <section id="work" aria-label="Work">{projects.map(p => <article className="proj" key={p.name} style={{ '--b': p.bg, '--i': p.ink } as CSSProperties}><div className="in"><div className="info"><h2>{p.name}</h2><p className="ln">{p.line}</p><ul>{p.points.map(x => <li key={x}>{x}</li>)}</ul><p className="st">{p.stack}{p.concept && '. Concept project'}</p>{(p.live || p.code) && <div className="row">{p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Visit {p.name}</a>}{p.code && <a className="btn line" href={p.code} target="_blank" rel="noreferrer">See the code</a>}</div>}</div>
        <div className="shots"><img src={p.image} width="1440" height="900" alt={`${p.name} home page`} />{p.second && <img className="second" src={p.second} width="1440" height="900" alt={`Another screen of ${p.name}`} />}</div></div></article>)}</section>
      <section id="offer"><div className="wrap offer"><h2>What I can do for you</h2><ul>{[['Websites that sell', 'A fast, custom site with 3D, motion and booking built in. Made to be found, and to turn visitors into enquiries.'], ['AI front desks', 'An assistant that answers calls or WhatsApp, takes bookings, and hands the serious leads to you.'], ['Full web apps', 'Dashboards, marketplaces and internal tools, with payments, logins and the backend behind them.']].map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul></div></section>
      <Desk />
      <section className="proof"><div className="wrap"><h2>Built to hold up</h2><dl><div><dd>500</dd><dt>orders a second in load tests of an event-driven system, with 95% answered in under 200 ms</dt></div><div><dd>85%</dd><dt>answer accuracy from a document Q&amp;A system, on a 50-question test set</dt></div><div><dd>500+</dd><dt>LeetCode problems solved</dt></div></dl><p>By day I am a full stack developer at Macbease Connections, working with React, Node.js, Kafka, Redis and AWS.</p></div></section>
      <Contact />
    </main></div>
}
