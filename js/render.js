import { labelFor } from "./categories.js";

function buildCategoryTag(slug) {
  const tag = document.createElement("span");
  tag.className = "cat-tag";
  // Drives the per-category accent colour in CSS.
  tag.dataset.category = slug;
  tag.textContent = labelFor(slug);
  return tag;
}

// A joke's first category is its main one. It colours the card and stands in
// for the rest wherever there's only room to show one.
const mainCategory = (joke) => joke.categories[0];

// One tag per category, main first. Used in the detail view, where there's
// room to say a joke is both a pun and an animal joke.
function buildCategoryTags(joke) {
  const wrap = document.createElement("div");
  wrap.className = "cat-tags";
  for (const slug of joke.categories) wrap.appendChild(buildCategoryTag(slug));
  return wrap;
}

// Grid card. /jokes only returns id, category and the assembled `joke` string,
// so there's no setup/punchline to hold back here -- the reveal lives in the
// detail view, which fetches the full joke by id.
export function buildJokeCard(joke, { onClick } = {}) {
  const card = document.createElement(onClick ? "button" : "div");
  card.className = "joke-card";
  card.dataset.category = mainCategory(joke);
  if (onClick) {
    card.type = "button";
    card.addEventListener("click", () => onClick(joke));
  }

  // Main category only: a 240px card with three tags on it gets busy, and the
  // full list is one click away in the detail view.
  card.appendChild(buildCategoryTag(mainCategory(joke)));

  const text = document.createElement("p");
  text.className = "joke-card-text";
  text.textContent = joke.joke;
  card.appendChild(text);

  return card;
}

// The main event: setup first, punchline behind a button. A joke you can read
// the end of at a glance isn't a joke, so the punchline starts hidden and the
// button is a real <button> with aria-expanded -- keyboard and screen readers
// get the same two-beat delivery as a mouse.
export function buildJokeDetail(joke) {
  const wrap = document.createElement("div");
  wrap.className = "joke-detail";
  wrap.dataset.category = mainCategory(joke);

  wrap.appendChild(buildCategoryTags(joke));

  // `setup` is null for one-liners, which have nothing to build up to -- show
  // the whole thing and skip the reveal rather than hiding the only line.
  if (!joke.setup) {
    const line = document.createElement("p");
    line.className = "joke-setup";
    line.textContent = joke.joke;
    wrap.appendChild(line);
    wrap.appendChild(buildCopyButton(joke));
    return wrap;
  }

  const setup = document.createElement("p");
  setup.className = "joke-setup";
  setup.textContent = joke.setup;
  wrap.appendChild(setup);

  const punchline = document.createElement("p");
  punchline.className = "joke-punchline";
  punchline.textContent = joke.punchline;
  punchline.hidden = true;
  punchline.id = `punchline-${joke.id}`;

  const reveal = document.createElement("button");
  reveal.type = "button";
  reveal.className = "reveal-btn";
  reveal.textContent = "…punchline?";
  reveal.setAttribute("aria-expanded", "false");
  reveal.setAttribute("aria-controls", punchline.id);
  reveal.addEventListener("click", () => {
    punchline.hidden = false;
    reveal.setAttribute("aria-expanded", "true");
    reveal.remove();
    // Focus follows the removed button's content so keyboard users aren't
    // dumped back at the top of the document when the trigger disappears.
    punchline.tabIndex = -1;
    punchline.focus();
  });

  wrap.appendChild(reveal);
  wrap.appendChild(punchline);
  wrap.appendChild(buildCopyButton(joke));

  return wrap;
}

// Copies the assembled `joke` string, not setup/punchline separately -- what
// you paste into a text message should read as one line.
function buildCopyButton(joke) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy-joke-btn";
  button.textContent = "Copy joke";

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(joke.joke);
      button.textContent = "Copied!";
    } catch {
      // Needs a secure context, and Safari can still refuse it.
      button.textContent = "Couldn't copy";
    }
    setTimeout(() => (button.textContent = "Copy joke"), 2000);
  });

  return button;
}

export function showError(container, err) {
  container.innerHTML = "";
  const banner = document.createElement("div");
  banner.className = "error-banner";
  banner.textContent = err?.message || "Something went wrong.";
  container.appendChild(banner);
}

export function clear(container) {
  container.innerHTML = "";
}

const modal = () => document.getElementById("joke-modal");
const modalBody = () => document.getElementById("modal-body");

export function openModal(contentEl) {
  const body = modalBody();
  body.innerHTML = "";
  body.appendChild(contentEl);
  modal().hidden = false;
  document.body.classList.add("modal-open");
}

export function closeModal() {
  modal().hidden = true;
  modalBody().innerHTML = "";
  document.body.classList.remove("modal-open");
}

export function initModal() {
  const overlay = modal();
  overlay.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !overlay.hidden) closeModal();
  });
}
