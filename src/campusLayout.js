// Building and street anchors use campus map units. Local offsets, pitch
// dimensions and path intersections use the same world units as the avatar.
export const scale = 0.7
export const ab2Site = { x: 584, z: 677, angle: Math.PI }
export const block1Site = { x: 1011, z: 551, angle: -0.08 }
export const frontRoadZ = ab2Site.z - 12
export const frontRoadWidth = 7
export const pavementDepth = (ab2Site.z - frontRoadZ) * scale - frontRoadWidth / 2 - 2
export const avenue = [
  [244, 575],
  [500, 546],
  [1086, 576],
]
export function avenueZ(x) {
  const [a, b, c] = avenue
  const [[x0, z0], [x1, z1]] = x < b[0] ? [a, b] : [b, c]
  return z0 + ((z1 - z0) * (x - x0)) / (x1 - x0)
}
export const ab2FrontRoad = [
  [500, frontRoadZ],
  [770, frontRoadZ],
  [859, 676],
  [1100, 689],
]
export const football = { x: ab2Site.x * scale, z: 418.25, length: 64, width: 32, border: 2 }
export const track = { x: 986, z: 626, angle: -0.051, straight: 57, radius: 29, lane: 4.5 }
export const stageOffset = { right: -23, forward: 24 }
export const shedWidth = 6
export const shedBay = 6.4

// The path past the jogging track and the last stretch to AB2 are open.
const cx = ab2Site.x * scale,
  cz = ab2Site.z * scale
const spineZ = (x) => avenueZ(x / scale) * scale + 6 + shedWidth / 2
const spineAt = (x) => [x, spineZ(x)]
const bend = avenue[1][0] * scale
const blockDoorX = block1Site.x * scale + 4.5 * Math.sin(block1Site.angle)
const westX = cx - 49.5
export const entryOffset = 30.5
export const sideEntry = [cx + 35, cz + 24]
export const eastEntry = [cx + 30.75, cz + 7]
export const hostelBoundary = 838
// Stop the covered walk on the south pavement, across from the rear portico.
export const rearRoadEnd = [640, 787]
export const rearWalkEnd = [cx + 32, rearRoadEnd[1] * scale + 4.5]
export const rearDoors = [
  { x: -30, z: -62, angle: -Math.PI / 2, label: 'SOUTH EAST' },
  { x: 30.5, z: -54, angle: Math.PI, label: 'SOUTH WEST' },
]
// Local AB2 coordinates face north. Store the return point on the outside of each door.
export const ab2Entries = [
  { x: eastEntry[0], z: eastEntry[1], y: 1.19, yaw: 0 },
  { x: sideEntry[0]+2, z: sideEntry[1], y: 0, yaw: -Math.PI/2 },
  ...rearDoors.map(({x,z,angle}) => ({
    x: cx-x-2.4*Math.sin(angle), z: cz-z-2.4*Math.cos(angle), y: 0, yaw: angle,
  })),
]
export function ab2EntryAt(p) {
  return ab2Entries.find(e => Math.hypot(p.x-e.x, p.z-e.z) < 4.5)
}
const [[ax,az],[bx,bz]] = ab2FrontRoad.slice(1)
export const boundaryRoadZ = az + (bz-az)*(hostelBoundary-ax)/(bx-ax)
export const checkpoints = [boundaryRoadZ - 15, 746]
const turnZ = cz + 5.6
export const paths = {
  start: spineAt(avenue[0][0] * scale),
  bend: spineAt(bend),
  crossing: spineAt(865 * scale - 6),
  blockTurn: spineAt(blockDoorX),
  blockDoor: [blockDoorX, block1Site.z * scale + 4.5 * Math.cos(block1Site.angle)],
  west: spineAt(westX),
  westEnd: [westX, cz + 46],
  stairTurn: [westX, turnZ],
}
// Fit the marked bends to today's road edges. The gap at MPH stays open.
const routePoints = (points) => points.map(([x, z]) => [x * scale, z * scale])
export const coveredRoutes = [
  [paths.start, paths.bend, paths.crossing],
  [paths.west, paths.westEnd],
  routePoints([
    [57, 283],
    [62, 314],
    [60, 319],
    [9, 327],
    [3, 333],
    [3, 348],
    [4, 379],
  ]),
  [
    ...routePoints([
      [5, 458],
      [8, 568],
      [15, 583],
      [85, 596],
      [145, 607],
    ]),
    paths.start,
  ],
  routePoints([
    [rearWalkEnd[0] / scale, rearWalkEnd[1] / scale],
    [rearWalkEnd[0] / scale, 802],
    [633, 805],
    [644, 806],
    [679, 804],
    [737, 790],
    [768, 785],
    [793, 762],
    [hostelBoundary - 5, checkpoints[1]],
  ]),
]

// Approximate shorelines in campus coordinates, shared with the map.
export const ponds = [
  [[62,551],[90,542],[132,530],[159,519],[155,536],[123,547],[85,554]],
  [
    [457, 466],
    [476, 469],
    [499, 468],
    [522, 459],
    [531, 474],
    [532, 501],
    [522, 507],
    [488, 503],
    [465, 511],
    [456, 506],
  ],
  [
    [133, 617],
    [151, 612],
    [178, 604],
    [204, 598],
    [220, 600],
    [208, 607],
    [182, 615],
    [163, 624],
    [141, 626],
  ],
]
