import { expect, it, vi } from "vitest";
import { checkLiveSite } from "./check-live-site.mjs";

const sha = "1".repeat(40);
const headers = {
  "Content-Security-Policy": "frame-ancestors 'none'",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};
const home = '<meta http-equiv="content-security-policy" content="default-src \'self\'; script-src \'self\' \'sha256-YWJj\'">';

function site(overrides = {}) {
  return vi.fn(async (url) => {
    const path = new URL(url).pathname;
    if (overrides[path]) return overrides[path];
    if (path === "/version.txt") return new Response(sha + "\n");
    return new Response(path === "/" ? home : "<title>Editor</title>", { headers });
  });
}

it("checks the live commit and both pages without following redirects", async () => {
  const request = site();
  await checkLiveSite(sha, request);
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    "https://spicy-walrus.com/version.txt", "https://spicy-walrus.com/", "https://spicy-walrus.com/admin/",
  ]);
  for (const [, options] of request.mock.calls) expect(options.redirect).toBe("error");
});

it("rejects a missing or stale version and a home page without the script policy", async () => {
  await expect(checkLiveSite(sha, site({ "/version.txt": new Response(null, { status: 404 }) }))).rejects.toThrow("/version.txt HTTP 404");
  await expect(checkLiveSite(sha, site({ "/version.txt": new Response("2".repeat(40)) }))).rejects.toThrow("live commit differs");
  await expect(checkLiveSite(sha, site({ "/": new Response("<html></html>", { headers }) }))).rejects.toThrow("missing Astro script hashes");
});

it.each(Object.keys(headers))("requires %s on the editor too", async (name) => {
  const missing = new Headers(headers);
  missing.delete(name);
  const editor = new Response("Editor", { headers: missing });
  await expect(checkLiveSite(sha, site({ "/admin/": editor }))).rejects.toThrow("/admin/");
});

it("rejects a weaker policy even when the header is present", async () => {
  const weaker = { ...headers, "Permissions-Policy": headers["Permissions-Policy"].replace("usb=()", "usb=(self)") };
  await expect(checkLiveSite(sha, site({ "/": new Response(home, { headers: weaker }) }))).rejects.toThrow("/ expected usb=()");
});
