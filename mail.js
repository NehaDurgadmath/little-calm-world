/* Night owl mail: the owl brings paper, you write, say who it's to,
   read it one last time, then give it to the bonfire. Nothing is stored. */
(function () {
  'use strict';

  const OWL = `
    <svg class="owl" viewBox="0 0 160 150" aria-hidden="true">
      <path class="wing left" d="M52 62C20 40 6 62 4 86c20-8 36-4 50 6z" fill="#8F6A58"/>
      <path class="wing right" d="M108 62c32-22 46 0 48 24-20-8-36-4-50 6z" fill="#8F6A58"/>
      <path d="M56 30l2-24 16 16M104 30l-2-24-16 16" fill="#B58A72"/>
      <ellipse cx="80" cy="62" rx="36" ry="42" fill="#B58A72"/>
      <ellipse cx="80" cy="78" rx="22" ry="22" fill="#EBD0B2"/>
      <circle cx="66" cy="48" r="13" fill="#FFF5E6"/><circle cx="94" cy="48" r="13" fill="#FFF5E6"/>
      <circle cx="67" cy="49" r="6" fill="#2B2447"/><circle cx="93" cy="49" r="6" fill="#2B2447"/>
      <path d="M73 60h14l-7 10z" fill="#FFD58A"/>
      <path d="M70 102v14M90 102v14" stroke="#FFD58A" stroke-width="5" stroke-linecap="round"/>
      <g class="cargo">
        <rect x="46" y="114" width="68" height="20" rx="10" fill="#FFF5E6"/>
        <path d="M76 113h8v22h-8z" fill="#E5788F"/>
      </g>
    </svg>`;

  const noise = (n) => {
    const v = Math.sin(n * 91.7) * 43758.5453;
    return v - Math.floor(v);
  };

  /* The sealed envelope, drawn once and then burnt. */
  function drawEnvelope(to) {
    const c = document.createElement('canvas');
    c.width = 440;
    c.height = 290;
    const x = c.getContext('2d');
    x.fillStyle = '#FFF0D4';
    x.fillRect(6, 6, 428, 278);
    x.strokeStyle = '#C9A57A';
    x.lineWidth = 4;
    x.strokeRect(8, 8, 424, 274);
    x.beginPath();
    x.moveTo(10, 10);
    x.lineTo(220, 130);
    x.lineTo(430, 10);
    x.stroke();
    x.beginPath();
    x.arc(220, 130, 30, 0, Math.PI * 2);
    x.fillStyle = '#D9556F';
    x.fill();
    x.fillStyle = '#FFF0D4';
    x.beginPath();
    x.arc(214, 126, 12, 0.5, 5);
    x.fill();
    x.fillStyle = '#2B2447';
    x.textAlign = 'center';
    let size = 44;
    const label = 'To: ' + to;
    do {
      x.font = `600 ${size}px Mali, cursive`;
      size -= 2;
    } while (x.measureText(label).width > 390 && size > 18);
    x.fillText(label, 220, 228);
    return c;
  }

  Calm.rooms.mail = {
    title: 'Night owl mail',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head">
          <h2>Night owl mail</h2>
          <p class="say" aria-live="polite"></p>
        </div>
        <div class="body"></div>`;
      const say = stage.querySelector('.say');
      const body = stage.querySelector('.body');
      let letter = '';
      let to = '';
      let warned = false;
      let fire = null;

      function step(html) {
        if (fire) { fire.end(); fire = null; }
        stage.classList.remove('at-fire');
        document.body.classList.remove('full-room');
        body.innerHTML = html;
        window.scrollTo(0, 0);
      }

      /* 1. the owl flies in with paper */
      function arrive() {
        step(`<div class="arrive">${OWL}<div class="branch"></div></div>
          <button class="chip skip" type="button">Skip</button>`);
        say.textContent = 'Someone is bringing you paper…';
        Calm.sound.tone(330, { slide: 262, delay: 1.2, dur: 0.5, gain: 0.1 });
        Calm.sound.tone(330, { slide: 262, delay: 1.9, dur: 0.8, gain: 0.1 });
        let done = false;
        const next = () => {
          if (done || scope.ended) return;
          done = true;
          write();
        };
        body.querySelector('.skip').addEventListener('click', next);
        scope.later(next, Calm.still ? 900 : 3400);
      }

      /* 2. the letter */
      function write() {
        step(`<div class="paper letter unfold">
            <label for="words" class="sr">Your letter</label>
            <textarea id="words" rows="10" placeholder="Dear…" maxlength="3000"></textarea>
            <button class="btn done" type="button">I've finished writing</button>
            <p class="small">Your words are never saved or sent anywhere.</p>
          </div>`);
        say.textContent = 'Write the letter you will never send.';
        const words = body.querySelector('textarea');
        words.value = letter;
        Calm.sound.chime(659.25, 0.05);
        words.addEventListener('input', () => { say.textContent = 'Write the letter you will never send.'; });
        body.querySelector('.done').addEventListener('click', () => {
          const text = words.value.trim();
          if (!text) {
            say.textContent = 'Write a few words first. Even one is fine.';
            words.focus();
            return;
          }
          letter = text;
          if (Calm.isHeavy(text) && !warned) {
            warned = true;
            say.textContent = 'Your letter is safe here. Please read the card first.';
            Calm.showHelp(true);
            return;
          }
          address();
        });
      }

      /* 3. who is it to? */
      function address() {
        step(`<div class="paper unfold">
            <label for="to"><strong>To?</strong></label>
            <input id="to" type="text" maxlength="30" autocomplete="off" placeholder="A name, or a feeling">
            <div class="row">${['Someone', 'My worry', 'Past me', 'Future me'].map((v) => `<button class="choice" type="button">${v}</button>`).join('')}</div>
            <div class="row">
              <button class="btn seal" type="button">Seal it</button>
              <button class="choice back-letter" type="button">Change my letter</button>
            </div>
          </div>`);
        say.textContent = 'Who is it to?';
        const input = body.querySelector('#to');
        input.value = to;
        body.querySelectorAll('.choice:not(.back-letter)').forEach((b) => b.addEventListener('click', () => { input.value = b.textContent; }));
        body.querySelector('.back-letter').addEventListener('click', write);
        Calm.onSend(body.querySelector('.seal'), input, () => {
          to = input.value.trim() || 'No one';
          if (Calm.isHeavy(to) && !warned) {
            warned = true;
            Calm.showHelp(true);
            return;
          }
          sealed();
        });
      }

      /* 4. sealed: read it once more, or go to the fire */
      function sealed() {
        step(`<div class="envelope-in"></div>
          <div class="row">
            <button class="btn read" type="button">Read it one last time</button>
            <button class="chip burn" type="button">Take it to the fire</button>
          </div>`);
        const picture = drawEnvelope(to);
        picture.className = 'envelope';
        picture.setAttribute('role', 'img');
        picture.setAttribute('aria-label', 'Sealed letter to ' + to);
        body.querySelector('.envelope-in').appendChild(picture);
        say.textContent = 'Sealed.';
        Calm.sound.tone(180, { slide: 90, dur: 0.25, gain: 0.2 });
        body.querySelector('.read').addEventListener('click', read);
        body.querySelector('.burn').addEventListener('click', bonfire);
      }

      function read() {
        step(`<div class="paper unfold">
            <p class="to-line"></p>
            <p class="letter-text"></p>
            <button class="btn burn" type="button">Take it to the fire</button>
          </div>`);
        body.querySelector('.to-line').textContent = 'To: ' + to;
        body.querySelector('.letter-text').textContent = letter;
        say.textContent = 'One last time. Take as long as you need.';
        body.querySelector('.burn').addEventListener('click', bonfire);
      }

      /* 5. the bonfire */
      function bonfire() {
        step(`<canvas class="full" role="img" aria-label="A bonfire. Drag your letter into it."></canvas>
          <div class="over over-bottom"><button class="btn throw" type="button">Throw it in</button></div>`);
        stage.classList.add('at-fire');
        document.body.classList.add('full-room');
        say.textContent = 'Drag your letter into the fire, or flick it up.';

        fire = Calm.scope();
        const canvas = body.querySelector('canvas');
        const button = body.querySelector('.throw');
        const { ctx, size } = Calm.canvas(canvas, fire);
        const envelope = drawEnvelope(to);
        const sparks = [];
        const paper = { x: 0, y: 0, angle: -0.06, state: 'held', t: 0, burn: 0 };
        let drag = null;
        let moved = false;
        let flare = 0;
        let stopCrackle = null;

        const spot = () => ({ x: size.w / 2, y: size.h * 0.6 });
        const home = () => ({ x: size.w / 2, y: size.h - 150 });
        const width = () => Math.min(230, size.w * 0.56);
        Object.assign(paper, home());

        const crackle = fire.every(() => {
          if (Math.random() < 0.6) Calm.sound.tone(Calm.rand(900, 2600), { dur: 0.04, gain: Calm.rand(0.008, 0.03), type: 'square', attack: 0.002 });
        }, 170);
        stopCrackle = () => clearInterval(crackle);

        function throwIn() {
          if (paper.state !== 'held' && paper.state !== 'drag') return;
          paper.state = 'flying';
          paper.t = 0;
          paper.from = { x: paper.x, y: paper.y };
          button.hidden = true;
          say.textContent = 'There it goes…';
        }

        fire.on(canvas, 'pointerdown', (e) => {
          if (paper.state !== 'held') return;
          const box = canvas.getBoundingClientRect();
          const x = e.clientX - box.left;
          const y = e.clientY - box.top;
          if (Math.abs(x - paper.x) > width() * 0.7 || Math.abs(y - paper.y) > width() * 0.55) return;
          canvas.setPointerCapture(e.pointerId);
          paper.state = 'drag';
          drag = { dx: x - paper.x, dy: y - paper.y, startY: y };
          moved = false;
        });
        fire.on(canvas, 'pointermove', (e) => {
          if (paper.state !== 'drag') return;
          const box = canvas.getBoundingClientRect();
          paper.x = e.clientX - box.left - drag.dx;
          paper.y = e.clientY - box.top - drag.dy;
          moved = true;
        });
        const drop = () => {
          if (paper.state !== 'drag') return;
          const f = spot();
          const near = Math.hypot(paper.x - f.x, paper.y - f.y) < Math.max(120, width());
          const flicked = moved && home().y - paper.y > 70;
          if (near || flicked) throwIn();
          else paper.state = 'held';
        };
        fire.on(canvas, 'pointerup', drop);
        fire.on(canvas, 'pointercancel', drop);
        button.addEventListener('click', throwIn);

        function flame(x, y, w, h, colour, t, seed) {
          const lean = Math.sin(t * 3.1 + seed) * w * 0.28 + Math.sin(t * 7.3 + seed * 2) * w * 0.1;
          const tall = h * (0.88 + Math.sin(t * 5.2 + seed * 3) * 0.12);
          ctx.beginPath();
          ctx.moveTo(x + lean, y - tall);
          ctx.bezierCurveTo(x + w * 0.1, y - tall * 0.62, x + w, y - tall * 0.34, x + w * 0.52, y);
          ctx.quadraticCurveTo(x, y + h * 0.12, x - w * 0.52, y);
          ctx.bezierCurveTo(x - w, y - tall * 0.34, x - w * 0.2, y - tall * 0.58, x + lean, y - tall);
          ctx.fillStyle = colour;
          ctx.fill();
        }

        function drawPaper() {
          const w = width();
          const h = w * (290 / 440);
          const shrink = 1 - paper.burn * 0.25;
          ctx.save();
          ctx.translate(paper.x, paper.y);
          ctx.rotate(paper.angle);
          ctx.scale(shrink, shrink);
          if (paper.state !== 'burning') {
            ctx.shadowColor = 'rgba(255,200,120,.55)';
            ctx.shadowBlur = 24;
            ctx.drawImage(envelope, -w / 2, -h / 2, w, h);
          } else if (paper.burn < 1) {
            /* the paper burns away from the bottom edge upwards */
            const edge = [];
            const base = h / 2 - paper.burn * h * 1.15;
            for (let i = 0; i <= 18; i++) {
              const px = -w / 2 + (w / 18) * i;
              edge.push([px, base + (noise(i) - 0.5) * h * 0.22]);
            }
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(-w / 2, -h);
            edge.forEach(([px, py]) => ctx.lineTo(px, py));
            ctx.lineTo(w / 2, -h);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(envelope, -w / 2, -h / 2, w, h);
            ctx.fillStyle = `rgba(60,30,20,${paper.burn * 0.55})`;
            ctx.fillRect(-w / 2, -h / 2, w, h);
            ctx.lineJoin = 'round';
            [[26, 'rgba(70,35,20,.8)'], [9, '#FF7A2F'], [3, '#FFE08A']].forEach(([lw, colour]) => {
              ctx.beginPath();
              edge.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
              ctx.lineWidth = lw;
              ctx.strokeStyle = colour;
              ctx.stroke();
            });
            ctx.restore();
            if (Math.random() < 0.8) {
              const [px, py] = Calm.pick(edge);
              sparks.push({ x: paper.x + px * shrink, y: paper.y + py * shrink, vx: Calm.rand(-30, 30), vy: Calm.rand(-110, -50), age: 0, life: Calm.rand(1, 2.2), ash: Math.random() < 0.35 });
            }
          }
          ctx.restore();
        }

        fire.loop((dt, t) => {
          const { w, h } = size;
          const f = spot();
          const time = Calm.still ? 1 : t;
          ctx.clearRect(0, 0, w, h);

          flare = Math.max(0, flare - dt * 0.35);
          const big = Math.min(1.35, Math.max(0.75, h / 720)) * (1 + flare * 0.4);

          const glow = ctx.createRadialGradient(f.x, f.y, 10, f.x, f.y, 280 * big);
          glow.addColorStop(0, 'rgba(255,150,60,.45)');
          glow.addColorStop(1, 'rgba(255,150,60,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, w, h);
          ctx.fillStyle = 'rgba(20,17,51,.55)';
          ctx.beginPath();
          ctx.ellipse(f.x, f.y + 62 * big, 150 * big, 26 * big, 0, 0, Math.PI * 2);
          ctx.fill();

          flame(f.x, f.y + 50 * big, 80 * big, 190 * big, '#E8543A', time, 1);
          flame(f.x - 46 * big, f.y + 54 * big, 40 * big, 110 * big, '#F2703A', time, 4);
          flame(f.x + 48 * big, f.y + 54 * big, 42 * big, 125 * big, '#F2703A', time, 8);
          flame(f.x, f.y + 54 * big, 55 * big, 135 * big, '#FF9F43', time, 2);
          flame(f.x, f.y + 56 * big, 30 * big, 82 * big, '#FFE08A', time, 6);

          ctx.lineCap = 'round';
          [[-95, 74, 70, 40], [95, 74, -70, 40]].forEach(([x1, y1, x2, y2]) => {
            ctx.strokeStyle = '#7A4A3A';
            ctx.lineWidth = 26 * big;
            ctx.beginPath();
            ctx.moveTo(f.x + x1 * big, f.y + y1 * big);
            ctx.lineTo(f.x + x2 * big, f.y + y2 * big);
            ctx.stroke();
            ctx.fillStyle = '#C98A5E';
            ctx.beginPath();
            ctx.arc(f.x + x1 * big, f.y + y1 * big, 11 * big, 0, Math.PI * 2);
            ctx.fill();
          });
          [-105, -64, -22, 22, 64, 105].forEach((dx, i) => {
            ctx.fillStyle = i % 2 ? '#8B86AE' : '#6F6A98';
            ctx.beginPath();
            ctx.ellipse(f.x + dx * big, f.y + (80 - Math.abs(dx) * 0.08) * big, 23 * big, 14 * big, 0, 0, Math.PI * 2);
            ctx.fill();
          });

          if (Math.random() < 0.25 + flare) {
            sparks.push({ x: f.x + Calm.rand(-35, 35), y: f.y - 20, vx: Calm.rand(-22, 22), vy: Calm.rand(-90, -45), age: 0, life: Calm.rand(1, 2.4), ash: false });
          }

          if (paper.state === 'held') {
            const rest = home();
            paper.x += (rest.x - paper.x) * Math.min(1, dt * 8);
            paper.y += (rest.y - paper.y) * Math.min(1, dt * 8);
          } else if (paper.state === 'flying') {
            paper.t = Math.min(1, paper.t + dt / 0.8);
            const k = paper.t * paper.t * (3 - 2 * paper.t);
            paper.x = paper.from.x + (f.x - paper.from.x) * k;
            paper.y = paper.from.y + (f.y - paper.from.y) * k - Math.sin(Math.PI * k) * 120;
            paper.angle = -0.06 + k * 0.4;
            if (paper.t >= 1) {
              paper.state = 'burning';
              flare = 1;
              Calm.sound.tone(90, { slide: 240, dur: 1.2, gain: 0.18, attack: 0.1 });
              say.textContent = 'Burning…';
            }
          } else if (paper.state === 'burning') {
            paper.burn = Math.min(1, paper.burn + dt / 3.6);
            if (paper.burn >= 1) {
              paper.state = 'gone';
              fire.later(finished, 1400);
            }
          }
          if (paper.state !== 'gone') drawPaper();

          for (let i = sparks.length - 1; i >= 0; i--) {
            const s = sparks[i];
            s.age += dt;
            s.x += (s.vx + Math.sin(s.age * 6 + i) * 14) * dt;
            s.y += s.vy * dt;
            if (s.age > s.life) { sparks.splice(i, 1); continue; }
            const left = 1 - s.age / s.life;
            ctx.fillStyle = s.ash ? `rgba(190,180,200,${left * 0.8})` : `rgba(255,${160 + Math.floor(80 * left)},90,${left})`;
            ctx.beginPath();
            ctx.arc(s.x, s.y, s.ash ? 3 : 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        function finished() {
          stopCrackle();
          letter = '';
          to = '';
          say.textContent = warned
            ? "It's ash now. The feeling doesn't have to be carried alone: please tell someone today."
            : "It's ash now. Nothing was saved.";
          const row = Calm.el('<div class="over over-bottom"><button class="btn" type="button">Write another</button></div>');
          row.querySelector('button').addEventListener('click', () => { warned = false; arrive(); });
          body.appendChild(row);
          Calm.sound.chime(523.25, 0.05);
        }
      }

      scope.add(() => { if (fire) fire.end(); });
      arrive();
    }
  };
})();
