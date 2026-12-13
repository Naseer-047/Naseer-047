/**
 * Section 03 — Activity
 * Full-width contribution calendar heatmap with month labels, intensity legend,
 * and an integrated compact weekly activity sparkline.
 */

import {
  THEMES,
  escapeXml,
  formatNumber,
  wrapSvg,
} from './theme.mjs';

function buildSparkline(values, x, y, w, h, color) {
  if (!values || values.length < 2) return '';
  const max = Math.max(...values, 1);
  const stepX = w / (values.length - 1);
  const pts = values.map((v, i) => {
    const px = x + i * stepX;
    const py = y + h - (v / max) * (h - 3) - 1.5;
    return [Number(px.toFixed(1)), Number(py.toFixed(1))];
  });
  const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0]},${p[1]}`).join(' ');
  const last = pts[pts.length - 1];

  return `
    <path d="${d}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"
      style="--len:240; stroke-dasharray:240; animation: drawStroke 850ms cubic-bezier(0.16,1,0.3,1) 180ms both;"/>
    <circle cx="${last[0]}" cy="${last[1]}" r="2.2" fill="${color}" class="in" style="animation-delay:820ms"/>
  `;
}

export function renderActivityPanel(snapshot, theme = 'light') {
  const t = THEMES[theme];
  const width = 880;
  const height = 216;
  const cal = snapshot.calendar;

  let content = '';
  if (cal && Array.isArray(cal.days) && cal.days.length > 0) {
    const cellSize = 11.6;
    const cellGap = 3.2;
    const step = cellSize + cellGap;
    const gridX = 48;
    const gridY = 82;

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
        const delay = 60 + weekIdx * 12;

        const dt = new Date(`${d.date}T00:00:00Z`);
        if (!Number.isNaN(dt.getTime()) && dow === 0) {
          const m = dt.getUTCMonth();
          if (m !== lastMonth && weekIdx < 52) {
            lastMonth = m;
            monthLabels.push(
              `<text x="${cx.toFixed(1)}" y="${gridY - 9}" class="sans" font-size="10" fill="${t.textSecondary}">${months[m]}</text>`
            );
          }
        }

        return `<rect x="${cx.toFixed(1)}" y="${cy.toFixed(1)}" width="${cellSize}" height="${cellSize}" rx="2.2" fill="${fill}" class="in" style="animation-delay:${delay}ms"/>`;
      })
      .join('');

    const dowLabels = [
      { row: 1, text: 'Mon' },
      { row: 3, text: 'Wed' },
      { row: 5, text: 'Fri' },
    ]
      .map(
        (l) =>
          `<text x="18" y="${(gridY + l.row * step + 9.2).toFixed(1)}" class="sans" font-size="10" fill="${t.textMuted}">${l.text}</text>`
      )
      .join('');

    const spark =
      Array.isArray(cal.weeklySparkline) && cal.weeklySparkline.length >= 2
        ? `
          <text x="${width - 156}" y="47" text-anchor="end" class="sans" font-size="10.5" fill="${t.textMuted}">16w trend</text>
          ${buildSparkline(cal.weeklySparkline, width - 146, 35, 126, 18, t.sparkline)}
        `
        : '';

    const legendX = width - 140;
    const legendY = 191;
    const legendSwatches = t.heatmap
      .map(
        (col, idx) =>
          `<rect x="${legendX + 30 + idx * 14}" y="${legendY - 8.5}" width="10" height="10" rx="2" fill="${col}"/>`
      )
      .join('');

    content = `
      <text x="18" y="47" class="mono" font-size="12" font-weight="500" fill="${t.text}">${formatNumber(cal.totalContributions)} contributions</text>
      <text x="166" y="47" class="sans" font-size="11.5" fill="${t.textSecondary}">in the last 12 months</text>
      ${spark}
      <line x1="18" y1="59" x2="${width - 18}" y2="59" stroke="${t.divider}" stroke-width="1"/>
      ${monthLabels.join('')}
      ${dowLabels}
      ${cells}
      <text x="48" y="${legendY}" class="sans" font-size="10" fill="${t.textMuted}">${cal.activeDays} active days</text>
      <text x="${legendX}" y="${legendY}" class="sans" font-size="10" fill="${t.textMuted}">Less</text>
      ${legendSwatches}
      <text x="${legendX + 104}" y="${legendY}" class="sans" font-size="10" fill="${t.textMuted}">More</text>
    `;
  } else {
    content = `
      <text x="${width / 2}" y="120" text-anchor="middle" class="sans" font-size="12" fill="${t.textMuted}">Contribution calendar data unavailable.</text>
    `;
  }

  const body = `
    <text x="0" y="13" class="section-kicker">ACTIVITY</text>
    <rect x="0.5" y="24.5" width="${width - 1}" height="${height - 25}" rx="8" class="card"/>
    ${content}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Activity — Contribution calendar for Naseer-047',
    desc: `${cal?.totalContributions ?? 'N/A'} public contributions in the last 12 months.`,
    theme,
    body,
  });
}
