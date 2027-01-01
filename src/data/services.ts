export type Clip = 'hero' | 'solar' | 'mining' | 'water' | 'soil' | 'rental'

export interface Service {
  slug: string
  name: string
  headline: string
  summary: string
  clip: Clip
  /** Shape in the 3D world, see src/world/shapes.ts */
  shape: string
  clipText: string
  facts: [string, string][]
  scope: { title: string; text: string }[]
  tests?: { name: string; code: string; use: string }[]
  receive: string[]
  needFromYou: string[]
}

/** Typical figures. Check them against your own work before going live. */
export const services: Service[] = [
  {
    slug: 'water-borewells',
    shape: 'water',
    name: 'Water borewells',
    headline: 'Water, from first metre to first flow.',
    summary: 'Borewells for factories, townships, farms and project sites, drilled by the method your ground needs.',
    clip: 'water',
    clipText: 'Visualisation: clear water pours from a borewell pipe into a tank, with the drilling rig behind it',
    facts: [['Typical depth', '60 to 300 m'], ['Ground', 'River soil to granite'], ['For', 'Industry, housing and farms']],
    scope: [
      { title: 'Site selection', text: 'Nearby wells, local geology and a resistivity survey where useful. It improves the odds, but no survey can promise water.' },
      { title: 'Drilling and casing', text: 'DTH hammer in rock. Rotary drilling with screens and gravel pack in sand and clay.' },
      { title: 'Flushing and yield test', text: 'Cleaned until the water runs clear, then tested so that the pump matches the well.' },
      { title: 'Safe finish', text: 'Cement platform, bolted cap and filled mud pits before we leave.' },
    ],
    receive: ['Strata and casing record', 'Yield test result', 'Pump size recommendation'],
    needFromYou: ['Site location and photos of the approach', 'Water needed per day', 'Groundwater permission where it applies'],
  },
  {
    slug: 'soil-testing',
    shape: 'soil',
    name: 'Soil testing',
    headline: 'Build on facts about the ground.',
    summary: 'Boreholes, field tests and laboratory reports for buildings, metro lines, roads, bridges and plants.',
    clip: 'soil',
    clipText: 'Visualisation: a hammer on a tripod drives a soil sampler beside a metro viaduct, with samples laid out on a bench',
    facts: [['Typical depth', '2 to 40 m'], ['Ground', 'Soil and rock'], ['For', 'Builders, consultants, metro and road projects']],
    scope: [
      { title: 'Construction sites', text: 'Bearing capacity and foundation advice for houses, towers, factories and warehouses.' },
      { title: 'Metro lines', text: 'Boreholes at piers, stations and tunnels, planned around utilities, traffic and short working hours.' },
      { title: 'Roads and highways', text: 'Trial pits and CBR for the pavement, boreholes for embankments, bridges and culverts.' },
      { title: 'Plants and solar parks', text: 'Plate load, earth resistivity and chemical tests for equipment and mounting foundations.' },
    ],
    tests: [
      { name: 'Standard penetration test', code: 'IS 2131', use: 'Density and strength of soil at depth' },
      { name: 'Undisturbed sampling', code: 'IS 2132', use: 'Samples for strength and settlement tests' },
      { name: 'Plate load test', code: 'IS 1888', use: 'Bearing capacity and settlement' },
      { name: 'Laboratory CBR', code: 'IS 2720 Part 16', use: 'Pavement thickness design' },
      { name: 'Rock core logging', code: 'IS 4078', use: 'Core recovery and RQD' },
      { name: 'Permeability in boreholes', code: 'IS 5529', use: 'Seepage and dewatering design' },
      { name: 'Earth resistivity', code: 'IS 3043', use: 'Earthing design' },
    ],
    receive: ['Borehole location plan and logs', 'Field and laboratory test results', 'Foundation recommendations in a signed report'],
    needFromYou: ['Site plan or alignment drawing', 'Building loads or type of structure', 'Specification from the tender, if any'],
  },
  {
    slug: 'solar-drilling',
    shape: 'solar',
    name: 'Solar plant drilling',
    headline: 'Thousands of holes, all in line.',
    summary: 'Foundation holes for solar mounting structures, in soft soil and in rock where piles cannot be driven.',
    clip: 'solar',
    clipText: 'Visualisation: a rig drills foundation holes beside rows of solar panels at sunrise',
    facts: [['Typical depth', '1.5 to 3 m'], ['Ground', 'Soil to hard rock'], ['For', 'EPC contractors and developers']],
    scope: [
      { title: 'Holes for bored piles', text: 'Drilled to your pile drawing and left clean and ready for steel and concrete.' },
      { title: 'Pre-drilling for driven posts', text: 'Pilot holes where rammed posts refuse in hard ground, so the piling crew keeps moving.' },
      { title: 'Rock drilling', text: 'Down-the-hole hammers for sites with rock near the surface.' },
      { title: 'Soil and pile tests', text: 'Boreholes, resistivity and plate load tests before design, and support for pile pull-out tests.' },
    ],
    receive: ['Daily count of holes by block and row', 'Depth and ground record', 'A list of refusals and re-drills'],
    needFromYou: ['Pile layout and hole schedule', 'Soil report, if you have one', 'Target holes per day and start date'],
  },
  {
    slug: 'mining-drilling',
    shape: 'mine',
    name: 'Mine drilling',
    headline: 'Know the ore before you dig.',
    summary: 'Core drilling for exploration, blast holes for production, and wells that keep the pit dry.',
    clip: 'mining',
    clipText: 'Visualisation: a rig drills on a bench above an open pit, with trays of rock core in front',
    facts: [['Typical depth', '10 to 200 m'], ['Ground', 'Overburden and rock'], ['For', 'Mine owners and operators']],
    scope: [
      { title: 'Exploration core drilling', text: 'Rock cores in sequence, boxed, marked and photographed for your geologist.' },
      { title: 'Blast hole drilling', text: 'Holes drilled to your pattern and depth. Charging and blasting stay with your licensed team.' },
      { title: 'Mine dewatering wells', text: 'Borewells around the pit to lower the water level before excavation.' },
      { title: 'Monitoring holes', text: 'Holes for piezometers and slope instruments, so changes show early.' },
    ],
    receive: ['Core boxes with depth markers and photographs', 'Core recovery and drilling logs', 'Hole survey and water level records'],
    needFromYou: ['Hole plan with coordinates', 'Mine safety and entry rules', 'Core size and recovery target'],
  },
  {
    slug: 'oil-gas-sites',
    shape: 'oil',
    name: 'Oil and gas site services',
    headline: 'Ready before the big rig arrives.',
    summary: 'Water borewells and soil investigation for ONGC and other oil and gas sites, camps and installations.',
    clip: 'water',
    clipText: 'Visualisation: water pours from a borewell pipe into a tank',
    facts: [['Typical depth', '30 to 200 m'], ['Ground', 'All types'], ['For', 'Oil and gas operators and contractors']],
    scope: [
      { title: 'Water supply borewells', text: 'Drilling, casing and development of borewells at drill sites and camps.' },
      { title: 'Site soil investigation', text: 'Boreholes and plate load tests for rig pads, tanks, buildings and access roads.' },
      { title: 'Work under permit', text: 'Crew induction, protective equipment and daily reports in the format the site uses.' },
      { title: 'Yield and water quality', text: 'A pumping test and water sample, so you know what the well can supply.' },
    ],
    receive: ['Strata chart and casing record', 'Pumping test and water quality report', 'Soil report where testing is included'],
    needFromYou: ['Site location and access details', 'Water needed per day', 'Tender or work order specification'],
  },
]
