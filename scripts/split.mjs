import fs from "node:fs";
const h = fs.readFileSync("docs/reference/temp-design.html", "utf8");
const css = h.match(/<style>([\s\S]*?)<\/style>/)[1];
const inline = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].pop()[1];
const head = h.match(/<head>([\s\S]*?)<\/head>/)[1]
  .replace(/<link[^>]*fonts\.googleapis[^>]*>/, "")
  .replace(/<style>[\s\S]*?<\/style>/, "");
const body = h.match(/<body>([\s\S]*)<\/body>/)[1].replace(/<script[\s\S]*?<\/script>/g, "");
fs.writeFileSync("index.html", `<!DOCTYPE html>\n<html lang="en"><head>${head}</head><body>${body}\n<script type="module" src="/src/main.js"></script></body></html>\n`);
fs.writeFileSync("src/style.css", css);
const lib = `import "@fontsource/archivo/400.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/900.css";
import "@fontsource/playfair-display/700.css";
import "@fontsource/playfair-display/700-italic.css";
import "@fontsource/pinyon-script/400.css";
import "./style.css";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
window.THREE = THREE; window.gsap = gsap; window.ScrollTrigger = ScrollTrigger;
`;
fs.writeFileSync("src/main.js", lib + inline);
console.log("original", h.length, "| css", css.length, "| js", inline.length);
