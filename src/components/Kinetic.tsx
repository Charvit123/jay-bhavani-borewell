import { Fragment, type CSSProperties } from 'react'

const words = (text: string) => text.split(' ').map((w, i) => (
  <Fragment key={i}>{i > 0 && ' '}<span className="w" style={{ '--i': i } as CSSProperties}><span>{w}</span></span></Fragment>
))

/** Headline that arrives word by word, from narrow to wide. */
export function Kinetic({ as: Tag = 'h2', children, id }: { as?: 'h1' | 'h2' | 'h3'; children: string; id?: string }) {
  return <Tag className="kin" data-in id={id}>{words(children)}</Tag>
}

/** Statement whose words light up as the visitor scrolls. */
export function LightUp({ children }: { children: string }) {
  const n = children.split(' ').length
  return <h2 className="light" data-p style={{ '--n': n } as CSSProperties}>{words(children)}</h2>
}
