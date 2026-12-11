// Avatar palettes drawn from the Senegal flag + neutrals. Full class strings
// so Tailwind's content scanner picks them up.
const AVATAR_STYLES = [
  "bg-accent/15 text-accent",
  "bg-sun/20 text-sun",
  "bg-flame/15 text-flame",
  "bg-fg/10 text-fg",
];

const CATEGORY_LABELS = {
  dev: "Development",
  others: "Other tech",
};

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h);
}

export function getInitials(name) {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

/** Appends `text` to `parent`, wrapping occurrences of `query` in <mark>. */
function appendHighlighted(parent, text, query) {
  if (!query) {
    parent.textContent = text;
    return;
  }
  const lower = text.toLowerCase();
  let i = 0;
  let idx;
  while ((idx = lower.indexOf(query, i)) !== -1) {
    if (idx > i) parent.append(text.slice(i, idx));
    const mark = document.createElement("mark");
    mark.textContent = text.slice(idx, idx + query.length);
    parent.append(mark);
    i = idx + query.length;
  }
  if (i < text.length) parent.append(text.slice(i));
}

/**
 * @param {{name: string, url: string, category: "dev"|"others", index: number}} channel
 * @param {{query?: string, delay?: number}} options
 */
export function createChannelCard(channel, { query = "", delay = 0 } = {}) {
  const card = document.createElement("a");
  card.href = channel.url;
  card.target = "_blank";
  card.rel = "noopener noreferrer";
  card.className = "card group rise";
  card.style.animationDelay = `${delay}ms`;
  card.setAttribute("aria-label", `${channel.name} — open on YouTube`);

  // Top row: avatar + index
  const top = document.createElement("div");
  top.className = "flex items-start justify-between";

  const avatar = document.createElement("span");
  avatar.className = `avatar ${AVATAR_STYLES[hash(channel.name) % AVATAR_STYLES.length]}`;
  avatar.setAttribute("aria-hidden", "true");
  avatar.textContent = getInitials(channel.name);

  const index = document.createElement("span");
  index.className = "font-mono text-[11px] text-muted";
  index.textContent = `№ ${String(channel.index).padStart(3, "0")}`;

  top.append(avatar, index);

  // Name
  const title = document.createElement("h3");
  title.className =
    "font-display text-[1.35rem] font-medium leading-tight tracking-tight";
  appendHighlighted(title, channel.name, query);

  // Bottom row: category + arrow
  const bottom = document.createElement("div");
  bottom.className = "flex items-center justify-between";

  const category = document.createElement("span");
  category.className = "eyebrow flex items-center gap-2";
  const dot = document.createElement("span");
  dot.className = `h-1.5 w-1.5 rounded-full ${
    channel.category === "dev" ? "bg-accent" : "bg-sun"
  }`;
  category.append(dot, CATEGORY_LABELS[channel.category]);

  const arrow = document.createElement("span");
  arrow.className =
    "card-arrow flex h-8 w-8 items-center justify-center rounded-full border border-line text-fg transition-all duration-300";
  arrow.innerHTML =
    '<svg class="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7M8 7h9v9"/></svg>';

  bottom.append(category, arrow);

  const body = document.createElement("div");
  body.className = "flex flex-col gap-5";
  body.append(top, title);

  card.append(body, bottom);
  return card;
}
