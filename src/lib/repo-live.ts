// Live repo facts for QA posts: what GitHub's public API says now, turned into what the page shows.
// Pure functions only; src/layouts/QaPost.astro fetches and paints. Anything missing or odd yields null,
// and the page keeps the values written in the post.

export type Tone = "green" | "orange" | "blue" | "grey";
export interface Badge { label: string; tone: Tone }
export interface LiveCommit { sha: string; message: string; url: string; when: string }
export interface LivePull { number: number; title: string; url: string; draft: boolean }

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);

/** "spicy-walrus/zesty-fault-proxy" from a github.com repo URL; null for anything else. */
export function githubRepo(url: string): string | null {
  const m = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?\/?$/.exec(url);
  return m ? `${m[1]}/${m[2]}` : null;
}

/** "3h ago" style, from an ISO time. */
export function ago(iso: string, now: Date): string {
  const s = Math.max(0, Math.round((now.getTime() - new Date(iso).getTime()) / 1000));
  if (Number.isNaN(s)) return "";
  if (s < 60) return "just now";
  const [n, unit] = s < 3600 ? [Math.floor(s / 60), "m"] : s < 86400 ? [Math.floor(s / 3600), "h"] : [Math.floor(s / 86400), "d"];
  return `${n}${unit} ago`;
}

/** The newest workflow run on the default branch, as a badge. */
export function ciBadge(runs: unknown): Badge | null {
  const run = isObj(runs) && Array.isArray(runs.workflow_runs) ? runs.workflow_runs[0] : undefined;
  if (!isObj(run)) return null;
  if (run.status !== "completed") return { label: "ci · running", tone: "blue" };
  if (run.conclusion === "success") return { label: "ci · passing", tone: "green" };
  return { label: `ci · ${str(run.conclusion) ?? "failed"}`, tone: "orange" };
}

/** The latest release's tag, as a badge. */
export function releaseBadge(release: unknown): Badge | null {
  const tag = isObj(release) ? str(release.tag_name) : null;
  return tag ? { label: tag, tone: "blue" } : null;
}

/** The newest commits: short sha, first line of the message, link, age. */
export function commits(list: unknown, now: Date, max = 4): LiveCommit[] | null {
  if (!Array.isArray(list)) return null;
  const out: LiveCommit[] = [];
  for (const c of list.slice(0, max)) {
    const sha = isObj(c) ? str(c.sha) : null;
    const commit = isObj(c) && isObj(c.commit) ? c.commit : null;
    const message = commit ? str(commit.message)?.split("\n")[0] : null;
    const date = commit && isObj(commit.committer) ? str(commit.committer.date) : null;
    const url = isObj(c) ? str(c.html_url) : null;
    if (!sha || !message || !url?.startsWith("https://github.com/")) continue;
    out.push({ sha: sha.slice(0, 7), message, url, when: date ? ago(date, now) : "" });
  }
  return out.length ? out : null;
}

/** Open pull requests: what is being worked on now. An empty list is a real answer (nothing open). */
export function pulls(list: unknown, max = 3): LivePull[] | null {
  if (!Array.isArray(list)) return null;
  return list.slice(0, max).flatMap((p) => {
    const title = isObj(p) ? str(p.title) : null;
    const url = isObj(p) ? str(p.html_url) : null;
    const number = isObj(p) && typeof p.number === "number" ? p.number : null;
    const draft = isObj(p) && p.draft === true;
    return title && url?.startsWith("https://github.com/") && number !== null ? [{ number, title, url, draft }] : [];
  });
}

/** Which live fact a hand-written badge stands in for, so the live one can replace it: "ci · …" or a version tag. */
export function replaces(label: string): "ci" | "release" | null {
  if (/^ci\b/i.test(label.trim())) return "ci";
  if (/^v?\d+\.\d+(\.\d+)?\b/.test(label.trim())) return "release";
  return null;
}

/** "pushed 3h ago" from the repo itself. */
export function pushed(repo: unknown, now: Date): string | null {
  const at = isObj(repo) ? str(repo.pushed_at) : null;
  return at ? `pushed ${ago(at, now)}` : null;
}
