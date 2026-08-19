import type { DinoDef } from '../types.js';

export const DINO_SPECIES: DinoDef[] = [
  {
    id: 'rexy',
    name: 'Rexy',
    species: 'T-Rex',
    fact: 'Rexy has tiny arms but a HUGE heart!',
    bodyColor: '#4CAF50',
    bellyColor: '#A5D6A7',
    accentColor: '#2E7D32',
  },
  {
    id: 'tri',
    name: 'Tri',
    species: 'Triceratops',
    fact: 'Tri has three horns on her head!',
    bodyColor: '#FF9800',
    bellyColor: '#FFE0B2',
    accentColor: '#E65100',
  },
  {
    id: 'stego',
    name: 'Stego',
    species: 'Stegosaurus',
    fact: 'Stego has cool plates on his back!',
    bodyColor: '#9C27B0',
    bellyColor: '#E1BEE7',
    accentColor: '#6A1B9A',
  },
  {
    id: 'ptera',
    name: 'Ptera',
    species: 'Pteranodon',
    fact: 'Ptera can fly high in the sky!',
    bodyColor: '#03A9F4',
    bellyColor: '#B3E5FC',
    accentColor: '#01579B',
  },
  {
    id: 'bronto',
    name: 'Bronto',
    species: 'Brontosaurus',
    fact: 'Bronto has the longest neck ever!',
    bodyColor: '#607D8B',
    bellyColor: '#CFD8DC',
    accentColor: '#37474F',
  },
  {
    id: 'anky',
    name: 'Anky',
    species: 'Ankylosaurus',
    fact: 'Anky has a club on her tail!',
    bodyColor: '#795548',
    bellyColor: '#D7CCC8',
    accentColor: '#4E342E',
  },
  {
    id: 'raptor',
    name: 'Raptor',
    species: 'Velociraptor',
    fact: 'Raptor is super fast and clever!',
    bodyColor: '#F44336',
    bellyColor: '#FFCDD2',
    accentColor: '#B71C1C',
  },
  {
    id: 'spino',
    name: 'Spino',
    species: 'Spinosaurus',
    fact: 'Spino has a big sail on his back!',
    bodyColor: '#009688',
    bellyColor: '#B2DFDB',
    accentColor: '#004D40',
  },
  {
    id: 'diplo',
    name: 'Diplo',
    species: 'Diplodocus',
    fact: 'Diplo is one of the longest dinos ever!',
    bodyColor: '#8BC34A',
    bellyColor: '#DCEDC8',
    accentColor: '#558B2F',
  },
  {
    id: 'para',
    name: 'Para',
    species: 'Parasaurolophus',
    fact: 'Para makes music with the crest on her head!',
    bodyColor: '#FF5722',
    bellyColor: '#FFCCBC',
    accentColor: '#BF360C',
  },
  {
    id: 'iguano',
    name: 'Iggy',
    species: 'Iguanodon',
    fact: 'Iggy has a special spike on each thumb!',
    bodyColor: '#3F51B5',
    bellyColor: '#C5CAE9',
    accentColor: '#1A237E',
  },
  {
    id: 'compso',
    name: 'Compy',
    species: 'Compsognathus',
    fact: 'Compy is tiny but full of energy!',
    bodyColor: '#CDDC39',
    bellyColor: '#F0F4C3',
    accentColor: '#827717',
  },
];

export function getDino(id: string): DinoDef | undefined {
  return DINO_SPECIES.find((d) => d.id === id);
}

export function getNextUnhatchedDino(hatched: string[]): DinoDef | undefined {
  return DINO_SPECIES.find((d) => !hatched.includes(d.id));
}
