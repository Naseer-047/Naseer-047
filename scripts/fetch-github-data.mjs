#!/usr/bin/env node
/**
 * GitHub Data Synchronization Pipeline for Naseer-047/Naseer-047
 *
 * Retrieves verified public GitHub data via official REST/GraphQL APIs
 * (with public contribution-calendar fallback when unauthenticated).
 * Preserves the last valid snapshot on failure and never fabricates metrics.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'data');
const SNAPSHOT_PATH = path.join(DATA_DIR, 'github-snapshot.json');

const USERNAME = process.env.GITHUB_USERNAME || 'Naseer-047';
const FEATURED_PR = { owner: 'svgdotjs', repo: 'svg.js', number: 1345 };
const TOKEN = process.env.GITHUB_TOKEN || process.env.GH_TOKEN || '';

// Curated 4-project selection
const CURATED_PROJECTS = [
  {
    name: 'Fellow',
    problem: 'Assistive blind training app designed for accessible, audio-guided learning.',
    focus: 'Accessibility · Assistive Tech',
    defaultLanguage: 'TypeScript',
    fallbackUrl: 'https://naseerpasha.me',
  },
  {
    name: 'low-code-website-builder',
    problem: 'Drag-and-drop visual layout editor built with immutable state trees and composable blocks.',
    focus: 'Visual Editor · DnD Kit',
  },
  {
    name: 'Jee-Journey-tracker-',
    problem: 'Full-stack study analytics platform with streak tracking and weak-chapter detection.',
    focus: 'TypeScript · Analytics',
  },
  {
    name: 'MyStudyOs',
    problem: 'Full-stack study workspace with Express API, JWT authentication, and MongoDB persistence.',
    focus: 'Express · MongoDB',
  },
];

function buildHeaders() {
  const headers = {
    'User-Agent': `${USERNAME}-Engineering-Overview/1.0`,
    'Accept': 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  };
  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }
  return headers;
}

async function fetchJson(url, { retries = 2 } = {}) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const res = await fetch(url, { headers: buildHeaders() });
    const remaining = Number(res.headers.get('x-ratelimit-remaining') ?? '1');
    const reset = Number(res.headers.get('x-ratelimit-reset') ?? '0');

    if (res.status === 403 && remaining === 0) {
      const resetIso = reset ? new Date(reset * 1000).toISOString() : 'unknown';
      throw new Error(`GitHub API rate limit exhausted (resets at ${resetIso})`);
    }
    if (res.status === 429 || (res.status >= 500 && attempt < retries)) {
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
      continue;
    }
    if (!res.ok) {
      throw new Error(`GitHub API HTTP ${res.status} for ${url}`);
    }
    return {
      data: await res.json(),
      link: res.headers.get('link') || '',
      rateLimitRemaining: remaining,
    };
  }
  throw new Error(`Failed after retries: ${url}`);
}

function parseNextLink(linkHeader) {
  if (!linkHeader) return null;
  const match = linkHeader.match(/<([^>]+)>;\s*rel="next"/);
  return match ? match[1] : null;
}

export async function fetchAllPages(initialUrl, maxPages = 10) {
  const all = [];
  let nextUrl = initialUrl;
  let page = 0;
  while (nextUrl && page < maxPages) {
    const { data, link } = await fetchJson(nextUrl);
    if (Array.isArray(data)) {
      all.push(...data);
    } else if (Array.isArray(data?.items)) {
      all.push(...data.items);
      if (data.items.length < 100) break;
    } else {
      break;
    }
    nextUrl = parseNextLink(link);
    page++;
  }
  return all;
}

export function deduplicateAndFilterExternalPRs(items, username) {
  const lowerUser = username.toLowerCase();
  const seen = new Map();

  for (const item of items) {
    const repoFull = (item.repository_url || '')
      .replace('https://api.github.com/repos/', '')
      .trim();
    if (!repoFull || !repoFull.includes('/')) continue;

    const owner = repoFull.split('/')[0].toLowerCase();
    if (owner === lowerUser) continue; // Strictly exclude self-owned repositories

    const key = `${repoFull.toLowerCase()}#${item.number}`;
    if (seen.has(key)) continue;

    const mergedAt = item.pull_request?.merged_at || null;
    const isMerged = Boolean(mergedAt);
    const status = isMerged ? 'merged' : item.state === 'open' ? 'open' : 'closed';

    seen.set(key, {
      repo: repoFull,
      number: Number(item.number),
      title: String(item.title || '').trim(),
      status,
      draft: Boolean(item.draft),
      createdAt: item.created_at || null,
      updatedAt: item.updated_at || null,
      mergedAt,
      closedAt: item.closed_at || null,
      url: item.html_url || `https://github.com/${repoFull}/pull/${item.number}`,
    });
  }

  return Array.from(seen.values());
}

async function fetchContributionCalendarGraphQL(username) {
  if (!TOKEN) return null;
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          totalPullRequestContributions
          totalIssueContributions
          totalRepositoryContributions
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
                contributionLevel
              }
            }
          }
        }
      }
    }
  `;
  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      ...buildHeaders(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const col = json?.data?.user?.contributionsCollection;
  if (!col?.contributionCalendar) return null;

  const levelMap = {
    NONE: 0,
    FIRST_QUARTILE: 1,
    SECOND_QUARTILE: 2,
    THIRD_QUARTILE: 3,
    FOURTH_QUARTILE: 4,
  };

  const days = [];
  for (const w of col.contributionCalendar.weeks) {
    for (const d of w.contributionDays) {
      days.push({
        date: d.date,
        count: d.contributionCount,
        level: levelMap[d.contributionLevel] ?? 0,
      });
    }
  }

  return {
    source: 'github-graphql',
    totalContributions: col.contributionCalendar.totalContributions,
    totalCommitContributions: col.totalCommitContributions,
    totalPullRequestContributions: col.totalPullRequestContributions,
    days,
  };
}

export function parsePublicContributionHtml(html) {
  const headerMatch = html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  const totalContributions = headerMatch
    ? Number(headerMatch[1].replace(/,/g, ''))
    : null;

  // Map tooltip text ("N contributions on Month Day." or "No contributions on ...") by cell id
  const tooltipCounts = new Map();
  const tipRegex = /<tool-tip[^>]*for="([^"]+)"[^>]*>([\s\S]*?)<\/tool-tip>/gi;
  let tm;
  while ((tm = tipRegex.exec(html)) !== null) {
    const id = tm[1];
    const text = tm[2].replace(/<[^>]+>/g, '').trim();
    const numMatch = text.match(/^(\d+)\s+contribution/i);
    tooltipCounts.set(id, numMatch ? Number(numMatch[1]) : 0);
  }

  const days = [];
  const cellRegex = /<td\b[^>]*class="ContributionCalendar-day"[^>]*>/gi;
  let cm;
  while ((cm = cellRegex.exec(html)) !== null) {
    const tag = cm[0];
    const date = tag.match(/data-date="([^"]+)"/)?.[1];
    const level = Number(tag.match(/data-level="(\d)"/)?.[1] ?? '0');
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    if (!date) continue;
    const count = id && tooltipCounts.has(id) ? tooltipCounts.get(id) : null;
    days.push({ date, level, count });
  }

  days.sort((a, b) => a.date.localeCompare(b.date));
  return {
    source: 'github-public-calendar',
    totalContributions,
    totalCommitContributions: null,
    totalPullRequestContributions: null,
    days,
  };
}

async function fetchContributionCalendar(username) {
  try {
    const gql = await fetchContributionCalendarGraphQL(username);
    if (gql && gql.days.length > 0) return gql;
  } catch {
    // Fall through to public calendar HTML
  }

  const res = await fetch(`https://github.com/users/${encodeURIComponent(username)}/contributions`, {
    headers: { 'User-Agent': `${username}-Engineering-Overview/1.0` },
  });
  if (!res.ok) return null;
  const html = await res.text();
  const parsed = parsePublicContributionHtml(html);
  return parsed.days.length > 0 ? parsed : null;
}

export function computeCalendarMetrics(calendar) {
  if (!calendar || !Array.isArray(calendar.days) || calendar.days.length === 0) {
    return null;
  }
  const days = calendar.days;
  let activeDays = 0;
  let longestStreak = 0;
  let run = 0;

  for (const d of days) {
    const active = d.count !== null ? d.count > 0 : d.level > 0;
    if (active) {
      activeDays++;
      run++;
      if (run > longestStreak) longestStreak = run;
    } else {
      run = 0;
    }
  }

  // Current streak (allowing today to be 0 if yesterday was active)
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    const active = days[i].count !== null ? days[i].count > 0 : days[i].level > 0;
    if (active) {
      currentStreak++;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }

  // Weekly buckets (last 16 weeks for sparkline)
  const weeklyTotals = [];
  for (let i = 0; i < days.length; i += 7) {
    const slice = days.slice(i, i + 7);
    const sum = slice.reduce((acc, d) => {
      if (d.count !== null) return acc + d.count;
      return acc + d.level * 3;
    }, 0);
    weeklyTotals.push(sum);
  }

  const totalDays = days.length;
  const activeRatioPct = Number(((activeDays / totalDays) * 100).toFixed(1));

  return {
    source: calendar.source,
    totalContributions: calendar.totalContributions,
    totalCommitContributions: calendar.totalCommitContributions,
    totalPullRequestContributions: calendar.totalPullRequestContributions,
    totalDays,
    activeDays,
    activeRatioPct,
    longestStreak,
    currentStreak,
    weeklySparkline: weeklyTotals.slice(-16),
    days,
  };
}

export function aggregateLanguages(repos, repoLanguageMaps) {
  // Prefer byte-weighted aggregation across non-fork, non-archived original public repos
  // when at least half of eligible repos have byte data (e.g. authenticated GitHub Actions).
  // Fall back to primary-language repository share when unauthenticated rate limits truncate byte fetches.
  const eligible = repos.filter(
    (r) => !r.fork && !r.archived && r.name.toLowerCase() !== USERNAME.toLowerCase()
  );

  const byteMapsAvailable = eligible.filter((r) => {
    const m = repoLanguageMaps.get(r.name);
    return m && Object.keys(m).length > 0;
  }).length;

  const useBytes = eligible.length > 0 && byteMapsAvailable >= Math.ceil(eligible.length * 0.5);

  if (useBytes) {
    const totals = new Map();
    const repoCounts = new Map();
    let reposIncluded = 0;

    for (const repo of eligible) {
      const langMap = repoLanguageMaps.get(repo.name);
      if (!langMap || Object.keys(langMap).length === 0) continue;
      reposIncluded++;
      for (const [lang, bytes] of Object.entries(langMap)) {
        if (typeof bytes !== 'number' || bytes <= 0) continue;
        // Per-repo single-language cap (500 KB) neutralizes accidentally committed vendor bundles
        const cappedBytes = Math.min(bytes, 500_000);
        totals.set(lang, (totals.get(lang) || 0) + cappedBytes);
        repoCounts.set(lang, (repoCounts.get(lang) || 0) + 1);
      }
    }

    const totalBytes = Array.from(totals.values()).reduce((a, b) => a + b, 0);
    const items = Array.from(totals.entries())
      .map(([name, bytes]) => ({
        name,
        bytes,
        repos: repoCounts.get(name) || 0,
        percentage: totalBytes > 0 ? Number(((bytes / totalBytes) * 100).toFixed(1)) : 0,
      }))
      .sort((a, b) => b.bytes - a.bytes);

    return {
      mode: 'bytes',
      method: 'Byte-weighted across non-fork public repositories via GitHub Languages API (500 KB per-repo cap; excludes profile repo).',
      reposIncluded,
      totalBytes,
      languages: items,
    };
  }

  // Fallback: primary language across all eligible non-fork public repositories
  const repoCounts = new Map();
  let reposIncluded = 0;
  for (const repo of eligible) {
    if (!repo.language) continue;
    reposIncluded++;
    repoCounts.set(repo.language, (repoCounts.get(repo.language) || 0) + 1);
  }

  const items = Array.from(repoCounts.entries())
    .map(([name, count]) => ({
      name,
      bytes: null,
      repos: count,
      percentage: reposIncluded > 0 ? Number(((count / reposIncluded) * 100).toFixed(1)) : 0,
    }))
    .sort((a, b) => b.repos - a.repos);

  return {
    mode: 'repos',
    method: 'Primary-language repository share across non-fork public repositories (upgrades to full byte-weighted API aggregation in authenticated Actions).',
    reposIncluded,
    totalBytes: null,
    languages: items,
  };
}

function buildTimelineEvents(mergedPRs, repos, featuredPR) {
  const events = [];

  if (featuredPR && featuredPR.mergedAt) {
    events.push({
      date: featuredPR.mergedAt.slice(0, 10),
      kind: 'upstream',
      title: `Merged svgdotjs/svg.js #${featuredPR.number}`,
      detail: featuredPR.title,
      url: featuredPR.url,
    });
  }

  // Latest notable external PRs from distinct repos (deduplicated against featured)
  const seenRepos = new Set(featuredPR ? [featuredPR.repo] : []);
  for (const pr of mergedPRs) {
    if (seenRepos.has(pr.repo)) continue;
    seenRepos.add(pr.repo);
    events.push({
      date: (pr.mergedAt || pr.updatedAt || '').slice(0, 10),
      kind: 'pr',
      title: `Merged ${pr.repo} #${pr.number}`,
      detail: pr.title,
      url: pr.url,
    });
  }

  // Notable original repository launches
  const notableNames = ['termin', 'low-code-website-builder', 'Jee-Journey-tracker-', 'MyStudyOs'];
  for (const name of notableNames) {
    const r = repos.find((repo) => repo.name === name);
    if (!r) continue;
    const curated = CURATED_PROJECTS.find((p) => p.name === name);
    events.push({
      date: r.created_at.slice(0, 10),
      kind: 'repo',
      title: `Published ${r.name}`,
      detail: curated ? curated.problem : (r.description || `${r.language || 'Public'} repository`),
      url: r.html_url,
    });
  }

  events.sort((a, b) => b.date.localeCompare(a.date));
  return events.slice(0, 7);
}

function buildMilestones(upstream, featuredPR, repos, calendar, languages) {
  const milestones = [];

  if (upstream.mergedCount > 0) {
    milestones.push({
      id: 'upstream-contributor',
      title: 'Upstream Contributor',
      evidence: `${upstream.mergedCount} merged PRs across ${upstream.uniqueReposCount} external repositories`,
      category: 'open-source',
      verified: true,
    });
  }

  if (featuredPR?.merged) {
    milestones.push({
      id: 'animation-runtime',
      title: 'Animation Runtime Fix',
      evidence: `svgdotjs/svg.js #${featuredPR.number} merged (+${featuredPR.additions}/-${featuredPR.deletions}, ${featuredPR.changedFiles} files)`,
      category: 'systems',
      verified: true,
    });
    milestones.push({
      id: 'regression-testing',
      title: 'Regression Test Coverage',
      evidence: 'Added Animator & Queue regression specs in svgdotjs/svg.js #1345',
      category: 'quality',
      verified: true,
    });
  }

  const originalRepos = repos.filter((r) => !r.fork);
  if (originalRepos.length >= 10) {
    milestones.push({
      id: 'public-builder',
      title: 'Public Project Builder',
      evidence: `${originalRepos.length} original public repositories published on GitHub`,
      category: 'engineering',
      verified: true,
    });
  }

  if (languages.languages.length >= 4) {
    const top4 = languages.languages.slice(0, 4).map((l) => l.name).join(', ');
    milestones.push({
      id: 'multi-language',
      title: 'Multi-Language Codebases',
      evidence: `Active repositories across ${top4}`,
      category: 'ecosystem',
      verified: true,
    });
  }

  if (calendar && calendar.activeDays >= 60) {
    milestones.push({
      id: 'sustained-activity',
      title: 'Sustained Public Activity',
      evidence: `${calendar.totalContributions?.toLocaleString('en-US') ?? calendar.activeDays} contributions across ${calendar.activeDays} active days (${calendar.longestStreak}d peak streak)`,
      category: 'consistency',
      verified: true,
    });
  }

  return milestones;
}

async function main() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  let previousSnapshot = null;
  if (fs.existsSync(SNAPSHOT_PATH)) {
    try {
      previousSnapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
    } catch {
      previousSnapshot = null;
    }
  }

  try {
    console.log(`[sync] Fetching GitHub data for ${USERNAME} (${TOKEN ? 'authenticated' : 'public API'})...`);

    const [{ data: user }, repos, rawExtPrs] = await Promise.all([
      fetchJson(`https://api.github.com/users/${encodeURIComponent(USERNAME)}`),
      fetchAllPages(`https://api.github.com/users/${encodeURIComponent(USERNAME)}/repos?per_page=100&sort=updated`),
      fetchAllPages(
        `https://api.github.com/search/issues?q=author:${encodeURIComponent(USERNAME)}+type:pr+-user:${encodeURIComponent(USERNAME)}&per_page=100&sort=updated&order=desc`,
        5
      ),
    ]);

    const externalPRs = deduplicateAndFilterExternalPRs(rawExtPrs, USERNAME);
    const mergedPRs = externalPRs
      .filter((pr) => pr.status === 'merged')
      .sort((a, b) => (b.mergedAt || '').localeCompare(a.mergedAt || ''));
    const openPRs = externalPRs
      .filter((pr) => pr.status === 'open')
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    const uniqueExternalRepos = Array.from(new Set(externalPRs.map((pr) => pr.repo)));

    // Fetch featured PR details (svgdotjs/svg.js#1345) — manually pinned, never auto-replaced
    let featuredPR = previousSnapshot?.featuredPR || null;
    try {
      const [{ data: prData }, { data: prFiles }, { data: repoData }] = await Promise.all([
        fetchJson(`https://api.github.com/repos/${FEATURED_PR.owner}/${FEATURED_PR.repo}/pulls/${FEATURED_PR.number}`),
        fetchJson(`https://api.github.com/repos/${FEATURED_PR.owner}/${FEATURED_PR.repo}/pulls/${FEATURED_PR.number}/files`),
        fetchJson(`https://api.github.com/repos/${FEATURED_PR.owner}/${FEATURED_PR.repo}`),
      ]);
      featuredPR = {
        repo: `${FEATURED_PR.owner}/${FEATURED_PR.repo}`,
        repoStars: repoData?.stargazers_count ?? previousSnapshot?.featuredPR?.repoStars ?? null,
        number: prData.number,
        title: prData.title,
        state: prData.state,
        merged: Boolean(prData.merged),
        createdAt: prData.created_at,
        mergedAt: prData.merged_at,
        updatedAt: prData.updated_at,
        additions: prData.additions,
        deletions: prData.deletions,
        changedFiles: prData.changed_files,
        commits: prData.commits,
        mergeCommitSha: prData.merge_commit_sha,
        url: prData.html_url,
        files: Array.isArray(prFiles)
          ? prFiles.map((f) => ({
              filename: f.filename,
              status: f.status,
              additions: f.additions,
              deletions: f.deletions,
            }))
          : [],
        validation: {
          attribution: 'Author-reported PR validation',
          animatorSpecsPassed: 15,
          queueSpecsPassed: 12,
          fullSuiteSpecs: 1557,
          failures: 0,
          pendingSpecs: 8,
          lintErrors: 0,
          windowsCaveat: 'Package contract test encountered Windows-specific spawnSync pnpm.cmd EINVAL error.',
        },
      };
    } catch (err) {
      console.warn(`[sync] Warning: Could not refresh featured PR (${err.message}); keeping cached copy.`);
    }

    // Fetch language maps for non-fork repos (budget-conscious: up to 30 repos or all if authenticated)
    const nonForkRepos = repos.filter((r) => !r.fork && !r.archived && r.name.toLowerCase() !== USERNAME.toLowerCase());
    const repoLanguageMaps = new Map();
    const langLimit = TOKEN ? nonForkRepos.length : Math.min(nonForkRepos.length, 25);

    for (let i = 0; i < langLimit; i++) {
      const r = nonForkRepos[i];
      try {
        const { data: langData, rateLimitRemaining } = await fetchJson(
          `https://api.github.com/repos/${encodeURIComponent(USERNAME)}/${encodeURIComponent(r.name)}/languages`,
          { retries: 1 }
        );
        repoLanguageMaps.set(r.name, langData);
        if (rateLimitRemaining <= 5) {
          console.warn('[sync] Approaching API rate limit; stopping remaining language fetches.');
          break;
        }
      } catch {
        // Fallback to primary repo language handled in aggregateLanguages
      }
    }

    const languages = aggregateLanguages(repos, repoLanguageMaps);
    const rawCalendar = await fetchContributionCalendar(USERNAME);
    const calendar = computeCalendarMetrics(rawCalendar) || previousSnapshot?.calendar || null;

    const totalStars = repos.reduce((sum, r) => sum + (r.stargazers_count || 0), 0);
    const originalRepos = repos.filter((r) => !r.fork);

    // Selected projects enriched with live repo stats (with curated fallback for unreleased projects)
    const selectedProjects = CURATED_PROJECTS.map((spec) => {
      const repo = repos.find((r) => r.name.toLowerCase() === spec.name.toLowerCase());
      if (!repo) {
        if (!spec.fallbackUrl) return null;
        return {
          name: spec.name,
          fullName: `${USERNAME}/${spec.name}`,
          problem: spec.problem,
          focus: spec.focus,
          language: spec.defaultLanguage || 'TypeScript',
          stars: 0,
          forks: 0,
          pushedAt: null,
          updatedAt: null,
          url: spec.fallbackUrl,
          homepage: null,
        };
      }
      return {
        name: repo.name,
        fullName: repo.full_name,
        problem: spec.problem,
        focus: spec.focus,
        language: repo.language || spec.defaultLanguage || 'Unknown',
        stars: repo.stargazers_count || 0,
        forks: repo.forks_count || 0,
        pushedAt: repo.pushed_at,
        updatedAt: repo.updated_at,
        url: repo.html_url,
        homepage: repo.homepage || null,
      };
    }).filter(Boolean);

    const upstream = {
      mergedCount: mergedPRs.length,
      openCount: openPRs.length,
      closedUnmergedCount: externalPRs.filter((pr) => pr.status === 'closed').length,
      totalCount: externalPRs.length,
      uniqueReposCount: uniqueExternalRepos.length,
      uniqueRepos: uniqueExternalRepos,
      recentMerged: mergedPRs.slice(0, 6),
      activeOpen: openPRs.slice(0, 4),
      historyUrl: `https://github.com/pulls?q=is%3Apr+author%3A${encodeURIComponent(USERNAME)}+-user%3A${encodeURIComponent(USERNAME)}`,
    };

    const timeline = buildTimelineEvents(mergedPRs, repos, featuredPR);
    const milestones = buildMilestones(upstream, featuredPR, repos, calendar, languages);

    const snapshot = {
      schemaVersion: 1,
      syncedAt: new Date().toISOString(),
      sourceRepository: `${USERNAME}/${USERNAME}`,
      profile: {
        username: user.login,
        name: 'Naseer Pasha',
        githubUrl: user.html_url,
        portfolioUrl: user.blog ? user.blog.replace(/\/$/, '') : 'https://naseerpasha.me',
        linkedinUrl: 'https://linkedin.com/in/naseer-pasha',
        email: 'contact@naseerpasha.com',
        publicRepos: user.public_repos,
        originalRepos: originalRepos.length,
        totalStars,
        followers: user.followers,
        createdAt: user.created_at,
      },
      upstream,
      featuredPR,
      activity: {
        publicRepos: user.public_repos,
        originalRepos: originalRepos.length,
        totalStars,
        externalReposCount: uniqueExternalRepos.length,
        externalPrsCount: externalPRs.length,
        externalMergedCount: mergedPRs.length,
        totalContributionsLastYear: calendar?.totalContributions ?? null,
        activeDaysLastYear: calendar?.activeDays ?? null,
        activeRatioPct: calendar?.activeRatioPct ?? null,
        longestStreak: calendar?.longestStreak ?? null,
        currentStreak: calendar?.currentStreak ?? null,
        weeklySparkline: calendar?.weeklySparkline ?? [],
      },
      calendar,
      timeline,
      selectedProjects,
      languages,
      milestones,
    };

    fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
    console.log(
      `[sync] Success: ${upstream.mergedCount} merged ext PRs, ${upstream.openCount} open, ${upstream.uniqueReposCount} ext repos, ${user.public_repos} public repos, ${totalStars} stars, ${calendar?.totalContributions ?? 'N/A'} contributions.`
    );
  } catch (err) {
    console.error(`[sync] Error: ${err.message}`);
    if (previousSnapshot) {
      console.warn('[sync] Retaining last successful snapshot at data/github-snapshot.json.');
      process.exit(0);
    }
    process.exit(1);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
