// Downloads every reading's audio (`voices` in the newest data/scrape-*.json) into
// data/voices/<word id>-<n>.<ext>, n counting the word's `pn` from 1. A wav is stored as FLAC
// (lossless, about half the size; `ffmpeg -i x.flac x.wav` gives the samples back), any other
// file as published. A file already there is skipped, so a rerun fetches only new readings; a link
// the site no longer serves (404) is listed at the end. Needs ffmpeg.
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import type { Word } from "./types.ts";

const DIR = "data/voices";
const scrapes = readdirSync("data").filter((name) => /^scrape-.*\.json$/.test(name)).sort();
const words: Word[] = JSON.parse(readFileSync(`data/${scrapes[scrapes.length - 1]}`, "utf8"));
mkdirSync(DIR, { recursive: true });

const jobs = words.flatMap((word) =>
  (word.voices ?? []).flatMap((url, i) => (url ? [{ name: `${word.id}-${i + 1}`, url }] : [])),
);
const missing: string[] = [];

async function fetchOne({ name, url }: { name: string; url: string }) {
  const extension = new URL(url).pathname.split(".").pop()!.toLowerCase();
  const target = `${DIR}/${name}.${extension === "wav" ? "flac" : extension}`;
  if (existsSync(target)) return;
  const response = await fetch(url, { headers: { "User-Agent": "kemdict-data-pts-taigitv scraper" } });
  if (response.status === 404) {
    missing.push(`${name} ${url}`);
    return;
  }
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (extension !== "wav") {
    writeFileSync(`${target}.part`, bytes);
  } else {
    const wav = `${DIR}/${name}.wav.part`;
    writeFileSync(wav, bytes);
    const ffmpeg = new Deno.Command("ffmpeg", {
      args: ["-v", "error", "-y", "-f", "wav", "-i", wav, "-compression_level", "8", "-f", "flac", `${target}.part`],
    });
    if (!(await ffmpeg.output()).success) throw new Error(`ffmpeg failed on ${url}`);
    Deno.removeSync(wav);
  }
  renameSync(`${target}.part`, target);
}

let next = 0;
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (next < jobs.length) await fetchOne(jobs[next++]);
  }),
);
console.log(`${jobs.length} readings with audio; ${missing.length} link(s) the site does not serve:`);
for (const line of missing.sort()) console.log(`  ${line}`);
