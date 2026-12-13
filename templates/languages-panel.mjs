/**
 * Section 05 — Languages
 * Minimal full-width language distribution bar with muted language indicators and actual percentages.
 */

import {
  THEMES,
  LANG_COLORS,
  escapeXml,
  wrapSvg,
} from './theme.mjs';

export function renderLanguagesPanel(snapshot, theme = 'light') {
  const t = THEMES[theme];
  const width = 880;
  const height = 104;
  const langs = (snapshot.languages?.languages || []).slice(0, 5);

  const barX = 16;
  const barY = 44;
  const barW = width - 32;
  const barH = 8;

  const totalPct = langs.reduce((s, l) => s + l.percentage, 0) || 100;
  let cursorX = barX;

  const segments = langs
    .map((l, idx) => {
      const isLast = idx === langs.length - 1;
      const segW = isLast
        ? Math.max(4, barX + barW - cursorX)
        : Math.max(4, Math.round((l.percentage / totalPct) * barW));
      const color = LANG_COLORS[l.name] || t.accent;
      const sx = cursorX;
      cursorX += segW + 2;
      const delay = 80 + idx * 55;
      return `<rect x="${sx}" y="${barY}" width="${Math.max(2, segW - (isLast ? 0 : 2))}" height="${barH}" rx="2" fill="${color}"
        style="transform-origin:${sx}px ${barY + barH / 2}px; animation: growX 650ms cubic-bezier(0.16,1,0.3,1) ${delay}ms both;"/>`;
    })
    .join('');

  // Evenly distributed inline legend row
  const colStep = Math.floor((width - 32) / Math.max(1, langs.length));
  const labels = langs
    .map((l, idx) => {
      const lx = 16 + idx * colStep;
      const ly = 79;
      const color = LANG_COLORS[l.name] || t.accent;
      const delay = 260 + idx * 45;
      return `
        <g class="in" style="animation-delay:${delay}ms">
          <circle cx="${lx + 4}" cy="${ly - 3.5}" r="3.8" fill="${color}"/>
          <text x="${lx + 14}" y="${ly}" class="sans" font-size="12" font-weight="500" fill="${t.text}">${escapeXml(l.name)}</text>
          <text x="${lx + 14 + l.name.length * 7.2 + 8}" y="${ly}" class="mono" font-size="11" fill="${t.textSecondary}">${l.percentage.toFixed(1)}%</text>
        </g>
      `;
    })
    .join('');

  const body = `
    <text x="0" y="13" class="section-kicker">LANGUAGES</text>
    <rect x="0.5" y="24.5" width="${width - 1}" height="${height - 25}" rx="8" class="card"/>
    <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="2" fill="${t.divider}"/>
    ${segments}
    ${labels}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Languages — Repository language distribution for Naseer-047',
    desc: langs.map((l) => `${l.name} ${l.percentage.toFixed(1)}%`).join(', '),
    theme,
    body,
  });
}
