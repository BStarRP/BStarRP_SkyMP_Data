/**
 * Build release-notes.md for GitHub / Discord / manifest.
 *
 * Summary rules:
 *   - patch-notes.md `## Summary` (or `**Summary**`) is the player-facing
 *     Summary. That is what GitHub and the prod Discord post use.
 *   - If the file has no Summary section, fall back to the commit description
 *     (full body; subject is never used). On a prod promote with neither,
 *     use the last -dev Summary.
 *   - No Summary text ⇒ omit the section. Do not repeat the previous release.
 *   - If the resolved Summary matches the previous update's Summary, omit it.
 *   - A matching # Patch X.Y.Z on production uses the edited summary and changes only.
 *
 * Changes:
 *   - Preserve ### headings and per-bullet [Topic] labels in dev, direct prod and promoted notes.
 *   - Without topics, keep dev flat and group prod by opening verb.
 *
 * Usage:
 *   node scripts/build-release-notes.js \
 *     --channel=prod|dev \
 *     --version=X.Y.Z[-dev] \
 *     --latest-prod-version=X.Y.Z \
 *     [--previous-tag=vX.Y.Z] \
 *     [--previous-version=X.Y.Z] \
 *     [--promoted-from-dev=true] \
 *     [--dev-changelog=prev-changelog.json] \
 *     [--notes-file=patch-notes.md] \
 *     [--out=release-notes.md]
 */

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { stripDuplicateVersion } = require('./changelog-lib');

const argv = process.argv.slice(2);

function argValue(name, fallback = '') {
  const prefix = `--${name}=`;
  const hit = argv.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length).trim() : fallback;
}

function isTruthy(v) {
  return /^(1|true|yes)$/i.test(String(v || ''));
}

function isDevVersion(v) {
  return /^\d+\.\d+\.\d+-dev(\.\d+)?$/i.test(String(v).replace(/^v/i, ''));
}

function parseXYZ(v) {
  const m = String(v).replace(/^v/i, '').match(/^(\d+)\.(\d+)\.(\d+)/);
  if (!m) return null;
  return { major: Number(m[1]), minor: Number(m[2]), patch: Number(m[3]) };
}

function compareXYZ(a, b) {
  const pa = typeof a === 'object' && a ? a : parseXYZ(a);
  const pb = typeof b === 'object' && b ? b : parseXYZ(b);
  if (!pa && !pb) return 0;
  if (!pa) return -1;
  if (!pb) return 1;
  if (pa.major !== pb.major) return pa.major - pb.major;
  if (pa.minor !== pb.minor) return pa.minor - pb.minor;
  return pa.patch - pb.patch;
}

/** `## Summary` (how patch-notes.md is written) or `**Summary**` (shipped notes). */
const SUMMARY_BLOCK_RE =
  /(?:^|\n)(?:##\s*Summary|\*\*Summary\*\*)[ \t]*\r?\n+([\s\S]*?)(?=\n##\s|\n#\s|\n\*\*(?:Summary|Changes)\*\*|$)/i;

/** Split patch-notes.md into { summary, changesBody, raw }. */
function parsePatchNotesFile(text) {
  const raw = stripDuplicateVersion(String(text || '').trim());
  if (!raw) return { summary: '', changesBody: '', bullets: [], raw: '' };

  let summary = '';
  const summaryMatch = raw.match(SUMMARY_BLOCK_RE);
  if (summaryMatch) {
    summary = summaryMatch[1].trim();
  }

  let changesBody = '';
  const changesMatch = raw.match(/##\s*Changes\s*\n([\s\S]*)/i);
  if (changesMatch) {
    changesBody = changesMatch[1].trim();
  } else {
    // No ## Changes heading — treat non-summary body as changes
    changesBody = raw.replace(SUMMARY_BLOCK_RE, '').trim();
  }

  const bullets = dedupeBullets(extractBullets(changesBody));
  return { summary, changesBody, bullets, raw };
}

function extractBullets(text) {
  const bullets = [];
  let section = '';
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^\s*###\s+(.+)$/);
    if (heading) {
      section = heading[1].trim();
      continue;
    }
    const item = line.match(/^\s*[-*]\s+(.+)$/);
    if (!item) continue;
    const content = item[1].trim().replace(/\s+/g, ' ');
    if (!content) continue;
    const tag = content.match(/^\[([^\]]+)\]\s+(.+)$/);
    if (tag && !/^(?:x|\s)$/i.test(tag[1])) {
      bullets.push({ section: tag[1].trim(), text: tag[2] });
    } else {
      bullets.push({ section, text: content });
    }
  }
  return bullets;
}

function dedupeBullets(bullets) {
  const unique = new Map();
  for (const bullet of bullets) {
    const key = bullet.text.toLowerCase();
    const previous = unique.get(key);
    if (!previous || (!previous.section && bullet.section)) unique.set(key, bullet);
  }
  return [...unique.values()];
}

/** Preferred player-facing order. */
const CHANGE_CATEGORIES = ['Added', 'Fixed', 'Improved', 'Removed', 'Reworked', 'Updated'];

/**
 * Classify a bullet: "Fixed foo" / "fixed: foo" → { category, text, display }.
 * Unknown prefixes land in Other (kept, not dropped).
 */
function classifyBullet(raw) {
  const cleaned = String(raw || '').replace(/\s+/g, ' ').trim();
  const m = cleaned.match(/^(Added|Improved|Updated|Reworked|Fixed|Removed)\b[:\s-]*(.*)$/i);
  if (m) {
    const category = CHANGE_CATEGORIES.find((c) => c.toLowerCase() === m[1].toLowerCase());
    const rest = (m[2] || '').trim();
    // Normalize display: "Fixed foo" (canonical capitalisation)
    const display = rest ? `${category} ${rest}` : category;
    return { category, rest: rest.toLowerCase(), display };
  }
  return { category: 'Other', rest: cleaned.toLowerCase(), display: cleaned };
}

function groupChanges(bullets, organize) {
  const groups = new Map();
  if (bullets.some(b => b.section)) {
    const topics = Map.groupBy(bullets, ({ section }) => {
      const name = section.replace(/^\p{Extended_Pictographic}[^\p{L}\p{N}\s]*\s+/u, '');
      return (name || 'Other').replace(/\s+/g, ' ').toLowerCase();
    });
    for (const entries of topics.values()) {
      groups.set(entries[0].section || 'Other', entries.map(b => b.text));
    }
    return groups;
  }

  const flat = new Map([['', bullets.map(b => b.text)]]);
  if (!organize) return flat;
  const items = bullets.map(b => classifyBullet(b.text));
  if (items.every(item => item.category === 'Other')) return flat;
  for (const category of [...CHANGE_CATEGORIES, 'Other']) {
    const matching = items.filter(item => item.category === category);
    if (!matching.length) continue;
    matching.sort((a, b) => a.rest.localeCompare(b.rest));
    groups.set(category, matching.map(item => item.display));
  }
  return groups;
}

function formatNotes(summary, bullets, { organize }) {
  const parts = ['# Patch notes', ''];
  if (summary) parts.push('**Summary**', '', summary.trim(), '');
  parts.push('## Changes');
  for (const [title, items] of groupChanges(bullets, organize)) {
    if (title) parts.push('', `### ${title}`, '');
    for (const text of items) parts.push(`- ${text}`);
  }
  return parts.join('\n') + '\n';
}

/**
 * Collect -dev changelog entries newer than last prod (by X.Y.Z base).
 * Oldest-first for bullets; newest summary wins on promote.
 */
function collectDevBulletsSinceProd(changelog, latestProdVersion) {
  const prodXYZ = parseXYZ(latestProdVersion) || { major: 0, minor: 0, patch: 0 };
  const releases = (changelog?.releases || [])
    .filter((r) => isDevVersion(r.version))
    .filter((r) => compareXYZ(r.version, prodXYZ) > 0)
    .sort((a, b) => compareXYZ(a.version, b.version)); // oldest first

  const bullets = [];
  let latestSummary = '';
  let latestSummaryVersion = '';
  for (const r of releases) {
    const parsed = parsePatchNotesFile(r.notes || '');
    const fromEntry = parsed.bullets.length ? parsed.bullets : extractBullets(parsed.raw);
    bullets.push(...fromEntry);
    if (parsed.summary) {
      latestSummary = parsed.summary;
      latestSummaryVersion = String(r.version);
    }
  }
  // Two dev releases described the same bridge. Keep the specific wording
  // only when both entries are in this promotion.
  const unique = dedupeBullets(bullets);
  const oldBridge = unique.findIndex(b => b.text === "Updated the bridge at Robber's Gorge.");
  if (oldBridge !== -1 && unique.some(b => b.text === 'Rebuilt the bridge outside Robber’s Gorge.')) {
    unique.splice(oldBridge, 1);
  }
  return {
    releases,
    bullets: unique,
    latestSummary,
    latestSummaryVersion
  };
}

/** Normalize summary text for compare / output; keep paragraph breaks. */
function normalizeSummary(text) {
  return String(text || '')
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Summary from the newest commit *description* (body) in previousTag..HEAD.
 * Never uses the subject line — if no body exists, returns ''.
 * Keeps full body including paragraph line breaks (does not truncate at first blank line).
 * Skips merges; prefers non-chore commits.
 */
function extractSummaryFromCommits(previousTag) {
  const range =
    previousTag && previousTag !== 'v0.0.0' && previousTag !== '0.0.0'
      ? `${previousTag}..HEAD`
      : 'HEAD';
  let raw = '';
  try {
    raw = execFileSync(
      'git',
      ['log', range, '--format=%s%x00%b%x00', '--no-merges', '-n', '30'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }
    );
  } catch (_) {
    return '';
  }

  const chunks = raw.split('\0').map((s) => s.trim());
  // format yields: s, b, s, b, ... (trailing empty)
  const candidates = [];
  for (let i = 0; i + 1 < chunks.length; i += 2) {
    const subject = chunks[i] || '';
    const body = (chunks[i + 1] || '').trim();
    if (!subject || !body) continue;
    candidates.push({ subject, body });
  }

  function bodySummary(c) {
    // Full commit description — preserve paragraph breaks
    return normalizeSummary(c.body);
  }

  // Newest first: prefer non-chore with a body, then any commit with a body
  const nonChore = candidates.filter((c) => !/^chore(\([^)]*\))?!?:/i.test(c.subject));
  for (const c of nonChore) {
    const s = bodySummary(c);
    if (s) return s;
  }
  for (const c of candidates) {
    const s = bodySummary(c);
    if (s) return s;
  }
  return '';
}

/** Pull **Summary** text from a specific changelog.json release entry. */
function getSummaryFromChangelogVersion(changelog, version) {
  if (!changelog || !version) return { summary: '', version: '' };
  const want = String(version).replace(/^v/i, '');
  if (!want || want === '0.0.0') return { summary: '', version: '' };
  const entry = (changelog.releases || []).find(
    (r) => String(r.version).replace(/^v/i, '') === want
  );
  if (!entry?.notes) return { summary: '', version: want };
  const summary = parsePatchNotesFile(entry.notes).summary;
  return { summary, version: String(entry.version).replace(/^v/i, '') };
}

/**
 * Resolve Summary:
 *   1) patch-notes.md ## Summary / **Summary**
 *   2) on promote: last -dev Summary from changelog
 *   3) commit description (body only)
 * Does not reuse the previous update's Summary for ordinary releases.
 */
function resolveSummary(opts) {
  const {
    commitSummary = '',
    carriedSummary = '',
    carriedVersion = '',
    fileSummary = '',
    preferCarried = false
  } = opts;

  if (fileSummary) {
    return { summary: normalizeSummary(fileSummary), source: 'patch-notes.md' };
  }
  if (preferCarried && carriedSummary) {
    return {
      summary: normalizeSummary(carriedSummary),
      source: `carried from ${carriedVersion || 'previous release'}`
    };
  }
  if (commitSummary) {
    return { summary: normalizeSummary(commitSummary), source: 'commit description' };
  }
  return { summary: '', source: 'empty' };
}

/**
 * Drop Summary when it matches the previous update (avoid repeating the same blurb).
 * @returns {{ summary: string, source: string }}
 */
function dropDuplicateSummary(resolved, previousSummary) {
  const summary = normalizeSummary(resolved.summary);
  const prev = normalizeSummary(previousSummary);
  if (summary && prev && summary === prev) {
    return {
      summary: '',
      source: `omitted (same as previous update; was ${resolved.source})`
    };
  }
  return { summary, source: resolved.source };
}

const CHANNEL = (argValue('channel') || 'prod').toLowerCase();
const VERSION = argValue('version').replace(/^v/i, '');
const LATEST_PROD = argValue('latest-prod-version').replace(/^v/i, '');
const PREVIOUS_TAG = argValue('previous-tag') || process.env.PREVIOUS_TAG || '';
const PREVIOUS_VERSION = (
  argValue('previous-version') ||
  process.env.PREVIOUS_VERSION ||
  PREVIOUS_TAG ||
  ''
).replace(/^v/i, '');
const PROMOTED = isTruthy(argValue('promoted-from-dev') || process.env.PROMOTED_FROM_DEV);
const NOTES_FILE = path.resolve(process.cwd(), argValue('notes-file', 'patch-notes.md'));
const DEV_CHANGELOG = path.resolve(
  process.cwd(),
  argValue('dev-changelog', 'prev-changelog.json')
);
const OUT = path.resolve(process.cwd(), argValue('out', 'release-notes.md'));

if (!VERSION) {
  console.error('Error: --version is required');
  process.exit(1);
}

const fileText = fs.existsSync(NOTES_FILE) ? fs.readFileSync(NOTES_FILE, 'utf8') : '';
const parsedFile = parsePatchNotesFile(fileText);
const finalNotes = CHANNEL === 'prod' && fileText.trimStart().split('\n', 1)[0].trim() === `# Patch ${VERSION}`;

let changelog = null;
if (fs.existsSync(DEV_CHANGELOG)) {
  changelog = JSON.parse(fs.readFileSync(DEV_CHANGELOG, 'utf8'));
}

// Commit description range: on promote, scan since last *prod* (previous_tag is often the -dev tip).
const summarySinceTag =
  CHANNEL === 'prod' && PROMOTED && LATEST_PROD
    ? `v${String(LATEST_PROD).replace(/^v/i, '')}`
    : PREVIOUS_TAG;
const commitSummary = extractSummaryFromCommits(summarySinceTag);
const previousCarried = getSummaryFromChangelogVersion(changelog, PREVIOUS_VERSION);
// On promote, dedupe against last *prod* Summary (prod players may not have seen -dev).
const lastProdSummary =
  CHANNEL === 'prod' && PROMOTED && LATEST_PROD
    ? getSummaryFromChangelogVersion(changelog, LATEST_PROD).summary
    : '';
const previousSummaryForDedupe =
  CHANNEL === 'prod' && PROMOTED ? lastProdSummary : previousCarried.summary;

let outText;
let mode;

if (finalNotes && parsedFile.bullets.length) {
  mode = 'final';
  outText = formatNotes(parsedFile.summary, parsedFile.bullets, { organize: false });
} else if (CHANNEL === 'prod' && PROMOTED) {
  mode = 'promote-rollup';
  const sinceProd = LATEST_PROD || '0.0.0';
  const collected = changelog
    ? collectDevBulletsSinceProd(changelog, sinceProd)
    : { releases: [], bullets: [], latestSummary: '', latestSummaryVersion: '' };

  // On merge: last -dev Summary wins when it is new vs last prod.
  const { summary, source: summarySource } = dropDuplicateSummary(
    resolveSummary({
      commitSummary,
      carriedSummary: collected.latestSummary,
      carriedVersion: collected.latestSummaryVersion
        ? `${collected.latestSummaryVersion} (last -dev)`
        : '',
      fileSummary: parsedFile.summary,
      preferCarried: true
    }),
    previousSummaryForDedupe
  );

  const bullets = collected.bullets.length ? collected.bullets : parsedFile.bullets;

  outText = formatNotes(summary, bullets, { organize: true });
  console.log(
    `Promote rollup: ${collected.releases.length} -dev release(s) since prod ${sinceProd}; ` +
      `${bullets.length} change bullet(s) organized; summary from ${summarySource}`
  );
  if (!summary) {
    console.log('No summary — omitting **Summary** section from prod notes');
  }
  if (!collected.bullets.length) {
    console.warn(
      'Warning: no -dev changelog bullets to roll up; using ## Changes from patch-notes.md (if any).'
    );
  }
} else if (CHANNEL === 'prod') {
  mode = 'prod-organize';
  // Direct prod push (no -dev promote): organize Changes; Summary from patch-notes.md
  if (!parsedFile.bullets.length) {
    console.warn(
      'Warning: patch-notes.md has no ## Changes bullets for',
      VERSION + ';',
      'continuing with an empty changelog'
    );
  }
  const { summary, source: summarySource } = dropDuplicateSummary(
    resolveSummary({
      commitSummary,
      fileSummary: parsedFile.summary,
      preferCarried: false
    }),
    previousSummaryForDedupe
  );
  outText = formatNotes(summary, parsedFile.bullets, { organize: true });
  console.log(
    `Prod organize: ${parsedFile.bullets.length} change bullet(s); summary from ${summarySource}`
  );
  if (!summary) {
    console.log('No summary — omitting **Summary** section');
  }
} else {
  mode = 'dev';
  // Dev: keep authored order; Summary from patch-notes.md (never repeat previous)
  if (!parsedFile.bullets.length) {
    console.warn(
      'Warning: patch-notes.md has no ## Changes bullets for',
      VERSION + ';',
      'continuing with an empty changelog'
    );
  }
  const { summary, source: summarySource } = dropDuplicateSummary(
    resolveSummary({
      commitSummary,
      fileSummary: parsedFile.summary,
      preferCarried: false
    }),
    previousSummaryForDedupe
  );
  outText = formatNotes(summary, parsedFile.bullets, { organize: false });
  console.log(
    `Dev notes: ${parsedFile.bullets.length} change bullet(s); summary from ${summarySource}`
  );
  if (!summary) {
    console.log('No summary — omitting **Summary** section');
  }
}
fs.writeFileSync(OUT, outText.endsWith('\n') ? outText : outText + '\n', 'utf8');
console.log('Wrote', path.relative(process.cwd(), OUT), `(mode=${mode})`);
