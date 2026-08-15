// Dad Jokes Widget
// Scriptable (https://scriptable.app) script for a Home Screen widget
// that shows a random dad joke from the Dad Jokes API.
//
// Setup:
// 1. Install the free "Scriptable" app from the App Store.
// 2. Open it, tap "+", paste this whole file in, name it "Dad Jokes".
// 3. Long-press your Home Screen > add a widget > search "Scriptable".
// 4. Add it (medium recommended, so the setup and punchline both fit) then
//    edit the widget: set "Script" to this one, and (optionally) set
//    "Parameter" to a category slug like "puns" or a comma-separated list
//    like "puns,animals" to filter. Leave blank for any category.

const API_BASE = "https://mx6eud2lk4d45tht6624nugq6m0tnnur.lambda-url.us-west-2.on.aws";

async function fetchJoke(categories) {
  let url = `${API_BASE}/joke`;
  if (categories) {
    url += `?categories=${encodeURIComponent(categories)}`;
  }
  const req = new Request(url);
  return await req.loadJSON();
}

function categoryLabel(slug) {
  return slug
    .split("_")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
}

function createWidget(joke, family) {
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#1c1a17");

  const padding = family === "small" ? 12 : 16;
  widget.setPadding(padding, padding, padding, padding);

  // Jokes can be in several categories; the first is the main one and the
  // widget has room for exactly one.
  const categoryText = widget.addText(categoryLabel(joke.categories[0]).toUpperCase());
  categoryText.font = Font.boldSystemFont(10);
  categoryText.textColor = new Color("#f2b705");

  widget.addSpacer(6);

  // Small has no room to space the two halves apart, so it shows the joke as
  // one block and lets the scale factor do the work.
  if (family === "small" || !joke.setup) {
    const jokeText = widget.addText(joke.joke);
    jokeText.font = Font.boldSystemFont(family === "small" ? 13 : 16);
    jokeText.textColor = new Color("#fff6e5");
    jokeText.minimumScaleFactor = 0.7;
  } else {
    const setupText = widget.addText(joke.setup);
    setupText.font = Font.boldSystemFont(family === "large" ? 18 : 15);
    setupText.textColor = new Color("#fff6e5");
    setupText.minimumScaleFactor = 0.8;

    widget.addSpacer(8);

    const punchlineText = widget.addText(joke.punchline);
    punchlineText.font = Font.boldSystemFont(family === "large" ? 17 : 14);
    punchlineText.textColor = new Color("#e0533d");
    punchlineText.minimumScaleFactor = 0.8;
  }

  // Refresh roughly hourly. iOS ultimately decides the real cadence, but this
  // hints at how often you'd like a new joke.
  widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);

  return widget;
}

function createErrorWidget(message) {
  const widget = new ListWidget();
  widget.backgroundColor = new Color("#1c1a17");
  widget.setPadding(16, 16, 16, 16);

  const title = widget.addText("Couldn't load a joke");
  title.font = Font.boldSystemFont(14);
  title.textColor = new Color("#e0533d");

  widget.addSpacer(4);

  const detail = widget.addText(message);
  detail.font = Font.systemFont(10);
  detail.textColor = new Color("#a89c8b");

  // Retry sooner than a normal successful refresh.
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60 * 1000);
  return widget;
}

async function run() {
  const categories = (args.widgetParameter || "").trim();
  const family = config.widgetFamily || "medium";

  let widget;
  try {
    const joke = await fetchJoke(categories);
    if (!joke || !joke.joke) {
      throw new Error(joke?.message || "Unexpected response from API");
    }
    widget = createWidget(joke, family);
  } catch (e) {
    widget = createErrorWidget(String(e.message || e));
  }

  if (config.runsInWidget) {
    Script.setWidget(widget);
  } else if (family === "small") {
    await widget.presentSmall();
  } else if (family === "large") {
    await widget.presentLarge();
  } else {
    await widget.presentMedium();
  }

  Script.complete();
}

await run();
