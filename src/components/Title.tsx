import { site } from '../config/site'

export function Title({ children }: { children: string }) {
  return <title>{`${children} | ${site.companyName}`}</title>
}
