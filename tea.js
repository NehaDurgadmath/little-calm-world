/* Moonlight tea house: tell Pip how you feel, sit with your cup, find a note. */
(function () {
  'use strict';

  const TEAS = {
    Tired: { name: 'moonflower milk', colour: '#F6E5BE', notes: ['Resting is not falling behind.', "You've carried a lot. Put one bag down tonight.", "Tired means you've been trying. That counts."] },
    Worried: { name: 'chamomile cloud', colour: '#E9C46A', notes: ["You don't have to solve all of it tonight.", 'A worry is a guess about later. Right now you are here, with tea.', 'Pick one small thing you can do. The rest can wait.'] },
    Sad: { name: 'honey ginger hug', colour: '#E09A55', notes: ["It's okay to be sad without a good reason.", "You don't need to cheer up to be welcome here.", "Maybe send someone a tiny 'hi'. You don't have to explain."] },
    Overthinking: { name: 'quiet mint', colour: '#9CD3A8', notes: ['Not every thought needs a reply.', "You've replayed it enough. The scene can end now.", 'Name five things you can see. Start with the frog.'] },
    'Just visiting': { name: 'peach sunshine', colour: '#F4A9A0', notes: ['Lovely. Enjoy it without waiting for the catch.', 'Ordinary good days are real treasure.', 'If you have spare kindness today, someone would love it.'] }
  };

  Calm.rooms.tea = {
    title: 'Moonlight tea house',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head"><h2>Moonlight tea house</h2></div>
        <svg class="tea-scene" viewBox="0 0 360 250" role="img" aria-label="Pip the frog behind the tea counter, with rain at the window">
          <rect x="22" y="8" width="316" height="188" rx="60" fill="#3B4A86"/>
          <path class="drops" d="M60 36l-6 18M104 22l-6 18M150 44l-6 18M232 26l-6 18M278 48l-6 18M306 90l-6 18M52 104l-6 18M262 112l-6 18M92 78l-6 18" stroke="#BEE7F5" stroke-width="3" stroke-linecap="round" opacity=".7"/>
          <circle cx="282" cy="46" r="18" fill="#FFF5E6"/>
          <g class="frog">
            <ellipse cx="116" cy="158" rx="54" ry="52" fill="#8CC97C"/>
            <circle cx="90" cy="102" r="22" fill="#8CC97C"/><circle cx="142" cy="102" r="22" fill="#8CC97C"/>
            <circle cx="90" cy="101" r="13" fill="#FFF5E6"/><circle cx="142" cy="101" r="13" fill="#FFF5E6"/>
            <circle cx="92" cy="102" r="6" fill="#2B2447"/><circle cx="140" cy="102" r="6" fill="#2B2447"/>
            <path d="M92 132q24 18 48 0" stroke="#2B2447" stroke-width="4" fill="none" stroke-linecap="round"/>
            <circle cx="76" cy="132" r="8" fill="#F4A9B8"/><circle cx="156" cy="132" r="8" fill="#F4A9B8"/>
            <path d="M84 160h64l8 48H76z" fill="#B8A6E3"/>
          </g>
          <g class="pot">
            <path d="M196 120c-20-4-20-20-30-28l10-7c10 10 12 18 24 18z" fill="#F4A9B8"/>
            <path d="M194 136c-8-46 66-46 58 0z" fill="#F4A9B8"/><circle cx="223" cy="98" r="7" fill="#FFD58A"/>
            <path d="M250 108c22-4 22 26 0 22" stroke="#F4A9B8" stroke-width="8" fill="none"/>
          </g>
          <path class="pour" d="M168 90q-6 40-2 100" stroke="${'#E9C46A'}" stroke-width="5" fill="none" stroke-linecap="round"/>
          <rect x="0" y="198" width="360" height="52" rx="14" fill="#9C5F8A"/>
          <ellipse cx="174" cy="216" rx="48" ry="9" fill="#FFF5E6"/>
          <path d="M142 174h64c0 28-12 40-32 40s-32-12-32-40z" fill="#FFF5E6"/>
          <path d="M205 180c22-4 18 24-6 20" stroke="#FFF5E6" stroke-width="6" fill="none"/>
          <ellipse class="liquid" cx="174" cy="175" rx="29" ry="6" fill="#E9C46A"/>
          <path class="steam" d="M162 164c-10-12 10-18 0-32M186 164c-10-12 10-18 0-32" stroke="#FFF5E6" stroke-width="4" fill="none" stroke-linecap="round"/>
        </svg>
        <div class="paper talk" aria-live="polite"></div>`;

      const scene = stage.querySelector('.tea-scene');
      const talk = stage.querySelector('.talk');
      let stopRain = null;
      let timer = null;
      scope.add(() => { if (stopRain) stopRain(); clearInterval(timer); });

      function ask() {
        clearInterval(timer);
        scene.setAttribute('class', 'tea-scene');
        talk.innerHTML = `<p><strong>Pip:</strong> Come in, it's raining. How are you feeling?</p>
          <div class="row">${Object.keys(TEAS).map((k) => `<button class="choice" type="button">${k}</button>`).join('')}</div>`;
        talk.querySelectorAll('.choice').forEach((b) => b.addEventListener('click', () => brew(b.textContent)));
      }

      function brew(feeling) {
        const tea = TEAS[feeling];
        if (!stopRain) stopRain = Calm.sound.rain();
        scene.querySelector('.liquid').setAttribute('fill', tea.colour);
        scene.querySelector('.pour').setAttribute('stroke', tea.colour);
        scene.setAttribute('class', 'tea-scene pouring');
        talk.innerHTML = `<p><strong>Pip:</strong> One ${tea.name}, coming up.</p>`;
        [659, 587, 659, 784].forEach((f, i) => Calm.sound.tone(f, { delay: i * 0.35, dur: 0.5, gain: 0.04 }));
        scope.later(() => sit(tea), 3200);
      }

      function sit(tea) {
        scene.setAttribute('class', 'tea-scene steaming');
        talk.innerHTML = `<p><strong>Pip:</strong> Sit with it for a bit. Watch the steam and listen to the rain.</p>
          <p class="guide">Breathe in…</p>
          <div class="bar"><span></span></div>
          <button class="btn" type="button">Read my note</button>`;
        const guide = talk.querySelector('.guide');
        const bar = talk.querySelector('.bar span');
        let seconds = 0;
        talk.querySelector('.btn').addEventListener('click', () => note(tea));
        timer = setInterval(() => {
          seconds++;
          bar.style.width = Math.min(100, (seconds / 45) * 100) + '%';
          guide.textContent = seconds % 10 < 4 ? 'Breathe in…' : 'and slowly out…';
          if (seconds >= 45) note(tea);
        }, 1000);
      }

      function note(tea) {
        clearInterval(timer);
        talk.innerHTML = `<p>There's a note under your saucer:</p>
          <p class="note">${Calm.pick(tea.notes)}</p>
          <button class="btn" type="button">Have another cup</button>`;
        Calm.sound.chime(784, 0.07);
        talk.querySelector('.btn').addEventListener('click', ask);
      }

      ask();
    }
  };
})();
