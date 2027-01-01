import { NOT_SURE } from '../data/enquiryOptions'

/** Label and value pairs become lines. Empty and "Not sure" answers are left out. */
export function enquiryMessage(lines: [string, string][]) {
  return lines
    .filter(([, v]) => v.trim() && v !== NOT_SURE)
    .map(([k, v]) => `${k}: ${v.trim()}`)
    .join('\n')
}

export const whatsappLink = (number: string, text: string) =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`

export const mailLink = (email: string, subject: string, text: string) =>
  `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`
