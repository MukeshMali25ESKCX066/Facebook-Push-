(() => {
  const root = document.getElementById("root");
  const app = document.querySelector(".app");
  const observerTarget = root || app;
  if (!observerTarget) return;

  const storageKey = "pagecrew.theme";
  const svgNamespace = "http://www.w3.org/2000/svg";

  const readTheme = () => {
    try {
      return window.localStorage.getItem(storageKey) === "dark" ? "dark" : "light";
    } catch (error) {
      console.error("PageCrew theme preference could not be read.", error);
      return "light";
    }
  };

  const createMoonIcon = () => {
    const icon = document.createElementNS(svgNamespace, "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("d", "M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z");
    icon.append(path);
    return icon;
  };

  const applyTheme = (theme, button) => {
    document.documentElement.dataset.pagecrewTheme = theme;
    button.setAttribute("aria-pressed", String(theme === "dark"));
    button.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
    button.title = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  };

  const installToggle = () => {
    const actions = root?.querySelector(".app .main > .topbar .topbar-actions")
      || app?.querySelector(".main > .topbar .topbar-actions");
    if (!actions) return;

    let button = actions.querySelector(".pc-theme-toggle");
    if (!button) {
      button = document.createElement("button");
      button.className = "pc-theme-toggle";
      button.type = "button";
      button.append(createMoonIcon());
      button.addEventListener("click", () => {
        const theme = document.documentElement.dataset.pagecrewTheme === "dark" ? "light" : "dark";
        applyTheme(theme, button);
        try {
          window.localStorage.setItem(storageKey, theme);
          delete button.dataset.persistenceError;
        } catch (error) {
          button.dataset.persistenceError = "true";
          console.error("PageCrew theme preference could not be saved.", error);
        }
      });

      const notification = actions.querySelector(".pc-notification-wrap");
      const connect = actions.querySelector(".connect");
      actions.insertBefore(button, notification || connect || null);
    }

    const theme = document.documentElement.dataset.pagecrewTheme || readTheme();
    applyTheme(theme, button);
  };

  new MutationObserver(installToggle).observe(observerTarget, { childList: true, subtree: true });
  installToggle();
})();
