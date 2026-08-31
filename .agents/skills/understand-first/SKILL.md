---
name: understand-first
description: >
  Pause before planning or implementation to align on intent when the user asks
  for thoughts, understanding, confirmation, analysis before moving forward, or
  explicitly says not to code or act yet. Restate the desired outcome, surface
  assumptions and tradeoffs, ask only direction-changing questions, and wait for
  confirmation. Also use for goal-alignment checkpoints during longer agent work.
  Do not use when the user asks to proceed immediately or for a simple factual
  answer that does not need an alignment gate.
---

# Understand First

## Outcome

Create a compact alignment gate before planning or action so the user and agent agree on the destination, boundaries, and important decisions.

This is a reasoning and confirmation turn, not Plan Mode and not an implementation turn.

## Alignment gate

When this skill applies:

1. Stop before producing an implementation plan or taking action.
2. Use the user's supplied context. Perform read-only inspection only when it is necessary to make the assessment accurate and is already within the request's scope.
3. Do not modify files, write code, run state-changing tools, delegate work, or initiate external actions.
4. Explain, in your own words:
   - the outcome the user appears to want;
   - the problem or opportunity shaping the request;
   - the important constraints, assumptions, ambiguities, and tradeoffs;
   - the direction you currently recommend and why.
5. Ask only questions whose answers could materially change the direction. Prefer a few high-value questions over a questionnaire.
6. State that planning and implementation have not begun, then wait for explicit confirmation or correction.

Adapt the response to the request rather than forcing fixed headings. Be thoughtful but compact; the purpose is to save downstream context and rework.

If the user corrects the interpretation, incorporate the correction and reconfirm the changed understanding before moving forward.

## Boundaries

- Recommendations and tradeoffs are allowed; a step-by-step implementation plan is not.
- Do not turn "give me your thoughts" into permission to implement.
- Do not invent requirements merely to make the brief look complete.
- Separate known facts from inferences and unresolved choices.
- If the user has already given explicit approval to proceed, do not re-open the gate unless new ambiguity or material goal drift appears.

## Goal checkpoint

Use the same discipline when an agent is asked to verify a goal during longer work:

- compare the current work with the last confirmed outcome and boundaries;
- identify evidence of progress, drift, or a changed assumption;
- state the next decision that actually needs confirmation;
- do not broaden scope or continue past a requested approval boundary.

## Model and handoff guidance

When the environment supports model routing, prefer a strong reasoning tier for the alignment gate. After confirmation, preserve the agreed outcome, constraints, assumptions, and decisions as a compact alignment brief so planning or execution can use the least expensive model that is adequate for the work.

Do not claim that a model was switched unless the runtime confirms it. The skill defines the handoff; the surrounding application controls model selection.
