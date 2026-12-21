---
title: "zesty-fault-proxy: breaking mobile networks on purpose"
description: "A small Rust proxy that makes chosen API calls fail, hang or come back wrong, one device at a time, so an app's error screens finally get tested. What it is, how devices reach it, and what it showed on real phones."
date: 2026-12-20
kind: qa
repo:
  name: "spicy-walrus/zesty-fault-proxy"
  url: "https://github.com/spicy-walrus/zesty-fault-proxy"
  summary: "Programmable HTTPS fault proxy for mobile and web tests. Rules in YAML, a control API, a CLI, an MCP server for AI agents."
  badges:
    - { label: "ci · passing", tone: green }
    - { label: "v0.2.0", tone: blue }
    - { label: "rust", tone: orange }
    - { label: "MIT / Apache-2.0", tone: grey }
  stats: "early · 176 tests · public"
  live: true
commits:
  - { sha: "5d58034", message: "Throttle pacing, CA identity, retry proofs and control-API hardening (#2)" }
  - { sha: "210a4a2", message: "Fix the audit findings: wait, memory, upstream errors, redact, locking, roaming" }
  - { sha: "f6b5ef3", message: "Release 0.2.0: body capture, respond delay_ms, path-free upstream error log" }
blocks:
  - type: text
    heading: "why break things on purpose"
    md: "Happy paths get tested every day. The screen that appears when a payment call times out gets tested by customers. I wanted a way to make the network misbehave on cue, per endpoint and per device, from a file I could commit next to the tests, without changing the app build."
  - type: text
    heading: "where it sits"
    md: ""
  - type: flow
    steps: ["phone, emulator or cloud device", "WireGuard or proxy", "fault-proxy", "real API"]
    highlight: "fault-proxy"
  - type: text
    md: "Real phones join over WireGuard, so even apps that ignore the Wi-Fi proxy go through it. Emulators, browsers and cloud devices use it as a plain proxy. Only the hosts I name as targets are decrypted, with its own CA trusted on the device; everything else is tunnelled unread. Writes to those hosts are blocked by default (`allow_writes` opens the ones a test needs), so a fault test can't quietly change real data on a shared test account."
  - type: text
    heading: "rules and a run"
    md: ""
  - type: codetabs
    tabs:
      - label: "bills.yaml"
        lang: "yaml"
        code: |
          version: 1
          targets: [api.example.com]
          rules:
            - id: bills-503-once
              match: { method: GET, path: "/v1/accounts/{id}/bills" }
              respond: { status: 503, body: { error: temporarily_unavailable } }
              limits: { times: 1 }    # fail once; the retry gets the real answer
          expect:
            - name: the app retried the bills call
              match: { method: GET, path: "/v1/accounts/{id}/bills" }
              count: { min: 2 }
      - label: "terminal"
        lang: "text"
        code: |
          $ fault-proxy lint bills.yaml
          bills.yaml: valid, 1 rules, 1 expectations
          $ fault-proxy rules explain bills.yaml GET https://api.example.com/v1/accounts/42/bills
          # which rule would handle it, and why the others wouldn't
          $ fault-proxy session new iphone --peer iphone --rules bills.yaml
          $ fault-proxy --session iphone wait-flow --rule bills-503-once    # the 503 was served
          $ fault-proxy --session iphone mark                               # right before tapping Try again
          { "mark": 41893000000 }
          $ fault-proxy --session iphone wait-flow --after 41893000000 \
              --path "/v1/accounts/{id}/bills" --outcome forwarded --status 200
          $ fault-proxy session end iphone    # exits 1 if an expectation failed
      - label: "real data"
        lang: "text"
        code: |
          # keep redacted copies of what the real API answered (tokens, emails, phones masked)
          $ fault-proxy session new bills --port 0 --capture-bodies
          $ fault-proxy --session bills flows
          # turn one of them into a fixture, and get the rule that serves it
          $ fault-proxy --session bills fixture from-flow 3 --out bills.json
      - label: "test.ts"
        lang: "ts"
        code: |
          const fp = await FaultProxy.connect();
          const s = await fp.createSession("bills-error", { port: 0 });
          await s.arm({ id: "bills-503", match: { path: "/v2/bills" }, respond: { status: 503 }, limits: { times: 1 } });
          await s.waitForFlow({ rule: "bills-503", status: 503 });   // the fault was really served
          const mark = await s.mark();                               // then tap Try again
          await s.waitForFlow({ after: mark, path: "/v2/bills", outcome: "forwarded", status: 200 });
          expect((await s.verify()).passed).toBe(true);
  - type: text
    heading: "proving the retry, not just the error"
    md: "Seeing the error screen is half a test. The other half is that Try again really went back to the network and got through. A request arriving isn't proof: apps refresh in the background, and one already on its way can land just after the tap. So a test takes a mark (the proxy's own clock) right before the tap, then waits for a flow that *started* after it, forwarded with a 200. A request already in flight doesn't count, however late it finishes. It still shows ordering, not cause, so the test checks the screen recovered as well. When a rule doesn't fire, `rules explain` says which rule would handle a URL and why each of the others wouldn't."
  - type: text
    heading: "one session per device"
    md: "Every device gets its own session: its own rules, counters and log. A phone is claimed by its WireGuard peer; emulators and cloud devices, which all look like the same address, each get a proxy port of their own. That's what lets two phones, two emulators or two cloud devices run side by side with different faults and never see each other's. Tests sharing one session (a lane) remove only their own rules: each arming gets a token, and cleanup removes that arming, never a rule someone else re-armed under the same name."
  - type: text
    heading: "getting it onto a device"
    md: "Releases ship a binary for Apple-silicon Macs and x86_64 Linux, each with a SHA-256 sum. `fault-proxy doctor` checks the things that actually broke runs: a phone or emulator still pointing at an old proxy, the Mac's firewall, the CA, WireGuard peers aimed at a stale address. On Android, `device attach` sets the proxy (and on an emulator installs the CA) and writes down what it changed first, so `device detach` or `restore` puts it back even after a crash. Two people on one Mac can't fight over a device, and a CA it can't prove it removed is reported, with detach exiting 1 rather than quietly leaving the device trusting it."
  - type: text
    heading: "what it showed"
    md: ""
  - type: testbar
    passed: 176
    failed: 0
    flaky: 0
    note: "170 Rust + 6 npm tests on main, run in CI on every push; every pull request is mutation-tested on the lines it changes"
  - type: table
    columns: ["where", "fault", "what happened", "verdict"]
    rows:
      - cells: ["iPhone, WireGuard", "503 once on the status call", "Error screen, then Try again recovered without touching the rule.", "as designed"]
      - cells: ["Android phone", "the same 503", "Signed out, the app skipped the error and went straight to sign-in.", "worth a question"]
      - cells: ["two phones at once", "503 for one only", "The iPhone got the 503 while the Android's identical call went through.", "isolated"]
      - cells: ["two emulators, one Mac", "503 for one only", "One served, one forwarded, from the same address.", "isolated"]
      - cells: ["two cloud devices", "503 for one lane", "Lane 1 got 503 three times, lane 2 got 200 three times, both decrypted.", "isolated"]
      - cells: ["a phone's Wi-Fi", "none", "doctor caught a proxy still pointing at the Mac's old address.", "stale setting"]
  - type: text
    md: "The cloud run had a twist: sign-in failed in both lanes, and in a run without the proxy too. The log showed the test environment's navigation call returning 500 from upstream, passed through untouched. A fault proxy that can show you the faults you didn't inject is doing its job."
  - type: text
    heading: "for agents too"
    md: "It ships an MCP server (sessions, rules, flows, waits, `flow_mark` and `wait_for_flow` for retry proofs, `rules_explain`, doctor, and one-line shortcuts like `fault_status`) and a skill that teaches an agent the loop: check, one session per device, arm one fault, drive the app, wait, look, verify, clean up. It's early, it's Rust on Rama, and it's [on GitHub](https://github.com/spicy-walrus/zesty-fault-proxy) under MIT or Apache-2.0."
  - type: text
    heading: "following along"
    md: "The repo card at the top and the panel beside this post read GitHub as you load the page: whether CI passes on main, the latest release, the newest commits, and any pull request in review. The words above describe main after pull request #2 (throttle pacing, retry proofs, rules explain, safer device and lane cleanup); v0.2.0 is still the latest release, and the panel says what has happened since."
---
