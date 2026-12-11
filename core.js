/* Shared bits: helpers, sound, the "need real help?" card and moving between places. */
(function () {
  'use strict';

  const Calm = (window.Calm = { rooms: {} });
  const HOME_URL = 'https://nehadurgadmath.github.io/little-calm-world/';
  const $ = (id) => document.getElementById(id);

  Calm.el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  };
  Calm.pick = (list) => list[Math.floor(Math.random() * list.length)];
  Calm.rand = (a, b) => a + Math.random() * (b - a);
  Calm.still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  Calm.homeUrl = () =>
    location.hostname.endsWith('github.io') ? location.origin + location.pathname : HOME_URL;

  Calm.store = {
    get(key, fallback) {
      try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (e) { return false; }
    }
  };

  /* Everything a place starts (timers, animations, sounds) stops when you leave it. */
  Calm.scope = () => {
    const undo = [];
    let ended = false;
    return {
      get ended() { return ended; },
      add(fn) { undo.push(fn); return fn; },
      on(target, type, fn, opts) {
        target.addEventListener(type, fn, opts);
        undo.push(() => target.removeEventListener(type, fn, opts));
      },
      later(fn, ms) {
        const id = setTimeout(fn, ms);
        undo.push(() => clearTimeout(id));
        return id;
      },
      every(fn, ms) {
        const id = setInterval(fn, ms);
        undo.push(() => clearInterval(id));
        return id;
      },
      loop(fn) {
        let id;
        let last = performance.now();
        const step = (now) => {
          const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
          last = now;
          fn(dt, now / 1000);
          if (!ended) id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step);
        undo.push(() => cancelAnimationFrame(id));
      },
      end() {
        ended = true;
        undo.splice(0).forEach((fn) => { try { fn(); } catch (e) { /* already gone */ } });
      }
    };
  };

  /* A canvas that fills its box and stays sharp on phones. */
  Calm.canvas = (canvas, scope, onResize) => {
    const ctx = canvas.getContext('2d');
    const size = { w: 0, h: 0 };
    const fit = () => {
      const box = canvas.getBoundingClientRect();
      const d = Math.min(window.devicePixelRatio || 1, 2);
      size.w = box.width;
      size.h = box.height;
      canvas.width = Math.round(box.width * d);
      canvas.height = Math.round(box.height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      if (onResize) onResize(size);
    };
    fit();
    scope.on(window, 'resize', fit);
    return { ctx, size };
  };

  /* ---------- sound, all made in the browser (no audio files) ---------- */
  Calm.sound = (() => {
    let ac = null;
    let master = null;
    let muted = false;

    function ctx() {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ac = new AC();
        master = ac.createGain();
        master.gain.value = muted ? 0 : 1;
        master.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
      return ac;
    }

    function tone(freq, o = {}) {
      const c = ctx();
      if (!c) return;
      const t = c.currentTime + (o.delay || 0);
      const dur = o.dur || 1;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = o.type || 'sine';
      osc.frequency.setValueAtTime(freq, t);
      if (o.slide) osc.frequency.exponentialRampToValueAtTime(o.slide, t + dur);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(o.gain || 0.12, t + (o.attack || 0.02));
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      osc.connect(gain);
      gain.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    function chime(freq, volume = 0.1) {
      tone(freq, { dur: 2.8, gain: volume, attack: 0.006 });
      tone(freq * 2.76, { dur: 0.9, gain: volume * 0.2, attack: 0.006 });
    }

    function pop() { tone(620, { slide: 140, dur: 0.14, gain: 0.2, attack: 0.004 }); }

    function rain() {
      const c = ctx();
      if (!c) return () => {};
      const buffer = c.createBuffer(1, c.sampleRate * 3, c.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        last = (last + 0.06 * white) / 1.06;
        data[i] = last * 2.4 + white * 0.12;
      }
      const src = c.createBufferSource();
      const filter = c.createBiquadFilter();
      const gain = c.createGain();
      src.buffer = buffer;
      src.loop = true;
      filter.type = 'lowpass';
      filter.frequency.value = 2400;
      gain.gain.setValueAtTime(0.0001, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.22, c.currentTime + 1.2);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      return () => {
        gain.gain.setTargetAtTime(0.0001, c.currentTime, 0.2);
        src.stop(c.currentTime + 1);
      };
    }

    function music() {
      const chords = [[261.6, 329.6, 392], [220, 261.6, 329.6], [174.6, 261.6, 349.2], [196, 293.7, 392]];
      const bells = [523.3, 587.3, 659.3, 784, 880];
      let i = 0;
      const play = () => {
        chords[i % chords.length].forEach((f) => tone(f, { dur: 6, attack: 2, gain: 0.035, type: 'triangle' }));
        tone(Calm.pick(bells), { delay: 1.5, dur: 2.5, gain: 0.035 });
        tone(Calm.pick(bells), { delay: 3.4, dur: 2.5, gain: 0.025 });
        i++;
      };
      if (!ctx()) return () => {};
      play();
      const id = setInterval(play, 5200);
      return () => clearInterval(id);
    }

    function highTone() {
      const c = ctx();
      if (!c) return () => {};
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.value = 528;
      gain.gain.setValueAtTime(0.0001, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.018, c.currentTime + 2);
      osc.connect(gain);
      gain.connect(master);
      osc.start();
      return () => {
        gain.gain.setTargetAtTime(0.0001, c.currentTime, 0.2);
        osc.stop(c.currentTime + 1);
      };
    }

    function speak(text) {
      if (muted || !window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      const line = new SpeechSynthesisUtterance(text);
      line.rate = 0.85;
      line.pitch = 1.05;
      window.speechSynthesis.speak(line);
    }

    function setMuted(value) {
      muted = value;
      if (master) master.gain.value = muted ? 0 : 1;
      if (muted && window.speechSynthesis) window.speechSynthesis.cancel();
    }

    return { tone, chime, pop, rain, music, highTone, speak, setMuted, get muted() { return muted; } };
  })();

  /* ---------- noticing heavy words, so we point to real people ---------- */
  const HEAVY = /(suicid|kill\s+(my\s?self|me\b)|killing\s+my\s?self|tired\s+of\s+(living|life\b|being\s+alive)|(no\s?one|nobody)\s+would\s+(care|miss\s+me|notice)|(want\s+to|wanna)\s+disappear|\bkms\b|\bunalive|end(ing)?\s+(my\s+life|it\s+all)|tak(e|ing)\s+my\s+(own\s+)?life|(want(ed)?|going)\s+to\s+die|wanna\s+die|wish\s+i\s+(was|were)\s+dead|better\s+off\s+(dead|without\s+me)|self[\s-]?harm|(hurt|cut|harm)(ing)?\s+my\s?self|no\s+(reason|point)\s+(to|in)\s+(live|living)|(don'?t|do\s+not)\s+want\s+to\s+(live|be\s+alive|be\s+here|wake\s+up|exist)|can'?t\s+go\s+on|overdos)/i;
  Calm.isHeavy = (text) => HEAVY.test(String(text).replace(/[‘’]/g, "'"));

  Calm.showHelp = (heavy) => {
    const box = $('help');
    $('help-lead').textContent = heavy
      ? "It sounds like things are really heavy right now. I'm glad you put it into words. Please tell a real person today."
      : "If things feel too heavy, please talk to someone. It's okay to ask.";
    if (box.open) return;
    if (box.showModal) box.showModal();
    else box.setAttribute('open', '');
  };

  let toastTimer;
  Calm.toast = (text) => {
    const t = $('toast');
    t.textContent = text;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  };

  /* ---------- buttons that "send" ----------
     Never use <form> submit here: sandboxed previews silently block it. */
  Calm.onSend = (button, input, fn) => {
    button.addEventListener('click', fn);
    if (!input) return;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault();
        fn();
      }
    });
  };

  /* Share or download a canvas as a picture. */
  Calm.savePicture = (canvas, name) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      const file = new File([blob], name, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({ files: [file] });
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
        }
      }
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(link.href), 4000);
      Calm.toast(window.self === window.top ? 'Picture saved' : 'This preview may block saving. It works on the live site.');
    }, 'image/png');
  };

  /* ---------- the films behind the screens ---------- */
  const films = {};
  let film = null;

  /* silent films may start by themselves; some phones still wait for a first tap */
  function roll() {
    if (!film || Calm.still || document.hidden || !film.paused) return;
    const started = film.play();
    if (started) started.catch(() => {});
  }

  function showFilm(room) {
    const key = CALM_MEDIA.behind[room];
    const loop = CALM_MEDIA.loops[key];
    Object.keys(films).forEach((k) => {
      if (k === key) return;
      films[k].pause();
      films[k].classList.remove('on');
    });
    document.body.classList.toggle('filmed', Boolean(loop));
    film = null;
    if (!loop) return;
    if (!films[key]) {
      const v = document.createElement('video');
      v.muted = true;
      v.defaultMuted = true;
      v.loop = true;
      v.playsInline = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.disablePictureInPicture = true;
      v.tabIndex = -1;
      v.poster = loop.poster;
      v.src = loop.video;
      $('film').appendChild(v);
      films[key] = v;
    }
    film = films[key];
    film.classList.add('on');
    roll();
  }

  /* ---------- moving between the village and its places ---------- */
  let scope = null;
  let current = null;
  let lastPlace = null;

  function show(id) {
    const room = Object.prototype.hasOwnProperty.call(Calm.rooms, id) ? Calm.rooms[id] : null;
    const village = $('village');
    const stage = $('room');

    current = id;
    if (scope) scope.end();
    scope = null;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    stage.innerHTML = '';
    stage.className = room ? 'room-' + id : '';
    document.body.dataset.room = room ? id : 'village';
    showFilm(room ? id : 'village');
    document.body.classList.toggle('full-room', Boolean(room && room.full));
    village.hidden = Boolean(room);
    stage.hidden = !room;
    $('back').hidden = !room;
    document.title = room ? room.title + " | Nia's Little Calm World" : "Nia's Little Calm World";
    window.scrollTo(0, 0);

    if (room) {
      lastPlace = id;
      scope = Calm.scope();
      room.mount(stage, scope);
      const heading = stage.querySelector('h2');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    } else if (Calm.drawPath) {
      Calm.drawPath();
      const door = lastPlace && document.querySelector('[data-place="' + lastPlace + '"]');
      if (door) door.focus({ preventScroll: true });
    }
  }

  Calm.go = (id) => {
    try { location.hash = id; } catch (e) { /* some previews lock the address */ }
    show(id);
  };

  Calm.start = () => {
    const sky = $('sky');
    for (let i = 0; i < 70; i++) {
      const star = document.createElement('i');
      const s = Calm.rand(1.5, 3.5);
      star.style.cssText = `left:${Calm.rand(0, 100)}%;top:${Calm.rand(0, 100)}%;width:${s}px;height:${s}px;animation-delay:${Calm.rand(0, 5)}s`;
      if (i % 3 === 0) star.className = 'twinkle';
      sky.appendChild(star);
    }

    document.addEventListener('pointerdown', roll, true);
    document.addEventListener('keydown', roll, true);
    document.addEventListener('visibilitychange', roll);
    $('back').addEventListener('click', () => Calm.go('village'));
    $('help-close').addEventListener('click', () => {
      const box = $('help');
      if (box.close) box.close();
      else box.removeAttribute('open');
    });
    $('help-open').addEventListener('click', () => Calm.showHelp(false));
    $('mute').addEventListener('click', (e) => {
      Calm.sound.setMuted(!Calm.sound.muted);
      document.dispatchEvent(new CustomEvent('calm:mute'));
      e.currentTarget.textContent = Calm.sound.muted ? 'Sound off' : 'Sound on';
      e.currentTarget.setAttribute('aria-pressed', String(Calm.sound.muted));
    });
    $('share').addEventListener('click', async () => {
      const url = Calm.homeUrl();
      if (navigator.share) {
        try {
          await navigator.share({ title: "Nia's Little Calm World", text: 'A tiny village for when your head feels loud 🌙', url });
          return;
        } catch (err) {
          if (err.name === 'AbortError') return;
        }
      }
      try {
        await navigator.clipboard.writeText(url);
        Calm.toast('Link copied');
      } catch (err) {
        Calm.toast(url);
      }
    });

    window.addEventListener('hashchange', () => {
      const id = location.hash.slice(1);
      if (id !== current) show(id);
    });
    show(location.hash.slice(1));
  };
})();
