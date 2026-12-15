// scenes.js — the 12 painted cases. Pure data, no DOM.
// Scene space is 600x470. Each scene lists base elements; each of its 7
// differences modifies one element in the right-hand panel (or adds one).
// Every difference is a story clue: finding it reveals its clue line.

export const SCENE_W = 600;
export const SCENE_H = 470;

const E = (k, x, y, s, c, o = {}) => ({ k, x, y, s, c, ...o });
// D(type, targetElementIndex, clue, opts) — opts: c2 alt colour, dx/dy move,
// f resize factor, t2 alt text, pat2 alt pattern, el added element, r hit radius.
const D = (type, target, clue, o = {}) => ({ type, target, clue, ...o });

export const DIFF_TYPES = ['missing', 'color', 'moved', 'added', 'resized', 'flipped', 'text', 'pattern'];

export const SCENES = [
  {
    id: 'dawn-waterfront', name: 'Dawn Waterfront', caseTitle: 'Case 1 · The Vanishing Kite',
    sky: ['#ffe3b3', '#ff9e9e'], ground: { y: 330, c: '#1d7a8c' }, backdrop: 'sea', time: 150,
    intro: 'At dawn someone rearranged the waterfront. Seven clues say who.',
    solution: 'The kite-flyer swapped the pier sign, repainted a boat and slipped away by fish-light — the harbour master’s own daughter, rehearsing a surprise parade.',
    elements: [
      E('sun', 105, 92, 46, '#ffb703'),            // 0
      E('cloud', 295, 66, 36, '#ffffff'),          // 1
      E('cloud', 478, 112, 28, '#fff1e6'),         // 2
      E('kite', 418, 152, 36, '#e63946'),          // 3
      E('bird', 205, 142, 22, '#3a3a5e'),          // 4
      E('bird', 258, 178, 17, '#3a3a5e'),          // 5
      E('lighthouse', 72, 268, 56, '#e63946'),     // 6
      E('boat', 228, 362, 54, '#2a9d8f'),          // 7
      E('boat', 432, 388, 46, '#f4842c'),          // 8
      E('flag', 522, 238, 32, '#7b2d8b'),          // 9
      E('wave', 140, 428, 34, '#bfeef5'),          // 10
      E('sign', 512, 356, 36, '#8a5a33', { t: 'PIER 3', w: 96 }), // 11
      E('crate', 152, 312, 32, '#b07a45'),         // 12
      E('barrel', 330, 316, 27, '#3f7d4e'),        // 13
      E('balloon', 352, 84, 27, '#ef6aa5', { pat: 'dots' }), // 14
    ],
    diffs: [
      D('missing', 3, 'The red kite is gone — cut loose before sunrise.'),
      D('color', 8, 'The orange boat was repainted purple overnight.', { c2: '#7b2d8b' }),
      D('moved', 9, 'The purple flag moved down the pier.', { dx: -95, dy: 30 }),
      D('added', -1, 'A blue fish surfaced where none swam yesterday.', { el: E('fish', 338, 430, 28, '#4361ee') }),
      D('text', 11, 'The sign now reads PIER 8, not PIER 3.', { t2: 'PIER 8' }),
      D('resized', 12, 'That crate grew — something is hidden inside.', { f: 1.55 }),
      D('pattern', 14, 'The balloon’s dots became stripes.', { pat2: 'stripes' }),
    ],
  },
  {
    id: 'sunny-plaza', name: 'Sunny Plaza', caseTitle: 'Case 2 · The Swapped Sign',
    sky: ['#aee3ff', '#e8f9ff'], ground: { y: 348, c: '#e8c98f' }, backdrop: 'town', time: 150,
    intro: 'The plaza café opened to find its morning rearranged.',
    solution: 'A rival baker swapped the sign, hid the cat’s cushion and moved the balloons — all to steal the breakfast crowd. The cat led us straight to him.',
    elements: [
      E('sun', 520, 78, 42, '#ffd60a'),            // 0
      E('cloud', 150, 70, 34, '#ffffff'),          // 1
      E('house', 118, 268, 74, '#f4a261'),         // 2
      E('house', 478, 268, 74, '#90be6d'),         // 3
      E('awning', 118, 318, 52, '#e63946', { pat: 'stripes' }), // 4
      E('sign', 300, 210, 38, '#6a4c2f', { t: 'CAFE', w: 104 }), // 5
      E('tree', 300, 300, 58, '#2a9d4f'),          // 6
      E('lamp', 205, 322, 34, '#37474f'),          // 7
      E('cat', 392, 402, 30, '#f4842c'),           // 8
      E('balloon', 420, 130, 28, '#4361ee', { pat: 'stripes' }), // 9
      E('flag', 300, 120, 30, '#e63946'),          // 10
      E('bench', 300, 408, 44, '#8a5a33'),         // 11
      E('flower', 70, 420, 24, '#ef6aa5'),         // 12
      E('bird', 210, 150, 20, '#3a3a5e'),          // 13
      E('crate', 520, 402, 30, '#b07a45'),         // 14
    ],
    diffs: [
      D('color', 4, 'The café awning changed from red to teal.', { c2: '#12808a' }),
      D('missing', 8, 'The plaza cat has vanished from its sunny spot.'),
      D('added', -1, 'A new yellow flower bloomed overnight.', { el: E('flower', 540, 430, 26, '#ffd60a') }),
      D('flipped', 10, 'The plaza flag now flies the other way.'),
      D('resized', 6, 'The plaza tree looks taller than yesterday.', { f: 1.45 }),
      D('text', 5, 'CAFE became CAKE on the hanging sign.', { t2: 'CAKE' }),
      D('moved', 9, 'The blue balloon drifted down across the plaza.', { dx: -60, dy: 130 }),
    ],
  },
  {
    id: 'pine-forest', name: 'Pine Forest', caseTitle: 'Case 3 · The Cold Campfire',
    sky: ['#2b4a6f', '#7fb069'], ground: { y: 352, c: '#2d5a3d' }, backdrop: 'hills', time: 150,
    intro: 'A camper woke to a cold fire and a forest that had shifted.',
    solution: 'A sleepwalking camper moved the trail sign and doused the fire; the owl watched it all, blinking from the other branch.',
    elements: [
      E('moon', 512, 80, 40, '#f7e8a0'),           // 0
      E('star', 120, 70, 18, '#ffffff'),           // 1
      E('star', 300, 52, 14, '#ffffff'),           // 2
      E('pine', 80, 272, 72, '#1e5c3a'),           // 3
      E('pine', 520, 262, 78, '#17492e'),          // 4
      E('pine', 190, 300, 54, '#256b45'),          // 5
      E('tent', 330, 372, 62, '#f4842c', { pat: 'stripes' }), // 6
      E('fire', 452, 404, 34, '#ff7b33'),          // 7
      E('mushroom', 120, 418, 28, '#e63946', { pat: 'plain' }), // 8
      E('bird', 262, 168, 34, '#8a5a33'),          // 9
      E('sign', 452, 300, 34, '#6a4c2f', { t: 'TRAIL 2', w: 110 }), // 10
      E('butterfly', 380, 210, 24, '#9b5de5'),     // 11
      E('bush', 240, 420, 36, '#2a7d4f'),          // 12
      E('flower', 540, 428, 22, '#ef6aa5'),        // 13
    ],
    diffs: [
      D('missing', 7, 'The campfire is out — doused, not burned down.'),
      D('color', 6, 'The tent turned blue while its owner slept.', { c2: '#4361ee' }),
      D('added', -1, 'A second mushroom sprouted by the path.', { el: E('mushroom', 196, 432, 24, '#f4a261', { pat: 'dots' }) }),
      D('flipped', 9, 'The owl turned to face the other way.'),
      D('resized', 4, 'That pine grew a whole crown overnight.', { f: 1.4 }),
      D('text', 10, 'TRAIL 2 became TRAIL 5 on the signpost.', { t2: 'TRAIL 5' }),
      D('pattern', 8, 'The red mushroom grew white spots.', { pat2: 'dots' }),
    ],
  },
  {
    id: 'neon-city', name: 'Neon City Night', caseTitle: 'Case 4 · The Dark Window',
    sky: ['#141b3d', '#3a2a6b'], ground: { y: 384, c: '#23233d' }, backdrop: 'city', time: 145,
    intro: 'One hotel window went dark, and the whole street changed with it.',
    solution: 'The night clerk repainted the taxi, moved the cat’s bowl and killed one window light to signal a secret guest’s arrival.',
    elements: [
      E('moon', 92, 82, 42, '#f7e8a0'),            // 0
      E('star', 250, 60, 16, '#ffffff'),           // 1
      E('star', 430, 48, 13, '#ffffff'),           // 2
      E('building', 130, 262, 76, '#2e3a67', { h: 240, pat: 'lit' }), // 3
      E('building', 310, 238, 84, '#3d2b5c', { h: 288, pat: 'lit' }), // 4
      E('building', 490, 272, 72, '#24365e', { h: 220, pat: 'lit' }), // 5
      E('sign', 310, 150, 36, '#ff2e88', { t: 'HOTEL', w: 118 }), // 6
      E('car', 190, 414, 58, '#ffd60a'),           // 7
      E('lamp', 420, 356, 36, '#ffd60a'),          // 8
      E('lamp', 64, 356, 36, '#ffd60a'),           // 9
      E('flag', 490, 140, 30, '#00c2a8'),          // 10
      E('cat', 330, 430, 28, '#c9ced6'),           // 11
      E('sign', 120, 330, 30, '#00c2ff', { t: 'BAR', w: 84 }), // 12
    ],
    diffs: [
      D('color', 7, 'The yellow taxi was repainted pink.', { c2: '#ff2e88' }),
      D('missing', 8, 'A street lamp went dark on the corner.'),
      D('flipped', 10, 'The rooftop flag reversed direction.'),
      D('text', 12, 'BAR became BUS on the neon sign.', { t2: 'BUS' }),
      D('pattern', 4, 'The hotel windows changed their pattern of light.', { pat2: 'sparse' }),
      D('resized', 0, 'The moon looks bigger tonight.', { f: 1.45 }),
      D('moved', 11, 'The alley cat moved down the street.', { dx: 150, dy: -6 }),
    ],
  },
  {
    id: 'cozy-kitchen', name: 'Cozy Kitchen', caseTitle: 'Case 5 · The Extra Teacup',
    sky: ['#f7e3c3', '#f2d5a7'], ground: { y: 372, c: '#b07a45' }, backdrop: 'wall', time: 145,
    intro: 'Breakfast was set for two. By morning, a third cup had appeared.',
    solution: 'Grandma’s neighbour had been sneaking in to feed the cat and read by lamplight — the third cup was hers, left in a hurry.',
    elements: [
      E('window', 110, 150, 62, '#aee3ff', { pat: 'curtain' }), // 0
      E('clock', 300, 110, 44, '#ffffff', { t: '7' }), // 1
      E('shelf', 478, 140, 66, '#8a5a33'),         // 2
      E('table', 300, 360, 84, '#a06a3b'),         // 3
      E('cup', 238, 318, 26, '#e63946'),           // 4
      E('cup', 362, 318, 26, '#4361ee'),           // 5
      E('chair', 150, 372, 46, '#2a9d8f'),         // 6
      E('cat', 478, 420, 30, '#3a3a5e'),           // 7
      E('flower', 540, 300, 30, '#ef6aa5'),        // 8
      E('sign', 300, 196, 32, '#6a4c2f', { t: 'TEA', w: 88 }), // 9
      E('lamp', 478, 250, 30, '#ffd60a'),          // 10
      E('book', 110, 330, 30, '#7b2d8b'),          // 11
    ],
    diffs: [
      D('added', -1, 'A third teacup appeared on the table.', { el: E('cup', 300, 306, 26, '#2a9d4f') }),
      D('missing', 7, 'The kitchen cat is missing from its mat.'),
      D('color', 6, 'The teal chair was repainted red.', { c2: '#e63946' }),
      D('text', 1, 'The clock jumped from 7 to 9.', { t2: '9' }),
      D('moved', 11, 'The purple book moved across the room.', { dx: 330, dy: -180 }),
      D('resized', 8, 'The potted flower grew overnight.', { f: 1.55 }),
      D('pattern', 0, 'The window curtains changed pattern.', { pat2: 'dots' }),
    ],
  },
  {
    id: 'flower-garden', name: 'Flower Garden', caseTitle: 'Case 6 · The Turned Butterfly',
    sky: ['#b8ecff', '#eaffea'], ground: { y: 330, c: '#57a773' }, backdrop: 'hills', time: 145,
    intro: 'The gardener swears the garden rearranged itself at noon.',
    solution: 'A visiting beekeeper moved the kite, swapped the blooms and chased the bee home — the butterfly turned to watch her leave.',
    elements: [
      E('sun', 84, 80, 44, '#ffd60a'),             // 0
      E('cloud', 330, 66, 36, '#ffffff'),          // 1
      E('tree', 500, 240, 78, '#2a9d4f'),          // 2
      E('flower', 90, 410, 30, '#e63946'),         // 3
      E('flower', 190, 430, 26, '#ffd60a'),        // 4
      E('flower', 330, 416, 30, '#ef6aa5'),        // 5
      E('butterfly', 240, 200, 34, '#9b5de5'),     // 6
      E('butterfly', 430, 150, 26, '#f4842c'),     // 7
      E('bee', 150, 250, 24, '#ffd60a'),           // 8
      E('bush', 420, 400, 48, '#2a7d4f'),          // 9
      E('fence', 210, 352, 60, '#e8dcc8'),         // 10
      E('bird', 380, 96, 20, '#3a3a5e'),           // 11
      E('mushroom', 540, 432, 26, '#e63946', { pat: 'plain' }), // 12
      E('kite', 140, 140, 32, '#4361ee'),          // 13
    ],
    diffs: [
      D('flipped', 6, 'The purple butterfly turned around.'),
      D('color', 3, 'The red flower turned blue.', { c2: '#4361ee' }),
      D('missing', 8, 'The bee has left the garden.'),
      D('added', -1, 'A white flower opened by the fence.', { el: E('flower', 470, 440, 26, '#ffffff') }),
      D('resized', 9, 'That bush swelled twice its size.', { f: 1.6 }),
      D('moved', 13, 'The blue kite drifted over the tree.', { dx: 250, dy: -30 }),
      D('pattern', 12, 'The mushroom grew spots.', { pat2: 'dots' }),
    ],
  },
  {
    id: 'sandy-beach', name: 'Sandy Beach', caseTitle: 'Case 7 · The Second Umbrella',
    sky: ['#8fe3ff', '#e0fbff'], ground: { y: 356, c: '#f2d492' }, backdrop: 'sea', time: 140,
    intro: 'The lifeguard left one umbrella. Morning brought changes.',
    solution: 'A dawn swimmer moved the balloon, repainted the boat and left a starfish trail — she was marking where she buried her wedding ring.',
    elements: [
      E('sun', 520, 76, 44, '#ffd60a'),            // 0
      E('cloud', 160, 70, 34, '#ffffff'),          // 1
      E('umbrella', 150, 330, 58, '#e63946', { pat: 'stripes' }), // 2
      E('umbrella', 420, 340, 52, '#4361ee', { pat: 'stripes' }), // 3
      E('boat', 310, 268, 48, '#f4842c'),          // 4
      E('wave', 120, 300, 32, '#ffffff'),          // 5
      E('fish', 480, 300, 26, '#2a9d8f'),          // 6
      E('crab', 260, 424, 30, '#e63946'),          // 7
      E('tree', 64, 262, 62, '#2a9d4f'),           // 8
      E('sign', 540, 392, 34, '#6a4c2f', { t: 'BAY 1', w: 96 }), // 9
      E('balloon', 330, 130, 28, '#ef6aa5', { pat: 'dots' }), // 10
      E('star', 370, 438, 24, '#f4842c'),          // 11
      E('bird', 220, 150, 20, '#3a3a5e'),          // 12
    ],
    diffs: [
      D('pattern', 2, 'The red umbrella’s stripes became dots.', { pat2: 'dots' }),
      D('missing', 7, 'The crab has scuttled away.'),
      D('color', 4, 'The orange boat turned teal.', { c2: '#12808a' }),
      D('text', 9, 'BAY 1 became BAY 4 on the sign.', { t2: 'BAY 4' }),
      D('added', -1, 'A second starfish washed ashore.', { el: E('star', 120, 442, 24, '#9b5de5') }),
      D('flipped', 6, 'The fish turned to swim the other way.'),
      D('moved', 10, 'The pink balloon drifted down the beach.', { dx: -190, dy: 60 }),
    ],
  },
  {
    id: 'train-station', name: 'Train Station', caseTitle: 'Case 8 · The Wrong Platform',
    sky: ['#f7c59f', '#ffe8d6'], ground: { y: 376, c: '#8d8da8' }, backdrop: 'town', time: 140,
    intro: 'The 6:10 left from the wrong platform — or did the signs move?',
    solution: 'A prankster conductor swapped the platform number, repainted the train’s stripe and hid a suitcase to delay his own departure.',
    elements: [
      E('sun', 84, 76, 40, '#ffb703'),             // 0
      E('building', 512, 220, 70, '#7a6a8f', { h: 210, pat: 'lit' }), // 1
      E('train', 270, 330, 92, '#2a9d8f'),         // 2
      E('clock', 430, 120, 42, '#ffffff', { t: '6' }), // 3
      E('sign', 180, 150, 36, '#37474f', { t: 'PLATFORM 2', w: 170 }), // 4
      E('lamp', 70, 320, 34, '#ffd60a'),           // 5
      E('lamp', 540, 330, 34, '#ffd60a'),          // 6
      E('bench', 450, 420, 46, '#8a5a33'),         // 7
      E('crate', 120, 424, 32, '#b07a45'),         // 8
      E('crate', 176, 432, 26, '#7b2d8b'),         // 9
      E('cat', 330, 436, 28, '#f4842c'),           // 10
      E('flag', 430, 210, 28, '#e63946'),          // 11
      E('bird', 300, 84, 20, '#3a3a5e'),           // 12
    ],
    diffs: [
      D('text', 4, 'PLATFORM 2 became PLATFORM 5.', { t2: 'PLATFORM 5' }),
      D('color', 2, 'The teal train turned red.', { c2: '#c62f3b' }),
      D('missing', 8, 'A suitcase crate vanished from the platform.'),
      D('moved', 10, 'The station cat moved to the bench.', { dx: 150, dy: -16 }),
      D('resized', 3, 'The station clock grew larger.', { f: 1.5 }),
      D('flipped', 11, 'The signal flag reversed.'),
      D('added', -1, 'A second bird landed on the wires.', { el: E('bird', 210, 88, 20, '#7b2d8b') }),
    ],
  },
  {
    id: 'bakery-street', name: 'Bakery Street', caseTitle: 'Case 9 · Bread or Cakes?',
    sky: ['#ffe8c9', '#fff6e8'], ground: { y: 366, c: '#c9a689' }, backdrop: 'town', time: 140,
    intro: 'The bakery sign changed overnight. So did half the street.',
    solution: 'The baker’s son rebranded the shop to cakes, hid the cat from the health inspector and moved the flour crates before dawn.',
    elements: [
      E('sun', 532, 72, 40, '#ffd60a'),            // 0
      E('cloud', 140, 64, 32, '#ffffff'),          // 1
      E('house', 140, 262, 80, '#f2c6a0'),         // 2
      E('house', 462, 262, 80, '#a8d8ea'),         // 3
      E('awning', 140, 322, 56, '#e63946', { pat: 'stripes' }), // 4
      E('sign', 300, 170, 38, '#6a4c2f', { t: 'BREAD', w: 120 }), // 5
      E('lamp', 300, 330, 34, '#37474f'),          // 6
      E('tree', 300, 262, 52, '#2a9d4f'),          // 7
      E('cat', 220, 420, 28, '#3a3a5e'),           // 8
      E('bike', 420, 414, 44, '#4361ee'),          // 9
      E('flower', 64, 424, 24, '#ef6aa5'),         // 10
      E('flag', 462, 150, 28, '#f4842c'),          // 11
      E('crate', 540, 420, 30, '#b07a45'),         // 12
      E('bird', 380, 96, 18, '#3a3a5e'),           // 13
    ],
    diffs: [
      D('text', 5, 'BREAD became CAKES on the shop sign.', { t2: 'CAKES' }),
      D('pattern', 4, 'The awning’s stripes became dots.', { pat2: 'dots' }),
      D('missing', 8, 'The bakery cat is hiding somewhere.'),
      D('color', 3, 'The blue house was repainted green.', { c2: '#90be6d' }),
      D('moved', 12, 'The flour crate moved across the street.', { dx: -420, dy: 4 }),
      D('added', -1, 'A yellow flower pot appeared.', { el: E('flower', 560, 330, 24, '#ffd60a') }),
      D('flipped', 11, 'The shop flag flipped direction.'),
    ],
  },
  {
    id: 'library', name: 'The Library', caseTitle: 'Case 10 · The Moved Chair',
    sky: ['#e8d5b5', '#d9c29a'], ground: { y: 380, c: '#8a5a33' }, backdrop: 'wall', time: 135,
    intro: 'The librarian locked up at nine. Someone read until dawn.',
    solution: 'A student hid between the shelves, moved the chair to the window and left a green book behind — studying for the exam she feared.',
    elements: [
      E('shelf', 110, 220, 84, '#7a4a2b', { pat: 'books' }), // 0
      E('shelf', 490, 220, 84, '#7a4a2b', { pat: 'books' }), // 1
      E('window', 300, 140, 64, '#cfe8ff', { pat: 'curtain' }), // 2
      E('clock', 300, 262, 38, '#ffffff', { t: '9' }), // 3
      E('lamp', 190, 330, 34, '#ffd60a'),          // 4
      E('table', 300, 392, 78, '#a06a3b'),         // 5
      E('chair', 410, 392, 44, '#7b2d8b'),         // 6
      E('book', 262, 352, 28, '#e63946'),          // 7
      E('cat', 110, 428, 28, '#f4842c'),           // 8
      E('sign', 490, 96, 32, '#37474f', { t: 'QUIET', w: 104 }), // 9
      E('globe', 410, 300, 36, '#4361ee', { pat: 'plain' }), // 10
      E('flower', 540, 420, 26, '#ef6aa5'),        // 11
    ],
    diffs: [
      D('pattern', 0, 'The shelf’s books changed their order of colours.', { pat2: 'books2' }),
      D('missing', 8, 'The library cat is gone from its cushion.'),
      D('text', 9, 'QUIET became READ on the sign.', { t2: 'READ' }),
      D('resized', 4, 'The reading lamp grew taller.', { f: 1.55 }),
      D('moved', 6, 'The purple chair moved to the window.', { dx: -180, dy: -40 }),
      D('added', -1, 'A green book appeared on the table.', { el: E('book', 505, 345, 28, '#2a9d4f') }),
      D('color', 2, 'The window light turned golden.', { c2: '#ffd98a' }),
    ],
  },
  {
    id: 'farm', name: 'The Farm', caseTitle: 'Case 11 · Counting the Eggs',
    sky: ['#aee3ff', '#eaffea'], ground: { y: 340, c: '#7fb069' }, backdrop: 'hills', time: 135,
    intro: 'Six eggs at dusk, nine at dawn. The hens deny everything.',
    solution: 'The farmhand topped up the egg sign, moved the feed barrel and painted the barn door to impress the market inspector.',
    elements: [
      E('sun', 84, 78, 44, '#ffd60a'),             // 0
      E('cloud', 320, 64, 34, '#ffffff'),          // 1
      E('house', 150, 262, 84, '#c62f3b'),         // 2
      E('windmill', 478, 218, 70, '#c9ced6'),      // 3
      E('fence', 300, 356, 70, '#e8dcc8'),         // 4
      E('tree', 330, 252, 62, '#2a9d4f'),          // 5
      E('cat', 220, 424, 28, '#f4842c'),           // 6
      E('dog', 420, 424, 34, '#b07a45'),           // 7
      E('flower', 80, 428, 24, '#ef6aa5'),         // 8
      E('barrel', 540, 404, 30, '#8a5a33'),        // 9
      E('sign', 150, 356, 34, '#6a4c2f', { t: 'EGGS 6', w: 104 }), // 10
      E('bird', 430, 110, 20, '#3a3a5e'),          // 11
      E('bush', 540, 330, 40, '#2a7d4f'),          // 12
    ],
    diffs: [
      D('color', 2, 'The red barn was repainted blue.', { c2: '#4361ee' }),
      D('missing', 7, 'The farm dog has wandered off.'),
      D('added', -1, 'A white flower opened by the fence.', { el: E('flower', 300, 440, 24, '#ffffff') }),
      D('text', 10, 'EGGS 6 became EGGS 9.', { t2: 'EGGS 9' }),
      D('resized', 5, 'The apple tree grew overnight.', { f: 1.45 }),
      D('moved', 9, 'The feed barrel rolled across the yard.', { dx: -380, dy: 10 }),
      D('flipped', 11, 'The bird turned back toward the barn.'),
    ],
  },
  {
    id: 'snow-village', name: 'Snow Village', caseTitle: 'Case 12 · The Melted Snowman',
    sky: ['#1d2b53', '#4a5a8a'], ground: { y: 352, c: '#eef4fb' }, backdrop: 'snow', time: 135,
    intro: 'Fresh snow, one snowman — and seven things out of place.',
    solution: 'The village children rebuilt the snowman smaller, swapped the sign to fool travellers and hung a new star for the winter fair.',
    elements: [
      E('moon', 92, 80, 42, '#f7e8a0'),            // 0
      E('star', 280, 58, 16, '#ffffff'),           // 1
      E('star', 440, 84, 13, '#ffffff'),           // 2
      E('pine', 70, 280, 68, '#1e5c3a', { pat: 'plain' }), // 3
      E('pine', 536, 272, 74, '#17492e', { pat: 'plain' }), // 4
      E('house', 200, 290, 72, '#e63946'),         // 5
      E('house', 408, 290, 72, '#4361ee'),         // 6
      E('snowman', 304, 386, 52, '#ffffff'),       // 7
      E('lamp', 130, 380, 34, '#ffd60a'),          // 8
      E('sign', 470, 392, 34, '#37474f', { t: 'NORTH', w: 104 }), // 9
      E('cat', 200, 434, 26, '#3a3a5e'),           // 10
      E('flag', 408, 190, 28, '#ffd60a'),          // 11
      E('crate', 70, 428, 28, '#b07a45'),          // 12
    ],
    diffs: [
      D('missing', 7, 'The snowman melted — or was taken apart.'),
      D('color', 5, 'The red house turned green.', { c2: '#2a9d4f' }),
      D('pattern', 3, 'Snow settled in spots on the pine.', { pat2: 'dots' }),
      D('text', 9, 'NORTH became SOUTH on the village sign.', { t2: 'SOUTH' }),
      D('added', -1, 'A new star appeared over the village.', { el: E('star', 360, 130, 20, '#ffd60a') }),
      D('resized', 0, 'The moon swelled over the snow.', { f: 1.45 }),
      D('flipped', 11, 'The fair flag reversed in the wind.'),
    ],
  },
];

// Where a difference is clicked / ringed, in scene coordinates.
export function diffCenter(scene, diff) {
  if (diff.type === 'added') return { x: diff.el.x, y: diff.el.y, r: diff.r ?? 46 };
  const el = scene.elements[diff.target];
  if (diff.type === 'moved') {
    return { x: el.x + (diff.dx ?? 0) / 2, y: el.y + (diff.dy ?? 0) / 2, r: diff.r ?? 62 };
  }
  return { x: el.x, y: el.y, r: diff.r ?? 48 };
}
