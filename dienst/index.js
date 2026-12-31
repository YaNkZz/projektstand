// Kundenansicht (Azure Function). GET liefert die Seite, POST die Daten eines Kunden.
// Umgebungsvariablen: TENANT_ID, CLIENT_ID, CLIENT_SECRET (App mit Tasks.Read.All als Anwendungsrecht)
const crypto = require("crypto")
const fs = require("fs")
const path = require("path")
const GRAPH = "https://graph.microsoft.com/v1.0"

async function appToken() {
  const res = await fetch("https://login.microsoftonline.com/" + process.env.TENANT_ID + "/oauth2/v2.0/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: process.env.CLIENT_ID,
      client_secret: process.env.CLIENT_SECRET, scope: "https://graph.microsoft.com/.default" })
  })
  if (!res.ok) throw new Error("Anmeldung " + res.status)
  return (await res.json()).access_token
}

async function read(token, path) {
  let url = GRAPH + path, items = null
  while (url) {
    const res = await fetch(url, { headers: { Authorization: "Bearer " + token } })
    if (!res.ok) throw new Error("Graph " + res.status)
    const data = await res.json()
    if (!data.value) return data
    items = (items || []).concat(data.value)
    url = data["@odata.nextLink"]
  }
  return items
}

// Nur Titel und Termin verlassen den Dienst, keine Notizen, keine Personen
// Uhrzeit und Ort stehen am Ende des Titels ("2. Workshop, 09:30 bis 12:00 Uhr, Ort: Rathaus") und werden getrennt geliefert
const PLACE = /,?\s*Ort:\s*(.*)$/
const TIME = /,?\s*(\d{1,2}:\d{2})(?:\s*(?:bis|-|–)\s*(\d{1,2}:\d{2}))? Uhr\s*$/
const slim = t => {
  const p = t.title.match(PLACE)
  const rest = p ? t.title.slice(0, p.index) : t.title
  const m = rest.match(TIME)
  return { title: m ? rest.slice(0, m.index) : rest, time: m ? m[1].padStart(5, "0") : null, until: m && m[2] ? m[2].padStart(5, "0") : null, place: p ? p[1].trim() : null,
    due: t.dueDateTime ? t.dueDateTime.slice(0, 10) : null,
    // Workshops und Abklaerungsgespraeche: der Kunde sieht nur den Termin, nicht die Vorbereitungszeit
    start: t.startDateTime && !(t.dueDateTime && /workshop|abkl/i.test(t.title)) ? t.startDateTime.slice(0, 10) : null }
}

const shownName = plan => plan.title.trim()

// Dateien fuer den Kunden: nur der Ordner "Für den Kunden" in seinem Teams Kanal (Ablage des Teams)
const FILES_DRIVE = "b!eVYrgps7pEqDNHFQvhnfmHnUs92CHN1Cn1TpGVZ46EdW5rO8_cInQZ5Hv6VdO5Gm"
async function customerFiles(token, name) {
  try {
    const items = await read(token, "/drives/" + FILES_DRIVE + "/root:/" + encodeURIComponent(name) + "/" + encodeURIComponent("Für den Kunden") + ":/children?$top=200")
    return (items || []).filter(f => f.file).map(f => ({ name: f.name, size: f.size, date: (f.lastModifiedDateTime || "").slice(0, 10), url: f["@microsoft.graph.downloadUrl"] }))
  } catch (e) { return [] }  // Ordner noch nicht angelegt
}

// Kundenlogo: liegt nur in Azure neben diesem Code (logo-<kunde>.png), geht erst nach dem Login raus
function customerLogo(name) {
  const slug = name.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  try { return "data:image/png;base64," + fs.readFileSync(path.join(__dirname, "logo-" + slug + ".png")).toString("base64") } catch (e) { return null }
}

// Ansprechperson: liegt wie das Logo nur in Azure neben diesem Code (kontakt.json), geht erst nach dem Login raus
// Felder: name, rolle, telefon, erreichbar, email
function contactData() {
  try { return JSON.parse(fs.readFileSync(path.join(__dirname, "kontakt.json"), "utf8").replace(/^\uFEFF/, "")) } catch (e) { return null }
}

// "Angemeldet bleiben": statt des Passworts bekommt der Browser einen unterschriebenen Ausweis mit Ablaufdatum.
// Er wird ungueltig nach 30 Tagen, mit neuem Passwort, neuem Link oder neuem CLIENT_SECRET.
const DAYS = 30
const sign = (until, planId, key, check) => crypto.createHmac("sha256", process.env.CLIENT_SECRET).update([until, planId, key, check].join("|")).digest("hex")
const makeToken = (planId, key, check) => { const until = Date.now() + DAYS * 86400000; return until + "." + sign(until, planId, key, check) }
function validToken(token, planId, key, check) {
  const m = /^(\d{13})\.([a-f0-9]{64})$/.exec(token)
  if (!m || !check || Number(m[1]) < Date.now()) return false
  return crypto.timingSafeEqual(Buffer.from(m[2], "hex"), Buffer.from(sign(Number(m[1]), planId, key, check), "hex"))
}

// Nur der Kundenname, fuer das Feld "Benutzername". Braucht den richtigen geheimen Link, aber noch kein Passwort.
async function customerName(planId, key) {
  const token = await appToken()
  const details = await read(token, "/planner/plans/" + planId + "/details")
  if (((details.categoryDescriptions || {}).category25 || "") !== key) return null
  return { name: shownName(await read(token, "/planner/plans/" + planId)) }
}

async function customerData(planId, key, password, remember, ticket) {
  const token = await appToken()
  const details = await read(token, "/planner/plans/" + planId + "/details")
  // Der Schluessel des Kunden steht im Plan selbst (Bezeichnung 25)
  const labels = details.categoryDescriptions || {}
  if ((labels.category25 || "") !== key) return null
  // Passwort pruefen (Pruefwert steht in Bezeichnung 24), oder den Ausweis von "Angemeldet bleiben"
  const stored = labels.category24 || ""
  if (password === undefined) {
    if (!validToken(ticket, planId, key, stored)) return null
  } else if (stored !== crypto.pbkdf2Sync(password, key, 100000, 24, "sha256").toString("hex")) return null
  const [plan, buckets, tasks] = await Promise.all(["", "/buckets", "/tasks"].map(p => read(token, "/planner/plans/" + planId + p)))
  await Promise.all(tasks.filter(t => t.percentComplete < 100).map(async t => {
    try { t.hint = (await read(token, "/planner/tasks/" + t.id + "/bucketTaskBoardFormat")).orderHint || "" }
    catch (e) { t.hint = "" }
  }))
  const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0
  return {
    name: shownName(plan),
    logo: customerLogo(shownName(plan)),
    files: await customerFiles(token, shownName(plan)),
    contact: contactData(),
    token: password !== undefined && remember === true ? makeToken(planId, key, stored) : undefined,
    projects: buckets.map(b => {
      const own = tasks.filter(t => t.bucketId === b.id)
      const open = own.filter(t => t.percentComplete < 100).sort((x, y) => compare(x.hint, y.hint))
      // Fortschritt wie auf der Teamseite: Mittelwert aller Aufgaben
      const first = t => /^\s*abkl/i.test(t.title) ? 0 : 1
      const progress = own.length ? Math.round(own.reduce((sum, t) => sum + t.percentComplete, 0) / own.length) : 0
      return { id: b.id, name: b.name, progress,
        // Erledigt wie auf der Teamseite: erst die Abklaerung, dann nach Titel (Workshop 2 vor Workshop 10)
        done: own.filter(t => t.percentComplete === 100).sort((x, y) => first(x) - first(y) || x.title.localeCompare(y.title, "de", { numeric: true })).map(slim),
        open: open.map(slim) }
    }).filter(p => p.done.length || p.open.length)
  }
}

const PAGE = `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Projektstand</title>
<style>
body{margin:0;background:#f4f6f9;color:#172033;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}
main{max-width:1100px;margin:auto;padding:32px 16px}h1{text-align:center;color:#14213d}#stand{text-align:center;color:#6b7589;font-size:13px}
#form{display:flex;flex-direction:column;align-items:center;gap:10px}#form label{display:block;width:min(320px,100%);text-align:left;font-size:13px;color:#6b7589}#form input{display:block;box-sizing:border-box;width:100%;margin-top:4px;color:#172033;background:#fff}#form input[readonly]{background:#eef0f5}input,button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #c9d0de}#grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))}
section{background:#fff;border-radius:18px;padding:22px;box-shadow:0 10px 30px rgba(20,33,61,.07)}h2{margin:0;font-size:19px;color:#14213d}
h3{margin:18px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6}ul{margin:0;padding-left:18px}
section{border:2px solid #e6e9f0}section.soon{border-color:#f2b600;box-shadow:0 0 0 3px rgba(242,182,0,.18)}section.urgent{border-color:#d32f2f;box-shadow:0 0 0 3px rgba(211,47,47,.16)}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}.percent{font-size:14px;font-weight:700;padding:3px 11px;border-radius:999px;background:#e7f4ee;color:#1f6b4b;white-space:nowrap}
.bar{height:6px;border-radius:99px;background:#edf0f5;overflow:hidden}.bar div{height:100%;background:linear-gradient(90deg,#2f8f68,#5cc299)}
.meta{margin-top:8px;font-size:13px;color:#6b7589}li.late{color:#a32020}li{margin-bottom:10px}li .sub{font-size:13px;color:#6b7589}li.late .sub{color:#a32020}
[hidden]{display:none!important}.buttons{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-bottom:16px}#project,#files,#contact,#logout{cursor:pointer;background:#14213d;color:#fff;border:0;border-radius:999px;padding:10px 26px;font-weight:600}#project.active,#files.active,#contact.active{background:#0d7d7d}
@media(max-width:360px){#project,#files,#contact{padding:10px 18px}}
.note{display:block;margin-top:18px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6;font-weight:700}
.note textarea{display:block;box-sizing:border-box;width:100%;min-height:80px;margin-top:6px;padding:9px 11px;border:1px solid #c9d0de;border-radius:8px;font:15px/1.5 inherit;font-family:inherit;text-transform:none;letter-spacing:normal;font-weight:400;color:#172033;resize:vertical}
.note small{display:block;margin-top:4px;font-size:12px;letter-spacing:normal;text-transform:none;font-weight:400}
#gantt{background:#fff;border:2px solid #e6e9f0;border-radius:18px;padding:18px;overflow-x:auto}.g-inner{min-width:900px}
.g-row{display:grid;grid-template-columns:220px 1fr;min-height:30px}.g-name{position:sticky;left:0;z-index:2;background:#fff;padding:5px 12px 5px 0;font-size:13px;color:#4a5468;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.g-group .g-name{padding-top:14px;font-weight:700;font-size:15px;color:#14213d}.g-track{position:relative;border-bottom:1px solid #f0f2f6}
.g-month{position:absolute;top:0;bottom:0;border-left:1px solid #e6e9f0;padding-left:6px;font-size:12px;color:#8a93a6;white-space:nowrap}
.g-today{position:absolute;top:0;bottom:-1px;width:2px;background:#d32f2f}.g-bar{position:absolute;top:9px;height:12px;min-width:6px;border-radius:99px;background:#3b66c4}
.g-point{position:absolute;top:9px;width:12px;height:12px;margin-left:-6px;background:#3b66c4;transform:rotate(45deg)}
.g-bar.done,.g-point.done{background:#5cc299}.g-bar.late,.g-point.late{background:#d32f2f}.g-week{position:absolute;top:0;bottom:-1px;border-left:1px solid #eef0f5;padding-left:3px;font-size:11px;color:#8a93a6;white-space:nowrap}
.g-task{min-height:48px}.g-date{position:absolute;z-index:1;top:25px;transform:translateX(-50%);padding:0 3px;background:#fff;font-size:12px;color:#172033;white-space:nowrap}
#logo{display:block;width:150px;height:auto;margin:-8px auto 16px}.g-legend{margin-top:12px;font-size:12px;color:#6b7589}

@font-face{font-family:"Playfair Display";font-weight:400;font-display:swap;src:url("https://lahmannconsulting.de/wp-content/uploads/fonts/nuFvD-vYSZviVYUb_rj3ij__anPXJzDwcbmjWBN2PKdFvUDVZNLo_U2r.woff2") format("woff2")}
#banner{display:flex;justify-content:center;align-items:center;gap:24px;padding:0 16px;background:#fff;border-bottom:1px solid #0d7d7d}
#banner img{width:120px;height:120px;flex:none}#banner span{font:400 clamp(20px,5vw,64px)/1.3 "Playfair Display",Georgia,serif;color:#0d7d7d}
@media(max-width:600px){#banner{gap:10px}#banner img{width:64px;height:64px}}
#kontakt{max-width:460px;margin:0 auto}#kontakt dl{margin:14px 0 0}#kontakt dt{margin-top:14px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6;font-weight:700}#kontakt dd{margin:2px 0 0;white-space:pre-line;overflow-wrap:anywhere}#kontakt a{color:#0d7d7d}
#form label.stay{display:flex;align-items:center;gap:8px}#form label.stay input{width:auto;margin:0}
#spin{display:none;width:42px;height:42px;margin:80px auto;border:4px solid #d5e5e5;border-top-color:#0d7d7d;border-radius:50%;animation:spin .9s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
.wait #spin{display:block}.wait #name,.wait #form,.wait #stand{display:none}
#logout{display:block;margin:14px 16px 0 auto;padding:8px 20px;font-size:14px}
#stand.busy::before{content:"";display:inline-block;width:28px;height:28px;vertical-align:middle;border:3px solid #d5e5e5;border-top-color:#0d7d7d;border-radius:50%;animation:spin .9s linear infinite}
#tabs{display:flex;justify-content:center;gap:4px;width:max-content;max-width:100%;box-sizing:border-box;margin:0 auto 16px;padding:5px;background:#fff;border:1px solid #dde2ec;border-radius:999px}
#tabs button{cursor:pointer;border:0;border-radius:999px;background:transparent;color:#4a5468;font-size:13.5px;font-weight:600;padding:9px 18px}#tabs button.active{background:#dcefee;color:#0b6363}
@media(max-width:360px){#tabs button{padding:9px 11px}}
#stand:empty{margin:0}
#calendar{background:#fff;border:2px solid #e6e9f0;border-radius:18px;padding:18px}
.cal-head{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-bottom:14px}.cal-head strong{min-width:140px;text-align:center;font-size:17px;color:#14213d}
.cal-head button{cursor:pointer;font-weight:600;color:#14213d;background:#fff;border:1px solid #c9d0de;border-radius:999px;padding:4px 14px}
.cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.cal-name{font-size:12px;font-weight:700;text-align:center;color:#8a93a6}
.cal-day{min-height:92px;padding:6px;border:1px solid #eef0f5;border-radius:10px}.cal-day.other{background:#fafbfc;color:#aab3c5}.cal-day.today{border:2px solid #0d7d7d}.cal-num{font-size:12px;font-weight:700}
.cal-item{display:block;box-sizing:border-box;width:100%;margin-top:4px;padding:4px 6px;border:0;border-radius:6px;background:#c9d3ee;color:#14213d;font-size:12px;line-height:1.3;text-align:left;overflow-wrap:anywhere;cursor:pointer}
.cal-item span,.cal-item small{display:block}.cal-item small{opacity:.75}.cal-item.done{background:#c9ead9;color:#1f6b4b}.cal-item.late{background:#f8d4d4;color:#a32020}
.cal-empty{display:none;text-align:center;color:#6b7589}
@media(max-width:700px){.cal-grid{grid-template-columns:minmax(0,1fr)}.cal-name,.cal-day:not(.has){display:none}.cal-day{min-height:0}.cal-empty{display:block}}
#termin{box-sizing:border-box;width:min(420px,92vw);max-height:85vh;overflow-y:auto;border:0;border-radius:18px;padding:24px;color:#172033;box-shadow:0 20px 60px rgba(20,33,61,.35)}#termin::backdrop{background:rgba(20,33,61,.45)}
#termin h2{margin:0 0 4px}#termin dt{margin-top:12px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6;font-weight:700}#termin dd{margin:2px 0 0;overflow-wrap:anywhere}
#termin button{display:block;margin:18px 0 0 auto;cursor:pointer;background:#14213d;color:#fff;border:0;border-radius:999px;padding:8px 20px;font-weight:600}
#naechster{max-width:460px;margin:0 auto 16px;text-align:center;border-color:#0d7d7d;cursor:pointer}#naechster small{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6;font-weight:700}
#naechster strong{display:block;margin-top:6px;font-size:19px;color:#14213d}#naechster div{overflow-wrap:anywhere}#naechster .when{display:inline-block;margin-top:10px;font-size:14px;font-weight:700;padding:3px 11px;border-radius:999px;background:#dcefee;color:#0b6363}
.to-cal{display:block;margin:14px auto 0;cursor:pointer;background:#fff;color:#14213d;border:1px solid #14213d;border-radius:999px;padding:8px 20px;font-weight:600;font-size:14px}
#dateien{max-width:460px;margin:0 auto;text-align:center}#dateien ul{list-style:none;padding:0;margin:14px 0 0;text-align:left}#dateien li{border-top:1px solid #eef0f5;padding:10px 0;margin:0;overflow-wrap:anywhere}#dateien a{color:#0d7d7d;font-weight:600}#dateien small{display:block;color:#6b7589}
#termin .to-cal{margin:18px 0 0 auto}#termin .to-cal+button{margin-top:10px}
</style><header id="banner"><img src="https://i0.wp.com/lahmannconsulting.de/wp-content/uploads/2026/07/logo_icon-1.png?resize=240%2C240&ssl=1" alt="" width="120" height="120"><span>Professor Lahmann Consulting</span></header><button id="logout" type="button" hidden>Abmelden</button><main><script>try { if (localStorage.getItem("angemeldet." + location.hash.slice(1).split(".")[0])) document.documentElement.classList.add("wait") } catch (e) {}</script><div id="spin" role="status" aria-label="Wird geladen"></div><h1 id="name">Projektstand</h1><img id="logo" alt="" hidden><form id="form" method="post"><label>Benutzername <input id="user" name="username" type="text" autocomplete="username" readonly></label><label>Passwort <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus></label><label class="stay"><input id="stay" type="checkbox"> Angemeldet bleiben (30 Tage, nur auf eigenen Geräten)</label><button type="submit">Login</button></form><p id="stand"></p><section id="naechster" hidden></section><div class="buttons"><button id="project" type="button" hidden>Projekt</button><button id="files" type="button" hidden>Dateien</button><button id="contact" type="button" hidden>Kontakt</button></div><nav id="tabs" hidden><button type="button" data-view="cards">Karten</button><button type="button" data-view="calendar">Kalender</button><button type="button" data-view="gantt">Diagramm</button></nav><div id="grid"></div><div id="calendar" hidden></div><div id="gantt" hidden></div><dialog id="termin"></dialog><section id="dateien" hidden></section><section id="kontakt" hidden></section></main>
<script>
const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n }
const span = t => t.time ? t.time + (t.until ? " bis " + t.until : "") + " Uhr" : ""
const line = t => {
  const item = el("li")
  const rows = [t.due ? t.due.split("-").reverse().join(".") : "", span(t), t.place].filter(Boolean)
  item.append(el("div", t.title), ...rows.map(v => { const row = el("div", v); row.className = "sub"; return row }))
  return item
}
// Kalendertage bis zum Termin, negativ = vorbei
const daysUntil = due => { const now = new Date(); return Math.round((Date.parse(due) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000) }
// Eigene Notizen des Kunden: bleiben nur in seinem Browser, nichts wird gesendet
function note(id) {
  const box = el("label", "Meine Notizen"), field = el("textarea"), hint = el("small", "Wird nur in diesem Browser gespeichert.")
  const key = "notiz." + id
  box.className = "note"
  try { field.value = localStorage.getItem(key) || "" } catch (e) { hint.textContent = "Speichern ist in diesem Browser nicht möglich." }
  field.oninput = () => {
    try { localStorage.setItem(key, field.value) } catch (e) { hint.textContent = "Speichern ist in diesem Browser nicht möglich." }
  }
  box.append(field, hint)
  return box
}
const short = text => text.length > 24 ? text.slice(0, 23) + "…" : text
// Gantt wie auf der Teamseite, nur zum Ansehen
function renderGantt(projects) {
  const box = document.getElementById("gantt")
  box.replaceChildren()
  const DAY = 86400000
  const dayOf = v => Date.parse(v) / DAY
  const now = new Date(), today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / DAY
  const date = v => v.split("-").reverse().join(".")
  const groups = projects.map(pr => ({ name: pr.name, items: pr.done.map(t => [t, true]).concat(pr.open.map(t => [t, false]))
    .filter(([t]) => t.start || t.due).map(([t, done]) => {
      const a = dayOf(t.start || t.due), b = dayOf(t.due || t.start)
      return { task: t, done, from: Math.min(a, b), to: Math.max(a, b), point: !(t.start && t.due) }
    }).sort((a, b) => a.from - b.from || a.to - b.to) })).filter(g => g.items.length)
  const items = groups.flatMap(g => g.items)
  const div = (cls, text) => { const n = el("div", text); n.className = cls; return n }
  if (!items.length) { box.append(div("g-legend", "Noch keine Aufgabe hat ein Datum.")); return }
  const first = new Date(Math.min(today, ...items.map(i => i.from)) * DAY)
  const last = new Date(Math.max(today, ...items.map(i => i.to)) * DAY)
  const min = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1) / DAY
  const max = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() + 1, 1) / DAY
  const pos = d => (d - min) / (max - min) * 100 + "%"
  const inner = div("g-inner")
  const mark = (track, cls, left) => { const n = div(cls); n.style.left = left; track.append(n); return n }
  const row = (name, cls) => {
    const line = div(cls ? "g-row " + cls : "g-row"), title = div("g-name", name), track = div("g-track")
    title.title = name; line.append(title, track); inner.append(line)
    return track
  }
  const head = row("")
  const step = Math.ceil((max - min) / 300)
  for (let d = new Date(min * DAY); d.getTime() / DAY < max; d.setUTCMonth(d.getUTCMonth() + step))
    mark(head, "g-month", pos(d.getTime() / DAY)).textContent = d.toLocaleDateString("de-DE", { month: "short", year: "2-digit", timeZone: "UTC" })
  // Wochenlinien: jeder Montag mit Datum (Tag 0 = Donnerstag, 01.01.1970)
  const mondays = []
  for (let d = min + (4 - (min % 7) + 7) % 7; d < max; d += 7) mondays.push(d)
  const every = Math.ceil(mondays.length / 18)  // bei langen Zeitraeumen nicht jede Linie beschriften
  const weeks = row("")
  mondays.forEach((d, i) => {
    const line = mark(weeks, "g-week", pos(d))
    if (i % every === 0 && (max - d) > 3) line.textContent = new Date(d * DAY).toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", timeZone: "UTC" })
  })
  mark(head, "g-today", pos(today + 0.5))
  for (const group of groups) {
    const groupTrack = row(group.name, "g-group")
    mondays.forEach(d => mark(groupTrack, "g-week", pos(d)))
    mark(groupTrack, "g-today", pos(today + 0.5))
    for (const item of group.items) {
      const t = item.task, track = row(t.title, "g-task")
      mondays.forEach(d => mark(track, "g-week", pos(d)))
      mark(track, "g-today", pos(today + 0.5))
      const state = item.done ? " done" : t.due && dayOf(t.due) < today ? " late" : ""
      const node = mark(track, (item.point ? "g-point" : "g-bar") + state, pos(item.point ? item.from + 0.5 : item.from))
      if (!item.point) node.style.width = (item.to - item.from + 1) / (max - min) * 100 + "%"
      // Datum sichtbar unter Raute bzw. Balken
      const day = v => new Date(v).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
      const text = (item.point ? day(t.due || t.start) : date(t.start) + " bis " + date(t.due)) + (t.time ? ", " + span(t) : "")
        + (t.place ? ", " + short(t.place) : "")
      node.title = t.title + ": " + text
      const label = div("g-date", text)
      const center = (item.point ? item.from + .5 - min : (item.from + item.to + 1) / 2 - min) / (max - min)
      const half = Math.ceil(text.length * 3.2) + 4 + "px"
      label.style.left = "clamp(" + half + ", " + center * 100 + "%, calc(100% - " + half + "))"
      track.append(label)
    }
  }
  const missing = projects.reduce((n, pr) => n + pr.done.length + pr.open.length, 0) - items.length
  box.append(inner, div("g-legend", "Blau offen, Grün erledigt, Rot überfällig, rote Linie heute, Raute einzelner Termin."
    + (missing ? " Ohne Datum und daher nicht gezeigt: " + missing : "")))
}
// Dateien zum Herunterladen
function renderFiles(files) {
  const list = el("ul")
  for (const f of files) {
    const item = el("li"), link = el("a", f.name)
    link.href = f.url; link.rel = "noopener"
    const size = f.size >= 1048576 ? (f.size / 1048576).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " MB" : Math.max(1, Math.round(f.size / 1024)) + " KB"
    item.append(link, el("small", [f.date.split("-").reverse().join("."), size].join(", ")))
    list.append(item)
  }
  document.getElementById("dateien").replaceChildren(el("h2", "Dateien"), files.length ? list : el("p", "Noch keine Dateien hinterlegt."))
}
// Kontaktseite: Name, Rolle, Telefon, Erreichbarkeit, E-Mail
function renderContact(c) {
  const box = document.getElementById("kontakt"), list = el("dl")
  const link = (href, text) => { const a = el("a", text); a.href = href; return a }
  const rows = [["Name", c.name], ["Rolle", c.rolle], ["Erreichbar", c.erreichbar], ["Telefon", c.telefon && link("tel:" + c.telefon.replace(/[^+0-9]/g, ""), c.telefon)],
    ["E-Mail", c.email && link("mailto:" + c.email, c.email)]]
  for (const [label, value] of rows) {
    if (!value) continue
    const dd = el("dd"); dd.append(value)
    list.append(el("dt", label), dd)
  }
  box.replaceChildren(el("h2", "Kontakt"), list)
}
// Kalender wie auf der Teamseite, nur zum Ansehen
let events = [], month = new Date(new Date().getFullYear(), new Date().getMonth(), 1)
const two = n => String(n).padStart(2, "0")
const isoDay = d => d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate())
function renderCalendar() {
  const button = (text, action, label) => {
    const node = el("button", text)
    node.type = "button"; node.onclick = action
    if (label) node.setAttribute("aria-label", label)
    return node
  }
  const div = (cls, text) => { const n = el("div", text); n.className = cls; return n }
  const y = month.getFullYear(), m = month.getMonth(), now = new Date()
  const go = (yy, mm) => { month = new Date(yy, mm, 1); renderCalendar() }
  const head = div("cal-head")
  head.append(button("‹", () => go(y, m - 1), "Voriger Monat"), el("strong", month.toLocaleDateString("de-DE", { month: "long", year: "numeric" })),
    button("›", () => go(y, m + 1), "Nächster Monat"), button("Heute", () => go(now.getFullYear(), now.getMonth())))
  const grid = div("cal-grid")
  for (const name of ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"]) grid.append(div("cal-name", name))
  const lead = (month.getDay() + 6) % 7
  const cells = Math.ceil((lead + new Date(y, m + 1, 0).getDate()) / 7) * 7
  let shown = 0
  for (let i = 0; i < cells; i++) {
    const day = new Date(y, m, 1 - lead + i), key = isoDay(day)
    const list = events.filter(e => e.task.due === key).sort((a, b) => (a.task.time || "").localeCompare(b.task.time || ""))
    const cell = div("cal-day" + (day.getMonth() === m ? "" : " other") + (key === isoDay(now) ? " today" : "") + (list.length ? " has" : ""))
    cell.append(div("cal-num", day.toLocaleDateString("de-DE", { day: "numeric", ...(day.getDate() === 1 ? { month: "short" } : {}) })))
    for (const e of list) {
      shown++
      const item = button("", () => openEvent(e))
      item.className = "cal-item" + (e.done ? " done" : key < isoDay(now) ? " late" : "")
      for (const text of [span(e.task), e.task.title]) if (text) item.append(el("span", text))
      item.append(el("small", e.project))
      cell.append(item)
    }
    grid.append(cell)
  }
  document.getElementById("calendar").replaceChildren(head, grid, ...(shown ? [] : [div("cal-empty", "Keine Termine in diesem Monat.")]))
}
// Termin als Kalenderdatei (.ics) fuer Outlook, iPhone und Android
function toCalendar(e) {
  const t = e.task
  const clean = v => String(v).replace(/\\\\/g, "\\\\\\\\").replace(/;/g, "\\\\;").replace(/,/g, "\\\\,").replace(/\\r?\\n/g, "\\\\n")
  const day = t.due.replace(/-/g, "")
  const clock = v => v.replace(":", "") + "00"
  let when
  if (t.time) {
    const end = t.until || two((Number(t.time.slice(0, 2)) + 1) % 24) + t.time.slice(2)
    when = ["DTSTART:" + day + "T" + clock(t.time), "DTEND:" + day + "T" + clock(end)]
  } else when = ["DTSTART;VALUE=DATE:" + day, "DTEND;VALUE=DATE:" + new Date(Date.parse(t.due) + 86400000).toISOString().slice(0, 10).replace(/-/g, "")]
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Lahmann Consulting//Projektstand//DE", "BEGIN:VEVENT",
    "UID:" + day + "-" + encodeURIComponent(e.project + "-" + t.title) + "@lahmannconsulting.de",
    "DTSTAMP:" + new Date().toISOString().replace(/[-:]|\\.\\d+/g, ""), ...when,
    "SUMMARY:" + clean(t.title + " (" + e.project + ")"), ...(t.place ? ["LOCATION:" + clean(t.place)] : []), "END:VEVENT", "END:VCALENDAR"]
  const link = el("a")
  link.href = URL.createObjectURL(new Blob([lines.join("\\r\\n") + "\\r\\n"], { type: "text/calendar;charset=utf-8" }))
  link.download = "Termin.ics"
  document.body.append(link); link.click(); link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 60000)
}
function calendarButton(e) {
  const button = el("button", "In meinen Kalender")
  button.type = "button"; button.className = "to-cal"
  button.onclick = event => { event.stopPropagation(); toCalendar(e) }
  return button
}
const upcoming = e => !e.done && daysUntil(e.task.due) >= 0
function renderNext() {
  const box = document.getElementById("naechster")
  const next = events.filter(upcoming).sort((a, b) => (a.task.due + (a.task.time || "")).localeCompare(b.task.due + (b.task.time || "")))[0]
  box.dataset.empty = next ? "" : "1"
  if (!next) return box.replaceChildren()
  const t = next.task, days = daysUntil(t.due)
  const date = new Date(t.due).toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
  const when = el("span", days === 0 ? "heute" : days === 1 ? "morgen" : "in " + days + " Tagen")
  when.className = "when"
  box.replaceChildren(el("small", "Nächster Termin"), el("strong", t.title),
    ...[next.project, date, span(t), t.place].filter(Boolean).map(v => el("div", v)), when, calendarButton(next))
  box.onclick = () => openEvent(next)
}
// Fenster zum Termin, ein Klick daneben schliesst es
function openEvent(e) {
  const dialog = document.getElementById("termin"), list = el("dl"), close = el("button", "Schließen")
  const t = e.task
  const day = new Date(t.due).toLocaleDateString("de-DE", { weekday: "long", day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" })
  for (const [label, value] of [["Projekt", e.project], ["Datum", day], ["Uhrzeit", span(t)], ["Ort", t.place], ["Stand", e.done ? "Erledigt" : ""]])
    if (value) list.append(el("dt", label), el("dd", value))
  close.type = "button"; close.onclick = () => dialog.close()
  dialog.replaceChildren(el("h2", t.title), list, ...(upcoming(e) ? [calendarButton(e)] : []), close)
  dialog.showModal()
}
{
  const dialog = document.getElementById("termin")
  const outside = e => {
    const r = dialog.getBoundingClientRect()
    return e.target === dialog && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
  }
  let startedOutside = false
  dialog.onpointerdown = e => { startedOutside = outside(e) }
  dialog.onclick = e => { if (startedOutside && outside(e)) dialog.close() }
}
let view = "cards", contact = false, files = false
function showView() {
  const side = contact || files
  document.getElementById("grid").hidden = view !== "cards" || side
  document.getElementById("calendar").hidden = view !== "calendar" || side
  document.getElementById("gantt").hidden = view !== "gantt" || side
  document.getElementById("kontakt").hidden = !contact
  document.getElementById("dateien").hidden = !files
  const next = document.getElementById("naechster")
  next.hidden = next.dataset.empty === "1"
  document.getElementById("tabs").hidden = side
  for (const tab of document.getElementById("tabs").children) {
    tab.classList.toggle("active", tab.dataset.view === view)
    tab.setAttribute("aria-pressed", tab.dataset.view === view)
  }
  for (const [id, active] of [["project", !side], ["files", files], ["contact", contact]]) {
    const button = document.getElementById(id)
    button.classList.toggle("active", active)
    button.setAttribute("aria-pressed", active)
  }
}
for (const tab of document.getElementById("tabs").children) tab.onclick = () => { view = tab.dataset.view; showView() }
document.getElementById("project").onclick = () => { contact = files = false; showView() }
document.getElementById("contact").onclick = () => { contact = true; files = false; showView() }
// beim Oeffnen neu laden, weil die Download Adressen nur kurz gelten
document.getElementById("files").onclick = () => {
  files = true; contact = false; showView()
  load().catch(() => say("Die Dateien konnten nicht geladen werden. Bitte die Seite neu laden."))
}
// Meldung unter dem Namen; waehrend geladen wird, steht dort ein drehender Kreis
function say(text) { const line = document.getElementById("stand"); line.className = ""; line.removeAttribute("aria-label"); line.textContent = text }
function busy() { const line = document.getElementById("stand"); line.textContent = ""; line.className = "busy"; line.setAttribute("aria-label", "Wird geladen") }
let password = ""  // nur im Arbeitsspeicher
// Ausweis fuer "Angemeldet bleiben", je Kunde
const ticket = "angemeldet." + location.hash.slice(1).split(".")[0]
function saved() { try { return localStorage.getItem(ticket) || "" } catch (e) { return "" } }
function forget() { try { localStorage.removeItem(ticket) } catch (e) {} }
async function load() {
  const [p, k] = location.hash.slice(1).split(".")
  const stay = document.getElementById("stay")
  const body = password ? { p, k, pw: password, remember: !!(stay && stay.checked) } : { p, k, token: saved() }
  const res = await fetch(location.pathname, { method: "POST", body: JSON.stringify(body) })
  if (!res.ok) throw Object.assign(new Error(), { status: res.status })
  const data = await res.json()
  if (data.token) try { localStorage.setItem(ticket, data.token) } catch (e) {}
  document.getElementById("logout").hidden = !saved()
  // Dem Browser die gelungene Anmeldung zeigen, damit er das Speichern anbietet
  const form = document.getElementById("form")
  if (form) {  // nur bei der ersten Anmeldung
    if (password && window.PasswordCredential) {
      navigator.credentials.store(new PasswordCredential({ id: data.name, password })).catch(() => {})
    }
    history.replaceState(null, "", location.href)
    form.remove()
  }
  document.getElementById("name").textContent = data.name
  if (data.logo) {
    const logo = document.getElementById("logo")
    logo.src = data.logo; logo.alt = "Logo " + data.name; logo.hidden = false
  }
  // Zuerst nach dem naechsten offenen Termin (ueberfaellige ganz vorn, ohne Termin ans Ende)
  const nextDate = pr => pr.open.map(t => t.due).filter(Boolean).sort()[0] || "9999"
  data.projects.sort((a, b) => nextDate(a).localeCompare(nextDate(b)) || b.progress - a.progress)
  document.getElementById("grid").replaceChildren(...data.projects.map(pr => {
    const card = el("section"), top = el("div"), bar = el("div"), fill = el("div"), meta = el("div", pr.done.length + " von " + (pr.done.length + pr.open.length) + " Aufgaben erledigt")
    top.className = "top"; bar.className = "bar"; meta.className = "meta"
    const percent = el("span", pr.progress + " %"); percent.className = "percent"
    fill.style.width = pr.progress + "%"; bar.append(fill); top.append(el("h2", pr.name), percent); card.append(top, bar, meta)
    // Rand: gelb ab 7 Tagen, rot ab 3 Tagen vor dem Workshop (auch wenn ueberfaellig)
    const workshop = pr.open.filter(t => /workshop/i.test(t.title) && t.due).sort((a, b) => a.due.localeCompare(b.due))[0]
    if (workshop && daysUntil(workshop.due) <= 7) card.className = daysUntil(workshop.due) <= 3 ? "urgent" : "soon"
    for (const [title, list] of [["Erledigt", pr.done], ["Als Nächstes", pr.open.slice(0, 1)], ["Weitere Schritte", pr.open.slice(1)]]) {
      if (!list.length) continue
      const ul = el("ul"); ul.append(...list.map(t => {
        const item = line(t)
        // Naechster Schritt rot, wenn der Termin vorbei ist
        if (title === "Als Nächstes" && t.due && daysUntil(t.due) < 0) item.className = "late"
        return item
      })); card.append(el("h3", title), ul)
    }
    card.append(note(p + "." + pr.id))
    return card
  }))
  renderGantt(data.projects)
  events = data.projects.flatMap(pr => pr.done.map(t => [t, true]).concat(pr.open.map(t => [t, false]))
    .filter(([t]) => t.due).map(([task, done]) => ({ task, done, project: pr.name })))
  renderCalendar()
  renderNext()
  renderFiles(data.files || [])
  document.getElementById("project").hidden = false
  document.getElementById("files").hidden = false
  if (data.contact) renderContact(data.contact)
  else contact = false
  document.getElementById("contact").hidden = !data.contact
  showView()
  say("")
}
// Kundenname vorab als Benutzername eintragen
const [plan, secret] = location.hash.slice(1).split(".")
fetch(location.pathname, { method: "POST", body: JSON.stringify({ p: plan, k: secret }) })
  .then(res => res.ok ? res.json() : null)
  .then(data => { const field = document.getElementById("user"); if (data && field) field.value = data.name })
  .catch(() => {})
document.getElementById("logout").onclick = () => { forget(); location.reload() }
// Schon angemeldet: ohne Passwort laden, bis dahin nur das Ladezeichen
const ready = () => document.documentElement.classList.remove("wait")
if (saved()) {
  load().then(ready, e => {
    if (e.status === 404) forget()  // abgelaufen oder Passwort geaendert
    ready()
    say(e.status === 404 ? "Bitte neu anmelden." : "Laden hat nicht geklappt. Bitte erneut anmelden oder später versuchen.")
  })
} else ready()
document.getElementById("form").onsubmit = e => {
  e.preventDefault()
  password = document.getElementById("pw").value
  busy()
  load().catch(() => say("Passwort oder Link ist nicht gültig."))
}
</script></html>`

module.exports = async function (context, req) {
  const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }
  if (req.method === "GET") {
    context.res = { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" }, body: PAGE }
    return
  }
  try {
    const { p, k, pw, remember, token } = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {}
    const valid = /^[\w-]{20,40}$/.test(p || "") && /^[a-f0-9]{48}$/.test(k || "")
    const data = !valid ? null : typeof token === "string" ? await customerData(p, k, undefined, false, token)
      : pw === undefined ? await customerName(p, k)
      : typeof pw === "string" && pw.length >= 10 ? await customerData(p, k, pw, remember) : null
    context.res = data
      ? { headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(data) }
      : { status: 404, headers, body: "" }
  } catch (e) {
    context.log(e.message)
    context.res = { status: 500, headers, body: "" }
  }
}
