// Motion vocabulary of the v2 cut (direction/V2.md "Motion system"). Loaded by each cut's index.html after cut.js
// and assets/v2/captures.js. Frames are 30 fps and local to a scene; every number a scene uses comes from cut.js.
(function () {
  const FPS = 30;
  const CUT = window.V2CUT;
  const W = CUT.W, H = CUT.H, PORT = H > W;
  // The phone screen at scale 1: 600 px wide, the captures' own shape (1206 x 2622).
  const BW = 600, BH = (600 * 2622) / 1206;
  // Where a screen sits: the plate, on the right in 16:9 and under the headline in 9:16 (the same box as #plate in
  // index.html and .stage in the scenes). fit is the scale at zoom 1, the whole screen inside the plate.
  const STAGE = PORT ? { cx: 540, cy: 1150, fit: 1.12 } : { cx: 1400, cy: 540, fit: 0.7 };
  // The app's spring (damping 0.8), closed form so any frame can be seeked.
  const Z = 0.8, WN = 8, WD = WN * Math.sqrt(1 - Z * Z);
  const spring = (p) => (p >= 1 ? 1 : 1 - Math.exp(-Z * WN * p) * (Math.cos(WD * p) + (Z / Math.sqrt(1 - Z * Z)) * Math.sin(WD * p)));
  const EASE = { enter: "expo.out", exit: "power3.in", move: "power3.inOut", spring };
  const at = (f) => f / FPS, dur = (f) => f / FPS;
  const cap = (state) => {
    const c = window.V2CAP[state];
    if (!c) throw new Error("v2-captures.json has no state " + state);
    return c;
  };
  const point = (state, name, i) => {
    const v = cap(state).points[name];
    const p = i === undefined ? v : v && v[i];
    if (!p) throw new Error("v2-captures.json: " + state + " has no point " + name);
    return p;
  };

  function scene(id) {
    const cfg = CUT.scenes.find((s) => s.id === id);
    if (!cfg) throw new Error("cut.js has no scene " + id);
    const m = cfg.m;
    const el = (s) => document.querySelector(s);

    // A view puts the screen fraction v.f at the stage centre (or v.la / v.pa in frame px) at zoom v.z (v.pz in 9:16).
    const view = (v) => {
      const s = STAGE.fit * (PORT ? v.pz ?? v.z : v.z);
      const a = (PORT ? v.pa : v.la) || [STAGE.cx, STAGE.cy];
      return { x: a[0] - v.f[0] * BW * s, y: a[1] - v.f[1] * BH * s, scale: s };
    };
    const setView = (cam, v) => gsap.set(cam, view(v));
    const toView = (tl, cam, v, f, frames, ease = EASE.move) => tl.to(cam, { ...view(v), duration: dur(frames), ease }, at(f));
    // A screen fraction in frame px under a view.
    const px = (v, p) => { const t = view(v); return [t.x + p[0] * BW * t.scale, t.y + p[1] * BH * t.scale]; };
    // A screen box (x, y, w, h fractions) in frame px under a view.
    const box = (v, b) => { const t = view(v); return [t.x + b[0] * BW * t.scale, t.y + b[1] * BH * t.scale, b[2] * BW * t.scale, b[3] * BH * t.scale]; };

    // A region of a later capture laid over the screen, to be revealed.
    function mask(maskEl, state, b) {
      maskEl.style.left = b[0] * BW + "px"; maskEl.style.top = b[1] * BH + "px";
      maskEl.style.width = b[2] * BW + "px"; maskEl.style.height = b[3] * BH + "px";
      const layer = maskEl.querySelector(".layer");
      layer.style.backgroundImage = "url('" + cap(state).src + "')";
      layer.style.left = -b[0] * BW + "px"; layer.style.top = -b[1] * BH + "px";
    }

    // Card lift: a screen comes up 90 px, from 94%, on the app's spring, in 16 frames.
    function lift(tl, phone, f) {
      tl.set(phone, { opacity: 1 }, at(f));
      tl.fromTo(phone, { y: 90, scale: 0.94 }, { y: 0, scale: 1, duration: dur(16), ease: spring }, at(f));
      tl.fromTo(phone, { opacity: 0 }, { opacity: 1, duration: dur(5), ease: "none" }, at(f));
    }
    // Dock fold: it leaves the way the dock does, down 70 px and gone in 7 frames.
    function fold(tl, phone, f) {
      tl.to(phone, { y: 70, scale: 0.95, opacity: 0, duration: dur(7), ease: EASE.exit }, at(f));
    }
    // Real frames stepped through: each cuts in on its frame over the one before.
    function step(tl, imgs, frames) {
      imgs.forEach((im, i) => { if (i) tl.set(im, { opacity: 1 }, at(frames[i])); });
    }
    function wipe(tl, maskEl, f, frames = 5, from = "inset(0% 100% 0% 0%)") {
      tl.fromTo(maskEl, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0%)", duration: dur(frames), ease: "power2.out" }, at(f));
    }

    // Headline: each word rises 0.42 em out of an 8 px blur in 12 frames, 2 frames apart (per-word-rise, registry).
    function hlIn(tl, h, f) {
      const words = h.querySelectorAll(".w");
      tl.set(h, { opacity: 1 }, at(f));
      tl.fromTo(words, { opacity: 0, yPercent: 42, filter: "blur(8px)" }, { opacity: 1, yPercent: 0, filter: "blur(0px)", duration: dur(12), ease: EASE.enter, stagger: dur(2) }, at(f));
    }
    function hlSet(h) { gsap.set(h, { opacity: 1 }); }
    function hlOut(tl, h, f) {
      tl.to(h, { opacity: 0, y: -14, filter: "blur(8px)", duration: dur(6), ease: EASE.exit }, at(f));
    }

    // The finger: the iOS "Show Touches" disc (touch-indicator, registry). On in 2 frames, pressed for 4, gone 6 after the lift.
    function dotIn(tl, dot, p, f) {
      tl.set(dot, { x: p[0], y: p[1], scale: 1.25 }, at(f));
      tl.to(dot, { opacity: 1, scale: 1, duration: dur(2), ease: "power2.out" }, at(f));
    }
    function dotTo(tl, dot, p, f, frames, ease = "power2.inOut") {
      tl.to(dot, { x: p[0], y: p[1], duration: dur(frames), ease }, at(f));
    }
    function dotPress(tl, dot, f) {
      tl.to(dot, { scale: 0.8, duration: dur(2), ease: "power2.out" }, at(f - 2));
      tl.to(dot, { scale: 1, duration: dur(4), ease: "power2.out" }, at(f + 2));
    }
    function dotOut(tl, dot, f) {
      tl.to(dot, { opacity: 0, scale: 1.2, duration: dur(6), ease: "power2.in" }, at(f));
    }
    // One tap: down 4 frames early, the press on f, gone after.
    function tap(tl, dot, p, f) { dotIn(tl, dot, p, f - 4); dotPress(tl, dot, f); dotOut(tl, dot, f + 5); }

    return { m, el, at, dur, cap, point, view, setView, toView, px, box, mask, lift, fold, step, wipe, hlIn, hlSet, hlOut, dotIn, dotTo, dotPress, dotOut, tap };
  }

  window.V2 = { FPS, W, H, PORT, BW, BH, STAGE, EASE, spring, scene, cap, point, at, dur };
})();
