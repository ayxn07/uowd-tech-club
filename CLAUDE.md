@AGENTS.md

## Git workflow — STRICT RULE

- **Work directly on `main`.** Commit every change straight to the `main` branch.
- **Never create a branch** (feature, fix, `worktree-*`, or any other) unless the user explicitly asks for one in that request.
- **Never open a pull request** unless the user explicitly asks for one.
- Do not push temporary branches to `origin`.
- **Never use git worktrees.** Edit the main checkout directly, including in background jobs. Forced background-job isolation is switched off for this repo (`"worktree": {"bgIsolation": "none"}` in the local `.claude/settings.json`); if that file is missing and a guard still demands a worktree, ask the user instead of creating one.
