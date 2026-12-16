import type { ReactNode } from "react";
import { metricsAt, variantLabel, type Experiment } from "@/core/experiment";
import { ALGOS, DEPTH, FAMILIES, familyName, getAlgo } from "@/core/info";
import { encode } from "@/core/share";
import { groupIndexAt } from "@/core/trace";
import { Button } from "@/ui/primitives";
import { explain } from "@/ui/lab/explain";
import { COMPARISONS } from "./content/compare";
import { ALGO_PAGES } from "./content";
import { snapshotOf, STRUCTURES, structureOf } from "./content/structures";
import type { AlgoContent, CompareContent, Faq } from "./content/types";
import { DEMOS, describeInput, workedExample } from "./experiments";
import { RunFigure } from "./Figure";
import { Caption, PlayerFrame } from "./PlayerFrame";
import { ALGO_SLUG, HOME_HREF, pageHref, STRUCTURES_HREF } from "./routes";
import { Text } from "./Text";
import { run, STATE_LABEL, stateAt, traceTable } from "./trace";

const PROSE = "max-w-[72ch] text-md leading-[26px] text-ink-2";
const LINK = "underline decoration-rule-strong underline-offset-4 hover:decoration-ink";

const labHref = (exp: Experiment) => `${HOME_HREF}#/lab?e=${encode(exp)}`;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="border-t border-rule py-8">
      <h2 id={id} className="mb-4 text-xl font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Paragraphs({ text }: { text: string[] }) {
  return (
    <div className={`${PROSE} space-y-4`}>
      {text.map((t) => (
        <p key={t}>
          <Text>{t}</Text>
        </p>
      ))}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className={`${PROSE} list-disc space-y-2 pl-5 marker:text-ink-3`}>
      {items.map((t) => (
        <li key={t}>
          <Text>{t}</Text>
        </li>
      ))}
    </ul>
  );
}

function Intro({ h1, lead }: { h1: string; lead: string }) {
  return (
    <div className="pb-7 pt-4">
      <h1 className="text-2xl font-bold sm:text-3xl">{h1}</h1>
      <p className="mt-4 max-w-[68ch] text-md leading-[26px] text-ink-2">
        <Text>{lead}</Text>
      </p>
    </div>
  );
}

function Questions({ faq }: { faq: Faq[] }) {
  return (
    <Section id="questions" title="Common questions">
      <div className={`${PROSE} space-y-6`}>
        {faq.map((f) => (
          <div key={f.q}>
            <h3 className="text-md font-bold text-ink">{f.q}</h3>
            <p className="mt-1">
              <Text>{f.a}</Text>
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}

function Related({ items }: { items: { slug: string; why: string }[] }) {
  return (
    <Section id="related" title="Where to go next">
      <ul className="max-w-[72ch]">
        {items.map((r) => (
          <li key={r.slug} className="border-t border-rule">
            <a href={pageHref(r.slug)} className="group block py-3">
              <span className="text-md font-bold group-hover:underline group-hover:underline-offset-4">
                {nameOfPage(r.slug)}
              </span>
              <span className="block text-sm text-ink-2">{r.why}</span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Sources({ items, updated }: { items: [string, string][]; updated: string }) {
  return (
    <Section id="sources" title="Sources">
      <ul className={`${PROSE} list-disc space-y-1 pl-5 text-sm marker:text-ink-3`}>
        {items.map(([label, url]) => (
          <li key={url}>
            <a href={url} className={LINK}>
              {label}
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-sm text-ink-3">
        Last updated <time dateTime={updated}>{updated}</time>. The numbers on this page are counted
        by Stride&apos;s own engine when the site is built.
      </p>
    </Section>
  );
}

export function nameOfPage(slug: string): string {
  const algo = ALGO_PAGES.find((p) => ALGO_SLUG[p.id] === slug);
  if (algo) return getAlgo(algo.id).name;
  const cmp = COMPARISONS.find((c) => c.slug === slug);
  if (!cmp) throw new Error(`No page for "${slug}"`);
  return compareName(cmp);
}

/** Sorts and searches need their full name in a sentence. "BFS" and "A*" do not. */
const shortName = (id: AlgoContent["id"]) => {
  const info = getAlgo(id);
  return info.family === "grid" || info.family === "graph" ? info.short : info.name;
};

const inSentence = (name: string) =>
  /^[A-Z][a-z-]+( |$)/.test(name) ? name[0].toLowerCase() + name.slice(1) : name;

export const compareName = (c: CompareContent) =>
  getAlgo(c.a).family === "graph"
    ? `${shortName(c.a)} vs ${shortName(c.b)}`
    : `${shortName(c.a)} vs ${inSentence(shortName(c.b))}`;

/** How far into the run the picture stands. Grid comparisons read best once both paths exist. */
function showAt(exp: Experiment): number {
  const r = run(exp);
  if (exp.b && exp.family === "grid") return r.trace.events.length;
  const ends = r.trace.groupEnds;
  const part = r.algo === "gradient" ? 0.12 : r.algo === "kmeans" ? 0.25 : 0.55;
  return ends[Math.floor((ends.length - 1) * part)];
}

export function Demo({ slug, text }: { slug: string; text: string }) {
  const exp = DEMOS[slug]();
  const a = run(exp);
  const b = exp.b ? run(exp, "b") : null;
  const cursor = showAt(exp);
  const panes = b && exp.family !== "grid" ? [a, b] : [a];
  const info = getAlgo(a.algo);
  const ends = a.trace.groupEnds;
  return (
    <figure>
      <div
        data-player={encode(exp, cursor)}
        className="overflow-hidden border border-rule lg:h-[620px]"
      >
        <PlayerFrame
          grid={exp.family === "grid"}
          stage={
            <div className="flex h-full max-sm:flex-col">
              {panes.map((r, i) => {
                const at = Math.min(cursor, r.trace.events.length);
                return (
                  <div
                    key={i}
                    className="flex min-h-0 min-w-0 flex-1 flex-col border-rule sm:[&+&]:border-l"
                  >
                    <div className="flex h-9 shrink-0 items-center gap-4 overflow-hidden whitespace-nowrap border-b border-rule bg-surface px-3">
                      <span className="truncate text-sm font-medium">
                        {panes.length === 1 && exp.b
                          ? `${variantLabel(exp.a)} and ${variantLabel(exp.b)}`
                          : variantLabel(i ? exp.b! : exp.a)}
                      </span>
                      {!b && (
                        <dl className="ml-auto flex h-9 flex-wrap items-center gap-x-4 overflow-hidden">
                          {metricsAt(r, at).map((m) => (
                            <div key={m.label} className="flex h-9 items-center gap-1.5">
                              <dt className="text-2xs text-ink-3">{m.label}</dt>
                              <dd className="readout text-sm">{m.value}</dd>
                            </div>
                          ))}
                        </dl>
                      )}
                    </div>
                    <div className="min-h-0 flex-1 p-2">
                      <RunFigure run={r} other={panes.length === 1 ? b : null} cursor={at} />
                    </div>
                  </div>
                );
              })}
            </div>
          }
          caption={<Caption {...explain(a, cursor)} />}
          transport={
            <div className="flex h-full items-center gap-4 border-t border-rule px-4 text-sm">
              <p className="font-bold">
                Step <span className="readout">{groupIndexAt(ends, cursor)}</span> of{" "}
                <span className="readout">{ends.length}</span>
              </p>
              <noscript>
                <p className="text-ink-2">Turn on JavaScript to play this run.</p>
              </noscript>
            </div>
          }
          side={
            <div>
              <div className="px-4 py-3">
                <p className="label">{STATE_LABEL[a.algo]}</p>
                <p className="readout mt-2 break-words text-sm text-ink-2">{stateAt(a, cursor)}</p>
              </div>
              <div className="border-t border-rule px-4 py-3">
                <p className="label">Pseudocode</p>
                <pre className="mt-2 whitespace-pre-wrap font-mono text-[13px] leading-5 text-ink-2">
                  {codeText(a.algo)}
                </pre>
              </div>
            </div>
          }
        />
      </div>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 py-3 text-sm text-ink-2">
        <span className="max-w-[80ch]">{text}</span>
        <a href={labHref(exp)} className={`font-bold text-ink ${LINK}`}>
          {b
            ? "Change this comparison in the lab"
            : `Change this ${inSentence(shortName(info.id))} run in the lab`}
        </a>
      </figcaption>
    </figure>
  );
}

const codeText = (id: AlgoContent["id"]) =>
  getAlgo(id)
    .code.map((l) => "  ".repeat(l.depth ?? 0) + l.text)
    .join("\n");

function Scroll({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      className="overflow-x-auto border-y border-rule"
      tabIndex={0}
      role="region"
      aria-label={label}
    >
      {children}
    </div>
  );
}

const TH = "py-2 pr-4 text-left text-xs font-bold text-ink-2";
const TD = "border-t border-rule py-2 pr-4 align-top";

function WorkedExample({ p }: { p: AlgoContent }) {
  const exp = workedExample(p.id);
  const table = traceTable(exp, p.id === "gradient" ? 10 : undefined);
  const input = describeInput(exp);
  return (
    <Section id="example" title="A worked example">
      <Paragraphs text={[p.worked]} />
      {input && (
        <pre className="my-5 w-fit max-w-full overflow-x-auto whitespace-pre-wrap border-l-2 border-rule-strong pl-4 font-mono text-sm">
          {input}
        </pre>
      )}
      <div className="mt-5">
        <Scroll label={`${getAlgo(p.id).name}, step by step`}>
          <table className="w-full text-sm sm:min-w-[620px]">
            <thead>
              <tr>
                <th className={TH}>Step</th>
                <th className={TH}>What happens</th>
                <th className={TH}>{table.stateLabel}</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((r) => (
                <tr key={r.step}>
                  <td className={`readout text-ink-3 ${TD}`}>{r.step}</td>
                  <td className={TD}>{r.action}</td>
                  <td className={`readout text-ink-2 ${TD}`}>{r.state}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Scroll>
      </div>
      {table.total > table.rows.length && (
        <p className="mt-2 text-sm text-ink-3">
          The first {table.rows.length} of {table.total} steps.
        </p>
      )}
    </Section>
  );
}

export function AlgoPage({ p }: { p: AlgoContent }) {
  const info = getAlgo(p.id);
  const c = info.complexity;
  const structure = structureOf(p.id);
  const comparisons = COMPARISONS.filter((x) => x.a === p.id || x.b === p.id);
  return (
    <article>
      <Intro h1={p.h1} lead={p.lead} />
      <Demo slug={ALGO_SLUG[p.id]} text={p.demo} />
      <div className="mt-6 grid gap-x-12 lg:grid-cols-[minmax(0,1fr)_260px]">
        <aside
          aria-label="At a glance"
          className="border-t border-rule py-6 lg:order-2 lg:self-start lg:border-t-0 lg:pt-8"
        >
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="label">Family</dt>
              <dd className="text-ink-2">{familyName(info.family)}</dd>
            </div>
            <div>
              <dt className="label">Time, average and worst</dt>
              <dd className="readout text-ink-2">
                {c.average}, {c.worst}
              </dd>
            </div>
            {structure && (
              <div>
                <dt className="label">Data structure</dt>
                <dd>
                  <a href={`${STRUCTURES_HREF}#${structure.id}`} className={LINK}>
                    {structure.name}
                  </a>
                </dd>
              </div>
            )}
            {info.props.map((x) => (
              <div key={x.label}>
                <dt className="label">{x.label}</dt>
                <dd className="text-ink-2">{x.value ? "Yes" : "No"}</dd>
              </div>
            ))}
            {comparisons.length > 0 && (
              <div>
                <dt className="label">Compare</dt>
                {comparisons.map((x) => (
                  <dd key={x.slug}>
                    <a href={pageHref(x.slug)} className={LINK}>
                      {compareName(x)}
                    </a>
                  </dd>
                ))}
              </div>
            )}
          </dl>
        </aside>
        <div className="min-w-0">
          <Section id="problem" title={p.problem.heading}>
            <Paragraphs text={p.problem.text} />
          </Section>
          <Section id="how" title={p.how.heading}>
            <ol className={`${PROSE} list-decimal space-y-3 pl-6 marker:text-ink-3`}>
              {p.how.steps.map((s) => (
                <li key={s.title}>
                  <strong className="font-bold text-ink">{s.title}.</strong> <Text>{s.text}</Text>
                </li>
              ))}
            </ol>
          </Section>
          <Section id="structure" title={p.structure.heading}>
            <Paragraphs text={p.structure.text} />
          </Section>
          <WorkedExample p={p} />
          <Section id="pseudocode" title={`${info.name} pseudocode`}>
            <pre className="overflow-x-auto border-y border-rule bg-surface py-4 font-mono text-sm leading-6">
              <code>{codeText(p.id)}</code>
            </pre>
            <p className="mt-3 max-w-[72ch] text-sm text-ink-3">
              These are the lines the player highlights as the run moves.
            </p>
          </Section>
          <Section id="complexity" title="Time and space complexity">
            <Scroll label={`${info.name} complexity`}>
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className={TH}>Best time</th>
                    <th className={TH}>Average time</th>
                    <th className={TH}>Worst time</th>
                    <th className={TH}>Extra space</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    {[c.best, c.average, c.worst, c.space].map((x, i) => (
                      <td key={i} className={`readout ${TD}`}>
                        {x}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </Scroll>
            <div className="mt-5">
              <Paragraphs text={p.complexity} />
            </div>
          </Section>
          <Section id="edge-cases" title="Edge cases and common mistakes">
            <Bullets items={p.edges} />
          </Section>
          <Section id="uses" title={`Where ${inSentence(shortName(p.id))} is used`}>
            <Bullets items={p.uses} />
          </Section>
          <Section id="limits" title="Limits">
            <Bullets items={p.limits} />
          </Section>
          <Questions faq={p.faq} />
          <Related items={p.related} />
          <Sources items={p.sources} updated={p.updated} />
        </div>
      </div>
    </article>
  );
}

export function ComparePage({ c }: { c: CompareContent }) {
  const a = getAlgo(c.a);
  const b = getAlgo(c.b);
  return (
    <article>
      <Intro h1={c.h1} lead={c.lead} />
      <Demo
        slug={c.slug}
        text={`Run A is ${a.name}. Run B is ${b.name}. Both get exactly the same input.`}
      />
      <div className="mt-6">
        <Section id="table" title={`${compareName(c)} at a glance`}>
          <div className="max-w-[860px]">
            <Scroll label={compareName(c)}>
              <table className="w-full text-sm sm:min-w-[520px]">
                <thead>
                  <tr>
                    <td className={TH} />
                    <th scope="col" className={TH}>
                      <a href={pageHref(ALGO_SLUG[c.a])} className={LINK}>
                        {a.name}
                      </a>
                    </th>
                    <th scope="col" className={TH}>
                      <a href={pageHref(ALGO_SLUG[c.b])} className={LINK}>
                        {b.name}
                      </a>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {c.rows.map(([label, x, y]) => (
                    <tr key={label}>
                      <th scope="row" className={`font-normal text-ink-2 ${TD} text-left`}>
                        {label}
                      </th>
                      <td className={TD}>{x}</td>
                      <td className={TD}>{y}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Scroll>
          </div>
        </Section>
        {c.sections.map((s, i) => (
          <Section key={s.heading} id={`part-${i + 1}`} title={s.heading}>
            <Paragraphs text={s.text} />
          </Section>
        ))}
        <Section id="choose" title="Which one should you use?">
          <Paragraphs text={[c.chooseA, c.chooseB]} />
        </Section>
        <Questions faq={c.faq} />
        <Related items={c.related} />
        <Sources items={c.sources} updated={c.updated} />
      </div>
    </article>
  );
}

export function HubPage() {
  return (
    <>
      <Intro
        h1="Algorithm visualizations you can step through"
        lead={`Each page here explains one algorithm and runs it in front of you. Step forward or back and watch the queue, heap or call stack change with every decision. There are ${ALGOS.length} algorithms in five groups, and ${COMPARISONS.length} side by side comparisons.`}
      />
      {FAMILIES.map((f) => (
        <Section key={f.id} id={f.id} title={f.name}>
          <p className="-mt-2 mb-4 text-sm text-ink-3">{f.blurb}</p>
          <ul>
            {ALGOS.filter((a) => a.family === f.id).map((a) => (
              <li
                key={a.id}
                className="grid gap-x-8 gap-y-1 border-t border-rule py-4 md:grid-cols-[240px_minmax(0,1fr)_130px]"
              >
                <h3 className="text-md font-bold">
                  <a href={pageHref(ALGO_SLUG[a.id])} className={LINK}>
                    {a.name}
                  </a>
                </h3>
                <div className="max-w-[72ch] text-sm text-ink-2">
                  <p>{a.summary}</p>
                  <p className="mt-1 text-ink-3">Use it for: {lower(DEPTH[a.id].useWhen)}</p>
                </div>
                <p className="readout text-sm text-ink-2">
                  <span className="sr-only">Average time </span>
                  {a.complexity.average}
                </p>
              </li>
            ))}
          </ul>
        </Section>
      ))}
      <Section id="comparisons" title="Comparisons">
        <ul>
          {COMPARISONS.map((c) => (
            <li
              key={c.slug}
              className="grid gap-x-8 gap-y-1 border-t border-rule py-4 md:grid-cols-[240px_minmax(0,1fr)]"
            >
              <h3 className="text-md font-bold">
                <a href={pageHref(c.slug)} className={LINK}>
                  {compareName(c)}
                </a>
              </h3>
              <p className="max-w-[72ch] text-sm text-ink-2">{c.chooseA + " " + c.chooseB}</p>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="structures" title="The data structures behind them">
        <p className={PROSE}>
          Most of these algorithms are a short loop around one data structure.{" "}
          <a href={STRUCTURES_HREF} className={`text-ink ${LINK}`}>
            See the queue, stack, heap and union-find on one page
          </a>
          , with the cost of each operation.
        </p>
      </Section>
    </>
  );
}

const lower = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

export function StructuresPage() {
  return (
    <article>
      <Intro
        h1="The data structures behind the algorithms"
        lead="An algorithm's next move usually comes out of a data structure. Swap a queue for a stack and a shortest path search turns into a deep dive. This page covers the seven structures that Stride shows while its algorithms run, each with a snapshot from a real run."
      />
      {STRUCTURES.map((s) => {
        const snap = snapshotOf(s);
        return (
          <Section key={s.id} id={s.id} title={s.name}>
            <div className="grid gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_380px]">
              <div>
                <Paragraphs text={s.text} />
                <p className="mt-4 text-sm text-ink-2">
                  See it in{" "}
                  {s.usedBy.map((id, i) => (
                    <span key={id}>
                      {i > 0 && (i === s.usedBy.length - 1 ? " and " : ", ")}
                      <a href={pageHref(ALGO_SLUG[id])} className={`text-ink ${LINK}`}>
                        {getAlgo(id).name}
                      </a>
                    </span>
                  ))}
                  .
                </p>
              </div>
              <div className="min-w-0">
                <table className="w-full border-b border-rule text-sm">
                  <thead>
                    <tr>
                      <th className={TH}>Operation</th>
                      <th className={TH}>Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {s.operations.map(([name, cost]) => (
                      <tr key={name}>
                        <td className={TD}>{name}</td>
                        <td className={`readout ${TD}`}>{cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="mt-4 bg-sunken px-4 py-3 text-sm">
                  <p className="label">
                    {getAlgo(s.snapshot.from).name}, step {snap.step}
                  </p>
                  <p className="mt-1 text-ink-2">{snap.action}</p>
                  <p className="mt-2 text-xs text-ink-3">{snap.label}</p>
                  <p className="readout break-words">{snap.state}</p>
                </div>
              </div>
            </div>
          </Section>
        );
      })}
      <Sources
        updated="2026-12-16"
        items={[
          [
            "Sedgewick and Wayne, Bags, queues and stacks",
            "https://algs4.cs.princeton.edu/13stacks/",
          ],
          ["Sedgewick and Wayne, Priority queues", "https://algs4.cs.princeton.edu/24pq/"],
          ["Sedgewick and Wayne, Union-find", "https://algs4.cs.princeton.edu/15uf/"],
        ]}
      />
    </article>
  );
}

export function NotFoundPage() {
  return (
    <div className="py-16">
      <h1 className="text-2xl font-bold sm:text-3xl">There is no page here</h1>
      <p className="mt-4 max-w-[60ch] text-md text-ink-2">
        The address may be mistyped, or the page may have moved. Every algorithm is listed on one
        page.
      </p>
      <div className="mt-6 flex flex-wrap gap-2">
        <Button asChild variant="primary" size="lg">
          <a href={pageHref("").replace(/\/+$/, "/")}>All algorithms</a>
        </Button>
        <Button asChild variant="outline" size="lg">
          <a href={HOME_HREF}>Stride home</a>
        </Button>
      </div>
    </div>
  );
}
