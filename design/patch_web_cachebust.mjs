/**
 * Patches Godot Web builds/web/index.html to force a fresh cache-busted mainPack URL
 * (e.g. index.pck?v=1798185000) so browsers NEVER serve a stale cached index.pck!
 */
import fs from "node:fs";

const htmlPath = "d:\\Fish\\builds\\web\\index.html";
const pckPath = "d:\\Fish\\builds\\web\\index.pck";
const pckSize = fs.statSync(pckPath).size;
const stamp = String(Math.floor(Date.now() / 1000));
const packUrl = `index.pck?v=${stamp}`;

let html = fs.readFileSync(htmlPath, "utf8");
html = html.replace(/background-color:\s*black;/gi, "background-color: #071620;");
html = html.replace(
  /const GODOT_CONFIG = (\{[^\n]+\});/,
  (_, jsonStr) => {
    const cfg = JSON.parse(jsonStr);
    cfg.mainPack = packUrl;
    cfg.fileSizes = cfg.fileSizes || {};
    cfg.fileSizes[packUrl] = pckSize;
    cfg.fileSizes["index.pck"] = pckSize;
    return `const GODOT_CONFIG = ${JSON.stringify(cfg)};`;
  }
);
fs.writeFileSync(htmlPath, html, "utf8");
console.log(`CACHEBUST_PATCHED: mainPack=${packUrl} (${pckSize} bytes)`);
