/* Nia's pictures and videos.
   To take one down, delete its line here and delete the file in media/. */
window.CALM_MEDIA = {
  hello: 'media/tulips.webp',
  breathe: 'media/lotus-girl.webp',

  /* The two films that play on a loop behind the screens. */
  loops: {
    lotus: { video: 'media/lotus-pond.mp4', poster: 'media/lotus-pond.webp' },
    train: { video: 'media/train.mp4', poster: 'media/train.webp' }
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
    { name: 'Sea', video: 'media/sea.mp4', poster: 'media/sea.webp', line: 'Let each wave take one thing with it.' },
    { name: 'Lotus', loop: 'lotus', line: 'Look up. It is quiet down here.' },
    { name: 'Rain', image: 'media/rainy-leaf.webp', sound: 'rain', line: 'You can wait out the rain.' },
    { name: 'Glow', image: 'media/little-light.webp', sound: 'music', line: 'Small lights still count.' }
  ],

  dearSelf: { video: 'media/dear-self.mp4', poster: 'media/dear-self.webp' },
  hug: 'media/its-ok.webp',

  cards: [
    'media/card-01.webp', 'media/card-02.webp', 'media/card-03.webp', 'media/card-04.webp',
    'media/card-05.webp', 'media/card-06.webp', 'media/card-07.webp', 'media/card-08.webp',
    'media/card-09.webp', 'media/card-10.webp', 'media/card-11.webp', 'media/card-12.webp'
  ],

  wall: [
    { src: 'media/wall-accept.webp', alt: 'By a sunset window: it is okay, it happens' },
    { src: 'media/wall-today.webp', alt: 'Today I choose to be kind to myself' },
    { src: 'media/wall-mindset.webp', alt: 'Mindset is everything' },
    { src: 'media/wall-energy.webp', alt: 'Use your energy to believe, not to worry' },
    { src: 'media/wall-listen.webp', alt: 'Listen to yourself' },
    { src: 'media/wall-believe.webp', alt: 'I believe in myself, one step at a time' },
    { src: 'media/wall-flower.webp', alt: 'Keep the beauty in you' },
    { src: 'media/wall-glow.webp', alt: 'God, goal, grow, glow' }
  ],

  /* behind a tap, because one has a swear word */
  sassy: [
    { src: 'media/bold-think.webp', alt: 'A sassy poster about not minding what people think (swear word)' },
    { src: 'media/bold-respect.webp', alt: 'A sassy poster about self respect' }
  ]
};
