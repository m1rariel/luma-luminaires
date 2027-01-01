export const finishes = ['Walnut', 'Natural oak', 'Black ash']
export const lamps = [
  {
    name: 'Forma',
    type: 'Table lamp',
    text: 'A pleated shade casts a soft, even glow over a fluted base of solid timber.',
    story:
      'Fine folds draw the eye around the shade. Below, deeper grooves in the timber catch a little of the light and carry it down to the table.',
    material: 'Pleated linen',
    dims: 'Ø 420 × H 420 mm',
    source: '9 W LED · 2700 K · 720 lm',
    cable: '1.8 m braided cord',
    use: 'Bedside or side table',
  },
  {
    name: 'Aure',
    type: 'Pendant light',
    text: 'A shallow disc of turned wood shelters a single globe of opal glass.',
    story:
      'A fine brass lip follows the rim of the canopy. The opal globe lights the surface below and leaves the ceiling in gentle shadow.',
    material: 'Opal glass',
    dims: 'Ø 480 × H 270 mm',
    source: '12 W LED · 2700 K · 960 lm',
    cable: '2.5 m adjustable drop',
    use: 'Dining table or kitchen island',
  },
  {
    name: 'Rune',
    type: 'Portable lantern',
    text: 'A brass loop and a folded paper shade bring warm light within reach.',
    story:
      'Closely spaced folds soften the light at eye level. A slim handle rises above the cap so the lantern can move from the shelf to the floor.',
    material: 'Folded paper',
    dims: 'Ø 240 × H 410 mm',
    source: '4 W LED · 2700 K · 320 lm',
    cable: 'USB-C rechargeable',
    use: 'Shelves or low tables',
  },
]

export function specification(index: number, finish: number) {
  const lamp = lamps[index]
  return {
    Finish: finishes[finish],
    Shade: lamp.material,
    Dimensions: lamp.dims,
    Light: lamp.source,
    Power: lamp.cable,
    Placement: lamp.use,
  }
}

export function downloadSpec(index: number, finish: number) {
  const lamp = lamps[index]
  const data = [
    'LUMA   /   COLLECTION 01',
    '',
    lamp.name + ' — ' + lamp.type,
    lamp.story,
    '',
    ...Object.entries(specification(index, finish)).map(([name, value]) => name + ': ' + value),
    '',
    'Indoor use · Dimmable · Brushed brass details',
    '',
    'Portfolio concept. Illustrative specifications only. Not for installation.',
  ]
  const url = URL.createObjectURL(new Blob([data.join('\n')], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'Luma-' + lamp.name + '-' + finishes[finish].replace(' ', '-') + '.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
