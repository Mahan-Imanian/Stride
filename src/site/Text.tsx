import { pageHref } from "./routes";

const TOKEN = /`([^`]+)`|\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)]+)\)/g;

/** Page slugs become site links. Anything starting with a scheme is left alone. */
export function hrefOf(target: string): string {
  return /^https?:/.test(target) ? target : pageHref(target);
}

export function Text({ children }: { children: string }) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const m of children.matchAll(TOKEN)) {
    out.push(children.slice(at, m.index));
    const key = m.index;
    if (m[1])
      out.push(
        <code key={key} className="rounded-sm bg-sunken px-1 font-mono text-[0.92em]">
          {m[1]}
        </code>,
      );
    else if (m[2])
      out.push(
        <strong key={key} className="font-bold text-ink">
          {m[2]}
        </strong>,
      );
    else
      out.push(
        <a
          key={key}
          href={hrefOf(m[4])}
          className="text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
        >
          {m[3]}
        </a>,
      );
    at = m.index + m[0].length;
  }
  out.push(children.slice(at));
  return <>{out}</>;
}
