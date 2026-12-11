// ✏️ This is the only file you need to touch.
// Add an app = add one block. Remove an app = delete its block.
// Redesigning an app never needs a change here (unless its link changes).
//
// url:       the app's live link (from Vercel)
// character: a see-through PNG in /public/characters/
// tint:      the soft colour behind the character
// hidden:    true hides the app from Haven for now (delete the line to bring it back)

export const APPS = [
  {
    id: 'lumi-mimi',
    name: 'Lumi & Mimi',
    blurb: 'Gentle self-care, mood and sleep',
    url: 'https://lumi-mimi.vercel.app/',
    character: '/characters/lumi-mimi.png',
    tint: '#fde9d4',
  },
  {
    id: 'nest',
    name: 'Nest',
    blurb: 'Spending, wishlist and brave things',
    url: 'https://nest-five-mu.vercel.app/',
    character: '/characters/nest.png',
    tint: '#ece6fb',
  },
  {
    id: 'ember',
    name: 'Ember',
    blurb: 'Food, weight, steps and gym',
    url: 'https://ember-pi-five.vercel.app/',
    character: '/characters/ember.png',
    tint: '#fde3d6',
  },
  {
    id: 'orbit',
    name: 'Orbit',
    blurb: 'What to learn and build next',
    url: 'https://orbit-jade-two.vercel.app/',
    hidden: true,
    character: '/characters/orbit.png',
    tint: '#eef6d8',
  },
  {
    id: 'pebble',
    name: 'Pebble',
    blurb: 'Your job hunt, one step at a time',
    url: 'https://pebble-sage.vercel.app/',
    character: '/characters/pebble.png',
    tint: '#efe6f8',
  },
  {
    id: 'acorn',
    name: 'Acorn',
    blurb: 'Gentle to-dos, reminders and thoughts',
    url: 'https://acorn-puce-iota.vercel.app/',
    character: '/characters/acorn.png',
    tint: '#f5e6d8',
  },
  {
    id: 'maple',
    name: 'Maple',
    blurb: 'Your cosy data analytics learning companion',
    url: 'https://maple-fawn.vercel.app/',
    character: '/characters/maple.png',
    tint: '#fbe3e1',
  },
]
