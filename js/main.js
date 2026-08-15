import { initRouter } from "./views.js";
import { primeLabels } from "./categories.js";
import { initRandomView } from "./random.js";
import { initBrowseView, showBrowseCategory } from "./browse.js";
import { initAllView } from "./all.js";
import { initWidgetsView } from "./widgets.js";
import { initModal, closeModal } from "./render.js";

// Kicked off first so category labels are cached before the first cards render.
// Not awaited -- the views handle a missing label on their own, and blocking
// the whole page on it would delay the joke for no good reason.
primeLabels();

initModal();
initRandomView();
initBrowseView();
initAllView();
initWidgetsView();

initRouter((view, param) => {
  // The backdrop covers the nav, so the only way to change view with a joke
  // open is the back button -- which would otherwise leave the modal sitting
  // on top of a view you can no longer navigate away from.
  closeModal();
  if (view === "browse") showBrowseCategory(param);
});
