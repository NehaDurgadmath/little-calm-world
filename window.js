/* Window seat: videos and pictures to just sit and look at. */
(function () {
  'use strict';

  Calm.rooms.window = {
    title: 'Window seat',
    full: true,
    mount(stage, scope) {
      const views = CALM_MEDIA.views.map((v) => Object.assign({}, v, v.loop && CALM_MEDIA.loops[v.loop]));
      stage.innerHTML = `
        <div class="view">
          <img class="view-back" alt="">
          <div class="view-main"></div>
        </div>
        <div class="over over-top shade">
          <h2>Window seat</h2>
          <p class="say" aria-live="polite"></p>
        </div>
        <div class="over over-bottom">
          <div class="row picks">${views.map((v, i) => `<button class="choice" type="button" data-v="${i}" aria-pressed="false">${v.name}</button>`).join('')}</div>
          <div class="row">
            <button class="chip hear" type="button" hidden>Hear the video</button>
            <button class="btn play" type="button" hidden>Play</button>
          </div>
        </div>`;

      const main = stage.querySelector('.view-main');
      const back = stage.querySelector('.view-back');
      const say = stage.querySelector('.say');
      const hear = stage.querySelector('.hear');
      const play = stage.querySelector('.play');
      const picks = Array.from(stage.querySelectorAll('[data-v]'));
      let video = null;
      let stopSound = null;

      function quiet() {
        if (stopSound) stopSound();
        stopSound = null;
        if (video) video.pause();
        video = null;
      }

      function show(i, tapped) {
        const v = views[i];
        quiet();
        picks.forEach((b, n) => b.setAttribute('aria-pressed', String(n === i)));
        say.textContent = v.line;
        back.src = v.poster || v.image;
        main.innerHTML = '';
        hear.hidden = !v.video;
        hear.textContent = 'Hear the video';
        play.hidden = true;
        if (v.video) {
          video = document.createElement('video');
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.setAttribute('playsinline', '');
          video.poster = v.poster;
          video.src = v.video;
          main.appendChild(video);
          if (Calm.still) play.hidden = false;
          else {
            const started = video.play();
            const mine = video;
            if (started) started.catch(() => { if (mine === video) play.hidden = false; });
          }
        } else {
          const img = document.createElement('img');
          img.src = v.image;
          img.alt = v.name;
          img.className = 'drift';
          main.appendChild(img);
          /* sound can only start after a tap */
          if (tapped) stopSound = Calm.sound[v.sound]();
        }
      }

      picks.forEach((b) => b.addEventListener('click', () => show(Number(b.dataset.v), true)));

      play.addEventListener('click', () => {
        if (!video) return;
        play.hidden = true;
        const started = video.play();
        if (started) started.catch(() => { play.hidden = false; });
      });

      hear.addEventListener('click', () => {
        if (!video) return;
        if (video.muted && Calm.sound.muted) {
          Calm.toast('Tap "Sound off" at the top first');
          return;
        }
        video.muted = !video.muted;
        hear.textContent = video.muted ? 'Hear the video' : 'Mute the video';
        if (video.paused) play.click();
      });

      scope.on(document, 'calm:mute', () => {
        if (video && Calm.sound.muted) {
          video.muted = true;
          hear.textContent = 'Hear the video';
        }
      });
      scope.add(quiet);
      show(0, false);
    }
  };
})();
