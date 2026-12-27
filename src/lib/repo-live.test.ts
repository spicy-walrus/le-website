import { describe, expect, it } from "vitest";
import { ago, ciBadge, commits, githubRepo, pulls, pushed, releaseBadge, replaces } from "./repo-live";

const now = new Date("2026-12-21T12:00:00Z");

describe("githubRepo", () => {
  it("reads owner/repo from a github.com URL", () => {
    expect(githubRepo("https://github.com/spicy-walrus/zesty-fault-proxy")).toBe("spicy-walrus/zesty-fault-proxy");
    expect(githubRepo("https://github.com/a/b.git")).toBe("a/b");
    expect(githubRepo("https://github.com/a/b/")).toBe("a/b");
  });
  it("is null for anything else", () => {
    for (const u of ["https://gitlab.com/a/b", "http://github.com/a/b", "https://github.com/a", "https://github.com/a/b/tree/main"]) expect(githubRepo(u)).toBeNull();
  });
});

describe("ago", () => {
  it("reads like a person would say it", () => {
    expect(ago("2026-12-21T11:59:30Z", now)).toBe("just now");
    expect(ago("2026-12-21T11:15:00Z", now)).toBe("45m ago");
    expect(ago("2026-12-21T09:00:00Z", now)).toBe("3h ago");
    expect(ago("2026-12-19T12:00:00Z", now)).toBe("2d ago");
    expect(ago("2026-12-22T12:00:00Z", now)).toBe("just now"); // a clock ahead is not "in the future"
    expect(ago("not a date", now)).toBe("");
  });
  it.each([[59, "just now"], [60, "1m ago"], [3599, "59m ago"], [3600, "1h ago"], [86399, "23h ago"], [86400, "1d ago"]])("%i seconds: %s", (s, says) =>
    expect(ago(new Date(now.getTime() - s * 1000).toISOString(), now)).toBe(says));
});

describe("ciBadge", () => {
  const runs = (run: object) => ({ workflow_runs: [run] });
  it("passing, failing, running", () => {
    expect(ciBadge(runs({ status: "completed", conclusion: "success" }))).toEqual({ label: "ci · passing", tone: "green" });
    expect(ciBadge(runs({ status: "completed", conclusion: "failure" }))).toEqual({ label: "ci · failure", tone: "orange" });
    expect(ciBadge(runs({ status: "in_progress", conclusion: null }))).toEqual({ label: "ci · running", tone: "blue" });
  });
  it("nothing to say when there are no runs or the reply is odd", () => {
    for (const v of [{ workflow_runs: [] }, {}, null, "rate limited"]) expect(ciBadge(v)).toBeNull();
  });
});

describe("releaseBadge", () => {
  it("shows the latest tag", () => expect(releaseBadge({ tag_name: "v0.2.0" })).toEqual({ label: "v0.2.0", tone: "blue" }));
  it("null without a release (GitHub answers 404 with a message)", () => expect(releaseBadge({ message: "Not Found" })).toBeNull());
});

describe("commits", () => {
  const c = (sha: string, message: string, date = "2026-12-21T09:00:00Z", url = `https://github.com/a/b/commit/${sha}`) => ({ sha, html_url: url, commit: { message, committer: { date } } });
  it("short sha, first line, link and age, newest first", () => {
    expect(commits([c("210a4a2bcdef", "Fix the audit findings\n\nlong body"), c("f6b5ef3aaaaa", "Release 0.2.0", "2026-12-20T12:00:00Z")], now)).toEqual([
      { sha: "210a4a2", message: "Fix the audit findings", url: "https://github.com/a/b/commit/210a4a2bcdef", when: "3h ago" },
      { sha: "f6b5ef3", message: "Release 0.2.0", url: "https://github.com/a/b/commit/f6b5ef3aaaaa", when: "1d ago" },
    ]);
  });
  it("at most `max`, and skips entries that aren't GitHub commits", () => {
    const list = [c("1111111", "one"), c("2222222", "two", undefined, "javascript:alert(1)"), c("3333333", "three"), c("4444444", "four")];
    expect(commits(list, now, 3)?.map((x) => x.sha)).toEqual(["1111111", "3333333"]);
  });
  it("null when there is nothing usable", () => {
    expect(commits({ message: "API rate limit exceeded" }, now)).toBeNull();
    expect(commits([], now)).toBeNull();
  });
});

describe("pulls", () => {
  it("open pull requests, with an empty list meaning none", () => {
    expect(pulls([{ number: 7, title: "Throttle and CA identity", html_url: "https://github.com/a/b/pull/7", draft: true }])).toEqual([
      { number: 7, title: "Throttle and CA identity", url: "https://github.com/a/b/pull/7", draft: true },
    ]);
    expect(pulls([])).toEqual([]);
    expect(pulls({ message: "Not Found" })).toBeNull();
  });
});

describe("what GitHub could send instead", () => {
  const odd = [null, "x", 7, {}, { sha: 1 }, { title: " ", html_url: "https://github.com/a/b", number: 1 }, { title: "t", html_url: "https://evil.example/a", number: 1 }, { title: "t", html_url: "https://github.com/a/b", number: "1" }];
  it("no fact comes of it", () => {
    expect(commits(odd, now)).toBeNull();
    expect(pulls(odd, 99)).toEqual([]);
    for (const v of odd) expect([ciBadge(v), releaseBadge(v), pushed(v, now)]).toEqual([null, null, null]);
    expect(ciBadge({ workflow_runs: "many" })).toBeNull();
  });
  it("a run without a word for its end has failed, a commit without a date has no age", () => {
    expect(ciBadge({ workflow_runs: [{ status: "completed", conclusion: null }] })).toEqual({ label: "ci · failed", tone: "orange" });
    expect(commits([{ sha: "1234567890", html_url: "https://github.com/a/b/commit/1", commit: { message: "m" } }], now)?.[0].when).toBe("");
  });
  it("three pull requests are shown at most", () =>
    expect(pulls([1, 2, 3, 4].map((number) => ({ number, title: `t${number}`, html_url: "https://github.com/a/b/pull/1" })))?.map((p) => [p.number, p.draft])).toEqual([[1, false], [2, false], [3, false]]));
});

describe("replaces", () => {
  it("knows the hand-written badges a live one stands for", () => {
    expect(["ci · passing", "CI", "v0.1.0", "0.2.0", "rust", "MIT / Apache-2.0", "circle"].map(replaces)).toEqual(["ci", "ci", "release", "release", null, null, null]);
  });
});

describe("pushed", () => {
  it("from the repo's pushed_at", () => expect(pushed({ pushed_at: "2026-12-21T09:00:00Z" }, now)).toBe("pushed 3h ago"));
});
