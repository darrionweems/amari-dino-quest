export interface RhymeFamily {
  rime: string;
  words: string[];
}

export const RHYME_FAMILIES: RhymeFamily[] = [
  // CVC families (Phases 1-2)
  { rime: '-at', words: ['mat', 'sat', 'bat', 'cat', 'hat', 'pat', 'rat', 'fat', 'flat', 'chat'] },
  { rime: '-an', words: ['pan', 'man', 'can', 'fan', 'ran', 'tan', 'van', 'ban', 'than'] },
  { rime: '-ap', words: ['tap', 'map', 'nap', 'cap', 'gap', 'lap', 'rap', 'sap', 'snap', 'clap', 'trap'] },
  { rime: '-in', words: ['pin', 'tin', 'fin', 'win', 'bin', 'din', 'sin', 'thin', 'shin', 'chin', 'spin', 'grin'] },
  { rime: '-it', words: ['sit', 'pit', 'fit', 'bit', 'hit', 'kit', 'lit', 'wit'] },
  { rime: '-ip', words: ['sip', 'tip', 'dip', 'hip', 'lip', 'rip', 'zip', 'ship', 'chip', 'whip', 'skip', 'trip', 'drip', 'clip', 'flip', 'slip'] },
  { rime: '-ig', words: ['dig', 'fig', 'big', 'pig', 'wig', 'jig', 'rig'] },
  { rime: '-og', words: ['dog', 'fog', 'hog', 'log', 'jog', 'bog', 'frog'] },
  { rime: '-ot', words: ['dot', 'got', 'hot', 'lot', 'not', 'pot', 'cot', 'spot'] },
  { rime: '-op', words: ['mop', 'hop', 'pop', 'top', 'cop', 'stop', 'shop', 'chop', 'drop', 'crop'] },
  { rime: '-ug', words: ['bug', 'hug', 'rug', 'mug', 'dug', 'jug', 'tug', 'slug'] },
  { rime: '-ut', words: ['cut', 'gut', 'but', 'hut', 'nut', 'put', 'rut', 'shut'] },
  { rime: '-ub', words: ['cub', 'hub', 'pub', 'rub', 'sub', 'tub', 'club'] },
  { rime: '-ed', words: ['bed', 'red', 'fed', 'led', 'wed', 'shed', 'sled'] },
  { rime: '-en', words: ['hen', 'men', 'pen', 'ten', 'den', 'then', 'when'] },
  { rime: '-eg', words: ['beg', 'peg', 'leg'] },
  // Digraph/blend families (Phase 3)
  { rime: '-ish', words: ['fish', 'dish', 'wish'] },
  { rime: '-ush', words: ['rush', 'bush', 'push'] },
  { rime: '-ath', words: ['bath', 'path', 'math'] },
  { rime: '-uck', words: ['duck', 'luck', 'truck', 'stuck'] },
  { rime: '-ock', words: ['rock', 'sock', 'lock', 'clock', 'block'] },
  { rime: '-ick', words: ['kick', 'pick', 'sick', 'thick', 'stick', 'trick'] },
  { rime: '-ack', words: ['back', 'pack', 'black', 'crack', 'snack', 'track'] },
  { rime: '-est', words: ['best', 'nest', 'rest', 'test', 'west', 'chest'] },
  { rime: '-ump', words: ['jump', 'bump', 'dump', 'pump'] },
  { rime: '-amp', words: ['lamp', 'camp', 'damp', 'stamp', 'clamp'] },
  { rime: '-and', words: ['hand', 'band', 'land', 'sand', 'stand'] },
  { rime: '-end', words: ['bend', 'send', 'mend', 'blend'] },
  { rime: '-ust', words: ['dust', 'must', 'just', 'rust'] },
  // CVCe families (Phase 4)
  { rime: '-ake', words: ['cake', 'make', 'lake', 'bake', 'take', 'shake'] },
  { rime: '-ame', words: ['name', 'came', 'game', 'same', 'flame'] },
  { rime: '-ate', words: ['gate', 'late', 'date', 'plate', 'state'] },
  { rime: '-ike', words: ['bike', 'like', 'hike'] },
  { rime: '-ide', words: ['ride', 'hide', 'side', 'wide', 'slide'] },
  { rime: '-ime', words: ['time', 'dime', 'lime'] },
  { rime: '-ine', words: ['line', 'mine', 'fine', 'nine', 'pine', 'shine'] },
  { rime: '-ope', words: ['hope', 'rope'] },
  { rime: '-one', words: ['bone', 'cone', 'stone', 'phone'] },
  { rime: '-ose', words: ['nose', 'rose', 'close', 'those'] },
  { rime: '-ote', words: ['note', 'vote'] },
  { rime: '-ute', words: ['cute', 'mute', 'flute'] },
  { rime: '-ule', words: ['rule', 'mule'] },
  // Vowel team families (Phase 4)
  { rime: '-ain', words: ['rain', 'main', 'pain', 'train', 'brain'] },
  { rime: '-ail', words: ['tail', 'mail', 'pail', 'nail', 'snail', 'trail'] },
  { rime: '-ait', words: ['wait', 'bait'] },
  { rime: '-ay', words: ['play', 'stay', 'day', 'say', 'way', 'spray'] },
  { rime: '-eed', words: ['seed', 'feed', 'need', 'weed', 'speed'] },
  { rime: '-eat', words: ['meat', 'heat', 'seat', 'beat', 'treat'] },
  { rime: '-ead', words: ['read', 'lead', 'bead'] },
  { rime: '-oat', words: ['boat', 'coat', 'goat', 'float'] },
  { rime: '-oad', words: ['road', 'load', 'toad'] },
  { rime: '-ow', words: ['grow', 'show', 'snow', 'blow', 'flow', 'slow'] },
  // R-controlled families (Phase 5)
  { rime: '-ar', words: ['car', 'star', 'far', 'bar', 'jar'] },
  { rime: '-ark', words: ['bark', 'park', 'dark', 'shark'] },
  { rime: '-arm', words: ['farm', 'harm', 'charm'] },
  { rime: '-ard', words: ['card', 'yard', 'hard', 'guard'] },
  { rime: '-orn', words: ['corn', 'horn', 'born', 'torn', 'worn'] },
  { rime: '-ort', words: ['sort', 'fort', 'port', 'short', 'sport'] },
  { rime: '-urn', words: ['burn', 'turn', 'churn'] },
  { rime: '-irt', words: ['dirt', 'shirt', 'skirt'] },
  { rime: '-irl', words: ['girl', 'curl', 'twirl'] },
  { rime: '-urt', words: ['hurt'] },
];

export function getRhymeFamily(rime: string): RhymeFamily | undefined {
  return RHYME_FAMILIES.find((f) => f.rime === rime);
}

export function findRhymeFamilyForWord(word: string): RhymeFamily | undefined {
  return RHYME_FAMILIES.find((f) => f.words.includes(word));
}
