import { getRandomJoke, ApiError } from "./api.js";
import { loadCategories } from "./categories.js";
import { buildJokeDetail, showError, clear } from "./render.js";

export async function initRandomView() {
  const filterEl = document.getElementById("random-category-filter");
  const resultEl = document.getElementById("random-result");
  // One above the joke and one below it, so you can pull another without
  // scrolling past the punchline either way. Both do the same thing.
  const buttons = document.querySelectorAll(".random-btn");

  let categories = [];

  // Chip clicks fire a fetch each, so a fast sequence can have several in
  // flight. Only the newest is allowed to render, otherwise a slow earlier
  // response could land last and show a joke from the wrong filter.
  let latestRequest = 0;

  async function loadJoke() {
    const requestId = ++latestRequest;
    clear(resultEl);
    resultEl.classList.add("loading");
    try {
      const joke = await getRandomJoke(categories);
      if (requestId !== latestRequest) return;
      resultEl.classList.remove("loading");
      // A fresh detail element every time, so the punchline is hidden again
      // for each new joke rather than inheriting the last one's revealed state.
      resultEl.appendChild(buildJokeDetail(joke));
    } catch (err) {
      if (requestId !== latestRequest) return;
      resultEl.classList.remove("loading");
      showError(resultEl, err instanceof ApiError ? err : new ApiError(0, { message: String(err) }));
    }
  }

  for (const button of buttons) button.addEventListener("click", loadJoke);

  try {
    const { categories: list } = await loadCategories();
    clear(filterEl);
    for (const { slug, label, count } of list) {
      // Toggle chips rather than checkboxes: they're the loudest control on
      // the page, and a chip is a bigger tap target than a 13px box.
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "cat-chip";
      chip.dataset.category = slug;
      chip.setAttribute("aria-pressed", "false");
      chip.append(label);

      const countEl = document.createElement("span");
      countEl.className = "cat-chip-count";
      countEl.textContent = count;
      chip.appendChild(countEl);

      chip.addEventListener("click", () => {
        const next = chip.getAttribute("aria-pressed") !== "true";
        chip.setAttribute("aria-pressed", String(next));
        categories = [...filterEl.querySelectorAll('[aria-pressed="true"]')].map(
          (el) => el.dataset.category
        );
        loadJoke();
      });

      filterEl.appendChild(chip);
    }
  } catch (err) {
    showError(filterEl, err);
  }

  // Show a joke on arrival rather than making the button the price of entry.
  // Runs even if the category list failed to load -- unfiltered still works.
  loadJoke();
}
