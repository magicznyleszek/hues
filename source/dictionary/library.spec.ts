import * as dictionary from './dictionary.json' with { type: 'json' }
import { filterColors, getLibrary } from './library'

describe('color library', () => {
  const colors = getLibrary('dictionary')
  const css = getLibrary('css')

  it('lists both collections alphabetically without merging names', () => {
    expect(colors).toHaveLength(dictionary.colors.length)
    expect(css).toHaveLength(dictionary.cssNamedColors.length)
    for (const entries of [colors, css]) {
      const names = entries.map(entry => entry.name)
      expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'en')))
    }
    expect(colors.find(entry => entry.name === 'Coral')?.color).toEqual(['hsl', 16, 100, 66])
    expect(css.find(entry => entry.name === 'Coral')?.color).toEqual(['hex', 'ff', '7f', '50'])
  })

  it('combines a partial name with a hue without changing the source color', () => {
    expect(filterColors(css, '  cORa ', 'Orange')).toContainEqual({
      name: 'Coral',
      color: ['hex', 'ff', '7f', '50'],
    })
    expect(filterColors(colors, 'coral', 'Blue')).toEqual([])
  })

  it('groups both ends of the hue wheel together and keeps grays separate', () => {
    const entries: Color[] = [
      { name: 'A', color: ['hsl', 359, 100, 50] },
      { name: 'B', color: ['hsl', 1, 100, 50] },
      { name: 'C', color: ['hsl', 0, 0, 50] },
    ]
    expect(filterColors(entries, '', 'Red')).toEqual(entries.slice(0, 2))
    expect(filterColors(entries, '', 'Gray')).toEqual(entries.slice(2))
    expect(filterColors(entries, '', '')).toEqual(entries)
  })
})
