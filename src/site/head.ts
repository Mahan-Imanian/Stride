import type { Crumb } from "./Shell";
import { REPO_URL, SITE_URL } from "./routes";

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  image: string;
  crumbs: Crumb[];
  kind: "Article" | "CollectionPage" | "NotFound";
  updated?: string;
  about?: string[];
}

const AUTHOR = {
  "@type": "Person",
  name: "Mahan Imanian",
  url: "https://github.com/Mahan-Imanian",
};
const SITE_ID = `${SITE_URL}#website`;

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const ld = (graph: object[]) =>
  `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": graph,
  }).replace(/</g, "\\u003c")}</script>`;

const absolute = (href: string) => new URL(href, SITE_URL).href;

export function homeLd(): string {
  return ld([
    {
      "@type": "WebSite",
      "@id": SITE_ID,
      name: "Stride",
      url: SITE_URL,
      description: "An interactive algorithm visualizer for students and lecturers.",
      inLanguage: "en",
      author: AUTHOR,
    },
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}#app`,
      name: "Stride",
      url: SITE_URL,
      description:
        "Step through 18 algorithms with the queue, heap or call stack beside each step, and compare two runs on the same input.",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
      isAccessibleForFree: true,
      license: `${REPO_URL}/blob/main/LICENSE`,
      sameAs: REPO_URL,
      screenshot: `${SITE_URL}og.png`,
      author: AUTHOR,
    },
  ]);
}

function pageLd(m: PageMeta): string {
  const url = SITE_URL + m.path;
  return ld([
    {
      "@type": m.kind === "Article" ? ["TechArticle", "LearningResource"] : "CollectionPage",
      "@id": `${url}#page`,
      [m.kind === "Article" ? "headline" : "name"]: m.title.replace(/ · Stride$/, ""),
      description: m.description,
      url,
      mainEntityOfPage: url,
      image: SITE_URL + m.image,
      inLanguage: "en",
      isAccessibleForFree: true,
      isPartOf: { "@type": "WebSite", "@id": SITE_ID, name: "Stride", url: SITE_URL },
      ...(m.kind === "Article" && {
        author: AUTHOR,
        dateModified: m.updated,
        learningResourceType: "Interactive visualization",
        about: m.about?.map((name) => ({ "@type": "Thing", name })),
      }),
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: m.crumbs.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: c.name,
        item: absolute(c.href),
      })),
    },
  ]);
}

export function headFor(m: PageMeta): string {
  const url = SITE_URL + m.path;
  const tags = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
  ];
  if (m.kind === "NotFound")
    return [...tags, `<meta name="robots" content="noindex" />`].join("\n    ");
  return [
    ...tags,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="${m.kind === "Article" ? "article" : "website"}" />`,
    `<meta property="og:site_name" content="Stride" />`,
    `<meta property="og:title" content="${esc(m.title.replace(/ · Stride$/, ""))}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${SITE_URL}${m.image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="${esc(`${m.crumbs.at(-1)!.name} in Stride`)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    pageLd(m),
  ].join("\n    ");
}
