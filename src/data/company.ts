export const industries = [
  { name: 'Solar and wind', work: 'Foundation holes, soil and resistivity tests', to: '/services/solar-drilling' },
  { name: 'Mining', work: 'Core drilling, blast holes, dewatering wells', to: '/services/mining-drilling' },
  { name: 'Metro and rail', work: 'Boreholes for piers, stations and tunnels', to: '/services/soil-testing' },
  { name: 'Roads and bridges', work: 'CBR, trial pits and bridge boreholes', to: '/services/soil-testing' },
  { name: 'Buildings and factories', work: 'Soil reports and water borewells', to: '/services/soil-testing' },
  { name: 'Oil and gas', work: 'Water wells and soil tests for drill sites', to: '/services/oil-gas-sites' },
  { name: 'Water and farming', work: 'Borewells from site selection to yield test', to: '/services/water-borewells' },
  { name: 'Contractors', work: 'Rigs on rent for your own crew', to: '/rental' },
]

export const steps = [
  { title: 'Share the scope', text: 'Send the location, drawings or tender pages. A rough idea is enough to start.' },
  { title: 'Get a written price', text: 'Method, machine, crew, schedule and price, with what is included and what is not.' },
  { title: 'We mobilise', text: 'Access, utilities and permissions are checked before the rig leaves the yard.' },
  { title: 'Drill and report', text: 'You get progress every day, and the logs and reports at handover.' },
]

export const practice = [
  { title: 'One scope, in writing', text: 'Our offer lists holes, depths, tests, exclusions and assumptions, so you can compare bids line by line.' },
  { title: 'A method for each site', text: 'Machine, crew size, access and daily output are planned before mobilisation.' },
  { title: 'Site rules come first', text: 'We work to your induction, permit and protective equipment rules.' },
  { title: 'Daily progress', text: 'Metres drilled, holes finished, delays and their reasons, sent every working day.' },
  { title: 'Records you can audit', text: 'Logs, photographs and test sheets are tied to each hole number.' },
  { title: 'Ways to engage us', text: 'Per metre, per hole, lump sum or rig on rent, depending on how certain the scope is.' },
]

/**
 * Papers that large companies usually ask a new vendor for.
 * Set have: true only for papers you really hold. Others stay hidden
 * from visitors once review mode is off.
 */
export const vendorPapers = [
  { name: 'Company registration', have: true },
  { name: 'GST and PAN', have: true },
  { name: 'Machine list with ownership papers', have: true },
  { name: 'Work orders and completion certificates', have: true },
  { name: 'Audited accounts', have: true },
  { name: 'Insurance for crew and machines', have: true },
  { name: 'Safety policy and method statement', have: true },
]

export interface Project {
  title: string
  place: string
  year: string
  work: string
  result: string
  /** File in public/projects, e.g. '/projects/solar-site.jpg' */
  photo?: string
}

/** Add real, finished projects only. They appear under the map on the Projects page. */
export const projects: Project[] = []

export const faqs = [
  { q: 'Do you work in every state?', a: 'Yes, we take projects across India. Transport of the rig and crew is shown as a separate line in the price, so you can see its effect.' },
  { q: 'What do you need to give a price?', a: 'The site location, the type of work, and the number and depth of holes if you know them. Drawings, a tender document or an older soil report make the price more exact.' },
  { q: 'Can I rent a rig without your crew?', a: 'Yes. You can take a machine alone or with an operator. Tell us who will run it, because that changes the price and the handover.' },
  { q: 'Can you guarantee water in a borewell?', a: 'No, and nobody honestly can. We study nearby wells and the local geology to choose the best point, and agree before drilling what happens if the yield is low.' },
  { q: 'Which standards do you follow for soil testing?', a: 'The relevant Indian Standards, such as IS 2131 for the standard penetration test, or the specification in your tender.' },
]
