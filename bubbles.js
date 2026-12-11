/* Pop your worry: type straight into a big bubble, then pop it. Up to 99 words. */
(function () {
  'use strict';

  const MAX_WORDS = 99;

  Calm.rooms.bubbles = {
    title: 'Pop your worry',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head">
          <h2>Pop your worry</h2>
          <p class="say" aria-live="polite">Type anything. It appears right in your bubble.</p>
        </div>
        <div class="blow">
          <div class="bubble">
            <label class="sr" for="worry">Your worry</label>
            <textarea id="worry" rows="2" placeholder="Type it all here…" spellcheck="false"></textarea>
          </div>
        </div>
        <p class="count">0 of ${MAX_WORDS} words</p>
        <button class="btn pop" type="button">Pop it</button>
        <p class="small">Tap the bubble's edge or the button. Nothing is saved.</p>`;

      const area = stage.querySelector('.blow');
      const bubble = stage.querySelector('.bubble');
      const input = stage.querySelector('textarea');
      const say = stage.querySelector('.say');
      const count = stage.querySelector('.count');
      let warned = false;
      let busy = false;

      const words = (text) => text.split(/\s+/).filter(Boolean);

      function fit() {
        const n = words(input.value).length;
        bubble.dataset.size = n > 45 ? 'long' : n > 14 ? 'medium' : 'short';
        input.style.height = 'auto';
        input.style.height = input.scrollHeight + 'px';
      }

      input.addEventListener('input', () => {
        const list = words(input.value);
        say.textContent = 'Type anything. It appears right in your bubble.';
        if (list.length > MAX_WORDS) {
          /* keep the first 99 words exactly as typed */
          input.value = input.value.match(new RegExp(`^\\s*(?:\\S+\\s+){${MAX_WORDS - 1}}\\S+`))[0];
          say.textContent = `That's ${MAX_WORDS} words, the bubble is full.`;
        }
        count.textContent = `${Math.min(list.length, MAX_WORDS)} of ${MAX_WORDS} words`;
        fit();
      });

      function pop() {
        if (busy) return;
        const text = input.value.trim();
        if (!text) {
          say.textContent = 'Type something into the bubble first.';
          input.focus();
          return;
        }
        if (Calm.isHeavy(text) && !warned) {
          warned = true;
          say.textContent = 'This one is bigger than a bubble. Please read the card.';
          Calm.showHelp(true);
          return;
        }
        busy = true;
        input.blur();
        const box = bubble.getBoundingClientRect();
        const home = area.getBoundingClientRect();
        const cx = box.left - home.left + box.width / 2;
        const cy = box.top - home.top + box.height / 2;
        const bits = [];
        const scatter = (el, distance) => {
          const a = Calm.rand(0, Math.PI * 2);
          const d = distance * Calm.rand(0.6, 1.3);
          el.style.left = cx + 'px';
          el.style.top = cy + 'px';
          el.style.setProperty('--dx', Math.cos(a) * d + 'px');
          el.style.setProperty('--dy', Math.sin(a) * d + 'px');
          el.style.setProperty('--turn', Calm.rand(-60, 60) + 'deg');
          area.appendChild(el);
          bits.push(el);
        };
        words(text).forEach((word) => {
          const el = document.createElement('span');
          el.className = 'flung';
          el.textContent = word;
          scatter(el, box.width * 0.55);
        });
        for (let i = 0; i < 34; i++) {
          const el = document.createElement('i');
          el.className = 'drop';
          scatter(el, box.width * 0.7);
        }
        bubble.classList.add('popped');
        Calm.sound.pop();
        [880, 1175, 1568].forEach((f, i) => Calm.sound.tone(f, { delay: 0.1 + i * 0.09, dur: 0.5, gain: 0.04 }));
        say.textContent = warned
          ? "Popped. You don't have to carry it alone. Please tell someone today."
          : 'Pop! It can stay gone for now.';
        input.value = '';
        count.textContent = `0 of ${MAX_WORDS} words`;
        warned = false;
        scope.later(() => {
          bits.forEach((el) => el.remove());
          bubble.classList.remove('popped');
          fit();
          busy = false;
        }, Calm.still ? 600 : 1700);
      }

      stage.querySelector('.pop').addEventListener('click', pop);
      bubble.addEventListener('click', (e) => { if (e.target === bubble) pop(); });
      fit();
    }
  };
})();
