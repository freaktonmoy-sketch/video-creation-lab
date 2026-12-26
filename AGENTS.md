# Workspace Rules — Video Creation Lab

## Mandatory Video Delivery Rule (All Future Videos)

Whenever a new video is rendered in this project, ALWAYS follow this exact two-step order:

1. **Attach the video in chat first so the user can watch it directly inline:**
   - Copy the full rendered `.mp4` into the conversation's artifact directory.
   - Create a compact, audio-included inline MP4 preview (`scale=854:480`, `libx264`, `-crf 30`, `-c:a aac -b:a 64k`, `-movflags +faststart`) targeting ~1–2 MB.
   - Embed it in a self-contained HTML5 `<video controls playsinline>` artifact using `write_to_file` (with `ArtifactMetadata.UserFacing: true`, `RequestFeedback: false`), inject the base64 `data:video/mp4;base64,...` payload, and render it inline via `<agent-embed src="file:///<artifact_path>/<name>-player.html"></agent-embed>`.
   - Note: `attach_project_resource` does not support `.mp4` uploads in remote mode, so the self-contained `<agent-embed>` HTML5 player is the primary way to watch videos directly in chat.
2. **Then push the full-resolution `.mp4` and preview still to the GitHub repository so the user can download it:**
   - Copy the full-res `.mp4` and a `1080p` preview `.jpg` into `samples/<repo-name>/`.
   - Update `README.md` with the download link and preview image.
   - Commit and push to `origin/main`, and share the direct GitHub link.

## Repository Isolation

- Every tested video-creation repository lives in its own top-level folder with its own isolated Python virtual environment (`.venv/`).
- Add each cloned third-party repo path anchored at root (`/<repo-name>/`) to `.gitignore` so it keeps its own git history.
