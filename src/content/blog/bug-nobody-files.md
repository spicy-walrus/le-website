---
title: "Is a bug still a bug if nobody files it?"
description: "On trees falling in forests, defects nobody reports, and who gets to decide that something is broken."
date: 2026-11-19
kind: tirade
blocks:
  - type: text
    md: "Every tester has found a bug that had been sitting there for years. Thousands of people used the form, and every one of them typed around the problem without a word. The day I wrote it up, someone asked whether it was \"really a bug, if nobody ever complained\"."
    note: "The tree-in-the-forest riddle is usually pinned on George Berkeley, though he never put it that way. His line was *esse est percipi*: to be is to be perceived."
  - type: text
    md: "It sounds like a riddle. It is really a question about where a bug lives. Is it in the code, in the ticket, or in the gap between what the software does and what somebody needed from it?"
  - type: argument
    premises:
      - "A bug is a gap between what software does and what someone reasonably expected of it."
      - "Expectations exist whether or not anyone writes them down."
    conclusion: "So an unfiled bug is still a bug. Filing it makes a ticket, not a bug."
  - type: text
    md: "The weak point is the first step. \"Reasonably\" is doing a lot of work, and whoever decides what is reasonable decides what counts as broken. That is less a fact about code than a fact about power."
    note: "Which is why “works as designed” can be a true sentence and a bad answer at the same time."
  - type: text
    heading: "A short dialogue"
    md: ""
  - type: dialogue
    lines:
      - { speaker: "Tester", line: "The date field rejects the format half our users type." }
      - { speaker: "Dev", line: "Nobody has ever reported it." }
      - { speaker: "Tester", line: "They retype it and move on. Silence isn't satisfaction." }
      - { speaker: "Dev", line: "Then how would we ever know what's broken?" }
      - { speaker: "Tester", line: "By looking. That's the whole job." }
  - type: quote
    text: "\"Filing a bug doesn't create it. It just makes it someone's problem.\""
  - type: text
    md: "So yes, I think it is still a bug. But I hold that lightly, and I would like to know where you get off the train."
  - type: text
    heading: "Where do you get off?"
    md: ""
  - type: vote
    options:
      - "At I: a bug needs a written requirement"
      - "At II: unspoken expectations don't count"
      - "Nowhere: I'm convinced"
  - type: text
    md: "Further reading: George Berkeley, *A Treatise Concerning the Principles of Human Knowledge* (1710)."
---
