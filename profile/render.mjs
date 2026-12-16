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

const STARRY_GRID = '000000000100111122333221221100000000001112110000000000111112222102110011101111111222221222211111110000110002221112222211012111211111121112211112222211011000000101222232333322222222000000022223223000000000133223332222221101001111111211222211112111112222111121111222112221122222222222221222222222222222000000000002223322344444333223110011122333222100000000233334432222220122233221111000111000111112223323222222221111222222221122322222222222223333221111000000000001233333333333333322111000101111100100000000121232222222211333343343111001111111112212223343443222232112222211222122222332222234443333222222000010000000122222333333332221110000111111112221110000000111111111111222222211111100011111112223224333343332221122222232222233222223444444433333333333111111111122222222222334322111210000221121221112211110100112111111111110000000001111111111111212323333333333333211121222222222222344444433334444444433000000111111111122222222222211100013333333443321111111111111111110011111111111111111221111000011112221222221222221111112212111232344444433333444444432221100011111222111221111122222100243334444433432111111111111111112233333333333333333322222222222222221112221122122232222333221223334444444433333344433333322112222222222222222111222100133333444333333111111111222333333333333333333333333333333333333333222222222222113344444444433222223334444443444443333333333322222222221122221112222200013332322332111111122223333333333333333333222212223333333333343332223333322222222234444444444322222223333222223222222332333333211112222221111222222101001111111112222234444433333334444443332222222211112222211222222333322343333211222134444444332332222222222222221122222443333333332111111111122222222200000011223334433333333323333343332221111222333333332222111222343233422223432322322222222222222232222222221232222222222343333333444444332111111122222220000002333333444333333433333321101111123344432233333333211122232233233333322222222222222222322222122222222222222222222333333333333344444433443333333210000000133333333444444333444321112222233333322222223323332222333333334343332232222222222222222211112223222222222211122343333333333333433333444444324410000000023333443322212233333321122223343333223344332223432222233433333333333333343333333222222222222223322222222222233344443333333222233333323334203420000000003333332111111111121121122223333323333344433333333222222221112222333322333333334333222222223233333333233334444223344444444444444444433334301410000000000222211112111112223333222222333323433344444332222223222111112332333333333332233333323222333444444444444444444111112222344444444444444444200000000000000122222222233344444444444433222222333333333333333333233222222222233333334332333323322234444444444444444444332223332221222123222333333333100000000000001111122222444444444444444444432221122222333332333222222222222222232333334433322223334444444444444443222111011233333432222112112344443333100000000000002211111113344444444444444444333322222222222221221222222222222222233443333333333444444444444443322221111111111123322322222333233444444442000000000000000222111111344444444444444444333222222222222222222222233444444433444444444444444444444444443321011111111101111111111111112222212333333310000000000000000121222112333333334444333332333333333333333333333334443333333344334444443333333333322112100111111001100011101111222222222212222122222100000000000000000001210133322222223333233344444444444443333334444333222222222122111112223322221000011111111111222222222322222344444444433444444443223200000000000000000002100133444444444444444443333333444444334443322222222212221111110000012223222222332222222333333334333322222';

function renderHeader(t) {
  const cols = 150;
  const rows = 24;
  const total = cols * rows;
  const palette = [t.g0, t.g1, t.g2, t.g3, t.g4];

  const targetColors = new Array(total);
  for (let i = 0; i < total; i++) {
    targetColors[i] = palette[Number(STARRY_GRID[i])];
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
