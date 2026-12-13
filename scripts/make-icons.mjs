// Renders the app icons from one SVG. Run with: node scripts/make-icons.mjs
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

// Two stacked "cards" on the accent colour. `inset` shrinks the artwork for maskable icons.
const svg = (inset = 0, rounded = true) => {
  const s = 512, pad = 112 + inset, w = s - pad * 2, h = (w - 40) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <rect width="${s}" height="${s}" rx="${rounded ? 112 : 0}" fill="#b4532a"/>
  <rect x="${pad}" y="${pad}" width="${w}" height="${h}" rx="${w / 12}" fill="#fbfaf7"/>
  <rect x="${pad}" y="${pad + h + 40}" width="${w}" height="${h}" rx="${w / 12}" fill="#fbfaf7" fill-opacity="0.7"/>
</svg>`;
};

await writeFile("src/app/icon.svg", svg());
const png = (svgText, size, out) => sharp(Buffer.from(svgText)).resize(size, size).png().toFile(out);
await png(svg(), 192, "public/icons/icon-192.png");
await png(svg(), 512, "public/icons/icon-512.png");
await png(svg(48, false), 512, "public/icons/icon-maskable-512.png");
await png(svg(0, false), 180, "src/app/apple-icon.png");
