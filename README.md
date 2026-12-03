# 公視「台語新詞辭庫」複本

來源：<https://www.taigitv.org.tw/taigi-words>

> 本辭庫的文字內容以 CC-BY-4.0 授權開放予公眾利用

這個複本的目的一方面是做備份，另一方面是讓重複利用變得更容易。

萬分感謝公視台語台對台語的貢獻，與慷慨的開放授權。

## 流程

資料是從[網頁](https://www.taigitv.org.tw/taigi-words?page=1) scrape 而來的。

每個讀音的聲音檔網址記在 `voices`，順序與 `pn` 相同；網站沒有聲音檔的讀音記為 `null`。

聲音檔用 `make voices`（需要 ffmpeg）下載到 `data/voices/<詞 id>-<n>.<副檔名>`，`n` 是該讀音在 `pn` 中的序號（從 1 開始）。網站上的 wav 存成 FLAC（無損壓縮，約一半大小；`ffmpeg -i x.flac x.wav` 可還原樣本），其他格式原樣保存。網站連結已失效（404）的讀音沒有檔案。

## 利用

資料檔在 `./data/scrape-<時間>.json`，其中時間是我執行 scrape 完成的時間。

資料格式是 (用 TypeScript 敘述的話):

```typescript
// 整個文件是 Word[]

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

用 Zod 敘述的話：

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
  tags: z.array(tags),
});
const 文件 = z.array(word);
```

## 授權條款

Scrape 下來的資料在 `data/`，為公視台語台[以 CC-BY 4.0 授權](https://www.taigitv.org.tw/taigi-words?page=1#:~:text=CC%2DBY%2D4.0-,%E6%8E%88%E6%AC%8A,-%E9%96%8B%E6%94%BE%E4%BA%88%E5%85%AC%E7%9C%BE)的內容。JSON 版仍然為原授權的 CC-BY 4.0。`data/voices/` 的聲音檔同樣以公視台語台的 CC-BY 4.0 釋出（wav 轉存為 FLAC，聲音內容未改動）。

我的程式碼以 CC0 授權釋出，見 [LICENSE](./LICENSE)。
