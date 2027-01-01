// Check the public responses after Publish has seen the expected commit. No tokens or cookies.
export async function checkLiveSite(sha, request = fetch) {
  if (!/^[0-9a-f]{40}$/.test(sha ?? "")) throw new Error("Pass the full 40-character commit SHA");

  const failures = [];
  for (const path of ["/version.txt", "/", "/admin/"]) {
    const fail = (why) => failures.push(path + " " + why);
    try {
      const response = await request("https://spicy-walrus.com" + path, {
        redirect: "error", cache: "no-store", signal: AbortSignal.timeout(10_000),
      });
      if (response.status !== 200) {
        fail("HTTP " + response.status);
        continue;
      }
      const body = await response.text();
      if (path === "/version.txt") {
        if (body.trim() !== sha) fail("live commit differs from the approved commit");
        continue;
      }

      const header = (name) => (response.headers.get(name) ?? "").trim().toLowerCase();
      const directives = header("content-security-policy").split(";").map((x) => x.trim());
      if (!directives.includes("frame-ancestors 'none'")) fail("expected CSP frame-ancestors 'none'");
      if (header("x-content-type-options") !== "nosniff") fail("expected nosniff");
      if (header("referrer-policy") !== "strict-origin-when-cross-origin") fail("check Referrer-Policy");
      const policy = header("permissions-policy").split(",").map((x) => x.trim());
      for (const feature of ["camera", "microphone", "geolocation", "payment", "usb"]) {
        if (!policy.includes(feature + "=()")) fail("expected " + feature + "=() in Permissions-Policy");
      }
      const maxAge = header("strict-transport-security").match(/(?:^|;)\s*max-age=(\d+)\s*(?:;|$)/);
      if (!maxAge || Number(maxAge[1]) < 31536000) fail("expected at least one year of HSTS");

      // Astro emits this tag on the blog. The static editor has its own HTML.
      if (path === "/" && !/<meta\s+http-equiv="content-security-policy"\s+content="[^"]*\bscript-src\s+[^";]*'sha(?:256|384|512)-[a-z0-9+/]+=*'/i.test(body)) {
        fail("missing Astro script hashes");
      }
    } catch (error) {
      fail(error.message);
    }
  }
  if (failures.length) throw new Error(failures.join("\n"));
}

if (import.meta.main) {
  await checkLiveSite(process.argv[2]);
  console.log("Verified the live commit, home page and editor");
}
