/* Happy galaxy: write a reason to be happy and it shines in the sky.
   Anyone can tap a star to read it. */
(function () {
  'use strict';

  const MINE = 'little-calm-world:stars';
  const MAX_WORDS = 99;
  const MAX_SHOWN = 160;
  const URL_ = () => String(window.CALM_SKY_URL || '').trim();
  const NOT_PUBLIC = /(https?:\/\/|www\.|\S+@\S+\.\S+|\d[\d\s-]{7,}\d)/i;

  /* Prompts so the sky is never empty. They are labelled as ideas, not as visitors. */
  const IDEAS = [
    'Did something make you laugh today? That could be a star.',
    'A message you were glad to get could be a star.',
    'Finishing one small thing is worth a star.',
    'Good weather, a good song, a good nap. All stars.',
    'Someone who was kind to you could light up the sky.'
  ];

  const hash = (text) => {
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    return (h >>> 0) / 4294967295;
  };

  const words = (text) => text.split(/\s+/).filter(Boolean);

  const DUST = ['rgba(255,245,230,.7)', 'rgba(244,169,184,.6)', 'rgba(190,224,255,.6)', 'rgba(184,166,227,.65)'];

  Calm.rooms.galaxy = {
    title: 'Happy galaxy',
    full: true,
    mount(stage, scope) {
      const shared = Boolean(URL_());
      stage.innerHTML = `
        <canvas class="full" aria-label="A galaxy of happy stories. Tap a star to read it." role="img"></canvas>
        <div class="over over-top">
          <h2>Happy galaxy</h2>
          <p class="say" aria-live="polite">Tap a star to read it.</p>
        </div>
        <div class="over over-bottom">
          <div class="row">
            <button class="btn add" type="button">Add my star</button>
            <button class="chip any" type="button">Read a star</button>
          </div>
        </div>
        <div class="card paper story" hidden>
          <p class="who"></p>
          <p class="text"></p>
          <button class="btn close" type="button">Close</button>
        </div>
        <div class="card paper write" hidden>
          <label for="story"><strong>What made you happy?</strong></label>
          <textarea id="story" rows="5" placeholder="Today I…"></textarea>
          <p class="count">0 of ${MAX_WORDS} words</p>
          <p class="small hint"></p>
          <div class="row">
            <button class="btn shine" type="button">Make it shine</button>
            <button class="choice cancel" type="button">Not now</button>
          </div>
        </div>`;

      const canvas = stage.querySelector('canvas');
      const say = stage.querySelector('.say');
      const storyCard = stage.querySelector('.story');
      const writeCard = stage.querySelector('.write');
      const input = stage.querySelector('#story');
      const note = stage.querySelector('.hint');
      const { ctx, size } = Calm.canvas(canvas, scope);

      note.textContent = shared
        ? 'Everyone will be able to read this after Nia checks it. No names or contact details, please.'
        : "The shared sky isn't switched on yet, so for now your star stays on this device.";

      let mine = Calm.store.get(MINE, []);
      if (!Array.isArray(mine)) mine = [];
      let everyone = [];
      let stars = [];
      let comet = null;
      let selected = null;

      /* spiral positions, newest nearest the bright middle */
      function place() {
        const cx = size.w / 2;
        const cy = size.h * 0.52;
        const rx = Math.max(90, size.w / 2 - 28);
        const ry = Math.max(90, size.h / 2 - 150);
        stars.forEach((s, i) => {
          const k = Math.sqrt((i + 0.8) / Math.max(stars.length, 12));
          const a = i * 2.39996 + 0.6;
          s.x = cx + Math.cos(a) * rx * k;
          s.y = cy + Math.sin(a) * ry * k;
        });
      }

      /* registered after the canvas resizes itself, so the sizes are fresh */
      scope.on(window, 'resize', place);

      function rebuild() {
        const seen = new Set(everyone.map((s) => s.text));
        const own = mine.map((s) => ({ text: s.text, day: s.day, kind: 'mine', waiting: shared && !seen.has(s.text) }));
        const ownText = new Set(mine.map((s) => s.text));
        const others = everyone.filter((s) => !ownText.has(s.text)).map((s) => ({ text: String(s.text), day: String(s.day || ''), kind: 'shared' }));
        const real = own.reverse().concat(others.reverse()).slice(0, MAX_SHOWN);
        const ideas = real.length < 8 ? IDEAS.map((text) => ({ text, day: '', kind: 'idea' })) : [];
        stars = real.concat(ideas);
        place();
      }

      function open(star) {
        selected = star;
        writeCard.hidden = true;
        storyCard.hidden = false;
        storyCard.querySelector('.who').textContent =
          star.kind === 'idea' ? 'An idea for a star'
            : star.kind === 'mine' ? (star.waiting ? 'Your star, waiting for Nia to light it for everyone' : 'Your star, ' + star.day)
              : "Someone's reason to be happy" + (star.day ? ', ' + star.day : '');
        storyCard.querySelector('.text').textContent = star.text;
        Calm.sound.chime(523.25 + hash(star.text) * 520, 0.07);
      }

      storyCard.querySelector('.close').addEventListener('click', () => { storyCard.hidden = true; selected = null; });
      stage.querySelector('.any').addEventListener('click', () => {
        const real = stars.filter((s) => s.kind !== 'idea');
        open(Calm.pick(real.length ? real : stars));
      });
      stage.querySelector('.add').addEventListener('click', () => {
        storyCard.hidden = true;
        selected = null;
        writeCard.hidden = false;
        input.focus();
      });
      writeCard.querySelector('.cancel').addEventListener('click', () => { writeCard.hidden = true; });

      const counter = writeCard.querySelector('.count');
      input.addEventListener('input', () => {
        if (words(input.value).length > MAX_WORDS) {
          input.value = input.value.match(new RegExp(`^\\s*(?:\\S+\\s+){${MAX_WORDS - 1}}\\S+`))[0];
        }
        counter.textContent = `${words(input.value).length} of ${MAX_WORDS} words`;
      });

      writeCard.querySelector('.shine').addEventListener('click', async () => {
        const text = input.value.replace(/\s+/g, ' ').trim();
        if (!text) {
          note.textContent = 'Write a few happy words first.';
          return;
        }
        if (Calm.isHeavy(text)) {
          note.textContent = "That sounds heavy, so it won't go into the sky. Please talk to someone.";
          Calm.showHelp(true);
          return;
        }
        if (text.length > 700) {
          note.textContent = 'That is a little long for one star. Please shorten it.';
          return;
        }
        if (NOT_PUBLIC.test(text)) {
          note.textContent = 'Please take out links, emails and phone numbers.';
          return;
        }
        const star = { text, day: new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) };
        mine.push(star);
        const saved = Calm.store.set(MINE, mine);
        input.value = '';
        counter.textContent = `0 of ${MAX_WORDS} words`;
        writeCard.hidden = true;
        rebuild();
        const target = stars[0];
        comet = { t: 0, target };
        target.hidden = true;
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => Calm.sound.tone(f, { delay: i * 0.16, dur: 1.2, gain: 0.07 }));
        say.textContent = saved ? 'Look, your star is going up…' : "Your star is up. This browser can't keep it for next time.";

        if (!shared) return;
        try {
          const res = await fetch(URL_(), { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ text }) });
          const data = await res.json();
          if (!data.ok) throw new Error('refused');
          if (!scope.ended) say.textContent = 'Your star is up. Nia will light it for everyone soon.';
        } catch (err) {
          if (!scope.ended) say.textContent = "Your star is saved here, but it couldn't reach the shared sky.";
        }
      });

      scope.on(canvas, 'click', (e) => {
        const box = canvas.getBoundingClientRect();
        const x = e.clientX - box.left;
        const y = e.clientY - box.top;
        let best = null;
        let gap = 30;
        stars.forEach((s) => {
          const d = Math.hypot(s.x - x, s.y - y);
          if (d < gap) { best = s; gap = d; }
        });
        if (best) open(best);
      });

      const dust = Array.from({ length: 700 }, (_, i) => {
        const k = Math.pow(hash('k' + i), 0.8);
        return { a: (i % 3) * 2.094 + k * 4.2 + (hash('a' + i) - 0.5) * 0.9, k, r: hash('r' + i) * 1.4 + 0.4 };
      });

      function sparkle(x, y, r, colour) {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.quadraticCurveTo(x, y, x, y + r);
        ctx.quadraticCurveTo(x, y, x - r, y);
        ctx.quadraticCurveTo(x, y, x, y - r);
        ctx.fill();
      }

      scope.loop((dt, t) => {
        const { w, h } = size;
        const cx = w / 2;
        const cy = h * 0.52;
        const time = Calm.still ? 0 : t;
        ctx.clearRect(0, 0, w, h);
        const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(w, h) * 0.45);
        glow.addColorStop(0, 'rgba(184,166,227,.38)');
        glow.addColorStop(1, 'rgba(184,166,227,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, w, h);

        const reachX = Math.min(w * 0.55, h * 0.75);
        const reachY = Math.min(h * 0.38, reachX * 0.8);
        dust.forEach((d, i) => {
          const a = d.a + time * 0.012;
          ctx.fillStyle = DUST[i % DUST.length];
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * d.k * reachX, cy + Math.sin(a) * d.k * reachY, d.r, 0, Math.PI * 2);
          ctx.fill();
        });
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, reachY * 0.42);
        core.addColorStop(0, 'rgba(255,227,174,.5)');
        core.addColorStop(1, 'rgba(255,227,174,0)');
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, w, h);

        stars.forEach((s, i) => {
          if (s.hidden) return;
          const beat = 1 + Math.sin(time * 1.6 + i * 1.3) * 0.18;
          const r = (s.kind === 'idea' ? 10 : s.kind === 'mine' ? 15 : 12) * beat;
          const colour = s.kind === 'mine' ? '#FFD58A' : s.kind === 'idea' ? '#D9CCFF' : ['#FFF5E6', '#F4A9B8', '#9FE0CC', '#BEE0FF'][Math.floor(hash(s.text) * 4)];
          ctx.fillStyle = s === selected ? 'rgba(255,213,138,.45)' : 'rgba(255,245,230,.1)';
          ctx.beginPath();
          ctx.arc(s.x, s.y, r * 1.35, 0, Math.PI * 2);
          ctx.fill();
          sparkle(s.x, s.y, r, colour);
        });

        if (comet) {
          comet.t = Math.min(1, comet.t + dt / (Calm.still ? 0.2 : 1.8));
          const k = 1 - Math.pow(1 - comet.t, 3);
          const sx = cx;
          const sy = h + 30;
          const x = sx + (comet.target.x - sx) * k + Math.sin(k * Math.PI) * w * 0.22;
          const y = sy + (comet.target.y - sy) * k;
          for (let i = 8; i > 0; i--) {
            const p = Math.max(0, k - i * 0.018);
            sparkle(
              sx + (comet.target.x - sx) * p + Math.sin(p * Math.PI) * w * 0.22,
              sy + (comet.target.y - sy) * p,
              12 - i, `rgba(255,213,138,${0.6 - i * 0.06})`
            );
          }
          sparkle(x, y, 18, '#FFD58A');
          if (comet.t >= 1) {
            comet.target.hidden = false;
            comet = null;
            if (!shared) say.textContent = 'Your star is shining. Tap it to read it.';
          }
        }
      });

      rebuild();
      if (shared) {
        say.textContent = 'Gathering stars…';
        fetch(URL_())
          .then((res) => res.json())
          .then((data) => {
            if (scope.ended) return;
            everyone = Array.isArray(data.stars) ? data.stars.filter((s) => s && typeof s.text === 'string') : [];
            rebuild();
            say.textContent = 'Tap a star to read it.';
          })
          .catch(() => {
            if (!scope.ended) say.textContent = "Other people's stars couldn't load. Try again soon.";
          });
      }
    }
  };
})();
