import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const outDir = path.join(rootDir, 'public', 'icons');

const iconSvg = (padding = 0, rounded = true) => `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" ${rounded ? 'rx="112"' : ''} fill="#0067C0" />
  <g transform="translate(${padding} ${padding}) scale(${(512 - padding * 2) / 512})">
    <circle cx="256" cy="256" r="176" fill="none" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="18" />
    <g fill="none" stroke="#FFFFFF" stroke-width="30" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="256" cy="136" r="38" fill="#FFFFFF" stroke="none" />
      <path d="M256 188v120" />
      <path d="M144 232c34-28 70-42 112-42s78 14 112 42" />
      <path d="M188 392l68-88 68 88" />
    </g>
  </g>
</svg>`;

const badgeSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
  <g fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="48" cy="22" r="9" fill="#FFFFFF" stroke="none" />
    <path d="M48 35v25" />
    <path d="M22 44c8-6 16.5-9 26-9s18 3 26 9" />
    <path d="M32 79l16-19 16 19" />
  </g>
</svg>`;

await fs.mkdir(outDir, { recursive: true });

await sharp(Buffer.from(iconSvg(0, true))).resize(192, 192).png().toFile(path.join(outDir, 'icon-192.png'));
await sharp(Buffer.from(iconSvg(0, true))).resize(512, 512).png().toFile(path.join(outDir, 'icon-512.png'));
await sharp(Buffer.from(iconSvg(64, false))).resize(512, 512).png().toFile(path.join(outDir, 'icon-maskable-512.png'));
await sharp(Buffer.from(iconSvg(20, false))).resize(180, 180).png().toFile(path.join(outDir, 'apple-touch-icon.png'));
await sharp(Buffer.from(badgeSvg)).resize(96, 96).png().toFile(path.join(outDir, 'badge-96.png'));

console.log('Generated PWA icons in public/icons/');
