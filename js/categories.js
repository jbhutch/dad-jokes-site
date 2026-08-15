import { getCategories } from "./api.js";

// Memoized so every view can ask for the categories without caring which one
// ran first -- the router may route to a browse category before the random
// view's initial render has finished.
let categoriesPromise = null;
export const loadCategories = () => (categoriesPromise ??= getCategories());

// Labels come from /categories, but a card can render before that resolves (or
// after it failed), so slugs get title-cased as a fallback: kids_family →
// "Kids Family". Close enough to stand in for the API's "Kids & Family".
export function fallbackLabel(slug) {
  return slug
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const labels = new Map();

// Fills the label cache as a side effect of any successful /categories call, so
// the synchronous labelFor below has real labels to hand out.
export async function primeLabels() {
  try {
    const { categories } = await loadCategories();
    for (const { slug, label } of categories) labels.set(slug, label);
  } catch {
    // Non-fatal: labelFor falls back to the slug.
  }
}

export const labelFor = (slug) => labels.get(slug) ?? fallbackLabel(slug);
