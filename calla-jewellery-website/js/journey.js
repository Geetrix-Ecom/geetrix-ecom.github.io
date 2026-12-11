(() => {
  "use strict";

  const C = window.AUREA || {};
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a));
  const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  const parseJson = (str) => {
    try {
      return JSON.parse(str || "{}");
    } catch {
      return {};
    }
  };

  const hdr = $("#hdr");
  const stage = $(".stage");
  const pin = $(".stage__pin");
  const video = $(".stage__video");
  const white = $(".stage__white");
  const heroBits = $$(".hero-copy, .scroll-cue, .film-toggle");

  const chaps = $$(".chap");
  const finale = $(".finale");
  const fpin = $(".finale__pin");
  const box = $(".box");
  const bcv = $(".box__cv");
  const glint = $(".box__glint");
  const ftxt = $(".finale__txt");

  const actor = $(".actor");
  const acv = $(".actor__cv");
  const apng = $(".actor__png");
  const ashadow = $(".actor__shadow");
  const actx = acv.getContext("2d");
  const bctx = bcv.getContext("2d");

  // Upgrade to 4K hero video on large high-DPI screens
  if (video.dataset.hd && innerWidth >= 760 && innerWidth * (window.devicePixelRatio || 1) >= 2200) {
    const t = video.currentTime;
    video.src = video.dataset.hd;
    video.currentTime = t;
    video.play().catch(() => {});
  }

  actx.imageSmoothingQuality = bctx.imageSmoothingQuality = "high";

  const AG = Object.assign(
    { h2v: { d: 0.58, cx: 0.5, cy: 0.5 }, parts: { d: 0.3, cx: 0.5, cy: 0.7, h: 0.4, items: {} } },
    parseJson(actor.dataset.geo)
  );
  const BG = Object.assign(
    { sub: [0.1, 0.24, 0.8], ring: [0.5, 0.18, 0.22], seat: [0.5, 0.66] },
    parseJson(finale.dataset.geo)
  );
  const HAND = 0.27;

  // Frame-sequence preloader and nearest-loaded-frame lookup
  class Seq {
    constructor(pattern, count) {
      this.pattern = pattern;
      this.n = count || 0;
      this.imgs = new Array(this.n);
      this.started = false;
    }

    load() {
      if (this.started || !this.n) return;
      this.started = true;
      for (let i = 0; i < this.n; i++) {
        const im = new Image();
        im.onload = () => {
          this.imgs[i] = im;
        };
        im.src = this.pattern.replace("#", String(i).padStart(3, "0"));
      }
    }

    at(t) {
      if (!this.n) return null;
      const i = Math.round(clamp(t) * (this.n - 1));
      for (let d = 0; d < this.n; d++) {
        if (this.imgs[i - d]) return this.imgs[i - d];
        if (this.imgs[i + d]) return this.imgs[i + d];
      }
      return null;
    }
  }

  const sequences = {
    h2v: new Seq("assets/turn/h2v-#.webp", Number(actor.dataset.h2v)),
    parts: new Seq("assets/turn/parts-#.webp", Number(actor.dataset.parts)),
    open: new Seq("assets/box/open-#.webp", Number(finale.dataset.open)),
    drop: new Seq("assets/box/drop-#.webp", Number(finale.dataset.drop)),
    close: new Seq("assets/box/close-#.webp", Number(finale.dataset.close))
  };

  let lastActorImg = null;
  let lastBoxImg = null;

  function drawActor(name, t) {
    const im = sequences[name].at(t);
    if (!im || im === lastActorImg) return;
    lastActorImg = im;
    actx.drawImage(im, 0, 0, acv.width, acv.height);
  }

  function drawBox(p) {
    const W = bcv.width;
    let im;
    let sub = null;

    if (p < HAND) {
      im = sequences.open.at(seg(p, 0.04, 0.22));
      sub = BG.sub;
    } else if (p < 0.53) {
      im = sequences.drop.at(seg(p, HAND + 0.01, 0.5));
    } else {
      im = sequences.close.at(seg(p, 0.56, 0.8));
    }

    if (!im || im === lastBoxImg) return;
    lastBoxImg = im;

    if (sub) {
      bctx.fillStyle = "#fff";
      bctx.fillRect(0, 0, W, W);
      bctx.drawImage(im, sub[0] * W, sub[1] * W, sub[2] * W, sub[2] * W);
    } else {
      bctx.drawImage(im, 0, 0, W, W);
    }
  }

  let layoutState = null;

  // SVG callout leader lines for the #flora chapter
  const leaders = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  leaders.setAttribute("class", "leaders");
  leaders.setAttribute("aria-hidden", "true");
  document.body.appendChild(leaders);

  function layout() {
    const vw = pin.clientWidth;
    const vh = pin.clientHeight;
    const sy = window.scrollY;
    if (!vw || !vh) return;

    const mobile = matchMedia("(max-width:760px)").matches;
    const topOf = (el) => el.getBoundingClientRect().top + sy;
    const rel = (el, host) => {
      const a = el.getBoundingClientRect();
      const b = host.getBoundingClientRect();
      return { l: a.left - b.left, t: a.top - b.top, w: a.width, h: a.height };
    };

    const ch = chaps.map((el) => {
      const sl = $(".slot", el);
      const r = rel(sl, $(".chap__pin", el));
      return {
        el,
        name: sl.dataset.slot,
        top: topOf(el),
        end: topOf(el) + el.offsetHeight - vh,
        slot: { x: r.l + r.w / 2, y: r.t + r.h / 2, w: r.w }
      };
    });

    const partsChap = ch.find((c) => c.name === "parts");
    const g = AG.parts;
    if (partsChap) {
      const side2 = Math.min(vh * (mobile ? 0.62 : 0.9), vw * (mobile ? 1.6 : 0.52));
      const top = mobile ? vh * 0.2 : (vh - side2) / 2 + 26;
      const x0 = partsChap.slot.x;
      partsChap.slot = { x: x0, y: top + g.cy * side2, w: side2 * g.d };

      $$(".part", partsChap.el).forEach((li) => {
        const it = (g.items || {})[li.dataset.part];
        if (!it) return;
        const gap = mobile ? 14 : Math.max(40, vw * 0.035);
        const edge = x0 + it[1] * side2;
        li.style.top = top + it[0] * side2 + "px";
        li.style.left = edge + gap + "px";
        li.style.setProperty("--ln", gap - 22 + "px");
      });
    }

    box.style.transform = "";
    const boxRect = rel(box, fpin);
    const hover = {
      x: boxRect.l + BG.ring[0] * boxRect.w,
      y: boxRect.t + BG.ring[1] * boxRect.w,
      w: (BG.ring[2] * boxRect.w * g.d) / g.h
    };
    const seat = {
      x: boxRect.l + BG.seat[0] * boxRect.w,
      y: boxRect.t + BG.seat[1] * boxRect.w
    };

    const big = Math.min(vw * (mobile ? 0.86 : 0.6), vh * 1.05, 980);
    const side = big / AG.h2v.d;
    actor.style.width = actor.style.height = side + "px";

    const F = topOf(finale);
    layoutState = {
      vw,
      vh,
      big,
      side,
      mobile,
      st: stage.offsetTop,
      sEnd: stage.offsetTop + stage.offsetHeight - vh,
      ch,
      F,
      Fend: F + finale.offsetHeight - vh,
      hover,
      seat
    };

    const m = ch[0].slot;
    const mh = m.w / 1.84;
    let paths = "";
    let dots = "";

    $$(".note", chaps[0]).forEach((note) => {
      const h3 = $("h3", note);
      const left = note.classList.contains("note--l");
      const y0 = note.offsetTop + h3.offsetTop + h3.offsetHeight / 2;
      const x0 = left ? note.offsetLeft + note.offsetWidth + 16 : note.offsetLeft - 16;
      const tx = m.x - m.w / 2 + Number(note.dataset.tx) * m.w;
      const ty = m.y - mh / 2 + Number(note.dataset.ty) * mh;
      const dy = Math.abs(ty - y0);
      const ex = left ? Math.max(x0 + 12, tx - dy) : Math.min(x0 - 12, tx + dy);
      const pathData = `M${x0.toFixed(1)} ${y0.toFixed(1)}H${ex.toFixed(1)}L${tx.toFixed(1)} ${ty.toFixed(1)}`;
      paths += `<path class="halo" pathLength="1" d="${pathData}"/><path pathLength="1" d="${pathData}"/>`;
      dots += `<circle cx="${tx.toFixed(1)}" cy="${ty.toFixed(1)}" r="4"/>`;
    });

    leaders.setAttribute("viewBox", `0 0 ${vw} ${vh}`);
    leaders.innerHTML = paths + dots;
    lastBoxImg = null;
  }

  let userPaused = false;

  function update() {
    if (!layoutState) return;
    const s = window.scrollY;
    const { vw, vh } = layoutState;
    const [c0, c1, c2, c3] = layoutState.ch;
    const P = seg(s, layoutState.st, layoutState.sEnd);
    const hero = 1 - seg(P, 0, 0.1);

    heroBits.forEach((el) => {
      el.style.opacity = hero;
      el.style.visibility = hero > 0 ? "visible" : "hidden";
    });
    heroBits[0].style.transform = `translateY(${-36 * (1 - hero)}px)`;
    video.style.transform = `scale(${1 + 0.14 * seg(P, 0, 0.5)})`;
    white.style.opacity = easeInOut(seg(P, 0.08, 0.36));
    hdr.classList.toggle("is-ink", P > 0.2);

    if (P > 0.45 && !video.paused) video.pause();
    else if (P <= 0.45 && video.paused && !userPaused) video.play().catch(() => {});

    let x = vw / 2;
    let y = vh * 0.52;
    let w = layoutState.big;
    let seqName = "h2v";
    let t = 0;
    let alpha = 0;

    const hold = (chap, seq, tt) => {
      ({ x, y, w } = chap.slot);
      seqName = seq;
      t = tt;
      alpha = 1;
    };

    const travel = (from, to, seq, ta, tb, s0, s1, rise = 0.07, order = 0) => {
      const u = seg(s, s0, s1);
      const e = easeInOut(order > 0 ? seg(u, 0, 0.62) : order < 0 ? seg(u, 0.38, 1) : u);
      const f = easeInOut(order > 0 ? seg(u, 0.32, 1) : order < 0 ? seg(u, 0, 0.68) : u);
      x = lerp(from.x, to.x, e);
      y = lerp(from.y, to.y, e) - Math.sin(Math.PI * u) * vh * rise;
      w = lerp(from.w, to.w, e);
      seqName = seq;
      t = lerp(ta, tb, f);
      alpha = 1;
    };

    const p = seg(s, layoutState.F, layoutState.Fend);
    if (s < layoutState.sEnd) {
      alpha = seg(P, 0.36, 0.52);
      w = layoutState.big * lerp(1.4, 1, easeOut(seg(P, 0.36, 0.78)));
    } else if (s < c0.top) {
      travel({ x: vw / 2, y: vh * 0.52, w: layoutState.big }, c0.slot, "h2v", 0, 0, layoutState.sEnd, c0.top);
    } else if (s < c0.end) {
      hold(c0, "h2v", 0);
    } else if (s < c1.top) {
      travel(c0.slot, c1.slot, "h2v", 0, 1, c0.end, c1.top);
    } else if (s < c1.end) {
      hold(c1, "h2v", 1);
    } else if (s < c2.top) {
      travel(c1.slot, c2.slot, "parts", 0, 1, c1.end, c2.top, 0, 1);
    } else if (s < c2.end) {
      hold(c2, "parts", 1);
    } else if (s < c3.top) {
      travel(c2.slot, c3.slot, "parts", 1, 0, c2.end, c3.top, 0, -1);
    } else if (s < c3.end) {
      hold(c3, "parts", 0);
    } else if (s < layoutState.F) {
      travel(c3.slot, layoutState.hover, "parts", 0, 0, c3.end, layoutState.F);
    } else if (p < HAND) {
      ({ x, y, w } = layoutState.hover);
      seqName = "parts";
      alpha = 1;
      y += Math.sin(performance.now() / 700) * 4 * (1 - seg(p, 0.14, 0.22));
    }

    const visible = alpha > 1e-3;
    actor.style.visibility = visible ? "visible" : "hidden";
    if (visible) {
      const g = AG[seqName];
      const side = w / g.d;
      actor.style.transform = `translate3d(${x - g.cx * side}px,${y - g.cy * side}px,0) scale(${
        side / layoutState.side
      })`;
      actor.style.opacity = alpha;

      const flat = seqName === "h2v" ? 1 - seg(t, 0.02, 0.05) : 0;
      const seqAlpha = seqName === "h2v" ? seg(t, 4e-3, 0.03) : 1;
      acv.style.opacity = seqAlpha;
      apng.style.opacity = flat;
      ashadow.style.opacity = seqName === "h2v" ? 1 - seg(t, 0, 0.2) : 0;
      actor.classList.toggle("is-seq", seqAlpha > 0);
      if (seqAlpha > 0) drawActor(seqName, t);
    }

    layoutState.ch.forEach((chap) => {
      const margin = chap.name === "parts" ? -0.01 : 0.25;
      chap.el.classList.toggle("is-on", s > chap.top - vh * margin && s < chap.end + vh * margin);
    });

    leaders.classList.toggle("is-on", s >= c0.top - 2 && s <= c0.end + 2);

    if (s > c3.top) {
      drawBox(p);
      const offset = easeInOut(seg(p, 0.83, 0.96));
      const glintVal = Math.sin(Math.PI * seg(p, 0.5, 0.57));
      box.style.transform = layoutState.mobile
        ? `translate(-50%,-50%) translateY(${-0.05 * vh * offset}px)`
        : `translate(-50%,-50%) translateX(${-0.19 * vw * offset}px)`;

      const finaleAlpha = seg(p, 0.87, 0.97);
      ftxt.style.opacity = finaleAlpha;
      ftxt.style.visibility = finaleAlpha > 0 ? "visible" : "hidden";

      glint.style.opacity = glintVal;
      glint.style.transform = `translate(${layoutState.seat.x}px,${layoutState.seat.y}px) scale(${
        0.3 + 0.7 * glintVal
      }) rotate(${glintVal * 70}deg)`;
    }
  }

  $(".film-toggle").addEventListener("click", (e) => {
    userPaused = !video.paused;
    if (userPaused) video.pause();
    else video.play().catch(() => {});
    e.currentTarget.setAttribute("aria-pressed", userPaused);
    e.currentTarget.setAttribute("aria-label", userPaused ? "Play film" : "Pause film");
  });

  $(".scroll-cue").addEventListener("click", (e) => {
    e.preventDefault();
    if (layoutState && C.scrollToEl) {
      C.scrollToEl(layoutState.ch[0].top, { duration: 3.2, easing: (t) => t });
    }
  });

  // Flora ring configurator (metal & size)
  const METALS = C.METALS || [
    ["Yellow gold", "#d9b56a"],
    ["White gold", "#dcdcdc"],
    ["Rose gold", "#dfa992"]
  ];
  const METAL_KEYS = ["yellow", "white", "rose"];
  const floraConfig = { metal: 0, size: "12" };

  $('[data-flora="metals"]').innerHTML = METALS.map(
    ([name, color], idx) =>
      `<button type="button" data-fm="${idx}" aria-pressed="${idx === 0}"><i style="background:${color}"></i>${name}</button>`
  ).join("");

  $('[data-flora="sizes"]').innerHTML = ["8", "10", "12", "14", "16", "18"]
    .map((size) => `<button type="button" data-fs="${size}" aria-pressed="${size === floraConfig.size}">${size}</button>`)
    .join("");

  document.addEventListener("click", (e) => {
    const metalBtn = e.target.closest("[data-fm]");
    const sizeBtn = e.target.closest("[data-fs]");
    if (metalBtn) {
      floraConfig.metal = Number(metalBtn.dataset.fm);
      document.documentElement.dataset.metal = METAL_KEYS[floraConfig.metal];
      $$("[data-fm]").forEach((btn) => btn.setAttribute("aria-pressed", btn === metalBtn));
    } else if (sizeBtn) {
      floraConfig.size = sizeBtn.dataset.fs;
      $$("[data-fs]").forEach((btn) => btn.setAttribute("aria-pressed", btn === sizeBtn));
    } else if (e.target.closest('[data-flora="add"]') && C.addToBag) {
      C.addToBag("flora-ring", METALS[floraConfig.metal][0], floraConfig.size);
    }
  });

  let resizeTimer;
  addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(layout, 120);
  });

  addEventListener("load", () => {
    layout();
    Object.values(sequences).forEach((seq) => seq.load());
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(layout);
  }

  layout();
  sequences.h2v.load();
  if (window.scrollY > innerHeight * 2) {
    Object.values(sequences).forEach((seq) => seq.load());
  }

  if (window.gsap) {
    gsap.ticker.add(update);
  } else {
    (function loop() {
      update();
      requestAnimationFrame(loop);
    })();
  }
})();
