/**
 * Everything about the company lives here.
 *
 * reviewMode is on while you work on your computer (npm run dev) and off in the
 * published site. When on, yellow marks show what still needs real details.
 * When off, samples and unconfirmed items are hidden.
 */
export const site = {
  reviewMode: import.meta.env.DEV,

  /** Shown in page titles and WhatsApp messages. Change it here and in index.html. */
  companyName: 'Jay Bhavani Borewell',
  phones: [
    { name: 'Bhavin Chavda', number: '+91 98984 18818' },
    { name: 'Jaydip Vadher', number: '+91 63555 20735' },
  ],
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

/** Address of a file in public/. Needed because the site can live in a subfolder, as on github.io. */
export const asset = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')

export const telLink = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
