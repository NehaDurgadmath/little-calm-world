/* Kind mirror: a note to yourself, a hug, and a card to keep. */
(function () {
  'use strict';

  const TABS = ['Dear self', 'A hug', 'Pick a card'];

  Calm.rooms.mirror = {
    title: 'Kind mirror',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head">
          <h2>Kind mirror</h2>
          <p class="say" aria-live="polite"></p>
        </div>
        <div class="row tabs">${TABS.map((t, i) => `<button class="choice" type="button" data-t="${i}" aria-pressed="false">${t}</button>`).join('')}</div>
        <div class="mirror-body"></div>`;

      const say = stage.querySelector('.say');
      const body = stage.querySelector('.mirror-body');
      const tabs = Array.from(stage.querySelectorAll('[data-t]'));
      let video = null;

      function clear() {
        if (video) video.pause();
        video = null;
        body.innerHTML = '';
      }

      function dearSelf() {
        const m = CALM_MEDIA.dearSelf;
        say.textContent = 'Read it slowly. It is from you.';
        body.innerHTML = `
          <div class="looking-glass"><video muted loop playsinline preload="auto" poster="${m.poster}" src="${m.video}"></video></div>
          <div class="row">
            <button class="chip hear" type="button">Hear it</button>
            <button class="btn play" type="button" hidden>Play</button>
          </div>`;
        video = body.querySelector('video');
        video.muted = true;
        const hear = body.querySelector('.hear');
        const play = body.querySelector('.play');
        const start = () => {
          play.hidden = true;
          const mine = video;
          const started = mine.play();
          if (started) started.catch(() => { if (mine === video) play.hidden = false; });
        };
        if (Calm.still) play.hidden = false;
        else start();
        play.addEventListener('click', start);
        hear.addEventListener('click', () => {
          if (video.muted && Calm.sound.muted) {
            Calm.toast('Tap "Sound off" at the top first');
            return;
          }
          video.muted = !video.muted;
          if (!video.muted) {
            video.currentTime = 0;
            start();
          }
          hear.textContent = video.muted ? 'Hear it' : 'Mute';
        });
      }

      function hug() {
        say.textContent = 'Wrap your arms around yourself for three slow breaths.';
        body.innerHTML = `<img class="hug" src="${CALM_MEDIA.hug}" alt="A woman hugging her own reflection, with the words: it's ok">`;
        [392, 493.88, 587.33].forEach((f, i) => Calm.sound.tone(f, { delay: i * 0.4, dur: 3, attack: 0.8, gain: 0.05 }));
      }

      function pickCard() {
        say.textContent = 'Close your eyes, then tap one.';
        const deck = CALM_MEDIA.cards.map((src) => ({ src, k: Math.random() })).sort((a, b) => a.k - b.k);
        body.innerHTML = `
          <div class="deck">${deck.map((c, i) => `<button class="back" type="button" data-c="${i}" aria-label="Card ${i + 1}">♡</button>`).join('')}</div>
          <div class="drawn" hidden>
            <img alt="Your affirmation card">
            <div class="row"><button class="btn more" type="button">Pick another</button></div>
          </div>`;
        const table = body.querySelector('.deck');
        const drawn = body.querySelector('.drawn');
        const face = drawn.querySelector('img');
        table.addEventListener('click', (e) => {
          const b = e.target.closest('[data-c]');
          if (!b) return;
          face.src = deck[Number(b.dataset.c)].src;
          table.hidden = true;
          drawn.hidden = false;
          say.textContent = 'Say it once, quietly, like you mean it.';
          Calm.sound.chime(659.25, 0.07);
        });
        drawn.querySelector('.more').addEventListener('click', pickCard);
      }

      const open = [dearSelf, hug, pickCard];
      function show(i) {
        clear();
        tabs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        open[i]();
      }
      tabs.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.t))));

      scope.on(document, 'calm:mute', () => {
        if (video && Calm.sound.muted) {
          video.muted = true;
          const hear = body.querySelector('.hear');
          if (hear) hear.textContent = 'Hear it';
        }
      });
      scope.add(() => { if (video) video.pause(); });
      show(0);
    }
  };
})();
