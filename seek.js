/* Hidden things: search pictures with a magnifying glass. */
(function () {
  'use strict';

  const ZOOM = 2.5;
  const RIM = 6;

  Calm.rooms.seek = {
    title: 'Hidden things',
    mount(stage, scope) {
      const pictures = window.CALM_HUNT;
      stage.innerHTML = `
        <div class="panel-head"><h2>Hidden things</h2><p class="say" aria-live="polite"></p></div>
        <div class="gallery seek-list">${pictures.map((p, i) => `<button type="button" data-i="${i}" aria-pressed="false" aria-label="${p.name}"><img src="${p.picture}" alt=""></button>`).join('')}</div>
        <div class="seek-wrap">
          <div class="seek-scene" tabindex="0" role="application" aria-label="Picture to search. Arrow keys move the magnifying glass, Enter picks.">
            <img class="seek-pic" alt="" draggable="false">
            <div class="seek-marks"></div>
            <div class="lens" aria-hidden="true" hidden></div>
          </div>
        </div>
        <p class="seek-count"></p>
        <ul class="seek-tray"></ul>
        <div class="row">
          <button class="chip seek-glass" type="button" aria-pressed="true">Magnifier on</button>
          <button class="chip seek-hint" type="button">Hint</button>
          <button class="chip seek-give" type="button">Give up</button>
          <button class="chip seek-again" type="button">Start again</button>
        </div>
        <p class="small">Drag to look around with the magnifier. Tap a thing to pick it.</p>`;

      const find = (s) => stage.querySelector(s);
      const say = find('.say');
      const wrap = find('.seek-wrap');
      const scene = find('.seek-scene');
      const img = find('.seek-pic');
      const marks = find('.seek-marks');
      const lens = find('.lens');
      const tray = find('.seek-tray');
      const count = find('.seek-count');
      const glass = find('.seek-glass');
      const give = find('.seek-give');
      const again = find('.seek-again');
      const thumbs = Array.from(stage.querySelectorAll('.seek-list button'));

      let pic = null;
      let found = {};
      let wanted = null;
      let gaveUp = false;
      let W = 0;
      let H = 0;
      let magnify = true;
      /* where the glass sits (cx, cy) and the spot it is magnifying (mx, my) */
      const at = { cx: 0, cy: 0, mx: 0, my: 0 };
      let press = null;
      let armed = null;

      const total = () => pic.items.length;
      const got = () => Object.keys(found).length;
      const save = () => Calm.store.set('calm.seek.' + pic.id, found);
      const radius = () => Math.round(Math.min(85, W * 0.21));

      function fit() {
        if (!pic) return;
        const room = wrap.clientWidth - 12;
        const tall = window.innerHeight - 340;
        W = Math.round(Math.max(Math.min(room, (tall * pic.w) / pic.h), Math.min(room, 300)));
        H = Math.round((W * pic.h) / pic.w);
        scene.style.width = W + 'px';
        scene.style.height = H + 'px';
        lens.hidden = true;
      }

      function drawLens() {
        const r = radius();
        lens.style.width = lens.style.height = r * 2 + 'px';
        lens.style.left = at.cx - r + 'px';
        lens.style.top = at.cy - r + 'px';
        lens.style.backgroundSize = `${W * ZOOM}px ${H * ZOOM}px`;
        lens.style.backgroundPosition = `${r - RIM - at.mx * ZOOM}px ${r - RIM - at.my * ZOOM}px`;
        lens.hidden = false;
      }

      function mark(box, kind) {
        const pad = 0.008;
        const m = document.createElement('i');
        m.className = 'mark ' + kind;
        m.style.left = (box[0] - pad) * 100 + '%';
        m.style.top = (box[1] - pad) * 100 + '%';
        m.style.width = (box[2] + pad * 2) * 100 + '%';
        m.style.height = (box[3] + pad * 2) * 100 + '%';
        marks.appendChild(m);
        return m;
      }

      function refresh() {
        tray.querySelectorAll('button').forEach((b) => {
          const name = b.dataset.name;
          const done = name in found;
          b.classList.toggle('got', done);
          b.setAttribute('aria-pressed', String(wanted === name && !done));
          b.setAttribute('aria-label', name + (done ? ', found' : ''));
        });
        count.textContent = `${got()} of ${total()} found`;
        give.disabled = gaveUp || got() === total();
        find('.seek-hint').disabled = gaveUp || got() === total();
      }

      function disarm() {
        armed = null;
        give.textContent = 'Give up';
        again.textContent = 'Start again';
      }

      function show(i) {
        pic = pictures[i];
        found = Calm.store.get('calm.seek.' + pic.id, {});
        wanted = null;
        gaveUp = false;
        disarm();
        thumbs.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        img.src = pic.picture;
        img.alt = pic.name + ' picture full of little things';
        lens.style.backgroundImage = `url("${pic.picture}")`;
        marks.innerHTML = '';
        const n = pic.items.length;
        tray.innerHTML = pic.items.map(([name], k) => `<li><button type="button" data-name="${name}"><span style="background-image:url('${pic.icons}');background-size:${n * 100}% 100%;background-position:${(k / (n - 1)) * 100}% 0"></span>${name}</button></li>`).join('');
        pic.items.forEach(([name, boxes]) => { if (name in found) mark(boxes[found[name]] || boxes[0], 'got'); });
        fit();
        refresh();
        say.textContent = got() === total() ? 'You already found everything here.' : `${pic.name}. Can you find ${total() - got()} things?`;
      }

      function pickAt(px, py) {
        if (gaveUp) return;
        disarm();
        const u = px / W;
        const v = py / H;
        /* a tap right on a thing wins; only then do near misses count */
        let fresh = null;
        let old = null;
        let freshScore = Infinity;
        let oldScore = Infinity;
        pic.items.forEach(([name, boxes]) => boxes.forEach((b, k) => {
          const away = Math.hypot(Math.max(b[0] - u, 0, u - b[0] - b[2]) * W, Math.max(b[1] - v, 0, v - b[1] - b[3]) * H);
          if (away > 10) return;
          const score = away * 10 + b[2] * b[3];
          const hit = { name, box: b, k };
          if (name in found) { if (score < oldScore) { old = hit; oldScore = score; } }
          else if (score < freshScore) { fresh = hit; freshScore = score; }
        }));
        if (old && fresh && oldScore < 1 && freshScore >= 1) fresh = null;

        if (fresh) {
          found[fresh.name] = fresh.k;
          save();
          mark(fresh.box, 'got');
          Calm.sound.chime(523 + got() * 40, 0.12);
          const done = got() === total();
          say.textContent = done ? 'You found everything! Lovely looking. 🌟' : `You found the ${fresh.name.toLowerCase()}!`;
          if (wanted === fresh.name) wanted = null;
          refresh();
        } else if (old) {
          say.textContent = `You already have the ${old.name.toLowerCase()}.`;
        } else {
          const miss = document.createElement('i');
          miss.className = 'miss';
          miss.style.left = u * 100 + '%';
          miss.style.top = v * 100 + '%';
          marks.appendChild(miss);
          scope.later(() => miss.remove(), 700);
          Calm.sound.tone(220, { dur: 0.15, gain: 0.05 });
          say.textContent = 'Not that spot. Keep looking.';
        }
      }

      const spot = (e) => {
        const box = scene.getBoundingClientRect();
        return { x: e.clientX - box.left, y: e.clientY - box.top };
      };
      const inside = (p) => p.x >= 0 && p.y >= 0 && p.x <= W && p.y <= H;

      /* a finger would hide what it points at, so the glass floats just above it */
      function floatOver(p) {
        const r = radius();
        const lift = r + 34;
        at.mx = Math.max(0, Math.min(W, p.x));
        at.my = Math.max(0, Math.min(H, p.y));
        at.cx = Math.max(r * 0.5, Math.min(W - r * 0.5, at.mx));
        at.cy = at.my - lift < -r * 0.4 ? at.my + lift : at.my - lift;
        drawLens();
      }

      scope.on(scene, 'pointerdown', (e) => {
        if (e.button > 0) return;
        const p = spot(e);
        const onGlass = e.pointerType !== 'mouse' && !lens.hidden && Math.hypot(p.x - at.cx, p.y - at.cy) <= radius();
        press = { x: p.x, y: p.y, moved: false, onGlass, from: Object.assign({}, at), mouse: e.pointerType === 'mouse' };
        try { scene.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
      });

      scope.on(scene, 'pointermove', (e) => {
        const p = spot(e);
        if (press && Math.hypot(p.x - press.x, p.y - press.y) > 8) press.moved = true;
        if (!magnify) return;
        if (e.pointerType === 'mouse') {
          if (!inside(p)) { lens.hidden = true; return; }
          at.cx = at.mx = p.x;
          at.cy = at.my = p.y;
          drawLens();
        } else if (press && press.moved) {
          if (press.onGlass) {
            const dx = p.x - press.x;
            const dy = p.y - press.y;
            at.mx = Math.max(0, Math.min(W, press.from.mx + dx));
            at.my = Math.max(0, Math.min(H, press.from.my + dy));
            at.cx = press.from.cx + (at.mx - press.from.mx);
            at.cy = press.from.cy + (at.my - press.from.my);
            drawLens();
          } else floatOver(p);
        }
      });

      scope.on(scene, 'pointerup', (e) => {
        if (!press) return;
        const p = spot(e);
        const was = press;
        press = null;
        if (was.moved) return;
        if (was.onGlass) {
          pickAt(at.mx + (p.x - at.cx) / ZOOM, at.my + (p.y - at.cy) / ZOOM);
        } else if (inside(p)) {
          /* a plain tap picks; the glass steps out of the way so it hides nothing */
          if (!was.mouse) lens.hidden = true;
          pickAt(p.x, p.y);
        }
      });
      scope.on(scene, 'pointercancel', () => { press = null; });
      scope.on(scene, 'pointerleave', (e) => { if (e.pointerType === 'mouse') lens.hidden = true; });

      scope.on(scene, 'keydown', (e) => {
        const step = e.shiftKey ? 6 : 18;
        const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
        if (move) {
          e.preventDefault();
          if (lens.hidden) { at.mx = W / 2; at.my = H / 2; }
          at.cx = at.mx = Math.max(0, Math.min(W, at.mx + move[0]));
          at.cy = at.my = Math.max(0, Math.min(H, at.my + move[1]));
          drawLens();
        } else if ((e.key === 'Enter' || e.key === ' ') && !lens.hidden) {
          e.preventDefault();
          pickAt(at.mx, at.my);
        }
      });

      glass.addEventListener('click', () => {
        magnify = !magnify;
        glass.setAttribute('aria-pressed', String(magnify));
        glass.textContent = magnify ? 'Magnifier on' : 'Magnifier off';
        scene.classList.toggle('plain', !magnify);
        if (!magnify) lens.hidden = true;
      });

      tray.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b || b.dataset.name in found) return;
        wanted = wanted === b.dataset.name ? null : b.dataset.name;
        say.textContent = wanted ? `Looking for the ${wanted.toLowerCase()}. Tap Hint if you want help.` : 'Looking for anything.';
        refresh();
      });

      find('.seek-hint').addEventListener('click', () => {
        disarm();
        const left = pic.items.filter(([name]) => !(name in found));
        if (!left.length) return;
        const item = left.find(([name]) => name === wanted) || Calm.pick(left);
        const b = item[1][0];
        const wide = 0.26;
        const tall = (wide * pic.w) / pic.h;
        /* the circle sits a little off-centre, so you still have to look */
        const cx = b[0] + b[2] / 2 + Calm.rand(-0.06, 0.06);
        const cy = b[1] + b[3] / 2 + Calm.rand(-0.04, 0.04);
        marks.querySelectorAll('.hint').forEach((m) => m.remove());
        const ring = mark([cx - wide / 2, cy - tall / 2, wide, tall], 'hint');
        scope.later(() => ring.remove(), 3500);
        say.textContent = `The ${item[0].toLowerCase()} is somewhere in the glowing circle.`;
        const calm = Calm.still ? 'auto' : 'smooth';
        ring.scrollIntoView({ block: 'nearest', behavior: calm });
      });

      /* two taps, so nobody loses their game by accident */
      function sure(button, words, fn) {
        if (armed === button) { disarm(); fn(); return; }
        disarm();
        armed = button;
        button.textContent = words;
        scope.later(() => { if (armed === button) disarm(); }, 3500);
      }

      give.addEventListener('click', () => sure(give, 'Tap again to see all', () => {
        gaveUp = true;
        lens.hidden = true;
        marks.querySelectorAll('.hint').forEach((m) => m.remove());
        pic.items.forEach(([name, boxes]) => { if (!(name in found)) boxes.forEach((b) => mark(b, 'shown')); });
        say.textContent = 'Here is where they were hiding. Tap Start again to play it fresh.';
        refresh();
      }));

      again.addEventListener('click', () => {
        const restart = () => {
          found = {};
          save();
          show(pictures.indexOf(pic));
        };
        if (gaveUp || !got()) restart();
        else sure(again, 'Tap again to clear', restart);
      });

      thumbs.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.i))));
      scope.on(window, 'resize', () => { fit(); });
      show(0);
    }
  };
})();
