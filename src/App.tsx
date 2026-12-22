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

type Flow = { placed: number; paid: number; told: number }
/** A small model of the order system: each service only reads from its own queue */
function Orders() {
  const [f, setF] = useState<Flow>({ placed: 6, paid: 5, told: 4 }), [up, setUp] = useState(true), [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => { const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting)); io.observe(box.current!); return () => io.disconnect() }, [])
  useEffect(() => {
    if (!seen) return
    const t = setInterval(() => setF(({ placed, paid, told }) => ({ placed: placed + (placed - paid < 24 ? 1 : 0), paid: up ? Math.min(placed, paid + 3) : paid, told: Math.min(paid, told + 3) })), 700)
    return () => clearInterval(t)
  }, [seen, up])
  const wait = f.placed - f.paid, mail = f.paid - f.told
  const queue = (n: number, label: string) => <div className="queue" role="img" aria-label={`${n} waiting for ${label}`}>{Array.from({ length: Math.min(24, n) }, (_, i) => <i key={i} />)}</div>
  return <section id="systems"><div className="wrap"><div className="sys"><h2>Systems that keep going when a part fails</h2><p>I built an order system where services talk through Kafka. If payments go down, orders still come in and wait their turn. Stop the payment service and watch.</p></div>
    <div className="flow" ref={box}>
      <div className="svc"><h3>Orders</h3><b>{f.placed}</b><span>placed</span></div>{queue(wait, 'payment')}
      <div className={up ? 'svc' : 'svc off'}><h3>Payments</h3><b>{f.paid}</b><span>{up ? 'paid' : 'paid, service stopped'}</span></div>{queue(mail, 'notification')}
      <div className="svc"><h3>Notifications</h3><b>{f.told}</b><span>sent</span></div></div>
    <div className="row"><button className="btn dark" onClick={() => setUp(!up)}>{up ? 'Stop payments' : 'Start payments again'}</button><p role="status">{up ? wait > 4 ? 'Payments are back and clearing the queue.' : 'Everything is running.' : 'Payments are down. No order is lost.'}</p></div>
    <p className="note">A simplified simulation. The real project used Node.js, Kafka, Redis, MongoDB and Docker, with retries and a dead-letter queue.</p></div></section>
}

const skills = [['Languages', 'TypeScript, JavaScript, Java, Python, C++'], ['Frontend', 'React, Next.js, Redux, Zustand, Tailwind CSS, GSAP'], ['Backend', 'Node.js, Express, REST APIs, Kafka, Redis, Socket.io'], ['Databases', 'PostgreSQL, MongoDB'], ['Cloud and tools', 'AWS (S3, EC2, SES), Docker, Git, Linux']]
function Experience() {
  return <section id="experience"><div className="wrap"><h2>Experience</h2>
    <article className="job"><div><h3>Full stack developer</h3><p>Macbease Connections<br />November 2025 to now</p></div><ul><li>Build responsive React and TypeScript components used across the product's key pages.</li><li>Develop Node.js, Express and MongoDB services in a microservices architecture.</li><li>Use Kafka for events between services and Redis caching to speed up busy endpoints.</li><li>Added Google sign-in and media storage on AWS S3.</li></ul></article>
    <article className="job"><div><h3>B.Tech, Computer Science</h3><p>Lovely Professional University<br />2022 to 2026</p></div><p>CGPA 8.08.</p></article>
    <h2 className="sk">Skills</h2><dl className="skills">{skills.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl></div></section>
}

const needs = ['a full-time role', 'a freelance project', 'a contract role', 'a question'], whens = ['to start right away', 'to start in the next three months', 'with no fixed date']
function Contact() {
  const [need, setNeed] = useState(needs[0]), [when, setWhen] = useState(whens[0]), [copied, setCopied] = useState('')
  const copy = async () => { try { await navigator.clipboard.writeText(me.email); setCopied('Copied') } catch { setCopied('Select the address above to copy it') } }
  const body = `Hi Manmith,\n\nI have ${need}, ${when}.\n\nDetails:\n`
  return <section id="contact"><div className="wrap"><h2>Let's talk</h2>
    <p className="brief">I have <label><span className="sr">What you have</span><select id="need" value={need} onChange={e => setNeed(e.target.value)}>{needs.map(n => <option key={n}>{n}</option>)}</select></label> <label><span className="sr">When</span><select id="when" value={when} onChange={e => setWhen(e.target.value)}>{whens.map(n => <option key={n}>{n}</option>)}</select></label></p>
    <div className="row"><a className="btn" href={`mailto:${me.email}?subject=${encodeURIComponent('I have ' + need)}&body=${encodeURIComponent(body)}`}>Write the email</a><button className="btn line" onClick={copy}>Copy my address</button><span role="status">{copied}</span></div>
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
    <header className="nav"><a href="#top">Manmith Gopari</a><nav aria-label="Main"><a href="#work">Work</a><a href="#experience">Experience</a><a href="#offer">Hire me</a><a href="#contact">Contact</a></nav></header>
    <main id="top">
      <section className="hero"><div className="pitch"><h1><span className="sr">Manmith Gopari. </span>Software developer building web products end to end</h1><div><p>I work across React interfaces, Node.js services and the data behind them. Based in Hyderabad, open to full-time roles and freelance projects.</p><div className="row"><a className="btn" href="#work">See my work</a><a className="btn line" href="#contact">Get in touch</a></div></div></div><Name /></section>
      <section id="work" aria-label="Work">{projects.map(p => <article className="proj" key={p.name} style={{ '--b': p.bg, '--i': p.ink } as CSSProperties}><div className="in"><div className="info"><h2>{p.name}</h2><p className="ln">{p.line}</p><ul>{p.points.map(x => <li key={x}>{x}</li>)}</ul><p className="st">{p.stack}{p.concept && '. Concept project'}</p>{(p.live || p.code) && <div className="row">{p.live && <a className="btn" href={p.live} target="_blank" rel="noreferrer">Visit {p.name}</a>}{p.code && <a className="btn line" href={p.code} target="_blank" rel="noreferrer">See the code</a>}</div>}</div>
        <div className="shots"><img src={p.image} width="1440" height="900" alt={`${p.name} home page`} />{p.second && <img className="second" src={p.second} width="1440" height="900" alt={`Another screen of ${p.name}`} />}</div></div></article>)}</section>
      <Experience />
      <Orders />
      <section className="proof"><div className="wrap"><h2>Measured results</h2><dl><div><dd>500</dd><dt>orders a second in load tests of an event-driven system, with 95% answered in under 200 ms</dt></div><div><dd>85%</dd><dt>answer accuracy from a document Q&amp;A system, on a 50-question test set</dt></div><div><dd>500+</dd><dt>LeetCode problems solved</dt></div></dl></div></section>
      <section id="offer"><div className="wrap offer"><h2>Two ways to work with me</h2><ul>{[['Join your team', 'Software developer or full stack roles in Hyderabad, Bengaluru or remote within India. I already build shared services and interfaces with a product team.'], ['Build your project', 'Business websites, web apps, dashboards and APIs. One person from first plan to launch, with clean code you own.']].map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ul></div></section>
      <Contact />
    </main></div>
}
