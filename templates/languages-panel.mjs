/**
 * Section 5 — Languages (THE QUIET HAUNT)
 * Compact segmented horizontal language distribution bar with a subtle liquid expansion animation.
 */

import {
  THEMES,
  LANG_COLORS,
  escapeXml,
  wrapSvg,
} from './theme.mjs';

export function renderLanguagesPanel(snapshot, theme = 'dark') {
  const t = THEMES[theme];
  const palette = LANG_COLORS[theme] || LANG_COLORS.dark;
  const width = 880;
  const height = 104;
  const langs = (snapshot.languages?.languages || []).slice(0, 5);

  const barX = 24;
  const barY = 50;
  const barW = width - 48;
  const barH = 5;

  const totalPct = langs.reduce((s, l) => s + l.percentage, 0) || 100;
  let cursorX = barX;

  const segments = langs
    .map((l, idx) => {
      const isLast = idx === langs.length - 1;
      const segW = isLast
        ? Math.max(4, barX + barW - cursorX)
        : Math.max(4, Math.round((l.percentage / totalPct) * barW));
      const color = palette[l.name] || t.textSecondary;
      const sx = cursorX;
      cursorX += segW + 2;
      const delay = 100 + idx * 55;
      return `<rect x="${sx}" y="${barY}" width="${Math.max(2, segW - (isLast ? 0 : 2))}" height="${barH}" rx="1.5" fill="${color}"
        style="transform-origin:${sx}px ${barY + barH / 2}px; animation: growX 780ms cubic-bezier(0.22,1,0.36,1) ${delay}ms both;"/>`;
    })
    .join('');

  const colStep = Math.floor((width - 48) / Math.max(1, langs.length));
  const labels = langs
    .map((l, idx) => {
      const lx = 24 + idx * colStep;
      const ly = 82;
      const color = palette[l.name] || t.textSecondary;
      const delay = 320 + idx * 45;
      return `
        <g class="in" style="animation-delay:${delay}ms">
          <rect x="${lx}" y="${ly - 6}" width="6" height="6" rx="1" fill="${color}"/>
          <text x="${lx + 12}" y="${ly}" class="sans" font-size="11.5" fill="${t.text}">${escapeXml(l.name)}</text>
          <text x="${lx + 12 + l.name.length * 6.8 + 8}" y="${ly}" class="mono" font-size="10.5" fill="${t.textMuted}">${l.percentage.toFixed(1)}%</text>
        </g>
      `;
    })
    .join('');

  // Subtle watery displacement filter applied gently to the liquid expansion bar
  const defs = `
    <filter id="lang-liquid" x="-2%" y="-40%" width="104%" height="180%">
      <feTurbulence type="fractalNoise" baseFrequency="0.02 0.14" numOctaves="1" seed="3" result="turb"/>
      <feDisplacementMap in="SourceGraphic" in2="turb" scale="1.4" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  `;

  const body = `
    <line x1="24" y1="8" x2="${width - 24}" y2="8" stroke="${t.rule}" stroke-width="1"
      style="--len:${width - 48}; stroke-dasharray:${width - 48}; animation: drawRule 750ms cubic-bezier(0.22,1,0.36,1) 40ms both;"/>
    <text x="24" y="35" class="kicker">LANGUAGES</text>
    <text x="${width - 24}" y="35" text-anchor="end" class="mono" font-size="9.5" fill="${t.textMuted}">REPOSITORY USAGE DISTRIBUTION</text>

    <rect x="${barX}" y="${barY}" width="${barW}" height="${barH}" rx="1.5" fill="${t.rule}"/>
    <g filter="url(#lang-liquid)">
      ${segments}
    </g>
    ${labels}
  `;

  return wrapSvg({
    width,
    height,
    title: 'Languages — Repository language distribution for Naseer-047',
    desc: langs.map((l) => `${l.name} ${l.percentage.toFixed(1)}%`).join(', '),
    theme,
    defs,
    body,
  });
}
