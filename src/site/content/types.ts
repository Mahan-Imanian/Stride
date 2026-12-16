import type { AlgoId } from "@/core/info";

export interface Faq {
  q: string;
  a: string;
}

/** Text fields accept `code` in backticks and [links](slug-or-url). */
export interface AlgoContent {
  id: AlgoId;
  title: string;
  description: string;
  h1: string;
  lead: string;
  updated: string;
  demo: string;
  problem: { heading: string; text: string[] };
  how: { heading: string; steps: { title: string; text: string }[] };
  structure: { heading: string; text: string[] };
  worked: string;
  complexity: string[];
  edges: string[];
  uses: string[];
  limits: string[];
  faq: Faq[];
  related: { slug: string; why: string }[];
  sources: [label: string, url: string][];
}

export interface CompareContent {
  slug: string;
  a: AlgoId;
  b: AlgoId;
  title: string;
  description: string;
  h1: string;
  lead: string;
  updated: string;
  rows: [aspect: string, a: string, b: string][];
  sections: { heading: string; text: string[] }[];
  chooseA: string;
  chooseB: string;
  faq: Faq[];
  related: { slug: string; why: string }[];
  sources: [label: string, url: string][];
}
