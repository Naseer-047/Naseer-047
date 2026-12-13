/**
 * Section 3 — Activity (THE QUIET HAUNT)
 * Accurate contribution heatmap integrated directly into the main canvas (no border box),
 * styled with the portfolio palette, with a small ghost peeking subtly over the top-right corner.
 */

import {
  THEMES,
  formatNumber,
  renderPortfolioGhost,
  wrapSvg,
} from './theme.mjs';

export function renderActivityPanel(snapshot, theme = 'dark') {
  const t = THEMES[theme];
  const width = 880;
  const height = 216;
  const cal = snapshot.calendar;

  // Small ghost peeking gently over the top-right hairline without obstructing any calendar cells
  const peekGhost = renderPortfolioGhost({
    id: 'act-peek',
    cx: 822,
    cy: 42,
    scale: 0.25,
    theme,
    mode: 'peek',
  });

  const defs = `
    ${peekGhost.defs}
    <clipPath id="peek-clip">
      <rect x="780" y="6" width="84" height="38"/>
    </clipPath>
  `;

  let gridMarkup = '';
  if (cal && Array.isArray(cal.days) && cal.days.length > 0) {
    const cellSize = 11.8;
    const cellGap = 3.2;
    const step = cellSize + cellGap;
    const gridX = 54;
    const gridY = 78;

    const firstDate = new Date(`${cal.days[0].date}T00:00:00Z`);
    const startDow = Number.isNaN(firstDate.getTime()) ? 0 : firstDate.getUTCDay();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthLabels = [];
    let lastMonth = -1;

    const cells = cal.days
      .map((d, i) => {
        const slot = startDow + i;
        const weekIdx = Math.floor(slot / 7);
        const dow = slot % 7;
        const cx = gridX + weekIdx * step;
        const cy = gridY + dow * step;
        const level = Math.max(0, Math.min(4, Number(d.level) || 0));
        const fill = t.heatmap[level];
        const delay = 80 + weekIdx * 13;

        const dt = new Date(`${d.date}T00:00:00Z`);
        if (!Number.isNaN(dt.getTime()) && dow === 0) {
          const m = dt.getUTCMonth();
          if (m !== lastMonth && weekIdx < 52) {
            lastMonth = m;
            monthLabels.push(
              `<text x="${cx.toFixed(1)}" y="${gridY - 10}" class="mono" font-size="9.5" fill="${t.textMuted}">${months[m]}</text>`
            );
          }
        }

        return `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="1.8" fill="${fill}" class="in" style="animation-delay:${delay}ms"/>`;
      })
      .join('');

    const dowLabels = [
      { row: 1, text: 'Mon' },
      { row: 3, text: 'Wed' },
      { row: 5, text: 'Fri' },
    ]
      .map(
        (l) =>
          `<text x="24" y="${(gridY + l.row * step + 9.4).toFixed(1)}" class="mono" font-size="9" fill="${t.textMuted}">${l.text}</text>`
      )
      .join('');

    const legendX = width - 154;
    const legendY = 200;
    const swatches = t.heatmap
      .map(
        (col, idx) =>
          `<rect x="${legendX + 34 + idx * 14}" y="${legendY - 8.5}" width="10" height="10" rx="1.8" fill="${col}"/>`
      )
      .join('');

    gridMarkup = `
      <text x="24" y="42" class="kicker">ACTIVITY</text>
      <text x="114" y="42" class="mono" font-size="10.5" fill="${t.textSecondary}">${formatNumber(cal.totalContributions)} contributions · ${cal.activeDays} active days</text>
      ${monthLabels.join('')}
      ${dowLabels}
      ${cells}
      <text x="${legendX}" y="${legendY}" class="mono" font-size="9.2" fill="${t.textMuted}">Less</text>
      ${swatches}
      <text x="${legendX + 108}" y="${legendY}" class="mono" font-size="9.2" fill="${t.textMuted}">More</text>
    `;
  } else {
    gridMarkup = `
      <text x="24" y="42" class="kicker">ACTIVITY</text>
      <text x="${width / 2}" y="128" text-anchor="middle" class="sans" font-size="12" fill="${t.textMuted}">Contribution calendar unavailable.</text>
    `;
  }

  const body = `
    <line x1="24" y1="8" x2="${width - 24}" y2="8" stroke="${t.rule}" stroke-width="1"
      style="--len:${width - 48}; stroke-dasharray:${width - 48}; animation: drawRule 750ms cubic-bezier(0.22,1,0.36,1) 40ms both;"/>
    <!-- Subtle peeking ghost resting cleanly above the calendar baseline -->
    <g clip-path="url(#peek-clip)">
      ${peekGhost.markup}
    </g>
    <line x1="792" y1="44" x2="856" y2="44" stroke="${t.ruleStrong}" stroke-width="1"/>
    ${gridMarkup}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Activity — Contribution calendar for Naseer-047',
    desc: `${cal?.totalContributions ?? 'N/A'} public contributions in the last 12 months.`,
    theme,
    defs,
    body,
  });
}
