// Public seats are numbered 0 through CAPACITY - 1 in every transport and game.
export const CAPACITY = 30

export function spawnOffset(id) {
  if (!id) return [0, 0]
  const inner = id <= 11
  const count = inner ? 11 : CAPACITY - 12
  const angle = (2 * Math.PI * (id - (inner ? 1 : 12))) / count
  const radius = inner ? 2.25 : 3.55
  return [radius * Math.cos(angle), radius * Math.sin(angle)]
}

export function stageOffsetForSeat(id) {
  return [[0, -2.6, 2.6, -5.2, 5.2, -7.8][id % 6], 4.6 - 1.95 * Math.floor(id / 6)]
}
