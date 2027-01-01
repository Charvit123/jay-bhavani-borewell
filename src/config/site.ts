/**
 * Everything about the company lives here.
 *
 * reviewMode: true  -> yellow marks show what still needs real details.
 * reviewMode: false -> unconfirmed items and sample map dots are hidden.
 *                      Switch to this before going live.
 */
export const site = {
  reviewMode: true,

  /** Shown in page titles and WhatsApp messages. Change it here and in index.html. */
  companyName: 'Jay Bhavani Borewell',
  phones: ['+91 98984 18818', '+91 63555 20735'],
  /** WhatsApp number: digits only, with country code. */
  whatsapp: '919898418818',
  email: 'bhavinchavda096@gmail.com',
  address: 'Rajkot, Gujarat, India',
  gstin: '24AIJPC7130Q1Z3',
}

/**
 * Your track record. Every number here is shown on the home and About us pages.
 * Leave a value as null until you can prove it, because large companies check.
 */
export const record: { label: string; value: string | null }[] = [
  { label: 'Years in drilling', value: null },
  { label: 'People on our crew', value: null },
  { label: 'Rigs and machines we own', value: null },
  { label: 'Projects finished', value: null },
]

/** Real photos of your people, machines and sites. Put the files in public/photos. */
export const photos: { src: string | null; alt: string }[] = [
  { src: null, alt: 'Your team at a site' },
  { src: null, alt: 'Your rig at work' },
  { src: null, alt: 'A finished project' },
]

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
