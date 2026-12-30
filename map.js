const $ = (id) => document.getElementById(id);
const put = (id, text) => {
  $(id).textContent = text;
};
const dayMs = 86400000;
const iso = (date) => new Date(date).toISOString().slice(0, 10);
const formatter = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const pretty = (date) => formatter.format(new Date(date));
const parks = stations.spring.filter((site) => site.park);
const offsets = Array.from({ length: 13 }, (_, i) => i - 9);
let sites, year, start, timer, lastTable;

function stop() {
  clearInterval(timer);
  timer = null;
  put("play", "Play");
}

function load(reset) {
  stop();
  const season = $("season").value;
  const winter = season === "winter";
  const selected = reset ? (winter ? 936 : 590) : $("station").value;
  year = Number($("year").value);
  sites = stations[season];
  $("station").replaceChildren(
    ...sites.map((site) => new Option(`${site.name}   ${site.japanese}`, site.id)),
  );
  $("station").value = selected;
  $("base").setAttribute("href", `data/${season}.jpg`);
  $("satKey").hidden = winter;
  $("arcKey").hidden = winter || year < 2021;

  // Count calendar days in UTC so the viewer's time zone cannot shift the dates.
  start = Date.UTC(year, winter ? 0 : 2, 1);
  const end = Date.UTC(year, winter ? 2 : 5, 0);
  $("day").max = (end - start) / dayMs;
  if (reset) $("day").value = winter ? 35 : 31;
  put("begin", pretty(start));
  put("end", pretty(end));
  draw();
}

function jumpTo(date) {
  stop();
  $("day").value = (Date.parse(date) - start) / dayMs;
  draw();
}

const petals = [0, 72, 144, 216, 288]
  .map(
    (angle) =>
      `<ellipse ry="34" rx="20" cy="-24" transform="rotate(${angle})" fill="#ffb3c4" stroke="#a04161" stroke-width="2"/>`,
  )
  .join("");

function pin(site, date, selected) {
  const [first, full] = site.events[year] || [];
  const past = full && full <= date;
  const age = past ? (Date.parse(date) - Date.parse(full)) / dayMs : Infinity;
  const forecast = site.forecasts[date];
  let shape = `<circle r="17" fill="${past ? "#ffaec0" : "#c2d3d6"}" stroke="#102531" stroke-width="7"/>`;
  if (!past && first && first <= date)
    shape += '<circle r="27" fill="none" stroke="#fff5ec" stroke-width="5"/>';
  if (forecast)
    shape += `<circle r="39" transform="rotate(-90)" fill="none" pathLength="100" stroke-dasharray="${forecast[0]} 100" stroke="#ffd187" stroke-width="9"/>`;
  if (age < 5)
    shape += `<g transform="scale(${1 - age * 0.11})">${petals}<circle r="10" fill="#e65079"/></g>`;
  if (site.views[date])
    shape +=
      '<path d="M25 -64l21 21 -21 21 -21 -21Z" stroke="#0a1926" stroke-width="3" fill="#77e1df"/>';
  if (site === selected) {
    const left = site.x > 3120;
    shape += `<circle r="71" fill="none" stroke="white" stroke-width="4" stroke-dasharray="10 8"/>
      <text class="station-label" x="${left ? -84 : 84}" text-anchor="${left ? "end" : "start"}" y="-67">${site.name}</text>`;
  }
  return `<g class="pin" data-id="${site.id}" transform="translate(${site.x} ${site.y})">
    <title>${site.name}</title>${shape}<circle class="hit" r="36" fill="transparent" stroke-width="3"/></g>`;
}

function forecastText(forecast, day, observed) {
  if (!forecast)
    return observed ? "Full bloom already observed." : "No estimate for this station and date.";
  const [, offset, margin, local, earlier] = forecast;
  const estimate = Date.UTC(year, 2, 1) + Math.round(offset) * dayMs;
  const inputs = [local && "the nearby park", earlier && "earlier sites"].filter(Boolean);
  const views = inputs.length ? "Images from " + inputs.join(" and ") + "." : "No satellite input.";
  const status = estimate <= day ? " (date already reached)" : "";
  return `Estimated date ${pretty(estimate)}${status}. 90% range ±${margin.toFixed(1)} days. ${views}`;
}

function draw() {
  const day = start + dayMs * Number($("day").value);
  const date = iso(day);
  const site = sites.find((site) => site.id === Number($("station").value));
  const [first, full] = site.events[year] || [];
  const observed = full && full <= date;
  const forecast = site.forecasts[date];
  const count = sites.filter((s) => s.events[year]?.[1] && s.events[year][1] <= date).length;
  put("when", pretty(day) + " " + year);
  put("count", `${count} of ${sites.length} reached full bloom`);
  $("markers").innerHTML = sites.map((s) => pin(s, date, site)).join("");
  put("status", `${site.region} · ${site.name} · ${site.japanese}`);
  put("first", first && first <= date ? pretty(first) : "—");
  put("full", observed ? pretty(full) : "—");
  put("chance", forecast ? forecast[0] + "%" : "—");
  put("model", forecastText(forecast, day, observed));
  put("park", site.park || "No paired park");
  const views = ["The image failed the quality checks.", "Usable image today."];
  put(
    "sat",
    site.park
      ? views[site.views[date]] || "No image in the sample today."
      : "No park was sampled near this station.",
  );
  put("final", full ? "JMA full bloom · " + pretty(full) : "No full-bloom date reported.");
  $("jump").hidden =
    !full || Date.parse(full) < start || Date.parse(full) > start + dayMs * Number($("day").max);
  $("jump").onclick = () => jumpTo(full);
  if (site.park) $("paired").value = site.id;
  drawTable(site);
}

function showPark(id, seasonYear, scroll) {
  $("year").value = seasonYear;
  $("season").value = "spring";
  load(true);
  $("station").value = id;
  const park = parks.find((s) => s.id === id);
  jumpTo(park.events[seasonYear][1]);
  if (scroll) $("top").scrollIntoView();
}

function column(day) {
  if (day === -3) return "overlap";
  if (day === 0) return "zero";
  return "";
}

function drawTable(selected) {
  const park = parks.find((site) => site.id === Number($("paired").value));
  const key = [park.id, selected.id, year].join("/");
  if (key === lastTable) return;
  lastTable = key;
  put(
    "pairnote",
    selected.park ? "" : "No park was sampled at the selected station. Choose another station here.",
  );
  $("samples").replaceChildren();
  for (let y = 2021; y <= 2026; y++) {
    const full = park.events[y][1];
    const row = $("samples").insertRow();
    const heading = document.createElement("th");
    const button = document.createElement("button");
    heading.scope = "row";
    button.textContent = y;
    button.setAttribute("aria-label", `Map ${park.name} on ${pretty(full)} ${y}`);
    button.onclick = () => showPark(park.id, y, true);
    heading.append(button);
    row.append(heading);
    if (park === selected && y === year) row.className = "chosen";
    for (const offset of offsets) {
      const date = iso(Date.parse(full) + offset * dayMs);
      const [symbol, label, colour] = {
        1: ["●", "Usable image", "mint"],
        0: ["×", "Failed checks", "gold"],
      }[park.views[date]] || ["·", "No scene", ""];
      const cell = row.insertCell();
      cell.textContent = symbol;
      cell.title = pretty(date) + " · " + label;
      cell.setAttribute("aria-label", cell.title);
      cell.className = colour + " " + column(offset);
    }
  }
}

for (let y = 2026; y >= 2018; y--) $("year").add(new Option(y, y));
for (const park of parks) $("paired").add(new Option(park.name + " · " + park.park, park.id));
for (const d of offsets) {
  const cell = document.createElement("th");
  cell.scope = "col";
  cell.textContent = d > 0 ? "+" + d : String(d).replace("-", "−");
  cell.className = column(d);
  $("offsets").append(cell);
}

$("markers").onclick = (event) => {
  const pin = event.target.closest(".pin");
  if (pin) {
    $("station").value = pin.dataset.id;
    draw();
  }
};
$("paired").onchange = () => showPark(Number($("paired").value), Math.max(year, 2021), false);
$("example").onclick = () => showPark(662, 2022, false);
$("station").onchange = draw;
$("year").onchange = () => load(false);
$("season").onchange = () => load(true);
$("day").oninput = () => {
  stop();
  draw();
};
$("play").onclick = () => {
  if (timer) return stop();
  const slider = $("day");
  if (slider.value === slider.max) {
    slider.value = 0;
    draw();
  }
  put("play", "Pause");
  timer = setInterval(() => {
    slider.stepUp();
    draw();
    if (slider.value === slider.max) stop();
  }, 440);
};
load(true);
