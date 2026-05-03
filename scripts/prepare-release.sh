#!/bin/bash
# =============================================================================
# prepare-release.sh
# Run this ONCE before your very first GitHub push.
#
# What it does:
#   - Removes source/TypeScript files from the git index (git rm --cached)
#     so they stop being tracked — without deleting them from your machine.
#   - Leaves dist/ and public/ fully tracked so they are included in the push.
#
# Usage:
#   bash scripts/prepare-release.sh
#   git add .
#   git commit -m "chore: prepare release build"
#   git push
# =============================================================================

set -e

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║         SypherAI — Release Preparation Script        ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""

UNTRACK=(
  "source/"
  "sypher/"
  "fca-unofficial/"
  "axera-fca/"
  "attached_assets/"
  ".codesandbox/"
  "tsconfig.json"
  "replit.md"
  "replit.nix"
  ".replit"
  "exocore.txt"
  "owner.json"
  "pin.json"
  "bot-creds.json"
  ".dashboard-users.json"
  "botstate.json"
  "appstate.json"
  "telegram-groups.json"
  "custom-commands.json"
)

echo "► Untracking source/sensitive files from git index..."
for target in "${UNTRACK[@]}"; do
  if git ls-files --error-unmatch "$target" > /dev/null 2>&1 || \
     git ls-files --error-unmatch "${target%/}" > /dev/null 2>&1; then
    git rm -r --cached "$target" 2>/dev/null && echo "  ✓ untracked: $target" || true
  else
    echo "  - skipped (not tracked): $target"
  fi
done

echo ""
echo "► Making sure dist/ and public/ are tracked..."
git add dist/ 2>/dev/null && echo "  ✓ dist/ staged" || echo "  - dist/ already clean"
git add public/ 2>/dev/null && echo "  ✓ public/ staged" || echo "  - public/ already clean"

echo ""
echo "╔══════════════════════════════════════════════════════╗"
echo "║  Done! Now run:                                      ║"
echo "║                                                      ║"
echo "║    git add .                                         ║"
echo "║    git commit -m \"chore: prepare release build\"      ║"
echo "║    git push                                          ║"
echo "╚══════════════════════════════════════════════════════╝"
echo ""
