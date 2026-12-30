// Kundenansicht (Azure Function). GET liefert die Seite, POST die Daten eines Kunden.
// Umgebungsvariablen: TENANT_ID, CLIENT_ID, CLIENT_SECRET (App mit Tasks.Read.All als Anwendungsrecht)
const crypto = require("crypto")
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
const slim = t => ({ title: t.title, due: t.dueDateTime ? t.dueDateTime.slice(0, 10) : null })

async function customerData(planId, key, password) {
  const token = await appToken()
  const details = await read(token, "/planner/plans/" + planId + "/details")
  // Der Schluessel des Kunden steht im Plan selbst (Bezeichnung 25)
  const labels = details.categoryDescriptions || {}
  if ((labels.category25 || "") !== key) return null
  // Passwort pruefen (Pruefwert steht in Bezeichnung 24)
  const check = crypto.pbkdf2Sync(password, key, 100000, 24, "sha256").toString("hex")
  if ((labels.category24 || "") !== check) return null
  const [plan, buckets, tasks] = await Promise.all(["", "/buckets", "/tasks"].map(p => read(token, "/planner/plans/" + planId + p)))
  await Promise.all(tasks.filter(t => t.percentComplete < 100).map(async t => {
    try { t.hint = (await read(token, "/planner/tasks/" + t.id + "/bucketTaskBoardFormat")).orderHint || "" }
    catch (e) { t.hint = "" }
  }))
  const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0
  return {
    name: /proje[kc]t[^a-z]*manage?ment/i.test(plan.title) ? "Kunde" : plan.title,
    projects: buckets.map(b => {
      const own = tasks.filter(t => t.bucketId === b.id)
      const open = own.filter(t => t.percentComplete < 100).sort((x, y) => compare(x.hint, y.hint))
      // Fortschritt wie auf der Teamseite: Mittelwert aller Aufgaben
      const progress = own.length ? Math.round(own.reduce((sum, t) => sum + t.percentComplete, 0) / own.length) : 0
      return { name: b.name, progress,
        done: own.filter(t => t.percentComplete === 100).sort((x, y) => x.title.localeCompare(y.title, "de", { numeric: true })).map(slim),
        open: open.map(slim) }
    }).filter(p => p.done.length || p.open.length)
  }
}

const PAGE = `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Projektstand</title>
<style>
body{margin:0;background:#f4f6f9;color:#172033;font:15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif}
main{max-width:1100px;margin:auto;padding:32px 16px}h1{text-align:center;color:#14213d}#stand{text-align:center;color:#6b7589;font-size:13px}
#form{text-align:center}input,button{font:inherit;padding:8px 12px;border-radius:8px;border:1px solid #c9d0de}#grid{display:grid;gap:20px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))}
section{background:#fff;border-radius:18px;padding:22px;box-shadow:0 10px 30px rgba(20,33,61,.07)}h2{margin:0;font-size:19px;color:#14213d}
h3{margin:18px 0 6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#8a93a6}ul{margin:0;padding-left:18px}
section{border:2px solid #e6e9f0}section.soon{border-color:#f2b600;box-shadow:0 0 0 3px rgba(242,182,0,.18)}section.urgent{border-color:#d32f2f;box-shadow:0 0 0 3px rgba(211,47,47,.16)}
.top{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:14px}.percent{font-size:14px;font-weight:700;padding:3px 11px;border-radius:999px;background:#e7f4ee;color:#1f6b4b;white-space:nowrap}
.bar{height:6px;border-radius:99px;background:#edf0f5;overflow:hidden}.bar div{height:100%;background:linear-gradient(90deg,#2f8f68,#5cc299)}
.meta{margin-top:8px;font-size:13px;color:#6b7589}li.late{color:#a32020}
</style><main><h1 id="name">Projektstand</h1><form id="form"><label>Passwort <input id="pw" type="password" required autofocus></label> <button>Anzeigen</button></form><p id="stand"></p><div id="grid"></div></main>
<script>
const el = (tag, text) => { const n = document.createElement(tag); if (text) n.textContent = text; return n }
const line = t => el("li", t.title + (t.due ? " (" + t.due.split("-").reverse().join(".") + ")" : ""))
// Kalendertage bis zum Termin, negativ = vorbei
const daysUntil = due => { const now = new Date(); return Math.round((Date.parse(due) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000) }
async function load() {
  const [p, k] = location.hash.slice(1).split(".")
  const res = await fetch(location.pathname, { method: "POST", body: JSON.stringify({ p, k, pw: document.getElementById("pw").value }) })
  if (!res.ok) throw new Error()
  const data = await res.json()
  document.getElementById("form").hidden = true
  document.getElementById("name").textContent = data.name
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
    return card
  }))
  document.getElementById("stand").textContent = "Stand: " + new Date().toLocaleString("de-DE")
}
document.getElementById("form").onsubmit = e => {
  e.preventDefault()
  document.getElementById("stand").textContent = "Lade ..."
  load().catch(() => document.getElementById("stand").textContent = "Passwort oder Link ist nicht gültig.")
}
</script></html>`

module.exports = async function (context, req) {
  const headers = { "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" }
  if (req.method === "GET") {
    context.res = { headers: { ...headers, "Content-Type": "text/html; charset=utf-8" }, body: PAGE }
    return
  }
  try {
    const { p, k, pw } = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {}
    const valid = /^[\w-]{20,40}$/.test(p || "") && /^[a-f0-9]{48}$/.test(k || "")
    const data = valid && typeof pw === "string" && pw.length >= 10 ? await customerData(p, k, pw) : null
    context.res = data
      ? { headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(data) }
      : { status: 404, headers, body: "" }
  } catch (e) {
    context.log(e.message)
    context.res = { status: 500, headers, body: "" }
  }
}
