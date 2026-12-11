/* Quiet room: rain, soft music, kind words and a little angel who listens. */
(function () {
  'use strict';

  const KIND = [
    'You are allowed to go slowly.',
    'You do not have to earn your rest.',
    'You have got through every hard day so far.',
    'It is okay to not know yet.',
    'You are more than what you finished today.',
    'Be as gentle with yourself as you would be with a friend.',
    'Small steps still move you.',
    'You are welcome here, exactly as you are.',
    'This feeling can be big and still pass.',
    'Someone is glad you exist, even if they forget to say it.'
  ];

  const REPLIES = [
    { when: /hate (my ?self|me\b)|worthless|useless|not good enough|i('?m| am) a failure/i, say: ["That's a harsh way to talk to someone I like. Would you say it to a friend? If the feeling stays, please tell someone you trust.", "A hard time doesn't make you less worth caring about. If this feeling sticks around, please talk to someone you trust."] },
    { when: /alone|lonely|no ?one|nobody|left out|ignored/i, say: ["Feeling alone is so heavy. I'm glad you said it. Is there one person you could send a tiny 'hi' to?", "You wanting company is not too much. It's a very human thing."] },
    { when: /tired|exhaust|sleep|drain|burn(t|ed)? ?out/i, say: ['That sounds really tiring. Nothing here needs you to be useful. Just sit.', 'You can be unfinished and still lie down.'] },
    { when: /anxi|worr|scared|afraid|nervous|panic|stress|overthink/i, say: ["That's a lot of 'what ifs' for one head. Feel your feet on the floor, and breathe out slowly.", "You don't have to sort the whole thing now. What is the very next small step?"] },
    { when: /angry|\bmad\b|annoy|frustrat|hate|furious/i, say: ['It makes sense to want it out. Tell me the unfair part, I will not interrupt.', 'Anger often means something mattered to you. Unclench your jaw a little.'] },
    { when: /work|job|boss|study|exam|\buni\b|school|interview|career|money/i, say: ['That sounds like pressure. You are a person first, and a to-do list second.', 'Hard days at the desk do not decide how good you are.'] },
    { when: /\bsad\b|cry|hurt|heartbr|upset|feel(ing)? (down|low)|miss/i, say: ["I'm sorry it hurts. You can cry here. The rain won't mind.", 'That sounds really tender. Be soft with yourself tonight.'] },
    { when: /^(?!.*(\bnot\b|\bnever\b|\bno\b|n'?t\b)).*(happy|good day|excited|great|proud|\bi won\b)/i, say: ['Oh, lovely! Stay with that feeling for one more breath.', 'I am doing a tiny wing flap for you.'] }
  ];
  const OTHER = ['I hear you. Tell me a bit more, if you want to.', 'Thank you for putting it into words. That is not always easy.', "That's a lot to hold. You can set it down here for a minute."];

  Calm.rooms.quiet = {
    title: 'Quiet room',
    mount(stage, scope) {
      stage.innerHTML = `
        <div class="panel-head"><h2>Quiet room</h2></div>
        <div class="window-view">
          <canvas aria-label="Rain on the window" role="img"></canvas>
          <svg class="sill" viewBox="0 0 300 70" aria-hidden="true">
            <rect y="48" width="300" height="22" fill="#9C5F8A"/>
            <ellipse cx="84" cy="36" rx="38" ry="17" fill="#2B2447"/>
            <circle cx="52" cy="32" r="17" fill="#2B2447"/><path d="M38 24l2-16 12 9M56 16l13-7 1 17" fill="#2B2447"/>
            <path d="M43 33q4 3 8 0M57 33q4 3 8 0" stroke="#FFD58A" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path d="M120 40c20 4 20 14-8 12" stroke="#2B2447" stroke-width="8" fill="none" stroke-linecap="round"/>
            <path d="M236 48h28l4-22h-36z" fill="#FFD58A"/><path d="M250 26c-12-4-12-20 0-22 12 2 12 18 0 22z" fill="#FFF5E6" opacity=".9"/>
          </svg>
        </div>
        <div class="row sounds">
          <button class="choice" type="button" data-sound="rain" aria-pressed="false">Rain</button>
          <button class="choice" type="button" data-sound="music" aria-pressed="false">Soft music</button>
          <button class="choice" type="button" data-sound="highTone" aria-pressed="false">High tone</button>
        </div>
        <div class="row"><button class="btn kind" type="button">Say something kind</button></div>
        <p class="kind-line" aria-live="polite"></p>
        <div class="paper angel">
          <div class="angel-head">
            <svg viewBox="0 0 80 70" aria-hidden="true">
              <ellipse cx="40" cy="10" rx="16" ry="5" fill="none" stroke="#E9B44C" stroke-width="3"/>
              <path d="M22 40C2 26 0 56 22 54zM58 40c20-14 22 16 0 14z" fill="#B8A6E3"/>
              <circle cx="40" cy="40" r="22" fill="#FFE3D6"/>
              <path d="M30 39q4 4 8 0M42 39q4 4 8 0M36 50q4 3 8 0" stroke="#2B2447" stroke-width="2.5" fill="none" stroke-linecap="round"/>
              <circle cx="27" cy="47" r="4" fill="#F4A9B8"/><circle cx="53" cy="47" r="4" fill="#F4A9B8"/>
            </svg>
            <p>Tell the little angel what's on your mind.</p>
          </div>
          <div class="chat" aria-live="polite"></div>
          <div class="say-row">
            <label class="sr" for="vent">Your message</label>
            <input id="vent" type="text" maxlength="500" autocomplete="off" placeholder="Today I…">
            <button class="btn send" type="button">Send</button>
          </div>
          <p class="small">Her replies are pre-written, not a real person. Nothing you type is saved.</p>
        </div>`;

      const canvas = stage.querySelector('canvas');
      const { ctx, size } = Calm.canvas(canvas, scope);
      const drops = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: Calm.rand(0.35, 0.8) }));
      scope.loop((dt) => {
        const { w, h } = size;
        ctx.fillStyle = '#34427C';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#FFF5E6';
        ctx.beginPath();
        ctx.arc(w * 0.78, h * 0.24, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(190,231,245,.6)';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        drops.forEach((d) => {
          if (!Calm.still) d.y = (d.y + d.v * dt) % 1;
          ctx.beginPath();
          ctx.moveTo(d.x * w, d.y * h);
          ctx.lineTo(d.x * w - 3, d.y * h + 12);
          ctx.stroke();
        });
      });

      const playing = {};
      scope.add(() => Object.values(playing).forEach((stop) => stop()));
      stage.querySelectorAll('[data-sound]').forEach((button) => {
        button.addEventListener('click', () => {
          const name = button.dataset.sound;
          if (playing[name]) {
            playing[name]();
            delete playing[name];
          } else {
            playing[name] = Calm.sound[name]();
            if (Calm.sound.muted) Calm.toast('Sound is off. Turn it on at the top.');
          }
          button.setAttribute('aria-pressed', String(Boolean(playing[name])));
        });
      });

      let lastKind = -1;
      const kindLine = stage.querySelector('.kind-line');
      stage.querySelector('.kind').addEventListener('click', () => {
        lastKind = (lastKind + 1 + Math.floor(Math.random() * (KIND.length - 1))) % KIND.length;
        kindLine.textContent = KIND[lastKind];
        Calm.sound.speak(KIND[lastKind]);
      });

      const chat = stage.querySelector('.chat');
      const input = stage.querySelector('input');
      const add = (who, text) => {
        const bubble = document.createElement('p');
        bubble.className = 'msg ' + who;
        bubble.textContent = text;
        chat.appendChild(bubble);
        chat.scrollTop = chat.scrollHeight;
      };
      Calm.onSend(stage.querySelector('.send'), input, () => {
        const text = input.value.trim();
        if (!text) return;
        input.value = '';
        add('me', text);
        if (Calm.isHeavy(text)) {
          add('her', "I'm really glad you told me. This is bigger than a little pre-written angel, and you deserve a real person today. In Australia, call Lifeline on 13 11 14. Elsewhere, tap 'Need real help?' below.");
          Calm.showHelp(true);
          return;
        }
        const plain = text.replace(/\u2019/g, "'");
        const match = REPLIES.find((r) => r.when.test(plain));
        scope.later(() => {
          add('her', Calm.pick(match ? match.say : OTHER));
          Calm.sound.chime(659.25, 0.04);
        }, 900);
      });
    }
  };
})();
