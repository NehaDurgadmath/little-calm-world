/* Game room: X and O, matching pairs, four in a row, rock paper scissors. */
(function () {
  'use strict';

  const GAMES = [['xo', 'X and O'], ['pairs', 'Matching pairs'], ['four', 'Four in a row'], ['rps', 'Rock paper scissors']];
  const MODES = [['easy', 'Easy computer'], ['clever', 'Clever computer'], ['friend', 'Play a friend']];
  const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

  const shuffle = (list) => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  /* ---------- the thinking for X and O ---------- */
  const lineOf = (b) => LINES.find(([a, c, d]) => b[a] && b[a] === b[c] && b[a] === b[d]) || null;
  const spare = (b) => b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
  function worth(b, who, turn) {
    const line = lineOf(b);
    if (line) return b[line[0]] === who ? 1 + spare(b).length : -1 - spare(b).length;
    const free = spare(b);
    if (!free.length) return 0;
    const scores = free.map((i) => {
      b[i] = turn;
      const s = worth(b, who, turn === 'x' ? 'o' : 'x');
      b[i] = '';
      return s;
    });
    return turn === who ? Math.max(...scores) : Math.min(...scores);
  }
  const finisher = (b, who) => spare(b).find((i) => {
    b[i] = who;
    const wins = Boolean(lineOf(b));
    b[i] = '';
    return wins;
  });
  function xoMove(board, mode) {
    const b = board.slice();
    const free = spare(b);
    if (mode === 'easy') {
      const win = finisher(b, 'o');
      const block = finisher(b, 'x');
      if (win !== undefined && Math.random() < 0.6) return win;
      if (block !== undefined && Math.random() < 0.4) return block;
      return Calm.pick(free);
    }
    const scored = free.map((i) => {
      b[i] = 'o';
      const s = worth(b, 'o', 'x');
      b[i] = '';
      return [i, s];
    });
    const best = Math.max(...scored.map((x) => x[1]));
    return Calm.pick(scored.filter((x) => x[1] === best))[0];
  }

  /* ---------- the thinking for four in a row (6 rows of 7) ---------- */
  const WINDOWS = (() => {
    const out = [];
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 7; c++) {
        [[0, 1], [1, 0], [1, 1], [1, -1]].forEach(([dr, dc]) => {
          const er = r + dr * 3;
          const ec = c + dc * 3;
          if (er < 6 && ec >= 0 && ec < 7) out.push([0, 1, 2, 3].map((i) => (r + dr * i) * 7 + c + dc * i));
        });
      }
    }
    return out;
  })();
  const fourIn = (b) => WINDOWS.find((w) => b[w[0]] && w.every((i) => b[i] === b[w[0]])) || null;
  const landing = (b, col) => {
    for (let r = 5; r >= 0; r--) if (!b[r * 7 + col]) return r * 7 + col;
    return -1;
  };
  const columns = (b) => [3, 2, 4, 1, 5, 0, 6].filter((c) => !b[c]);
  function guess(b, who) {
    let score = 0;
    WINDOWS.forEach((w) => {
      let mine = 0;
      let theirs = 0;
      w.forEach((i) => { if (b[i] === who) mine++; else if (b[i]) theirs++; });
      if (!theirs) score += mine === 3 ? 50 : mine === 2 ? 6 : 0;
      if (!mine) score -= theirs === 3 ? 60 : theirs === 2 ? 6 : 0;
    });
    for (let r = 0; r < 6; r++) if (b[r * 7 + 3] === who) score += 4;
    return score;
  }
  function search(b, who, depth, alpha, beta) {
    const cols = columns(b);
    if (!cols.length) return 0;
    if (!depth) return guess(b, who);
    const other = who === 'x' ? 'o' : 'x';
    let best = -Infinity;
    for (const col of cols) {
      const i = landing(b, col);
      b[i] = who;
      const s = fourIn(b) ? 100000 + depth : -search(b, other, depth - 1, -beta, -alpha);
      b[i] = '';
      best = Math.max(best, s);
      alpha = Math.max(alpha, s);
      if (alpha >= beta) break;
    }
    return best;
  }
  function fourMove(board, mode) {
    const b = board.slice();
    const cols = columns(b);
    const winsWith = (who) => cols.find((col) => {
      const i = landing(b, col);
      b[i] = who;
      const w = Boolean(fourIn(b));
      b[i] = '';
      return w;
    });
    const win = winsWith('o');
    const block = winsWith('x');
    if (mode === 'easy') {
      if (win !== undefined && Math.random() < 0.7) return win;
      if (block !== undefined && Math.random() < 0.5) return block;
      return Calm.pick(cols);
    }
    if (win !== undefined) return win;
    if (block !== undefined) return block;
    const scored = cols.map((col) => {
      const i = landing(b, col);
      b[i] = 'o';
      const s = -search(b, 'x', 5, -Infinity, Infinity);
      b[i] = '';
      return [col, s];
    });
    const best = Math.max(...scored.map((x) => x[1]));
    return Calm.pick(scored.filter((x) => x[1] === best))[0];
  }

  Calm.gameMoves = { xo: xoMove, four: fourMove, lineOf, fourIn, landing };

  const XO = {
    x: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 10l20 20M30 10L10 30" stroke="#d9556f" stroke-width="7" stroke-linecap="round" fill="none"/></svg>',
    o: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12" fill="none" stroke="#3f9c7a" stroke-width="7"/></svg>'
  };
  const HANDS = {
    rock: ['Rock', '<path d="M8 44l6-22 16-10 18 6 9 17-6 15-26 4z" fill="#9d95b8" stroke="#2b2447" stroke-width="3" stroke-linejoin="round"/><path d="M20 27l11-7M42 25l6 9" stroke="#fff5e6" stroke-width="3" stroke-linecap="round" fill="none"/>'],
    paper: ['Paper', '<path d="M14 6h27l11 11v41H14z" fill="#fff" stroke="#2b2447" stroke-width="3" stroke-linejoin="round"/><path d="M41 6v11h11M22 27h21M22 36h21M22 45h14" stroke="#7c6bb8" stroke-width="3" stroke-linecap="round" fill="none"/>'],
    scissors: ['Scissors', '<path d="M19 8l22 36M45 8L23 44" stroke="#8a96b8" stroke-width="7" stroke-linecap="round"/><circle cx="17" cy="50" r="8" fill="none" stroke="#d9556f" stroke-width="5"/><circle cx="47" cy="50" r="8" fill="none" stroke="#d9556f" stroke-width="5"/><circle cx="32" cy="29" r="3" fill="#2b2447"/>']
  };
  const hand = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${HANDS[k][1]}</svg>`;

  Calm.rooms.games = {
    title: 'Game room',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head"><h2>Game room</h2><p class="say" aria-live="polite"></p></div>
        <div class="row gm-picks">${GAMES.map(([id, name]) => `<button class="choice" type="button" data-g="${id}" aria-pressed="false">${name}</button>`).join('')}</div>
        <div class="gm-area"></div>`;
      const say = stage.querySelector('.say');
      const area = stage.querySelector('.gm-area');
      const picks = Array.from(stage.querySelectorAll('.gm-picks button'));
      let round = 0;
      let mode = Calm.store.get('calm.games.mode', 'easy');

      /* a timer that is forgotten if you move to another game */
      const wait = (fn, ms) => {
        const mine = round;
        scope.later(() => { if (mine === round) fn(); }, ms);
      };

      const modeRow = () => `<div class="row gm-modes">${MODES.map(([id, name]) => `<button class="chip" type="button" data-m="${id}" aria-pressed="${id === mode}">${name}</button>`).join('')}</div>`;
      const wireModes = (restart) => {
        area.querySelectorAll('[data-m]').forEach((b) => b.addEventListener('click', () => {
          mode = b.dataset.m;
          Calm.store.set('calm.games.mode', mode);
          restart();
        }));
      };
      const again = '<div class="row"><button class="btn gm-again" type="button">Play again</button></div>';
      const win = () => { [523, 659, 784].forEach((f, i) => wait(() => Calm.sound.chime(f, 0.1), i * 130)); };

      /* ----- two-player-board games share the turn taking ----- */
      function turns(opts) {
        const score = { x: 0, o: 0, draw: 0 };
        let board;
        let turn;
        let over;

        function tally() {
          const names = mode === 'friend' ? [opts.names.x, opts.names.o] : ['You', 'Computer'];
          area.querySelector('.gm-score').textContent = `${names[0]} ${score.x}, ${names[1]} ${score.o}, draws ${score.draw}`;
        }

        function status() {
          say.textContent = mode === 'friend' ? `${opts.names[turn]}'s turn.` : turn === 'x' ? `Your turn. You are ${opts.names.x}.` : 'Computer is thinking…';
        }

        function finish(line) {
          over = true;
          if (line) {
            const who = board[line[0]];
            score[who]++;
            opts.glow(line);
            say.textContent = mode === 'friend' ? `${opts.names[who]} wins! 🎉` : who === 'x' ? 'You win! 🎉' : 'The computer wins this one. Again?';
            if (mode === 'friend' || who === 'x') win();
          } else {
            score.draw++;
            say.textContent = "It's a draw. Well played, both.";
          }
          tally();
        }

        function play(move) {
          const i = opts.place(board, move);
          if (i < 0) return;
          board[i] = turn;
          opts.show(i, turn);
          Calm.sound.pop();
          const line = opts.line(board);
          if (line || board.every(Boolean)) { finish(line); return; }
          turn = turn === 'x' ? 'o' : 'x';
          status();
          if (mode !== 'friend' && turn === 'o') wait(() => play(opts.think(board, mode)), 550);
        }

        function start() {
          round++;
          board = Array(opts.cells).fill('');
          turn = 'x';
          over = false;
          opts.clear();
          tally();
          status();
        }

        area.innerHTML = `${modeRow()}${opts.html}<p class="gm-score"></p>${again}`;
        wireModes(() => turns(opts));
        round++;
        area.querySelector('.gm-again').addEventListener('click', start);
        opts.wire((move) => {
          if (over || (mode !== 'friend' && turn === 'o')) return;
          play(move);
        });
        start();
      }

      function xo() {
        const names = ['top left', 'top', 'top right', 'left', 'middle', 'right', 'bottom left', 'bottom', 'bottom right'];
        const squares = () => Array.from(area.querySelectorAll('.xo button'));
        turns({
          cells: 9,
          names: { x: 'X', o: 'O' },
          html: `<div class="xo">${names.map((n) => `<button type="button" aria-label="${n}, empty"></button>`).join('')}</div>`,
          wire: (go) => squares().forEach((b, i) => b.addEventListener('click', () => go(i))),
          clear: () => squares().forEach((b, i) => { b.innerHTML = ''; b.className = ''; b.setAttribute('aria-label', names[i] + ', empty'); }),
          place: (board, i) => (board[i] ? -1 : i),
          show: (i, who) => { const b = squares()[i]; b.innerHTML = XO[who]; b.setAttribute('aria-label', `${names[i]}, ${who.toUpperCase()}`); },
          glow: (line) => line.forEach((i) => squares()[i].classList.add('won')),
          line: lineOf,
          think: xoMove
        });
      }

      function four() {
        const slots = () => Array.from(area.querySelectorAll('.four i'));
        turns({
          cells: 42,
          names: { x: 'Pink', o: 'Yellow' },
          html: `<div class="four">${[0, 1, 2, 3, 4, 5, 6].map((c) => `<button type="button" data-c="${c}" aria-label="Drop in column ${c + 1}">${'<i></i>'.repeat(6)}</button>`).join('')}</div>`,
          wire: (go) => area.querySelectorAll('.four button').forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.c)))),
          clear: () => slots().forEach((s) => { s.className = ''; }),
          place: (board, col) => landing(board, col),
          /* the buttons are columns, so slot (row, col) is number col * 6 + row */
          show: (i, who) => {
            const row = Math.floor(i / 7);
            const slot = slots()[(i % 7) * 6 + row];
            slot.style.setProperty('--fall', row + 1);
            slot.className = who;
            const col = area.querySelectorAll('.four button')[i % 7];
            col.setAttribute('aria-label', `Drop in column ${(i % 7) + 1}, ${6 - row} filled`);
          },
          glow: (line) => line.forEach((i) => slots()[(i % 7) * 6 + Math.floor(i / 7)].classList.add('won')),
          line: fourIn,
          think: fourMove
        });
      }

      function pairs() {
        const pool = new Map();
        window.CALM_HUNT.forEach((pic) => pic.items.forEach(([name], k) => {
          if (!pool.has(name)) pool.set(name, { name, sheet: pic.icons, k, n: pic.items.length });
        }));
        let big = Calm.store.get('calm.games.big', false);

        function start() {
          round++;
          const howMany = big ? 10 : 6;
          const cards = shuffle(shuffle(Array.from(pool.values())).slice(0, howMany).flatMap((p) => [p, p]));
          const best = Calm.store.get('calm.games.best' + howMany, 0);
          let open = [];
          let tries = 0;
          let matched = 0;
          area.innerHTML = `
            <div class="row gm-modes">
              <button class="chip" type="button" data-big="0" aria-pressed="${!big}">6 pairs</button>
              <button class="chip" type="button" data-big="1" aria-pressed="${big}">10 pairs</button>
            </div>
            <div class="pairs">${cards.map((c, i) => `<button type="button" data-i="${i}" aria-label="Hidden card ${i + 1}"><span style="background-image:url('${c.sheet}');background-size:${c.n * 100}% 100%;background-position:${(c.k / (c.n - 1)) * 100}% 0"></span></button>`).join('')}</div>
            <p class="gm-score"></p>${again}`;
          const score = area.querySelector('.gm-score');
          const line = () => { score.textContent = `Turns ${tries}${best ? `, your best ${best}` : ''}`; };
          const buttons = Array.from(area.querySelectorAll('.pairs button'));
          buttons.forEach((b, i) => b.addEventListener('click', () => {
            if (open.length === 2 || b.classList.contains('up')) return;
            b.classList.add('up');
            b.setAttribute('aria-label', cards[i].name);
            Calm.sound.tone(480, { dur: 0.12, gain: 0.07 });
            open.push(i);
            if (open.length < 2) return;
            tries++;
            line();
            const [a, c] = open;
            if (cards[a] === cards[c]) {
              open = [];
              matched++;
              buttons[a].classList.add('kept');
              buttons[c].classList.add('kept');
              Calm.sound.chime(620 + matched * 30, 0.1);
              say.textContent = `A pair of ${cards[a].name.toLowerCase()}s!`;
              if (matched === howMany) {
                say.textContent = `All pairs found in ${tries} turns! 🎉`;
                if (!best || tries < best) Calm.store.set('calm.games.best' + howMany, tries);
                win();
              }
            } else {
              wait(() => {
                [a, c].forEach((n) => {
                  buttons[n].classList.remove('up');
                  buttons[n].setAttribute('aria-label', `Hidden card ${n + 1}`);
                });
                open = [];
              }, 950);
            }
          }));
          area.querySelectorAll('[data-big]').forEach((b) => b.addEventListener('click', () => {
            big = b.dataset.big === '1';
            Calm.store.set('calm.games.big', big);
            start();
          }));
          area.querySelector('.gm-again').addEventListener('click', start);
          say.textContent = 'Turn over two cards and find the matching ones.';
          line();
        }
        start();
      }

      function rps() {
        round++;
        const score = { you: 0, me: 0, tie: 0 };
        const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
        let busy = false;
        area.innerHTML = `
          <div class="rps-table">
            <figure><div class="rps-you">${hand('rock')}</div><figcaption>You</figcaption></figure>
            <figure><div class="rps-me">${hand('rock')}</div><figcaption>Computer</figcaption></figure>
          </div>
          <div class="rps-picks">${Object.keys(HANDS).map((k) => `<button type="button" data-k="${k}">${hand(k)}<span>${HANDS[k][0]}</span></button>`).join('')}</div>
          <p class="gm-score">You 0, Computer 0, ties 0</p>`;
        const you = area.querySelector('.rps-you');
        const me = area.querySelector('.rps-me');
        area.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => {
          if (busy) return;
          busy = true;
          const mine = b.dataset.k;
          const theirs = Calm.pick(Object.keys(HANDS));
          you.innerHTML = me.innerHTML = hand('rock');
          you.classList.add('shake');
          me.classList.add('shake');
          say.textContent = 'Rock, paper, scissors…';
          wait(() => {
            you.classList.remove('shake');
            me.classList.remove('shake');
            you.innerHTML = hand(mine);
            me.innerHTML = hand(theirs);
            if (mine === theirs) {
              score.tie++;
              say.textContent = `Both ${mine}. A tie.`;
            } else if (beats[mine] === theirs) {
              score.you++;
              say.textContent = `${HANDS[mine][0]} beats ${theirs}. You win! 🎉`;
              win();
            } else {
              score.me++;
              say.textContent = `${HANDS[theirs][0]} beats ${mine}. Computer wins.`;
            }
            area.querySelector('.gm-score').textContent = `You ${score.you}, Computer ${score.me}, ties ${score.tie}`;
            busy = false;
          }, Calm.still ? 100 : 800);
        }));
        say.textContent = 'Pick one.';
      }

      const open = { xo, pairs, four, rps };
      function choose(id) {
        round++;
        picks.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.g === id)));
        Calm.store.set('calm.games.last', id);
        open[id]();
      }
      picks.forEach((b) => b.addEventListener('click', () => choose(b.dataset.g)));
      const last = Calm.store.get('calm.games.last', 'xo');
      choose(open[last] ? last : 'xo');
    }
  };
})();
