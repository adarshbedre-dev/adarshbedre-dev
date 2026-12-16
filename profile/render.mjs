import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(fs.readFileSync(path.resolve('profile/config.json'), 'utf8'));
const dataPath = path.resolve('profile/data/github.json');
const data = fs.existsSync(dataPath)
  ? JSON.parse(fs.readFileSync(dataPath, 'utf8'))
  : {
      commits: 180,
      prs: 14,
      issues: 9,
      stars: 12,
      repos: 16,
      followers: 10,
      totalContributions: 240,
      bestStreak: 19,
      languages: [
        { name: 'Python', pct: 38 },
        { name: 'JavaScript', pct: 28 },
        { name: 'C++', pct: 18 },
        { name: 'HTML/CSS', pct: 16 },
      ],
      weeks: [],
    };

const THEMES = {
  dark: {
    bg: '#0d1117',
    card: '#161b22',
    border: '#30363d',
    text: '#e6edf3',
    muted: '#8b949e',
    g0: '#161b22',
    g1: '#0e4429',
    g2: '#006d32',
    g3: '#26a641',
    g4: '#39d353',
  },
  light: {
    bg: '#ffffff',
    card: '#f6f8fa',
    border: '#d0d7de',
    text: '#1f2328',
    muted: '#656d76',
    g0: '#ebedf0',
    g1: '#9be9a8',
    g2: '#40c463',
    g3: '#30a14e',
    g4: '#216e39',
  },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function renderHeader(t) {
  const cols = 150;
  const rows = 24;
  const total = cols * rows;
  const palette = [t.g0, t.g1, t.g2, t.g3, t.g4];

  // Procedural luminance map for Van Gogh's The Starry Night
  const targetColors = new Array(total);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const nx = c / cols; // 0..1
      const ny = r / rows; // 0..1

      // Base sky swirling flow field
      const dx1 = nx - 0.48;
      const dy1 = ny - 0.34;
      const dist1 = Math.hypot(dx1 * 1.8, dy1);
      const angle1 = Math.atan2(dy1, dx1);
      const swirl1 = Math.sin(dist1 * 26 - angle1 * 2) * Math.exp(-dist1 * 2.8);

      const dx2 = nx - 0.30;
      const dy2 = ny - 0.42;
      const dist2 = Math.hypot(dx2 * 1.8, dy2);
      const swirl2 = Math.sin(dist2 * 22 + Math.atan2(dy2, dx2) * 2) * Math.exp(-dist2 * 3.5);

      const skyWave = 0.28 + 0.16 * Math.sin(nx * 18 + Math.sin(ny * 8) * 1.5) + 0.25 * swirl1 + 0.18 * swirl2;
      let lum = skyWave;

      // Glowing stars
      const stars = [
        [0.10, 0.18, 0.045],
        [0.28, 0.14, 0.040],
        [0.40, 0.20, 0.042],
        [0.58, 0.14, 0.038],
        [0.72, 0.22, 0.045],
        [0.94, 0.16, 0.036],
      ];
      for (const [sx, sy, sr] of stars) {
        const d = Math.hypot((nx - sx) * 2.2, ny - sy);
        if (d < sr * 2.5) lum += 0.65 * Math.exp(-(d * d) / (sr * sr));
      }

      // Bright crescent moon in upper right
      const mx = nx - 0.86;
      const my = ny - 0.24;
      const md = Math.hypot(mx * 2.2, my);
      if (md < 0.18) lum += 0.85 * Math.exp(-(md * md) / 0.008);
      if (md < 0.075 && mx < 0.015) lum -= 0.25;

      // Rolling hills (lower third)
      const hillY = 0.72 + 0.06 * Math.sin(nx * 9 + 0.5) + 0.03 * Math.cos(nx * 20);
      if (ny > hillY) {
        lum = 0.12 + 0.08 * Math.sin(nx * 35 + ny * 12);
      }

      // Village & church spire silhouette
      if (nx > 0.54 && nx < 0.62 && ny > 0.68) lum = 0.08;
      if (nx > 0.572 && nx < 0.586 && ny > 0.50 && ny <= 0.68) lum = 0.06;
      // Tiny lit village windows
      if (ny > 0.78 && ny < 0.88 && ((c === 83 && r === 20) || (c === 88 && r === 21) || (c === 92 && r === 19))) {
        lum = 0.85;
      }

      // Cypress tree silhouette on the left (flame-like)
      const cx = 0.18;
      const cyBase = 1.0;
      if (ny > 0.08) {
        const widthAtY = 0.055 * Math.pow((ny - 0.08) / 0.92, 0.75) + 0.01 * Math.sin(ny * 28);
        if (Math.abs(nx - cx) < widthAtY) {
          lum = 0.04 + 0.06 * Math.sin(ny * 40 + nx * 30);
        }
      }

      const clamped = Math.max(0, Math.min(0.999, lum));
      const idx = clamped < 0.18 ? 0 : clamped < 0.34 ? 1 : clamped < 0.52 ? 2 : clamped < 0.72 ? 3 : 4;
      targetColors[r * cols + c] = palette[idx];
    }
  }

  // Deterministic shuffle of the exact same multiset of green pixels
  const jumbledColors = targetColors.slice();
  let seed = 1337;
  for (let i = jumbledColors.length - 1; i > 0; i--) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const j = seed % (i + 1);
    const tmp = jumbledColors[i];
    jumbledColors[i] = jumbledColors[j];
    jumbledColors[j] = tmp;
  }

  const squares = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const jCol = jumbledColors[idx];
      const tCol = targetColors[idx];
      const delay = (c * 0.016).toFixed(3);
      squares.push(
        `<rect x="${25 + c * 5}" y="${18 + r * 5}" width="4" height="4" rx="1" fill="${jCol}">` +
          `<animate attributeName="fill" values="${jCol};${jCol};${tCol};${tCol};${jCol};${jCol}" keyTimes="0;0.12;0.38;0.74;0.90;1" dur="12s" begin="${delay}s" repeatCount="indefinite" />` +
        `</rect>`
      );
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="190" viewBox="0 0 800 190">
    <rect width="800" height="190" rx="12" fill="${t.bg}" stroke="${t.border}" />
    ${squares.join('')}
    <rect x="24" y="144" width="752" height="32" rx="6" fill="${t.card}" fill-opacity="0.92" />
    <text x="38" y="165" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="16" font-weight="700" fill="${t.text}">${esc(config.shortName)} // ${esc(config.role)}</text>
  </svg>`;
}

function renderAbout(t) {
  const rows = config.aboutCommits
    .map((msg, i) => {
      const y = 52 + i * 34;
      const delay = i * 0.35;
      return `
        <g opacity="0">
          <animate attributeName="opacity" values="0;1;1" keyTimes="0;0.15;1" dur="6s" begin="${delay}s" repeatCount="indefinite" />
          <circle cx="44" cy="${y}" r="5" fill="${t.g4}" />
          <text x="64" y="${y + 4}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="13" fill="${t.text}">* ${esc(msg)}</text>
        </g>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="200" viewBox="0 0 800 200">
    <rect width="800" height="200" rx="12" fill="${t.bg}" stroke="${t.border}" />
    <text x="24" y="28" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700" fill="${t.muted}">$ git log --oneline --graph</text>
    <line x1="44" y1="46" x2="44" y2="160" stroke="${t.g2}" stroke-width="2" />
    ${rows}
  </svg>`;
}

function renderStats(t) {
  const items = [
    { label: 'COMMITS', val: data.commits },
    { label: 'REPOS', val: data.repos },
    { label: 'STARS', val: data.stars },
    { label: 'STREAK', val: `${data.bestStreak}d` },
  ];
  const cols = items
    .map((it, i) => {
      const x = 32 + i * 188;
      return `
        <rect x="${x}" y="44" width="170" height="96" rx="8" fill="${t.card}" stroke="${t.border}" />
        <text x="${x + 16}" y="72" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="11" fill="${t.muted}">${it.label}</text>
        <text x="${x + 16}" y="116" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="28" font-weight="700" fill="${t.g4}">${esc(it.val)}</text>`;
    })
    .join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="164" viewBox="0 0 800 164">
    <rect width="800" height="164" rx="12" fill="${t.bg}" stroke="${t.border}" />
    <text x="32" y="28" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700" fill="${t.muted}">GITHUB TELEMETRY // ${data.totalContributions} CONTRIBUTIONS</text>
    ${cols}
  </svg>`;
}

const LANG_COLORS = {
  Python: ['#3776AB', '#FFD43B'],
  TypeScript: ['#EF4444', '#F87171'],
  JavaScript: ['#F97316', '#FB923C'],
  CSS: ['#A855F7', '#C084FC'],
  HTML: ['#E34F26', '#FB923C'],
  'C++': ['#00599C', '#60A5FA'],
  C: ['#A8B9CC', '#CBD5E1'],
};

function renderLanguages(t) {
  const langs = data.languages.slice(0, 4);
  const maxPct = langs[0]?.pct || 100;
  const totalCols = 28;
  const rows = langs
    .map((l, rIdx) => {
      const y = 46 + rIdx * 32;
      const filled = Math.max(1, Math.round((l.pct / maxPct) * totalCols));
      const [c1, c2] = LANG_COLORS[l.name] || [t.g4, t.g3];
      const boxes = [];
      for (let c = 0; c < totalCols; c++) {
        const x = 148 + c * 20;
        const isOn = c < filled;
        const color = c % 2 === 0 ? c1 : c2;
        if (isOn) {
          boxes.push(
            `<rect x="${x}" y="${y}" width="15" height="15" rx="3" fill="${t.g0}">
              <animate attributeName="fill" values="${t.g0};${color};${color};${t.g0}" keyTimes="0;0.15;0.85;1" dur="5.5s" begin="${(rIdx * 0.2 + c * 0.03).toFixed(2)}s" repeatCount="indefinite" />
            </rect>`
          );
        } else {
          boxes.push(`<rect x="${x}" y="${y}" width="15" height="15" rx="3" fill="${t.g0}" opacity="0.45" />`);
        }
      }
      return `
        <text x="28" y="${y + 12}" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700" fill="${t.text}">${esc(l.name)}</text>
        ${boxes.join('')}
        <text x="772" y="${y + 12}" text-anchor="end" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700" fill="${c1}">${l.pct}%</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="186" viewBox="0 0 800 186">
    <rect width="800" height="186" rx="12" fill="${t.bg}" stroke="${t.border}" />
    <text x="28" y="28" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" font-weight="700" fill="${t.muted}">LANGUAGES</text>
    ${rows}
  </svg>`;
}

function renderFooter(t) {
  const bar = Array.from({ length: 24 }, (_, i) => {
    const x = 28 + i * 31;
    return `<rect x="${x}" y="52" width="24" height="14" rx="2" fill="${t.g0}">
      <animate attributeName="fill" values="${t.g0};${t.g4};${t.g4};${t.g0}" dur="4.5s" begin="${i * 0.1}s" repeatCount="indefinite" />
    </rect>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="92" viewBox="0 0 800 92">
    <rect width="800" height="92" rx="12" fill="${t.bg}" stroke="${t.border}" />
    <text x="28" y="32" font-family="ui-monospace,SFMono-Regular,Menlo,monospace" font-size="12" fill="${t.text}">$ git push origin main — Everything up-to-date</text>
    ${bar}
  </svg>`;
}

fs.mkdirSync(path.resolve('profile/cards'), { recursive: true });
for (const [mode, theme] of Object.entries(THEMES)) {
  fs.writeFileSync(`profile/cards/header-${mode}.svg`, renderHeader(theme));
  fs.writeFileSync(`profile/cards/about-${mode}.svg`, renderAbout(theme));
  fs.writeFileSync(`profile/cards/stats-${mode}.svg`, renderStats(theme));
  fs.writeFileSync(`profile/cards/languages-v2-${mode}.svg`, renderLanguages(theme));
  fs.writeFileSync(`profile/cards/footer-${mode}.svg`, renderFooter(theme));
}

const cardBlock = (name, alt) => `<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./profile/cards/${name}-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./profile/cards/${name}-light.svg" />
    <img alt="${alt}" src="./profile/cards/${name}-dark.svg" />
  </picture>
</p>`;

const projectsMd = config.projects
  .map((p) => `- **[${p.name}](${p.url})** — ${p.desc} \`${p.lang}\` (${p.tags.join(' · ')})`)
  .join('\n');

const linksMd = config.links.map((l) => `[**${l.label}**](${l.url})`).join(' · ');

const readme = `${cardBlock('header', config.shortName)}

${cardBlock('about', 'About Spaghetti')}

${cardBlock('stats', 'GitHub Stats')}

${cardBlock('languages-v2', 'Languages')}

### Featured Builds
${projectsMd}
`;

fs.writeFileSync(path.resolve('README.md'), readme);
console.log('Rendered all SVG cards and README.md');
