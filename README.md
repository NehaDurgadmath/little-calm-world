# Nia's Little Calm World 🌙

A tiny moonlit village for when your head feels loud.

**Visit it:** https://nehadurgadmath.github.io/little-calm-world/

![The village](preview.png)

A lotus pond or a train ride plays on a quiet loop behind the village and most of its rooms.

## Places to visit

| Place | What happens |
| --- | --- |
| 🌳 Breathe a forest | Hold to breathe in, let go to breathe out. Each breath grows another patch of a jungle forest. |
| 🫖 Moonlight tea house | Pip the frog brews you a cup and leaves a note under the saucer. |
| 🦉 Night owl mail | An owl brings you paper. Write, seal, read it one last time, then burn it in the bonfire. |
| 🌙 Tuck in the town | 99 houses. Wander around, switch every light off, go to sleep. |
| 🎐 Wind chime garden | Swipe the chimes and tap the pond. |
| 🌧️ Quiet room | Rain, soft music, kind words and a little angel. |
| 🫧 Pop your worry | Type into a big bubble (up to 99 words), then pop it. |
| ✨ Happy galaxy | Write a reason to be happy and it shines in the sky. Tap a star to read it. |
| 🎨 Little art room | Paint by numbers with calm music: seven detailed pictures you can zoom into, and three easy ones. |
| 🔤 Puzzle nook | Seven word searches with fresh letters each time. Hint, or give up and see the answers. |
| 🔍 Hidden things | Six search pictures with a magnifying glass, hints and answers. |
| 🎲 Game room | X and O, matching pairs, four in a row, rock paper scissors. |
| 🌊 Window seat | Sit and watch a train ride, the sea, a lotus pond, rain or a little glow. |
| 🪞 Kind mirror | A "dear self" video, a hug, and twelve affirmation cards. |
| 📌 Feel-good wall | Little posters. The sassy ones stay in a drawer until you open it. |

## Pictures and videos

The pictures and videos in `media/` were mostly collected by Nia and belong to the people who made them. That includes the forest's trees, plants and background, the hidden-item pictures and the pancake, rainy window and puppy colouring pages. They are not covered by this project, so please don't reuse them. Some are signed (for example @mansii.art and @CrystalLoversTribe). If one is yours and you want it credited differently or taken down, open an issue and it will be done.

The cat café, lantern treehouse, floating castle and world in a jar colouring pages were drawn for this project.

To change which video plays behind a screen, edit `behind` in `js/media.js`.

To remove a picture from the window seat, mirror or wall, delete its line in `js/media.js` and delete the file. For a colouring page, delete its block in `js/pages.js`. For a hidden-item picture, delete its block in `js/hunt.js`.

## Privacy

No sign-up, no ads, no analytics. Letters, worries and angel messages are never sent anywhere. Galaxy stars stay in your own browser unless the shared sky is switched on (see `sky-backend/SETUP.md`). Then stories are stored in a Google Sheet, checked by Nia, and shown to everyone. The site is hosted on GitHub Pages, which has its own [privacy statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement).

## Not therapy

This is a place for a quiet moment. It is not medical advice or crisis support. The angel's replies are pre-written. If things feel too heavy, please talk to someone: Lifeline 13 11 14 (Australia), Tele-MANAS 14416 (India), 988 (US and Canada), or [findahelpline.com](https://findahelpline.com).

## How it's made

Plain HTML, CSS and JavaScript. The village drawings are SVG and canvas. Rain, music and chimes are made live in the browser. To run it on your computer, open `index.html`.

Font: [Mali](https://github.com/cadsondemak/Mali), SIL Open Font License (see `fonts/OFL.txt`).

Made with care by Nia 💜.

