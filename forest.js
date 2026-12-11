/* Breathe a forest: hold to breathe in, let go to breathe out.
   Every slow breath grows another patch of the forest. */
(function () {
  'use strict';

  /* One list per breath: [picture, across 0..1, depth 0 (far) to 1 (near), height as a share of the screen] */
  const BREATHS = [
    [['oak', 0.25, 0.22, 0.34], ['hosta', 0.13, 0.76, 0.12], ['snowdrop', 0.37, 0.84, 0.05]],
    [['spruce', 0.76, 0.14, 0.38], ['boulder', 0.86, 0.66, 0.12], ['toadstool', 0.7, 0.86, 0.075]],
    [['blossom', 0.64, 0.3, 0.32], ['tulips', 0.27, 0.9, 0.14], ['snowdrop', 0.62, 0.97, 0.045]],
    [['darkoak', 0.05, 0.44, 0.5], ['whitebush', 0.2, 0.62, 0.12], ['shrooms', 0.51, 1.0, 0.075]],
    [['cloudtree', 0.96, 0.44, 0.51], ['bluebloom', 0.79, 0.8, 0.13], ['snail', 0.61, 1.02, 0.05]],
    [['birch', 0.39, 0.06, 0.37], ['willow', 0.57, 0.12, 0.33], ['lilac', 0.8, 0.52, 0.18], ['daisies', 0.95, 1.05, 0.16]],
    [['bigoak', -0.01, 0.78, 0.66], ['monstera', 0.07, 1.22, 0.24], ['frog', 0.21, 1.0, 0.065]],
    [['talltree', 1.02, 0.74, 0.6], ['rockery', 0.9, 1.24, 0.23], ['hibiscus', 0.72, 1.1, 0.08]],
    [['maple', 0.14, 0.14, 0.33], ['pine', 0.9, 0.08, 0.31], ['hydrangea', 0.68, 0.48, 0.17],
      ['paradise', 0.05, 1.04, 0.17], ['stump', 0.81, 0.98, 0.07]],
    [['daisytree', 0.74, 0.24, 0.27], ['olive', 0.33, 0.34, 0.27], ['berry', 0.19, 0.55, 0.17],
      ['cottage', 0.4, 0.97, 0.11], ['hibiscus2', 0.4, 1.2, 0.08]],
    [['redtree', 0.5, 0.02, 0.22], ['roundtree', 0.16, 0.38, 0.38], ['green', 0.87, 0.28, 0.3],
      ['log', 0.66, 1.16, 0.07], ['rock', 1.0, 0.9, 0.14]],
    [['lilac', 0.02, 0.58, 0.17], ['tulips', 0.81, 1.12, 0.13], ['hosta', 0.54, 1.25, 0.1],
      ['snowdrop', 0.47, 0.72, 0.045], ['snowdrop', 0.16, 1.14, 0.05]]
  ];
  const TOTAL = BREATHS.length;
  /* the painted tree stickers: deepened to match the jungle, with their bases melting into the ground */
  const STICKERS = ['oak', 'spruce', 'blossom', 'birch', 'maple', 'willow', 'pine', 'daisytree', 'olive', 'green',
    'redtree', 'lilac', 'hydrangea', 'berry', 'snowdrop'];
  /* flowers and autumn leaves keep more of their own colour */
  const BRIGHT = ['blossom', 'daisytree', 'lilac', 'hydrangea', 'maple', 'redtree', 'berry', 'snowdrop'];
  const STILL_THINGS = ['rock', 'boulder', 'toadstool', 'shrooms', 'cottage', 'stump', 'log', 'snail', 'frog', 'rockery'];

  /* ---------- pictures ---------- */
  let sheets = null;
  const cutouts = new Map();
  function load() {
    if (sheets) return;
    sheets = {};
    Object.keys(CALM_FOREST.sheets).forEach((key) => {
      sheets[key] = new Image();
      sheets[key].src = CALM_FOREST.sheets[key];
    });
  }
  const ready = (img) => img && img.complete && img.naturalWidth > 0;

  /* A cut-out, tinted so that far things look misty and everything sits in the same light. */
  function cutout(name, depth) {
    const air = depth < 0.2 ? 'rgba(112,184,166,.3)' : depth < 0.5 ? 'rgba(70,142,128,.15)' : 'rgba(8,46,52,.07)';
    const veil = BRIGHT.includes(name) && depth < 0.5 ? air.replace(/[\d.]+\)$/, '.08)') : air;
    const key = name + veil;
    if (cutouts.has(key)) return cutouts.get(key);
    const [sheet, x, y, w, h] = CALM_FOREST.at[name];
    if (!ready(sheets[sheet])) return null;
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const c = out.getContext('2d');
    c.drawImage(sheets[sheet], x, y, w, h, 0, 0, w, h);
    if (STICKERS.includes(name)) {
      c.globalCompositeOperation = 'multiply';
      c.fillStyle = BRIGHT.includes(name) ? 'rgb(244,232,226)' : 'rgb(176,208,170)';
      c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = 'destination-in';
      c.drawImage(sheets[sheet], x, y, w, h, 0, 0, w, h);
      c.globalCompositeOperation = 'destination-out';
      fade(c, h * 0.82, h, 'rgba(0,0,0,0)', 'rgba(0,0,0,.95)', 0, w);
    }
    c.globalCompositeOperation = 'source-atop';
    c.fillStyle = veil;
    c.fillRect(0, 0, w, h);
    out.tag = key;
    cutouts.set(key, out);
    return out;
  }

  /* the same cut-out shrunk once to the size it is shown at, so each frame stays light */
  const shrunk = new Map();
  function fitted(art, tallPx) {
    if (tallPx >= art.height * 0.9) return art;
    const key = `${art.tag}:${tallPx}`;
    if (!shrunk.has(key)) {
      const out = document.createElement('canvas');
      out.width = Math.max(1, Math.round((art.width * tallPx) / art.height));
      out.height = Math.max(1, tallPx);
      const c = out.getContext('2d');
      c.imageSmoothingQuality = 'high';
      c.drawImage(art, 0, 0, out.width, out.height);
      shrunk.set(key, out);
    }
    return shrunk.get(key);
  }

  let shadow = null;
  function shadowArt() {
    if (shadow) return shadow;
    shadow = document.createElement('canvas');
    shadow.width = shadow.height = 96;
    const c = shadow.getContext('2d');
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, 'rgba(6,24,22,.55)');
    g.addColorStop(1, 'rgba(6,24,22,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
    return shadow;
  }

  const noise = (n) => {
    const v = Math.sin(n * 127.1) * 43758.5453;
    return v - Math.floor(v);
  };
  function circle(c, x, y, r, fill) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
  }
  function fade(c, y0, y1, from, to, x, w) {
    const g = c.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, from);
    g.addColorStop(1, to);
    c.fillStyle = g;
    c.fillRect(x, Math.min(y0, y1), w, Math.abs(y1 - y0));
  }

  /* ---------- the scene ---------- */
  function backdrop(c, w, h, clear) {
    c.fillStyle = '#1d3a44';
    c.fillRect(0, 0, w, h);
    const img = sheets.back;
    if (ready(img)) {
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
      const bw = img.naturalWidth * s;
      const bh = img.naturalHeight * s;
      c.drawImage(img, (w - bw) / 2, h - bh, bw, bh);
    }
    /* early-morning mist that lifts as you breathe */
    c.fillStyle = `rgba(36,60,86,${0.84 - 0.68 * clear})`;
    c.fillRect(0, 0, w, h);
  }

  function mist(c, w, h, t, clear) {
    const thick = (1 - clear) * 0.3 + 0.05;
    for (let i = 0; i < 4; i++) {
      const x = w * (0.1 + 0.3 * i) + Math.sin(t * 0.07 + i * 2) * w * 0.12;
      const y = h * (0.6 + 0.09 * (i % 3));
      c.save();
      c.translate(x, y);
      c.scale(3.2, 1);
      const r = h * 0.07;
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
      g.addColorStop(0, `rgba(206,232,226,${thick})`);
      g.addColorStop(1, 'rgba(206,232,226,0)');
      circle(c, 0, 0, r, g);
      c.restore();
    }
  }

  function sunbeams(c, w, h, t, clear) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const glow = clear * (0.05 + 0.025 * Math.sin(t * 0.25 + i * 1.9));
      const from = w * (0.52 + i * 0.05);
      const to = w * (0.05 + i * 0.27);
      const g = c.createLinearGradient(from, 0, to, h * 0.85);
      g.addColorStop(0, `rgba(255,236,170,${glow})`);
      g.addColorStop(1, 'rgba(255,236,170,0)');
      c.beginPath();
      c.moveTo(from - w * 0.015, 0);
      c.lineTo(from + w * 0.015, 0);
      c.lineTo(to + w * 0.09, h * 0.85);
      c.lineTo(to - w * 0.03, h * 0.85);
      c.closePath();
      c.fillStyle = g;
      c.fill();
    }
    c.restore();
  }

  function plant(c, w, h, unit, t, p) {
    const age = p.age - p.wait;
    if (age <= 0) return;
    const art = cutout(p.name, p.d);
    if (!art) return;
    const grow = Math.min(1, age / 3.6);
    const ease = 1 - Math.pow(1 - grow, 3);
    const sx = Calm.still ? 1 : 0.3 + 0.7 * ease;
    const sy = Calm.still ? 1 : 0.1 + 0.9 * ease;
    const tall = unit * p.size;
    const wide = tall * (art.width / art.height);
    const x = p.x * w;
    const horizon = Math.min(h * 0.57, h - 190);
    const floor = h - (w < 360 ? 164 : 118); /* narrow phones stack the two buttons */
    const y = horizon + p.d * (floor - horizon);
    const phase = p.x * 9 + p.d * 5;

    c.save();
    c.globalAlpha = Math.min(1, age / 0.8);
    c.translate(x, y);
    /* a soft shadow so it stands on the ground */
    const r = wide * 0.46 * sx;
    c.drawImage(shadowArt(), -r, -r * 0.16, r * 2, r * 0.32);

    let puff = 1;
    if (p.name === 'frog') puff = 1 + Math.sin(t * 1.4) * 0.05;
    if (!STILL_THINGS.includes(p.name)) c.transform(1, 0, Math.sin(t * 0.65 + phase) * 0.012, 1, 0, 0);
    const small = fitted(art, Math.round(tall * c.px));
    c.drawImage(small, (-wide * sx) / 2, -tall * sy * puff * 0.97, wide * sx, tall * sy * puff);
    c.restore();
  }

  function creatures(c, w, h, unit, t, grown, clear) {
    for (let i = 0; i < Math.min(36, grown * 3); i++) {
      const x = (noise(i) * w + Math.sin(t * 0.23 + i) * 28 + w) % w;
      const y = h * (0.42 + noise(i + 40) * 0.5) + Math.cos(t * 0.31 + i * 2) * 18;
      const on = 0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7);
      circle(c, x, y, 7, `rgba(255,230,140,${0.13 * on})`);
      circle(c, x, y, 1.8, `rgba(255,247,200,${0.35 + 0.6 * on})`);
    }
    const wings = grown >= TOTAL ? 3 : grown >= 8 ? 2 : grown >= 3 ? 1 : 0;
    const art = wings && cutout('butterfly', 0.6);
    if (!art) return;
    const tall = Math.max(24, unit * 0.045);
    const wide = tall * (art.width / art.height);
    for (let i = 0; i < wings; i++) {
      c.save();
      c.globalAlpha = Math.min(1, clear * 3);
      c.translate(w * (0.5 + 0.38 * Math.sin(t * 0.14 + i * 2.3)), h * (0.57 + 0.09 * Math.sin(t * 0.33 + i * 1.8) + i * 0.05));
      c.rotate(Math.sin(t * 0.6 + i) * 0.2);
      c.scale(Calm.still ? 1 : 0.5 + 0.5 * Math.abs(Math.sin(t * 5 + i * 2)), 1);
      c.drawImage(art, -wide / 2, -tall / 2, wide, tall);
      c.restore();
    }
  }

  /* Far trees that have finished growing are painted once, together with the backdrop, into `store`. */
  const done = (p) => p.age - p.wait >= 3.6;
  function drawScene(c, w, h, t, plants, grown, clear, store) {
    const unit = Math.min(h * 0.95, w * 1.7);
    c.px = c.getTransform().a;
    let settled = 0;
    while (settled < plants.length && plants[settled].d < 0.6 && done(plants[settled])) settled += 1;
    const far = (target) => {
      backdrop(target, w, h, clear);
      for (let i = 0; i < settled; i++) plant(target, w, h, unit, 1, plants[i]);
    };
    if (store) {
      const key = [c.canvas.width, c.canvas.height, clear.toFixed(2),
        Object.values(sheets).map((img) => (ready(img) ? 1 : 0)).join(''),
        plants.slice(0, settled).map((p) => p.name + p.x).join()].join('|');
      if (store.key !== key) {
        store.key = key;
        store.canvas.width = c.canvas.width;
        store.canvas.height = c.canvas.height;
        const back = store.canvas.getContext('2d');
        back.setTransform(c.px, 0, 0, c.px, 0, 0);
        back.px = c.px;
        far(back);
      }
      c.drawImage(store.canvas, 0, 0, w, h);
    } else far(c);
    sunbeams(c, w, h, t, clear);
    mist(c, w, h, t, clear);
    for (let i = settled; i < plants.length; i++) plant(c, w, h, unit, t, plants[i]);
    creatures(c, w, h, unit, t, grown, clear);
  }

  const patch = (n, age) => BREATHS[n].map(([name, x, d, size], i) => ({ name, x, d, size, age, wait: i * 0.45 }));
  const byDepth = (a, b) => a.d - b.d;

  Calm.rooms.forest = {
    title: 'Breathe a forest',
    full: true,
    mount(stage, scope) {
      load();
      stage.innerHTML = `
        <canvas class="full" tabindex="0" aria-label="Hold to breathe in, release to breathe out. You can also hold the space bar."></canvas>
        <div class="over over-top">
          <h2>Breathe a forest</h2>
          <p class="say" aria-live="polite">Press and hold anywhere to breathe in</p>
        </div>
        <div class="over over-bottom">
          <p class="count">0 of ${TOTAL} grown</p>
          <div class="row">
            <button class="btn save" type="button" hidden>Save my forest</button>
            <button class="chip again" type="button" hidden>Grow a new one</button>
          </div>
        </div>`;
      const canvas = stage.querySelector('canvas');
      const say = stage.querySelector('.say');
      const count = stage.querySelector('.count');
      const save = stage.querySelector('.save');
      const again = stage.querySelector('.again');
      const { ctx, size } = Calm.canvas(canvas, scope);
      const buddy = new Image();
      buddy.src = CALM_MEDIA.breathe;
      const store = { canvas: document.createElement('canvas'), key: '' };

      let plants = [];
      let grown = 0;
      let clear = 0;
      let holding = false;
      let held = 0;
      let out = 0;
      let level = 0;
      let shown = 1;
      let phase = 'ready';

      const tell = (text) => { if (say.textContent !== text) say.textContent = text; };

      function press() {
        if (holding) return;
        holding = true;
        held = 0;
        phase = 'in';
        tell('Breathe in…');
        Calm.sound.tone(196, { slide: 294, dur: 4, attack: 1.5, gain: 0.07 });
      }
      function release() {
        if (!holding) return;
        holding = false;
        out = 0;
        phase = 'out';
        if (held < 1.8) {
          phase = 'ready';
          tell('Hold a little longer, nice and slow');
          return;
        }
        tell('Breathe out slowly…');
        Calm.sound.tone(294, { slide: 196, dur: 5, attack: 0.4, gain: 0.06 });
        if (grown < TOTAL) {
          plants = plants.concat(patch(grown, 0)).sort(byDepth);
          grown += 1;
          scope.later(() => Calm.sound.chime(523.25 + grown * 40, 0.05), 600);
          count.textContent = `${grown} of ${TOTAL} grown`;
        }
        if (grown >= 3) save.hidden = false;
        if (grown === TOTAL) again.hidden = false;
      }

      scope.on(canvas, 'pointerdown', (e) => {
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        press();
      });
      scope.on(canvas, 'pointerup', release);
      scope.on(canvas, 'pointercancel', release);
      scope.on(canvas, 'contextmenu', (e) => e.preventDefault());
      scope.on(canvas, 'keydown', (e) => {
        if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (!e.repeat) press(); }
      });
      scope.on(canvas, 'keyup', (e) => {
        if (e.code === 'Space' || e.code === 'Enter') release();
      });
      scope.on(window, 'blur', release);

      again.addEventListener('click', () => {
        plants = [];
        grown = 0;
        shrunk.clear();
        save.hidden = true;
        again.hidden = true;
        count.textContent = `0 of ${TOTAL} grown`;
        phase = 'ready';
        tell('Press and hold anywhere to breathe in');
      });

      save.addEventListener('click', () => {
        const card = document.createElement('canvas');
        card.width = 1080;
        card.height = 1350;
        const c = card.getContext('2d');
        c.scale(1.8, 1.8);
        const full = plants.map((p) => Object.assign({}, p, { age: 99 }));
        drawScene(c, 600, 750, 1, full, grown, grown / TOTAL);
        fade(c, 0, 220, 'rgba(14,24,44,.82)', 'rgba(14,24,44,0)', 0, 600);
        fade(c, 660, 750, 'rgba(14,24,44,0)', 'rgba(14,24,44,.85)', 0, 600);
        c.fillStyle = '#FFF5E6';
        c.textAlign = 'center';
        c.font = '600 38px Mali, cursive';
        c.fillText('My calm forest', 300, 74);
        c.font = '400 18px Mali, cursive';
        c.fillText(`grown with ${grown} slow breaths`, 300, 106);
        c.fillText(Calm.homeUrl().replace('https://', ''), 300, 732);
        Calm.savePicture(card, 'my-calm-forest.png');
      });

      scope.loop((dt, t) => {
        if (holding) {
          held += dt;
          level = Math.min(1, level + dt / 4);
          if (held > 4.5) tell('Now let go, slowly');
        } else {
          level = Math.max(0, level - dt / 5);
          if (phase === 'out') {
            out += dt;
            if (out > 5) {
              phase = 'ready';
              tell(grown === TOTAL
                ? 'Your forest is grown. Stay as long as you like.'
                : 'Press and hold to breathe in');
            }
          }
        }
        plants.forEach((p) => { p.age += dt; });
        clear += (grown / TOTAL - clear) * Math.min(1, dt * 0.8);

        const { w, h } = size;
        drawScene(ctx, w, h, Calm.still ? 1 : t, plants, grown, clear, store);
        /* shade behind the words */
        fade(ctx, 0, 250, 'rgba(14,24,44,.8)', 'rgba(14,24,44,0)', 0, w);
        fade(ctx, h - 190, h, 'rgba(14,24,44,0)', 'rgba(14,24,44,.86)', 0, w);

        /* your breathing friend grows as you breathe in, and steps back once the forest is full */
        const soft = level * level * (3 - 2 * level);
        const base = Math.min(w, h * 0.7);
        const r = base * (0.13 + soft * 0.08);
        const x = w / 2;
        const y = Math.max(h * 0.32, 136 + base * 0.22);
        const want = grown === TOTAL && phase === 'ready' && !holding ? 0.28 : 1;
        shown += (want - shown) * Math.min(1, dt * 1.5);
        ctx.save();
        ctx.globalAlpha = shown;
        circle(ctx, x, y, r * 1.4, 'rgba(255,213,138,.12)');
        circle(ctx, x, y, r * 1.18, 'rgba(255,213,138,.24)');
        circle(ctx, x, y, r, '#FFD58A');
        if (ready(buddy)) {
          ctx.beginPath();
          ctx.arc(x, y, r * 0.95, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(buddy, x - r, y - r, r * 2, r * 2);
        }
        ctx.restore();
      });
    }
  };
})();
