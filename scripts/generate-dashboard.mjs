#!/usr/bin/env node
/**
 * Generates light and dark SVG assets for the 6-section Developer Index profile.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderOpenSource } from '../templates/open-source.mjs';
import { renderOverviewStats } from '../templates/overview-stats.mjs';
import { renderActivityPanel } from '../templates/activity-panel.mjs';
import { renderSelectedWorkHeader, renderProjectCard } from '../templates/selected-work.mjs';
import { renderLanguagesPanel } from '../templates/languages-panel.mjs';
import { renderAboutFooter } from '../templates/about-footer.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SNAPSHOT_PATH = path.join(ROOT, 'data', 'github-snapshot.json');
const OUT_BASE = path.join(ROOT, 'assets', 'generated');

export function buildAssetList(snapshot) {
  const projects = (snapshot.selectedProjects || []).slice(0, 4);
  return [
    { file: 'open-source.svg', render: (s, theme) => renderOpenSource(s, theme) },
    { file: 'overview-stats.svg', render: (s, theme) => renderOverviewStats(s, theme) },
    { file: 'activity-panel.svg', render: (s, theme) => renderActivityPanel(s, theme) },
    { file: 'selected-work-header.svg', render: (_s, theme) => renderSelectedWorkHeader(theme) },
    ...projects.map((proj, idx) => ({
      file: `work-${idx + 1}.svg`,
      render: (_s, theme) => renderProjectCard(proj, idx, theme),
    })),
    { file: 'languages-panel.svg', render: (s, theme) => renderLanguagesPanel(s, theme) },
    { file: 'about-footer.svg', render: (s, theme) => renderAboutFooter(s, theme) },
  ];
}

export function generateAllAssets(snapshot, outBase = OUT_BASE) {
  const assets = buildAssetList(snapshot);
  const written = [];
  for (const theme of ['light', 'dark']) {
    const dir = path.join(outBase, theme);
    fs.mkdirSync(dir, { recursive: true });
    // Remove stale SVGs from earlier iterations so assets/generated stays clean
    for (const existing of fs.readdirSync(dir)) {
      if (existing.endsWith('.svg')) {
        fs.unlinkSync(path.join(dir, existing));
      }
    }
    for (const item of assets) {
      const svg = item.render(snapshot, theme);
      const outPath = path.join(dir, item.file);
      fs.writeFileSync(outPath, svg, 'utf8');
      written.push(outPath);
    }
  }
  return written;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!fs.existsSync(SNAPSHOT_PATH)) {
    console.error(`[generate] Missing snapshot at ${SNAPSHOT_PATH}. Run "npm run fetch" first.`);
    process.exit(1);
  }
  const snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
  const written = generateAllAssets(snapshot);
  console.log(`[generate] Generated ${written.length} SVG assets (${written.length / 2} components × 2 themes).`);
}
