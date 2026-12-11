/* Feel-good wall: little posters, pinned up. Tap one to look closer. */
(function () {
  'use strict';

  Calm.rooms.wall = {
    title: 'Feel-good wall',
    mount(stage, scope) {
      const pin = (list, from) => list.map((p, i) => `
        <button class="polaroid" type="button" data-p="${from + i}"><img src="${p.src}" alt="${p.alt}"></button>`).join('');
      const all = CALM_MEDIA.wall.concat(CALM_MEDIA.sassy);

      stage.innerHTML = `
        <div class="panel-head">
          <h2>Feel-good wall</h2>
          <p class="say">Tap a picture to look closer.</p>
        </div>
        <div class="wall">${pin(CALM_MEDIA.wall, 0)}</div>
        <div class="row"><button class="chip drawer" type="button" aria-expanded="false">Open the sassy drawer (has a swear word)</button></div>
        <div class="wall sassy" hidden></div>
        <div class="look" role="dialog" aria-modal="true" aria-label="Picture" hidden>
          <img alt="">
          <div class="row">
            <button class="chip prev" type="button">Previous</button>
            <button class="btn shut" type="button">Close</button>
            <button class="chip next" type="button">Next</button>
          </div>
        </div>`;

      const drawer = stage.querySelector('.drawer');
      const sassy = stage.querySelector('.sassy');
      const look = stage.querySelector('.look');
      const big = look.querySelector('img');
      let at = 0;
      let opener = null;

      /* the sassy ones only join in after the drawer is opened */
      const count = () => (sassy.hidden ? CALM_MEDIA.wall.length : all.length);

      function show(i) {
        at = (i + count()) % count();
        big.src = all[at].src;
        big.alt = all[at].alt;
        look.hidden = false;
      }
      function shut() {
        look.hidden = true;
        if (opener) opener.focus({ preventScroll: true });
      }

      stage.addEventListener('click', (e) => {
        const p = e.target.closest('.polaroid');
        if (!p) return;
        opener = p;
        show(Number(p.dataset.p));
        look.querySelector('.shut').focus({ preventScroll: true });
        Calm.sound.chime(587.33, 0.05);
      });
      drawer.addEventListener('click', () => {
        const opening = sassy.hidden;
        if (opening && !sassy.childElementCount) sassy.innerHTML = pin(CALM_MEDIA.sassy, CALM_MEDIA.wall.length);
        sassy.hidden = !opening;
        drawer.setAttribute('aria-expanded', String(opening));
        drawer.textContent = opening ? 'Close the sassy drawer' : 'Open the sassy drawer (has a swear word)';
        if (opening) sassy.scrollIntoView({ behavior: Calm.still ? 'auto' : 'smooth', block: 'nearest' });
      });

      look.querySelector('.prev').addEventListener('click', () => show(at - 1));
      look.querySelector('.next').addEventListener('click', () => show(at + 1));
      look.querySelector('.shut').addEventListener('click', shut);
      look.addEventListener('click', (e) => { if (e.target === look) shut(); });

      let startX = null;
      look.addEventListener('pointerdown', (e) => { startX = e.clientX; });
      look.addEventListener('pointerup', (e) => {
        if (startX === null) return;
        const moved = e.clientX - startX;
        startX = null;
        if (Math.abs(moved) > 60) show(at + (moved < 0 ? 1 : -1));
      });

      scope.on(window, 'keydown', (e) => {
        if (look.hidden) return;
        if (e.key === 'Escape') shut();
        if (e.key === 'ArrowLeft') show(at - 1);
        if (e.key === 'ArrowRight') show(at + 1);
      });
    }
  };
})();
