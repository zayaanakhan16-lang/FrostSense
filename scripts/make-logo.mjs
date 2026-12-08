import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile(new URL('../public/logo.svg', import.meta.url));
const png = await sharp(svg, { density: 384 }).resize(512, 512).png().toBuffer();
await writeFile(new URL('../public/logo.png', import.meta.url), png);

const favicon = await sharp(svg, { density: 192 }).resize(64, 64).png().toBuffer();
await writeFile(new URL('../public/favicon.png', import.meta.url), favicon);

for (const size of [180, 192, 512]) {
  const icon = await sharp(svg, { density: 384 }).resize(size, size).png().toBuffer();
  const name = size === 180 ? 'apple-touch-icon.png' : `icon-${size}.png`;
  await writeFile(new URL(`../public/${name}`, import.meta.url), icon);
}

console.log('Wrote public/logo.png, favicon.png and app icons');
