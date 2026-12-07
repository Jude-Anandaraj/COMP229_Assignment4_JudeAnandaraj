/*
 * The page shown at http://localhost:3000 (the backend home route).
 * Same colors and fonts as the portfolio. No secrets are shown:
 * only the cluster host, database name, and how many documents each collection has.
 */
const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const routes = [
  ["POST", "/auth/signin", "Sign in, returns a JWT token", "public"],
  ["GET", "/auth/signout", "Sign out", "public"],
  ["POST", "/api/users", "Sign up", "public"],
  ["GET", "/api/users", "List users", "admin"],
  ["GET PUT DELETE", "/api/users/:id", "One account", "owner"],
  ["GET", "/api/projects", "Read projects", "signed in"],
  ["POST PUT DELETE", "/api/projects", "Manage projects", "admin"],
  ["GET", "/api/qualifications", "Read qualifications", "signed in"],
  ["POST PUT DELETE", "/api/qualifications", "Manage qualifications", "admin"],
  ["POST", "/api/contacts", "Contact form", "public"],
  ["GET", "/api/contacts", "Read messages", "signed in"],
  ["PUT DELETE", "/api/contacts", "Manage messages", "admin"],
];

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  return h ? `${h}h ${m}m` : m ? `${m}m ${s}s` : `${s}s`;
}

export default function statusPage({ db, port, env, clientUrl }) {
  const connected = db.state === "connected";
  const collectionCards = Object.entries(db.collections)
    .map(
      ([name, count]) => `
        <div class="stat">
          <span class="stat-num">${count ?? "–"}</span>
          <span class="stat-label">${escapeHtml(name)}</span>
        </div>`,
    )
    .join("");
  const routeRows = routes
    .map(
      ([method, path, what, who]) => `
        <tr>
          <td><span class="method">${escapeHtml(method)}</span></td>
          <td><code>${escapeHtml(path)}</code></td>
          <td>${escapeHtml(what)}</td>
          <td><span class="who who-${who.replace(" ", "-")}">${escapeHtml(who)}</span></td>
        </tr>`,
    )
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta http-equiv="refresh" content="30" />
<title>API Status | Jude Anandaraj</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,680&family=Outfit:wght@400;500;600&display=swap" rel="stylesheet" />
<style>
  :root {
    --paper: #101214; --paper-raised: #181b21; --ink: #f2eee6; --ink-soft: #b8b3a8;
    --line: #2c3138; --copper: #e08a3c; --copper-deep: #f0b27a; --ok: #7fd49b; --bad: #ff8a70;
    --serif: "Fraunces", Georgia, serif; --sans: "Outfit", "Segoe UI", sans-serif;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; min-height: 100vh; color: var(--ink); font: 1.02rem/1.6 var(--sans);
    background: radial-gradient(circle at top left, rgba(224,138,60,.14), transparent 34rem),
                radial-gradient(circle at bottom right, rgba(224,138,60,.06), transparent 30rem), var(--paper);
  }
  .wrap { width: min(1080px, 100% - 2rem); margin: 0 auto; padding: 2.2rem 0 3rem; }
  header.top { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;
    padding-bottom: 1.4rem; border-bottom: 1px solid var(--line); }
  .brand { display: flex; align-items: center; gap: .7rem; color: var(--ink); text-decoration: none;
    font: 680 1.15rem var(--serif); }
  .brand svg { width: 2.4rem; height: 2.4rem; }
  .brand polygon { fill: var(--copper); }
  .brand text { fill: #101214; font: 680 18px var(--serif); }
  .pill { display: inline-flex; align-items: center; gap: .55rem; padding: .4rem .9rem; border-radius: 999px;
    border: 1px solid var(--line); background: var(--paper-raised); font-weight: 600; font-size: .9rem; }
  .dot { width: .6rem; height: .6rem; border-radius: 50%; background: ${connected ? "var(--ok)" : "var(--bad)"};
    box-shadow: 0 0 0 0 ${connected ? "rgba(127,212,155,.6)" : "rgba(255,138,112,.6)"}; animation: pulse 2s infinite; }
  @keyframes pulse { 70% { box-shadow: 0 0 0 .55rem transparent; } 100% { box-shadow: 0 0 0 0 transparent; } }
  .kicker { margin: 2.4rem 0 .4rem; color: var(--copper-deep); font-size: .78rem; font-weight: 600;
    letter-spacing: .16em; text-transform: uppercase; }
  h1 { margin: 0; font: 560 clamp(2.2rem, 1.4rem + 3vw, 3.6rem)/1.05 var(--serif); letter-spacing: -.03em; }
  h1 em { font-style: normal; color: var(--copper); }
  .lede { color: var(--ink-soft); max-width: 40rem; margin: .8rem 0 0; }
  .grid { display: grid; grid-template-columns: 1.3fr 1fr; gap: 1.2rem; margin-top: 2rem; }
  .card { background: var(--paper-raised); border: 1px solid var(--line); border-radius: 18px; padding: 1.4rem 1.5rem;
    box-shadow: 0 16px 40px rgba(0,0,0,.35); }
  .card h2 { margin: 0 0 1rem; font: 560 1.35rem var(--serif); }
  .db { border-left: 4px solid var(--copper); }
  dl { margin: 0; display: grid; gap: .65rem; }
  dl div { display: grid; grid-template-columns: 8.5rem 1fr; gap: .6rem; padding-bottom: .65rem; border-bottom: 1px dashed var(--line); }
  dl div:last-child { border-bottom: 0; padding-bottom: 0; }
  dt { color: var(--ink-soft); }
  dd { margin: 0; font-weight: 600; overflow-wrap: anywhere; }
  .ok { color: var(--ok); } .bad { color: var(--bad); }
  .stats { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; }
  .stat { display: grid; padding: 1rem; border-radius: 14px; background: #121418; border: 1px solid var(--line); }
  .stat-num { font: 680 2rem/1 var(--serif); color: var(--copper-deep); }
  .stat-label { margin-top: .35rem; color: var(--ink-soft); font-size: .85rem; text-transform: uppercase; letter-spacing: .1em; }
  table { width: 100%; border-collapse: collapse; font-size: .95rem; }
  th { text-align: left; color: var(--ink-soft); font-weight: 500; font-size: .78rem; letter-spacing: .12em;
    text-transform: uppercase; padding: 0 .6rem .7rem 0; }
  td { padding: .65rem .6rem .65rem 0; border-top: 1px solid var(--line); vertical-align: top; }
  code { font: 500 .9rem ui-monospace, Consolas, monospace; color: var(--ink); }
  .method { font: 600 .72rem ui-monospace, Consolas, monospace; color: var(--copper-deep); letter-spacing: .04em; }
  .who { display: inline-block; padding: .1rem .55rem; border-radius: 999px; font-size: .78rem; font-weight: 600;
    border: 1px solid var(--line); color: var(--ink-soft); white-space: nowrap; }
  .who-admin { color: var(--copper-deep); border-color: rgba(224,138,60,.5); }
  .who-signed-in, .who-owner { color: var(--ink); }
  .routes { margin-top: 1.2rem; overflow-x: auto; }
  .actions { display: flex; gap: .8rem; flex-wrap: wrap; margin-top: 1.6rem; }
  .button { display: inline-block; border-radius: 999px; padding: .7rem 1.15rem; background: var(--copper); color: #101214;
    font-weight: 600; text-decoration: none; }
  .button-ghost { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1.5px var(--ink); }
  .button-ghost:hover { box-shadow: inset 0 0 0 1.5px var(--copper); color: var(--copper-deep); }
  footer { margin-top: 2.4rem; padding-top: 1.2rem; border-top: 1px solid var(--line); color: var(--ink-soft); font-size: .9rem;
    display: flex; justify-content: space-between; flex-wrap: wrap; gap: .5rem; }
  @media (max-width: 760px) {
    .grid { grid-template-columns: 1fr; }
    dl div { grid-template-columns: 1fr; gap: .1rem; }
    td:nth-child(3), th:nth-child(3) { display: none; }
  }
  @media (prefers-reduced-motion: reduce) { .dot { animation: none; } }
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <a class="brand" href="${escapeHtml(clientUrl)}">
      <svg viewBox="0 0 64 64" aria-hidden="true"><polygon points="32,4 56,18 56,46 32,60 8,46 8,18" /><text x="32" y="39" text-anchor="middle">JA</text></svg>
      Jude Anandaraj
    </a>
    <span class="pill"><span class="dot"></span>${connected ? "All systems running" : "Database " + escapeHtml(db.state)}</span>
  </header>

  <p class="kicker">Portfolio API · Express + MongoDB</p>
  <h1>Backend is <em>${connected ? "live" : escapeHtml(db.state)}</em>.</h1>
  <p class="lede">This server powers the portfolio: sign in and sign up, user roles, and the projects,
    qualifications, and contact messages stored in the database.</p>

  <section class="grid">
    <article class="card db">
      <h2>Connected database</h2>
      <dl>
        <div><dt>Status</dt><dd class="${connected ? "ok" : "bad"}">${escapeHtml(db.state)}</dd></div>
        <div><dt>Provider</dt><dd>${escapeHtml(db.kind)}</dd></div>
        <div><dt>Cluster</dt><dd>${escapeHtml(db.cluster)}</dd></div>
        <div><dt>Database</dt><dd>${escapeHtml(db.database || "–")}</dd></div>
        <div><dt>Ping</dt><dd>${db.pingMs === null ? "–" : db.pingMs + " ms"}</dd></div>
      </dl>
    </article>
    <article class="card">
      <h2>Collections</h2>
      <div class="stats">${collectionCards || '<p class="bad">No connection yet.</p>'}</div>
    </article>
  </section>

  <section class="card routes">
    <h2>API routes</h2>
    <table>
      <thead><tr><th>Method</th><th>Route</th><th>What it does</th><th>Access</th></tr></thead>
      <tbody>${routeRows}</tbody>
    </table>
  </section>

  <div class="actions">
    <a class="button" href="${escapeHtml(clientUrl)}">Open the portfolio</a>
    <a class="button button-ghost" href="/api/status">Status as JSON</a>
  </div>

  <footer>
    <span>Port ${escapeHtml(port)} · ${escapeHtml(env)} · Node ${escapeHtml(process.version)} · Mongoose ${escapeHtml(db.mongooseVersion)}</span>
    <span>Up ${formatUptime(process.uptime())} · refreshes every 30 s</span>
  </footer>
</div>
</body>
</html>`;
}
