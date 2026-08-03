---
name: worktree
description: Recommends and orchestrates Worktrunk isolation for Pi sessions. Use when Jérémie explicitly asks for a worktree or isolation, or when planning a genuinely sensitive epic involving migrations, security, infrastructure, cross-cutting refactors, several c2/c3 issues, parallel agents, or difficult rollback. Clarify only missing decisions, explain the concrete risk, and delegate approved creation to the worktree_fork tool. Do not recommend worktrees for documentation, read-only investigation, local c1 changes, small fixes, isolated tests, an already suitable worktree, or after a recent refusal. Never create a normal branch without explicit approval.
---

# Context-aware Worktree Orchestration

Use this skill as the decision layer for Worktrunk isolation. Let the `pi-worktree-fork` extension remain the execution layer.

## Non-negotiable policy

```text
Pi may recommend a worktree only for genuinely sensitive work.
Pi must never create a normal branch or worktree without explicit user approval.
```

The only auto-approved exception is the dedicated `worktree_fork_smoke` tool, restricted to `smoke/*` branches after an explicit smoke-test request.

Do not run `git worktree`, `wt`, `tmux`, `workmux`, or shell commands to create the worktree. Delegate approved creation to the `worktree_fork` tool.

## Route A — explicit operational intent

Treat the request as operational when the user asks to create, use, open, isolate into, move into, or fork a session into a worktree.

Examples:

- "Worktree pour l’issue 1265."
- "Isole cet epic dans un worktree."
- "Crée un worktree depuis main et conserve cette conversation."
- "On devrait faire ça dans une branche séparée avec la session actuelle."

Do not treat the following as operational:

- "Explique-moi les worktrees."
- "Documente notre convention de worktree."
- "Cherche les références à worktree dans ce dépôt."
- a pasted log, source file, or issue body that merely contains the word.

### Clarification sequence

Use context already present before asking questions. Resolve, when possible:

1. the target issue or epic;
2. the repository that owns the files and issue;
3. a branch name consistent with repository conventions;
4. the base ref, defaulting to Worktrunk `@` when the current worktree is the intended source;
5. whether the current Pi conversation should be forked — default to yes for this workflow;
6. whether the current session is already in an appropriate non-default worktree.

Ask one concise question only when a decision cannot be inferred safely. Prefer a concrete proposal:

> Je propose `story/1265-surrealist-package` depuis `@` dans `~/code/infra`, avec fork de cette session. Veux-tu que je le crée ?

When the issue belongs to another repository, or the session cwd is bare/non-worktree, include the exact repository in the proposal. After explicit approval, call `worktree_fork` with `userApproved: true`, the agreed branch/base/repository, and a concrete reason. Pass `repositoryPath` instead of asking the user to relaunch Pi from another directory.

## Route B — proactive recommendation for sensitive work

Recommend a worktree only when the work is materially safer in isolation. A recommendation needs either one critical signal or at least two substantial signals.

### Critical signals

- destructive or difficult-to-reverse data/schema migration;
- authentication, authorization, secrets, or security boundary changes;
- infrastructure, deployment, release, package-manager, or build-system changes with broad blast radius;
- sweeping refactor across core APIs or persisted formats;
- explicit plan to use multiple agents or parallel implementations.

### Substantial signals

- an epic containing multiple `complexity:c2` or any `complexity:c3` implementation issues;
- coordinated changes across several packages, services, or runtime layers;
- work expected to span several sessions;
- a difficult rollback or high chance of leaving the primary worktree unstable;
- experimental implementation where comparison with the current branch matters;
- significant generated artifacts or dependency churn;
- a long-running task that should not block unrelated work in the main checkout.

### Recommendation format

State the concrete reason and ask for approval. Do not call the tool yet.

> Cet epic modifie le schéma, l’API et plusieurs consommateurs, avec plusieurs issues c2/c3. Je recommande de l’isoler dans un worktree dédié et d’y forker cette session. Je propose `epic/<slug>` depuis `@`. Veux-tu que je le crée ?

If the user declines, continue in the current worktree and do not repeat the recommendation during the same task unless the risk changes materially.

## Suppression rules

Do not recommend a worktree when any of these applies:

- documentation or copy-only work;
- read-only audit, planning, research, or investigation;
- a local `complexity:c1` change;
- a small isolated bug fix;
- tests added without a related refactor;
- the current session is already in a suitably named worktree for the task;
- the user recently declined isolation;
- no code or durable configuration mutation is planned;
- the only signal is the literal word "worktree" in quoted or pasted content.

When uncertain, continue normally instead of proposing a branch. Recommendations must remain rare and useful.

## Approval boundary

Distinguish these states strictly:

1. **Considering** — discuss whether isolation is useful; do not call the tool.
2. **Recommending** — present branch, base, and rationale; do not call the tool.
3. **Approved** — the user says yes or directly instructs creation with sufficient details; call `worktree_fork`.
4. **Smoke-approved** — the user explicitly requests a smoke test; call `worktree_fork_smoke`.

Ambiguous acknowledgements such as "ok", when several proposals are active, require a short confirmation of the exact branch/base/repository before tool use.

## Tool delegation

For a normal approved worktree, call:

```text
worktree_fork
- branch: agreed branch name
- base: agreed base or @
- windowName: optional concise tmux name
- repositoryPath: exact approved repository path when different from the session cwd
- reason: concrete isolation rationale
- userApproved: true
```

The extension will wait for `agent_settled`, show the final confirmation dialog, and execute Worktrunk + tmux + `pi --fork` through its shared safe engine.

For an explicitly requested smoke test, call `worktree_fork_smoke`. Never use the smoke tool to bypass confirmation for real feature, story, bug, or epic branches.

## Recursion and handoff

Once running inside the new forked Pi session:

- work on the approved task directly;
- do not recommend another worktree solely because the ancestry mentions this skill;
- create nested worktrees only after a new explicit request and a distinct justification;
- leave merge, removal, cleanup, and branch deletion outside this skill unless separately requested.

## Scenario checklist

Before recommending or calling a tool, verify:

- [ ] The request is operational or the work meets the sensitive-work threshold.
- [ ] The current checkout is not already the right worktree.
- [ ] The branch, base, and owning repository are known or one concise clarification was asked.
- [ ] The rationale is specific to the actual epic or issue.
- [ ] A normal creation has explicit approval.
- [ ] The selected tool matches normal creation versus smoke testing.
