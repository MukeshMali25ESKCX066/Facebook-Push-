(() => {
  const appRoot = document.getElementById("root");
  if (!appRoot) return;

  const storageKey = "pagecrew-dashboard-theme";
  const html = document.documentElement;
  let theme = localStorage.getItem(storageKey) === "light" ? "light" : "dark";

  const applyTheme = () => {
    html.dataset.pagecrewTheme = theme;
    localStorage.setItem(storageKey, theme);

    const button = appRoot.querySelector("[data-pagecrew-theme-toggle]");
    if (!button) return;
    button.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    button.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} theme`);
    button.setAttribute("aria-pressed", String(theme === "light"));
  };

  const installToggle = () => {
    const actions = appRoot.querySelector(".app .main > .topbar .topbar-actions");
    if (!actions || actions.querySelector("[data-pagecrew-theme-toggle]")) return;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "pc-dashboard-theme-toggle";
    button.dataset.pagecrewThemeToggle = "true";
    button.addEventListener("click", () => {
      theme = theme === "dark" ? "light" : "dark";
      applyTheme();
    });

    actions.appendChild(button);
    applyTheme();
  };

  applyTheme();
  new MutationObserver(installToggle).observe(appRoot, { childList: true, subtree: true });
  installToggle();
})();
