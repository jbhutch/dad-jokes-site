import { getJokes } from "./api.js";
import { loadCategories } from "./categories.js";
import { buildJokeCard, showError, clear } from "./render.js";
import { showJokeDetail } from "./all.js";

// Jokes per category, so going back and forth between categories is instant.
const jokesBySlug = new Map();

const el = (id) => document.getElementById(id);

export async function initBrowseView() {
  const listEl = el("browse-categories");

  try {
    const { categories } = await loadCategories();
    clear(listEl);
    for (const { slug, label, count } of categories) {
      const link = document.createElement("a");
      link.className = "cat-card";
      link.dataset.category = slug;
      link.href = `#browse/${slug}`;

      const heading = document.createElement("h2");
      heading.textContent = label;
      link.appendChild(heading);

      const meta = document.createElement("p");
      meta.className = "cat-count";
      meta.textContent = `${count} jokes`;
      link.appendChild(meta);

      listEl.appendChild(link);
    }
  } catch (err) {
    showError(listEl, err);
  }
}

// Called by the router. An empty slug means the category list itself.
export async function showBrowseCategory(slug) {
  const listEl = el("browse-categories");
  const categoryView = el("browse-category-view");

  if (!slug) {
    listEl.hidden = false;
    categoryView.hidden = true;
    return;
  }

  listEl.hidden = true;
  categoryView.hidden = false;

  const titleEl = el("browse-category-title");
  const resultsEl = el("browse-results");

  // Label comes from /categories; fall back to the slug if that call failed.
  try {
    const { categories } = await loadCategories();
    titleEl.textContent = categories.find((c) => c.slug === slug)?.label ?? slug;
  } catch {
    titleEl.textContent = slug;
  }

  if (jokesBySlug.has(slug)) {
    renderJokes(resultsEl, jokesBySlug.get(slug));
    return;
  }

  clear(resultsEl);
  resultsEl.classList.add("loading");
  try {
    const { jokes } = await getJokes([slug]);
    jokesBySlug.set(slug, jokes);
    resultsEl.classList.remove("loading");
    // The user may have navigated away while this was in flight.
    if (el("browse-category-view").hidden) return;
    renderJokes(resultsEl, jokes);
  } catch (err) {
    resultsEl.classList.remove("loading");
    showError(resultsEl, err);
  }
}

function renderJokes(resultsEl, jokes) {
  clear(resultsEl);
  if (!jokes.length) {
    resultsEl.textContent = "No jokes in this category yet.";
    return;
  }
  for (const joke of jokes) {
    resultsEl.appendChild(buildJokeCard(joke, { onClick: showJokeDetail }));
  }
}
