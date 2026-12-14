(() => {
  const root = document.getElementById("root");
  if (!root) return;

  const makeElement = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };

  const requestJson = async (url, label) => {
    const response = await window.fetch(url, {
      cache: "no-store",
      credentials: "same-origin",
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error(`${label} could not be loaded (HTTP ${response.status}).`);
    }
    return response.json();
  };

  const getPageNames = async () => {
    const auth = await requestJson("/api/auth/me", "Connected accounts");
    const accounts = Array.isArray(auth.accounts) ? auth.accounts : [];
    const accountIds = new Set(
      accounts
        .map((account) => account && account.id)
        .filter((id) => typeof id === "string" && id.length > 0)
    );
    if (typeof auth.accountId === "string" && auth.accountId) accountIds.add(auth.accountId);

    const activeAccountId = window.localStorage.getItem("socialpilot.activeFacebookAccount");
    if (activeAccountId) accountIds.add(activeAccountId);

    if (accountIds.size === 0) {
      return { names: new Map(), warning: "No connected Facebook account is available." };
    }

    const results = await Promise.allSettled(
      [...accountIds].map((id) =>
        requestJson(`/api/pages?accountId=${encodeURIComponent(id)}`, "Connected Pages")
      )
    );
    const names = new Map();
    let failed = false;

    for (const result of results) {
      if (result.status !== "fulfilled") {
        failed = true;
        continue;
      }
      if (!Array.isArray(result.value)) continue;
      for (const page of result.value) {
        if (page && typeof page.id === "string" && typeof page.name === "string") {
          names.set(page.id, page.name);
        }
      }
    }

    return {
      names,
      warning: failed ? "Some connected Page names could not be loaded." : ""
    };
  };

  const getPostDate = (post) =>
    post.publishedAt || post.scheduledAt || post.createdAt || post.updatedAt || "";

  const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(date);
  };

  const isToday = (value, today) => {
    if (!value) return false;
    const date = new Date(value);
    return !Number.isNaN(date.getTime()) && date.toDateString() === today;
  };

  const statusDetails = (status) => {
    if (status === "published") return { label: "Published", className: "is-published" };
    if (status === "scheduled") return { label: "Scheduled", className: "is-scheduled" };
    if (status === "failed") return { label: "Failed", className: "is-failed" };
    if (status === "partial") return { label: "Partial", className: "is-failed" };
    return { label: "Pending", className: "" };
  };

  const createManageLink = (label, className) => {
    const link = makeElement("a", className, label);
    link.href = "#manage-posts";
    return link;
  };

  const createPanels = () => {
    const panels = makeElement("div", "pc-dashboard-panels");
    panels.setAttribute("aria-label", "Recent posts and today's activity");

    const postsPanel = makeElement("section", "pc-dashboard-panel pc-recent-posts");
    const postsHeader = makeElement("div", "pc-dashboard-panel-header");
    const postsTitle = makeElement("h3", "", "Recent Posts");
    postsHeader.append(postsTitle, createManageLink("View all", ""));
    const note = makeElement("p", "pc-dashboard-data-note");
    note.hidden = true;

    const viewport = makeElement("div", "pc-dashboard-table-viewport");
    const table = makeElement("table", "pc-dashboard-table");
    const head = makeElement("thead");
    const headingRow = makeElement("tr");
    for (const label of ["Post", "Page", "Status", "Published", "Actions"]) {
      headingRow.append(makeElement("th", "", label));
    }
    head.append(headingRow);
    const body = makeElement("tbody");
    const loadingRow = makeElement("tr");
    const loadingCell = makeElement("td", "pc-dashboard-empty", "Loading recent posts…");
    loadingCell.colSpan = 5;
    loadingRow.append(loadingCell);
    body.append(loadingRow);
    table.append(head, body);
    viewport.append(table);
    postsPanel.append(postsHeader, note, viewport);

    const activityPanel = makeElement("section", "pc-dashboard-panel pc-today-activity");
    const activityHeader = makeElement("div", "pc-dashboard-panel-header");
    activityHeader.append(makeElement("h3", "", "Today's Activity"));
    const activityList = makeElement("div", "pc-activity-list");
    activityList.setAttribute("aria-live", "polite");
    activityPanel.append(activityHeader, activityList);
    renderActivity(activityList, null, true);
    panels.append(postsPanel, activityPanel);

    return { panels, note, body, activityList };
  };

  const renderActivity = (container, posts, error) => {
    container.replaceChildren();
    const rows = [
      { key: "published", label: "Published Posts", icon: "✓", iconClass: "is-published" },
      { key: "scheduled", label: "Scheduled Posts", icon: "◷", iconClass: "" },
      { key: "failed", label: "Failed Posts", icon: "!", iconClass: "is-failed" }
    ];

    const today = new Date().toDateString();
    const counts = posts
      ? {
          published: posts.filter(
            (post) =>
              post.status === "published" &&
              isToday(post.publishedAt || post.updatedAt || post.scheduledAt, today)
          ).length,
          scheduled: posts.filter(
            (post) => post.status === "scheduled" && isToday(post.scheduledAt, today)
          ).length,
          failed: posts.filter(
            (post) =>
              post.status === "failed" &&
              isToday(post.updatedAt || post.scheduledAt, today)
          ).length
        }
      : null;

    for (const item of rows) {
      const row = makeElement("div", "pc-activity-row");
      row.append(makeElement("span", `pc-activity-icon ${item.iconClass}`, item.icon));
      row.append(makeElement("span", "pc-activity-label", item.label));
      row.append(
        makeElement("strong", "pc-activity-count", error ? "—" : String(counts[item.key]))
      );
      container.append(row);
    }
  };

  const renderPosts = (container, posts, pageNames, hasError) => {
    container.replaceChildren();
    if (hasError) {
      const row = makeElement("tr");
      const error = makeElement("td", "pc-dashboard-empty", "Recent posts could not be loaded.");
      error.colSpan = 5;
      row.append(error);
      container.append(row);
      return;
    }

    if (!posts.length) {
      const row = makeElement("tr");
      const empty = makeElement("td", "pc-dashboard-empty", "No recent posts yet.");
      empty.colSpan = 5;
      row.append(empty);
      container.append(row);
      return;
    }

    const recentPosts = [...posts]
      .sort((left, right) => new Date(getPostDate(right)).getTime() - new Date(getPostDate(left)).getTime())
      .slice(0, 5);

    for (const post of recentPosts) {
      const row = makeElement("tr");
      const postCell = makeElement("td");
      const preview = makeElement("div", "pc-post-preview");
      const thumbnail = makeElement("span", "pc-post-thumbnail");
      thumbnail.setAttribute("aria-hidden", "true");

      if (post.media && post.id) {
        const image = makeElement("img");
        image.src = `/api/posts/${encodeURIComponent(post.id)}/media`;
        image.alt = "";
        image.loading = "lazy";
        thumbnail.append(image);
      } else {
        thumbnail.textContent = "▤";
      }

      const caption = typeof post.content === "string" ? post.content.trim() : "";
      const captionPreview = makeElement(
        "span",
        "pc-post-caption",
        caption.length > 90 ? `${caption.slice(0, 87)}…` : caption || "Media post"
      );
      captionPreview.title = caption;
      preview.append(thumbnail, captionPreview);
      postCell.append(preview);

      const pageCell = makeElement("td");
      const page = makeElement("span", "pc-post-page");
      page.append(makeElement("span", "pc-post-platform", "f"));
      const pageIds = Array.isArray(post.pageIds)
        ? post.pageIds.filter((id) => typeof id === "string")
        : [];
      const firstPageName = pageIds.length ? pageNames.get(pageIds[0]) : "";
      const pageLabel = firstPageName
        ? `${firstPageName}${pageIds.length > 1 ? ` +${pageIds.length - 1}` : ""}`
        : "Page name unavailable";
      page.append(makeElement("span", "", pageLabel));
      pageCell.append(page);

      const status = statusDetails(post.status);
      const statusCell = makeElement("td");
      statusCell.append(makeElement("span", `pc-post-status ${status.className}`, status.label));

      const dateCell = makeElement("td");
      dateCell.append(makeElement("time", "pc-post-time", formatDate(getPostDate(post))));

      const actionsCell = makeElement("td");
      actionsCell.append(createManageLink("Manage", "pc-post-manage"));
      row.append(postCell, pageCell, statusCell, dateCell, actionsCell);
      container.append(row);
    }
  };

  const loadPanels = async (state, accountKey) => {
    const requestId = String(Number(state.panels.dataset.requestId || 0) + 1);
    state.panels.dataset.requestId = requestId;
    state.panels.dataset.accountKey = accountKey;
    state.note.hidden = true;

    const [postsResult, pagesResult] = await Promise.allSettled([
      requestJson("/api/posts", "Recent posts"),
      getPageNames()
    ]);

    if (!state.panels.isConnected || state.panels.dataset.requestId !== requestId) return;

    const posts =
      postsResult.status === "fulfilled" && Array.isArray(postsResult.value)
        ? postsResult.value
        : null;
    const pageNames =
      pagesResult.status === "fulfilled" ? pagesResult.value.names : new Map();
    const warnings = [];

    if (postsResult.status === "rejected") {
      warnings.push(postsResult.reason instanceof Error ? postsResult.reason.message : "Recent posts could not be loaded.");
    }
    if (pagesResult.status === "rejected") {
      warnings.push(pagesResult.reason instanceof Error ? pagesResult.reason.message : "Connected Page names could not be loaded.");
    } else if (pagesResult.value.warning) {
      warnings.push(pagesResult.value.warning);
    }

    if (warnings.length) {
      state.note.textContent = warnings.join(" ");
      state.note.hidden = false;
    }

    renderPosts(state.body, posts || [], pageNames, posts === null);
    renderActivity(state.activityList, posts, posts === null);
  };

  const mountDashboard = () => {
    const content = root.querySelector(".app .main .content");
    const welcome = content?.querySelector(".welcome");
    const stats = content?.querySelector(".stats");
    if (!content || !welcome || !stats) {
      root.querySelector(".pc-dashboard-panels")?.remove();
      return;
    }

    const welcomeCopy = welcome.firstElementChild;
    if (welcomeCopy && !welcomeCopy.querySelector(".pc-manage-pages-link")) {
      const managePages = makeElement("a", "pc-manage-pages-link", "Manage Pages");
      managePages.href = "#pages";
      welcomeCopy.append(managePages);
    }

    let state = content.querySelector(".pc-dashboard-panels")?.pcDashboardState;
    if (!state) {
      state = createPanels();
      state.panels.pcDashboardState = state;
      stats.insertAdjacentElement("afterend", state.panels);
    }

    const accountKey = window.localStorage.getItem("socialpilot.activeFacebookAccount") || "";
    if (state.panels.dataset.accountKey !== accountKey) {
      void loadPanels(state, accountKey);
    }
  };

  const observer = new MutationObserver(mountDashboard);
  observer.observe(root, { childList: true, subtree: true });
  mountDashboard();
})();
