# Structured Topic Hunter & Gatherer — Browser Extension

Cross-browser WebExtension (Manifest V3) for **Chrome / Edge / Brave / Arc** and **Firefox** that saves links, reels, and full synced playlists directly into your Structured Timeline **Topics & Milestones**.

## Install Unpacked
- **Chrome / Edge / Brave / Arc**:
  1. Open `chrome://extensions` (or `edge://extensions`).
  2. Enable **Developer mode**.
  3. Click **Load unpacked** and select `F:\structured-timeline\browser-extension`.
- **Firefox**:
  1. Copy `manifest.firefox.json` over `manifest.json` (or load via `web-ext` with Firefox manifest), then open `about:debugging#/runtime/this-firefox` -> **Load Temporary Add-on**.

## Modes & Shortcuts
- **Gatherer Mode**: Click the in-page `+ Topic` button on YouTube, Instagram, or Facebook (or press `Alt+Shift+S` / right-click) to check off target Topics/Subtopics just like saving to a playlist.
- **Hunter Mode**: Pick **1 Target Topic** in the popup, switch to **Hunter Mode** (or press `Alt+Shift+H`), and every `+ Topic` click or `Alt+Shift+S` sends links and playlists straight into that Topic's **Resources** with no popup.
- **Playlist Sync**: Saving a YouTube playlist (`?list=...`) or scanning an open Instagram / Facebook Saved collection creates an expandable Playlist card in **Resources** and auto-syncs a linked **Milestone** module so checking videos grants Topic XP.
