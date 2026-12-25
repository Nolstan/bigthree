export const scenes = [
  {
    id: 'prologue',
    name: 'Prologue',
    art: 'opening',
    focus: '74%',
    color: '#ff4226',
    alt: 'Luffy tips his straw hat at sunset. Behind him, Naruto forms a hand seal and Ichigo rests Zangetsu on his shoulder.',
  },
  {
    id: 'one-piece',
    name: 'One Piece',
    art: 'tide',
    focus: '70%',
    color: '#ff5235',
    jp: 'ワンピース',
    hero: 'Monkey D. Luffy',
    alt: 'A ship rides a wall of turquoise water beneath a break in the storm.',
    caption:
      'A borrowed hat. A promise to return it. Somewhere beyond the last island, a boy from the East Blue is chasing the freedom to go wherever he wants.',
  },
  {
    id: 'gear-5',
    name: 'Gear 5',
    art: 'dawn',
    focus: '66%',
    color: '#ffc4eb',
    jp: 'ギア 5',
    hero: 'Monkey D. Luffy',
    alt: 'White clouds spiral into a bolt of violet lightning above floating islands.',
    caption:
      'His heartbeat sets the rhythm. The ground springs back under his feet. In the middle of a fight for his life, Luffy starts to laugh.',
  },
  {
    id: 'naruto',
    name: 'Naruto',
    art: 'moon',
    focus: '79%',
    color: '#ff9f36',
    jp: 'ナルト',
    hero: 'Naruto Uzumaki',
    alt: 'A fox made of fire stretches across a golden moon above a forest shrine.',
    caption:
      'He once wanted the whole village to know his name. Now he knows the name of the fox sealed inside him. Even Kurama can become a friend.',
  },
  {
    id: 'bleach',
    name: 'Bleach',
    art: 'void',
    focus: '72%',
    color: '#76c9ff',
    jp: 'ブリーチ',
    hero: 'Ichigo Kurosaki',
    alt: 'Fragments of black stone hover above a ruined city in blue moonlight.',
    caption:
      'He could see spirits long before he held a sword. Between the living and the dead, Ichigo draws his blade for the people he can still protect.',
  },
  {
    id: 'united',
    name: 'Three worlds',
    art: 'united',
    focus: '50%',
    color: '#ff4226',
    alt: 'Three travelers stand on a single ridge between the burning forest, the ocean and the blue city.',
  },
  {
    id: 'summoning',
    name: 'Summoning',
    art: 'palm',
    focus: '65%',
    color: '#ff9f36',
    alt: 'Naruto Uzumaki forms five hand seals and plants his palm on the ground. Black ink spreads into a summoning seal as smoke billows out.',
  },
  {
    id: 'gear-second',
    name: 'Gear Second',
    art: 'gear-two',
    focus: '60%',
    color: '#ff5849',
    alt: 'Monkey D. Luffy crouches low with one fist on the stone and his straw hat on his back. Steam rises, then holds still.',
  },
  {
    id: 'pressure',
    name: 'Spiritual Pressure',
    art: 'launch',
    focus: '50%',
    color: '#ef2418',
    alt: 'Luffy looks up. The color drains away. A single red line cuts through the dark and Ichigo’s eyes appear where Luffy’s were.',
  },
  {
    id: 'finale',
    name: 'Bankai',
    art: 'ichigo',
    focus: '50%',
    color: '#ff3624',
    alt: 'Red lightning illuminates Ichigo Kurosaki’s eyes. He says “Ban… Kai.”',
  },
]
export const reunion = scenes.findIndex((scene) => scene.id === 'united')
export const last = scenes.length - 1
// Keep previously shared links to the ninth chapter working.
const filmIndex = () => {
  const hash = location.hash === '#impact' ? '#pressure' : location.hash
  return scenes.findIndex((s) => '#' + s.id === hash)
}
export const inFilm = () => filmIndex() >= 0
export const chapter = () => Math.max(0, filmIndex())
export const pad = (n) => String(n).padStart(2, '0')
