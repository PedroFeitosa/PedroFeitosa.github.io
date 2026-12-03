# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio website hosted on GitHub Pages. Currently a "coming soon" landing page — a minimalist static site with no build tools, no package manager, and no dependencies.

## Local Development

No build step. Open `index.html` directly in a browser, or serve it with any static file server:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Architecture

### Main landing page
- `index.html` — structure and inline SVG social icons; `.map-links` column links to the Open Water Map and the Vancouver guide
- `style.css` — all styling shared across pages (no external CSS libraries)
- `script.js` — placeholder; currently only a `console.log`

### Open Water Map (`/lakes/can-i-swim`)
An interactive map page powered by Leaflet.js (loaded from CDN) with OpenStreetMap tiles (no API key required; greyed out via a CSS filter on `.leaflet-tile-pane` in `swimming.css`). CARTO basemaps were dropped because they now require an API key.

- `lakes/can-i-swim/index.html` — map page shell; overrides body layout via `class="swimming-page"` on `<body>`; uses absolute paths (`/style.css`, `/swimming.css`, `/swimming.js`) so assets resolve correctly from the subdirectory
- `swimming.css` — layout overrides for the map page, Leaflet popup/marker theme overrides, popup content styles
- `swimming.js` — data, map init, marker and popup construction

**Data model:** `spots[]` array embedded in `swimming.js`. Each spot has `lat`, `lng`, `name`, `location`, and a `measurements[]` array. Each measurement has `timestamp` (ISO 8601), `water_temp_c`, `air_temp_c`, `humidity_pct`. The map always renders the latest measurement per spot (determined by `timestamp` comparison). Markers show water temp; clicking opens a popup with all three readings.

**Leaflet integration notes:** Custom markers use `L.divIcon` with `className: "swim-marker-wrap"` (transparent wrapper) wrapping a styled `.swim-marker` div. Popup styles override Leaflet defaults to match the dark palette — see the `/* Leaflet popup overrides */` block in `swimming.css`. The map view auto-fits all marker bounds on load via `map.fitBounds`.

### Vancouver guide (`/cities/vancouver`)
A Leaflet map of recommended places, reusing `/style.css` and `/swimming.css` (header, popup theme) via `class="swimming-page city-page"`. Self-contained files live in the folder:

- `cities/vancouver/places.js` — data: `categories` (key → label + pin color), `neighborhoods` (notes per neighborhood), and `places[]` (`name`, `category`, `neighborhood`, `lat`, `lng`, `approx`, `notes`). `approx: true` marks places not found in OpenStreetMap, placed by hand.
- `cities/vancouver/vancouver.js` — one `L.layerGroup` per category; filter chips toggle layers. Popups open on hover for mouse devices and on tap for touch devices.
- `cities/vancouver/vancouver.css` — filter chips, colored round pins, popup notes, mobile tweaks (`100dvh`, smaller header under 600px).

## Design Conventions

**Color palette:**
- Background: `#ddd8cc` (warm beige)
- Dark surface / buttons: `#111`
- Light text / icon fill: `#f5f0e8`

**Typography:** `"Courier New", Courier, monospace` for the main label; wide letter-spacing (`0.35em`) and uppercase for the labelmaker aesthetic.

**Shadows:** Both `.label` and `.socials a` share the same three-layer box-shadow pattern (inner highlight, inner bottom shadow, outer drop shadow). Keep them in sync when adding new elements.

**SVG icons:** Inline SVGs use `fill: currentColor` — icon color is inherited from the parent's `color` property, so changing `color` on `.socials a` automatically recolors icons.

**Hover state:** Opacity reduction (`opacity: 0.65`) on `transition: opacity 0.15s ease` — no color change on hover.

## HTML Conventions

External links always use `target="_blank" rel="noopener" aria-label="..."`. Maintain this pattern for any new social or outbound links.
