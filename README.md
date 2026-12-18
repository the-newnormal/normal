# Normal: website

A home built for us to be human. The home page has three parts: a hero, **our blueprint** (a hand-drawn floor plan tilted into 3D) and **Come in** at the bottom.

Our blueprint is a story told a room at a time. As you scroll (or press "next room ↓"), the title and text beside the drawing change and that room lights up. The rooms are numbered in story order, and the front door comes last: it leads into "Come in", whose one action is following us on Instagram.

Pages: `index.html` (home) and `events.html` (what's on).

| Step | Room | What it says (for now) |
|---|---|---|
| 1 | Kitchen | An idea laboratory |
| 2 | Living room | A seat at the table |
| 3 | Bedroom | A shelter |
| 4 | Library | A living library (links to what's on) |
| 5 | Garden | Room to flourish |
| 6 | North star | To make people happier, and to see people loved |
| 7 | Front door | Come in (the section at the bottom) |

The copy comes from the "About normal" doc. It's a placeholder until the story doc is approved.

### Change the story

The steps are the `<article class="step">` elements inside `#story` in `index.html`, in order. Each has a `data-room` (`kitchen`, `living`, `bedroom`, `library`, `garden` or `north`), a small label, a title and a line of text; the first one (no `data-room`) is the introduction. Edit the words there, and move the articles to change the order: `main.js` numbers the steps and the pins from that order, and gives the front door the number after the last. A room left out of the story loses its pin.

## Run it

It's a static site with no build step. Open `index.html`, or:

```bash
python3 -m http.server
```

Deploy it to any static host (Vercel, Netlify, GitHub Pages).

## Add an IP or an event

Everything on the "what's on" page (`events.html`) comes from `events.js`.

- **Our IPs** (`NORMAL_IPS`): `name`, `kicker`, `blurb`, `link` (its own site, e.g. `https://youthday.sg`) and `image`. `theme: "backyard"` or `"youthday"` dresses the card like that IP's own site (colours and fonts taken from backyard.sg and youthday.sg; the fonts load from Google Fonts on `events.html` only). An IP with no theme gets a plain Normal card, and one with no link shows "page coming soon". Put images in `assets/ips/`.
- **Events** (`NORMAL_EVENTS`): see below. Put photos in `assets/events/`.

```js
{ title: "Youth Day", date: "2026-12-12", time: "2pm – 8pm", place: "…", blurb: "…",
  link: "https://…",          // sign-up, shown while upcoming
  recap: "https://…",         // shown once it's past
  image: "assets/events/youth-day.jpg" }
```

## Join page (taken down)

The recruitment form was taken down on 18 December 2026, until Normal recruits again. To put it back, restore it from commit `aac07c5`:

```bash
git checkout aac07c5 -- join.html join.js join-form.json api/join.js
```

Then copy the "Join page" block from that commit's `styles.css` (`git show aac07c5:styles.css`) back into `styles.css`, add the links back (the nav's "come in" button, "Apply to join" at the bottom of the home page, and the front door pin), update the closing date in `join.html`, and check `FILLOUT_API_KEY` is still set in Vercel. That commit's README has the full instructions.

## Fonts

The site uses one font, Bookmania, self-hosted from `assets/fonts/`. Headings and display text are set at -80 tracking (`--tracking: -0.08em`) and body text at `--tracking-body`. Both are at the top of `styles.css`.

- **The font files are in the repo** (`assets/fonts/`). The repo is public, so they can be downloaded from GitHub.
- **Regular is used across the site; Bold only on the Youth Day card.** Bold is set up as its own family (`bookmania-bold`) so it doesn't turn every heading bold. `bookmania-bold.woff2` was converted from the desktop `.otf`, so check the licence covers web use.

## Files

- `index.html`: hero, our blueprint (the inline SVG drawing and the story's steps), and "Come in"
- `styles.css`: paper, ink and layout
- `main.js`: builds the 3D house (stacks the walls, places the room pins), walks through the story, and renders events
- `events.html`: the "what's on" page (our IPs, coming up, so far)
- `assets/`: wordmark and door mark (traced to SVG from the hand-drawn originals), house sketch

To add a part of the house:

1. Draw it inside `#floor-art` (walls go in `#wall-art`).
2. Add a `<g class="spot" data-room="id">` area (it lights up on the room's step), an `<i class="anchor" data-room="id">` and a `<span class="pin" data-room="id">`.
3. Add an `<article class="step" data-room="id">` for it in the story.

## To do

- [ ] Check the Bookmania licence covers web use and a public repo (see "Fonts")
- [ ] Design assets from the reviewer
- [ ] Fill in `events.js`: IP blurbs and images, and events
