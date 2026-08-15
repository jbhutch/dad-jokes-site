import { getJokes, getJokeById } from "./api.js";
import { buildJokeCard, buildJokeDetail, showError, clear, openModal } from "./render.js";

const BATCH_SIZE = 30;

let allJokes = [];
let renderedCount = 0;

export async function initAllView() {
  const gridEl = document.getElementById("all-grid");
  const loadMoreBtn = document.getElementById("all-load-more");

  loadMoreBtn.addEventListener("click", () => renderNextBatch(gridEl, loadMoreBtn));

  clear(gridEl);
  gridEl.classList.add("loading");
  try {
    const { jokes } = await getJokes();
    allJokes = jokes;
    gridEl.classList.remove("loading");
    renderedCount = 0;
    renderNextBatch(gridEl, loadMoreBtn);
  } catch (err) {
    gridEl.classList.remove("loading");
    showError(gridEl, err);
  }
}

function renderNextBatch(gridEl, loadMoreBtn) {
  const next = allJokes.slice(renderedCount, renderedCount + BATCH_SIZE);
  for (const joke of next) {
    gridEl.appendChild(buildJokeCard(joke, { onClick: showJokeDetail }));
  }
  renderedCount += next.length;
  loadMoreBtn.hidden = renderedCount >= allJokes.length;
}

// Cards come from /jokes, which omits setup and punchline, so the full joke is
// fetched by id to get the two halves the reveal needs.
export async function showJokeDetail(joke) {
  const loading = document.createElement("div");
  loading.className = "loading modal-loading";
  openModal(loading);

  try {
    const full = await getJokeById(joke.id);
    openModal(buildJokeDetail(full));
  } catch (err) {
    const errWrap = document.createElement("div");
    showError(errWrap, err);
    openModal(errWrap);
  }
}
