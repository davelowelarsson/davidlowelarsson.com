#!/bin/sh
# Shows Claude the prose findings right after it edits a Post. Exit 2 is how a
# PostToolUse hook hands stderr back to Claude; the edit itself stays.
file=$(jq -r '.tool_input.file_path // ""') || { echo "Prose check skipped: needs jq" >&2; exit 2; }
case "$file" in
  */src/content/posts/*/index.md | */src/content/posts/*/index.mdx) ;;
  *) exit 0 ;;
esac
command -v vale >/dev/null 2>&1 || { echo "Prose check skipped: brew install vale" >&2; exit 2; }

cd "$CLAUDE_PROJECT_DIR" || exit 2
findings=$(vale --output=line "$file" 2>&1)
[ -z "$findings" ] && exit 0
echo "$findings" >&2
exit 2
