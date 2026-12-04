// The audio sprite is embedded so the prototype also works directly from Finder.
(() => {
  'use strict';
  const samples = window.rainy75;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !samples?.strokes?.length) return;
  // These labels keep their recorded downstrokes across screens and visits.
  const bindings = new Map([
    ['Белые списки', 0], ['Амстердам', 1], ['Моя подписка', 2],
    ['Тестовый iPhone', 3], ['Правила', 4], ['Правила и приватность', 7]
  ]);
  const reserved = new Set(bindings.values());
  const remaining = samples.strokes.map((_, slot) => slot).filter(slot => !reserved.has(slot));
  const used = new Set();
  let context;
  let buffer;

  function strokeFor(key) {
    const name = key.id || key.getAttribute('href') || key.querySelector('.title')?.textContent || key.textContent.trim();
    if (!bindings.has(name)) {
      let hash = 0;
      for (const letter of name) hash = (Math.imul(hash, 31) + letter.codePointAt(0)) >>> 0;
      const count = remaining.length;
      let slot = hash % count;
      while (used.has(slot) && used.size < count) slot = (slot + 1) % count;
      used.add(slot);
      bindings.set(name, remaining[slot]);
    }
    return samples.strokes[bindings.get(name)];
  }

  async function play(key) {
    try {
      context ||= new Audio();
      const ready = context.state === 'running' ? undefined : context.resume();
      buffer ||= context.decodeAudioData(Uint8Array.from(atob(samples.wav), c => c.charCodeAt(0)).buffer);
      const started = performance.now();
      const [audio] = await Promise.all([buffer, ready]);
      if (document.hidden || performance.now() - started > 450) return;
      const [offset, duration] = strokeFor(key);
      const source = context.createBufferSource();
      source.buffer = audio;
      source.connect(context.destination);
      source.onended = () => source.disconnect();
      source.start(0, offset / 1000, duration / 1000);
    } catch { /* Silent mode or unavailable audio must never interrupt a button action. */ }
  }

  // A click is the single activation shared by touch, mouse, keyboard and assistive input.
  // Its capture phase runs before the activated action can replace the key or navigate.
  document.addEventListener('click', event => {
    const key = event.target.closest?.('button:enabled, a[href], input[data-key-sound]:enabled');
    if (key) play(key);
  }, true);
})();
