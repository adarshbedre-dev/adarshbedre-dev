import fs from 'node:fs';
import path from 'node:path';

const config = JSON.parse(fs.readFileSync(path.resolve('profile/config.json'), 'utf8'));
const token = process.env.GITHUB_TOKEN;

if (!token) {
  console.log('No GITHUB_TOKEN set; skipping live GraphQL fetch and using existing/default data.');
  process.exit(0);
}

const query = `
query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(first: 100, ownerAffiliations: OWNER, isFork: false) {
      totalCount
      nodes {
        stargazerCount
        languages(first: 5, orderBy: { field: SIZE, direction: DESC }) {
          edges {
            size
            node { name color }
          }
        }
      }
    }
    contributionsCollection {
      totalCommitContributions
      totalPullRequestContributions
      totalIssueContributions
      contributionCalendar {
        totalContributions
        weeks {
          contributionDays {
            contributionCount
            date
          }
        }
      }
    }
  }
}`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ query, variables: { login: config.username } }),
});

if (!res.ok) {
  console.error(`GitHub GraphQL error: ${res.status}`);
  process.exit(0);
}

const json = await res.json();
const user = json?.data?.user;
if (!user) {
  console.log('No user data returned; keeping existing data.');
  process.exit(0);
}

const langMap = new Map();
let stars = 0;
for (const repo of user.repositories.nodes) {
  stars += repo.stargazerCount;
  for (const edge of repo.languages.edges) {
    langMap.set(edge.node.name, (langMap.get(edge.node.name) || 0) + edge.size);
  }
}

const totalBytes = [...langMap.values()].reduce((a, b) => a + b, 0) || 1;
const languages = [...langMap.entries()]
  .sort((a, b) => b[1] - a[1])
  .slice(0, 6)
  .map(([name, size]) => ({ name, pct: Math.round((size / totalBytes) * 100) }));

const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays);
let bestStreak = 0;
let cur = 0;
for (const d of days) {
  if (d.contributionCount > 0) {
    cur++;
    if (cur > bestStreak) bestStreak = cur;
  } else {
    cur = 0;
  }
}

const out = {
  updatedAt: new Date().toISOString(),
  commits: user.contributionsCollection.totalCommitContributions,
  prs: user.contributionsCollection.totalPullRequestContributions,
  issues: user.contributionsCollection.totalIssueContributions,
  stars,
  repos: user.repositories.totalCount,
  followers: user.followers.totalCount,
  totalContributions: user.contributionsCollection.contributionCalendar.totalContributions,
  bestStreak,
  languages,
  weeks: user.contributionsCollection.contributionCalendar.weeks.slice(-26),
};

fs.mkdirSync(path.resolve('profile/data'), { recursive: true });
fs.writeFileSync(path.resolve('profile/data/github.json'), JSON.stringify(out, null, 2));
console.log('Saved profile/data/github.json');
