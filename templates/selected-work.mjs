/**
 * Section 04 — Selected Work
 * Renders a matching section header and individual uniform repository cards
 * so each of the 4 cards is directly clickable inside GitHub README.
 */

import {
  THEMES,
  LANG_COLORS,
  escapeXml,
  truncate,
  wrapTwoLines,
  wrapSvg,
} from './theme.mjs';

export function renderSelectedWorkHeader(theme = 'light') {
  const width = 880;
  const height = 20;
  return wrapSvg({
    width,
    height,
    title: 'Selected Work',
    desc: 'Four selected public engineering repositories by Naseer-047.',
    theme,
    body: `<text x="0" y="13" class="section-kicker">SELECTED WORK</text>`,
  });
}

export function renderProjectCard(project, index, theme = 'light') {
  const t = THEMES[theme];
  const width = 434;
  const height = 116;
  const delay = 50 + index * 55;
  const langColor = LANG_COLORS[project.language] || t.accent;
  const [line1, line2] = wrapTwoLines(project.problem, 52);

  const body = `
    <g class="in" style="animation-delay:${delay}ms">
      <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8" class="card"/>

      <!-- Repository name -->
      <text x="16" y="29" class="mono" font-size="13" font-weight="600" fill="${t.text}">${escapeXml(truncate(project.name, 34))}</text>

      <!-- External-link outline icon (1.5px stroke) -->
      <path d="M411 19 H417 V25 M417 19 L410.5 25.5" fill="none" stroke="${t.textMuted}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>

      <!-- Concise 2-line description -->
      <text x="16" y="51" class="sans" font-size="12" fill="${t.textSecondary}">${escapeXml(line1)}</text>
      ${line2 ? `<text x="16" y="68" class="sans" font-size="12" fill="${t.textSecondary}">${escapeXml(line2)}</text>` : ''}

      <!-- Bottom metadata row with subtle staggered reveal -->
      <g class="in" style="animation-delay:${delay + 120}ms">
        <circle cx="20" cy="96" r="4" fill="${langColor}"/>
        <text x="30" y="99.5" class="sans" font-size="11.5" fill="${t.textSecondary}">${escapeXml(project.language)}</text>

        <!-- Minimal star outline icon (1.5px stroke) + verified count -->
        <g transform="translate(124, 89.5)">
          <path d="M5.5 1.2 L6.8 3.9 L9.8 4.3 L7.6 6.4 L8.1 9.4 L5.5 8 L2.9 9.4 L3.4 6.4 L1.2 4.3 L4.2 3.9 Z"
            fill="none" stroke="${t.textMuted}" stroke-width="1.4" stroke-linejoin="round"/>
          <text x="15" y="10" class="mono" font-size="11" fill="${t.textSecondary}">${project.stars}</text>
        </g>
      </g>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `${project.name} — Selected Work`,
    desc: `${project.problem} Primary language: ${project.language}. Stars: ${project.stars}.`,
    theme,
    body,
  });
}
