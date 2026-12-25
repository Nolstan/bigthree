import { portraits } from './portraits'
import { scenes } from './scenes'

const details = [
  null,
  [
    'Straw hat',
    'Freedom',
    'tide',
    0.875,
    'Shanks left him a hat and one condition. Luffy has to give it back when he becomes a great pirate.',
  ],
  [
    'Gear 5',
    'Liberation',
    'dawn',
    0.64,
    'His heartbeat turns into a drumbeat. The ground gives under his feet and the whole sky seems to bend with him.',
  ],
  [
    'Three blades',
    'Resolve',
    'places',
    1 / 6,
    'Two swords in hand, one between his teeth. One of the three belonged to Kuina, the childhood rival he promised to surpass.',
  ],
  [
    'Kunai',
    'Belief',
    'moon',
    0.79,
    'The kid who used to paint the Hokage Monument wants his own face carved into the stone. First, he has a friend to bring home.',
  ],
  [
    'Lightning',
    'Rivalry',
    'places',
    0.5,
    'At the Valley of the End, Sasuke turns his lightning on the one person who refuses to let him walk away.',
  ],
  [
    'Black blade',
    'Protect',
    'void',
    0.72,
    'Ichigo can see the lost souls of his city. When one comes for his family, he takes up a blade that changes both worlds.',
  ],
  [
    'Snow blade',
    'Frost',
    'places',
    5 / 6,
    'The white ribbon on Rukia’s sword traces a circle. Everything inside it freezes, from the ground to the sky.',
  ],
]
export const cards = portraits
  .map((p, i) => {
    if (!i) return null
    const [relic, word, land, focus, story] = details[i]
    return {
      ...p,
      relic,
      word,
      land,
      focus,
      story,
      index: i,
      series: scenes[p.scene === 2 ? 1 : p.scene].name,
      hero: p.title,
    }
  })
  .slice(1)
export const wrap = (i) => ((i % cards.length) + cards.length) % cards.length
export const sections = ['cover', 'deck', 'inspect', 'toss', 'characters']
export function pageFromLocation() {
  const [section, slug] = location.hash.slice(1).split('/')
  return {
    chapter: Math.max(0, sections.indexOf(section)),
    index: Math.max(
      0,
      cards.findIndex((c) => c.id === slug),
    ),
  }
}
