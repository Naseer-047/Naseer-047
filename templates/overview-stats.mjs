/**
 * Section 2 — Overview (THE QUIET HAUNT)
 * Four verified metrics typeset directly on the open canvas with generous breathing space
 * and subtle vertical hairlines. No cards.
 */

import {
  THEMES,
  escapeXml,
  formatNumber,
  wrapSvg,
} from './theme.mjs';

export function renderOverviewStats(snapshot, theme = 'dark') {
  const t = THEMES[theme];
  const width = 880;
  const height = 114;
  const a = snapshot.activity;
  const cal = snapshot.calendar;

  const hasExactCommits = cal && typeof cal.totalCommitContributions === 'number';
  const annualVal = hasExactCommits
    ? formatNumber(cal.totalCommitContributions)
    : a.totalContributionsLastYear !== null
      ? formatNumber(a.totalContributionsLastYear)
      : '—';
  const annualLabel = hasExactCommits ? 'ANNUAL COMMITS' : 'ANNUAL CONTRIBUTIONS';

  const metrics = [
    { value: formatNumber(a.publicRepos), label: 'PUBLIC REPOSITORIES' },
    { value: formatNumber(a.totalStars), label: 'REPOSITORY STARS' },
    { value: annualVal, label: annualLabel },
    { value: formatNumber(a.externalMergedCount), label: 'EXTERNAL MERGED PRS' },
  ];

  const innerW = width - 48;
  const colW = innerW / 4;

  const cols = metrics
    .map((m, idx) => {
      const x = 24 + idx * colW;
      const delay = 80 + idx * 65;
      const divider =
        idx > 0
          ? `<line x1="${x}" y1="34" x2="${x}" y2="90" stroke="${t.rule}" stroke-width="1"/>`
          : '';
      const textX = idx === 0 ? x : x + 22;
      return `
        ${divider}
        <g class="reveal" style="animation-delay:${delay}ms">
          <text x="${textX}" y="66" class="sans" font-size="30" font-weight="400" letter-spacing="-0.03em" fill="${t.text}">${escapeXml(m.value)}</text>
          <text x="${textX}" y="89" class="kicker" font-size="9.2">${escapeXml(m.label)}</text>
        </g>
      `;
    })
    .join('');

  const body = `
    <!-- Fine horizontal rule separating from Section 1 -->
    <line x1="24" y1="8" x2="${width - 24}" y2="8" stroke="${t.rule}" stroke-width="1"
      style="--len:${width - 48}; stroke-dasharray:${width - 48}; animation: drawRule 750ms cubic-bezier(0.22,1,0.36,1) 40ms both;"/>
    ${cols}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Overview — Verified public metrics for Naseer-047',
    desc: `${a.publicRepos} public repositories, ${a.totalStars} stars, ${annualVal} ${annualLabel.toLowerCase()}, ${a.externalMergedCount} external merged pull requests.`,
    theme,
    body,
  });
}
