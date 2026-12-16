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

const STARRY_GRID = '1222221123336544879ba8656863201112222135565421221222233456567675265332454333445457666657776345545432124532267754566788642465456543445655566554467776553332222234346876989aa98778867721223227878988832332333369878a9977676653332235434556546887655465455577765535755346764577655776667667676656666666777677662223222212166798879cccdb99888955324346788887632232211389899cba778686257889887534332244332345455666998876877678544566766886657897677887677778999987555533222222222469a999ababba98a8764541133335544333223322224657a87777877558aabcbab933333344444555666888bbbbbbb8777a64567677556775777689977778abbbba98876666333333222232487678a9aaaaaa866455211145444545666543222222345544443333467787765433433333344444688a78c99aaca8b877648868789868769b678889bcbcddcbaaaaab99994555433445666678878778abb86555641213665565765656655433333356555554433333322212233334444555544656889999a99a99a986445657767877786789bccdecbaaabdedeedda8122112344455554567766778876655523259aa99a9bca965555555444433443333334455544444444545664443222345556875788865667874455446756544798acdcedcaaaabcddccccb87644233455457765556655455676664136ca9acccdc89bb85555445455455554568abbbbbabbaaaaaaa98878877777777776655567756675776988889997656799abcddccbbbaaaabbbbaa9aa9775577777777766788865557775135aabaacccabaaa95434555456788999abbbaaa99aaabbaabb9999aaaaaaabbba99888888788767558abccccddcca9876789abdcdcbbbbcbbbb9999aa9aa966677677765566665456767723139988987997555555566789aaaabbaaa99abaa9988766567899aaa98aa9acba877789999876677778bccdccddcdcb8777888899988888987777699899abb96444576666655556777776232255455555566778acccdcbaa9abbbbcccbba98876666655556777754788778a99a76abaa9a8556775accbccbba98998668766778887665566677cdaaa999aaa7544434444567777876631221345688aabbba9aaaa988999abbba987644446789999999877775557679bb79bb7886acb8a66a88877776787777898777776666787788887778bcaab989abbbccba97443345577877771221128baa9abbbbbbbaabbbbaaa875333434578abbba88999aa89a85457769879a89aba9a866668787666667888877765677888777788777766779aa998998ababcccccbabbbaa999aa7532221125baabaaabbbcccbbbacbc98545667779aaba988788889a8ab97788aa9aaaaabbb9996698787666766777777765356689877667876655567bcbaa989aa99a9abbaaaabccddca6bc3221222116abbbbba987656799aab9655667889ba9aa77aabba9888ac9677789bbaaa9a99aaa9aabbbbaa989887677776778888998776666666778abcbccbaabba9876799988889bbb819d612122121399aa986444344334565565566789abb98ab99bcccba9989988866676655666779aa988989aba9abb9978877888888aa9a99989abbcdde678abccdccddddcccccccbbbbbb914b41212211122687645556544556889bba8777779aa97acb9abcbbcb987676787665434579888aaaaa9a999789abaaa897789aabdddddddeeeeededde344456778acccdcdddddccccccc71132222321221256767766788aacdccdddddcdcaa887778999999aaaaa99ab9888888777787787aaaaaabcbb78aaa89b8789cdddeeeedeeddddcccba876889a78657665798889aa9aa999512221222222114444467768cccddcddeeddccccedc988655787789998889998876666667667777989a999bbbb97778999cddedeeddeeedcca6665543338aaba9b87767656568bbcccb999412211221221116755444558adedccddddbccddccdb989876666667667656656666666667777678aabcbaa999a99abcdeeeeeeeedddb8767753444434445789888777788988abcddddccb7222122222211322677545445addcccdddcdddddcdcb9887877888887788877776679acccccbcbbcddddedddddeeffffeeeddcccba8633344334443356434434445555577766668a99ba9411211132222112213638864588999ab9bdddca99a989aa99a9aaaaaabbb99aaaaabccbbba99aabbbbccddcbba99abba9998755642345434333443334543345467677666886666656666662222111221221112122384149998777877999989aabcdccdddcccbbaaaa98bddcb99877677666566544566778988765312345455443455678767777987678abcdccccbbbbcccdedbba8888312222222223112212385125abccccccddcddddddccbbbaaaabbbbccbaccca8877777777667655455322223588898888889888888889999a99bcb99987677';

function renderHeader(t) {
  const cols = 150;
  const rows = 24;
  const total = cols * rows;
  const palette = [
    '#071a10',
    '#0b2919',
    '#0d3822',
    t.g1,
    '#07522c',
    '#036030',
    t.g2,
    '#0e7f37',
    '#1a923c',
    t.g3,
    '#2cb545',
    '#34c44c',
    t.g4,
    '#57de6d',
    '#7ee98e',
    '#aaf4b4',
  ];

  const targetColors = new Array(total);
  for (let i = 0; i < total; i++) {
    targetColors[i] = palette[parseInt(STARRY_GRID[i], 16)];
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

  const buckets = 8;
  const bgGroups = Array.from({ length: buckets }, () => []);
  const fgGroups = Array.from({ length: buckets }, () => []);

  let bSeed = 4242;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const x = 25 + c * 5;
      const y = 18 + r * 5;
      bSeed = (bSeed * 1664525 + 1013904223) >>> 0;
      const b = bSeed % buckets;
      bgGroups[b].push(`<rect x="${x}" y="${y}" width="4" height="4" rx="1" fill="${jumbledColors[idx]}"/>`);
      fgGroups[b].push(`<rect x="${x}" y="${y}" width="4" height="4" rx="1" fill="${targetColors[idx]}"/>`);
    }
  }

  const bgLayers = bgGroups
    .map((rects, b) => `<g class="bgb" style="animation-delay:${(b * 0.4).toFixed(2)}s">${rects.join('')}</g>`)
    .join('');
  const fgLayers = fgGroups
    .map((rects, b) => `<g class="b" style="animation-delay:${(b * 0.22).toFixed(2)}s, ${(b * 0.4).toFixed(2)}s">${rects.join('')}</g>`)
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="190" viewBox="0 0 800 190">
    <style>
      @keyframes disintegrate {
        0%, 10%, 92%, 100% { opacity: 0; }
        34%, 74% { opacity: 1; }
      }
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-2.5px); }
      }
      .bgb { animation: float 3.2s ease-in-out infinite; }
      .b { opacity: 0; animation: disintegrate 12s ease-in-out infinite, float 3.2s ease-in-out infinite; }
    </style>
    <rect width="800" height="190" rx="12" fill="${t.bg}" stroke="${t.border}" />
    ${bgLayers}
    ${fgLayers}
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
