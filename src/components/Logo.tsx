import { asset, site } from '../config/site'

const files = {
  /** Name only, for small places such as the top bar */
  small: { src: '/logo.svg', width: 1050, height: 240 },
  /** With the machines, for white backgrounds */
  full: { src: '/logo-full.svg', width: 1050, height: 396 },
  /** With the machines, for dark or blue backgrounds */
  light: { src: '/logo-full-light.svg', width: 1050, height: 396 },
}

export function Logo({ kind = 'small' }: { kind?: keyof typeof files }) {
  return <img {...files[kind]} src={asset(files[kind].src)} className={`logo ${kind}`} alt={site.companyName} />
}
