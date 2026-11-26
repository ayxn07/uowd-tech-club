@AGENTS.md

## Git workflow — STRICT RULE

- **Work directly on `main`.** Commit every change straight to the `main` branch.
- **Never create a branch** (feature, fix, `worktree-*`, or any other) unless the user explicitly asks for one in that request.
- **Never open a pull request** unless the user explicitly asks for one.
- Do not push temporary branches to `origin`.
- If the environment forces an isolated worktree for edits (e.g. a background job), base it on local `main` (not `origin/main`), then fast-forward local `main` onto the commit (`git merge --ff-only <branch>` from the main checkout) and delete the temporary worktree and branch, so the work ends up on `main` with no branch left behind.
