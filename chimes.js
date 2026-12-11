/* Wind chime garden: swipe the chimes, tap the pond. No goals, no score. */
(function () {
  'use strict';

  const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  const COLOURS = ['#FFD58A', '#B8A6E3', '#F4A9B8', '#8FD0C0'];

  Calm.rooms.chimes = {
    title: 'Wind chime garden',
    full: true,
    mount(stage, scope) {
      stage.innerHTML = `
        <canvas class="full" tabindex="0" aria-label="Wind chimes and a pond. Press keys 1 to 8 to ring the chimes."></canvas>
        <div class="over over-top">
          <h2>Wind chime garden</h2>
          <p class="say">Swipe across the chimes. Tap the pond.</p>
        </div>`;
      const canvas = stage.querySelector('canvas');
      const { ctx, size } = Calm.canvas(canvas, scope);
      const tubes = NOTES.map((note) => ({ note, angle: 0, speed: 0, last: 0 }));
      const ripples = [];
      const petals = Array.from({ length: 16 }, () => ({ x: Math.random(), y: Math.random(), turn: Math.random() * 6, fall: Calm.rand(0.025, 0.06) }));
      let lastPoint = null;

      const spot = (i) => {
        const span = Math.min(size.w * 0.86, 560);
        const x = size.w / 2 - span / 2 + (span / (NOTES.length - 1)) * i;
        return { x, top: size.h * 0.2, string: 22 + (i % 2) * 14, length: size.h * (0.27 - i * 0.015) };
      };

      function ring(i, push, volume = 0.1) {
        const tube = tubes[i];
        const now = performance.now();
        if (now - tube.last < 220) return;
        tube.last = now;
        tube.speed += push;
        Calm.sound.chime(tube.note, volume);
      }
      function ripple(x, y) {
        ripples.push({ x, y, age: 0 });
        Calm.sound.tone(Calm.rand(220, 330), { slide: 520, dur: 0.35, gain: 0.08 });
      }
      const where = (e) => {
        const r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
      };
      function sweep(a, b) {
        tubes.forEach((_, i) => {
          const s = spot(i);
          const crossed = (a.x - s.x) * (b.x - s.x) <= 0;
          if (crossed && b.y > s.top && b.y < s.top + s.string + s.length + 20) {
            ring(i, b.x >= a.x ? 1.1 : -1.1);
          }
        });
      }

      scope.on(canvas, 'pointerdown', (e) => {
        const p = where(e);
        lastPoint = p;
        if (p.y > size.h * 0.66) ripple(p.x, p.y);
        else sweep({ x: p.x - 14, y: p.y }, { x: p.x + 14, y: p.y });
      });
      scope.on(canvas, 'pointermove', (e) => {
        const p = where(e);
        if (lastPoint) sweep(lastPoint, p);
        lastPoint = p;
      });
      scope.on(canvas, 'pointerleave', () => { lastPoint = null; });
      scope.on(canvas, 'keydown', (e) => {
        const i = Number(e.key) - 1;
        if (i >= 0 && i < NOTES.length) ring(i, 1);
      });
      scope.every(() => ring(Math.floor(Math.random() * NOTES.length), Calm.rand(-0.5, 0.5), 0.035), 5200);

      scope.loop((dt) => {
        const { w, h } = size;
        ctx.clearRect(0, 0, w, h);

        const pondY = h * 0.82;
        ctx.fillStyle = '#4C6FB0';
        ctx.beginPath();
        ctx.ellipse(w / 2, pondY, Math.max(w * 0.55, 260), h * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#5FA98C';
        [[-0.3, 0.02, 30], [0.26, -0.03, 24], [0.12, 0.06, 36]].forEach(([dx, dy, r]) => {
          const px = w / 2 + dx * Math.min(w, 700);
          const py = pondY + dy * h;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.ellipse(px, py, r, r * 0.45, 0, 0.5, Math.PI * 2 + 0.1);
          ctx.fill();
        });

        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.age += dt;
          if (r.age > 2.4) { ripples.splice(i, 1); continue; }
          for (let k = 0; k < 3; k++) {
            const radius = (r.age - k * 0.25) * 60;
            if (radius <= 0) continue;
            ctx.strokeStyle = `rgba(221,244,255,${Math.max(0, 0.7 - r.age * 0.3)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(r.x, r.y, radius, radius * 0.38, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        const first = spot(0);
        const last = spot(NOTES.length - 1);
        ctx.strokeStyle = '#B58A72';
        ctx.lineWidth = 12;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(first.x - 28, first.top + 8);
        ctx.quadraticCurveTo(w / 2, first.top - 18, last.x + 28, last.top - 4);
        ctx.stroke();

        tubes.forEach((tube, i) => {
          tube.speed += -tube.angle * 18 * dt;
          tube.speed *= Math.pow(0.4, dt);
          tube.angle += tube.speed * dt;
          const s = spot(i);
          ctx.save();
          ctx.translate(s.x, s.top);
          ctx.rotate(tube.angle * 0.8);
          ctx.strokeStyle = '#FFF5E6';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(0, s.string);
          ctx.stroke();
          ctx.strokeStyle = COLOURS[i % COLOURS.length];
          ctx.lineWidth = Math.min(22, w / 22);
          ctx.beginPath();
          ctx.moveTo(0, s.string + 10);
          ctx.lineTo(0, s.string + s.length);
          ctx.stroke();
          ctx.restore();
        });

        petals.forEach((p) => {
          if (!Calm.still) {
            p.y += p.fall * dt;
            p.turn += dt;
            if (p.y > 0.86) { p.y = -0.03; p.x = Math.random(); }
          }
          ctx.save();
          ctx.translate(p.x * w + Math.sin(p.turn) * 20, p.y * h);
          ctx.rotate(p.turn);
          ctx.fillStyle = 'rgba(244,169,184,.85)';
          ctx.beginPath();
          ctx.ellipse(0, 0, 7, 4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      });
    }
  };
})();
