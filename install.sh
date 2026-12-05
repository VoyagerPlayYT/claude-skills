#!/usr/bin/env bash
# Installs all skills from https://github.com/VoyagerPlayYT/claude-skills
# into the local Claude Code skills folder (default: ~/.claude/skills).
#
# Usage (one-liner):
#   curl -fsSL https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.sh | bash
#
# Custom destination:
#   curl -fsSL https://raw.githubusercontent.com/VoyagerPlayYT/claude-skills/main/install.sh | bash -s -- --dest "/custom/path/.claude/skills"

set -euo pipefail

REPO_URL="https://github.com/VoyagerPlayYT/claude-skills.git"
REPO_ZIP_URL="https://github.com/VoyagerPlayYT/claude-skills/archive/refs/heads/main.zip"
DEST="${HOME}/.claude/skills"

while [[ $# -gt 0 ]]; do
  case "$1" in
    --dest)
      DEST="$2"
      shift 2
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

echo "Claude skills installer"
echo "Target folder: ${DEST}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "${TMP_DIR}"' EXIT

SRC_DIR=""

if command -v git >/dev/null 2>&1; then
  echo "Downloading skill pack (git)..."
  git clone --depth 1 "${REPO_URL}" "${TMP_DIR}/repo" >/dev/null 2>&1
  SRC_DIR="${TMP_DIR}/repo"
elif command -v curl >/dev/null 2>&1 && command -v unzip >/dev/null 2>&1; then
  echo "Downloading skill pack (zip)..."
  curl -fsSL "${REPO_ZIP_URL}" -o "${TMP_DIR}/repo.zip"
  unzip -q "${TMP_DIR}/repo.zip" -d "${TMP_DIR}/extracted"
  SRC_DIR="$(find "${TMP_DIR}/extracted" -maxdepth 1 -mindepth 1 -type d | head -n 1)"
else
  echo "Need either 'git', or 'curl' + 'unzip' installed to continue." >&2
  exit 1
fi

if [[ -z "${SRC_DIR}" || ! -d "${SRC_DIR}" ]]; then
  echo "Failed to download or extract the skill pack." >&2
  exit 1
fi

mkdir -p "${DEST}"

echo "Installing skills into ${DEST} ..."
count=0
for item in "${SRC_DIR}"/*; do
  name="$(basename "${item}")"
  case "${name}" in
    .git|.gitignore|install.ps1|install.sh|README.md)
      continue
      ;;
  esac
  cp -R "${item}" "${DEST}/"
  count=$((count + 1))
done

echo ""
echo "Done! Installed/updated ${count} items into:"
echo "  ${DEST}"
echo "Restart Claude Code (or open a new session) to pick up the new skills."
