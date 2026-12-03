# PTS Taigi TV "台語新詞辭庫" mirror

Source: <https://www.taigitv.org.tw/taigi-words>

> 本辭庫的文字內容以 CC-BY-4.0 授權開放予公眾利用
> (The text of this word bank is open to the public under CC BY 4.0.)

This mirror serves as a backup and makes the data easier to reuse.

Many thanks to PTS Taigi TV (公視台語台) for their work on Taiwanese and their generous open licence.

Forked from [kemdict/kemdict-data-pts-taigitv](https://github.com/kemdict/kemdict-data-pts-taigitv); this fork adds each reading's audio.

## Process

The data is scraped from the [word bank pages](https://www.taigitv.org.tw/taigi-words?page=1) (`make scrape`).

Each reading's audio URL is kept in `voices`, in the same order as `pn`; a reading the site has no audio for is `null`.

`make voices` (needs ffmpeg) downloads the audio into `data/voices/<word id>-<n>.<ext>`, where `n` is the reading's position in `pn`, counted from 1. The site's wav files are stored as FLAC (lossless, about half the size; `ffmpeg -i x.flac x.wav` gives the samples back); other formats are kept as published. A reading whose link the site no longer serves (404) has no file; the script lists them.

## Usage

The data files are `./data/scrape-<time>.json`, where the time is when the scrape finished.

Format, in TypeScript:

```typescript
// the whole file is Word[]

interface Word {
  id: number;
  title: string;
  pn: string[];
  voices: (string | null)[];
  zh: string;
  tags: Tag[];
}

interface Tag {
  id: number;
  title: string;
}
```

In Zod:

```typescript
const tag = z.object({
  id: z.number(),
  title: z.string(),
});
const word = z.object({
  id: z.number(),
  title: z.string(),
  pn: z.array(z.string()),
  voices: z.array(z.string().nullable()),
  zh: z.string(),
  tags: z.array(tag),
});
const file = z.array(word);
```

## Licence

The scraped data in `data/` is PTS Taigi TV's content, [licensed CC BY 4.0](https://www.taigitv.org.tw/taigi-words?page=1#:~:text=CC%2DBY%2D4.0-,%E6%8E%88%E6%AC%8A,-%E9%96%8B%E6%94%BE%E4%BA%88%E5%85%AC%E7%9C%BE); the JSON stays under that CC BY 4.0. The audio in `data/voices/` is likewise PTS Taigi TV's, under CC BY 4.0 (wav re-encoded losslessly as FLAC; the sound is unchanged).

The code is released under CC0; see [LICENSE](./LICENSE).
