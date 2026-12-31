(() => {
  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const connectCities = art => {
    const links = art.querySelector(".project-art__connections");
    if (!links) return;

    const west = [], middle = [], east = [];
    for (const pin of art.querySelectorAll("#public-relay-cities use")) {
      const x = pin.x.baseVal.value, y = pin.y.baseVal.value;
      const region = x < 240 ? west : x < 350 ? middle : east;
      region.push({ x, y });
    }
    const pick = region => region.splice(Math.floor(Math.random() * region.length), 1)[0];
    const connect = (a, b, delay) => {
      const path = document.createElementNS(art.namespaceURI, "path");
      const bend = .18 + Math.random() * .2;
      const cx = (a.x + b.x) / 2 + Math.sign(b.x - a.x) * (b.y - a.y) * bend;
      const cy = Math.max(8, (a.y + b.y) / 2 - Math.abs(b.x - a.x) * bend);
      path.setAttribute("d", `M${a.x} ${a.y}Q${cx} ${cy} ${b.x} ${b.y}`);
      path.setAttribute("opacity", "0");
      path.style.setProperty("--start", delay + "s");
      links.append(path);
    };
    links.replaceChildren();
    for (let i = 0; i < 3 && west.length && middle.length && east.length; i++) {
      const route = [pick(west), pick(middle), pick(east)];
      if (Math.random() < .5) route.reverse();
      const start = i * .42 + Math.random() * .1;
      connect(route[0], route[1], start);
      connect(route[1], route[2], start + .45);
    }
  };
  document.querySelectorAll(".project-art").forEach(art => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "project-play";
    const name = art.closest(".project-card").querySelector("h3").textContent;
    button.setAttribute("aria-label", art.closest(".project-card").dataset.playLabel || ("Play " + name + " illustration"));
    art.replaceWith(button);
    button.append(art);

    const syncMotion = () => {
      button.disabled = reducedMotion.matches || root.dataset.reduceMotion === "on";
    };
    reducedMotion.addEventListener("change", syncMotion);
    document.addEventListener("brokenbotnet:background-change", syncMotion);
    syncMotion();

    const play = async () => {
      if (button.disabled || button.hasAttribute("aria-disabled")) return;
      button.setAttribute("aria-disabled", "true");
      connectCities(art);
      art.classList.add("is-playing");
      const animations = art.getAnimations({ subtree: true });
      await Promise.allSettled(animations.map(animation => animation.finished));
      art.classList.remove("is-playing");
      setTimeout(() => button.removeAttribute("aria-disabled"), 2000);
    };
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse") play();
    });
    button.addEventListener("click", play);
  });
  const dock = document.querySelector(".quick-nav");
  if (!dock) return;
  const finder = document.querySelector(".finder");
  const query = finder.querySelector("input");
  const status = finder.querySelector('[role="status"]');
  const normalize = value => value.normalize("NFKC").toLocaleLowerCase(document.documentElement.lang || "en-GB").trim();
  const results = [...finder.querySelectorAll("a")].map(link => ({
    link, text: normalize(link.textContent + " " + link.dataset.keywords)
  }));
  const filter = () => {
    const terms = normalize(query.value).split(/\s+/);
    let count = 0;
    for (const { link, text } of results) {
      link.hidden = !terms.every(term => text.includes(term));
      if (!link.hidden) count++;
    }
    status.textContent = count ? (count === 1 ? status.dataset.one : status.dataset.many).replace("{count}", new Intl.NumberFormat(document.documentElement.lang || "en-GB").format(count)) : status.dataset.empty;
  };
  const openSearch = () => {
    filter();
    finder.showModal();
    query.select();
  };
  dock.querySelector("[data-open-search]").addEventListener("click", openSearch);
  query.addEventListener("input", filter);
  query.addEventListener("keydown", event => {
    if (event.key === "Enter") finder.querySelector("a:not([hidden])")?.click();
    if (event.key === "ArrowDown") {
      event.preventDefault();
      finder.querySelector("a:not([hidden])")?.focus();
    }
  });
  document.querySelectorAll(".finder").forEach(dialog => {
    dialog.querySelector("button").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", event => {
      if (event.target.closest("a")) dialog.close();
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
    });
  });
  const outline = document.querySelector(".outline");
  if (outline) {
    const list = outline.querySelector(".outline-links");
    for (const target of document.querySelectorAll("#contents nav a")) {
      const link = document.createElement("a");
      link.href = target.hash;
      link.textContent = target.textContent;
      list.append(link);
    }
    dock.querySelector("[data-open-contents]").addEventListener("click", () => outline.showModal());
  }
  const focusMode = enabled => {
    const top = document.querySelector(".post")?.getBoundingClientRect().top;
    const anchor = [...document.querySelectorAll(".e-content > *")].find(el => el.getBoundingClientRect().bottom > 0);
    const before = anchor?.getBoundingClientRect().top;
    if (enabled) root.dataset.focusMode = "on";
    else delete root.dataset.focusMode;
    document.querySelectorAll("[data-focus-mode]").forEach(button => button.setAttribute("aria-pressed", String(enabled)));
    document.dispatchEvent(new CustomEvent("brokenbotnet:background-change"));
    if (anchor && top < 0) window.scrollBy({top: anchor.getBoundingClientRect().top - before, behavior: "instant"});
  };
  document.querySelectorAll("[data-focus-mode]").forEach(button => button.addEventListener("click", () => focusMode(!root.dataset.focusMode)));
  document.addEventListener("keydown", event => {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing ||
        event.target.isContentEditable || event.target.closest("input,textarea,select") || document.querySelector("dialog[open]")) return;
    if (event.key === "/" && !event.repeat) {
      event.preventDefault();
      openSearch();
    }
    if (event.key === "Escape" && root.dataset.focusMode) focusMode(false);
  });
  const sections = [...dock.querySelectorAll('a[href^="#"]')].map(link => [link,document.querySelector(link.hash)]);
  if (sections.length) {
    let pending = false;
    const update = () => {
      pending = false;
      const active = sections.filter(([, section]) => section.getBoundingClientRect().top <= innerHeight * 0.33).at(-1);
      for (const [link] of sections) {
        if (active?.[0] === link) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    };
    const queue = () => {
      if (!pending) requestAnimationFrame(update);
      pending = true;
    };
    addEventListener("scroll", queue, {passive:true});
    addEventListener("resize", queue);
    addEventListener("load", queue);
    update();
  }
})();
