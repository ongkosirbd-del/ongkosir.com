// Soft chimes on buttons, tabs and links. Each kind of button has its own note.
// Made in the browser, so there are no sound files.
(() => {
  // Pentatonic notes (C D E G A): any two sound pleasant together.
  const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  let audio;

  function tone(freq, start, length, volume) {
    const osc = audio.createOscillator(), gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.015); // gentle start, no snap
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + length);
  }

  document.addEventListener('click', (e) => {
    const el = e.target.closest('button, a, select, #admission, #jobprep');
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!el || !Ctx) return;
    audio = audio || new Ctx();
    audio.resume();
    const t = audio.currentTime;
    // Buttons side by side get neighbouring notes; the same button always sounds the same.
    const place = el.parentElement ? [...el.parentElement.children].indexOf(el) : 0;
    const note = NOTES[place % NOTES.length];
    if (el.matches('[data-cart]')) { // added to cart: three rising notes
      [523.25, 659.25, 783.99].forEach((f, i) => tone(f, t + i * 0.07, 0.3, 0.09));
    } else if (el.matches('[data-close]')) { // close: a low falling pair
      tone(523.25, t, 0.18, 0.08);
      tone(392, t + 0.07, 0.25, 0.08);
    } else if (el.matches('.tile')) { // big buttons: a note and its fifth
      tone(note, t, 0.45, 0.09);
      tone(note * 1.5, t + 0.06, 0.45, 0.05);
    } else {
      tone(note, t, 0.28, 0.09);
    }
  }, true);
})();
