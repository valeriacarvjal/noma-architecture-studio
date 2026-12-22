export const PROJECTS = [
  {
    slug: 'quiet-courtyard',
    number: '01',
    title: 'The Quiet Courtyard',
    descriptor: 'A room for weather, held by stone.',
    setting: 'Mediterranean landscape study',
    summary: 'An inward-looking home shaped around a single garden and the slow movement of daylight.',
    concept: 'The plan turns toward a protected courtyard, letting the garden become the home’s calm centre. Deep openings temper the sun while a continuous stone threshold connects the rooms to the changing seasons.',
    image: '/assets/projects/quiet-courtyard.webp',
    imageAlt: 'A weathered stone arcade framing a still courtyard pool.',
    materials: ['Limestone', 'Oiled oak', 'Linen glass'],
    features: ['A sheltered central garden', 'Deep-set openings', 'A continuous stone threshold'],
  },
  {
    slug: 'tidal-house',
    number: '02',
    title: 'Tidal House',
    descriptor: 'A horizon line, made habitable.',
    setting: 'Atlantic edge study',
    summary: 'A low, resilient retreat that follows the coast without competing with its horizon.',
    concept: 'A quiet, horizontal plan is raised from the ground and opened to long views. Weathering surfaces, shaded rooms and cross-ventilation let the imagined house respond to wind, salt and the shifting light of the coast.',
    image: '/assets/projects/tidal-house.webp',
    imageAlt: 'A contemporary coastal home set against a wide Atlantic horizon.',
    materials: ['Board-formed concrete', 'Weathering metal', 'Reclaimed timber'],
    features: ['A raised living plane', 'Cross-ventilated rooms', 'A weather-conscious envelope'],
  },
  {
    slug: 'house-of-light',
    number: '03',
    title: 'House of Light',
    descriptor: 'A roof that edits the sun.',
    setting: 'Urban courtyard study',
    summary: 'A compact urban refuge organized by filtered light and a generous shared room.',
    concept: 'A thin canopy filters the hard midday sun and gathers softer light above a planted court. The rooms open around this shared void, creating a sequence of bright, shaded and private spaces within a compact footprint.',
    image: '/assets/projects/house-of-light.webp',
    imageAlt: 'A light-filled interior with warm oak joinery beside a broad glazed opening.',
    materials: ['Brushed bronze', 'Travertine', 'Textured glass'],
    features: ['A perforated canopy', 'Borrowed daylight', 'Adaptable studio rooms'],
  },
]

export function getProject(slug) {
  return PROJECTS.find((project) => project.slug === slug)
}
