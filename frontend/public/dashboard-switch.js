(() => {
  const root = document.getElementById("root");
  if (!root) return;

  const platformLabel = (label, current) => {
    const element = document.createElement("span");
    element.className = `dashboard-toggle-label${current ? " is-current" : ""}`;
    if (current) {
      element.setAttribute("aria-current", "page");
    }
    element.textContent = label;
    return element;
  };

  const addSwitchLink = () => {
    const header = root.querySelector(".app .main > .topbar");
    const actions = header?.querySelector(".topbar-actions");
    if (!header || !actions) return;

    let toggle = header.querySelector("[data-switch-dashboard]");
    if (!toggle) {
      toggle = document.createElement("div");
      toggle.className = "dashboard-toggle";
      toggle.dataset.switchDashboard = "true";
      toggle.setAttribute("role", "group");
      toggle.setAttribute("aria-label", "Switch dashboard");

      const pageCrew = platformLabel("PageCrew", true);

      const control = document.createElement("button");
      control.type = "button";
      control.className = "dashboard-toggle-control";
      control.setAttribute("role", "switch");
      control.setAttribute("aria-checked", "false");
      control.setAttribute("aria-label", "Switch from PageCrew to PushDesk");
      control.appendChild(document.createElement("span")).className = "dashboard-toggle-thumb";
      control.addEventListener("click", () => window.location.assign("/push-notification.html"));

      const pushDesk = platformLabel("PushDesk", false);
      toggle.append(pageCrew, control, pushDesk);
    }

    let center = header.querySelector(".topbar-center");
    if (!center) {
      center = document.createElement("div");
      center.className = "topbar-center";
      header.insertBefore(center, actions);
    }
    if (toggle.parentElement !== center) center.appendChild(toggle);
  };

  new MutationObserver(addSwitchLink).observe(root, { childList: true, subtree: true });
  addSwitchLink();
})();
