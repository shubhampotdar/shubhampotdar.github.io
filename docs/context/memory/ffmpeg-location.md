---
name: ffmpeg-location
description: "Where a working ffmpeg lives on this machine (none on the PATH, no Homebrew)"
metadata:
  node_type: memory
  type: reference
  originSessionId: d8465d3e-bc29-44d6-b5f4-b16972642b8d
  modified: 2026-12-16T17:40:59.654Z
---

There is no `ffmpeg` on the PATH and no Homebrew. A working ffmpeg 6.0 binary is at `~/.claude/skills/reel-studio/node_modules/ffmpeg-static/ffmpeg` (it ships with the reel-studio skill). Call it by full path for GIF-to-MP4, transcodes and frame grabs. Verify it still exists before relying on it.

Related: [[hosting-and-git-setup]] (the same machine also lacks `git` and `python3`).
