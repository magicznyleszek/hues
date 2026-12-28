import * as dictionaryJsonData from './dictionary.json' with { type: 'json' }
import converter from '../colors/converter'

const dictionary = dictionaryJsonData as unknown as Dictionary
export const hues = dictionary.primaryHues.map(entry => entry[3])

export function getLibrary(source: 'dictionary' | 'css'): Color[] {
  // Names such as Coral occur in both collections with different values.
  const colors = source === 'css' ?
      dictionary.cssNamedColors.map((entry): Color => {
        return {
          name: entry[0],
          color: ['hex', entry[1].slice(0, 2), entry[1].slice(2, 4), entry[1].slice(4, 6)],
        }
      }) :
      dictionary.colors.map((entry): Color => {
        return {
          name: entry[3],
          color: ['hsl', entry[0], entry[1], entry[2]],
        }
      })

  return colors.sort((a, b) => a.name.localeCompare(b.name, 'en'))
}

function hueOf(color: ColorValue): string {
  const [, hue, saturation] = converter.convertTo(color, 'hsl')
  if (!saturation) return 'Gray'

  // The primary hues are evenly spaced, with red on both sides of 0°.
  return hues[Math.round(Number(hue) / (360 / hues.length)) % hues.length]
}

export function filterColors(colors: Color[], search: string, hue: string): Color[] {
  const query = search.trim().toLowerCase()
  return colors.filter(entry =>
    entry.name.toLowerCase().includes(query) && (!hue || hueOf(entry.color) === hue)
  )
}
