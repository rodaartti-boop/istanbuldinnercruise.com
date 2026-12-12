/* Run: node tests/price-parity.mjs   Checks that js/price.js (page) and api/lib/price.php (server) give the same totals. */
import "../js/price.js";
import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
const PR = globalThis.IDC_PRICE;
const S = JSON.parse(readFileSync(new URL("../data/settings.json", import.meta.url)));
S.products = JSON.parse(readFileSync(new URL("../data/products.json", import.meta.url))).products;
S.products.push({ id: "gun-batimi", type: "daily", prices: { adult: 40.5, child: "", baby: 3 }, tables: { mode: "booking", win: 5, vip: "" }, drinks: 12, transfer: false },
  { id: "ozel", type: "date", date: "2027-02-14", prices: { adult: 90, child: 45 }, tables: { mode: "perAdult", win: 110, vip: null }, drinks: "", transfer: true });
const list = PR.products(S.products, S), r = n => Math.floor(Math.random() * n), pick = a => a[r(a.length)];
const cases = Array.from({ length: 500 }, () => {
  const b = { product: pick([...list.map(p => p.id), "yok"]), adults: 1 + r(8), kids: r(4), babies: r(3), table: pick(["std", "win", "vip"]), drinks: pick(["soft", "alc"]), transfer: !!r(2), cake: !!r(2) };
  return { b, total: PR.total(b, list, S) };
});
const f = "/tmp/idc-parity.json";
writeFileSync(f, JSON.stringify({ S, cases }));
const out = execFileSync("php", ["-r", `require "${new URL("../api/lib/price.php", import.meta.url).pathname}"; $d = json_decode(file_get_contents("${f}"), true); $bad = 0; foreach ($d["cases"] as $c) { $t = total($c["b"], $d["S"]); if (abs($t - $c["total"]) > 1e-9) { $bad++; if ($bad < 5) echo json_encode($c), " php=", $t, "\\n"; } } echo $bad, "\\n";`]).toString();
const bad = +out.trim().split("\n").pop();
console.log(bad ? out : `price parity: ${cases.length} random bookings, page and server agree`);
process.exit(bad ? 1 : 0);
