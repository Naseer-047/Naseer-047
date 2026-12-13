/**
 * Section 01 — Open Source
 * Single horizontal contribution card featuring svgdotjs/svg.js #1345 only.
 */

import {
  THEMES,
  escapeXml,
  formatDateShort,
  formatStarsCompact,
  wrapSvg,
} from './theme.mjs';

export function renderOpenSource(snapshot, theme = 'light') {
  const t = THEMES[theme];
  const pr = snapshot.featuredPR;
  const width = 880;
  const height = 178;

  const starsLabel = formatStarsCompact(pr.repoStars, pr.repoStarsDisplay);
  const mergedDate = formatDateShort(pr.mergedAt);
  const val = pr.validation;

  const body = `
    <!-- Section label -->
    <text x="0" y="13" class="section-kicker">OPEN SOURCE</text>

    <!-- Main card -->
    <rect x="0.5" y="24.5" width="${width - 1}" height="${height - 25}" rx="8" class="card"/>

    <!-- Top metadata row -->
    <!-- Small minimal SVG.js geometric vector icon (1.5px stroke) -->
    <g transform="translate(18, 40)">
      <rect x="0" y="0" width="22" height="22" rx="5" fill="${t.surface}" stroke="${t.border}" stroke-width="1"/>
      <path d="M6.5 14.5 C6.5 9.5, 15.5 12.5, 15.5 7.5" fill="none" stroke="${t.text}" stroke-width="1.5" stroke-linecap="round"/>
      <circle cx="6.5" cy="14.5" r="1.5" fill="${t.accent}"/>
      <circle cx="15.5" cy="7.5" r="1.5" fill="${t.accent}"/>
    </g>

    <text x="49" y="55" class="mono" font-size="12.5" font-weight="500" fill="${t.text}">${escapeXml(pr.repo)}</text>

    <!-- Verified repository star count -->
    <g transform="translate(174, 44)">
      <path d="M6 1.5 L7.4 4.4 L10.6 4.9 L8.3 7.1 L8.8 10.3 L6 8.8 L3.2 10.3 L3.7 7.1 L1.4 4.9 L4.6 4.4 Z"
        fill="none" stroke="${t.textSecondary}" stroke-width="1.4" stroke-linejoin="round"/>
      <text x="16" y="10.5" class="mono" font-size="11" fill="${t.textSecondary}">${escapeXml(starsLabel)}</text>
    </g>

    <!-- Right side: PR number, Merge date, Purple Merged status pill with animated branch icon -->
    <text x="${width - 216}" y="55" text-anchor="end" class="mono" font-size="11.5" fill="${t.textSecondary}">#${pr.number}</text>
    <text x="${width - 108}" y="55" text-anchor="end" class="mono" font-size="11" fill="${t.textSecondary}">${escapeXml(mergedDate)}</text>

    <g transform="translate(${width - 96}, 40)">
      <rect x="0" y="0" width="78" height="22" rx="6" fill="${t.purpleSoft}" stroke="${t.purpleBorder}" stroke-width="1"/>
      <!-- Animated PR merge branch icon (1.5px stroke) -->
      <g transform="translate(9, 4)">
        <circle cx="3" cy="3" r="1.8" fill="none" stroke="${t.purple}" stroke-width="1.5"/>
        <circle cx="3" cy="11.5" r="1.8" fill="none" stroke="${t.purple}" stroke-width="1.5"/>
        <path d="M3 5 V9.5" fill="none" stroke="${t.purple}" stroke-width="1.5" stroke-linecap="round"
          style="--len:6; stroke-dasharray:6; animation: drawStroke 420ms cubic-bezier(0.16,1,0.3,1) 120ms both;"/>
        <path d="M3 5 C3 8, 8.5 8, 10 9.5" fill="none" stroke="${t.purple}" stroke-width="1.5" stroke-linecap="round"
          style="--len:14; stroke-dasharray:14; animation: drawStroke 520ms cubic-bezier(0.16,1,0.3,1) 240ms both;"/>
        <circle cx="11" cy="10.5" r="1.9" fill="${t.purple}" class="in" style="animation-delay:640ms"/>
      </g>
      <text x="48" y="14.5" text-anchor="middle" class="sans" font-size="11" font-weight="500" fill="${t.purple}">Merged</text>
    </g>

    <!-- PR Title -->
    <text x="18" y="88" class="sans" font-size="15.5" font-weight="600" fill="${t.text}">${escapeXml(pr.title)}</text>

    <!-- Concise 1-line technical description -->
    <text x="18" y="111" class="sans" font-size="12.5" fill="${t.textSecondary}">Fixes timeout cancellation and queue-processing issues in the animation engine by preserving queue node identity.</text>

    <!-- Subtle internal divider -->
    <line x1="18" y1="132" x2="${width - 18}" y2="132" stroke="${t.divider}" stroke-width="1"/>

    <!-- Restrained validation strip -->
    <text x="18" y="156" class="mono" font-size="11" fill="${t.text}">${val.fullSuiteSpecs.toLocaleString('en-US')} specs · ${val.failures} failures · ${val.lintErrors} lint errors</text>
    <text x="292" y="156" class="sans" font-size="11" fill="${t.textMuted}">Author-reported validation from PR</text>

    <!-- Right-aligned subtle external-link indicator (1.5px stroke) -->
    <g transform="translate(${width - 96}, 145)">
      <text x="64" y="11" text-anchor="end" class="sans" font-size="11" font-weight="500" fill="${t.accent}">View PR</text>
      <path d="M70 4 H76 V10 M76 4 L69.5 10.5" fill="none" stroke="${t.accent}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  `;

  return wrapSvg({
    width,
    height,
    title: `Open Source — ${pr.repo} #${pr.number}`,
    desc: `${pr.title}. Merged ${mergedDate}. ${val.fullSuiteSpecs} specs, ${val.failures} failures, ${val.lintErrors} lint errors (author-reported).`,
    theme,
    body,
  });
}
