/* Tuck in the town: 99 houses. Wander about, switch every light off, go to sleep. */
(function () {
  'use strict';

  const COLS = 11;
  const ROWS = 9;
  const CELL_W = 150;
  const CELL_H = 168;
  const TOP = 190;
  const W = COLS * CELL_W + 90;
  const H = TOP + ROWS * CELL_H + 150;
  const TOTAL = COLS * ROWS;

  const PAINT = [
    ['#F4A9B8', '#9C5F8A'], ['#B8A6E3', '#6C5BA7'], ['#8FD0C0', '#3F7F78'],
    ['#FFE3AE', '#C98A5E'], ['#9FC3F0', '#4C6FB0'], ['#F7B99C', '#B5655A']
  ];
  const LINES = [
    'Goodnight, baker.', 'Goodnight, cat on the sill.', 'Goodnight, bookshop.', 'Goodnight, Grandpa.',
    'Goodnight, you two. No more whispering.', 'Goodnight, gardener.', 'Goodnight, little frog.',
    'Goodnight, night owl. Yes, you too.', 'Goodnight, sleepy puppy.', 'Goodnight, piano teacher.',
    'Goodnight, tiny dragon.', 'Goodnight, tailor. The buttons can wait.', 'Goodnight, post lady.',
    'Goodnight, student. Close the books.', 'Goodnight, beekeeper.', 'Goodnight, whoever left the kettle on.'
  ];

  const noise = (n) => {
    const v = Math.sin(n * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  };

  function house(i) {
    const col = i % COLS;
    const row = Math.floor(i / COLS);
    const w = 78 + Math.round(noise(i) * 24);
    const h = 66 + Math.round(noise(i + 200) * 26);
    const x = 45 + col * CELL_W + (CELL_W - w) / 2 + (row % 2 ? 18 : -18) + (noise(i + 400) - 0.5) * 14;
    const y = TOP + row * CELL_H + 52 + (92 - h) + (noise(i + 600) - 0.5) * 20;
    const cx = x + w / 2;
    const [wall, roof] = PAINT[Math.floor(noise(i + 800) * PAINT.length)];
    const shape = Math.floor(noise(i + 900) * 3);
    const top = shape === 0
      ? `<path d="M${x - 9} ${y + 6}L${cx} ${y - 40}L${x + w + 9} ${y + 6}z" fill="${roof}" stroke="${roof}" stroke-width="7" stroke-linejoin="round"/>`
      : shape === 1
        ? `<path d="M${x - 8} ${y + 6}q0-44 ${w / 2 + 8}-44t${w / 2 + 8} 44z" fill="${roof}"/>`
        : `<path d="M${x - 8} ${y + 6}l18-32h${w - 20}l18 32z" fill="${roof}" stroke="${roof}" stroke-width="6" stroke-linejoin="round"/>`;
    const chimney = noise(i + 1000) > 0.62 ? `<rect x="${x + w - 24}" y="${y - 34}" width="12" height="28" rx="3" fill="${roof}"/>` : '';
    const wy = y + 12;
    const tree = noise(i + 1100) > 0.74
      ? `<path d="M${x - 20} ${y + h}v-14" stroke="#8A5F78" stroke-width="5"/><ellipse cx="${x - 20}" cy="${y + h - 32}" rx="13" ry="24" fill="#4E9480"/>`
      : '';
    return `${tree}
      <g class="house" data-i="${i}" tabindex="-1" role="button" aria-label="House ${i + 1}, light on">
        ${chimney}${top}
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${wall}"/>
        <circle class="glow" cx="${cx}" cy="${wy + 19}" r="36" fill="#FFD58A" opacity=".24"/>
        <rect class="pane" x="${cx - 19}" y="${wy}" width="38" height="38" rx="${noise(i + 1200) > 0.5 ? 19 : 9}"/>
        <path d="M${cx} ${wy}v38M${cx - 19} ${wy + 19}h38" stroke="${roof}" stroke-width="3"/>
        <text class="zz" x="${cx + 18}" y="${wy - 8}">z z</text>
      </g>`;
  }

  Calm.rooms.town = {
    title: 'Tuck in the town',
    full: true,
    mount(stage, scope) {
      const stars = Array.from({ length: 90 }, (_, i) => `<circle cx="${noise(i + 7) * W}" cy="${noise(i + 77) * H}" r="${i % 6 ? 1.4 : 2.4}"/>`).join('');
      const hills = Array.from({ length: ROWS }, (_, r) => {
        const y = TOP + r * CELL_H + 148;
        return `<path d="M0 ${y}Q${W * 0.25} ${y - 34} ${W * 0.5} ${y}T${W} ${y}V${y + CELL_H}H0z" fill="${r % 2 ? '#3B3472' : '#453D82'}"/>`;
      }).join('');
      stage.innerHTML = `
        <div class="wander" tabindex="0" aria-label="A town of ${TOTAL} houses. Scroll or drag to wander.">
          <svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
            <g fill="#FFF5E6" opacity=".55">${stars}</g>
            ${hills}
            ${Array.from({ length: TOTAL }, (_, i) => house(i)).join('')}
          </svg>
        </div>
        <div class="over over-top town-head">
          <h2>Tuck in the town</h2>
          <p class="say" aria-live="polite">Wander around and switch off every light.</p>
          <p class="count">0 of ${TOTAL} lights off</p>
        </div>
        <div class="over over-bottom"><button class="chip find" type="button">Find a light</button></div>
        <div class="night" hidden>
          <svg width="110" height="110" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="40" fill="#E9E2D0"/>
            <path d="M30 46q8 7 16 0M54 46q8 7 16 0M42 66q8 6 16 0" stroke="#2B2447" stroke-width="3" fill="none" stroke-linecap="round"/>
          </svg>
          <p>All ${TOTAL} lights are off.</p>
          <p>Sleep well. You can put your phone down now.</p>
          <button class="chip" type="button">Wake the town</button>
        </div>`;

      const wander = stage.querySelector('.wander');
      const say = stage.querySelector('.say');
      const count = stage.querySelector('.count');
      const find = stage.querySelector('.find');
      const night = stage.querySelector('.night');
      const houses = Array.from(stage.querySelectorAll('.house'));
      let off = 0;
      let lastSound = 0;
      let drag = null;

      wander.scrollLeft = (W - wander.clientWidth) / 2;
      wander.scrollTop = 0;

      function switchOff(el) {
        if (!el || el.classList.contains('off')) return;
        el.classList.add('off');
        el.classList.remove('here');
        el.setAttribute('aria-label', `House ${Number(el.dataset.i) + 1}, asleep`);
        off++;
        const now = performance.now();
        if (now - lastSound > 70) {
          lastSound = now;
          Calm.sound.chime(Calm.pick([523.25, 587.33, 659.25, 783.99, 880]), 0.05);
        }
        count.textContent = `${off} of ${TOTAL} lights off`;
        document.body.style.setProperty('--dusk-level', String(off / TOTAL));
        if (off === TOTAL) {
          say.textContent = 'The whole town is asleep.';
          find.hidden = true;
          [523.25, 440, 392, 329.63, 261.63].forEach((f, i) => Calm.sound.tone(f, { delay: i * 0.7, dur: 2.5, gain: 0.07 }));
          scope.later(() => {
            night.hidden = false;
            night.querySelector('button').focus({ preventScroll: true });
          }, 1800);
        } else if (off % 10 === 0) {
          say.textContent = `${TOTAL - off} to go. Slow is fine.`;
        } else {
          say.textContent = LINES[Number(el.dataset.i) % LINES.length];
        }
      }

      /* tap or click a house; with a mouse, just moving over it works too */
      wander.addEventListener('click', (e) => switchOff(e.target.closest('.house')));
      wander.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse' && !drag) switchOff(e.target.closest('.house'));
      });
      wander.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('house')) {
          e.preventDefault();
          switchOff(e.target);
        }
      });

      /* mouse drag to wander (touch screens scroll by themselves) */
      scope.on(wander, 'pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0) return;
        drag = { x: e.clientX, y: e.clientY, left: wander.scrollLeft, top: wander.scrollTop };
        wander.classList.add('dragging');
      });
      scope.on(window, 'pointermove', (e) => {
        if (!drag) return;
        wander.scrollLeft = drag.left - (e.clientX - drag.x);
        wander.scrollTop = drag.top - (e.clientY - drag.y);
      });
      scope.on(window, 'pointerup', () => {
        drag = null;
        wander.classList.remove('dragging');
      });

      find.addEventListener('click', () => {
        const midX = wander.scrollLeft + wander.clientWidth / 2;
        const midY = wander.scrollTop + wander.clientHeight / 2;
        let best = null;
        let bestGap = Infinity;
        let spot = null;
        houses.forEach((el) => {
          if (el.classList.contains('off')) return;
          const b = el.querySelector('.pane').getBBox();
          const gap = Math.hypot(b.x - midX, b.y - midY);
          if (gap < bestGap) { best = el; bestGap = gap; spot = b; }
        });
        if (!best) return;
        wander.scrollTo({ left: spot.x + spot.width / 2 - wander.clientWidth / 2, top: spot.y + spot.height / 2 - wander.clientHeight / 2, behavior: Calm.still ? 'auto' : 'smooth' });
        houses.forEach((el) => el.classList.remove('here'));
        best.classList.add('here');
        best.focus({ preventScroll: true });
        say.textContent = 'Here is one still awake.';
      });

      night.querySelector('button').addEventListener('click', () => Calm.go('town'));
      scope.add(() => document.body.style.removeProperty('--dusk-level'));
    }
  };
})();
