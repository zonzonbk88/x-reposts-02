// Entry program for the make.fun bounty "makefun-x-reposts-02"
// (Get the most reposts and likes on make.fun's newest X posts).
//
// The real entry is the list of X posts in POSTS.json: five quote posts by
// @riverinelunnaaz, each answering a different post from @makefunai's pool.
// All this program has to do is hand that list to the grader by copying
// POSTS.json from the repository root into the output directory.
//
// Runs on Node 22 with the standard library only. Locally, the grader's
// /bot and /output directories are stood in for by MAKEFUN_BOT_DIR and
// MAKEFUN_OUTPUT_DIR:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const sourcePath = join(botDir, 'POSTS.json');
const raw = readFileSync(sourcePath, 'utf8');

// Fail loudly on a malformed list instead of handing the gate a bad file:
// the rules want an object with a "posts" array of 1 to 15 X post addresses.
const parsed = JSON.parse(raw) as { posts?: unknown };
if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error('POSTS.json must be a JSON object with a "posts" array');
}
if (parsed.posts.length < 1 || parsed.posts.length > 15) {
  throw new Error(`POSTS.json must name 1 to 15 posts, found ${parsed.posts.length}`);
}

// Every item must be one post's address as X shows it, and no post may be
// named twice: the gate refuses the whole entry on the first bad address,
// so catching a typo here is far cheaper than a refused submission.
const addressShape = /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/;
const seen = new Set<string>();
for (const item of parsed.posts) {
  if (typeof item !== 'string' || !addressShape.test(item)) {
    throw new Error(`Not an X post address: ${JSON.stringify(item)}`);
  }
  if (seen.has(item)) {
    throw new Error(`Post named twice in POSTS.json: ${item}`);
  }
  seen.add(item);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, 'POSTS.json'), raw);
console.log(`Handed in ${parsed.posts.length} post(s) from ${sourcePath}`);
