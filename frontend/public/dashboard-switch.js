(() => {
  const root = document.getElementById("root");
  const app = document.querySelector(".app");
  const observerTarget = root || app;
  if (!observerTarget) return;
  let observedSidebar;

  const getHeader = () =>
    root?.querySelector(".app .main > .topbar")
    || app?.querySelector(".main > .topbar");

  const updateMobileHeaderOffset = () => {
    const currentApp = root?.querySelector(".app") || app;
    const sidebar = currentApp?.querySelector(".sidebar");
    if (!currentApp || !sidebar) return;
    if (observedSidebar !== sidebar) {
      observedSidebar = sidebar;
      new ResizeObserver(updateMobileHeaderOffset).observe(sidebar);
    }
    const offset = window.innerWidth <= 680 ? sidebar.getBoundingClientRect().height : 0;
    currentApp.style.setProperty("--pc-mobile-sidebar-height", `${Math.ceil(offset)}px`);
  };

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
    const header = getHeader();
    if (!header) return;

    let actions = header.querySelector(".topbar-actions");
    if (!actions) {
      actions = document.createElement("div");
      actions.className = "topbar-actions";
      Array.from(header.children).slice(1).forEach((child) => actions.appendChild(child));
      header.appendChild(actions);
    }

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

  new MutationObserver(() => {
    addSwitchLink();
    updateMobileHeaderOffset();
  }).observe(observerTarget, { childList: true, subtree: true });
  window.addEventListener("resize", updateMobileHeaderOffset);
  addSwitchLink();
  updateMobileHeaderOffset();
})();
