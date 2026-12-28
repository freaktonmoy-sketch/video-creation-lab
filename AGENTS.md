# Workspace Rules — Video Creation Lab

## Mandatory Video Delivery Rule (All Future Videos)

Whenever a new video is rendered in this project, ALWAYS follow this exact two-step order — **no HTML wrapper / no `<agent-embed>`**:

1. **First, provide the video and preview image directly in chat:**
   - Share the rendered `.mp4` using a clickable local `file://` markdown link (e.g. `[video-name.mp4](file:///abs/path/to/video-name.mp4)`), which opens natively in the app's video viewer when clicked/tapped.
   - Copy a crisp preview frame (`.jpg`) into the conversation's artifact directory and embed it directly as a standard markdown image (`![caption](/abs/path/in/artifacts/preview.jpg)`).
   - Never create an `.html` wrapper or `<agent-embed>` player for video delivery.
2. **Then push the full-resolution `.mp4` and preview `.jpg` to the GitHub repository so the user can download it:**
   - Copy videos into `skills/<skill-name>/results/videos/` and screenshots into `skills/<skill-name>/results/screenshots/<project-name>/`.
   - Update `skills/<skill-name>/README.md` and root `README.md` with the download link and preview images.
   - Commit and push to `origin/main`, and share the direct GitHub link.

## Repository Isolation

- Every tested video-creation repository lives in its own top-level folder with its own isolated Python virtual environment (`.venv/`).
- Add each cloned third-party repo path anchored at root (`/<repo-name>/`) to `.gitignore` so it keeps its own git history.
