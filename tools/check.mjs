// Yapı testi: site/ dosyalarını bağımlılıksız denetler.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fail = (msg) => {
  console.error("FAIL: " + msg);
  process.exitCode = 1;
};
const read = (name) => {
  try {
    return readFileSync(join(root, "site", name), "utf8");
  } catch {
    fail(`site/${name} okunamadı`);
    return "";
  }
};

const html = read("index.html");
const css = read("styles.css");
const js = read("script.js");

const SERVICES = [
  "Noter Onaylı Tercüme",
  "Apostil Belge Tasdik",
  "Vize ve Pasaport Çevirisi",
  "Kimlik Kartı ve Ehliyet Çevirisi",
  "Acil Çeviri",
  "Hukuki Çeviri",
  "Ticari Çeviri",
  "Teknik Tercüme",
  "Tıbbi Çeviri",
  "Akademik Çeviri",
  "Website Çevirisi",
  "Edebi Çeviri",
  "Simultane Çeviri",
  "Sözlü (Ardıl) Çeviri",
];

// 14 hizmet, doğru sırada
const articleCount = (html.match(/<article class="service"/g) || []).length;
if (articleCount !== 14) fail(`<article class="service" sayısı ${articleCount}, beklenen 14`);
const found = [...html.matchAll(/<article class="service"[^>]*data-service="([^"]*)"/g)].map((m) => m[1]);
if (JSON.stringify(found) !== JSON.stringify(SERVICES)) {
  fail("data-service değerleri veya sırası yanlış: " + JSON.stringify(found));
}

// Yasak ifadeler
for (const [name, text] of [["index.html", html], ["styles.css", css], ["script.js", js]]) {
  if (/184|tebligat/i.test(text)) fail(`${name} içinde yasak ifade (184 / tebligat)`);
}

// Tek h1
const h1 = (html.match(/<h1[\s>]/g) || []).length;
if (h1 !== 1) fail(`<h1 sayısı ${h1}, beklenen 1`);

// Bölüm id'leri ve çapa hedefleri
const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
for (const id of ["hizmetler", "hakkimizda", "iletisim"]) {
  if (!ids.has(id)) fail(`id="${id}" yok`);
}
for (const m of html.matchAll(/href="#([^"]+)"/g)) {
  if (!ids.has(m[1])) fail(`href="#${m[1]}" için hedef id yok`);
}

// Yedi satır etiketi, her biri kendi satırında, tam birer kez
const lines = html.split(/\r?\n/).map((l) => l.trim());
for (const tag of ["<!doctype html>", '<html lang="tr">', "<head>", "</head>", "<body>", "</body>", "</html>"]) {
  const n = lines.filter((l) => l.toLowerCase() === tag.toLowerCase()).length;
  if (n !== 1) fail(`satır etiketi ${tag} ${n} kez, beklenen 1`);
}

// Satır içi stil/script yok; tam birer referans
if (/<style[\s>]/i.test(html)) fail("index.html içinde <style var");
for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
  if (m[2].trim() !== "") fail("index.html içinde satır içi <script> gövdesi var");
}
const cssRefs = (html.match(/href="styles\.css"/g) || []).length;
const jsRefs = (html.match(/src="script\.js"/g) || []).length;
if (cssRefs !== 1) fail(`styles.css referansı ${cssRefs}, beklenen 1`);
if (jsRefs !== 1) fail(`script.js referansı ${jsRefs}, beklenen 1`);

// Dış kaynaklar
const allowedHosts = ["fonts.googleapis.com", "fonts.gstatic.com", "wa.me"];
for (const m of html.matchAll(/\b(?:href|src)="(https?:\/\/[^"]+)"/g)) {
  const host = new URL(m[1]).hostname;
  if (!allowedHosts.includes(host)) fail(`izin verilmeyen dış kaynak: ${m[1]}`);
}

// RTL span'lerinde lang
for (const m of html.matchAll(/<span\b[^>]*\bdir="rtl"[^>]*>/g)) {
  if (!/\blang="[^"]+"/.test(m[0])) fail(`dir="rtl" span'inde lang yok: ${m[0]}`);
}

if (!process.exitCode) console.log("OK");
