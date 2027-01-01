import { asset, site } from '../config/site'

const files = {
  /** Name only, for the top bar */
  small: { src: '/logo-light.svg', width: 1050, height: 240 },
  /** With the machines, for the footer */
  light: { src: '/logo-full-light.svg', width: 1050, height: 396 },
}

export function Logo({ kind = 'small' }: { kind?: keyof typeof files }) {
  const src = asset(files[kind].src)
  return (
    <span className={`logo ${kind}`}>
      <img {...files[kind]} src={src} alt={site.companyName} />
      <i style={{ maskImage: `url(${src})`, WebkitMaskImage: `url(${src})` }} />
    </span>
  )
}
