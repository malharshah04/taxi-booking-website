import { CARS, PLACES, ROADS, COAST, SERVICES } from "./data.js";
import { CEILINGS, asImage } from "./ceilings.js";

const $ = (s, r = document) => r.querySelector(s);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const state = { from: "CSMT", to: "Airport T2", car: "economy", next: "from" };

/* ---------- distance, shortest way and fare ---------- */
const rad = Math.PI / 180;
const crow = ([a, b], [c, d]) => 12742 * Math.asin(Math.sqrt(Math.sin((c - a) * rad / 2) ** 2 + Math.cos(a * rad) * Math.cos(c * rad) * Math.sin((d - b) * rad / 2) ** 2));
const roadKm = (a, b) => crow(PLACES[a], PLACES[b]) * 1.25;
function shortest(from, to) {
  const dist = { [from]: 0 }, prev = {}, left = new Set(Object.keys(PLACES));
  while (left.size) {
    const at = [...left].reduce((m, p) => (dist[p] ?? Infinity) < (dist[m] ?? Infinity) ? p : m);
    left.delete(at); if (at === to) break;
    for (const r of ROADS) if (r.includes(at)) { const n = r[0] === at ? r[1] : r[0], d = dist[at] + roadKm(at, n); if (d < (dist[n] ?? Infinity)) { dist[n] = d; prev[n] = at; } }
  }
  const path = [to]; while (path[0] !== from) path.unshift(prev[path[0]]);
  return { path, km: dist[to] };
}
const fareFor = (km, car) => { const c = CARS[car]; return Math.round(km <= 0 ? 0 : c.start + Math.max(0, km - c.firstKm) * c.perKm); };

/* ---------- map ---------- */
const city = $("#city"); let at, route, line, raf;
function smooth(pts) { let d = `M${pts[0]}`; const n = pts.length, p = (i) => pts[(i + n) % n]; for (let i = 0; i < n; i++) { const [a, b, c, e] = [p(i - 1), p(i), p(i + 1), p(i + 2)]; d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`; } return d + "Z"; }
function drawMap() {
  const { width: W, height: H } = city.getBoundingClientRect(), wide = innerWidth > 900;
  city.setAttribute("viewBox", `0 0 ${W} ${H}`);
  const k = wide ? Math.min((W * .99) / .384, (H * .62) / .184) : Math.min((H - 20) / .384, (W * 1.12) / .184);
  // On a wide screen the city lies on its side: north is to the right and the sea is above.
  at = wide ? ([la, lo]) => [W - 30 - (19.276 - la) * k, H * .485 + (lo - 72.877) * k * .945] : ([la, lo]) => [W * .5 + (lo - 72.874) * k * .945, H * .5 - (la - 19.084) * k];
  const coast = smooth(COAST.map(at)); let waves = "";
  for (let y = 30, r = 0; y < H; y += 46, r++) for (let x = (r % 2) * 90 - 20; x < W; x += 180) waves += `<path class="wave" d="M${x} ${y}q11 -9 22 0t22 0"/>`;
  city.innerHTML = `${waves}<path class="shore" d="${coast}" transform="translate(0 12)"/><path class="land" d="${coast}"/>
    ${ROADS.map(([a, b]) => `<path class="road" d="M${at(PLACES[a])}L${at(PLACES[b])}"/>`).join("")}<g id="trail"></g>
    ${Object.entries(PLACES).map(([n, p]) => { const [x, y] = at(p), s = p[wide ? 2 : 3], o = { t: [0, -16, "middle"], b: [0, 28, "middle"], l: [-15, 5, "end"], r: [15, 5, "start"] }[s]; return `<g class="place" tabindex="0" role="button" data-p="${n}" aria-label="${n}"><circle class="hit" cx="${x}" cy="${y}" r="21"/><circle class="dot" cx="${x}" cy="${y}" r="6"/><text x="${x + o[0]}" y="${y + o[1]}" text-anchor="${o[2]}">${n}</text></g>`; }).join("")}
    <g id="cab" aria-hidden="true"><rect x="-27" y="-13" width="54" height="28" rx="9" fill="#0004"/><rect x="-27" y="-15" width="54" height="28" rx="9" fill="#131210"/><rect x="-12" y="-12" width="25" height="22" rx="4" fill="#ffc400"/><path d="M14 -11l7 3v14l-7 3zM-13 -11l-5 3v14l5 3z" fill="#a9d4ea"/><rect x="-3" y="-6" width="7" height="10" rx="2" fill="#fff6df"/><path d="M25 -11v5M25 4v5" stroke="#fff6df" stroke-width="4" stroke-linecap="round"/><path d="M-26 -11v4M-26 5v4" stroke="#d4213d" stroke-width="4" stroke-linecap="round"/></g>`;
  plan(false);
}
function plan(drive = true) {
  route = shortest(state.from, state.to);
  const d = "M" + route.path.map((p) => at(PLACES[p]).join(" ")).join("L");
  $("#trail").innerHTML = `<path class="trail" d="${d}"/><path class="dash" d="${d}"/>`; line = $(".trail");
  document.querySelectorAll(".place").forEach((g) => g.classList.toggle("end", [state.from, state.to].includes(g.dataset.p)));
  $("#from").value = state.from; $("#to").value = state.to;
  $("#trip").innerHTML = `<b>${state.from}</b> to <b>${state.to}</b>, ${route.km.toFixed(1)} km in an ${CARS[state.car].name} car, about <b>₹${fareFor(route.km, state.car)}</b>`.replace("an Standard", "a Standard").replace("an Lux", "a Lux");
  drive && !calm ? run() : place(1);
}
function place(u) {
  const L = line.getTotalLength(), s = Math.min(L, u * L), p = line.getPointAtLength(s), a = line.getPointAtLength(Math.max(0, s - 3)), b = line.getPointAtLength(Math.min(L, s + 3));
  const deg = Math.atan2(b.y - a.y, b.x - a.x) / rad; $("#cab").setAttribute("transform", `translate(${p.x} ${p.y}) rotate(${deg})`);
  drums($("#fare"), String(fareFor(route.km * u, state.car)).padStart(4, "0")); drums($("#km"), (route.km * u).toFixed(1).padStart(4, "0"));
  $("#flag").classList.toggle("down", u < 1); $("#flag span").textContent = u < 1 ? "Hired" : "Drive it";
}
function run() { cancelAnimationFrame(raf); const t0 = performance.now(), ms = 1400 + route.km * 130; (function f(t) { const u = Math.min(1, Math.max(0, (t - t0) / ms)); place(u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2); if (u < 1) raf = requestAnimationFrame(f); })(t0); }
function drums(el, text) {
  if (el.dataset.len !== String(text.length)) { el.dataset.len = text.length; el.innerHTML = [...text].map((c) => c === "." ? "<em>.</em>" : `<i aria-hidden="true"><b>${[..."0123456789"].join("<br>")}</b></i>`).join(""); }
  [...text].forEach((c, i) => { const b = el.children[i].firstElementChild; if (b) b.style.transform = `translateY(${-c * 48}px)`; }); el.setAttribute("role", "img"); el.setAttribute("aria-label", String(+text));
}
function choose(name) {
  const k = state.next, o = k === "from" ? "to" : "from"; if (state[o] === name) { [state.from, state.to] = [state.to, state.from]; } else state[k] = name;
  state.next = o; plan();
}
city.addEventListener("click", (e) => { const g = e.target.closest(".place"); if (g) choose(g.dataset.p); });
city.addEventListener("keydown", (e) => { const g = e.target.closest(".place"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); choose(g.dataset.p); } });
for (const k of ["from", "to"]) { const s = $("#" + k); s.innerHTML = Object.keys(PLACES).sort().map((p) => `<option>${p}</option>`).join(""); s.onchange = () => { const o = k === "from" ? "to" : "from"; if (state[o] === s.value) state[o] = state[k]; state[k] = s.value; plan(); }; }
$("#swap").onclick = () => { [state.from, state.to] = [state.to, state.from]; plan(); };
$("#flag").onclick = () => plan();

/* ---------- the back seat ---------- */
const box = (x, w, h, c, win) => `<rect x="${x}" y="${430 - h}" width="${w}" height="${h}" fill="${c}"/>` + Array.from({ length: Math.floor(h / 34) * 3 }, (_, i) => `<rect x="${x + 10 + (i % 3) * (w - 20) / 3}" y="${442 - h + Math.floor(i / 3) * 32}" width="${w / 6}" height="15" fill="${win}"/>`).join("");
function cabin() {
  const c = CEILINGS[CARS[state.car].ceiling], street = [0, 1].map((k) => `<g transform="translate(${k * 1200} 0)">${box(20, 110, 170, "#e2774f", "#ffe3b8")}${box(150, 90, 240, "#5b86b8", "#d8ecf7")}<path d="M270 430v-120h34v-44l26 -34 26 34v44h110v-44l26 -34 26 34v44h34v120z" fill="#c98b4b"/><path d="M360 430v-70a24 24 0 0 1 48 0v70zM430 430v-50a15 15 0 0 1 30 0v50z" fill="#6d4321"/>${box(600, 120, 130, "#f0b55b", "#8c5a21")}${box(740, 80, 260, "#3f6aa0", "#cfe6f5")}${box(850, 140, 190, "#d9546b", "#ffd6cf")}<path d="M1085 430q-8 -80 8 -150" stroke="#5b3a1e" stroke-width="9" fill="none"/>${[-70, -30, 10, 50, 100, 160].map((r) => `<path d="M1093 282q34 -34 74 -6q-40 -6 -74 6" fill="#1f7a4d" transform="rotate(${r} 1093 282)"/>`).join("")}</g>`).join("");
  $("#cabin").innerHTML = `<svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><clipPath id="glass"><path d="M330 235H1110L1190 470H250Z"/></clipPath></defs><rect width="1440" height="800" fill="#191714"/>
    <g clip-path="url(#glass)"><rect y="200" width="1440" height="300" fill="#9fd3ea"/><circle cx="930" cy="290" r="34" fill="#fff6df"/><g class="street">${street}</g><path d="M0 428H1440V480H0Z" fill="#4b4740"/></g>
    <path d="M330 235H1110L1190 470H250Z" fill="none" stroke="#0c0b0a" stroke-width="18" stroke-linejoin="round"/><path d="M0 240L330 235L250 470L0 560ZM1440 240L1110 235L1190 470L1440 560Z" fill="#9fd3ea"/><path d="M0 240L330 235L250 470L0 560M1440 240L1110 235L1190 470L1440 560" fill="none" stroke="#0c0b0a" stroke-width="22"/>
    <path d="M150 800L240 474Q720 430 1200 474L1290 800Z" fill="#2a2722"/><rect x="655" y="470" width="130" height="86" rx="9" fill="#d4213d"/><rect x="670" y="486" width="100" height="34" rx="3" fill="#f6efdc"/><text x="720" y="512" text-anchor="middle" font-family="Bungee" font-size="25" fill="#111">${fareFor(route?.km || 0, state.car)}</text><text x="720" y="545" text-anchor="middle" font-family="Hind" font-weight="600" font-size="17" fill="#fff6df">for hire</text>
    <g class="sway"><path d="M720 235V262" stroke="#0c0b0a" stroke-width="7"/><rect x="600" y="258" width="240" height="62" rx="26" fill="#0c0b0a"/><rect x="610" y="267" width="220" height="44" rx="19" fill="#c9e4ee"/><path d="M640 300q20 -20 42 0M745 300q20 -20 42 0" stroke="#3d2415" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M720 320V352" stroke="#ff8a00" stroke-width="3"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${700 + i * 10}" cy="${360 + [0, 7, 10, 7, 0][i]}" r="8" fill="${i % 2 ? "#ffc400" : "#ff8a00"}"/>`).join("")}</g>
    <circle cx="975" cy="520" r="120" fill="none" stroke="#0c0b0a" stroke-width="17"/><path d="M890 640V470Q890 400 970 400T1050 470V640Z" fill="#7b4a2d"/><path d="M878 470Q880 376 970 376T1062 470Q1020 440 970 440T878 470Z" fill="#1b120c"/>
    ${[[400, 190], [1030, 190]].map(([x]) => `<path d="M${x - 210} 800V640Q${x - 210} 560 ${x - 110} 560H${x + 90}Q${x + 190} 560 ${x + 190} 640V800Z" fill="${c.seat}"/><path d="M${x - 90} 560V800M${x - 10} 560V800M${x + 70} 560V800" stroke="#0003" stroke-width="7"/><rect x="${x - 90}" y="500" width="160" height="76" rx="26" fill="${c.seat}"/><rect x="${x - 90}" y="500" width="160" height="76" rx="26" fill="#0002"/>`).join("")}</svg>
    <div class="roof"></div>`;
  $(".roof").style.backgroundImage = asImage(CARS[state.car].ceiling);
}
function cars() {
  $("#swatches").innerHTML = Object.entries(CARS).map(([k, c]) => `<button type="button" role="radio" data-c="${k}" aria-checked="${k === state.car}" tabindex="${k === state.car ? 0 : -1}"><i></i>${c.name}</button>`).join("");
  document.querySelectorAll("#swatches button").forEach((b) => { b.firstChild.style.backgroundImage = asImage(CARS[b.dataset.c].ceiling); });
  const c = CARS[state.car]; $("#spec").textContent = `${c.line} Seats ${c.seats}. ₹${c.start} to start, then ₹${c.perKm} a km.`;
}
function setCar(k, focus) { state.car = k; cars(); cabin(); plan(false); seats(); if (focus) $(`[data-c=${k}]`).focus(); }
$("#swatches").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) setCar(b.dataset.c, true); });
$("#swatches").addEventListener("keydown", (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const k = Object.keys(CARS); setCar(k[(k.indexOf(state.car) + d + k.length) % k.length], true); } });
let seen = false, px = 0; new IntersectionObserver(([e]) => { const on = e.isIntersecting; if (on && !seen && !calm) requestAnimationFrame(roll); seen = on; }).observe($("#cabin"));
function roll(t) { if (!seen) return; px = (px + 2.2) % 1200; $(".street")?.setAttribute("transform", `translate(${-px} ${Math.sin(t / 130) * 1.2})`); $(".sway")?.setAttribute("transform", `rotate(${Math.sin(t / 620) * 2.2} 720 235)`); requestAnimationFrame(roll); }

/* ---------- services, booking, rides ---------- */
$("#service-list").innerHTML = SERVICES.map(([h, p]) => `<div class="stop"><h3>${h}</h3><p>${p}</p></div>`).join("");
const people = { adults: 1, children: 0 };
function seats() {
  const max = CARS[state.car].seats; while (people.adults + people.children > max) people.children ? people.children-- : people.adults--;
  document.querySelectorAll(".step").forEach((s) => { const n = s.dataset.name, [less, more] = s.querySelectorAll("button"); $("output", s).textContent = people[n]; less.disabled = people[n] <= (n === "adults" ? 1 : 0); more.disabled = people.adults + people.children >= max; });
}
document.querySelectorAll(".step").forEach((s) => s.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; people[s.dataset.name] += b === s.querySelectorAll("button")[1] ? 1 : -1; seats(); }));
const form = $("#booking"), pad = (n) => String(n).padStart(2, "0"), soon = new Date(Date.now() + 36e5), day = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
form.date.value = day(soon); form.date.min = day(new Date()); form.time.value = `${pad(soon.getHours())}:00`;
const load = () => { try { return JSON.parse(localStorage.getItem("your-taxi-rides")) || []; } catch { return []; } }, keep = (r) => { try { localStorage.setItem("your-taxi-rides", JSON.stringify(r)); } catch {} };
let rides = load();
function garage() { $("#ride-list").innerHTML = rides.length ? rides.map((r) => `<article class="ride"><div><h3>${esc(r.from)} to ${esc(r.to)}</h3><p>${new Date(r.date + "T" + r.time).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}, ${esc(r.carName)}</p></div><div><b>₹${+r.fare}</b><br><button data-id="${esc(r.id)}">Cancel</button></div></article>`).join("") : `<p class="empty">No rides yet. Book one and it parks here.</p>`; }
$("#ride-list").onclick = (e) => { const id = e.target.dataset.id; if (id) { rides = rides.filter((r) => r.id !== id); keep(rides); garage(); } };
function check(f) { let first; for (const i of f.querySelectorAll("label input,label textarea")) { const ok = i.checkValidity(); i.parentElement.classList.toggle("bad", !ok); i.setAttribute("aria-invalid", !ok); first ||= !ok && i; } if (first) first.focus(); return !first; }
// Asks the PHP file to send the email. Without PHP or without settings it answers false and the page carries on.
async function post(url, data) { try { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) }); return r.ok && (await r.json()).sent === true; } catch { return false; } }
form.onsubmit = async (e) => {
  e.preventDefault(); const err = $("#book-err"); err.className = "err";
  if (!check(form)) { err.textContent = "Please fill in the fields marked in red."; return; }
  if (new Date(form.date.value + "T" + form.time.value) < Date.now()) { err.textContent = "That time has already passed. Pick a later one."; form.time.focus(); return; }
  const ride = { id: crypto.randomUUID?.() || String(Date.now()), from: state.from, to: state.to, car: state.car, carName: CARS[state.car].name, km: +route.km.toFixed(1), fare: fareFor(route.km, state.car), date: form.date.value, time: form.time.value, ...people };
  const b = $("button.go", form); b.disabled = true; const sent = await post("api/book.php", { ...ride, name: form.name.value, phone: form.phone.value, website: form.website.value }); b.disabled = false;
  rides.unshift(ride); keep(rides); garage(); err.className = "err ok"; err.textContent = sent ? "Booked. The taxi office has your ride." : "Saved to your rides. Email isn't set up, so nobody was told.";
};
const msg = $("#message");
msg.onsubmit = async (e) => { e.preventDefault(); const err = $(".err", msg); err.className = "err"; if (!check(msg)) { err.textContent = "Add your name, a working email and a message of 10 letters or more."; return; } const sent = await post("api/message.php", Object.fromEntries(new FormData(msg))); err.textContent = sent ? "Sent. We will write back." : "Not sent. Email isn't set up on this site yet."; if (sent) { err.className = "err ok"; msg.reset(); } };

cars(); drawMap(); cabin(); seats(); garage(); setTimeout(() => plan(), 500);
let wait, lastW = innerWidth; addEventListener("resize", () => { clearTimeout(wait); wait = setTimeout(() => { if (innerWidth !== lastW || innerWidth > 900) { lastW = innerWidth; drawMap(); } }, 150); });
