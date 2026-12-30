# HDEncode Filter Suite

![Version](https://img.shields.io/badge/version-2.2-00e5ff?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-green?style=flat-square)
![Tampermonkey](https://img.shields.io/badge/Tampermonkey-required-orange?style=flat-square)
![Domains](https://img.shields.io/badge/works%20on-hdencode.org%20%7C%20.com%20%7C%20.ro-blue?style=flat-square)

![HDEncode Filter Suite](https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/screenshot.png)

HDEncode is a great source for releases of all kinds, movies, TV shows, TV packs. The site has filters, but I kept missing specific options. I mainly use it to track down specific TV show releases and wanted to combine things like release group, Dolby Vision and resolution in one go. Doing that manually meant scrolling through pages every single time. This script adds the extra filter options I was missing, directly above the release grid.

---

## Features

**Filtering**
- Dolby Vision & HDR: filter releases exclusively by HDR format — checking DV shows only releases with DV but without HDR, checking HDR shows only releases with HDR but without DV, checking both shows only releases that have both formats simultaneously
- SDR: filter to releases without any HDR format — enabling SDR automatically disables the DV and HDR filters
- Resolution: filter by 2160p, 1080p or 720p
- Content type: separate Movies, TV Shows and TV Packs
- Minimum IMDb rating: hide releases below a set rating, using HDEncode’s updated rating display with a fallback for older releases
- File size: set a minimum and/or maximum in GB
- Release group: dynamic dropdown populated from the current results, updates as you filter
- Release year: dynamic dropdown showing years that match your other active filters, with the number of matching releases per year, sorted newest first

**Search & navigation**
- Free-text search across all visible release info
- Multi-page loading: load 5, 10, 20, 50, 100 or all pages in one click, with a live progress bar and duplicate-release detection

**Quality of life**
- Persistent filters: settings are saved to your browser's local storage and restored when you return. No data is sent anywhere.
- No results feedback: a clear message when your filters return zero results
- Active filter highlights: a subtle cyan border shows which filters are currently active
- Quick links: click the "🔗 Links" button on any release to open the detail page in a new tab. The script automatically clicks "View links" once the security check completes. A links panel appears at the top of the page with copy buttons per link and per hoster, including colored host indicators. Copy buttons are also added next to links in the original download section
- NFO viewer: click "📄 NFO" on any release to view media info inline without leaving the page, including video details, multiple audio tracks and subtitles from the updated MediaInfo layout
- Detail page settings: a ⚙️ Settings button in the links panel lets you choose whether to scroll to the panel, to the original download links, or turn auto-scroll off entirely. Improved scroll handling counters HDEncode’s delayed anchor scroll. Configure auto-copy to automatically copy all links from a chosen hoster on page load
- Toast notifications: a subtle notification appears in the bottom-right corner whenever a link is copied, so you always get confirmation regardless of where you are on the page

---

## Example

Want only 2160p Dolby Vision movies with an IMDb rating of 8 or higher and under 50 GB? Check Dolby Vision, select 2160p, set Min rating to 8, Max GB to 50 and select Movies. Hit Load pages to pull in more results and let the filters do the rest.

---

## Installation

### Requirements

Requires a userscript manager. The following are supported:

| Manager | Browser |
|---|---|
| [Tampermonkey](https://www.tampermonkey.net/) | Chrome, Firefox, Edge, Safari, Opera, Brave |
| [Violentmonkey](https://violentmonkey.github.io/) | Firefox, Edge, Brave, Opera, Vivaldi |
| [Greasemonkey](https://www.greasespot.net/) | Firefox |
| Other Greasemonkey-compatible managers | varies |

Tampermonkey is recommended and the most widely tested. Note that Violentmonkey is currently not supported on Chrome due to a technical limitation — Brave is a good alternative for Chromium users who prefer Violentmonkey.

The script is fully open-source so you can read every line of code before installing.

### Install

1. Make sure a userscript manager is installed and enabled in your browser
2. Click the link below and your userscript manager will detect it automatically:

   **[Install HDEncode Filter Suite](https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/hdencode-filter-suite.user.js)**

3. Click **Install** in the dialog
4. Navigate to [HDEncode.org](https://hdencode.org) and the filter bar will appear automatically above the release grid

Updates are delivered automatically via your userscript manager whenever a new version is released.

#### Tampermonkey
1. Install the [Tampermonkey](https://www.tampermonkey.net/) extension
2. Click the install link above
3. Tampermonkey will detect the script automatically
4. Click **Install**

#### Violentmonkey
1. Install the [Violentmonkey](https://violentmonkey.github.io/) extension
2. Click the install link above
3. Confirm installation in the dialog

#### Greasemonkey / other managers
1. Install your preferred userscript manager
2. Click the install link above
3. If the manager detects `.user.js` automatically, approve the install
4. If it does not, create a new script manually and paste in the script contents

---

## Usage

The filter bar appears at the top of the release grid on any HDEncode page.

### Row 1: Quality & content filters

| Control | Description |
|---|---|
| SDR | Show only releases without Dolby Vision or HDR — disables DV and HDR checkboxes when active |
| Dolby Vision | Show only releases with exclusively Dolby Vision (no HDR) |
| HDR | Show only releases with exclusively HDR (no Dolby Vision) |
| Dolby Vision + HDR | Check both to show releases that have both formats simultaneously |
| All resolutions | Filter by 2160p, 1080p or 720p |
| Min rating | Hide releases below this IMDb rating |
| Min GB / Max GB | Filter by file size |
| All / Movies / TV Shows / TV Packs | Filter by content type |

### Row 2: Search, groups, year & loading

| Control | Description |
|---|---|
| All groups | Filter by release group, populated dynamically from current results |
| Search anything | Free-text search across all release info |
| All years | Filter by release year — shows only years matching the other active filters, with release counts, sorted newest first |
| All pages | Choose how many additional pages to load — can optionally be saved via ⚙️ settings |
| ↓ Load pages | Fetch additional pages into the current view with a live progress bar |
| ✕ Clear | Reset all filters and restore the full list |

### Detail page

When you click "🔗 Links" on any release, the detail page opens in a new tab. The script automatically clicks "View links" once the security check completes — no manual interaction needed.

Once the links are available, two things happen:

**⚡ Download Links panel**
A links panel is injected at the top of the page, above the poster and description. It shows all download links grouped by hoster, each with a colored dot indicator (for example cyan for Rapidgator and amber for Nitroflare). From here you can:
- Click any link to open it directly
- Click "📋" next to a link to copy it to your clipboard
- Click "📋 Copy all" next to a hoster name to copy all parts at once
- A toast notification confirms every copy action in the bottom-right corner

**Copy buttons in the original section**
Copy buttons are also injected next to every link in the original download section further down the page, so you can copy from there too without scrolling back up.

**⚙️ Settings**
The Settings button in the links panel opens a compact dark options panel with two settings, both saved between visits:

| Setting | Options |
|---|---|
| Scroll to | Our panel (top) — scrolls to the links panel at the top of the page, correcting delayed site scrolling |
| | Download links (bottom) — scrolls to the original download section |
| | Off — page stays at the top, no automatic scrolling |
| Auto-copy on load | Off, or choose a hoster (e.g. Rapidgator) to automatically copy all links from that hoster when the page loads |

---

- Active filters are highlighted with a cyan border so you always know what's active
- The release group dropdown only shows groups that match your other active filters
- Release group and year options adapt to other active filters; unavailable options are not offered as valid choices
- Multi-page loading fetches pages sequentially with a small delay between requests and skips duplicate releases
- Filter settings are saved in your browser's local storage automatically and restored when you return. Nothing is collected or shared.

---

## Compatibility

Designed for Tampermonkey and Greasemonkey-compatible userscript managers. The v2.2 changes have been checked against HDEncode HTML samples; live browser behavior may vary and should be tested after updating.

Works on all HDEncode pages including category pages, search results and tag pages. Supports all three official domains: hdencode.org, hdencode.com and hdencode.ro.

---

## Persistence

Filter settings are saved to your browser's local storage and restored automatically when you return. Nothing is sent anywhere.

By default, all filters are saved between visits. You can customise this via the ⚙️ settings panel in the filter bar — uncheck any filter to stop saving it.

Saved by default:
- SDR, Dolby Vision, HDR, resolution, content type
- Minimum IMDb rating, file size limits
- Release group and release year selections
- Search text

Not saved by default (can be enabled via ⚙️):
- Page limit — unchecked by default, so it always resets to "All pages" on a new visit

Nothing is uploaded or shared.

---

## Contributing

Bug reports and suggestions are welcome via [GitHub Issues](https://github.com/mikeymuis/hdencode-filter-suite/issues). I'm not a developer myself, this script was built with AI assistance, so I can't promise a quick turnaround but I read everything and will do my best.

---

## Support the project

This project takes time to maintain and keep up to date. If it saves you time and you'd like to say thanks, a small donation is always appreciated!

[![Donate via PayPal](https://img.shields.io/badge/Donate-PayPal-0070ba?logo=paypal&logoColor=white)](https://paypal.me/mikeymuis)

---

## Changelog

### v2.2
- Updated compatibility with HDEncode's revised release listing and detail-page layout
- Improved IMDb rating detection using the new `.movie-rating .rating-score` markup, with fallback support for older ratings
- Improved SDR, Dolby Vision and HDR detection using updated page indicators and release titles
- Positioned the filter bar directly above the release grid
- Made the release year dropdown fully dynamic: only years matching the other active filters are listed, with release counts (e.g. `2025 (18)`), sorted newest first
- Updated the NFO viewer for structured MediaInfo sections, including multiple audio tracks and subtitles
- Improved the **Our panel (top)** scroll option to counter HDEncode's delayed scroll to `#unlocked`
- Restored the original v2.1 look for **Copy** and **Copy all** buttons, colored hoster dots and the compact dark detail-page settings panel
- Improved multi-page loading by skipping duplicate releases
- Kept existing filter persistence and detail-page preferences compatible with v2.1

### v2.1
- Fixed IMDb rating filter — HDEncode moved the rating from a dedicated element to the release description text; it is now read from there using a `★ X.X/10` pattern
- Added release year filter — a dynamic dropdown in Row 2 (after Search) shows all years present in the current results, sorted newest first. Updates automatically when more pages are loaded
- Year filter is saved between visits via the ⚙️ persistence settings

### v2.0
- Added "Off" option to the scroll setting in ⚙️ Settings — page stays at the top after links load, including suppressing HDEncode's own anchor scroll to `#unlocked`
- Toast notifications: a prominent popup appears in the bottom-right corner whenever a link is copied, confirming the action regardless of scroll position. Works for all copy buttons: individual links, "Copy all" per hoster, and auto-copy on load
- Fixed DV and HDR filters to be fully exclusive: checking DV shows only releases with DV but without HDR, checking HDR shows only releases with HDR but without DV, checking both shows only releases that have both formats simultaneously
- Improved DV and HDR detection reliability by using `getElementsByClassName` for `<style>` tag indicators

### v1.9
- "🔗 Links" button opens the detail page in a new tab and automatically clicks "View links" once Cloudflare Turnstile and ALTCHA complete — no manual interaction needed
- A links panel is injected at the top of the detail page with links grouped per hoster, colored dot indicators, "📋 Copy all" per hoster and "📋" per individual link
- Copy buttons injected next to every link in the original download section, and "📋 Copy all" next to the hoster image for multi-part releases
- ⚙️ Settings button in the links panel with two options saved between visits: scroll target (our panel at top or original links at bottom) and auto-copy (automatically copy all links from a chosen hoster on page load)
- Fixed DV and HDR filters to work independently and additively: checking DV shows releases with DV regardless of HDR, checking HDR shows releases with HDR regardless of DV, checking both shows only releases that have both formats
- Works on both old-style pages (links already visible) and new-style pages (Turnstile/ALTCHA protected)

### v1.8
- HDEncode added Cloudflare Turnstile and ALTCHA bot protection to the download links form, making it impossible to fetch links silently via script
- "🔗 Links" button now opens the detail page in a new tab instead — one click to get there, then click "View links" on the page itself
- "📄 NFO" button updated to support HDEncode's new media info markup (`.minfo-body` with structured divs), with fallback to the old `<pre>` format for older releases
- Inline link panel and copy buttons removed as they no longer function

### v1.7
- Fixed Dolby Vision and HDR detection after HDEncode updated their site markup
- Detection now relies on dedicated DOM indicator elements (`.dvbutton`, `.buttonhdr`) which are always present regardless of how the release title is written
- Title text parsing kept as fallback in case markup changes again

### v1.6
- Added SDR filter checkbox — shows only releases without Dolby Vision or HDR
- Enabling SDR automatically disables and greys out the DV and HDR checkboxes to prevent conflicting filter states
- Conflicting saved state (e.g. SDR + HDR both saved) is resolved automatically on load — SDR wins

### v1.5
- Added ⚙️ settings panel via a gear icon in the filter bar header
- Users can now choose per filter whether it is saved between visits — all filters are saved by default
- Settings preferences are stored separately from filter values and are never cleared by the Clear button
- Added "📄 NFO" button next to the existing "🔗 Links" button on every release
- Clicking it shows the full media info (codec, resolution, audio tracks, subtitles) in a scrollable panel inline
- No extra network request — the NFO is extracted from the same detail page fetch that powers the links panel
- Both panels are independent: open one, the other, or both at the same time

### v1.4
- Added stop button to cancel page loading mid-way
- Release group dropdown now picks the most common capitalisation when the same group appears with different casing (e.g. ETHEL vs Ethel)
- Added a subtle hint on pages without a category context, suggesting to search or browse a category first before loading pages

### v1.3
- Download link panel now shows hoster names in full (e.g. "rg" → "Rapidgator") with a colored indicator per hoster
- Added "Copy all" button per hoster to copy all parts in one click, useful for multi-part releases
- Copy individual links still available per link

### v1.2
- Fixed release group dropdown showing incorrect values after the quick links button was added
- Added support for hdencode.com and hdencode.ro in addition to hdencode.org

### v1.1
- Quick links: click "🔗 Links" on any release to fetch and display download links directly on the page, no need to navigate to the detail page
- Copy any link to clipboard with a single click

### v1.0
- Initial release
- Filtering by Dolby Vision, HDR, resolution, content type, IMDb rating, file size and release group
- Free-text search
- Multi-page loading with live progress bar
- Persistent filters via local storage

---

## License

[MIT License](LICENSE) - free to use, modify and distribute.
