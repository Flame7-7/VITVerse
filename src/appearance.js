// Appearance is a fixed set of palette indices, shared by the renderer, editor and network.
export const catalog = {
  skin: {
    label: 'Skin tone',
    choices: ['Porcelain', 'Sand', 'Honey', 'Almond', 'Sienna', 'Espresso'],
    colors: [0xffd5b6, 0xedb184, 0xd99560, 0xb8714b, 0x8e5035, 0x613727],
  },
  hair: {
    label: 'Hairstyle',
    choices: ['Sweep', 'Curls', 'Ponytail', 'Crop', 'Twin buns', 'Bob', 'Headphones'],
  },
  tint: {
    label: 'Hair color',
    choices: ['Ink', 'Chestnut', 'Copper', 'Ash', 'Berry', 'Denim'],
    colors: [0x241c23, 0x513126, 0x9d4930, 0xc4b8af, 0xb64874, 0x334877],
  },
  top: {
    label: 'Hoodie',
    choices: ['Blue', 'Mango', 'Rose', 'Mint', 'Black', 'Lilac', 'Cloud', 'Scarlet'],
    colors: [0x365df4, 0xffb400, 0xfc426d, 0x12c68a, 0x191e2b, 0x9868eb, 0xe7e3d9, 0xcc343c],
  },
  pants: {
    label: 'Trousers',
    choices: ['Indigo', 'Graphite', 'Khaki', 'Olive'],
    colors: [0x334562, 0x242635, 0xb69a79, 0x53604e],
  },
  bag: {
    label: 'Backpack',
    choices: ['Navy', 'Clay', 'Sage', 'No bag'],
    colors: [0x314464, 0xa64d33, 0x517161, null],
  },
  glasses: {
    label: 'Eyewear',
    choices: ['None', 'Round', 'Sunshades'],
  },
}
export const features = Object.keys(catalog)
export const defaultLook = [3, 0, 0, 0, 0, 0, 0]
export const avatarScale = 0.66
export const presets = [
  { name: 'Mira', look: [2, 4, 1, 2, 0, 3, 0], background: '#ffcedb' },
  { name: 'Kai', look: [1, 6, 5, 4, 1, 0, 0], background: '#c6dcff' },
  { name: 'Tara', look: [4, 2, 0, 3, 2, 2, 1], background: '#b2f0d8' },
  { name: 'Dev', look: [5, 1, 0, 1, 1, 1, 0], background: '#ffdfa1' },
  { name: 'Yuki', look: [0, 5, 4, 5, 1, 3, 0], background: '#e1ceff' },
  { name: 'Arjun', look: defaultLook, background: '#bce9ff' },
]
export const dances = [
  'Stop',
  'Bounce',
  'Shuffle',
  'Wave',
  'Spin',
  'Disco',
  'Sway',
  'High step',
  'Robot',
  'Bhangra',
  'Baraat',
  'Jhatka',
  'Garba',
  'Giddha',
  'Kuthu',
]
export const emotes = {
  wave: 'Say hi',
  clap: 'Clap',
  salute: 'Salute',
  cheer: 'Cheer',
  namaste: 'Namaste',
  highFive: 'High five',
  handshake: 'Handshake',
  portrait: 'Team pose',
  bump: 'Fist bump',
}
export const actions = new Set([
  'idle',
  'walk',
  'run',
  'jump',
  'fall',
  'fly',
  'glide',
  'sit',
  'dance',
  'bike',
  'pedal',
  'scooter',
  'scoot',
  ...Object.keys(emotes),
])
export function validLook(value) {
  if (!Array.isArray(value) || value.length !== features.length) return false
  for (let i = 0; i < features.length; i++) {
    if (!Number.isInteger(value[i]) || value[i] < 0 || value[i] >= catalog[features[i]].choices.length)
      return false
  }
  return true
}
export function lookDescription(look) {
  const [, hair, tint, top, pants, bag, glasses] = look
  return [
    catalog.top.choices[top] + ' hoodie',
    catalog.pants.choices[pants] + ' trousers',
    catalog.tint.choices[tint] + ' ' + catalog.hair.choices[hair],
    bag === 3 ? 'No bag' : catalog.bag.choices[bag] + ' backpack',
    glasses ? catalog.glasses.choices[glasses] : 'No glasses',
  ].join(' · ')
}
const storageKey = 'vitverse.appearance.1'
export function loadLook() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (validLook(saved)) return saved
  } catch {}
  return [...defaultLook]
}
export function saveLook(look) {
  if (!validLook(look)) return false
  try {
    localStorage.setItem(storageKey, JSON.stringify(look))
    return true
  } catch {
    return false
  }
}
export function currentAction(view, dance = 0) {
  if (view.flying) return view.walking ? 'glide' : 'fly'
  if (!view.grounded) return view.vy > 0 ? 'jump' : 'fall'
  if (view.ride === 'bike') return view.walking ? 'pedal' : 'bike'
  if (view.ride === 'scooter') return view.walking ? 'scoot' : 'scooter'
  if (view.walking) return Math.hypot(view.vx, view.vz) > (view.inside ? 6.7 : 10.5) ? 'run' : 'walk'
  return view.emote || (dance ? 'dance' : 'idle')
}
