export type Ground = 'Soil' | 'Rock' | 'Soil and rock'
export interface Machine {
  slug: string
  name: string
  group: 'Borewell rigs' | 'Soil testing rigs'
  ground: Ground
  maxDepth: number
  hole: string
  goodFor: string
  comesWith: string
}

/**
 * SAMPLE LIST. These are machine types common in this trade with typical
 * figures, not the company's own inventory. Replace with the real machines
 * and the figures from each machine's data sheet, then set
 * machineListConfirmed to true.
 */
export const machineListConfirmed = false

export const machines: Machine[] = [
  { slug: 'dth-rig', name: 'Truck-mounted DTH rig', group: 'Borewell rigs', ground: 'Rock', maxDepth: 300, hole: '115 to 165 mm', goodFor: 'Borewells in granite, basalt and other hard rock', comesWith: 'Air compressor, hammer, drill rods' },
  { slug: 'rotary-rig', name: 'Rotary mud rig', group: 'Borewell rigs', ground: 'Soil', maxDepth: 250, hole: '200 to 450 mm', goodFor: 'Tube wells in sand, silt and clay', comesWith: 'Mud pump, drill pipes, bits' },
  { slug: 'combination-rig', name: 'DTH and rotary combination rig', group: 'Borewell rigs', ground: 'Soil and rock', maxDepth: 300, hole: '115 to 300 mm', goodFor: 'Sites with deep soil over rock', comesWith: 'Compressor, mud pump, rods for both methods' },
  { slug: 'core-rig', name: 'Hydraulic core drilling rig', group: 'Soil testing rigs', ground: 'Rock', maxDepth: 200, hole: '76 to 96 mm (NX to HQ)', goodFor: 'Rock cores for tunnels, dams and mineral work', comesWith: 'Core barrels, diamond bits, water pump' },
  { slug: 'soil-rig', name: 'Soil investigation rig', group: 'Soil testing rigs', ground: 'Soil and rock', maxDepth: 60, hole: '100 to 150 mm in soil', goodFor: 'Metro, bridge and building boreholes', comesWith: 'SPT hammer, samplers, casing' },
  { slug: 'tripod-set', name: 'Tripod and winch boring set', group: 'Soil testing rigs', ground: 'Soil', maxDepth: 30, hole: '100 to 150 mm', goodFor: 'Narrow plots and roadsides a truck cannot reach', comesWith: 'Winch, shell and auger, SPT hammer' },
]

export const testSets = [
  { slug: 'spt-set', name: 'SPT set', code: 'IS 2131', text: '63.5 kg hammer, guide rod and split-spoon samplers.' },
  { slug: 'dcpt-set', name: 'Dynamic cone penetration set', code: 'IS 4968', text: 'Quick continuous check between boreholes.' },
  { slug: 'plate-load-set', name: 'Plate load test set', code: 'IS 1888', text: 'Plates, hydraulic jack and dial gauges.' },
  { slug: 'packer-set', name: 'Packer permeability set', code: 'IS 5529', text: 'Water tests in rock at chosen depths.' },
  { slug: 'resistivity-meter', name: 'Earth resistivity meter', code: 'IS 3043', text: 'Earthing design and groundwater surveys.' },
]

export const machineName = (slug: string | null) =>
  [...machines, ...testSets].find((m) => m.slug === slug)?.name
