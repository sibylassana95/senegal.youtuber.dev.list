import { createChannelCard } from "../components/card.js";

const PAGE_SIZE = 12;

/**
 * Directory controller: category filter + search + "load more".
 * All state lives here; every change re-renders the grid from scratch.
 */
export function setupDirectory(channels) {
  // Flatten into one list, sorted A→Z, with a stable display index.
  const all = [
    ...channels.dev.map((c) => ({ ...c, category: "dev" })),
    ...channels.others.map((c) => ({ ...c, category: "others" })),
  ]
    .sort((a, b) => a.name.localeCompare(b.name, "en", { sensitivity: "base" }))
    .map((c, i) => ({ ...c, index: i + 1 }));

  const counts = {
    all: all.length,
    dev: channels.dev.length,
    others: channels.others.length,
  };

  const el = {
    grid: document.getElementById("channelGrid"),
    search: document.getElementById("searchInput"),
    tabs: document.querySelectorAll("#filterTabs [data-filter]"),
    loadMore: document.getElementById("loadMore"),
    loadMoreCount: document.getElementById("loadMoreCount"),
    resultCount: document.getElementById("resultCount"),
    empty: document.getElementById("emptyState"),
    emptyQuery: document.getElementById("emptyQuery"),
  };

  const state = { filter: "all", query: "", visible: PAGE_SIZE };

  // Static counters (hero stats + tab badges)
  document.querySelectorAll("[data-stat]").forEach((node) => {
    node.textContent = counts[node.dataset.stat === "total" ? "all" : node.dataset.stat];
  });
  document.querySelectorAll("[data-count]").forEach((node) => {
    node.textContent = counts[node.dataset.count];
  });

  function filtered() {
    return all.filter(
      (c) =>
        (state.filter === "all" || c.category === state.filter) &&
        (!state.query || c.name.toLowerCase().includes(state.query))
    );
  }

  function render({ appendFrom = 0 } = {}) {
    const list = filtered();
    const shown = list.slice(0, state.visible);

    if (appendFrom === 0) el.grid.replaceChildren();
    const frag = document.createDocumentFragment();
    shown.slice(appendFrom).forEach((channel, i) => {
      frag.append(
        createChannelCard(channel, { query: state.query, delay: Math.min(i, 12) * 35 })
      );
    });
    el.grid.append(frag);

    const remaining = list.length - shown.length;
    el.loadMore.classList.toggle("hidden", remaining <= 0);
    el.loadMoreCount.textContent = `(${remaining})`;

    el.empty.classList.toggle("hidden", list.length > 0);
    el.emptyQuery.textContent = state.query;

    el.resultCount.textContent =
      list.length === 0
        ? "0 channels"
        : `Showing ${shown.length} of ${list.length} channel${list.length > 1 ? "s" : ""}`;
  }

  function reset() {
    state.visible = PAGE_SIZE;
    render();
  }

  // Tabs (with arrow-key navigation)
  el.tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => {
      state.filter = tab.dataset.filter;
      el.tabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      reset();
    });
    tab.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const next = el.tabs[(i + (e.key === "ArrowRight" ? 1 : -1) + el.tabs.length) % el.tabs.length];
      next.focus();
      next.click();
    });
  });

  // Search (debounced)
  let timer;
  el.search.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      state.query = el.search.value.trim().toLowerCase();
      reset();
    }, 150);
  });
  el.search.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      el.search.value = "";
      state.query = "";
      reset();
    }
  });

  // "/" focuses search from anywhere
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
    if (e.key === "/" && !typing) {
      e.preventDefault();
      el.search.focus();
    }
  });

  el.loadMore.addEventListener("click", () => {
    const from = state.visible;
    state.visible += PAGE_SIZE;
    render({ appendFrom: from });
  });

  render();
}
