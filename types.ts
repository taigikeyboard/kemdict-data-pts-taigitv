export interface Tag {
  id: number;
  title: string;
}

export interface Word {
  id: number;
  title: string;
  pn: string[];
  /** Audio URL of each reading in `pn`, same order; null when the site has none. */
  voices: (string | null)[];
  zh: string;
  tags: Tag[];
}
