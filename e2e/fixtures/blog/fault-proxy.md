---
title: "fault-proxy: breaking mobile networks on purpose"
description: "A small tool that drops, delays and mangles API calls so an app's error screens finally get tested. What it is, how it sits in the chain, and what it caught in its first week."
date: 2026-12-06
kind: qa
repo:
  name: "spicy-walrus/fault-proxy"
  url: "https://github.com/spicy-walrus"
  summary: "Rule-based fault injection for HTTP APIs. Timeouts, 5xx, slow bodies, broken JSON. One TOML file."
  badges:
    - { label: "ci · passing", tone: green }
    - { label: "rust", tone: orange }
    - { label: "v0.4.0", tone: blue }
    - { label: "MIT", tone: grey }
  stats: "★ 128 · 9 forks · 6 issues"
commits:
  - { sha: "a3f9c21", message: "Add slow-body fault" }
  - { sha: "7be0d44", message: "Match rules by method + path" }
  - { sha: "19c2e07", message: "Fail safe: pass through on bad rule file" }
blocks:
  - type: text
    heading: "why break things on purpose"
    md: "Happy paths get tested every day. The screen that appears when a payment call times out gets tested by customers. I wanted a way to make the network misbehave on cue, per endpoint, from a file I could commit next to the tests."
  - type: text
    heading: "where it sits"
    md: ""
  - type: flow
    steps: ["test phone", "capture proxy", "fault-proxy", "real API"]
    highlight: "fault-proxy"
  - type: text
    md: "It runs on loopback behind the capture proxy, so the phone needs no extra setup and anything not matched by a rule passes straight through."
  - type: text
    heading: "rules and a run"
    md: ""
  - type: codetabs
    tabs:
      - label: "faults.toml"
        lang: "toml"
        code: |
          # faults.toml
          [[rule]]
          match    = "POST /api/payments"
          fault    = "timeout"
          after_ms = 8000

          [[rule]]
          match  = "GET /api/usage"
          fault  = "status"
          status = 503
          rate   = 0.25
      - label: "terminal"
        lang: "text"
        code: |
          $ fault-proxy run --rules faults.toml
          listening on 127.0.0.1:9091
          FAULT  POST /api/payments   timeout after 8000ms
          PASS   GET  /api/account    200 in 142ms
          FAULT  GET  /api/usage      503 (rate 0.25)
          PASS   GET  /api/usage      200 in 188ms
  - type: text
    heading: "what it caught"
    md: ""
  - type: testbar
    passed: 128
    failed: 6
    flaky: 2
    note: "first full run, 136 tests"
  - type: table
    columns: ["id", "fault", "what broke", "status"]
    rows:
      - cells: ["#12", "timeout", "Payment spinner never stops; no retry offered.", "fixed"]
      - cells: ["#14", "503", "Usage chart shows zero instead of an error.", "open"]
      - cells: ["#15", "bad JSON", "App crashes to the home screen.", "fixed"]
  - type: text
    md: "Three real bugs in a week, none of which a happy-path suite could have found. The chart one is my favourite: a confident zero is worse than an honest error."
---
