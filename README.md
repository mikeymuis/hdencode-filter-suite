<div align="center">

# ⚡ HDEncode Filter Suite

### Find the releases you want. Skip the endless scrolling.

**Advanced filtering · Smarter browsing · MediaInfo previews · Easier download link management**

![Version](https://img.shields.io/badge/version-2.2.1-00e5ff?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Tampermonkey](https://img.shields.io/badge/Tampermonkey-recommended-orange?style=flat-square)
![Domains](https://img.shields.io/badge/HDEncode-.org%20%7C%20.com%20%7C%20.ro-blue?style=flat-square)

### [🚀 Install HDEncode Filter Suite](https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/hdencode-filter-suite.user.js)

[Features](#-feature-highlights) · [Screenshots](#-screenshots) · [Quick Start](#-quick-start) · [Usage](#-detailed-usage) · [Changelog](#-changelog)

</div>

---

## 👋 What is HDEncode Filter Suite?

HDEncode has plenty of movie, TV show and TV pack releases, but finding exactly what you want can mean combining several filters and browsing page after page.

**HDEncode Filter Suite** adds the missing tools directly above the release grid. Narrow releases down by Dolby Vision, HDR, resolution, IMDb rating, size, release group or year, then load more pages without losing your filters. Preview MediaInfo and manage download links from the detail page with fewer clicks.

> **Why I built it:** I originally wanted a faster way to find specific TV show releases without manually scrolling through dozens of pages. What started as a few filters grew into a collection of tools I use myself and wanted to share with others.

## ✨ Feature Highlights

| | Feature | What it does |
|:--:|---|---|
| 🎯 | **Advanced filtering** | Combine SDR, Dolby Vision, HDR, resolution, content type, IMDb rating, file size, release group and year. |
| 📅 | **Smart year selection** | See only years matching your other filters, with release counts beside each year. |
| 🔎 | **Instant search** | Search release information without leaving the current page. |
| 📚 | **Multi-page loading** | Load 5, 10, 20, 50, 100 or all available pages into one view, with progress and a Stop button. |
| 📄 | **MediaInfo preview** | Open video, audio and subtitle information inline using the **NFO** button. |
| 🔗 | **Download link tools** | Group links by host, copy one link or all parts, and optionally auto-copy a preferred host. |
| ⚙️ | **Personal preferences** | Choose which filters persist between visits and where the detail page should scroll. |
| 💾 | **Local storage** | Preferences stay in your browser; the script does not send your settings to an external service. |

## 📸 Screenshots

Real screenshots of the v2.2 interface will be added here. The three image references below are ready for files you can upload later to the `screenshots/` folder.

### 🎛️ Filter Suite

*Combine quality, release group, file size, year and text filters in one place.*

<!-- Upload a real, privacy-edited screenshot as screenshots/filter-suite.png, then remove the HTML comment markers below. -->
<!-- ![HDEncode Filter Suite filters and release results](screenshots/filter-suite.png) -->

📷 **Screenshot coming soon:** filter bar with active filters and matching releases.

### 📄 MediaInfo Preview

*Inspect codec, resolution, audio and subtitle information without opening another page.*

<!-- ![Inline MediaInfo preview](screenshots/mediainfo.png) -->

📷 **Screenshot coming soon:** expanded NFO / MediaInfo panel.

### 🔗 Download Links Panel

*Copy individual links or all parts for a host from a compact, color-coded panel.*

<!-- ![Download links panel with host indicators and copy buttons](screenshots/download-links.png) -->

📷 **Screenshot coming soon:** download panel with colored host indicators and copy buttons.

---

## 🚀 Quick Start

1. Install [Tampermonkey](https://www.tampermonkey.net/) or another compatible userscript manager.
2. Click **[Install HDEncode Filter Suite](https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/hdencode-filter-suite.user.js)** and confirm the installation.
3. Visit [HDEncode](https://hdencode.org/). The filter bar appears above the release grid.
4. Choose your filters and use **↓ Load pages** to bring in more results.

Already installed? Your userscript manager can check for updates using the script's update URL after a new version is published.

### 💡 Example: Find exactly what you want

Looking for **2160p Dolby Vision movies rated 8+ and smaller than 50 GB**?

1. Check **Dolby Vision**.
2. Select **2160p** and **Movies**.
3. Set **Min rating** to `8` and **Max GB** to `50`.
4. Click **↓ Load pages** if you want to search more releases at once.

The filters are combined automatically as more releases are loaded.

---

## 📖 Detailed Usage

### 🎯 Row 1: Quality & content filters

| Control | Description |
|---|---|
| **SDR** | Only releases without detected Dolby Vision or HDR. Disables DV and HDR while active. |
| **Dolby Vision** | Releases with Dolby Vision but without HDR when selected alone. |
| **HDR** | Releases with HDR but without Dolby Vision when selected alone. |
| **Dolby Vision + HDR** | Select both to find releases containing both formats. |
| **Resolution** | Choose 2160p, 1080p or 720p. |
| **Min rating** | Hide releases below a chosen IMDb rating. |
| **Min GB / Max GB** | Filter by file size in GB. |
| **Content type** | Choose Movies, TV Shows or TV Packs. |

### 🔎 Row 2: Search, groups, years & loading

| Control | Description |
|---|---|
| **All groups** | Dynamically populated from releases matching the other active filters. |
| **Search anything** | Search across release text. |
| **All years** | Dynamically lists matching years, newest first, with counts such as `2025 (18)`. The selected year itself is ignored when calculating available years. |
| **All pages** | Set a limit of 5, 10, 20, 50, 100 or all additional pages. |
| **↓ Load pages** | Fetch additional pages sequentially, skip duplicate releases and show progress. |
| **⏹ Stop** | Cancel loading in progress. |
| **✕ Clear** | Reset active filters. Persistence preferences are kept. |

Active controls are highlighted with a cyan border. The release counter updates as you filter. If no releases match, the counter shows a no-results message. Some unavailable group or year selections may reset when the other filters change.

### 📄 NFO / MediaInfo

Click **📄 NFO** next to a release to expand its MediaInfo without navigating away. The viewer reads HDEncode's structured MediaInfo layout where available, including video, audio tracks and subtitle information, with a fallback for older `<pre>` content.

### 🔗 Detail page & download links

Click **🔗 Links** to open the release detail page in a new tab. If HDEncode requires verification, complete the site's own checks. The script waits for the site's **View links** button to become enabled before activating it.

When links are available, the **⚡ Download Links** panel appears at the top of the detail page:

- 🔵 **Colored host indicators** distinguish hosts such as Rapidgator and Nitroflare.
- 📋 **Copy** copies a single URL.
- 📋 **Copy all** copies every part for one host.
- ✅ **Toast notifications** confirm clipboard actions.
- 🔗 Copy buttons are also added to the original download section.

**The script does not bypass security verification.** Automatic clipboard access can depend on browser permissions.

### ⚙️ Detail page settings

| Setting | Options |
|---|---|
| **Scroll to** | **Our panel (top)**, **Download links (bottom)** or **Off**. The script attempts to correct delayed anchor scrolling by HDEncode. |
| **Auto-copy on load** | **Off**, or select a host such as Rapidgator to copy that host's links when they become available. |

Both settings are saved between visits.

### 💾 Filter persistence

By default, filter selections are saved in browser local storage. Open **⚙️** in the filter bar to decide which individual filters should be remembered.

**Saved by default:** SDR, DV, HDR, resolution, content type, IMDb rating, file size, group, search text and year.

**Not saved by default:** Page limit. It resets to **All pages** unless you enable its persistence option.

No account, server or external settings service is required.

---

## 🧩 Installation & Compatibility

| Userscript manager | Browser availability |
|---|---|
| [Tampermonkey](https://www.tampermonkey.net/) **(recommended)** | Chrome, Edge, Firefox, Safari, Opera, Brave |
| [Violentmonkey](https://violentmonkey.github.io/) | Firefox, Edge, Brave, Opera, Vivaldi |
| [Greasemonkey](https://www.greasespot.net/) | Firefox |
| Other compatible managers | Varies |

**Tested with:** Tampermonkey on Firefox and Edge.

**Supported HDEncode domains:** `hdencode.org`, `hdencode.com` and `hdencode.ro`, including their `www` variants.

The script is intended for release listings, search results and category/tag pages, as well as individual release detail pages. Browser behavior and site markup can change; if something breaks, please [open an issue](https://github.com/mikeymuis/hdencode-filter-suite/issues).

<details>
<summary><strong>More installation help</strong></summary>

**Tampermonkey:** Install the extension, click the installation link above, then approve the script in Tampermonkey.

**Violentmonkey:** Install the extension, click the installation link and confirm installation.

**Other managers:** If your manager does not recognize the `.user.js` link, create a new script and paste the source from [`hdencode-filter-suite.user.js`](hdencode-filter-suite.user.js).

</details>

---

## 🛠️ What's New in v2.2.1?

Version **2.2.1** fixes scrolling problems on the category pages.

- 📍 The page no longer jumps back to the filter bar while you scroll on `/tag/movies/`, `/tag/tv-shows/` or `/tag/tv-packs/`.
- 🔄 Changing a filter keeps your scroll position, because the release list now lets the browser handle it.
- 🚫 When no releases match, the list keeps its height and a message appears in its place.

## ⚠️ Known Issues

- **Empty results can still move the page.** If a filter returns no releases and you then navigate to another page, the page can still jump up to the filter bar. Clicking **✕ Clear** restores the normal list. This is being investigated for a next version.

## 🆕 What's New in v2.2?

Version **2.2** adapts HDEncode Filter Suite to HDEncode's updated layout while keeping the familiar v2.1 appearance.

- 🎬 Updated release and detail-page compatibility, including IMDb rating detection.
- 🌈 Improved SDR, HDR and Dolby Vision detection.
- 📅 Dynamic year options with counts based on the other active filters.
- 📄 Updated MediaInfo parsing for structured sections, audio tracks and subtitles.
- 📍 Improved scrolling to the custom links panel.
- 🎨 Restored v2.1 copy-button styling, colored host dots and dark settings panel.
- 📚 Duplicate-release detection when loading additional pages.
- 💾 Existing saved settings remain compatible.

See the [Releases page](https://github.com/mikeymuis/hdencode-filter-suite/releases) for release information.

## 📜 Changelog

<details>
<summary><strong>Show complete version history (v1.0–v2.2.1)</strong></summary>

### v2.2.1
- Fixed the page jumping back to the filter bar while scrolling on the movie, TV show and TV pack category pages.
- The script no longer restores the scroll position itself, which conflicted with HDEncode's own search and filter.
- The release list now uses `display: flow-root` and `overflow-anchor: none`, so the browser keeps its scroll position when releases are hidden or shown.
- When no releases match, the list keeps its height and shows "No releases match these filters".
- Known issue: navigating to another page after an empty filter result can still jump to the filter bar.

### v2.2
- Updated compatibility with HDEncode's revised release listing and detail-page markup.
- Improved IMDb rating and dynamic-range detection.
- Added fully dynamic year options with matching release counts.
- Updated structured MediaInfo extraction, scroll handling and download panel styling.
- Improved multi-page loading by skipping duplicate releases.

### v2.1
- Fixed IMDb rating extraction after HDEncode changed its markup, using a `★ X.X/10` fallback.
- Added a release year dropdown sorted newest first, with persistence support.

### v2.0
- Added an **Off** option for automatic scrolling.
- Added clipboard confirmation toasts.
- Made DV and HDR filters exclusive when selected individually and combined when both are checked.
- Improved dynamic-range detection for style-tag indicators.

### v1.9
- Added the detail-page **Download Links** panel, grouped by host with colored indicators.
- Added per-link and per-host copy buttons, detail-page scroll settings and auto-copy preferences.
- Added automatic **View links** activation after site verification.

### v1.8
- Adapted to HDEncode's protected download-link form by opening the detail page instead of silently fetching links.
- Updated the NFO viewer for `.minfo-body` with a fallback to older `<pre>` markup.

### v1.7
- Improved Dolby Vision and HDR detection using DOM indicators and release-title fallback.

### v1.6
- Added SDR filtering and conflict handling for SDR versus DV/HDR.

### v1.5
- Added per-filter persistence settings and the inline NFO button.

### v1.4
- Added a Stop button, release-group capitalization handling and category-browsing hints.

### v1.3
- Added full host names, colored indicators and per-host **Copy all**.

### v1.2
- Improved release-group detection and added `.com` and `.ro` domains.

### v1.1
- Added quick download-link tools and clipboard copying.

### v1.0
- Initial release: quality, rating, size and group filters; free-text search; multi-page loading; local persistence.

</details>

---

## ❤️ Why I Built This

I mainly wanted a quicker way to track down specific TV show releases, combining things like release group, Dolby Vision and resolution without browsing every page manually. This started as a personal userscript and grew feature by feature. If it saves you time too, that's exactly why I decided to share it.

## 🤝 Contributing & Feedback

Found a bug after HDEncode changed its layout? Have an idea for a useful filter?

- 🐛 [Report a bug or request a feature](https://github.com/mikeymuis/hdencode-filter-suite/issues)
- ⭐ [Star the repository](https://github.com/mikeymuis/hdencode-filter-suite)

I'm not a professional developer; this script was built with AI assistance. I can't promise an immediate fix, but I do read feedback and try to keep the script useful.

## ☕ Support the Project

Maintaining compatibility takes time. If HDEncode Filter Suite makes browsing easier and you'd like to say thanks, a small donation is appreciated.

[❤️ Donate via PayPal](https://paypal.me/mikeymuis)

## 📄 License

[MIT License](LICENSE) · Free to use, modify and distribute.
