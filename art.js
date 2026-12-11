/* Little art room: paint by numbers with calm music. Easy pictures are drawn here;
   the detailed ones live in pages.js and can be zoomed. */
(function () {
  'use strict';

  const INK = '#2B2447';
  const BLANK = '#FFFBF2';

  const star = (cx, cy, r) => {
    const pts = Array.from({ length: 10 }, (_, i) => {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const d = i % 2 ? r * 0.52 : r;
      return `${(cx + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d).toFixed(1)}`;
    });
    return `M${pts.join('L')}Z`;
  };
  const circle = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0Z`;

  /* Each shape: [colour number, path, number x, number y]. Later shapes sit on top. */
  const PICTURES = [
    {
      name: 'Mushroom house',
      colours: ['#4C5FA8', '#EF8FA4', '#FFE9BC', '#FFC857', '#7CC8A8', '#9C5F8A'],
      shapes: [
        [1, 'M0 0H360V360H0Z', 40, 140],
        [5, 'M0 270Q180 228 360 270V360H0Z', 190, 330],
        [3, 'M120 170Q112 250 105 292H255Q248 250 240 170Z', 134, 232],
        [2, 'M50 182Q60 48 180 48Q300 48 310 182Q180 208 50 182Z', 168, 72],
        [3, circle(115, 130, 26), 115, 130],
        [3, circle(198, 122, 22), 198, 122],
        [3, circle(262, 156, 18), 262, 156],
        [6, 'M152 292V246Q178 208 204 246V292Z', 178, 266],
        [4, circle(224, 228, 17), 224, 228],
        [4, circle(312, 56, 29), 312, 56],
        [4, star(48, 62, 25), 48, 63],
        [4, star(100, 28, 21), 100, 29],
        [5, 'M12 304Q8 268 40 270Q52 244 78 262Q108 262 102 304Z', 56, 284],
        [3, 'M286 296H314V330H286Z', 300, 316],
        [2, 'M268 302Q270 262 300 262Q330 262 332 302Z', 300, 285]
      ],
      lines: ''
    },
    {
      name: 'Sleepy moon cat',
      colours: ['#3F4C8C', '#FFD166', '#B8A6E3', '#F4A9B8', '#FFF1CF', '#8FD0C0'],
      shapes: [
        [1, 'M0 0H360V360H0Z', 30, 140],
        [2, 'M250 36C130 56 56 140 78 232C100 326 224 356 304 280C204 300 132 252 140 182C148 112 190 60 250 36Z', 108, 206],
        [4, 'M132 192L130 140L168 168Z', 141, 162],
        [4, 'M168 166L204 144L202 194Z', 192, 164],
        [3, 'M262 232C324 224 326 296 272 296C250 296 250 272 272 272C292 272 294 256 262 258Z', 299, 262],
        [3, circle(212, 240, 62), 204, 276],
        [3, circle(166, 206, 40), 166, 184],
        [4, 'M200 210Q248 180 274 232Q278 266 250 282Q214 264 200 210Z', 242, 234],
        [5, star(300, 70, 27), 300, 71],
        [5, star(62, 68, 23), 62, 69],
        [5, star(326, 158, 20), 326, 159],
        [6, 'M20 332Q18 302 52 306Q68 280 100 300Q132 292 136 322Q140 348 108 348H42Q20 348 20 332Z', 76, 324],
        [6, 'M250 334Q252 306 284 312Q304 294 326 314Q352 312 348 336Q346 350 320 350H268Q250 350 250 334Z', 298, 331]
      ],
      lines: 'M146 206q8 7 16 0M172 206q8 7 16 0M162 220q6 5 12 0'
    },
    {
      name: 'Sky whale',
      colours: ['#F9C6A8', '#6E9BD1', '#FFF1CF', '#FFC857', '#D3C4F5', '#E5788F'],
      shapes: [
        [1, 'M0 0H360V360H0Z', 160, 40],
        [4, circle(62, 70, 36), 62, 70],
        [2, 'M46 200C46 128 130 108 202 128C250 142 270 172 292 164C296 128 316 110 346 106C336 126 340 138 330 148C348 148 358 160 358 174C336 170 322 178 310 196C290 238 232 270 158 266C86 262 46 242 46 200Z', 150, 158],
        [3, 'M48 212C96 234 178 240 250 216C228 250 194 268 150 265C94 262 60 245 48 212Z', 112, 249],
        [2, 'M168 214C180 262 214 296 252 298C240 270 232 238 208 212Z', 214, 262],
        [6, circle(236, 62, 32), 236, 62],
        [6, circle(304, 70, 22), 304, 70],
        [5, 'M0 318Q20 284 60 300Q86 270 126 298Q162 286 176 316Q186 342 164 360H0Z', 62, 330],
        [5, 'M190 332Q206 302 240 312Q266 286 300 310Q340 300 360 324V360H190Z', 280, 336]
      ],
      lines: 'M80 188q10 8 20 0M70 214q16 8 34 2M236 94q-8 22 4 40M304 92q8 20-6 38'
    }
  ];

  const NOTES = [523.25, 587.33, 659.25, 698.46, 783.99, 880, 987.77, 1046.5, 1174.66, 1318.51, 1396.91, 1567.98];
  const darkColour = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
    return r * 0.3 + g * 0.59 + b * 0.11 < 120;
  };
  const rgba = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const packed = (hex) => {
    const [r, g, b] = rgba(hex);
    return new Uint32Array(new Uint8ClampedArray([r, g, b, 255]).buffer)[0];
  };

  /* ---------- detailed pages: turn the packed map into pixel runs for each shape ---------- */
  const decoded = {};
  function decode(page) {
    if (decoded[page.id]) return decoded[page.id];
    const raw = atob(page.map);
    const ids = new Uint16Array(page.w * page.h);
    const runs = page.regions.map(() => []);
    let at = 0;
    let i = 0;
    const next = () => {
      let value = 0;
      let shift = 0;
      let byte;
      do {
        byte = raw.charCodeAt(i++);
        value |= (byte & 127) << shift;
        shift += 7;
      } while (byte & 128);
      return value;
    };
    while (i < raw.length) {
      const id = next();
      const length = next();
      if (id) {
        ids.fill(id, at, at + length);
        runs[id - 1].push(at, length);
      }
      at += length;
    }
    decoded[page.id] = { ids, runs };
    return decoded[page.id];
  }

  const key = (id) => 'calm.art.' + id;
  const saved = (id) => {
    const list = Calm.store.get(key(id), []);
    return new Set(Array.isArray(list) ? list : []);
  };

  /* ---------- an easy picture (drawn shapes) ---------- */
  function easyBoard(p, box, scope, hooks) {
    const done = saved(p.name);
    box.innerHTML = `
      <div class="easel">
        <svg viewBox="0 0 360 360" aria-label="${p.name}, paint by numbers">
          ${p.shapes.map((s, i) => `<path class="shape" data-i="${i}" role="button" tabindex="0" d="${s[1]}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join('')}
          ${p.lines ? `<path d="${p.lines}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" pointer-events="none"/>` : ''}
          ${p.shapes.map((s, i) => `<text class="number" data-i="${i}" x="${s[2]}" y="${s[3]}">${s[0]}</text>`).join('')}
        </svg>
      </div>`;
    const svg = box.querySelector('svg');
    const pick = (el) => { if (el && el.classList.contains('shape')) hooks.tap(Number(el.dataset.i)); };
    svg.addEventListener('click', (e) => pick(e.target.closest('.shape')));
    svg.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target); }
    });

    return {
      colours: p.colours,
      total: p.shapes.length,
      done,
      key: p.name,
      colourOf: (i) => p.shapes[i][0],
      refresh(colour) {
        svg.querySelectorAll('.shape').forEach((el) => {
          const i = Number(el.dataset.i);
          const n = p.shapes[i][0];
          el.setAttribute('fill', done.has(i) ? p.colours[n - 1] : n === colour ? '#E4DAF6' : BLANK);
          el.setAttribute('aria-label', done.has(i) ? `Painted shape ${i + 1}` : `Shape ${i + 1}, colour ${n}`);
        });
        svg.querySelectorAll('.number').forEach((el) => {
          el.style.display = done.has(Number(el.dataset.i)) ? 'none' : '';
        });
      },
      draw(c) {
        c.save();
        c.translate(90, 90);
        c.scale(2.5, 2.5);
        c.lineJoin = 'round';
        c.lineCap = 'round';
        c.strokeStyle = INK;
        p.shapes.forEach((s, i) => {
          const path = new Path2D(s[1]);
          c.fillStyle = done.has(i) ? p.colours[s[0] - 1] : BLANK;
          c.fill(path);
          c.lineWidth = 2;
          c.stroke(path);
        });
        if (p.lines) {
          c.lineWidth = 3;
          c.stroke(new Path2D(p.lines));
        }
        c.restore();
        return 1090;
      }
    };
  }

  /* ---------- a detailed picture (canvas with zoom) ---------- */
  function bigBoard(page, box, scope, hooks) {
    const done = saved(page.id);
    const { ids, runs } = decode(page);
    done.forEach((i) => { if (!page.regions[i]) done.delete(i); });

    box.innerHTML = `
      <div class="big">
        <canvas tabindex="0" aria-label="${page.name}, paint by numbers. Tap a shape to paint it. Pinch or use the buttons to zoom."></canvas>
        <div class="zoom">
          <button type="button" data-z="in" aria-label="Zoom in">+</button>
          <button type="button" data-z="out" aria-label="Zoom out">−</button>
          <button type="button" data-z="fit">All</button>
        </div>
      </div>`;
    const frame = box.querySelector('.big');
    const canvas = frame.querySelector('canvas');
    const ctx = canvas.getContext('2d');

    const paintLayer = document.createElement('canvas');
    paintLayer.width = page.w;
    paintLayer.height = page.h;
    const paintCtx = paintLayer.getContext('2d');
    const pixels = paintCtx.createImageData(page.w, page.h);
    const words = new Uint32Array(pixels.data.buffer);
    words.fill(packed(BLANK));
    const fills = page.colours.map(packed);
    const blank = packed(BLANK);
    const tint = packed('#D8CBF6');
    let current = 1;
    let wanted = null;
    let queued = 0;

    const lines = new Image();
    lines.onload = () => redraw();
    lines.onerror = () => hooks.say('That picture could not load. Please try again.');
    lines.src = page.lines;

    const view = { w: 0, h: 0, s: 1, fit: 1, x: 0, y: 0, d: 1 };

    function clamp() {
      view.s = Math.min(Math.max(view.s, view.fit), view.fit * 7);
      const pw = page.w * view.s;
      const ph = page.h * view.s;
      view.x = pw <= view.w ? (view.w - pw) / 2 : Math.min(0, Math.max(view.w - pw, view.x));
      view.y = ph <= view.h ? (view.h - ph) / 2 : Math.min(0, Math.max(view.h - ph, view.y));
      canvas.style.touchAction = view.s > view.fit * 1.02 ? 'none' : 'pan-y';
    }

    function size() {
      const width = frame.clientWidth;
      if (!width) return;
      const room = Math.max(300, window.innerHeight - 380);
      const height = Math.round(Math.min(width * page.h / page.w, room));
      const zoomed = view.fit ? view.s / view.fit : 1;
      view.d = Math.min(window.devicePixelRatio || 1, 2);
      view.w = width;
      view.h = height;
      canvas.style.height = height + 'px';
      canvas.width = Math.round(width * view.d);
      canvas.height = Math.round(height * view.d);
      view.fit = Math.min(width / page.w, height / page.h);
      view.s = view.fit * (view.s === 1 && !view.x ? 1 : zoomed);
      clamp();
      redraw();
    }

    function redraw() {
      if (queued) return;
      queued = requestAnimationFrame(() => { queued = 0; render(); });
    }

    function render() {
      if (!view.w) return;
      ctx.setTransform(view.d, 0, 0, view.d, 0, 0);
      ctx.fillStyle = '#B58A72';
      ctx.fillRect(0, 0, view.w, view.h);
      ctx.fillStyle = BLANK;
      ctx.fillRect(view.x, view.y, page.w * view.s, page.h * view.s);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(paintLayer, view.x, view.y, page.w * view.s, page.h * view.s);
      if (lines.complete && lines.naturalWidth) {
        ctx.drawImage(lines, view.x, view.y, page.w * view.s, page.h * view.s);
      }
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      page.regions.forEach((r, i) => {
        if (done.has(i)) return;
        const [n, x, y, radius] = r;
        const room = radius * view.s;
        if (room < 4.6) return;
        const px = view.x + x * view.s;
        const py = view.y + y * view.s;
        if (px < -20 || py < -20 || px > view.w + 20 || py > view.h + 20) return;
        const font = Math.round(Math.min(16, Math.max(8, room * 1.15)));
        ctx.font = `${n === current ? 600 : 400} ${font}px Mali, sans-serif`;
        ctx.fillStyle = n === current ? '#2B2447' : '#6D6488';
        ctx.fillText(n, px, py + 1);
      });
      if (wanted !== null && !done.has(wanted)) {
        const [, x, y, radius] = page.regions[wanted];
        ctx.beginPath();
        ctx.arc(view.x + x * view.s, view.y + y * view.s, Math.max(15, radius * view.s + 6), 0, Math.PI * 2);
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#E5486B';
        ctx.stroke();
      }
    }

    function colourShape(i) {
      const n = page.regions[i][0];
      const value = done.has(i) ? fills[n - 1] : n === current ? tint : blank;
      const list = runs[i];
      for (let k = 0; k < list.length; k += 2) words.fill(value, list[k], list[k] + list[k + 1]);
    }

    function zoomAt(factor, cx = view.w / 2, cy = view.h / 2) {
      const before = view.s;
      view.s = Math.min(Math.max(view.s * factor, view.fit), view.fit * 7);
      view.x = cx - (cx - view.x) * view.s / before;
      view.y = cy - (cy - view.y) * view.s / before;
      clamp();
      redraw();
    }

    /* which shape is under the finger; tiny ones get a little forgiveness */
    function shapeAt(px, py) {
      const read = (dx, dy) => {
        const x = Math.floor((px + dx - view.x) / view.s);
        const y = Math.floor((py + dy - view.y) / view.s);
        return x >= 0 && y >= 0 && x < page.w && y < page.h ? ids[y * page.w + x] - 1 : -1;
      };
      const exact = read(0, 0);
      if (exact >= 0 && page.regions[exact][0] === current && !done.has(exact)) return exact;
      for (const reach of [4, 8]) {
        for (let a = 0; a < 8; a++) {
          const near = read(Math.cos(a * Math.PI / 4) * reach, Math.sin(a * Math.PI / 4) * reach);
          if (near >= 0 && page.regions[near][0] === current && !done.has(near) && page.regions[near][3] * view.s < 9) return near;
        }
      }
      return exact;
    }

    const fingers = new Map();
    let moved = 0;
    let many = false;
    const spot = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      if (!fingers.size) { moved = 0; many = false; }
      fingers.set(e.pointerId, spot(e));
      if (fingers.size > 1) many = true;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* fine without */ }
    });
    canvas.addEventListener('pointermove', (e) => {
      const was = fingers.get(e.pointerId);
      if (!was) return;
      const now = spot(e);
      if (fingers.size === 1) {
        moved += Math.abs(now.x - was.x) + Math.abs(now.y - was.y);
        view.x += now.x - was.x;
        view.y += now.y - was.y;
      } else {
        const other = Array.from(fingers.entries()).find(([id]) => id !== e.pointerId)[1];
        const before = Math.hypot(was.x - other.x, was.y - other.y);
        const after = Math.hypot(now.x - other.x, now.y - other.y);
        view.x += (now.x - was.x) / 2;
        view.y += (now.y - was.y) / 2;
        if (before > 10) zoomAt(after / before, (now.x + other.x) / 2, (now.y + other.y) / 2);
      }
      fingers.set(e.pointerId, now);
      clamp();
      redraw();
    });
    canvas.addEventListener('pointerup', (e) => {
      if (!fingers.has(e.pointerId)) return;
      fingers.delete(e.pointerId);
      if (fingers.size || many || moved > 10) return;
      const at = spot(e);
      const i = shapeAt(at.x, at.y);
      if (i >= 0) hooks.tap(i);
    });
    canvas.addEventListener('pointercancel', (e) => { fingers.delete(e.pointerId); many = true; });
    canvas.addEventListener('wheel', (e) => {
      const zoomingOut = e.deltaY > 0;
      if (zoomingOut && view.s <= view.fit * 1.01) return;
      e.preventDefault();
      const at = spot(e);
      zoomAt(zoomingOut ? 0.85 : 1.18, at.x, at.y);
    }, { passive: false });
    canvas.addEventListener('keydown', (e) => {
      const step = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
      if (step) { view.x += step[0]; view.y += step[1]; clamp(); redraw(); }
      else if (e.key === '+' || e.key === '=') zoomAt(1.5);
      else if (e.key === '-') zoomAt(1 / 1.5);
      else if ((e.key === 'Enter' || e.key === ' ') && wanted !== null) hooks.tap(wanted);
      else return;
      e.preventDefault();
    });
    frame.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => {
      if (b.dataset.z === 'fit') { view.s = view.fit; clamp(); redraw(); }
      else zoomAt(b.dataset.z === 'in' ? 1.6 : 1 / 1.6);
    }));
    scope.on(window, 'resize', size);
    scope.add(() => cancelAnimationFrame(queued));

    page.regions.forEach((r, i) => colourShape(i));
    paintCtx.putImageData(pixels, 0, 0);
    size();

    return {
      colours: page.colours,
      total: page.regions.length,
      done,
      key: page.id,
      colourOf: (i) => page.regions[i][0],
      refresh(colour) {
        current = colour;
        if (wanted !== null && (done.has(wanted) || page.regions[wanted][0] !== colour)) wanted = null;
        page.regions.forEach((r, i) => colourShape(i));
        paintCtx.putImageData(pixels, 0, 0);
        redraw();
      },
      /* zoom in on a shape that still needs the colour in your hand */
      find() {
        const left = page.regions.map((r, i) => i).filter((i) => page.regions[i][0] === current && !done.has(i));
        if (!left.length) return false;
        left.sort((a, b) => page.regions[b][3] - page.regions[a][3]);
        wanted = left[(left.indexOf(wanted) + 1) % left.length];
        const [, x, y, radius] = page.regions[wanted];
        view.s = Math.min(Math.max(view.fit * 2.2, 14 / Math.max(radius, 1)), view.fit * 6);
        view.x = view.w / 2 - x * view.s;
        view.y = view.h / 2 - y * view.s;
        clamp();
        redraw();
        return true;
      },
      draw(c) {
        const w = 940;
        const h = Math.round(w * page.h / page.w);
        c.canvas.height = h + 270;
        c.fillStyle = '#28245A';
        c.fillRect(0, 0, 1080, h + 270);
        c.fillStyle = BLANK;
        c.fillRect(70, 70, w, h);
        page.regions.forEach((r, i) => {
          const list = runs[i];
          const value = done.has(i) ? fills[r[0] - 1] : blank;
          for (let k = 0; k < list.length; k += 2) words.fill(value, list[k], list[k] + list[k + 1]);
        });
        paintCtx.putImageData(pixels, 0, 0);
        c.drawImage(paintLayer, 70, 70, w, h);
        c.drawImage(lines, 70, 70, w, h);
        this.refresh(current);
        return h + 150;
      }
    };
  }

  Calm.rooms.art = {
    title: 'Little art room',
    mount(stage, scope) {
      const pages = window.CALM_PBN || [];
      const thumb = (p) => `<svg viewBox="0 0 360 360" aria-hidden="true">${p.shapes.map((s) => `<path d="${s[1]}" fill="${p.colours[s[0] - 1]}" stroke="${INK}" stroke-width="5"/>`).join('')}</svg>`;
      const gallery = pages.map((p, i) => ({ big: true, i, name: p.name, art: `<img src="${p.thumb}" alt="">` }))
        .concat(PICTURES.map((p, i) => ({ big: false, i, name: p.name + ', easy', art: thumb(p) })));

      stage.innerHTML = `
        <div class="panel-head">
          <h2>Little art room</h2>
          <p class="say" aria-live="polite"></p>
        </div>
        <div class="gallery" role="group" aria-label="Choose a picture">${gallery.map((g, k) => `<button type="button" data-g="${k}" aria-pressed="false" aria-label="${g.name}" title="${g.name}">${g.art}${g.big ? '' : '<em>easy</em>'}</button>`).join('')}</div>
        <div class="board"></div>
        <div class="palette" role="group" aria-label="Paint colours"></div>
        <div class="row">
          <button class="chip find" type="button">Find one</button>
          <button class="chip music" type="button" aria-pressed="false">Music off</button>
          <button class="chip again" type="button">Start over</button>
          <button class="btn save" type="button" hidden>Save picture</button>
        </div>
        <p class="small progress"></p>`;

      const say = stage.querySelector('.say');
      const box = stage.querySelector('.board');
      const palette = stage.querySelector('.palette');
      const save = stage.querySelector('.save');
      const find = stage.querySelector('.find');
      const again = stage.querySelector('.again');
      const progress = stage.querySelector('.progress');
      const musicButton = stage.querySelector('.music');
      let stopMusic = null;
      let autoStarted = false;
      let board = null;
      let boardScope = null;
      let current = 0;
      let colour = 1;
      let sure = false;

      function music(on) {
        if (on && !stopMusic) stopMusic = Calm.sound.music();
        if (!on && stopMusic) { stopMusic(); stopMusic = null; }
        musicButton.textContent = stopMusic ? 'Music on' : 'Music off';
        musicButton.setAttribute('aria-pressed', String(Boolean(stopMusic)));
      }
      const wake = () => { if (!autoStarted) { autoStarted = true; music(true); } };
      scope.add(() => { if (stopMusic) stopMusic(); if (boardScope) boardScope.end(); });
      musicButton.addEventListener('click', () => { autoStarted = true; music(!stopMusic); });

      const left = (n) => {
        let count = 0;
        for (let i = 0; i < board.total; i++) if (board.colourOf(i) === n && !board.done.has(i)) count++;
        return count;
      };
      const firstLeft = () => board.colours.map((c, k) => k + 1).find((n) => left(n) > 0);

      function refresh() {
        board.refresh(colour);
        palette.querySelectorAll('button').forEach((b) => {
          const n = Number(b.dataset.n);
          const none = left(n) === 0;
          b.setAttribute('aria-pressed', String(n === colour));
          b.classList.toggle('used', none);
          b.textContent = none ? '✓' : String(n);
        });
        save.hidden = board.done.size === 0;
        progress.textContent = `${board.done.size} of ${board.total} shapes painted`;
      }

      function tap(i) {
        if (board.done.has(i)) return;
        wake();
        const n = board.colourOf(i);
        if (n !== colour) {
          say.textContent = `That shape wants colour ${n}.`;
          return;
        }
        board.done.add(i);
        Calm.store.set(key(board.key), Array.from(board.done));
        Calm.sound.chime(NOTES[(n - 1) % NOTES.length], 0.06);
        if (board.done.size === board.total) {
          say.textContent = 'You finished it. Look what you made.';
          [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => Calm.sound.chime(f, 0.05 + k * 0.01));
        } else if (!left(colour)) {
          const next = firstLeft();
          say.textContent = `All the ${colour}s are done. Now colour ${next}.`;
          colour = next;
        } else {
          say.textContent = `${left(colour)} more with colour ${colour}.`;
        }
        refresh();
      }

      function load(k) {
        current = k;
        sure = false;
        again.textContent = 'Start over';
        const g = gallery[k];
        if (boardScope) boardScope.end();
        boardScope = Calm.scope();
        stage.querySelectorAll('[data-g]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.g) === k)));
        const hooks = { tap, say: (text) => { say.textContent = text; } };
        board = g.big ? bigBoard(pages[g.i], box, boardScope, hooks) : easyBoard(PICTURES[g.i], box, boardScope, hooks);
        find.hidden = !g.big;
        palette.innerHTML = board.colours.map((c, n) => `<button type="button" data-n="${n + 1}" style="background:${c};color:${darkColour(c) ? '#FFF5E6' : INK}" aria-label="Colour ${n + 1}"></button>`).join('');
        palette.classList.toggle('many', board.colours.length > 7);
        palette.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
          colour = Number(b.dataset.n);
          wake();
          say.textContent = left(colour) ? `Tap the shapes marked ${colour}.` : `Colour ${colour} is all done.`;
          refresh();
        }));
        colour = firstLeft() || 1;
        say.textContent = board.done.size === board.total ? 'This one is finished. Lovely.' : 'Pick a colour, then tap the shapes with its number.';
        refresh();
      }

      find.addEventListener('click', () => {
        wake();
        if (!board.find || !board.find()) say.textContent = left(colour) ? say.textContent : `Colour ${colour} is all done.`;
        else say.textContent = `Here is one for colour ${colour}. Tap inside the ring.`;
      });
      again.addEventListener('click', () => {
        if (!board.done.size) return;
        if (!sure) {
          sure = true;
          again.textContent = 'Tap again to clear';
          boardScope.later(() => { sure = false; again.textContent = 'Start over'; }, 3500);
          return;
        }
        sure = false;
        again.textContent = 'Start over';
        board.done.clear();
        Calm.store.set(key(board.key), []);
        colour = 1;
        say.textContent = 'A clean page.';
        refresh();
      });
      stage.querySelectorAll('[data-g]').forEach((b) => b.addEventListener('click', () => load(Number(b.dataset.g))));

      save.addEventListener('click', () => {
        const card = document.createElement('canvas');
        card.width = 1080;
        card.height = 1200;
        const c = card.getContext('2d');
        c.fillStyle = '#28245A';
        c.fillRect(0, 0, 1080, 1200);
        try {
          const textAt = board.draw(c);
          c.fillStyle = '#FFF5E6';
          c.textAlign = 'center';
          c.textBaseline = 'alphabetic';
          c.font = '600 46px Mali, cursive';
          c.fillText('I painted this slowly', 540, textAt - 10);
          c.font = '400 28px Mali, cursive';
          c.fillText(Calm.homeUrl().replace('https://', ''), 540, textAt + 46);
          Calm.savePicture(card, 'my-calm-painting.png');
        } catch (err) {
          Calm.toast('Saving works on the live website');
        }
      });

      load(0);
    }
  };
})();
