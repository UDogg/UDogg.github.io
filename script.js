const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The name: every letter grows heavier and more handwritten as the pointer
// (or a finger) comes near, and a single wave runs through it on arrival.
const title = document.querySelector("h1");
const letters = [];
title.querySelectorAll(".word").forEach((word) => {
  const text = word.textContent;
  word.textContent = "";
  for (const char of text) {
    const el = document.createElement("i");
    el.textContent = char;
    word.append(el);
    letters.push({ el, now: 0, x: 0, y: 0 });
  }
});

if (!still) {
  let pointer = null;
  let frame = 0;
  let waveStart = null;

  const measure = () => {
    for (const letter of letters) {
      const box = letter.el.getBoundingClientRect();
      letter.x = box.left + box.width / 2 + scrollX;
      letter.y = box.top + box.height / 2 + scrollY;
    }
  };
  const draw = (time) => {
    const reach = title.offsetHeight * 0.62;
    const wave = waveStart === null ? null : (time - waveStart) / 1500;
    let moving = wave !== null && wave < 1.4;
    letters.forEach((letter, i) => {
      let goal = 0;
      if (pointer) goal = Math.max(0, 1 - Math.hypot(pointer.x - letter.x, pointer.y - letter.y) / reach);
      if (moving) goal = Math.max(goal, 1 - Math.abs(wave * 1.2 - 0.1 - i / letters.length) * 4);
      letter.now += (goal - letter.now) * 0.14;
      if (Math.abs(goal - letter.now) > 0.002) moving = true;
      else letter.now = goal;
      const n = letter.now;
      letter.el.style.fontVariationSettings = `"wght" ${300 + n * 700}, "CASL" ${n}, "slnt" ${n * -12}`;
    });
    frame = moving ? requestAnimationFrame(draw) : 0;
  };
  const wake = () => { frame ||= requestAnimationFrame(draw); };

  title.parentElement.addEventListener("pointermove", (e) => {
    pointer = { x: e.pageX, y: e.pageY };
    wake();
  });
  for (const type of ["pointerleave", "pointercancel"]) {
    title.parentElement.addEventListener(type, () => { pointer = null; wake(); });
  }
  addEventListener("resize", measure);
  document.fonts.ready.then(() => {
    measure();
    waveStart = performance.now();
    wake();
  });
}

// What I am, typed out, each in its own voice of the same typeface.
const roles = [
  ["backend developer.", '"MONO" 1'],
  ["full stack developer.", '"MONO" 0'],
  ["systems programmer.", '"MONO" 1, "CASL" 1'],
  ["fan of natural language processing.", '"CASL" 1, "slnt" -12'],
  ["Penn State CS graduate.", '"MONO" 0'],
];
const role = document.getElementById("role");
role.style.fontVariationSettings = roles[0][1];
if (!still) {
  const pause = (ms) => new Promise((done) => setTimeout(done, ms));
  (async () => {
    for (let i = 0; ; i = (i + 1) % roles.length) {
      const [text, voice] = roles[i];
      role.style.fontVariationSettings = voice;
      for (let n = role.textContent === text ? text.length : 1; n <= text.length; n++) {
        role.textContent = text.slice(0, n);
        await pause(45);
      }
      await pause(2600);
      for (let n = text.length - 1; n >= 0; n--) {
        role.textContent = text.slice(0, n);
        await pause(18);
      }
    }
  })();
}
