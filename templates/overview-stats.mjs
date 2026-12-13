/**
 * Section 02 — Overview
 * Compact horizontal statistics container with 4 equally spaced stats and 1px vertical dividers.
 */

import {
  THEMES,
  escapeXml,
  formatNumber,
  wrapSvg,
} from './theme.mjs';

function iconRepo(x, y, color) {
  return `<g transform="translate(${x}, ${y})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M3 2.5 H11.5 V13.5 H3 A1.5 1.5 0 0 1 1.5 12 V4 A1.5 1.5 0 0 1 3 2.5 Z"/>
    <path d="M1.5 10.5 H11.5"/>
  </g>`;
}

function iconStar(x, y, color) {
  return `<g transform="translate(${x}, ${y})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M7 1.8 L8.6 5.1 L12.2 5.6 L9.6 8.1 L10.2 11.7 L7 10 L3.8 11.7 L4.4 8.1 L1.8 5.6 L5.4 5.1 Z"/>
  </g>`;
}

function iconCommit(x, y, color) {
  return `<g transform="translate(${x}, ${y})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="7" cy="7" r="2.8"/>
    <path d="M1.2 7 H4.2 M9.8 7 H12.8"/>
  </g>`;
}

function iconMerge(x, y, color) {
  return `<g transform="translate(${x}, ${y})" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
    <circle cx="3.5" cy="3" r="1.8"/>
    <circle cx="3.5" cy="11.5" r="1.8"/>
    <circle cx="10.8" cy="10.5" r="1.8"/>
    <path d="M3.5 5 V9.5 M3.5 5 C3.5 7.8, 8 7.8, 9.5 9.2"/>
  </g>`;
}

export function renderOverviewStats(snapshot, theme = 'light') {
  const t = THEMES[theme];
  const width = 880;
  const height = 112;
  const a = snapshot.activity;
  const cal = snapshot.calendar;

  const hasExactCommits = cal && typeof cal.totalCommitContributions === 'number';
  const commitValue = hasExactCommits
    ? formatNumber(cal.totalCommitContributions)
    : a.totalContributionsLastYear !== null
      ? formatNumber(a.totalContributionsLastYear)
      : '—';
  const commitLabel = hasExactCommits ? 'Commits (last year)' : 'Contributions (12m)';

  const items = [
    {
      value: formatNumber(a.publicRepos),
      label: 'Public repositories',
      icon: (x, y) => iconRepo(x, y, t.textSecondary),
    },
    {
      value: formatNumber(a.totalStars),
      label: 'Repository stars',
      icon: (x, y) => iconStar(x, y, t.textSecondary),
    },
    {
      value: commitValue,
      label: commitLabel,
      icon: (x, y) => iconCommit(x, y, t.textSecondary),
    },
    {
      value: formatNumber(a.externalMergedCount),
      label: 'External merged PRs',
      icon: (x, y) => iconMerge(x, y, t.purple),
    },
  ];

  const colW = width / 4;

  const cells = items
    .map((item, idx) => {
      const x = idx * colW;
      const delay = 60 + idx * 55;
      const divider =
        idx > 0
          ? `<line x1="${x}" y1="38" x2="${x}" y2="96" stroke="${t.divider}" stroke-width="1"/>`
          : '';
      return `
        ${divider}
        <g class="rise" style="animation-delay:${delay}ms">
          ${item.icon(x + 20, 42)}
          <text x="${x + 20}" y="79" class="mono" font-size="22" font-weight="600" fill="${t.text}">${escapeXml(item.value)}</text>
          <text x="${x + 20}" y="97" class="sans" font-size="11.5" fill="${t.textSecondary}">${escapeXml(item.label)}</text>
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="0" y="13" class="section-kicker">OVERVIEW</text>
    <rect x="0.5" y="24.5" width="${width - 1}" height="${height - 25}" rx="8" class="card"/>
    ${cells}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Overview — Public GitHub statistics for Naseer-047',
    desc: `${a.publicRepos} public repositories, ${a.totalStars} stars, ${commitValue} ${commitLabel.toLowerCase()}, ${a.externalMergedCount} external merged pull requests.`,
    theme,
    body,
  });
}
