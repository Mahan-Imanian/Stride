import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createServer, type Plugin, type ResolvedConfig } from "vite";

type Site = typeof import("../src/site/render");
const ENTRY = "/src/site/render.tsx";

const fill = (template: string, page: { head: string; body: string }) =>
  template.replace("<!--head-->", () => page.head).replace("<!--body-->", () => page.body);

/**
 * Writes the algorithm pages, the sitemap, robots.txt and the 404 page after a web build, and puts
 * the rendered home page into index.html. In development it renders the same pages on request.
 */
export function sitePages(): Plugin {
  let config: ResolvedConfig;
  let failed = false;
  return {
    name: "stride-site-pages",
    configResolved(c) {
      config = c;
    },
    configureServer(server) {
      return () => {
        server.middlewares.use(async (req, res, next) => {
          try {
            const url = (req.originalUrl ?? "/").split("?")[0];
            if (
              !url.startsWith(`${config.base}algorithms/`) &&
              !url.startsWith(`${config.base}data-structures/`)
            )
              return next();
            const site = (await server.ssrLoadModule(ENTRY)) as Site;
            const page = site.renderPath(url.slice(config.base.length));
            const template = readFileSync(path.join(config.root, "page.html"), "utf8");
            res.statusCode = page ? 200 : 404;
            res.setHeader("content-type", "text/html");
            res.end(
              await server.transformIndexHtml(url, fill(template, page ?? site.renderNotFound())),
            );
          } catch (error) {
            next(error);
          }
        });
      };
    },
    buildEnd(error) {
      failed = !!error;
    },
    async closeBundle() {
      if (failed || config.command !== "build" || config.mode === "extension") return;
      const out = path.resolve(config.root, config.build.outDir);
      const templateFile = path.join(out, "page.html");
      if (!existsSync(templateFile)) return;
      const server = await createServer({
        configFile: config.configFile,
        mode: config.mode,
        server: { middlewareMode: true, hmr: false, watch: null },
        appType: "custom",
        logLevel: "warn",
        optimizeDeps: { noDiscovery: true, include: [] },
      });
      try {
        const site = (await server.ssrLoadModule(ENTRY)) as Site;
        const fonts = readdirSync(path.join(out, "assets"))
          .filter((f) => /hyperlegible-next-latin-(400|700)-normal/.test(f))
          .map(
            (f) =>
              `<link rel="preload" as="font" type="font/woff2" href="${config.base}assets/${f}" crossorigin />`,
          )
          .join("\n    ");
        const withFonts = (html: string) =>
          html.replace('<link rel="icon"', () => `${fonts}\n    <link rel="icon"`);
        const template = withFonts(readFileSync(templateFile, "utf8"));
        const write = (file: string, text: string) => {
          const target = path.join(out, file);
          mkdirSync(path.dirname(target), { recursive: true });
          writeFileSync(target, text);
        };
        const pages = site.renderPages();
        for (const page of pages) write(`${page.path}index.html`, fill(template, page));
        write("404.html", fill(template, site.renderNotFound()));
        write("sitemap.xml", site.sitemap());
        write("robots.txt", site.robots());
        const home = site.renderHome();
        write(
          "index.html",
          withFonts(readFileSync(path.join(out, "index.html"), "utf8"))
            .replace("</head>", () => `  ${home.ld}\n  </head>`)
            .replace('<div id="root"></div>', () => `<div id="root">${home.body}</div>`),
        );
        rmSync(templateFile);
        config.logger.info(`prerendered the home page and ${pages.length} more`);
      } finally {
        await server.close();
      }
    },
  };
}
