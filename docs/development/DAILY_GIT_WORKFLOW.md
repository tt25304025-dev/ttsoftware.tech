# Daily Git & Multi-PC Development Workflow

## Branching Model

- `main`: Always deployable, protected branch. Never commit directly to `main`.
- `feature/*`: New features or improvements.
- `fix/*`: Bug fixes.
- `release/*`: Optional release preparation branches.

## Starting a New Feature

```bash
git status                    # Ensure working tree is clean
git switch main
git pull --ff-only
git switch -c feature/example
```

## Continuing an Existing Feature on Another Computer

If the branch does not exist locally yet:
```bash
git fetch origin
git switch -c feature/example origin/feature/example
```

If the branch already exists locally:
```bash
git status                    # Never pull over uncommitted work
git fetch origin
git switch feature/example
git pull --ff-only
```

## Saving & Pushing Completed Work

```bash
pnpm run check                # Verify typecheck, build, migrations, secrets, and tests
git status
git add <reviewed-files>
git commit -m "Describe the change"
git push -u origin feature/example   # -u needed on first push of a new branch
```

Then open a Pull Request to `main` on GitHub and wait for all CI checks (`Required CI Gate`) to pass before merging.

## Merge Conflict Recovery & Safe Rollback

- If `git pull --ff-only` fails due to divergence: `git merge origin/main` (or `git rebase origin/main` on an unshared personal feature branch), resolve conflicts carefully, run `pnpm run check`, and commit.
- Never use `git push --force` on `main` or shared branches.
- To discard accidental uncommitted local edits to a single file: `git restore <file>`.
