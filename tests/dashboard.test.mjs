import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  deduplicateAndFilterExternalPRs,
  aggregateLanguages,
  computeCalendarMetrics,
} from '../scripts/fetch-github-data.mjs';
import { buildAssetList } from '../scripts/generate-dashboard.mjs';
import { escapeMd, buildReadme } from '../scripts/generate-readme.mjs';
import { validateSvgContent } from '../scripts/validate-output.mjs';
import { escapeXml } from '../templates/theme.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SNAPSHOT = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'github-snapshot.json'), 'utf8'));

test('deduplicateAndFilterExternalPRs excludes self-owned repos and deduplicates PRs', () => {
  const sample = [
    {
      repository_url: 'https://api.github.com/repos/Naseer-047/termin',
      number: 1,
      title: 'Self repo PR',
      state: 'closed',
      pull_request: { merged_at: '2026-10-01T00:00:00Z' },
      html_url: 'https://github.com/Naseer-047/termin/pull/1',
    },
    {
      repository_url: 'https://api.github.com/repos/svgdotjs/svg.js',
      number: 1345,
      title: 'Fixed timeout cancellation after queue requeue',
      state: 'closed',
      pull_request: { merged_at: '2026-12-10T18:03:37Z' },
      html_url: 'https://github.com/svgdotjs/svg.js/pull/1345',
    },
    {
      repository_url: 'https://api.github.com/repos/svgdotjs/svg.js',
      number: 1345,
      title: 'Duplicate PR entry',
      state: 'closed',
      pull_request: { merged_at: '2026-12-10T18:03:37Z' },
      html_url: 'https://github.com/svgdotjs/svg.js/pull/1345',
    },
  ];
  const result = deduplicateAndFilterExternalPRs(sample, 'Naseer-047');
  assert.equal(result.length, 1);
  assert.equal(result[0].repo, 'svgdotjs/svg.js');
});

test('XML and Markdown escaping neutralize injection vectors', () => {
  const payload = `<script>alert("xss")</script> & [link](evil) | pipe`;
  const xml = escapeXml(payload);
  assert.ok(!xml.includes('<script>'));
  assert.ok(xml.includes('&lt;script&gt;'));
  assert.ok(xml.includes('&amp;'));

  const md = escapeMd(payload);
  assert.ok(!md.includes('<script>'));
  assert.ok(md.includes('\\|'));
  assert.ok(md.includes('\\[link\\]'));
});

test('aggregateLanguages supports both byte-weighted and repo-share fallback modes', () => {
  const repos = [
    { name: 'repo-a', fork: false, archived: false, language: 'TypeScript' },
    { name: 'repo-b', fork: false, archived: false, language: 'JavaScript' },
    { name: 'forked', fork: true, archived: false, language: 'Python' },
  ];

  const byteMaps = new Map([
    ['repo-a', { TypeScript: 8000, CSS: 2000 }],
    ['repo-b', { JavaScript: 10000 }],
  ]);
  const bytesResult = aggregateLanguages(repos, byteMaps);
  assert.equal(bytesResult.mode, 'bytes');
  assert.equal(bytesResult.languages[0].percentage, 50);

  const fallbackResult = aggregateLanguages(repos, new Map());
  assert.equal(fallbackResult.mode, 'repos');
  assert.equal(fallbackResult.languages.length, 2);
});

test('computeCalendarMetrics handles null or empty calendars cleanly', () => {
  assert.equal(computeCalendarMetrics(null), null);
  assert.equal(computeCalendarMetrics({ days: [] }), null);
});

test('all Developer Index SVGs render validly under missing-data & long-text stress', () => {
  const stressed = structuredClone(SNAPSHOT);
  stressed.calendar = null;
  stressed.activity.totalContributionsLastYear = null;
  stressed.selectedProjects[0].problem = 'Extremely long <unsafe> & detailed description that should cleanly wrap across two lines and truncate without overflowing the card boundary.';

  const assets = buildAssetList(stressed);
  assert.equal(assets.length, 10); // 5 full-width + 1 work header + 4 work cards

  for (const theme of ['light', 'dark']) {
    for (const item of assets) {
      const svg = item.render(stressed, theme);
      const errs = validateSvgContent(svg, `stress-${theme}/${item.file}`);
      assert.deepEqual(errs, [], `Validation failed for stress-${theme}/${item.file}: ${errs.join('; ')}`);
    }
  }
});

test('README contains exactly the 6 sections, 4 clickable repos, and ONLY svgdotjs/svg.js #1345', () => {
  const md = buildReadme(SNAPSHOT);
  assert.ok(md.indexOf('open-source.svg') < md.indexOf('overview-stats.svg'));
  assert.ok(md.indexOf('overview-stats.svg') < md.indexOf('activity-panel.svg'));
  assert.ok(md.indexOf('activity-panel.svg') < md.indexOf('selected-work-header.svg'));
  assert.ok(md.indexOf('selected-work-header.svg') < md.indexOf('languages-panel.svg'));
  assert.ok(md.indexOf('languages-panel.svg') < md.indexOf('about-footer.svg'));
  assert.ok(md.includes('https://github.com/svgdotjs/svg.js/pull/1345'));
  assert.ok(!md.includes('PavanRe001/Backend-dump'));
  assert.ok(md.includes('work-4.svg'));
  assert.ok(!md.includes('work-5.svg'));
});
