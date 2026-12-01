// Map + filters for the Vancouver guide. Data lives in places.js.

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
}

function buildPopup(place) {
  const cat = categories[place.category];
  const where = place.neighborhood ? escapeHtml(place.neighborhood) : "";
  return `
    <div class="popup-category">
      <span class="filter-dot" style="background:${cat.color}"></span>${escapeHtml(cat.label)}
    </div>
    <div class="popup-name">${escapeHtml(place.name)}</div>
    ${where ? `<div class="popup-location">${where}</div>` : ""}
    <div class="popup-notes">${escapeHtml(place.notes)}</div>
  `;
}

const map = L.map("map", { zoomControl: false });
L.control.zoom({ position: "bottomright" }).addTo(map);

L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors ' +
    '&copy; <a href="https://carto.com/attributions" target="_blank" rel="noopener">CARTO</a>',
  subdomains: "abcd",
  maxZoom: 20
}).addTo(map);

// Hover to preview on devices with a mouse; tap everywhere else.
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const layers = {};
Object.keys(categories).forEach(key => {
  layers[key] = L.layerGroup().addTo(map);
});

const allMarkers = [];

places.forEach(place => {
  const cat = categories[place.category];
  if (!cat) return;

  const icon = L.divIcon({
    className: "place-pin-wrap",
    html: `<div class="place-pin" style="background:${cat.color}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
    popupAnchor: [0, -10]
  });

  const marker = L.marker([place.lat, place.lng], {
    icon,
    title: place.name,
    alt: place.name,
    keyboard: true
  }).bindPopup(buildPopup(place), {
    closeButton: !canHover,
    autoPanPadding: [16, 16]
  });

  if (canHover) {
    marker.on("mouseover", () => marker.openPopup());
    marker.on("mouseout", () => marker.closePopup());
  }

  marker.addTo(layers[place.category]);
  allMarkers.push(marker);
});

map.fitBounds(L.featureGroup(allMarkers).getBounds(), { padding: [30, 30] });

// ── Filter chips ──

const filtersEl = document.getElementById("filters");

Object.entries(categories).forEach(([key, cat]) => {
  const count = places.filter(p => p.category === key).length;
  if (!count) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "filter-chip";
  btn.setAttribute("aria-pressed", "true");
  btn.innerHTML =
    `<span class="filter-dot" style="background:${cat.color}"></span>` +
    `${escapeHtml(cat.label)} <span class="filter-count">${count}</span>`;

  btn.addEventListener("click", () => {
    const on = btn.getAttribute("aria-pressed") === "true";
    btn.setAttribute("aria-pressed", String(!on));
    if (on) {
      map.removeLayer(layers[key]);
    } else {
      map.addLayer(layers[key]);
    }
  });

  filtersEl.appendChild(btn);
});
