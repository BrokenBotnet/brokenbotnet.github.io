(() => {
  const root = document.documentElement;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const themes = new Map([...document.querySelectorAll("meta[name='site-theme']")]
    .map(item => [item.content, item.dataset]));
  const defaultTheme = root.dataset.defaultTheme || "brokenbotnet";
  const picker = document.querySelector("[data-theme-switcher]");
  const accents = [...picker.querySelectorAll("input[name='accent']")];
  const typefaces = [...picker.querySelectorAll("input[name='typeface']")];
  const prefix = "brokenbotnet:";
  const toggles = { "background-relays": "background", "reduce-motion": "reduceMotion", "narrow-reading": "narrow", scanlines: "scanlines" };
  const syncToggle = (name, checked) => {
    const input = picker.querySelector('input[name="' + name + '"]');
    if (input) input.checked = checked;
  };
  let committed = defaultTheme;
  let previewTimer;
  function paint(selected) {
    if (root.dataset.theme === selected) return;
    root.dataset.theme = selected;
    document.dispatchEvent(new CustomEvent("brokenbotnet:theme-change"));
  }
  function endPreview() {
    clearTimeout(previewTimer);
    paint(committed);
  }
  picker.addEventListener("pointerover", event => {
    if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover)").matches) return;
    const input = event.target.closest("label")?.querySelector("input[name='color-theme']");
    if (!input || input.checked || input.closest("label").contains(event.relatedTarget)) return;
    const id = input.value === "system" ? (light.matches ? "daylight" : defaultTheme) : input.value;
    clearTimeout(previewTimer);
    if (themes.has(id)) previewTimer = setTimeout(() => paint(id), 150);
  });
  picker.addEventListener("pointerout", event => {
    const label = event.target.closest("label");
    if (label && !label.contains(event.relatedTarget)) endPreview();
  });
  picker.addEventListener("toggle", () => { if (!picker.open) endPreview(); });
  window.addEventListener("blur", endPreview);
  function apply(key, value) {
    if (key === "color-theme") {
      const system = value === "system";
      const selected = system && light.matches ? "daylight" : themes.has(value) ? value : defaultTheme;
      const theme = themes.get(selected);
      root.dataset.system = system ? "on" : "off";
      committed = selected;
      endPreview();
      picker.querySelector("summary").setAttribute("aria-label", (root.dataset.uiCurrentTheme || "Change color theme. Current theme: {theme}").replace("{theme}", theme.label));
      picker.querySelectorAll("input[name='color-theme']").forEach(input => {
        input.checked = input.value === (system ? "system" : selected);
      });
      document.querySelector("meta[name='theme-color']").content = theme.color;
      document.querySelector("meta[name='color-scheme']").content = theme.scheme;
    } else if (key === "accent") {
      root.dataset.accent = accents.some(input => input.value === value) ? value : "default";
      accents.forEach(input => { input.checked = input.value === root.dataset.accent; });
    } else if (key === "typeface") {
      root.dataset.typeface = typefaces.some(input => input.value === value) ? value : "theme";
      typefaces.forEach(input => { input.checked = input.value === root.dataset.typeface; });
    } else if (key === "layout") {
      root.dataset.layout = value === "list" ? "list" : "gallery";
      document.querySelectorAll(".view-options input").forEach(input => {
        input.checked = input.value === root.dataset.layout;
      });
    } else {
      const enabled = key === "background" ? value !== "off" : value === "on";
      root.dataset[key] = enabled ? "on" : "off";
      const name = Object.keys(toggles).find(name => toggles[name] === key);
      syncToggle(name, enabled);
      if (key === "background" || key === "reduceMotion") document.dispatchEvent(new CustomEvent("brokenbotnet:background-change"));
    }
  }
  function save(key, value) {
    apply(key, value);
    try { localStorage.setItem(prefix + key, value); } catch {}
  }
  picker.addEventListener("change", ({ target }) => {
    if (!(target instanceof HTMLInputElement)) return;
    if (target.name === "color-theme" && (themes.has(target.value) || target.value === "system")) save("color-theme", target.value);
    else if (target.name === "accent" || target.name === "typeface") save(target.name, target.value);
    else if (Object.hasOwn(toggles, target.name)) save(toggles[target.name], target.checked ? "on" : "off");
  });
  picker.querySelector("[data-reset-colors]").addEventListener("click", () => {
    save("color-theme", defaultTheme);
    save("accent", "default");
  });
  document.querySelectorAll(".view-options input").forEach(input => {
    input.addEventListener("change", () => save("layout", input.value));
  });
  picker.addEventListener("keydown", event => {
    endPreview();
    if (event.key !== "Escape") return;
    picker.open = false;
    picker.querySelector("summary").focus();
  });
  document.addEventListener("click", event => { if (!picker.contains(event.target)) picker.open = false; });
  const languages = document.querySelector(".language-picker");
  if (languages) {
    languages.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !languages.open) return;
      languages.open = false;
      languages.querySelector("summary").focus();
    });
    document.addEventListener("click", event => { if (!languages.contains(event.target)) languages.open = false; });
  }
  light.addEventListener("change", () => { if (root.dataset.system === "on") apply("color-theme", "system"); });
  const keys = ["color-theme", "accent", "typeface", "layout", ...Object.values(toggles)];
  const restore = () => {
    for (const key of keys) {
      let value = key === "color-theme" ? (root.dataset.system === "on" ? "system" : root.dataset.theme) : root.dataset[key];
      try { value = localStorage.getItem(prefix + key); } catch {}
      apply(key, value);
    }
  };
  window.addEventListener("storage", event => {
    if (event.key === null) keys.forEach(key => apply(key, null));
    else if (keys.some(key => prefix + key === event.key)) apply(event.key.slice(prefix.length), event.newValue);
  });
  window.addEventListener("pageshow", restore);
  restore();
})();
