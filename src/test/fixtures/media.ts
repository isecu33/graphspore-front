import type { Media, Photo } from '@/api';

const CC_BY = { licence: 'CC BY 4.0', licenceUrl: 'https://creativecommons.org/licenses/by/4.0/' };
const photo = (id: string, rest: Omit<Photo, 'id' | 'url' | 'thumbUrl' | 'pageUrl' | 'focus'>): Photo => ({
  id,
  url: `/media/photos/large/${id}.jpg`,
  thumbUrl: `/media/photos/thumb/${id}.jpg`,
  pageUrl: `https://www.inaturalist.org/photos/${id}`,
  focus: [0.5, 0.55],
  ...rest,
});

const photos = [
  photo('289189249', {
    ...CC_BY,
    speciesId: 'phal',
    taxon: 'Amanita phalloides',
    angle: 'top',
    author: 'Photographer A',
    backgroundDarkened: true,
    alt: {
      es: 'Sombrero verde oliva visto desde arriba, con tierra pegada y dos marcas blancas.',
      en: 'Olive-green cap seen from above, with soil stuck to it and two white marks.',
    },
  }),
  photo('101979138', {
    licence: 'CC0 1.0',
    licenceUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    speciesId: 'phal',
    taxon: 'Amanita phalloides',
    angle: 'side',
    author: 'Photographer B',
    backgroundDarkened: false,
    alt: {
      es: 'Ejemplar entero: sombrero verde oliva amarillento, pie claro y una bolsa blanca rota en la base.',
      en: 'Whole specimen: yellowish olive-green cap, pale stem and a torn white bag at the base.',
    },
  }),
  photo('229358247', {
    ...CC_BY,
    speciesId: 'camp',
    taxon: 'Agaricus campestris',
    angle: 'top',
    author: 'Photographer C',
    backgroundDarkened: true,
    alt: {
      es: 'Sombrero blanco y liso visto desde arriba, sobre la hierba.',
      en: 'Smooth white cap seen from above, on grass.',
    },
  }),
];

export const media: Media = {
  photos: Object.fromEntries(photos.map((item) => [item.id, item])),
  keys: {
    'species/phal': ['289189249', '101979138'],
    'species/camp': ['229358247'],
    'base/sac': ['101979138'],
    'examples/gill/white': ['289189249', '101979138'],
  },
};
