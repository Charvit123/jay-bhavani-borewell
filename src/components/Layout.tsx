import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site, telLink } from '../config/site'
import { services } from '../data/services'
import { MotionButton } from './Clip'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { WhatsAppShortcut } from './WhatsApp'

const links = [
  ['/services', 'Services'],
  ['/rental', 'Rental'],
  ['/projects', 'Projects'],
  ['/about', 'About us'],
  ['/company', 'For companies'],
  ['/contact', 'Enquiry'],
]

export function Layout() {
  const { pathname, hash } = useLocation()
  const [openAt, setOpenAt] = useState<string | null>(null)
  const open = openAt === pathname
  const enquiry = pathname === '/contact'

  useEffect(() => {
    const target = hash && document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [pathname, hash])

  useEffect(() => {
    document.documentElement.classList.toggle('locked', open)
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpenAt(null)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap top-in">
          <Link to="/" className="brand" onClick={() => setOpenAt(null)}><Logo /></Link>
          <button className={open ? 'menu open' : 'menu'} aria-expanded={open} aria-controls="nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpenAt(open ? null : pathname)}><i /><i /></button>
          <nav id="nav" className={open ? 'nav open' : 'nav'} aria-label="Main">
            {links.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setOpenAt(null)}>{label}</NavLink>)}
            <div className="nav-foot">
              {site.phones.map((p) => <a key={p} href={telLink(p)}>{p}</a>)}
              <span>{site.address}</span>
            </div>
          </nav>
        </div>
      </header>
      {site.reviewMode && <p className="review-bar">Draft. Yellow marks need your details.</p>}
      <main id="main" tabIndex={-1}><Outlet /></main>
      <footer className="foot">
        <div className="wrap">
          {!enquiry && (
            <div className="foot-cta">
              <h2>Tell us what you want to build. We’ll start with the ground.</h2>
              <Link to="/contact" className="btn">Start an enquiry<Icon name="arrow" /></Link>
            </div>
          )}
          <div className="foot-in">
            <Link to="/" className="brand"><Logo kind="light" /></Link>
            <nav aria-label="Services">{services.map((s) => <Link key={s.slug} to={`/services/${s.slug}`}>{s.name}</Link>)}</nav>
            <nav aria-label="Company">{links.slice(1).map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}</nav>
            <address>
              {site.phones.map((p) => <a key={p} href={telLink(p)}>{p}</a>)}
              <a href={`mailto:${site.email}`}>{site.email}</a>
              <span>{site.address}</span>
              <span>GSTIN {site.gstin}</span>
            </address>
          </div>
          <div className="foot-end">
            <p>The moving scenes on this site are 3D visualisations, not photographs of our sites.</p>
            <MotionButton className="text-btn" text />
          </div>
        </div>
      </footer>
      {!enquiry && <WhatsAppShortcut />}
    </>
  )
}
