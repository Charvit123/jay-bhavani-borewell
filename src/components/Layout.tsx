import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site, telLink } from '../config/site'
import { services } from '../data/services'
import { setMarker } from '../lib/stage'
import { world } from '../world/handle'
import { Btn } from './Btn'
import { MotionButton } from './Clip'
import { Intro } from './Intro'
import { Kinetic } from './Kinetic'
import { Logo } from './Logo'
import { Offline } from './Notices'
import { WhatsAppShortcut } from './WhatsApp'

const links = [
  ['/services', 'Services', 'water'],
  ['/rental', 'Rental', 'rig'],
  ['/projects', 'Projects', 'india'],
  ['/about', 'About us', 'basalt'],
  ['/company', 'For companies', 'papers'],
  ['/contact', 'Enquiry', 'capsule'],
]

/** Marks parts as arrived once they come into view. New parts are picked up as pages change. */
function useArrivals() {
  useEffect(() => {
    const io = new IntersectionObserver((seen) => seen.forEach((e) => {
      if (!e.isIntersecting) return
      e.target.classList.add('in')
      io.unobserve(e.target)
    }), { rootMargin: '0px 0px -12% 0px' })
    const find = () => document.querySelectorAll('[data-in]:not(.in)').forEach((el) => io.observe(el))
    find()
    const mo = new MutationObserver(find)
    mo.observe(document.getElementById('root')!, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect() }
  }, [])
}

/** Every click on a control sends a shockwave through the world. */
function useShockwaves() {
  useEffect(() => {
    const hit = (e: PointerEvent) => {
      const on = (e.target as Element).closest?.('a, button, label, summary')
      if (on) world.current?.pulse(e.clientX, e.clientY, 0.8)
    }
    window.addEventListener('pointerdown', hit, { passive: true })
    return () => window.removeEventListener('pointerdown', hit)
  }, [])
}

export function Layout() {
  const { pathname, hash } = useLocation()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const enquiry = pathname === '/contact'
  useArrivals()
  useShockwaves()

  useEffect(() => { world.current?.travel() }, [pathname])

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  useEffect(() => {
    document.documentElement.classList.toggle('locked', open)
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpenAt(null)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('keydown', esc)
      world.current?.show(null)
    }
  }, [open])

  return (
    <>
      <Intro />
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="brand" onClick={() => setOpenAt(null)}><Logo /></Link>
          <button className={open ? 'menu open' : 'menu'} aria-expanded={open} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpenAt(open ? null : pathname)}><i /><i /></button>
          <nav id="nav" className={open ? 'nav open' : 'nav'} aria-label="Main">
            {links.map(([to, label, shape], i) => (
              <NavLink key={to} to={to} style={{ transitionDelay: open ? `${80 + i * 45}ms` : undefined }} onClick={() => setOpenAt(null)}
                onPointerEnter={() => open && world.current?.show(shape)} onFocus={() => open && world.current?.show(shape)}>{label}</NavLink>
            ))}
            <div className="nav-foot">
              {site.phones.map((p) => <a key={p.number} href={telLink(p.number)}>{p.number}<small>{p.name}</small></a>)}
              <span>{site.address}</span>
            </div>
          </nav>
        </div>
      </header>
      <div className="string" ref={setMarker} aria-hidden="true"><i /><b /></div>
      {site.reviewMode && <p className="review-bar">Draft. Yellow marks need your details. Visitors do not see them.</p>}
      <main id="main" tabIndex={-1} key={pathname}><Outlet /></main>
      <footer className="foot" data-beat="sea">
        <div className="wrap">
          {!enquiry && (
            <div className="foot-cta">
              <Kinetic>Tell us what you want to build. We’ll start with the ground.</Kinetic>
              <Btn to="/contact">Start an enquiry</Btn>
            </div>
          )}
        </div>
        {/* A solid plate, so that no point of light runs behind the links */}
        <div className="foot-base"><div className="wrap">
          <div className="foot-in">
            <Link to="/" className="brand"><Logo kind="light" /></Link>
            <nav aria-label="Services">{services.map((s) => <Link key={s.slug} to={`/services/${s.slug}`}>{s.name}</Link>)}</nav>
            <nav aria-label="Company">{links.slice(1).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
            <address>
              {site.phones.map((p) => <a key={p.number} href={telLink(p.number)}>{p.number}<small>{p.name}</small></a>)}
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <span>{site.address}</span>
              <span>GSTIN {site.gstin}</span>
            </address>
          </div>
          <div className="foot-end">
            <p>The moving scenes on this site are 3D visualisations, not photographs of our sites.</p>
            <MotionButton className="text-btn" text />
          </div>
        </div></div>
      </footer>
      {!enquiry && <WhatsAppShortcut />}
      <Offline />
    </>
  )
}
