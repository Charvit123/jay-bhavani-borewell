import type { World } from './world'

/** The running world, or null while it loads and on devices without 3D support. */
export const world: { current: World | null } = { current: null }
