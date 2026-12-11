(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const formatInr = (amount) => "₹" + amount.toLocaleString("en-IN");

  const HEART_SVG =
    '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.4-7.5-10A4.3 4.3 0 0 1 12 7.600 4.300 4.300 0 0 1 19.500 10c0 5.600-7.500 10-7.500 10Z"/></svg>';

  const PRODUCTS = [
    {
      id: "petal-ring",
      name: "Petal Mini Ring",
      cat: "Rings",
      price: 38900,
      img: "assets/p-ring.jpg",
      white: true,
      note: "18k yellow gold band with a white enamel inlay and five flush-set diamonds.",
      tag: "Bestseller"
    },
    {
      id: "petal-hoops",
      name: "Petal Mini Hoops",
      cat: "Earrings",
      price: 46200,
      img: "assets/p-hoops.jpg",
      white: true,
      note: "Hollow-formed 18k gold tube hoops — bold to look at, weightless to wear.",
      tag: "Bestseller"
    },
    {
      id: "petal-drops",
      name: "Petal Mini Drops",
      cat: "Earrings",
      price: 54500,
      img: "assets/p-drops.jpg",
      white: true,
      note: "Gold huggies with removable emerald-cut diamond charms.",
      tag: "Bestseller"
    },
    {
      id: "petal-pendant",
      name: "Petal Mini Pendant",
      cat: "Necklaces",
      price: 32800,
      img: "assets/p-pendant.jpg",
      white: true,
      note: "A single bezel-set brilliant on a fine 18k cable chain, 40–45 cm.",
      tag: "Bestseller"
    },
    {
      id: "flora-ring",
      name: "Flora Halo Ring",
      cat: "Engagement",
      price: 285000,
      img: "assets/ring.webp",
      contain: true,
      note: "A 1.2 ct brilliant in a ten-stone petal halo, on a pavé band of recycled 18k gold. The ring from the film.",
      tag: "New"
    },
    {
      id: "aeon-band",
      name: "Aeon Eternity Band",
      cat: "Rings",
      price: 145000,
      img: "assets/c-rings.jpg",
      note: "Round brilliants in shared claws, all the way around."
    },
    {
      id: "dew-drops",
      name: "Dew Diamond Drops",
      cat: "Earrings",
      price: 124000,
      img: "assets/c-earrings.jpg",
      note: "Brilliant studs with pear-cut diamond drops in white gold."
    },
    {
      id: "sol-necklace",
      name: "Sol Solitaire Necklace",
      cat: "Necklaces",
      price: 89000,
      img: "assets/c-necklaces.jpg",
      note: "A four-claw solitaire on a whisper-fine white gold chain."
    },
    {
      id: "orbit-bracelet",
      name: "Orbit Satellite Bracelet",
      cat: "Bracelets",
      price: 27400,
      img: "assets/c-bracelets.jpg",
      note: "White gold satellite chain with hand-polished beads."
    },
    {
      id: "vow-bands",
      name: "Vow Wedding Bands",
      cat: "Engagement",
      price: 64000,
      img: "assets/c-engagement.jpg",
      note: "A pair of slim court-profile bands in 18k yellow gold."
    }
  ];

  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  const METALS = [
    ["Yellow gold", "#d9b56a"],
    ["White gold", "#dcdcdc"],
    ["Rose gold", "#dfa992"]
  ];

  const store = {
    get(key, fallback) {
      try {
        return JSON.parse(localStorage.getItem("aurea:" + key)) ?? fallback;
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem("aurea:" + key, JSON.stringify(value));
      } catch {
        // Ignore storage quota or private-mode errors
      }
    }
  };

  let bag = store.get("bag", []);
  let wish = store.get("wish", []);

  // Smooth scrolling (Lenis + GSAP ScrollTrigger)
  gsap.registerPlugin(ScrollTrigger);
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const scrollToEl = (el, opts = {}) => {
    if (lenis) return lenis.scrollTo(el, { duration: 1.4, ...opts });
    if (typeof el === "number") return window.scrollTo({ top: el, behavior: "smooth" });
    return el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
  };

  // Header scroll state
  const stage = $(".stage");
  const hdr = $("#hdr");
  let lastY = 0;

  addEventListener(
    "scroll",
    () => {
      const y = scrollY;
      const pastHero = y > stage.offsetTop + stage.offsetHeight - 80;
      const locked = document.documentElement.classList.contains("lock");
      hdr.classList.toggle("is-solid", pastHero);
      hdr.classList.toggle("is-away", pastHero && y > lastY + 4 && !locked);
      if (y < lastY - 4) hdr.classList.remove("is-away");
      lastY = y;
    },
    { passive: true }
  );

  // Product card renderer
  const renderCard = (p, index = 0) => `
    <article class="card reveal" data-id="${p.id}" style="--i:${index};--d:${index * 45}ms">
      <div class="card__img" data-quick="${p.id}" tabindex="0" role="button" aria-label="${p.name} — quick view">
        ${p.tag ? `<span class="card__tag">${p.tag}</span>` : ""}
        <img class="rise${p.white ? " mul" : ""}" src="${p.img}" alt="${p.name}" loading="lazy" ${
          p.contain ? 'style="object-fit:contain;padding:14%"' : ""
        }>
        <button type="button" class="card__add" data-add="${p.id}">Add to bag</button>
      </div>
      <button type="button" class="heart" data-wish="${p.id}" aria-label="Save ${p.name} to wishlist" aria-pressed="${wish.includes(
        p.id
      )}">${HEART_SVG}</button>
      <div class="card__cap">
        <div><b>${p.name}</b><span>${p.cat}</span></div>
        <span class="price">${formatInr(p.price)}</span>
      </div>
    </article>`;

  const bestsGrid = $(".bests__grid");
  if (bestsGrid) {
    bestsGrid.innerHTML = bestsGrid.dataset.products
      .split(",")
      .map((id, i) => renderCard(byId(id), i))
      .join("");
  }

  $$("[data-price]").forEach((el) => {
    const product = byId(el.dataset.price);
    if (product) el.textContent = formatInr(product.price);
  });

  // Reveal-on-scroll observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  const watchReveals = (root = document) => {
    $$(".reveal:not(.in)", root).forEach((el) => revealObserver.observe(el));
  };

  $$(".cats .tile").forEach((tile, i) => tile.style.setProperty("--d", (i % 3) * 70 + "ms"));
  $$(".menu a").forEach((link, i) => link.style.setProperty("--i", i));
  watchReveals();

  // Toast notifications
  const toastEl = $(".toast");
  let toastTimer;
  const toast = (msg) => {
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("on"), 2400);
  };

  // Drawers, sheets, and modals
  const scrim = $(".scrim");
  let openEl = null;
  let lastFocus = null;

  function open(id, opts = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    if (openEl && openEl !== el) close(true);

    lastFocus = lastFocus || document.activeElement;
    el.hidden = false;
    scrim.hidden = false;
    openEl = el;

    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        el.classList.add("on");
        scrim.classList.add("on");
      })
    );

    document.documentElement.classList.add("lock");
    lenis && lenis.stop();

    if (id === "bag") setTab(opts.tab || "bag");
    if (id === "catalogue") {
      if (opts.cat !== undefined) setCat(opts.cat);
      renderSheet();
      if (opts.focus) setTimeout(() => $(".sheet__search input").focus(), 350);
    }

    if (!opts.focus) {
      setTimeout(() => (el.querySelector("[data-close]") || el).focus({ preventScroll: true }), 60);
    }
  }

  function close(swap) {
    if (!openEl) return;
    const el = openEl;
    openEl = null;
    el.classList.remove("on");
    setTimeout(() => {
      if (openEl !== el) el.hidden = true;
    }, 700);

    if (swap === true) return;

    scrim.classList.remove("on");
    setTimeout(() => {
      if (!openEl) scrim.hidden = true;
    }, 500);

    document.documentElement.classList.remove("lock");
    lenis && lenis.start();
    lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true });
    lastFocus = null;
  }

  scrim.addEventListener("click", () => close());

  addEventListener("keydown", (e) => {
    if (e.key === "Escape") close();

    if (e.key === "Tab" && openEl) {
      const focusable = $$('a[href],button:not([disabled]),input,[tabindex="0"]', openEl).filter(
        (node) => node.offsetParent !== null
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }

    if ((e.key === "Enter" || e.key === " ") && e.target.matches(".card__img")) {
      e.preventDefault();
      quick(e.target.dataset.quick);
    }
  });

  // Bag and wishlist
  let tab = "bag";

  const syncCounts = () => {
    const counts = {
      bag: bag.reduce((sum, item) => sum + item.qty, 0),
      wish: wish.length
    };
    $$("[data-count]").forEach((el) => {
      const value = counts[el.dataset.count];
      if (el.textContent !== String(value)) {
        el.textContent = value;
        el.classList.remove("pop");
        void el.offsetWidth;
        el.classList.add("pop");
      }
      if (el.classList.contains("ico__n")) el.hidden = !value;
    });
    $$("[data-wish]").forEach((btn) => btn.setAttribute("aria-pressed", wish.includes(btn.dataset.wish)));
  };

  function setTab(nextTab) {
    tab = nextTab;
    $$("[data-tabbtn]").forEach((btn) => btn.setAttribute("aria-selected", btn.dataset.tabbtn === nextTab));
    renderBag();
  }

  function renderBag() {
    const list = $("[data-list]");
    const sum = $("[data-sum]");
    const emptyState = (msg) =>
      `<div class="empty"><p>${msg}</p><button type="button" class="btn btn--dark" data-open="catalogue">Browse the catalogue</button></div>`;

    if (tab === "bag") {
      list.innerHTML = bag.length
        ? bag
            .map((item, idx) => {
              const p = byId(item.id);
              return `
                <div class="row">
                  <img src="${p.img}" alt="" ${p.contain ? 'style="object-fit:contain;padding:8px"' : ""}>
                  <div>
                    <b>${p.name}</b>
                    <small>${item.metal}${item.size ? " · size " + item.size : ""}</small>
                    <span class="qty">
                      <button type="button" data-qty="${idx},-1" aria-label="Decrease quantity">−</button>
                      <span>${item.qty}</span>
                      <button type="button" data-qty="${idx},1" aria-label="Increase quantity">+</button>
                    </span>
                  </div>
                  <div class="row__r">
                    <span>${formatInr(p.price * item.qty)}</span>
                    <button type="button" class="row__x" data-rm="${idx}">Remove</button>
                  </div>
                </div>`;
            })
            .join("")
        : emptyState("Your bag is empty.");

      sum.hidden = !bag.length;
      $("[data-subtotal]").textContent = formatInr(
        bag.reduce((total, item) => total + byId(item.id).price * item.qty, 0)
      );
    } else {
      list.innerHTML = wish.length
        ? wish
            .map((id) => {
              const p = byId(id);
              return `
                <div class="row">
                  <img src="${p.img}" alt="" ${p.contain ? 'style="object-fit:contain;padding:8px"' : ""}>
                  <div>
                    <b>${p.name}</b>
                    <small>${p.cat}</small>
                    <button type="button" class="row__x" data-add="${p.id}">Move to bag</button>
                  </div>
                  <div class="row__r">
                    <span>${formatInr(p.price)}</span>
                    <button type="button" class="row__x" data-wish="${p.id}">Remove</button>
                  </div>
                </div>`;
            })
            .join("")
        : emptyState("Nothing saved yet — tap a heart to keep a piece here.");

      sum.hidden = true;
    }
  }

  function addToBag(id, metal = METALS[0][0], size = null) {
    const existing = bag.find((item) => item.id === id && item.metal === metal && item.size === size);
    if (existing) existing.qty++;
    else bag.push({ id, qty: 1, metal, size });

    store.set("bag", bag);
    syncCounts();
    toast(byId(id).name + " added to your bag");
  }

  function toggleWish(id) {
    wish = wish.includes(id) ? wish.filter((w) => w !== id) : [...wish, id];
    store.set("wish", wish);
    syncCounts();
    toast(wish.includes(id) ? "Saved to your wishlist" : "Removed from your wishlist");
  }

  // Catalogue sheet filtering & search
  const CATEGORIES = ["All", "Rings", "Earrings", "Necklaces", "Bracelets", "Engagement"];
  let activeCat = "All";
  let searchQuery = "";

  const chips = $(".chips");
  const sheetGrid = $(".sheet__grid");
  const searchInput = $(".sheet__search input");

  chips.innerHTML = CATEGORIES.map(
    (c) => `<button type="button" data-chip="${c}" aria-pressed="${c === activeCat}">${c}</button>`
  ).join("");

  function setCat(c) {
    activeCat = CATEGORIES.includes(c) ? c : "All";
    $$("[data-chip]").forEach((btn) => btn.setAttribute("aria-pressed", btn.dataset.chip === activeCat));
  }

  function renderSheet() {
    const term = searchQuery.trim().toLowerCase();
    const items = PRODUCTS.filter(
      (p) =>
        (activeCat === "All" || p.cat === activeCat) &&
        (!term || (p.name + " " + p.cat + " " + p.note).toLowerCase().includes(term))
    );
    sheetGrid.innerHTML = items.map((p, i) => renderCard(p, i)).join("");
    $$(".reveal", sheetGrid).forEach((el) => el.classList.add("in"));
    $(".sheet__empty").hidden = !!items.length;
  }

  searchInput.addEventListener("input", () => {
    searchQuery = searchInput.value;
    renderSheet();
  });

  // Quick-view modal
  const modal = $("#quick");
  let quickState = { id: null, metal: METALS[0][0], size: null };
  const qField = (key) => $(`[data-q="${key}"]`, modal);

  function quick(id) {
    const p = byId(id);
    if (!p) return;

    const sized = p.cat === "Rings" || p.cat === "Engagement";
    quickState = { id, metal: METALS[0][0], size: sized ? "12" : null };

    const img = $(".modal__img img", modal);
    img.src = p.img;
    img.alt = p.name;
    $(".modal__img", modal).classList.toggle("contain", !!p.contain);

    qField("cat").textContent = p.cat;
    qField("name").textContent = p.name;
    qField("price").textContent = formatInr(p.price);
    qField("note").textContent = p.note;

    qField("metals").innerHTML = METALS.map(
      ([metal, color]) =>
        `<button type="button" data-metal="${metal}" aria-pressed="${
          metal === quickState.metal
        }"><i style="background:${color}"></i>${metal}</button>`
    ).join("");

    qField("sizewrap").hidden = !sized;
    qField("sizes").innerHTML = sized
      ? ["8", "10", "12", "14", "16", "18"]
          .map(
            (s) =>
              `<button type="button" data-size="${s}" aria-pressed="${s === quickState.size}">${s}</button>`
          )
          .join("")
      : "";

    qField("wish").dataset.wish = id;
    qField("wish").setAttribute("aria-pressed", wish.includes(id));
    open("quick");
  }

  $(".modal__img", modal).addEventListener("pointermove", (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--zx", ((e.clientX - r.left) / r.width) * 100 + "%");
    e.currentTarget.style.setProperty("--zy", ((e.clientY - r.top) / r.height) * 100 + "%");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) close();
  });

  // Delegated click handler for storefront actions
  document.addEventListener("click", (e) => {
    const target = e.target.closest(
      '[data-add],[data-wish],[data-quick],[data-open],[data-close],[data-cat],[data-qty],[data-rm],[data-tabbtn],[data-chip],[data-metal],[data-size],[data-q="add"],[data-checkout],[data-reset],[data-toast]'
    );
    if (!target) return;

    const d = target.dataset;

    if (d.add) {
      e.stopPropagation();
      addToBag(d.add);
      if (openEl && openEl.id === "bag") {
        wish = wish.filter((w) => w !== d.add);
        store.set("wish", wish);
        syncCounts();
        setTab("bag");
      }
      return;
    }

    if (d.wish) {
      toggleWish(d.wish);
      if (openEl && openEl.id === "bag") renderBag();
      return;
    }

    if (d.q === "add") {
      addToBag(quickState.id, quickState.metal, quickState.size);
      open("bag", { tab: "bag" });
      return;
    }

    if (d.metal) {
      quickState.metal = d.metal;
      $$("[data-metal]", modal).forEach((btn) => btn.setAttribute("aria-pressed", btn === target));
      return;
    }

    if (d.size) {
      quickState.size = d.size;
      $$("[data-size]", modal).forEach((btn) => btn.setAttribute("aria-pressed", btn === target));
      return;
    }

    if (d.quick) {
      quick(d.quick);
      return;
    }

    if (d.cat) {
      e.preventDefault();
      searchQuery = "";
      searchInput.value = "";
      open("catalogue", { cat: d.cat });
      return;
    }

    if (d.chip) {
      setCat(d.chip);
      renderSheet();
      return;
    }

    if (d.reset !== undefined) {
      searchQuery = "";
      searchInput.value = "";
      setCat("All");
      renderSheet();
      searchInput.focus();
      return;
    }

    if (d.tabbtn) {
      setTab(d.tabbtn);
      return;
    }

    if (d.qty) {
      const [idx, delta] = d.qty.split(",").map(Number);
      bag[idx].qty += delta;
      if (bag[idx].qty < 1) bag.splice(idx, 1);
      store.set("bag", bag);
      syncCounts();
      renderBag();
      return;
    }

    if (d.rm) {
      bag.splice(Number(d.rm), 1);
      store.set("bag", bag);
      syncCounts();
      renderBag();
      return;
    }

    if (d.checkout !== undefined) {
      toast("This is a concept store — checkout is not connected.");
      return;
    }

    if (d.toast) {
      toast(d.toast);
      return;
    }

    if (d.open) {
      open(d.open, {
        tab: d.tab,
        focus: d.focusSearch !== undefined,
        cat: d.open === "catalogue" && !openEl ? "All" : undefined
      });
      return;
    }

    if (d.close !== undefined) {
      const href = target.getAttribute("href");
      close();
      if (href && href.startsWith("#")) {
        e.preventDefault();
        setTimeout(() => scrollToEl($(href)), 80);
      }
    }
  });

  // Smooth anchor links
  $$('a[href^="#"]:not([data-cat]):not([data-close]):not(.scroll-cue)').forEach((link) => {
    link.addEventListener("click", (e) => {
      const href = link.getAttribute("href");
      const el = href.length > 1 && $(href);
      if (el) {
        e.preventDefault();
        scrollToEl(el.id === "top" ? 0 : el);
      }
    });
  });

  // Menu preview image swap
  const previewImg = $(".menu__pv img");
  $$(".menu a[data-img]").forEach((link) => {
    const swap = () => {
      if (previewImg.getAttribute("src") === link.dataset.img) return;
      previewImg.classList.add("out");
      setTimeout(() => {
        previewImg.src = link.dataset.img;
        previewImg.classList.remove("out");
      }, 220);
    };
    link.addEventListener("pointerenter", swap);
    link.addEventListener("focus", swap);
  });

  // Newsletter form (if present)
  const newsForm = $(".news");
  if (newsForm) {
    newsForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = $("input", newsForm);
      const msg = $(".news__msg", newsForm);
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
      newsForm.classList.toggle("err", !ok);
      msg.textContent = ok ? "Thank you — you are on the list." : "Please enter a valid email address.";
      if (ok) input.value = "";
      else input.focus();
    });
  }

  // Custom cursor & card parallax on fine-pointer devices
  if (finePointer && !reduceMotion) {
    const cursor = $(".cursor");
    document.addEventListener(
      "pointermove",
      (e) => {
        cursor.style.setProperty("--cx", e.clientX + "px");
        cursor.style.setProperty("--cy", e.clientY + "px");

        const tile = e.target.closest(".tile");
        const cardImg = e.target.closest(".card__img");
        cursor.classList.toggle("on", !!tile || (!!cardImg && !e.target.closest(".card__add")));

        if (tile) {
          const r = tile.getBoundingClientRect();
          tile.style.setProperty("--mx", ((e.clientX - r.left) / r.width) * 100 + "%");
          tile.style.setProperty("--my", ((e.clientY - r.top) / r.height) * 100 + "%");
        }

        if (cardImg) {
          const r = cardImg.getBoundingClientRect();
          const cardEl = cardImg.closest(".card");
          cardEl.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5) * -18 + "px");
          cardEl.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5) * -18 + "px");
        }
      },
      { passive: true }
    );
    document.addEventListener("pointerleave", () => cursor.classList.remove("on"));
  }

  window.AUREA = { lenis, toast, addToBag, scrollToEl, METALS, inr: formatInr };
  syncCounts();
  renderBag();
})();
