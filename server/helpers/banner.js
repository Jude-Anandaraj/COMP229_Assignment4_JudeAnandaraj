import config from "../../config/config.js";
import { getDbInfo } from "./dbInfo.js";

// Colors for the terminal (copper like the portfolio)
const c = {
  copper: (t) => `\x1b[38;5;173m${t}\x1b[0m`,
  dim: (t) => `\x1b[2m${t}\x1b[0m`,
  green: (t) => `\x1b[32m${t}\x1b[0m`,
  red: (t) => `\x1b[31m${t}\x1b[0m`,
  bold: (t) => `\x1b[1m${t}\x1b[0m`,
};

const row = (label, value) => `  ${c.dim(label.padEnd(12))} ${value}`;

/*
 * Prints a clean summary when the server is ready:
 * where it runs and which database it is connected to.
 */
export default async function printBanner() {
  const db = await getDbInfo();
  const connected = db.state === "connected";
  const counts = Object.entries(db.collections)
    .map(([name, count]) => `${name} ${c.bold(count ?? "-")}`)
    .join(c.dim("  ·  "));
  const lines = [
    "",
    `  ${c.copper("⬢ JA")}  ${c.bold("Jude Anandaraj · Portfolio API")}`,
    c.dim("  " + "─".repeat(52)),
    row("Server", `http://localhost:${config.port}  ${c.dim("(" + config.env + ")")}`),
    row("Frontend", config.clientUrl),
    row("Database", connected ? c.green("● connected") : c.red("● " + db.state)),
    row("Provider", db.kind),
    row("Cluster", db.cluster),
    row("Name", c.bold(db.database || "-")),
    row("Ping", db.pingMs === null ? "-" : `${db.pingMs} ms`),
    row("Collections", counts || "-"),
    row("Admin", config.admin.email),
    c.dim("  " + "─".repeat(52)),
    "",
  ];
  console.log(lines.join("\n"));
}
