// -*- lsp-disabled-clients: (ts-ls); -*-
import { writeFileSync } from "node:fs";
import { DOMParser } from "jsr:@b-fuze/deno-dom";
import { cached } from "npm:@kisaragi-hiu/cached-fetch";
import type { Tag, Word } from "./types.ts";

function notnull<T>(value: T): NonNullable<T> {
  if (!value) throw new Error("not null");
  return value;
}

function urlToWordId(url: string) {
  return parseInt(url.trim().slice(39));
}

function urlToTagId(url: string) {
  return parseInt(url.trim().slice(43));
}

const words: Word[] = [];

async function fetchPage(page: number) {
  return await cached(`taigi-words-${page}`, () =>
    fetch(`https://www.taigitv.org.tw/taigi-words?page=${page}`, {
      headers: {
        "User-Agent": "kemdict-data-pts-taigitv scraper",
      },
    }),
  );
}

async function getPageCount() {
  // get the page count from the pagination widget from the first page
  const text = await fetchPage(1);
  const doc = new DOMParser().parseFromString(text, "text/html");
  const pages = notnull(doc.querySelectorAll(".pagination a.page-link"));
  let page = 1;
  for (const pageElem of pages) {
    const href = pageElem.attributes.getNamedItem("href");
    if (!href) continue;
    const url = href.value;
    const newpage = parseInt(
      notnull(new URLSearchParams(new URL(url).search).get("page")),
    );
    if (newpage > page) page = newpage;
  }
  return page;
}

async function scrapePage(page: number) {
  const text = await fetchPage(page);
  const doc = new DOMParser().parseFromString(text, "text/html");
  const wordsContainer = notnull(doc.querySelector(".doc-con .s4-btng"));
  for (const word of wordsContainer.children) {
    const inner = notnull(word.querySelector(".btngaa"));
    const titleElem = notnull(inner.querySelector("div.h3 a"));
    const id = urlToWordId(
      notnull(titleElem.attributes.getNamedItem("href")).value,
    );
    const title = titleElem.textContent;

    const pns: string[] = [];
    const voices: (string | null)[] = [];
    // one p.eng per reading: its Tâi-lô span and, when it has one, its audio player
    for (const pnElem of notnull(inner.querySelectorAll("div p.eng"))) {
      pns.push(notnull(pnElem.querySelector("span")).textContent.trim());
      const player = pnElem.querySelector("a.taigi-words-voice-player");
      voices.push(player?.getAttribute("data-content")?.trim() || null);
    }

    const zh = notnull(
      inner.querySelector("div.row > div > span"),
    ).textContent.trim();

    const tags: Tag[] = [];
    const tagElems = notnull(inner.querySelectorAll("div.pop-tag a"));
    for (const tagElem of tagElems) {
      tags.push({
        id: urlToTagId(notnull(tagElem.attributes.getNamedItem("href")).value),
        title: tagElem.textContent.replace("#", ""),
      });
    }

    words.push({
      id: id,
      title: title,
      pn: pns,
      voices: voices,
      zh: zh,
      tags: tags,
    });
  }
}

const total = await getPageCount();
for (let page = 1; page <= total; page++) {
  console.log(`Scraping page ${page}/${total}...`);
  await scrapePage(page);
}
console.log(`Done, there are ${words.length} words`);

// Sort the words and tags
words.map((w) => w.tags.sort((a, b) => a.id - b.id));
words.sort((a, b) => a.id - b.id);

// Date in the form of 20201201T235959Z.
const now = new Date().toISOString().replace(/:|-|\.[0-9]*/g, "");
writeFileSync(`data/scrape-${now}.json`, JSON.stringify(words, null, 1));
