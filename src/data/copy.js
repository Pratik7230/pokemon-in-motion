/** Every interface string outside the Pokémon records. */
export const copy = {
  site: 'Pokémon in Motion',
  description:
    'Every Pokémon as an illustrated poster. Tap the artwork for a one-off elemental flourish.',
  noScript: 'Pokémon in Motion needs JavaScript to draw the gallery.',

  brand: 'Pokédex',
  brandLabel: 'Pokédex, back to Pikachu',
  galleryLabel: 'Pokémon gallery',

  motionOn: 'Motion on',
  motionOff: 'Motion off',
  saved: 'Saved',
  savedLabel: (count) => `Saved ${count}, open saved Pokémon`,

  browse: 'All Pokémon',
  browseLabel: (count) => `Search and browse all ${count.toLocaleString('en')} Pokémon`,

  height: 'Height',
  weight: 'Weight',
  ability: 'Ability',

  play: 'Play effect',
  playShort: 'Play',
  show: 'Show effect',
  showShort: 'Show',
  stats: 'View stats',
  statsShort: 'Stats',
  playLabel: (entry) => `Play ${entry.name}’s ${entry.effect.title.toLowerCase()} effect`,
  showLabel: (entry) => `Show ${entry.name}’s ${entry.effect.title.toLowerCase()} artwork`,
  save: (name) => `Save ${name}`,
  unsave: (name) => `Remove ${name} from saved`,

  chooser: 'Choose a Pokémon',
  previous: (name) => `Previous Pokémon, ${name}`,
  next: (name) => `Next Pokémon, ${name}`,
  nextCaption: 'Next',
  position: (index, count) => `${index + 1} of ${count}`,
  announce: (entry, types, index, count) =>
    `${entry.name}, ${types}, ${index + 1} of ${count}.`,

  loading: 'Loading artwork',
  failed: 'The artwork didn’t load.',
  retry: 'Retry',

  close: 'Close',
  baseStats: 'Base stats',
  total: 'Total',
  savedTitle: 'Saved Pokémon',
  savedEmpty: 'Save a Pokémon with the bookmark beside Play effect.',

  browseTitle: 'All Pokémon',
  search: 'Name or number',
  region: 'Region',
  allRegions: 'All regions',
  type: 'Type',
  allTypes: 'All types',
  found: (count) => `${count.toLocaleString('en')} Pokémon`,
  notFound: 'No Pokémon match. Try another name, or choose all regions and all types.',
}

export const pageTitle = (name) => `${copy.site} — ${name}`
