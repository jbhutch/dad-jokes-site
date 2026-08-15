# Dad Jokes site

A plain HTML/CSS/JS static site (no framework, no build step, no npm
dependencies) that serves random and browsable dad jokes from the
[dad-jokes-api](https://github.com/jbhutch/dad-jokes-api) Lambda API.

Live at <https://jbhutch.github.io/dad-jokes-site/>.

Same architecture as its sibling
[scripture-stories-site](https://github.com/jbhutch/scripture-stories-site) —
ES modules, hash router, GitHub Actions Pages deploy — but a deliberately
different look: cream paper, heavy ink outlines, hard offset shadows, and
cards pinned on slightly crooked.

## Setup

Edit [`js/config.js`](js/config.js) and set `API_BASE` to the deployed
Lambda Function URL:

```js
export const API_BASE = "https://<your-function-id>.lambda-url.<region>.on.aws";
```

`widget/dad-jokes-widget.js` has its **own copy** of that URL, because it
runs on someone's phone rather than in this page. Change both.

## Local development

No install step. Serve the folder with any static file server, e.g.:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080`.

## Deploy

Hosted on GitHub Pages via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml),
which runs on every push to `main`. One-time manual setup in the GitHub UI:

**Settings → Pages → Build and deployment → Source: GitHub Actions**

## The punchline reveal

The reason this site isn't just a list. The API returns `setup` and
`punchline` as separate fields, so the page shows the setup and holds the
punchline behind a button — a joke you can read the end of at a glance
isn't a joke.

It's a real `<button>` with `aria-expanded`, so keyboard and screen reader
users get the same two-beat delivery. `setup` is `null` for one-liners,
which have nothing to build up to; those render whole with no reveal step.

## Views

- **Random** — loads a joke on arrival. Identical buttons above and below
  the joke both pull a new one, so you can reroll without scrolling past
  the punchline either way. Category chips filter and refetch immediately;
  only the newest response is allowed to render, so a burst of chip clicks
  can't leave a joke from the wrong filter on screen.
- **Browse** — two levels: the categories, then that category's jokes.
  The category lives in the hash (`#browse/animals`), so links are
  shareable and the back button works.
- **All Jokes** — every joke, loaded in batches of 30.
- **Widget** — instructions for running a joke as an iOS Home Screen widget
  via [Scriptable](https://scriptable.app). Static content, no API calls.

`/jokes` returns only `id`, `categories` and the assembled `joke` string, so
grid cards show the whole joke, and clicking one fetches `/joke?id=` to get
the setup and punchline the reveal needs.

## Categories

A joke can be in more than one category. The API returns `categories` as an
ordered array whose **first entry is the joke's main category**; the rest
are secondary.

The site treats that main category as the joke's identity: it sets
`data-category`, which drives the accent colour, the card's left border and
the top bar of the detail card. Secondary categories only add tags.

- **Grid cards** show the main category's tag only — a 240px card with
  three tags on it gets busy, and the full list is one click away.
- **Detail view** (random and the modal) shows a tag per category, main
  first.
- **Browse** hides the tags entirely inside a category, since they'd repeat
  what the heading already says.

Filtering is handled server-side, so ticking `animals` also surfaces jokes
whose *secondary* category is animals.

## Widget script

[`widget/dad-jokes-widget.js`](widget/dad-jokes-widget.js) is served as a
plain file so people can download it, and the Widget page fetches that same
file to render the on-page code block — so what's shown and what's taken
away can't drift apart.

The page recommends the **medium** size: small has no room to separate the
setup from the punchline and renders the joke as one scaled-down block,
while medium and large lay the two halves out properly. iOS can't resize a
placed widget, so picking wrong means removing and re-adding.

## Design notes

- Per-category accent colours are set with a `data-category` attribute and
  read through a single `--cat` custom property, so a card, its tag, and its
  border all pick up the right colour without per-category rules.
- Cards sit at a ~1° tilt with the sign alternating by `:nth-child`, so a
  grid looks scattered rather than uniformly skewed. Hover straightens them.
- No blur on any shadow — everything is a hard offset, which is most of what
  makes it read as print rather than as a web app.
- All of it is dropped under `prefers-reduced-motion: reduce`.
- Type is the rounded system face (`ui-rounded`) with fallbacks; no webfont,
  so the page makes no third-party requests at all.
