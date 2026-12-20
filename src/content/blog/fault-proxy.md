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
    - { label: "rust", tone: orange }
    - { label: "v0.1.0", tone: blue }
    - { label: "MIT / Apache-2.0", tone: grey }
  stats: "early · 39 tests · public"
commits:
  - { sha: "0f551d1", message: "Sessions per device: route by WireGuard peer, source IP or header" }
  - { sha: "12c7f5c", message: "doctor: pre-flight checks for proxies, firewall, CA and peers" }
  - { sha: "74b0e10", message: "Adapters: TypeScript client and a Maestro runScript" }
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
    md: "Real phones join over WireGuard, so even apps that ignore the Wi-Fi proxy go through it. Emulators, browsers and cloud devices use it as a plain proxy. Only the hosts I name as targets are decrypted, with its own CA trusted on the device; everything else is tunnelled unread. Writes to those hosts are blocked unless a rule answers them, so a fault test can't change real data on a shared test account."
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
          $ fault-proxy session new iphone --peer iphone --rules bills.yaml
          $ fault-proxy --session iphone wait --path "/v1/accounts/{id}/bills"
          { "matched": 1 }
          $ fault-proxy session end iphone    # exits 1 if an expectation failed
      - label: "test.ts"
        lang: "ts"
        code: |
          const fp = await FaultProxy.connect();
          const s = await fp.createSession("bills-error", { port: 0 });
          await s.arm({ match: { path: "/v2/bills" }, respond: { status: 503 }, limits: { times: 1 } });
          await s.wait({ path: "/v2/bills" });   // the fault was really served
          expect((await s.verify()).passed).toBe(true);
  - type: text
    heading: "one session per device"
    md: "Every device gets its own session: its own rules, counters and log. A phone is claimed by its WireGuard peer; emulators and cloud devices, which all look like the same address, each get a proxy port of their own. That's what lets two phones, two emulators or two cloud devices run side by side with different faults and never see each other's."
  - type: text
    heading: "what it showed"
    md: ""
  - type: testbar
    passed: 39
    failed: 0
    flaky: 0
    note: "36 Rust + 3 npm tests, run in CI on every push"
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
    md: "It ships an MCP server (25 tools, including doctor and one-line shortcuts like fault_status) and a skill that teaches an agent the loop: check, one session per device, arm one fault, drive the app, wait, look, verify, clean up. It's early, it's Rust on Rama, and it's [on GitHub](https://github.com/spicy-walrus/zesty-fault-proxy) under MIT or Apache-2.0."
---
