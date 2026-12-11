/* The village map: one little building for each calm thing. */
(function () {
  'use strict';

  const mound = '<ellipse cx="100" cy="143" rx="92" ry="14" fill="#4D458F"/>';
  const art = (body) => `<svg viewBox="0 0 200 160" aria-hidden="true">${mound}${body}</svg>`;

  const places = [
    {
      id: 'forest', name: 'Breathe a forest', hint: 'Each breath grows something',
      art: art(`
        <path d="M52 142v-26M104 142v-24M152 142v-22" stroke="#8A5F78" stroke-width="8" stroke-linecap="round"/>
        <path d="M52 40C22 74 20 118 52 122c32-4 30-48 0-82z" fill="#5FA98C"/>
        <path d="M152 56c-25 27-26 66 0 69 26-3 25-42 0-69z" fill="#4E9480"/>
        <path d="M104 14C68 62 64 122 104 127c40-5 36-65 0-113z" fill="#7CC8A8"/>
        <path d="M132 143v-12" stroke="#FFF5E6" stroke-width="9" stroke-linecap="round"/>
        <path d="M115 133a17 15 0 0 1 34 0z" fill="#F4A9B8"/>
        <circle cx="126" cy="127" r="2.5" fill="#FFF5E6"/><circle cx="138" cy="124" r="2" fill="#FFF5E6"/>
        <g fill="#FFD58A"><circle class="fly" cx="28" cy="50" r="3.5"/><circle class="fly" cx="172" cy="38" r="3"/><circle class="fly" cx="140" cy="76" r="2.5"/></g>`)
    },
    {
      id: 'tea', name: 'Moonlight tea house', hint: 'Pip the frog brews you a cup',
      art: art(`
        <path d="M52 112C24 108 26 86 12 76l14-8c12 12 12 24 32 24z" fill="#8FD0C0"/>
        <path d="M148 92c40-8 40 42 0 36" fill="none" stroke="#8FD0C0" stroke-width="11" stroke-linecap="round"/>
        <path d="M50 142c-18-18-14-70 50-70s68 52 50 70z" fill="#8FD0C0"/>
        <path d="M64 76c8-26 64-26 72 0z" fill="#F4A9B8"/><circle cx="100" cy="54" r="8" fill="#FFD58A"/>
        <path d="M86 142v-22a14 14 0 0 1 28 0v22z" fill="#5B4B8A"/>
        <circle cx="68" cy="108" r="12" fill="#FFD58A"/><circle cx="132" cy="108" r="12" fill="#FFD58A"/>
        <path class="steam" d="M100 42c-12-10 12-16 0-30" stroke="#FFF5E6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`)
    },
    {
      id: 'mail', name: 'Night owl mail', hint: 'The letter you will never send',
      art: art(`
        <rect x="66" y="86" width="68" height="58" rx="14" fill="#E5788F"/>
        <rect x="80" y="106" width="40" height="7" rx="3.5" fill="#2B2447"/>
        <path d="M86 108l6 22 28-7-5-15z" fill="#FFF5E6"/>
        <path d="M76 32l4-22 14 14M124 32l-4-22-14 14" fill="#B58A72"/>
        <ellipse cx="100" cy="56" rx="31" ry="33" fill="#B58A72"/>
        <ellipse cx="100" cy="68" rx="19" ry="18" fill="#EBD0B2"/>
        <circle cx="88" cy="44" r="12" fill="#FFF5E6"/><circle cx="112" cy="44" r="12" fill="#FFF5E6"/>
        <circle cx="89" cy="45" r="5" fill="#2B2447"/><circle cx="111" cy="45" r="5" fill="#2B2447"/>
        <path d="M94 54h12l-6 9z" fill="#FFD58A"/>`)
    },
    {
      id: 'town', name: 'Tuck in the town', hint: '99 houses to put to bed',
      art: art(`
        <path d="M178 40a20 20 0 1 1-24-28 17 17 0 0 0 24 28z" fill="#FFF5E6"/>
        <rect x="28" y="84" width="66" height="60" rx="8" fill="#F4A9B8"/><path d="M18 90l43-46 43 46z" fill="#9C5F8A"/>
        <rect x="50" y="100" width="22" height="24" rx="11" fill="#FFD58A"/>
        <rect x="104" y="68" width="60" height="76" rx="8" fill="#B8A6E3"/><path d="M95 74l39-42 39 42z" fill="#6C5BA7"/>
        <rect x="116" y="84" width="14" height="16" rx="3" fill="#FFD58A"/><rect x="138" y="84" width="14" height="16" rx="3" fill="#FFD58A"/>
        <path d="M124 144v-22a10 10 0 0 1 20 0v22z" fill="#4D458F"/>`)
    },
    {
      id: 'chimes', name: 'Wind chime garden', hint: 'Swipe for soft music',
      art: art(`
        <ellipse cx="100" cy="139" rx="70" ry="11" fill="#6E9BD1"/>
        <ellipse cx="100" cy="139" rx="34" ry="5" fill="none" stroke="#BEE7F5" stroke-width="2"/>
        <path d="M18 34c46-24 108 14 166-14" stroke="#B58A72" stroke-width="9" fill="none" stroke-linecap="round"/>
        <path d="M60 30v22M82 31v14M104 33v24M126 33v16M148 29v20" stroke="#FFF5E6" stroke-width="2"/>
        <rect x="54" y="52" width="12" height="46" rx="6" fill="#FFD58A"/><rect x="76" y="45" width="12" height="66" rx="6" fill="#B8A6E3"/>
        <rect x="98" y="57" width="12" height="40" rx="6" fill="#F4A9B8"/><rect x="120" y="49" width="12" height="58" rx="6" fill="#8FD0C0"/>
        <rect x="142" y="49" width="12" height="38" rx="6" fill="#FFD58A"/>
        <path d="M28 28c-4-16 10-20 18-14-2 12-10 18-18 14zM168 24c2-16 18-14 22-6-6 10-14 12-22 6z" fill="#7CC8A8"/>`)
    },
    {
      id: 'quiet', name: 'Quiet room', hint: 'Rain, music and a little angel',
      art: art(`
        <g fill="#B8A6E3"><circle cx="70" cy="34" r="17"/><circle cx="96" cy="24" r="22"/><circle cx="122" cy="34" r="18"/><rect x="62" y="32" width="68" height="20" rx="10"/></g>
        <path d="M70 60l-5 13M92 60l-5 13M114 60l-5 13M136 56l-5 13" stroke="#BEE7F5" stroke-width="4" stroke-linecap="round"/>
        <rect x="56" y="102" width="88" height="42" rx="10" fill="#7A68B8"/>
        <path d="M44 108c20-44 92-44 112 0z" fill="#4E9480"/>
        <rect x="84" y="112" width="32" height="26" rx="13" fill="#FFD58A"/>
        <path d="M100 112v26M84 126h32" stroke="#7A68B8" stroke-width="3"/>`)
    },
    {
      id: 'bubbles', name: 'Pop your worry', hint: 'Put it in a bubble, then pop it',
      art: art(`
        <g fill="#BEE7F5" fill-opacity=".25" stroke="#DDF4FF" stroke-width="3"><circle cx="76" cy="66" r="42"/><circle cx="136" cy="42" r="23"/><circle cx="38" cy="122" r="15"/></g>
        <path d="M50 56a30 30 0 0 1 20-18M124 36a14 14 0 0 1 9-8" stroke="#FFF5E6" stroke-width="5" fill="none" stroke-linecap="round"/>
        <circle cx="146" cy="100" r="18" fill="none" stroke="#F4A9B8" stroke-width="8"/>
        <path d="M146 119v24" stroke="#F4A9B8" stroke-width="8" stroke-linecap="round"/>`)
    },
    {
      id: 'galaxy', name: 'Happy galaxy', hint: 'Light a star with a good thing',
      art: art(`
        <g transform="rotate(-16 100 74)"><ellipse cx="100" cy="74" rx="82" ry="40" fill="#6C5BA7" opacity=".6"/><ellipse cx="100" cy="74" rx="50" ry="23" fill="#B8A6E3" opacity=".65"/></g>
        <path d="M100 46q0 28 28 28-28 0-28 28 0-28-28-28 28 0 28-28z" fill="#FFD58A"/>
        <g fill="#FFF5E6"><path d="M44 40q0 11 11 11-11 0-11 11 0-11-11-11 11 0 11-11z"/><path d="M156 28q0 13 13 13-13 0-13 13 0-13-13-13 13 0 13-13z"/><path d="M158 96q0 9 9 9-9 0-9 9 0-9-9-9 9 0 9-9z"/></g>
        <path d="M46 98q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10z" fill="#F4A9B8"/>
        <circle cx="96" cy="14" r="3" fill="#BEE7F5"/><circle cx="126" cy="122" r="3" fill="#BEE7F5"/><circle cx="72" cy="134" r="2.5" fill="#FFF5E6"/>`)
    },
    {
      id: 'art', name: 'Little art room', hint: 'Paint by numbers, softly',
      art: art(`
        <path d="M62 144L94 16M138 144L106 16" stroke="#B58A72" stroke-width="8" stroke-linecap="round"/>
        <rect x="50" y="34" width="100" height="76" rx="8" fill="#FFF5E6"/>
        <rect x="57" y="41" width="86" height="62" rx="3" fill="#9FC3F0"/>
        <circle cx="122" cy="58" r="10" fill="#FFD58A"/>
        <path d="M57 90q24-34 46 0t40-8v21H57z" fill="#7CC8A8"/>
        <rect x="44" y="108" width="112" height="9" rx="4.5" fill="#B58A72"/>
        <ellipse cx="160" cy="130" rx="26" ry="15" fill="#EBD0B2"/>
        <circle cx="147" cy="127" r="4.5" fill="#E5788F"/><circle cx="159" cy="122" r="4.5" fill="#6C5BA7"/><circle cx="171" cy="128" r="4.5" fill="#4E9480"/><circle cx="160" cy="136" r="4" fill="#2B2447"/>`)
    },
    {
      id: 'puzzle', name: 'Puzzle nook', hint: 'Word searches, with answers',
      art: art(`
        <rect x="42" y="44" width="116" height="100" rx="12" fill="#FFF5E6"/>
        <path d="M52 92l60-34" stroke="#F4A9B8" stroke-width="19" stroke-linecap="round" opacity=".85"/>
        <g font-family="Mali, cursive" font-weight="600" font-size="21" fill="#2B2447" text-anchor="middle">
          <text x="66" y="76">K</text><text x="90" y="76">S</text><text x="114" y="76">Y</text><text x="138" y="76">A</text>
          <text x="66" y="104">M</text><text x="90" y="104">O</text><text x="114" y="104">E</text><text x="138" y="104">L</text>
          <text x="66" y="132">J</text><text x="90" y="132">O</text><text x="114" y="132">Y</text><text x="138" y="132">T</text>
        </g>
        <path d="M54 124h72" stroke="#7CC8A8" stroke-width="19" stroke-linecap="round" opacity=".5"/>
        <path d="M150 52l22-30 12 9-22 30-15 6z" fill="#FFD58A" stroke="#2B2447" stroke-width="3" stroke-linejoin="round"/>`)
    },
    {
      id: 'seek', name: 'Hidden things', hint: 'Search with a magnifier',
      art: art(`
        <path d="M26 142c-20-6-18-40 8-40-4-30 36-44 50-22 20-22 60-8 52 22 26 0 28 36 6 40z" fill="#5FA98C"/>
        <circle cx="66" cy="112" r="9" fill="#FFF5E6"/><circle cx="88" cy="112" r="9" fill="#FFF5E6"/>
        <circle cx="69" cy="113" r="4" fill="#2B2447"/><circle cx="91" cy="113" r="4" fill="#2B2447"/>
        <path d="M148 80l28 40" stroke="#8A5F46" stroke-width="13" stroke-linecap="round"/>
        <circle cx="126" cy="52" r="36" fill="#BEE7F5" fill-opacity=".55" stroke="#E0B15C" stroke-width="9"/>
        <path d="M126 34l5 13 14 1-11 9 4 14-12-8-12 8 4-14-11-9 14-1z" fill="#FFD58A"/>`)
    },
    {
      id: 'games', name: 'Game room', hint: 'X and O and friends',
      art: art(`
        <path d="M54 144V40c0-14 10-24 24-24h44c14 0 24 10 24 24v104z" fill="#9C5F8A"/>
        <rect x="66" y="34" width="68" height="58" rx="8" fill="#FFF5E6"/>
        <path d="M89 36v54M111 36v54M68 53h64M68 73h64" stroke="#B8A6E3" stroke-width="3"/>
        <path d="M72 39l11 10M83 39l-11 10M94 58l11 10M105 58l-11 10M116 77l11 10M127 77l-11 10" stroke="#D9556F" stroke-width="4" stroke-linecap="round"/>
        <g fill="none" stroke="#3F9C7A" stroke-width="4"><circle cx="122" cy="44" r="5.5"/><circle cx="78" cy="82" r="5.5"/></g>
        <path d="M54 100h92l8 16H46z" fill="#F4A9B8"/>
        <path d="M78 108V96" stroke="#2B2447" stroke-width="5" stroke-linecap="round"/><circle cx="78" cy="94" r="7" fill="#FFD58A"/>
        <circle cx="112" cy="108" r="6" fill="#7CC8A8"/><circle cx="128" cy="108" r="6" fill="#FFD58A"/>`)
    },
    {
      id: 'window', name: 'Window seat', hint: 'Sea, lotus and rain to watch',
      art: art(`
        <path d="M46 126V66a54 54 0 0 1 108 0v60z" fill="#9FC3F0"/>
        <circle cx="124" cy="54" r="13" fill="#FFD58A"/>
        <path d="M46 92q18-12 36 0t36 0 36 0v34H46z" fill="#4C8FB5"/>
        <path d="M46 106q18-10 36 0t36 0 36 0v20H46z" fill="#3F7F9F"/>
        <path d="M46 126V66a54 54 0 0 1 108 0v60M100 12v114M46 76h108" fill="none" stroke="#B58A72" stroke-width="7"/>
        <rect x="34" y="122" width="132" height="14" rx="7" fill="#B58A72"/>
        <path d="M46 66q-4 34-24 54h28q8-24-4-54zM154 66q4 34 24 54h-28q-8-24 4-54z" fill="#F4A9B8"/>`)
    },
    {
      id: 'mirror', name: 'Kind mirror', hint: 'A hug and a card for you',
      art: art(`
        <path d="M70 144l10-24M130 144l-10-24" stroke="#B58A72" stroke-width="8" stroke-linecap="round"/>
        <ellipse cx="100" cy="70" rx="50" ry="62" fill="#FFD58A"/>
        <ellipse cx="100" cy="70" rx="40" ry="52" fill="#B8A6E3"/>
        <path d="M100 98c-34-22-26-52-8-46 5 2 7 6 8 9 1-3 3-7 8-9 18-6 26 24-8 46z" fill="#F4A9B8"/>
        <path d="M74 42q6-14 18-18" stroke="#FFF5E6" stroke-width="5" fill="none" stroke-linecap="round"/>
        <g fill="#FFF5E6"><path d="M36 38q0 12 12 12-12 0-12 12 0-12-12-12 12 0 12-12z"/><path d="M164 86q0 10 10 10-10 0-10 10 0-10-10-10 10 0 10-10z"/></g>`)
    },
    {
      id: 'wall', name: 'Feel-good wall', hint: 'Little posters that lift you',
      art: art(`
        <path d="M12 28q88 26 176 0" stroke="#B58A72" stroke-width="4" fill="none"/>
        <g transform="rotate(-8 48 80)"><rect x="22" y="40" width="52" height="68" rx="5" fill="#FFF5E6"/><rect x="28" y="46" width="40" height="44" rx="3" fill="#9FC3F0"/><circle cx="48" cy="68" r="10" fill="#FFD58A"/></g>
        <g transform="rotate(3 100 92)"><rect x="73" y="50" width="54" height="72" rx="5" fill="#FFF5E6"/><rect x="79" y="56" width="42" height="48" rx="3" fill="#F4A9B8"/><path d="M100 96c-24-16-18-36-6-32 4 1 5 4 6 6 1-2 2-5 6-6 12-4 18 16-6 32z" fill="#FFF5E6"/></g>
        <g transform="rotate(9 154 80)"><rect x="128" y="40" width="52" height="68" rx="5" fill="#FFF5E6"/><rect x="134" y="46" width="40" height="44" rx="3" fill="#8FD0C0"/><g fill="#F4A9B8"><circle cx="154" cy="60" r="7"/><circle cx="144" cy="68" r="7"/><circle cx="164" cy="68" r="7"/><circle cx="148" cy="78" r="7"/><circle cx="160" cy="78" r="7"/></g><circle cx="154" cy="70" r="6" fill="#FFD58A"/></g>
        <g fill="#E5788F"><rect x="44" y="30" width="7" height="16" rx="3"/><rect x="97" y="38" width="7" height="16" rx="3"/><rect x="151" y="30" width="7" height="16" rx="3"/></g>`)
    }
  ];

  const friend = document.getElementById('friend');
  friend.addEventListener('load', () => { friend.hidden = false; if (Calm.drawPath) Calm.drawPath(); });
  friend.src = CALM_MEDIA.hello;

  const list = document.getElementById('places');
  places.forEach((p) => {
    const li = Calm.el(`<li><a class="place" data-place="${p.id}" href="#${p.id}">${p.art}<strong>${p.name}</strong><span>${p.hint}</span></a></li>`);
    li.firstElementChild.addEventListener('click', (e) => {
      e.preventDefault();
      Calm.go(p.id);
    });
    list.appendChild(li);
  });

  if (String(window.CALM_SKY_URL || '').trim()) {
    document.getElementById('promise').textContent = 'No sign-up. No ads. Letters and worries are never sent anywhere. Galaxy stars are shared.';
  }

  /* A dotted lantern path that winds from door to door. */
  Calm.drawPath = () => {
    const map = document.getElementById('map');
    const svg = document.getElementById('path');
    const box = map.getBoundingClientRect();
    if (!box.width) return;
    const points = Array.from(list.querySelectorAll('svg')).map((el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height * 0.9 };
    });
    const columns = Math.round(box.width / list.firstElementChild.getBoundingClientRect().width);
    const ordered = [];
    for (let i = 0; i < points.length; i += columns) {
      const row = points.slice(i, i + columns);
      ordered.push(...((i / columns) % 2 ? row.reverse() : row));
    }
    let d = `M${ordered[0].x} ${ordered[0].y}`;
    for (let i = 1; i < ordered.length; i++) {
      const a = ordered[i - 1];
      const b = ordered[i];
      const midY = (a.y + b.y) / 2 + 26;
      d += ` C${a.x} ${midY} ${b.x} ${midY} ${b.x} ${b.y}`;
    }
    svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    svg.querySelector('path').setAttribute('d', d);
  };

  window.addEventListener('resize', Calm.drawPath);
  window.addEventListener('load', Calm.drawPath);
  if (document.fonts) document.fonts.ready.then(Calm.drawPath);

  Calm.start();
})();
