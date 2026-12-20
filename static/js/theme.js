(() => {
  const root = document.documentElement;
  const light = window.matchMedia("(prefers-color-scheme: light)");
  const themes = new Map([...document.querySelectorAll("meta[name='site-theme']")]
    .map(item => [item.content, item.dataset]));
  const defaultTheme = root.dataset.defaultTheme || "brokenbotnet";
  const picker = document.querySelector("[data-theme-switcher]");
  const prefix = "brokenbotnet:";
  const toggles = { "background-relays": "background", "reduce-motion": "reduceMotion", "narrow-reading": "narrow" };
  const syncToggle = (name, checked) => {
    const input = picker.querySelector('input[name="' + name + '"]');
    if (input) input.checked = checked;
  };
  function apply(key, value) {
    if (key === "color-theme") {
      const system = value === "system";
      const selected = system && light.matches ? "daylight" : themes.has(value) ? value : defaultTheme;
      const theme = themes.get(selected);
      root.dataset.system = system ? "on" : "off";
      root.dataset.theme = selected;
      syncToggle("system-theme", system);
      picker.querySelector("summary").setAttribute("aria-label", `Change color theme. Current theme: ${theme.label}`);
      picker.querySelectorAll("input[name='color-theme']").forEach(input => {
        input.checked = input.value === selected;
      });
      document.querySelector("meta[name='theme-color']").content = theme.color;
      document.querySelector("meta[name='color-scheme']").content = theme.scheme;
      document.dispatchEvent(new CustomEvent("brokenbotnet:theme-change"));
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
      if (key !== "narrow") document.dispatchEvent(new CustomEvent("brokenbotnet:background-change"));
    }
  }
  function save(key, value) {
    apply(key, value);
    try { localStorage.setItem(prefix + key, value); } catch {}
  }
  picker.addEventListener("change", ({ target }) => {
    if (!(target instanceof HTMLInputElement)) return;
    if (target.name === "color-theme" && themes.has(target.value)) save("color-theme", target.value);
    else if (target.name === "system-theme") save("color-theme", target.checked ? "system" : root.dataset.theme);
    else if (Object.hasOwn(toggles, target.name)) save(toggles[target.name], target.checked ? "on" : "off");
  });
  document.querySelectorAll(".view-options input").forEach(input => {
    input.addEventListener("change", () => save("layout", input.value));
  });
  picker.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    picker.open = false;
    picker.querySelector("summary").focus();
  });
  document.addEventListener("click", event => { if (!picker.contains(event.target)) picker.open = false; });
  light.addEventListener("change", () => { if (root.dataset.system === "on") apply("color-theme", "system"); });
  const keys = ["color-theme", "layout", ...Object.values(toggles)];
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
