#!/usr/bin/env bash
# Builds the standalone Drive3D web app (nav-web/) and publishes nav-web/dist/
# to the `gh-pages` branch using an isolated temporary git worktree so your
# current working branch and uncommitted files are never disturbed.
#
# Usage:
#   ./scripts/deploy-pages.sh              # build & push to origin/gh-pages
#   ./scripts/deploy-pages.sh --dry-run    # build & stage in temp worktree without pushing

set -euo pipefail

REPO_ROOT="$(git rev-parse --show-toplevel)"
NAV_DIR="$REPO_ROOT/nav-web"
DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
    DRY_RUN=true
fi

echo "==> Building standalone Drive3D web app ($NAV_DIR)..."
if [[ ! -d "$NAV_DIR/node_modules" ]]; then
    npm --prefix "$NAV_DIR" ci
fi
npm --prefix "$NAV_DIR" run build

TMP_DIR="$(mktemp -d)"
cleanup() {
    git -C "$REPO_ROOT" worktree remove --force "$TMP_DIR" >/dev/null 2>&1 || rm -rf "$TMP_DIR"
}
trap cleanup EXIT

git -C "$REPO_ROOT" fetch origin gh-pages >/dev/null 2>&1 || true

if git -C "$REPO_ROOT" show-ref --verify --quiet refs/remotes/origin/gh-pages; then
    git -C "$REPO_ROOT" worktree add --detach "$TMP_DIR" origin/gh-pages >/dev/null
    git -C "$TMP_DIR" checkout -B gh-pages origin/gh-pages >/dev/null
elif git -C "$REPO_ROOT" show-ref --verify --quiet refs/heads/gh-pages; then
    git -C "$REPO_ROOT" worktree add "$TMP_DIR" gh-pages >/dev/null
else
    git -C "$REPO_ROOT" worktree add --orphan -b gh-pages "$TMP_DIR" >/dev/null
fi

# Replace published site contents cleanly (preserve .git file)
find "$TMP_DIR" -mindepth 1 -maxdepth 1 ! -name '.git' -exec rm -rf {} +
cp -R "$NAV_DIR/dist/." "$TMP_DIR/"
touch "$TMP_DIR/.nojekyll"

SRC_SHA="$(git -C "$REPO_ROOT" rev-parse --short HEAD)"
git -C "$TMP_DIR" add -A

if git -C "$TMP_DIR" diff --cached --quiet; then
    echo "==> gh-pages is already up to date with nav-web/dist/ ($SRC_SHA)."
    exit 0
fi

git -C "$TMP_DIR" commit -m "Deploy Drive3D standalone web ($SRC_SHA)" >/dev/null

if [[ "$DRY_RUN" == "true" ]]; then
    echo "==> [dry-run] Built and committed gh-pages update ($(git -C "$TMP_DIR" rev-parse --short HEAD)); skipping push."
else
    git -C "$TMP_DIR" push origin gh-pages
    echo "==> Published Drive3D standalone web to origin/gh-pages!"
fi
