import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Face of a drill bit, turned into the round end of the button. */
function Bit({ icon }: { icon: 'arrow' | 'whatsapp' | 'back' }) {
  return (
    <span className="bit" aria-hidden="true">
      <svg className="bit-face" viewBox="-50 -50 100 100">
        <circle r="49" />
        {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M25 0C32 14 30 30 20 44M31 -6C41 8 41 24 33 36" />)}
      </svg>
      <svg className="bit-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {icon === 'whatsapp' ? <path d="M4 20l1.300-4A8 8 0 1 1 8.300 18.900L4 20ZM9 9.500c.5 2.600 2.500 4.600 5.200 5.200l1.300-1.500" /> : <path d={icon === 'back' ? 'M20 12H5M11 6l-6 6 6 6' : 'M4 12h15M13 6l6 6-6 6'} />}
      </svg>
    </span>
  )
}

interface Props { children: ReactNode; to?: string; href?: string; type?: 'button' | 'submit'; value?: string; onClick?: () => void; icon?: 'arrow' | 'whatsapp' | 'back' }

/** The main action of a screen. */
export function Btn({ children, to, href, type = 'button', value, onClick, icon = 'arrow' }: Props) {
  const inner = <><span className="btn-label">{children}</span><Bit icon={icon} /></>
  if (to) return <Link className="btn" to={to} onClick={onClick}>{inner}</Link>
  if (href) return <a className="btn" href={href} target="_blank" rel="noreferrer" onClick={onClick}>{inner}</a>
  return <button className="btn" type={type} value={value} onClick={onClick}>{inner}</button>
}
