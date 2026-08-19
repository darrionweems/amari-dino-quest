export interface VocabDef {
  word: string;
  definition: string;
  phase: string;
}

export const ALL_VOCABULARY: VocabDef[] = [
  // Phase 2: CVC vocabulary
  { word: 'mat', definition: 'a flat piece of cloth or material on the floor', phase: 'bone-builder-basin' },
  { word: 'pan', definition: 'a metal dish used for cooking food', phase: 'bone-builder-basin' },
  { word: 'bed', definition: 'a piece of furniture for sleeping', phase: 'bone-builder-basin' },
  { word: 'cup', definition: 'a small container for drinking', phase: 'bone-builder-basin' },
  { word: 'dog', definition: 'a furry pet animal that barks', phase: 'bone-builder-basin' },
  { word: 'red', definition: 'the color of fire trucks and apples', phase: 'bone-builder-basin' },
  { word: 'wet', definition: 'covered with water; not dry', phase: 'bone-builder-basin' },
  { word: 'big', definition: 'large in size; not small', phase: 'bone-builder-basin' },
  // Phase 3: Digraphs + blends vocabulary
  { word: 'ship', definition: 'a large boat that sails on the sea', phase: 'swamp-of-digraphs' },
  { word: 'check', definition: 'to look at something carefully', phase: 'swamp-of-digraphs' },
  { word: 'fish', definition: 'an animal that swims in water and has fins', phase: 'swamp-of-digraphs' },
  { word: 'flag', definition: 'a cloth with colors that stands for something', phase: 'swamp-of-digraphs' },
  { word: 'drum', definition: 'a round instrument you hit to make sound', phase: 'swamp-of-digraphs' },
  { word: 'nest', definition: 'a home that birds build for their eggs', phase: 'swamp-of-digraphs' },
  { word: 'bath', definition: 'washing your body in water', phase: 'swamp-of-digraphs' },
  { word: 'rock', definition: 'a hard piece of stone from the ground', phase: 'swamp-of-digraphs' },
  { word: 'frog', definition: 'a small green animal that jumps and lives near water', phase: 'swamp-of-digraphs' },
  { word: 'shed', definition: 'a small building used for storing things', phase: 'swamp-of-digraphs' },
  // Phase 4: CVCe + vowel team vocabulary
  { word: 'shine', definition: 'to give off bright light', phase: 'volcano-of-long-vowels' },
  { word: 'brave', definition: 'not afraid of danger', phase: 'volcano-of-long-vowels' },
  { word: 'trade', definition: 'to give one thing and get another', phase: 'volcano-of-long-vowels' },
  { word: 'lake', definition: 'a large body of still water', phase: 'volcano-of-long-vowels' },
  { word: 'hope', definition: 'to want something to happen', phase: 'volcano-of-long-vowels' },
  { word: 'hide', definition: 'to put yourself where no one can see', phase: 'volcano-of-long-vowels' },
  { word: 'boat', definition: 'a small vessel that floats on water', phase: 'volcano-of-long-vowels' },
  { word: 'rain', definition: 'water that falls from clouds', phase: 'volcano-of-long-vowels' },
  { word: 'seed', definition: 'a tiny part of a plant that can grow', phase: 'volcano-of-long-vowels' },
  { word: 'team', definition: 'a group that works or plays together', phase: 'volcano-of-long-vowels' },
  { word: 'trail', definition: 'a path through the woods or countryside', phase: 'volcano-of-long-vowels' },
  { word: 'dream', definition: 'pictures and stories your mind makes while sleeping', phase: 'volcano-of-long-vowels' },
  { word: 'stone', definition: 'a hard piece of rock', phase: 'volcano-of-long-vowels' },
  { word: 'prize', definition: 'something you win for doing well', phase: 'volcano-of-long-vowels' },
  { word: 'float', definition: 'to stay on top of water without sinking', phase: 'volcano-of-long-vowels' },
  // Phase 5: R-controlled + multi-syllable vocabulary
  { word: 'barn', definition: 'a farm building for animals and hay', phase: 'raptor-story-ridge' },
  { word: 'farm', definition: 'land used to grow food or raise animals', phase: 'raptor-story-ridge' },
  { word: 'star', definition: 'a bright point of light in the night sky', phase: 'raptor-story-ridge' },
  { word: 'dark', definition: 'without light; hard to see', phase: 'raptor-story-ridge' },
  { word: 'bird', definition: 'an animal with wings and feathers', phase: 'raptor-story-ridge' },
  { word: 'turn', definition: 'to change direction', phase: 'raptor-story-ridge' },
  { word: 'curl', definition: 'a round, curved shape', phase: 'raptor-story-ridge' },
  { word: 'kitten', definition: 'a baby cat', phase: 'raptor-story-ridge' },
  { word: 'basket', definition: 'a container made from woven strips', phase: 'raptor-story-ridge' },
  { word: 'sunset', definition: 'when the sun goes down and the sky turns colors', phase: 'raptor-story-ridge' },
  { word: 'garden', definition: 'a piece of land where plants are grown', phase: 'raptor-story-ridge' },
  { word: 'thunder', definition: 'the loud sound that comes after lightning', phase: 'raptor-story-ridge' },
  { word: 'corner', definition: 'the point where two edges meet', phase: 'raptor-story-ridge' },
  { word: 'perfect', definition: 'without any mistakes or flaws', phase: 'raptor-story-ridge' },
  { word: 'carpet', definition: 'a thick soft covering for a floor', phase: 'raptor-story-ridge' },
  // Phase 6: Advanced vocabulary
  { word: 'shelter', definition: 'a safe place to hide from bad weather', phase: 'dino-discovery-lab' },
  { word: 'clever', definition: 'quick at thinking and solving problems', phase: 'dino-discovery-lab' },
  { word: 'discover', definition: 'to find something for the first time', phase: 'dino-discovery-lab' },
  { word: 'kingdom', definition: 'a land ruled by a king or queen', phase: 'dino-discovery-lab' },
  { word: 'insect', definition: 'a small animal with six legs', phase: 'dino-discovery-lab' },
  { word: 'problem', definition: 'something that is hard to figure out', phase: 'dino-discovery-lab' },
  { word: 'blanket', definition: 'a large soft cover to sit or sleep on', phase: 'dino-discovery-lab' },
  { word: 'picnic', definition: 'eating a meal outside for fun', phase: 'dino-discovery-lab' },
  { word: 'dentist', definition: 'a doctor who helps keep teeth healthy', phase: 'dino-discovery-lab' },
  { word: 'whisper', definition: 'to speak very softly', phase: 'dino-discovery-lab' },
  { word: 'market', definition: 'a place where people buy and sell things', phase: 'dino-discovery-lab' },
  { word: 'feast', definition: 'a large meal with lots of food', phase: 'dino-discovery-lab' },
  { word: 'storm', definition: 'heavy rain with wind and dark clouds', phase: 'dino-discovery-lab' },
  { word: 'bridge', definition: 'a structure built over water or a gap', phase: 'dino-discovery-lab' },
  { word: 'ancient', definition: 'very old, from a long time ago', phase: 'dino-discovery-lab' },
  { word: 'fossil', definition: 'the remains of an animal or plant from long ago', phase: 'dino-discovery-lab' },
  { word: 'explore', definition: 'to travel to new places to learn about them', phase: 'dino-discovery-lab' },
  { word: 'examine', definition: 'to look at something closely and carefully', phase: 'dino-discovery-lab' },
  { word: 'enormous', definition: 'extremely large in size', phase: 'dino-discovery-lab' },
  { word: 'creature', definition: 'any living animal', phase: 'dino-discovery-lab' },
  { word: 'predator', definition: 'an animal that hunts other animals for food', phase: 'dino-discovery-lab' },
  { word: 'excavate', definition: 'to dig carefully to find buried things', phase: 'dino-discovery-lab' },
];

export function getVocabularyForPhase(phase: string): VocabDef[] {
  return ALL_VOCABULARY.filter((v) => v.phase === phase);
}
