/* Nia's pictures and videos.
   To take one down, delete its line here and delete the file. */
window.CALM_MEDIA = {
  hello: 'tulips.webp',
  breathe: 'lotus-girl.webp',

  /* The two films that play on a loop behind the screens. */
  loops: {
    lotus: { video: 'lotus-pond.mp4', poster: 'lotus-pond.webp' },
    train: { video: 'train.mp4', poster: 'train.webp' }
  },
  /* Which film plays where. Change a word to swap it, or delete a line for the plain night sky.
     The forest and the window seat have their own scenery. */
  behind: {
    village: 'lotus',
    tea: 'lotus', chimes: 'lotus', bubbles: 'lotus', galaxy: 'lotus', puzzle: 'lotus', mirror: 'lotus',
    town: 'train', mail: 'train', quiet: 'train', art: 'train', seek: 'train', games: 'train', wall: 'train'
  },

  views: [
    { name: 'Train', loop: 'train', line: 'Nowhere to be. Just watch it go by.' },
    { name: 'Sea', video: 'sea.mp4', poster: 'sea.webp', line: 'Let each wave take one thing with it.' },
    { name: 'Lotus', loop: 'lotus', line: 'Look up. It is quiet down here.' },
    { name: 'Rain', image: 'rainy-leaf.webp', sound: 'rain', line: 'You can wait out the rain.' },
    { name: 'Glow', image: 'little-light.webp', sound: 'music', line: 'Small lights still count.' }
  ],

  dearSelf: { video: 'dear-self.mp4', poster: 'dear-self.webp' },
  hug: 'its-ok.webp',

  cards: [
    'card-01.webp', 'card-02.webp', 'card-03.webp', 'card-04.webp',
    'card-05.webp', 'card-06.webp', 'card-07.webp', 'card-08.webp',
    'card-09.webp', 'card-10.webp', 'card-11.webp', 'card-12.webp'
  ],

  wall: [
    { src: 'wall-accept.webp', alt: 'By a sunset window: it is okay, it happens' },
    { src: 'wall-today.webp', alt: 'Today I choose to be kind to myself' },
    { src: 'wall-mindset.webp', alt: 'Mindset is everything' },
    { src: 'wall-energy.webp', alt: 'Use your energy to believe, not to worry' },
    { src: 'wall-listen.webp', alt: 'Listen to yourself' },
    { src: 'wall-believe.webp', alt: 'I believe in myself, one step at a time' },
    { src: 'wall-flower.webp', alt: 'Keep the beauty in you' },
    { src: 'wall-glow.webp', alt: 'God, goal, grow, glow' }
  ],

  /* behind a tap, because one has a swear word */
  sassy: [
    { src: 'bold-think.webp', alt: 'A sassy poster about not minding what people think (swear word)' },
    { src: 'bold-respect.webp', alt: 'A sassy poster about self respect' }
  ]
};
