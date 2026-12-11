/* Puzzle nook: word searches that make a fresh grid each time, with answers if you give up. */
(function () {
  'use strict';

  /* directions as [rows, columns] */
  const R = [0, 1], D = [1, 0], DD = [1, 1], DU = [-1, 1], L = [0, -1], U = [-1, 0], UL = [-1, -1], DL = [1, -1];
  const PUZZLES = [
    { id: 'happy', name: 'Happy words', size: 13, dirs: [R, D, DD], how: 'Words go across, down or slanting down.',
      words: 'DREAM FRIENDSHIP HAPPINESS KINDNESS LOVE SMILE STARS FLOWERS SUNSHINE BOOKS MUSIC ANIME PASTRY RAINBOW OCEAN MOON SKY HOPE PEACE JOY' },
    { id: 'wellness', name: 'Mental wellness', size: 12, dirs: [R, D, DD, L, U], how: 'Some words run backwards.',
      words: 'CALM GROUNDED RESILIENT CLARITY BALANCE PRESENCE BREATHE HEALING PEACEFUL CENTERED REFLECT RESTORE' },
    { id: 'bakery', name: 'At the bakery', size: 14, dirs: [R, D, DD, DU, L, U, UL, DL], how: 'Tricky one: words go every way.',
      words: 'BAGEL BAKER BOX BREAD CAKE CASHIER CHOCOLATE COOKIE CROISSANT CRUMBS CUPCAKES DONUT DANISH EGGS FLOUR FROSTING JANITOR MUFFIN NAPKIN OVEN PIE TART ROLL SCONE SUGAR' },
    { id: 'grocery', name: 'Grocery', size: 12, dirs: [R, D, DD, DU], how: 'Words go across, down or slanting.',
      words: 'BREAD CHEESE CORN EGG FLOUR FRUIT JELLY MILK OATMEAL PEAS SUGAR TEA TOMATO TUNA VEGETABLE YOGURT' },
    { id: 'feelings', name: 'Feelings', size: 12, dirs: [R, D, DD, DU], how: 'Words go across, down or slanting.',
      words: 'HAPPY SAD CONFUSED FRUSTRATED BORED NERVOUS SURPRISED UPSET SCARED ANGRY EXCITED TIRED' },
    { id: 'colours', name: 'Colours', size: 10, dirs: [R, D, DD], how: 'A gentle one to start with.',
      words: 'PINK GREEN RED BLACK GREY YELLOW PURPLE BROWN BLUE ORANGE WHITE LILAC' },
    { id: 'giant', name: 'The giant one', size: 22, dirs: [R, D, DD], how: 'So many words. Take your time and slide around.',
      words: 'THINGS SHOES RABBITS MEN ORANGES PETS SNAILS COWS DINOSAURS BEDS TRUCKS FAIRIES MICE KITTENS GRASS CLOUDS FROGS CHILDREN BIRDS TOYS SHEEP PIGS ANTS PIZZAS FLOWERS EYES CHICKENS GIANTS BALLS PLANTS CLOCKS TEETH HOUSES SNAKES FEET DOLLS CATS BELLS SUN SONGS SPIDERS LETTERS HANDS TRAINS EGGS CHAIRS BOATS BABIES TREES RINGS MONEY HORSES GIRLS LIZARDS WIND CARS BOYS STICKS PLANES FRIENDS LEGS PIES FISH DUCKS CORN BROTHERS APPLES SISTERS RAIN TOMATOES BIKES BOOKS WAVES DOGS CAKES BEARS' }
  ];
  /* unkind words that random filler letters must never spell */
  const AVOID = ['DIE', 'KILL', 'DEAD', 'HATE', 'HURT', 'SEX', 'ASS', 'FAT', 'UGLY', 'GUN', 'DUMB', 'FUC', 'FUK', 'SHIT', 'CRAP', 'DAMN', 'CUT'];
  const COLOURS = ['#f4a9b8', '#ffd58a', '#9fdcc0', '#b8a6e3', '#a9d4f5', '#ffbd99'];
  const FILL = 'AAABCDEEEEFGHIIIJKLLMNNOOOPQRRSSTTTUUVWXYZ';

  function build(puzzle) {
    const size = puzzle.size;
    const words = puzzle.words.split(' ').sort((a, b) => b.length - a.length);
    const shuffle = (list) => {
      for (let i = list.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
      return list;
    };
    for (let attempt = 0; attempt < 400; attempt++) {
      const grid = Array.from({ length: size }, () => Array(size).fill(''));
      const placed = {};
      const all = words.every((word) => {
        for (const [dr, dc] of shuffle(puzzle.dirs.slice())) {
          const free = [];
          const crossing = [];
          for (let r = 0; r < size; r++) {
            for (let c = 0; c < size; c++) {
              const er = r + dr * (word.length - 1);
              const ec = c + dc * (word.length - 1);
              if (er < 0 || er >= size || ec < 0 || ec >= size) continue;
              let shared = 0;
              let fits = true;
              for (let i = 0; i < word.length && fits; i++) {
                const letter = grid[r + dr * i][c + dc * i];
                if (letter === word[i]) shared++;
                else if (letter) fits = false;
              }
              if (fits && shared < word.length) (shared ? crossing : free).push([r, c]);
            }
          }
          const pool = crossing.length && (Math.random() < 0.6 || !free.length) ? crossing : free;
          if (!pool.length) continue;
          const [r, c] = pool[Math.floor(Math.random() * pool.length)];
          for (let i = 0; i < word.length; i++) grid[r + dr * i][c + dc * i] = word[i];
          placed[word] = [r, c, r + dr * (word.length - 1), c + dc * (word.length - 1)];
          return true;
        }
        return false;
      });
      if (!all) continue;

      const filler = grid.map((row) => row.map((letter) => !letter));
      for (let tries = 0; tries < 30; tries++) {
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (filler[r][c]) grid[r][c] = FILL[Math.floor(Math.random() * FILL.length)];
          }
        }
        if (!rude(grid, filler)) break;
      }
      return { rows: grid.map((row) => row.join('')), placed };
    }
    return null;
  }

  function rude(grid, filler) {
    const size = grid.length;
    for (const [dr, dc] of [R, D, DD, DU, L, U, UL, DL]) {
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          for (const word of AVOID) {
            let i = 0;
            let random = false;
            while (i < word.length && grid[r + dr * i] && grid[r + dr * i][c + dc * i] === word[i]) {
              random = random || filler[r + dr * i][c + dc * i];
              i++;
            }
            if (i === word.length && random) return true;
          }
        }
      }
    }
    return false;
  }

  Calm.buildSearch = build;
  Calm.searches = PUZZLES;

  Calm.rooms.puzzle = {
    title: 'Puzzle nook',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head"><h2>Puzzle nook</h2><p class="say" aria-live="polite"></p></div>
        <div class="row ws-picks">${PUZZLES.map((p, i) => `<button class="choice" type="button" data-i="${i}" aria-pressed="false">${p.name}</button>`).join('')}</div>
        <div class="ws-scroll">
          <div class="ws-grid" tabindex="0" role="application" aria-label="Letter grid. Arrow keys move, Enter marks the first and last letter of a word.">
            <svg class="ws-lines" aria-hidden="true"></svg>
            <div class="ws-letters" aria-hidden="true"></div>
          </div>
        </div>
        <p class="sr ws-voice" aria-live="polite"></p>
        <p class="ws-count"></p>
        <ul class="ws-words"></ul>
        <div class="row">
          <button class="chip ws-hint" type="button">Hint</button>
          <button class="chip ws-give" type="button">Give up</button>
          <button class="chip ws-new" type="button">New puzzle</button>
        </div>
        <p class="small">Slide along a word, or tap its first letter and then its last. Stuck on one word? Tap it twice in the list to see it.</p>`;

      const find = (s) => stage.querySelector(s);
      const say = find('.say');
      const scroller = find('.ws-scroll');
      const gridEl = find('.ws-grid');
      const svg = find('.ws-lines');
      const lettersEl = find('.ws-letters');
      const list = find('.ws-words');
      const count = find('.ws-count');
      const voice = find('.ws-voice');
      const give = find('.ws-give');
      const hint = find('.ws-hint');
      const fresh = find('.ws-new');
      const picks = Array.from(stage.querySelectorAll('.ws-picks button'));

      let puzzle = null;
      let game = null;
      let words = [];
      let cell = 30;
      let anchor = null;
      let drag = null;
      let asked = null;
      let armed = null;
      const cursor = { r: 0, c: 0, on: false };

      const key = () => 'calm.words.' + puzzle.id;
      const save = () => Calm.store.set(key(), game);
      const done = () => words.every((w) => w in game.found || game.shown.includes(w));
      const spans = () => lettersEl.children;
      const at = (p) => spans()[p.r * puzzle.size + p.c];

      function line(points, colour, kind) {
        const [r1, c1, r2, c2] = points;
        const el = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        el.setAttribute('x1', c1 + 0.5);
        el.setAttribute('y1', r1 + 0.5);
        el.setAttribute('x2', c2 + 0.5);
        el.setAttribute('y2', r2 + 0.5);
        el.setAttribute('stroke', colour);
        el.setAttribute('class', kind);
        svg.appendChild(el);
        return el;
      }

      function lines() {
        svg.innerHTML = '';
        Object.values(game.found).forEach((points, i) => line(points, COLOURS[i % COLOURS.length], 'got'));
        game.shown.forEach((w) => line(game.placed[w], '#ff6f91', 'shown'));
      }

      function disarm() {
        armed = null;
        give.textContent = 'Give up';
        fresh.textContent = 'New puzzle';
      }

      function refresh() {
        list.querySelectorAll('button').forEach((b) => {
          const w = b.dataset.word;
          b.classList.toggle('got', w in game.found);
          b.classList.toggle('shown', game.shown.includes(w));
          b.setAttribute('aria-label', w.toLowerCase() + (w in game.found ? ', found' : game.shown.includes(w) ? ', shown' : ''));
        });
        count.textContent = `${Object.keys(game.found).length} of ${words.length} found`;
        give.disabled = hint.disabled = done();
      }

      function size() {
        const room = scroller.clientWidth - 12;
        cell = Math.max(24, Math.min(36, Math.floor(room / puzzle.size)));
        const side = cell * puzzle.size;
        gridEl.style.width = gridEl.style.height = side + 'px';
        lettersEl.style.gridTemplateColumns = `repeat(${puzzle.size}, ${cell}px)`;
        lettersEl.style.gridAutoRows = cell + 'px';
        lettersEl.style.fontSize = Math.round(cell * 0.55) + 'px';
        /* a grid wider or taller than its frame has to be slideable with a finger */
        gridEl.classList.toggle('slides', side > room || side > scroller.clientHeight + 4);
      }

      function show(i, again) {
        puzzle = PUZZLES[i];
        words = puzzle.words.split(' ');
        game = again ? null : Calm.store.get(key(), null);
        const usable = game && game.rows && game.rows.length === puzzle.size && words.every((w) => game.placed[w]);
        if (!usable) {
          const made = build(puzzle);
          game = { rows: made.rows, placed: made.placed, found: {}, shown: [] };
          save();
        }
        Calm.store.set('calm.words.last', i + 1);
        anchor = drag = asked = null;
        cursor.on = false;
        disarm();
        picks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        lettersEl.innerHTML = game.rows.join('').split('').map((x) => `<span>${x}</span>`).join('');
        list.innerHTML = words.slice().sort().map((w) => `<li><button type="button" data-word="${w}">${w.toLowerCase()}</button></li>`).join('');
        svg.setAttribute('viewBox', `0 0 ${puzzle.size} ${puzzle.size}`);
        size();
        scroller.scrollTo(0, 0);
        lines();
        refresh();
        say.textContent = done() ? 'This one is finished. Tap New puzzle to play again.' : puzzle.how;
      }

      /* the end of a straight line from a, as near as possible to where the finger is */
      function straight(a, b) {
        const dr = b.r - a.r;
        const dc = b.c - a.c;
        if (!dr && !dc) return a;
        const angle = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)) * (Math.PI / 4);
        const sr = Math.round(Math.sin(angle));
        const sc = Math.round(Math.cos(angle));
        let steps = Math.max(Math.abs(dr), Math.abs(dc));
        const max = puzzle.size - 1;
        while (steps && (a.r + sr * steps < 0 || a.r + sr * steps > max || a.c + sc * steps < 0 || a.c + sc * steps > max)) steps--;
        return { r: a.r + sr * steps, c: a.c + sc * steps };
      }

      function lift() {
        Array.from(spans()).forEach((s) => s.classList.remove('start'));
        const old = svg.querySelector('.trying');
        if (old) old.remove();
      }

      function mark(p) {
        lift();
        anchor = p;
        if (p) at(p).classList.add('start');
      }

      function check(a, b) {
        const dr = b.r - a.r;
        const dc = b.c - a.c;
        if (dr && dc && Math.abs(dr) !== Math.abs(dc)) return false;
        const steps = Math.max(Math.abs(dr), Math.abs(dc));
        let text = '';
        for (let i = 0; i <= steps; i++) text += game.rows[a.r + Math.sign(dr) * i][a.c + Math.sign(dc) * i];
        const back = text.split('').reverse().join('');
        const word = words.find((w) => !(w in game.found) && (w === text || w === back));
        if (!word) return false;
        game.found[word] = [a.r, a.c, b.r, b.c];
        game.shown = game.shown.filter((w) => w !== word);
        save();
        lines();
        refresh();
        Calm.sound.chime(520 + (Object.keys(game.found).length % 8) * 45, 0.11);
        say.textContent = Object.keys(game.found).length === words.length
          ? 'You found every single word! 🌟'
          : `Yes! ${word.toLowerCase()}.`;
        return true;
      }

      function miss() {
        Calm.sound.tone(220, { dur: 0.15, gain: 0.05 });
        say.textContent = 'Not a word from the list. Try again.';
      }

      function tap(p) {
        disarm();
        if (!anchor) { mark(p); say.textContent = 'Now tap the last letter.'; return; }
        const from = anchor;
        mark(null);
        if (from.r === p.r && from.c === p.c) { say.textContent = puzzle.how; return; }
        const dr = p.r - from.r;
        const dc = p.c - from.c;
        if (dr && dc && Math.abs(dr) !== Math.abs(dc)) { mark(p); say.textContent = 'Words go in straight lines. Now tap the last letter.'; return; }
        if (!check(from, p)) miss();
      }

      const cellAt = (e) => {
        const box = gridEl.getBoundingClientRect();
        const clamp = (v) => Math.max(0, Math.min(puzzle.size - 1, v));
        return { r: clamp(Math.floor((e.clientY - box.top) / cell)), c: clamp(Math.floor((e.clientX - box.left) / cell)) };
      };

      scope.on(gridEl, 'pointerdown', (e) => {
        if (e.button > 0) return;
        const p = cellAt(e);
        const canSlide = e.pointerType !== 'mouse' && gridEl.classList.contains('slides');
        drag = { from: p, to: p, moved: false, x: e.clientX, y: e.clientY, canSlide };
        if (!canSlide) {
          try { gridEl.setPointerCapture(e.pointerId); } catch (err) { /* old browser */ }
        }
      });
      scope.on(gridEl, 'pointermove', (e) => {
        if (!drag) return;
        if (drag.canSlide) {
          if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 10) drag.moved = true;
          return;
        }
        const to = straight(drag.from, cellAt(e));
        if (to.r === drag.from.r && to.c === drag.from.c) return;
        drag.moved = true;
        drag.to = to;
        mark(null);
        line([drag.from.r, drag.from.c, to.r, to.c], '#fff5e6', 'trying');
      });
      scope.on(gridEl, 'pointerup', () => {
        if (!drag) return;
        const d = drag;
        drag = null;
        if (!d.moved) { tap(d.from); return; }
        if (d.canSlide) return;
        lift();
        disarm();
        if (!check(d.from, d.to)) miss();
      });
      scope.on(gridEl, 'pointercancel', () => { drag = null; lift(); });

      scope.on(gridEl, 'keydown', (e) => {
        const move = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
        if (move) {
          e.preventDefault();
          if (cursor.on) {
            at(cursor).classList.remove('cursor');
            cursor.r = Math.max(0, Math.min(puzzle.size - 1, cursor.r + move[0]));
            cursor.c = Math.max(0, Math.min(puzzle.size - 1, cursor.c + move[1]));
          }
          cursor.on = true;
          at(cursor).classList.add('cursor');
          at(cursor).scrollIntoView({ block: 'nearest', inline: 'nearest' });
          voice.textContent = `${game.rows[cursor.r][cursor.c]}, row ${cursor.r + 1}, column ${cursor.c + 1}`;
        } else if ((e.key === 'Enter' || e.key === ' ') && cursor.on) {
          e.preventDefault();
          tap({ r: cursor.r, c: cursor.c });
        }
      });

      function peek(word) {
        const [r, c] = game.placed[word];
        const span = at({ r, c });
        span.classList.remove('peek');
        void span.offsetWidth;
        span.classList.add('peek');
        span.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: Calm.still ? 'auto' : 'smooth' });
        scope.later(() => span.classList.remove('peek'), 2800);
      }

      list.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        const word = b.dataset.word;
        if (word in game.found || game.shown.includes(word)) return;
        disarm();
        if (asked !== word) {
          asked = word;
          peek(word);
          say.textContent = `${word.toLowerCase()} starts at the glowing letter. Tap it again to see all of it.`;
        } else {
          asked = null;
          game.shown.push(word);
          save();
          lines();
          refresh();
          say.textContent = `There is ${word.toLowerCase()}.`;
        }
      });

      hint.addEventListener('click', () => {
        disarm();
        const left = words.filter((w) => !(w in game.found) && !game.shown.includes(w));
        if (!left.length) return;
        const word = Calm.pick(left);
        asked = word;
        peek(word);
        say.textContent = `Look for ${word.toLowerCase()}. It starts at the glowing letter.`;
      });

      /* two taps, so nobody loses their puzzle by accident */
      function sure(button, text, fn) {
        if (armed === button) { disarm(); fn(); return; }
        disarm();
        armed = button;
        button.textContent = text;
        scope.later(() => { if (armed === button) disarm(); }, 3500);
      }

      give.addEventListener('click', () => sure(give, 'Tap again to see answers', () => {
        mark(null);
        game.shown = words.filter((w) => !(w in game.found));
        save();
        lines();
        refresh();
        say.textContent = 'Here are all the answers. That was a good try.';
      }));

      fresh.addEventListener('click', () => {
        const i = PUZZLES.indexOf(puzzle);
        if (done() || !Object.keys(game.found).length) show(i, true);
        else sure(fresh, 'Tap again for a new one', () => show(i, true));
      });

      picks.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.i))));
      scope.on(window, 'resize', size);
      show((Calm.store.get('calm.words.last', 6) - 1) % PUZZLES.length);
    }
  };
})();
