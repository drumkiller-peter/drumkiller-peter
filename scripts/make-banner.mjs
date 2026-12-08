// Renders assets/banner.png. Run from the repo root with:
//   npm i --no-save sharp && node scripts/make-banner.mjs
import sharp from 'sharp';

const W = 1280;
const H = 400;
const SCALE = 2; // render at 2x so text stays sharp on high-density screens

const c = {
  bgFrom: '#07111f',
  bgTo: '#0b2a4a',
  glow: '#13b9fd',
  title: '#ffffff',
  accent: '#54c5f8', // Flutter sky blue
  body: '#a9b8cc',
  pill: '#123150',
  pillLine: '#1f4a75',
  pillText: '#d6e4f2',
  phoneLine: '#2a5480',
};

const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Phone screenshots, embedded as PNG data URIs.
const PHONE_W = 150;
const PHONE_H = Math.round(PHONE_W * (1957 / 900));
const phones = [
  { file: 'assets/work/shalomly-home.webp', x: 752, y: 92 },
  { file: 'assets/work/shalomly-bible.webp', x: 918, y: 52 },
  { file: 'assets/work/shalomly-events.webp', x: 1084, y: 92 },
];
for (const p of phones) {
  const png = await sharp(p.file).resize(PHONE_W * SCALE).png().toBuffer();
  p.href = `data:image/png;base64,${png.toString('base64')}`;
}

// Short labels under the title, laid out left to right.
const pills = ['Itahari, Nepal', '5+ years', 'Android · iOS · Web · Desktop'];
let px = 64;
const pillSvg = pills
  .map((label) => {
    const w = Math.round(label.length * 8.2 + 34);
    const s = `<rect x="${px}" y="300" width="${w}" height="36" rx="18" fill="${c.pill}" stroke="${c.pillLine}"/>
  <text x="${px + w / 2}" y="323.5" text-anchor="middle" font-family="${font}" font-size="15" fill="${c.pillText}">${label}</text>`;
    px += w + 10;
    return s;
  })
  .join('\n  ');

const phoneSvg = phones
  .map(
    (p, i) => `<clipPath id="clip${i}"><rect x="${p.x}" y="${p.y}" width="${PHONE_W}" height="${PHONE_H}" rx="20"/></clipPath>
  <rect x="${p.x}" y="${p.y + 10}" width="${PHONE_W}" height="${PHONE_H}" rx="20" fill="#000" opacity="0.45" filter="url(#shadow)"/>
  <image x="${p.x}" y="${p.y}" width="${PHONE_W}" height="${PHONE_H}" href="${p.href}" xlink:href="${p.href}" clip-path="url(#clip${i})" preserveAspectRatio="xMidYMin slice"/>
  <rect x="${p.x}" y="${p.y}" width="${PHONE_W}" height="${PHONE_H}" rx="20" fill="none" stroke="${c.phoneLine}" stroke-width="1.5"/>`
  )
  .join('\n  ');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W * SCALE}" height="${H * SCALE}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c.bgFrom}"/>
      <stop offset="1" stop-color="${c.bgTo}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${c.glow}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${c.glow}" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="14"/></filter>
    <clipPath id="card"><rect width="${W}" height="${H}" rx="16"/></clipPath>
  </defs>
  <g clip-path="url(#card)">
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <ellipse cx="1030" cy="230" rx="330" ry="240" fill="url(#glow)"/>
    <text x="64" y="150" font-family="${font}" font-size="68" font-weight="700" fill="${c.title}" letter-spacing="-1.5">Peter BK</text>
    <text x="66" y="200" font-family="${font}" font-size="30" font-weight="500" fill="${c.accent}">Flutter &amp; Python Developer</text>
    <text x="66" y="246" font-family="${font}" font-size="19" fill="${c.body}">Cross-platform apps in Flutter, backends in FastAPI and MongoDB.</text>
    ${pillSvg}
    ${phoneSvg}
  </g>
</svg>`;

await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile('assets/banner.png');
console.log('banner written');
