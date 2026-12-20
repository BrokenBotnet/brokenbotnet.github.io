(() => {
  const root = document.documentElement;
  root.classList.add("js");
  const themes = [...document.querySelectorAll("meta[name='site-theme']")];
  let selected = root.dataset.defaultTheme || "brokenbotnet";
  root.dataset.background = "on";
  try {
    const choice = localStorage.getItem("brokenbotnet:color-theme");
    if (choice === "system") {
      root.dataset.system = "on";
      if (window.matchMedia("(prefers-color-scheme: light)").matches) selected = "daylight";
    } else if (themes.some(theme => theme.content === choice)) selected = choice;
    if (localStorage.getItem("brokenbotnet:background") === "off") root.dataset.background = "off";
    for (const key of ["reduceMotion", "narrow"]) {
      if (localStorage.getItem("brokenbotnet:" + key) === "on") root.dataset[key] = "on";
    }
    if (localStorage.getItem("brokenbotnet:layout") === "list") root.dataset.layout = "list";
  } catch {}
  root.dataset.theme = selected;
  const theme = themes.find(item => item.content === selected);
  if (theme) {
    document.querySelector("meta[name='theme-color']").content = theme.dataset.color;
    document.querySelector("meta[name='color-scheme']").content = theme.dataset.scheme;
  }
})();
