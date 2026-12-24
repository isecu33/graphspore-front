import type { Content } from '@/api';

const deathCap = 'https://www.first-nature.com/fungi/amanita-phalloides.php';
const deathCapSource = { title: 'First Nature, death cap', url: deathCap, language: 'en' };
const choice = (
  question: string,
  id: string,
  label: string,
  hint = '',
): Content['questions'][number]['choices'][number] => ({
  id,
  label,
  hint,
  swatch: null,
  mediaKey: `${question}/${id}`,
  lookAt: null,
  onlyIf: null,
  detail: null,
  shades: [],
  examplesKey: null,
  confusedWith: [],
});

/** A small part of the real content in English. The API has much more of everything. */
export const content: Content = {
  version: 'test',
  language: 'en',
  regions: [
    { id: 'any', name: 'Anywhere' },
    { id: 'europe', name: 'Europe' },
    { id: 'north_america', name: 'North America' },
    // No emergency number is known for it.
    { id: 'oceania', name: 'Oceania' },
  ],
  stages: [
    { id: 'spot', name: 'Spot it' },
    { id: 'around', name: 'Look around' },
    { id: 'mirror', name: 'Look closer, still standing' },
    { id: 'pick', name: 'Lift it out whole' },
    { id: 'cut', name: 'Cut it open' },
    { id: 'test', name: 'Rule out the double' },
    { id: 'print', name: 'Take it home' },
    { id: 'expert', name: 'Ask an expert' },
  ],
  questions: [
    {
      id: 'form',
      stage: 'spot',
      name: 'overall shape',
      title: 'What overall shape does it have?',
      instructions: 'Do not touch it yet. Crouch down and look at it from the side.',
      howKey: 'step/spot',
      key: false,
      choices: [
        choice('form', 'cap', 'A cap on a stem', 'or a shelf on wood'),
        choice('form', 'pits', 'Honeycomb head', 'deep pits all over the outside'),
        choice('form', 'ball', 'A closed ball or egg', 'no cap or stem yet'),
      ],
      tip: null,
    },
    {
      id: 'under',
      stage: 'mirror',
      name: 'underside',
      title: 'What is under the cap?',
      instructions: 'Turn the cap over, or use a small mirror so you can leave it standing.',
      howKey: 'step/mirror',
      key: true,
      choices: [
        choice('under', 'gills', 'Gills', 'thin separate blades'),
        choice('under', 'ridges', 'Blunt ridges', 'shallow, forking, part of the flesh'),
        choice('under', 'pores', 'Pores', 'a sponge of tiny holes'),
        {
          ...choice('under', 'pits', 'Honeycomb head', 'deep pits all over the outside'),
          onlyIf: { form: ['pits', 'unsure'] },
        },
      ],
      tip: null,
    },
    {
      id: 'gill',
      stage: 'pick',
      name: 'gill colour',
      title: 'What colour are the gills or ridges?',
      instructions: 'Look straight at the blades in daylight.',
      howKey: 'step/turn',
      key: true,
      choices: [
        {
          ...choice('gill', 'white', 'White or cream'),
          swatch: '#f3efe4',
          detail: 'Pale all over, like paper or milk.',
          shades: ['#ffffff', '#f3efe4', '#e9dfc6'],
          examplesKey: 'examples/gill/white',
          confusedWith: [{ choice: 'pink', difference: 'Compare it with white paper. Pink gills look warmer.' }],
        },
        { ...choice('gill', 'pink', 'Pink'), swatch: '#dc9a98' },
        { ...choice('gill', 'choc', 'Dark brown to black'), swatch: '#3f2a22' },
      ],
      tip: null,
    },
    {
      id: 'base',
      stage: 'pick',
      name: 'stem base',
      title: 'Dig it up. What is at the very bottom?',
      instructions: 'Push a knife or stick well under it and lift the whole foot out with the soil.',
      howKey: 'step/dig',
      key: true,
      choices: [
        { ...choice('base', 'sac', 'A bag or cup', 'loose skin around the foot'), lookAt: 'base' },
        choice('base', 'rings', 'Swollen, with rings of scales'),
        choice('base', 'plain', 'No bag', 'plain, tapered or just bulbous'),
        choice('base', 'root', 'A long root', 'reaching deep into the ground'),
      ],
      tip: null,
    },
    {
      id: 'spore',
      stage: 'print',
      name: 'spore print',
      title: 'What colour is the spore print?',
      instructions: 'Leave the cap on paper for one night.',
      howKey: 'step/print',
      key: true,
      choices: [
        choice('spore', 'white', 'White or cream'),
        choice('spore', 'choc', 'Dark brown'),
        choice('spore', 'none', 'Nothing fell'),
      ],
      tip: null,
    },
  ],
  tests: [
    {
      id: 'camp-phal',
      stage: 'test',
      name: 'Slice a young one lengthwise',
      title: 'What is inside a young, closed one?',
      instructions: 'Find the youngest one nearby. Dig it out whole and slice it from top to bottom.',
      howKey: 'step/cut',
      choices: [
        { ...choice('camp-phal', 'a', 'Pinkish gills, no outer skin') },
        { ...choice('camp-phal', 'b', 'White gills inside a white skin') },
      ],
      speciesA: 'camp',
      speciesB: 'phal',
      weak: false,
      explanation:
        'The death cap grows from a white bag and has white gills. Field mushroom gills go from pink to dark brown.',
      source: deathCap,
    },
  ],
  actions: [
    {
      id: 'spot',
      stage: 'spot',
      title: 'Stop and photograph it first',
      steps: [
        'Stop. Do not touch or pick it yet, and keep children and dogs away.',
        'Put a coin or a small ruler beside it to show the size.',
      ],
      expected: 'You have sharp photos of an untouched mushroom and its surroundings.',
      mistake: 'Picking it straight away and taking only one photo, from above.',
      why: 'Shape and colour change with age.',
      mediaKeys: ['step/spot'],
      sources: [{ title: 'Fungimap: photographing fungi', url: 'https://fungimap.org.au/?p=158', language: 'en' }],
    },
    {
      id: 'dig',
      stage: 'pick',
      title: 'Lift it out with its whole base',
      steps: ['Push a knife, trowel or stick into the soil beside the foot, well below its base.'],
      expected: 'The foot comes out whole, with soil around it and nothing snapped off below.',
      mistake: 'Pulling it up or cutting it at ground level.',
      why: 'The volva, a sac around the base, is often buried.',
      mediaKeys: ['step/dig', 'step/lift'],
      sources: [deathCapSource],
    },
  ],
  species: [
    {
      id: 'phal',
      latin: 'Amanita phalloides',
      common: 'Death cap',
      synonyms: [],
      danger: 'deadly',
      regions: ['europe', 'north_america'],
      note: 'Contains amatoxins, which damage the liver and kidneys. Cooking and freezing do not make it less poisonous.',
      traits: [
        { questionId: 'under', typical: ['gills'], possible: [] },
        { questionId: 'gill', typical: ['white'], possible: ['pink'] },
        { questionId: 'base', typical: ['sac'], possible: [] },
      ],
      sheet: {
        description: [
          { part: 'cap', text: '5 to 15 cm, yellow-green, olive or bronze, often darker in the centre' },
          { part: 'under', text: 'White, free, crowded gills that turn cream' },
        ],
        variations: ['The cap can be almost white when young, or white all its life in one form.'],
      },
      papers: [],
      sources: [deathCapSource],
    },
    {
      id: 'camp',
      latin: 'Agaricus campestris',
      common: 'Field mushroom',
      synonyms: [],
      danger: 'care',
      regions: ['europe', 'north_america'],
      note: 'Gills are deep pink when young and dark brown to almost black later. The flesh never turns yellow.',
      traits: [
        { questionId: 'under', typical: ['gills'], possible: [] },
        { questionId: 'gill', typical: ['pink', 'choc'], possible: [] },
        { questionId: 'base', typical: ['plain'], possible: [] },
      ],
      sheet: { description: [], variations: [] },
      papers: [],
      sources: [
        {
          title: 'First Nature, field mushroom',
          url: 'https://www.first-nature.com/fungi/agaricus-campestris.php',
          language: 'en',
        },
      ],
    },
  ],
  mixups: [
    {
      id: 'white-amanita-field-mushroom',
      danger: 'critical',
      species: [{ id: 'camp', name: 'Field mushroom' }],
      lookalikes: [
        { id: null, name: 'Destroying angel' },
        { id: 'phal', name: 'Death cap' },
      ],
      mediaKeys: ['species/camp', 'species/viro'],
      text: 'Stop. Some white mushrooms that look like field mushrooms are deadly.',
      difference:
        'Agaricus gills turn pink, then brown, and there is no sac at the base. Deadly white Amanitas keep white gills and have a sac.',
      steps: [{ do: 'Look at the gills of an open cap.', warning: 'They are white, or the cap is still closed.' }],
      evidence: 'not graded',
      needsExpertCheck: false,
      sources: [
        {
          title: 'First Nature, destroying angel',
          url: 'https://www.first-nature.com/fungi/amanita-virosa.php',
          language: 'en',
        },
      ],
    },
  ],
  advice: [
    {
      id: 'already-eaten',
      title: 'Already eaten',
      text: 'Call now, even without symptoms. In Spain: 91 562 04 20 (poison service, 24 hours) or 112.',
      sources: [deathCapSource],
    },
    {
      id: 'photo-only',
      title: 'Photo or app only',
      text: 'A photo or an app is not enough, and that includes this one.',
      sources: [deathCapSource],
    },
    {
      id: 'folk-test',
      title: 'Kitchen or folk test',
      text: 'No home test shows if a mushroom is poisonous.',
      sources: [deathCapSource],
    },
    {
      id: 'cook-it-out',
      title: 'Cooking it out',
      text: 'Cooking does not destroy the deadliest toxins.',
      sources: [deathCapSource],
    },
  ],
  folkTests: [
    {
      text: 'False: if slugs or animals have bitten it, it is harmless. Animals eat mushrooms that are toxic to people.',
      source: {
        title: 'OCU: Mitos sobre setas',
        url: 'https://www.ocu.org/alimentacion/alimentos/noticias/mitos-sobre-setas',
        language: 'es',
      },
    },
  ],
  practice: [
    {
      id: 'greenish-oak',
      title: 'Greenish cap under an oak',
      region: 'europe',
      answers: { form: 'cap', under: 'gills', gill: 'white' },
    },
  ],
  emergency: [
    {
      region: 'europe',
      place: 'Spain',
      name: 'Toxicology information service',
      phone: '91 562 04 20',
      source: { title: 'Poison service', url: 'https://example.org/spain', language: 'es' },
    },
    {
      region: 'europe',
      place: 'European Union',
      name: 'Emergency services',
      phone: '112',
      source: { title: 'Emergency number', url: 'https://example.org/europe', language: 'en' },
    },
    {
      region: 'north_america',
      place: 'United States',
      name: 'Poison Help',
      phone: '1-800-222-1222',
      source: { title: 'Poison Help', url: 'https://example.org/usa', language: 'en' },
    },
  ],
  videos: [],
};
