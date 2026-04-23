---
name: nvim-puppet-debug
description: "Debug and diagnose Neovim UI bugs using the nvim-puppet CLI. Automates isolated Neovim lifecycle (start/status/stop), captures text and image snapshots, runs deterministic bug scenarios (level1/2/3), and provides environment diagnostics. Use when: debugging Neovim UI issues, capturing Neovim screen state, running headless Neovim tests, diagnosing plugin or config problems in isolation, or when the user mentions nvim-puppet, neovim debug, neovim snapshot, neovim RPC, neovim headless testing."
---

# nvim-puppet Debug Workflow

## Prerequisites

- `nvim-puppet` installed globally: `uv tool install .` from the nvim-puppet repo
- Neovim installed (`nvim` in PATH)
- Peekaboo installed for image capture (optional, macOS): `brew install steipete/tap/peekaboo`

Verify: `nvim-puppet doctor --port 6670`

## Workflow

### 1. Check environment

```bash
nvim-puppet doctor --port <port>
```

Must return `OK DOCTOR_READY`. If failed, read hints and fix before continuing.

### 2. Start isolated instance

```bash
nvim-puppet start --port <port>
```

Returns `INSTANCE_STARTED` or `INSTANCE_ALREADY_RUNNING` (idempotent).

### 3. Capture UI state

**Text snapshot** (headless, token-efficient):

```bash
nvim-puppet snapshot text --port <port> --out <path>.txt
```

Returns grid content. Check the `hint` field — if text is insufficient, it suggests `snapshot image`.

**Image snapshot** (visible terminal, macOS):

```bash
nvim-puppet snapshot image --bug-level <1|2|3> --port <port> --out <path>.png
```

Auto-launches WezTerm + nvim if no instance running. Captures screen via Peekaboo. Cleans up automatically.

### 4. Read and analyze the snapshot

Read the text snapshot file. For image snapshots, use the `read` tool to view the PNG.

### 5. Stop instance

```bash
nvim-puppet stop --port <port>
```

Idempotent: `INSTANCE_ALREADY_STOPPED` if already down.

## Scenario Runner

Run deterministic pass/fail scenarios without manual steps:

```bash
nvim-puppet scenario run level1 --port <port>
nvim-puppet scenario run level2 --port <port>
nvim-puppet scenario run level3 --port <port>
```

Each starts a visible instance, triggers the bug, captures a snapshot, asserts the bug is present, then stops. Returns `SCENARIO_PASSED` or `SCENARIO_EXEC_FAILED` with assertion details.

With report output:

```bash
nvim-puppet scenario run level2 --port <port> --report result.json --format json
```

## Interactive Debug

Launch visible Neovim with a specific bug level for manual observation:

```bash
nvim-puppet run --bug-level <1|2|3> --port <port>
```

For automation (auto-quit):

```bash
nvim-puppet run --bug-level <1|2|3> --headless --duration-ms <ms> --port <port>
```

## Output Format

All commands return consistent output:

- **Default**: `OK/ERR <CODE> <key=value...>`
- **`--json`**: `{"ok", "code", "message", "hint", "data", "context": {"run_id"}}` 
- **`--json-full`**: adds `debug` block with timings, paths, env

Exit code: `0` success, `1` error.

## Common Error Codes

| Code | Fix |
|---|---|
| `NVIM_BINARY_NOT_FOUND` | Install Neovim |
| `NVIM_INSTANCE_NOT_FOUND` | Run `start` first |
| `NVIM_RPC_CONNECT_FAILED` | Check port and instance |
| `PORT_IN_USE` | Use another `--port` |
| `SNAPSHOT_IMAGE_FAILED` | Check Peekaboo + terminal visible |

Full catalog: `ERRORS.md` in the nvim-puppet repo.

## Bug Levels Reference

- **L1**: Runtime error Lua (missing module) — visible in `:messages`
- **L2**: Overlay float covering completion popup — visible on Insert+Ctrl-n
- **L3**: Statusline drift/flicker — visible in Insert mode after 1-2 seconds
