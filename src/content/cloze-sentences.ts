export interface ClozeDef {
  sentence: string;    // "The ___ sat on the mat."
  answer: string;      // "cat"
  distractors: string[];  // ["dog", "sun"]
  phase: string;
}

export const ALL_CLOZE: ClozeDef[] = [
  // ── Phase 1: hatchling-hatchery (15) ──
  { sentence: 'The ___ sat on the mat.', answer: 'cat', distractors: ['dog', 'sun'], phase: 'hatchling-hatchery' },
  { sentence: 'I see a big ___.', answer: 'bug', distractors: ['rug', 'mug'], phase: 'hatchling-hatchery' },
  { sentence: 'The ___ is in the pen.', answer: 'hen', distractors: ['ten', 'bed'], phase: 'hatchling-hatchery' },
  { sentence: 'A ___ can hop fast.', answer: 'frog', distractors: ['log', 'fog'], phase: 'hatchling-hatchery' },
  { sentence: 'The sun is ___.', answer: 'hot', distractors: ['red', 'big'], phase: 'hatchling-hatchery' },
  { sentence: 'I sat on the ___.', answer: 'bed', distractors: ['pet', 'wet'], phase: 'hatchling-hatchery' },
  { sentence: 'The dog can ___.', answer: 'dig', distractors: ['sit', 'nap'], phase: 'hatchling-hatchery' },
  { sentence: 'I got a red ___.', answer: 'cup', distractors: ['bus', 'pup'], phase: 'hatchling-hatchery' },
  { sentence: 'The ___ ran to the den.', answer: 'fox', distractors: ['box', 'mop'], phase: 'hatchling-hatchery' },
  { sentence: 'A pig is in the ___.', answer: 'mud', distractors: ['tub', 'rug'], phase: 'hatchling-hatchery' },
  { sentence: 'I can ___ the ball.', answer: 'hit', distractors: ['sit', 'fit'], phase: 'hatchling-hatchery' },
  { sentence: 'The ___ is on the log.', answer: 'ant', distractors: ['bat', 'rat'], phase: 'hatchling-hatchery' },
  { sentence: 'He bit the ___.', answer: 'nut', distractors: ['cup', 'bus'], phase: 'hatchling-hatchery' },
  { sentence: 'I put it in the ___.', answer: 'box', distractors: ['fox', 'pot'], phase: 'hatchling-hatchery' },
  { sentence: 'The hat is on the ___.', answer: 'peg', distractors: ['leg', 'bed'], phase: 'hatchling-hatchery' },

  // ── Phase 2: bone-builder-basin (15) ──
  { sentence: 'The dog ___ on the mat.', answer: 'sat', distractors: ['ran', 'hid'], phase: 'bone-builder-basin' },
  { sentence: 'I can ___ the pan.', answer: 'tap', distractors: ['nap', 'map'], phase: 'bone-builder-basin' },
  { sentence: 'The tin has a ___.', answer: 'lid', distractors: ['rib', 'pin'], phase: 'bone-builder-basin' },
  { sentence: 'She ___ on the cot.', answer: 'napped', distractors: ['dipped', 'sipped'], phase: 'bone-builder-basin' },
  { sentence: 'The wet ___ hid on the bed.', answer: 'cat', distractors: ['rat', 'bat'], phase: 'bone-builder-basin' },
  { sentence: 'I ___ a big pit.', answer: 'dug', distractors: ['cut', 'hug'], phase: 'bone-builder-basin' },
  { sentence: 'The man cut the ___.', answer: 'log', distractors: ['dog', 'fog'], phase: 'bone-builder-basin' },
  { sentence: 'A ___ ran to its den.', answer: 'rat', distractors: ['cat', 'bat'], phase: 'bone-builder-basin' },
  { sentence: 'The ___ got gas and ran.', answer: 'van', distractors: ['man', 'pan'], phase: 'bone-builder-basin' },
  { sentence: 'I let the cat ___ the milk.', answer: 'lap', distractors: ['tap', 'nap'], phase: 'bone-builder-basin' },
  { sentence: 'The vet ___ the pup.', answer: 'pet', distractors: ['let', 'set'], phase: 'bone-builder-basin' },
  { sentence: 'A big ham sat in the ___.', answer: 'pan', distractors: ['van', 'can'], phase: 'bone-builder-basin' },
  { sentence: 'I can hop on one ___.', answer: 'leg', distractors: ['peg', 'beg'], phase: 'bone-builder-basin' },
  { sentence: 'The ___ is on the map.', answer: 'pin', distractors: ['tin', 'bin'], phase: 'bone-builder-basin' },
  { sentence: 'He ___ the cup on the rim.', answer: 'set', distractors: ['let', 'bet'], phase: 'bone-builder-basin' },

  // ── Phase 3: swamp-of-digraphs (15) ──
  { sentence: 'The ___ went past the dock.', answer: 'ship', distractors: ['fish', 'dish'], phase: 'swamp-of-digraphs' },
  { sentence: 'She had a ___ and a drink.', answer: 'chip', distractors: ['ship', 'whip'], phase: 'swamp-of-digraphs' },
  { sentence: 'The fish swam in the ___.', answer: 'pond', distractors: ['shed', 'nest'], phase: 'swamp-of-digraphs' },
  { sentence: 'I wish I had a ___.', answer: 'shell', distractors: ['spell', 'smell'], phase: 'swamp-of-digraphs' },
  { sentence: 'The duck hid in the ___.', answer: 'shed', distractors: ['bed', 'red'], phase: 'swamp-of-digraphs' },
  { sentence: '___ the log and stack it up.', answer: 'Chop', distractors: ['Drop', 'Stop'], phase: 'swamp-of-digraphs' },
  { sentence: 'The ___ fell with a snap.', answer: 'rock', distractors: ['sock', 'lock'], phase: 'swamp-of-digraphs' },
  { sentence: 'Grab the ___ and run fast!', answer: 'flag', distractors: ['frog', 'drum'], phase: 'swamp-of-digraphs' },
  { sentence: 'The best nest is in the ___.', answer: 'chest', distractors: ['nest', 'rest'], phase: 'swamp-of-digraphs' },
  { sentence: 'Step on the ___ to the bath.', answer: 'path', distractors: ['math', 'bath'], phase: 'swamp-of-digraphs' },
  { sentence: 'The ___ ran from the drum.', answer: 'crab', distractors: ['grab', 'trap'], phase: 'swamp-of-digraphs' },
  { sentence: 'A ___ stick snapped in the wind.', answer: 'thin', distractors: ['thick', 'this'], phase: 'swamp-of-digraphs' },
  { sentence: 'The frog sat on a ___.', answer: 'stump', distractors: ['stomp', 'clump'], phase: 'swamp-of-digraphs' },
  { sentence: '___ the dish and set it down.', answer: 'Scrub', distractors: ['Crush', 'Brush'], phase: 'swamp-of-digraphs' },
  { sentence: 'The swift cat ___ past the shed.', answer: 'dashed', distractors: ['crashed', 'smashed'], phase: 'swamp-of-digraphs' },

  // ── Phase 4: volcano-of-long-vowels (15) ──
  { sentence: 'I like to ___ my bike.', answer: 'ride', distractors: ['hide', 'side'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The ___ was by the lake.', answer: 'cake', distractors: ['lake', 'make'], phase: 'volcano-of-long-vowels' },
  { sentence: 'We came home to ___ a game.', answer: 'play', distractors: ['stay', 'say'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The rain fell on the ___ of the goat.', answer: 'tail', distractors: ['mail', 'pail'], phase: 'volcano-of-long-vowels' },
  { sentence: 'I need a ___ to grow a tree.', answer: 'seed', distractors: ['weed', 'feed'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The coat was on the ___.', answer: 'boat', distractors: ['goat', 'moat'], phase: 'volcano-of-long-vowels' },
  { sentence: 'Wait for the ___ to come today.', answer: 'mail', distractors: ['rail', 'tail'], phase: 'volcano-of-long-vowels' },
  { sentence: 'She made a fine ___ with the rope.', answer: 'line', distractors: ['vine', 'pine'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The cute ___ ate a huge rose.', answer: 'mule', distractors: ['rule', 'tube'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The ___ bird can stay and play.', answer: 'free', distractors: ['tree', 'three'], phase: 'volcano-of-long-vowels' },
  { sentence: 'A ___ sat on a stone near the trail.', answer: 'toad', distractors: ['road', 'load'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The ___ flew low near the bay.', answer: 'crane', distractors: ['plane', 'train'], phase: 'volcano-of-long-vowels' },
  { sentence: 'She broke the ___ and saved the day.', answer: 'code', distractors: ['rode', 'node'], phase: 'volcano-of-long-vowels' },
  { sentence: 'The sheep can ___ in the shade.', answer: 'sleep', distractors: ['keep', 'creep'], phase: 'volcano-of-long-vowels' },
  { sentence: 'Load the boat and ___ to the bay.', answer: 'sail', distractors: ['fail', 'tail'], phase: 'volcano-of-long-vowels' },

  // ── Phase 5: raptor-story-ridge (15) ──
  { sentence: 'The bird sat on the ___ under the dark sky.', answer: 'barn', distractors: ['farm', 'park'], phase: 'raptor-story-ridge' },
  { sentence: 'The girl saw a ___ in the park.', answer: 'star', distractors: ['car', 'bar'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ hid in the basket.', answer: 'kitten', distractors: ['mitten', 'button'], phase: 'raptor-story-ridge' },
  { sentence: 'Turn left at the ___ in the road.', answer: 'fork', distractors: ['cork', 'pork'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ ran from the farm to the fort.', answer: 'rabbit', distractors: ['parrot', 'ferret'], phase: 'raptor-story-ridge' },
  { sentence: 'Her curl fell on the ___.', answer: 'fern', distractors: ['turn', 'burn'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ made the corn look like gold.', answer: 'sunset', distractors: ['market', 'carpet'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ and napkin fell from the puppet.', answer: 'muffin', distractors: ['button', 'ribbon'], phase: 'raptor-story-ridge' },
  { sentence: 'The farmer carried a ___ to the garden.', answer: 'ladder', distractors: ['hammer', 'platter'], phase: 'raptor-story-ridge' },
  { sentence: 'Her sister spotted a ___ near the river.', answer: 'turtle', distractors: ['purple', 'circle'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ roared and the storm grew darker.', answer: 'thunder', distractors: ['winter', 'number'], phase: 'raptor-story-ridge' },
  { sentence: 'A ___ hung its web in the corner.', answer: 'spider', distractors: ['rider', 'cider'], phase: 'raptor-story-ridge' },
  { sentence: 'The ___ parked the car behind the market.', answer: 'mother', distractors: ['brother', 'father'], phase: 'raptor-story-ridge' },
  { sentence: 'The carpenter built a ___ for the corner.', answer: 'shelf', distractors: ['belt', 'self'], phase: 'raptor-story-ridge' },
  { sentence: 'The horse trotted over the ___ toward the farm.', answer: 'bridge', distractors: ['ridge', 'ledge'], phase: 'raptor-story-ridge' },

  // ── Phase 6: dino-discovery-lab (5) ──
  { sentence: 'The explorer ___ ancient fossils in the canyon.', answer: 'discovered', distractors: ['delivered', 'destroyed'], phase: 'dino-discovery-lab' },
  { sentence: 'Scientists ___ the skeleton and measured every bone.', answer: 'examined', distractors: ['ignored', 'decorated'], phase: 'dino-discovery-lab' },
  { sentence: 'The ___ erupted and covered the valley with ash.', answer: 'volcano', distractors: ['tornado', 'mountain'], phase: 'dino-discovery-lab' },
  { sentence: 'Careful ___ revealed a cluster of preserved eggs.', answer: 'excavation', distractors: ['examination', 'celebration'], phase: 'dino-discovery-lab' },
  { sentence: 'The ___ stalked its prey through the dense forest.', answer: 'predator', distractors: ['explorer', 'wanderer'], phase: 'dino-discovery-lab' },
];

export function getClozeForPhase(phase: string): ClozeDef[] {
  return ALL_CLOZE.filter((c) => c.phase === phase);
}
