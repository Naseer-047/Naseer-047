/**
 * Section 4 — Selected Work (THE QUIET HAUNT)
 * Editorial project index with 4 horizontal rows separated by fine 1px rules.
 * Each row is rendered as an individual full-width SVG so it is natively clickable in README.md.
 */

import {
  THEMES,
  LANG_COLORS,
  escapeXml,
  truncate,
  wrapSvg,
} from './theme.mjs';

export function renderSelectedWorkHeader(theme = 'dark') {
  const t = THEMES[theme];
  const width = 880;
  const height = 46;
  const body = `
    <line x1="24" y1="8" x2="${width - 24}" y2="8" stroke="${t.rule}" stroke-width="1"
      style="--len:${width - 48}; stroke-dasharray:${width - 48}; animation: drawRule 750ms cubic-bezier(0.22,1,0.36,1) 40ms both;"/>
    <text x="24" y="36" class="kicker">SELECTED WORK</text>
    <text x="${width - 24}" y="36" text-anchor="end" class="mono" font-size="9.5" fill="${t.textMuted}">INDEX  01 — 04</text>
  `;
  return wrapSvg({
    width,
    height,
    title: 'Selected Work — Editorial Project Index',
    desc: 'Four selected public engineering repositories by Naseer-047.',
    theme,
    body,
  });
}

export function renderProjectCard(project, index, theme = 'dark') {
  const t = THEMES[theme];
  const width = 880;
  const height = 66;
  const num = String(index + 1).padStart(2, '0');
  const delay = 70 + index * 55;
  const palette = LANG_COLORS[theme] || LANG_COLORS.dark;
  const langColor = palette[project.language] || t.textSecondary;

  const body = `
    <line x1="24" y1="0.5" x2="${width - 24}" y2="0.5" stroke="${t.rule}" stroke-width="1"/>
    <g class="reveal" style="animation-delay:${delay}ms">
      <!-- Editorial serif index numeral -->
      <text x="24" y="38" class="serif" font-size="14" font-style="italic" fill="${t.textMuted}">${num}</text>

      <!-- Repository name (tight Helvetica hierarchy) -->
      <text x="64" y="37" class="sans" font-size="15" font-weight="500" letter-spacing="-0.015em" fill="${t.text}">${escapeXml(truncate(project.name, 26))}</text>

      <!-- Concise description on consistent baseline -->
      <text x="286" y="37" class="sans" font-size="12" fill="${t.textSecondary}">${escapeXml(truncate(project.problem, 64))}</text>

      <!-- Primary language + subtle dot -->
      <circle cx="${width - 122}" cy="33" r="3" fill="${langColor}"/>
      <text x="${width - 112}" y="37" class="mono" font-size="10.5" fill="${t.textSecondary}">${escapeXml(project.language)}</text>

      <!-- Minimal external link indicator -->
      <text x="${width - 24}" y="37" text-anchor="end" class="sans" font-size="13" fill="${t.textMuted}">↗</text>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `${num} — ${project.name}`,
    desc: `${project.problem} Primary language: ${project.language}.`,
    theme,
    body,
  });
}
