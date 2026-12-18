// Shared motion vocabulary for the Shott launch film (SPEC.md "MOTION"). Loaded once by each cut's index.html.
// Times are frames at 30 fps; scenes pass their own global start frame so they can quote SPEC.md frames directly.
(function () {
  const FPS = 30;
  // Critically-damped-ish spring, damping ratio 0.8, settled by the end of the tween (closed form, seekable).
  const Z = 0.8, W = 8, WD = W * Math.sqrt(1 - Z * Z);
  const spring = (p) => (p >= 1 ? 1 : 1 - Math.exp(-Z * W * p) * (Math.cos(WD * p) + (Z / Math.sqrt(1 - Z * Z)) * Math.sin(WD * p)));

  function scene(t0) {
    const at = (frame) => (frame - t0) / FPS;
    const dur = (frames) => frames / FPS;
    const C = (state) => window.CAPTURES[state];

    // Size a capture card from captures.js and pin it at frame px (x, y). Its img children fill it.
    function card(el, state, x, y) {
      const c = C(state);
      el.style.width = c.w + "px";
      el.style.height = c.h + "px";
      el.style.left = x + "px";
      el.style.top = y + "px";
      if (c.radius) el.style.borderRadius = c.radius + "px";
      return { x, y, w: c.w, h: c.h, c };
    }
    // A capture point (state px) in frame px for a card pinned at box.
    // A point the scene needs must exist: a missing one is a measuring mistake, never a skipped press.
    const pt = (box, state, name, i) => {
      const v = (C(state).points || {})[name];
      const p = i === undefined ? v : v && v[i];
      if (!p) throw new Error("captures.json: " + state + " has no point " + name + (i === undefined ? "" : "[" + i + "]"));
      return [box.x + p[0], box.y + p[1]];
    };

    // Hard cut between two images of the same screen, on a frame.
    function cut(tl, show, hide, frame) {
      tl.set(show, { opacity: 1 }, at(frame));
      if (hide) tl.set(hide, { opacity: 0 }, at(frame));
    }
    // The later capture revealed through a mask region, wiped left to right in 5 frames.
    function reveal(tl, maskEl, frame, frames = 5) {
      tl.fromTo(maskEl, { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur(frames), ease: "power2.out" }, at(frame));
    }

    // Headline: per word, blur 6 px to 0 and opacity 0 to 1 in 4 frames, 2 frames apart, no translate.
    function headlineIn(tl, el, frame) {
      const words = el.querySelectorAll(".w");
      tl.set(el, { opacity: 1 }, at(frame));
      tl.fromTo(words, { opacity: 0, filter: "blur(6px)" }, { opacity: 1, filter: "blur(0px)", duration: dur(4), ease: "expo.out", stagger: dur(2) }, at(frame));
    }
    // A headline already landed when its scene opens (set outside the timeline so frame 0 shows it).
    function headlineSet(tl, el) {
      gsap.set(el, { opacity: 1 });
      gsap.set(el.querySelectorAll(".w"), { opacity: 1, filter: "blur(0px)" });
    }
    // Headline out: the whole line, blur to 8 px and fade in 5 frames.
    function headlineOut(tl, el, frame, frames = 5) {
      tl.to(el, { opacity: 0, filter: "blur(8px)", duration: dur(frames), ease: "power3.in" }, at(frame));
    }

    // The finger: a 56 px ink dot. Enters from the nearest edge, presses (1 to 0.82 in 3 frames, back in 5).
    function dotEnter(tl, dot, to, frame, frames, from) {
      tl.set(dot, { opacity: 1 }, at(frame));
      tl.fromTo(dot, { x: from[0], y: from[1] }, { x: to[0], y: to[1], duration: dur(frames), ease: "expo.out" }, at(frame));
    }
    function dotMove(tl, dot, to, frame, frames, ease = "power2.inOut") {
      tl.to(dot, { x: to[0], y: to[1], duration: dur(frames), ease }, at(frame));
    }
    function dotPress(tl, dot, frame) {
      tl.to(dot, { scale: 0.82, duration: dur(3), ease: "power2.out" }, at(frame));
      tl.to(dot, { scale: 1, duration: dur(5), ease: "power2.out" }, at(frame + 3));
    }
    function dotExit(tl, dot, frame, frames = 6) {
      tl.to(dot, { opacity: 0, scale: 0.6, duration: dur(frames), ease: "power3.in" }, at(frame));
    }
    // A burst of real frames stepped through: each image cuts in on its frame, the one before it goes.
    function step(tl, imgs, frames) {
      imgs.forEach((el, i) => cut(tl, el, i ? imgs[i - 1] : null, frames[i]));
    }

    return { at, dur, C, card, pt, cut, step, reveal, headlineIn, headlineSet, headlineOut, dotEnter, dotMove, dotPress, dotExit, spring };
  }

  window.SH = { FPS, spring, scene };
})();
