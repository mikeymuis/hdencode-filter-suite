// ==UserScript==
// @name         HDEncode Filter Suite
// @namespace    https://hdencode.org/
// @version      2.2.1
// @description  Filters, search, multi-page loading, MediaInfo and download link tools
// @author       mikeymuis
// @homepage     https://github.com/mikeymuis/hdencode-filter-suite
// @supportURL   https://github.com/mikeymuis/hdencode-filter-suite/issues
// @updateURL    https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/hdencode-filter-suite.user.js
// @downloadURL  https://raw.githubusercontent.com/mikeymuis/hdencode-filter-suite/main/hdencode-filter-suite.user.js
// @match        *://hdencode.org/*
// @match        *://www.hdencode.org/*
// @match        *://hdencode.com/*
// @match        *://www.hdencode.com/*
// @match        *://hdencode.ro/*
// @match        *://www.hdencode.ro/*
// @run-at       document-end
// @grant        none
// ==/UserScript==

(() => {
    "use strict";

    const SCRIPT_ID = "hdencode-filter-suite";
    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
    const SETTINGS_KEY = "hdencodeSettings";
    const FILTER_KEY = "hdencodeFilters";
    const DETAIL_KEY = "hdencodeDetailSettings";

    const FILTER_NAMES = {
        "f-sdr": "SDR",
        "f-dv": "Dolby Vision",
        "f-hdr": "HDR",
        "f-res": "Resolution",
        "f-category": "Content type",
        "f-rating": "Minimum rating",
        "f-minsize": "Min file size",
        "f-maxsize": "Max file size",
        "f-group": "Release group",
        "f-search": "Search text",
        "f-year": "Year",
        "f-pagelimit": "Page limit",
    };

    function loadJSON(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "{}") || {};
        } catch {
            return {};
        }
    }

    function saveJSON(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            /* Storage unavailable */
        }
    }

    function persists(id) {
        const value = loadJSON(SETTINGS_KEY)["persist_" + id];
        return id === "f-pagelimit" ? value === true : value !== false;
    }

    // ─── Release metadata ───────────────────────────────────────────────────

    function releaseTitle(item) {
        return $("h5 a", item)?.textContent.trim() || "";
    }
    function releaseGroup(item) {
        const cleaned = releaseTitle(item).replace(/\s*[–—]\s*[\d.,]+\s*(?:GB|MB)\s*$/i, "");
        return cleaned.includes("-") ? cleaned.split("-").pop().trim() : "";
    }
    function releaseYear(item) {
        return (
            $('a[href*="/release-year/"]', item)
                ?.getAttribute("href")
                ?.match(/release-year\/(\d{4})/)?.[1] || ""
        );
    }
    function releaseResolution(item) {
        return (
            $('a[href*="/quality/"]', item)?.textContent.match(/\b\d{3,4}p\b/i)?.[0] ||
            releaseTitle(item).match(/\b(?:2160|1080|720)p\b/i)?.[0] ||
            ""
        );
    }
    function releaseSize(item) {
        const match = releaseTitle(item).match(/[–—]\s*([\d.,]+)\s*(GB|MB)\b/i);
        return match
            ? Number(match[1].replace(",", ".")) * (match[2].toUpperCase() === "MB" ? 0.001 : 1)
            : null;
    }
    function releaseCategory(item) {
        const tags = $$(".calidad4 a", item)
            .map((a) => a.getAttribute("href") || "")
            .join(" ");
        return tags.includes("tv-packs")
            ? "tv-packs"
            : tags.includes("tv-shows")
              ? "tv-shows"
              : "movies";
    }
    function releaseRating(item) {
        const modern = $(".movie-rating .rating-score", item);
        if (modern) return Number(modern.textContent.trim()) || 0;
        const old = $(".contenido", item)?.textContent.match(/[★⭐]\s*(\d+(?:\.\d+)?)\s*\/\s*10/);
        return old ? Number(old[1]) : 0;
    }
    function releaseRange(item) {
        const title = releaseTitle(item);
        return {
            dv:
                !!$(".dvbutton,.custom-dv-logo", item) ||
                /(?:^|[.\s_-])(?:DV|DoVi|Dolby[.\s_-]?Vision)(?=[.\s_-]|$)/i.test(title),
            hdr:
                !!$(".custom-hdr-logo", item) ||
                item.getElementsByClassName("buttonhdr").length > 0 ||
                /(?:^|[.\s_-])(?:HDR|HDR10\+?|HLG)(?=[.\s_-]|$)/i.test(title),
        };
    }

    // ─── Filters and dynamic facets ─────────────────────────────────────────

    function filterValues() {
        return {
            sdr: $("#f-sdr").checked,
            dv: $("#f-dv").checked,
            hdr: $("#f-hdr").checked,
            res: $("#f-res").value,
            category: $("#f-category").value,
            rating: Number($("#f-rating").value) || 0,
            min: Number($("#f-minsize").value) || 0,
            max: $("#f-maxsize").value === "" ? Infinity : Number($("#f-maxsize").value),
            group: $("#f-group").value.toLowerCase(),
            search: $("#f-search").value.toLowerCase().trim(),
            year: $("#f-year").value,
        };
    }

    function matches(item, f, ignored = "") {
        const range = releaseRange(item);
        if (f.sdr && (range.dv || range.hdr)) return false;
        if (f.dv && !range.dv) return false;
        if (f.hdr && !range.hdr) return false;
        if (f.dv && !f.hdr && range.hdr) return false;
        if (f.hdr && !f.dv && range.dv) return false;
        if (f.res && releaseResolution(item).toLowerCase() !== f.res.toLowerCase()) return false;
        if (f.category && releaseCategory(item) !== f.category) return false;
        if (releaseRating(item) < f.rating) return false;
        const size = releaseSize(item);
        if (size !== null && (size < f.min || size > f.max)) return false;
        if (ignored !== "group" && f.group && releaseGroup(item).toLowerCase() !== f.group) return false;
        if (ignored !== "year" && f.year && releaseYear(item) !== f.year) return false;
        if (f.search && !item.textContent.toLowerCase().includes(f.search)) return false;
        return true;
    }

    function updateOptions(id, entries, placeholder) {
        const select = $("#" + id);
        const previous = select.value;
        const signature = JSON.stringify([placeholder, entries]);

        // Only rebuild the dropdown when its options really changed.
        if (select.dataset.signature !== signature) {
            select.dataset.signature = signature;
            select.replaceChildren(new Option(placeholder, ""));
            for (const [value, label] of entries) select.add(new Option(label, value));

            // Keep a selected facet even when another filter temporarily excludes it.
            if (previous && !entries.some(([value]) => value === previous)) {
                const missing = new Option(previous + " (0)", previous);
                missing.disabled = true;
                select.add(missing);
            }
        }
        select.value = previous;
    }

    function saveFilters() {
        const data = {};
        for (const id of Object.keys(FILTER_NAMES)) {
            if (!persists(id)) continue;
            const el = $("#" + id);
            data[id] = el.type === "checkbox" ? el.checked : el.value;
        }
        saveJSON(FILTER_KEY, data);
    }

    function restoreFilters() {
        const data = loadJSON(FILTER_KEY);
        for (const [id, value] of Object.entries(data)) {
            const el = $("#" + id);
            if (!el || !persists(id)) continue;
            if (el.type === "checkbox") el.checked = !!value;
            else if (el.tagName === "SELECT" && ![...el.options].some((o) => o.value === value)) {
                el.add(new Option(value, value));
                el.value = value;
            } else el.value = value;
        }
    }

    function syncRange() {
        const sdr = $("#f-sdr");
        if (sdr.checked) {
            $("#f-dv").checked = false;
            $("#f-hdr").checked = false;
        }
        for (const id of ["f-dv", "f-hdr"]) {
            const el = $("#" + id);
            el.disabled = sdr.checked;
            el.parentElement.style.opacity = sdr.checked ? ".4" : "1";
        }
    }

    function applyFilters(grid) {
        const f = filterValues();
        const items = $$(".fit.item", grid);
        const years = new Map();
        const groups = new Map();

        // Year facet ignores only its own selection; all other filters count.
        // Group facet ignores only its own selection, including the year filter.
        for (const item of items) {
            const year = releaseYear(item);
            if (year && matches(item, f, "year")) years.set(year, (years.get(year) || 0) + 1);
            if (matches(item, f, "group")) {
                const group = releaseGroup(item);
                if (group) {
                    const key = group.toLowerCase();
                    if (!groups.has(key)) groups.set(key, { name: group, count: 0 });
                    groups.get(key).count++;
                }
            }
        }
        updateOptions(
            "f-year",
            [...years]
                .sort((a, b) => Number(b[0]) - Number(a[0]))
                .map(([year, count]) => [year, `${year} (${count})`]),
            "All years",
        );
        updateOptions(
            "f-group",
            [...groups]
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([key, entry]) => [key, entry.name]),
            "All groups",
        );

        // Re-read in case a now-impossible selection was cleared.
        const effective = filterValues();
        let visible = 0;
        for (const item of items) {
            const show = matches(item, effective);
            const display = show ? "" : "none";
            if (item.style.display !== display) item.style.display = display;
            if (show) visible++;
        }

        // The release list uses floated items, which do not add to their parent's
        // height. With display:flow-root on the list, its height is measured correctly.
        // When nothing matches, keep the list at the height it had with results,
        // so the page does not shrink and the browser does not jump to the filter bar.
        const empty = visible === 0 && items.length > 0;
        if (!empty) {
            grid.dataset.lastHeight = grid.offsetHeight;
            grid.style.minHeight = "";
        } else if (grid.dataset.lastHeight) {
            grid.style.minHeight = grid.dataset.lastHeight + "px";
        }
        let note = $("#fs-empty", grid);
        if (!note) {
            note = document.createElement("div");
            note.id = "fs-empty";
            note.textContent = "No releases match these filters. Try adjusting or clearing them.";
            note.style.cssText =
                "display:none;text-align:center;padding:60px 20px;color:#e06c75;font:15px Arial,sans-serif";
            grid.appendChild(note);
        }
        note.style.display = empty ? "block" : "none";

        $("#f-counter").textContent = visible
            ? `Showing ${visible} / ${items.length} releases`
            : `No results · 0 / ${items.length}`;
        for (const el of $$(`#${SCRIPT_ID}-bar input, #${SCRIPT_ID}-bar select`)) {
            if (el.id === "f-pagelimit" || el.id.startsWith("fs-persist-")) continue;
            el.style.borderColor = (el.type === "checkbox" ? el.checked : !!el.value)
                ? "#00e5ff"
                : "rgba(255,255,255,0.15)";
        }
        saveFilters();
    }

    // ─── Styling, independent of browser defaults ───────────────────────────

    const INPUT_STYLE =
        "background:#161b22;color:#e6edf3;border:1px solid rgba(255,255,255,.15);border-radius:6px;padding:5px 8px;font-size:13px;height:30px;box-sizing:border-box;max-width:100%";
    function selectHTML(id, width, entries) {
        return `<select id="${id}" style="${INPUT_STYLE};width:${width}px">${entries.map(([v, t]) => `<option value="${v}">${t}</option>`).join("")}</select>`;
    }
    function inputHTML(id, placeholder, type = "number", width = 88) {
        return `<input id="${id}" type="${type}" placeholder="${placeholder}" ${type === "number" ? 'min="0" step="any"' : ""} style="${INPUT_STYLE};width:${width}px">`;
    }
    function checkHTML(id, label) {
        return `<label class="fs-check"><input type="checkbox" id="${id}"><span>${label}</span></label>`;
    }

    function injectStyles() {
        if ($("#fs-styles")) return;
        const style = document.createElement("style");
        style.id = "fs-styles";
        style.textContent = `
            #${SCRIPT_ID}-bar {background:#0d1117;color:#e6edf3;padding:14px 18px;border:1px solid #21262d;border-radius:12px;margin:16px 0;box-shadow:0 4px 20px rgba(0,0,0,.4);box-sizing:border-box;width:100%;clear:both;font:13px Arial,sans-serif}
            #${SCRIPT_ID}-bar * {box-sizing:border-box}
            #${SCRIPT_ID}-bar .fs-row {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px}
            #${SCRIPT_ID}-bar .fs-controls {display:flex;align-items:center;gap:8px;flex-wrap:wrap}
            #${SCRIPT_ID}-bar .fs-check {display:inline-flex;align-items:center;gap:4px;white-space:nowrap;cursor:pointer}
            #${SCRIPT_ID}-bar input[type=checkbox],#fs-detail-links-panel input[type=radio] {accent-color:#00e5ff}
            #${SCRIPT_ID}-bar button,.fs-action {font:13px Arial,sans-serif;cursor:pointer;background:#21262d;color:#e6edf3;border:1px solid #444c56;border-radius:6px;padding:5px 12px;min-height:30px;transition:background .2s,border-color .2s}
            #${SCRIPT_ID}-bar button:hover,.fs-action:hover {background:#30363d;border-color:#00e5ff}
            #${SCRIPT_ID}-bar #f-clear {background:transparent;color:#e06c75;border-color:rgba(224,108,117,.35)}
            #${SCRIPT_ID}-bar #f-stop {background:transparent;color:#f59e0b;border-color:rgba(245,158,11,.35)}
            #${SCRIPT_ID}-bar #f-settings-panel {background:#161b22;border:1px solid #21262d;border-radius:8px;padding:10px 12px;margin:10px 0}
            #${SCRIPT_ID}-bar [hidden],#fs-detail-links-panel [hidden] {display:none!important}
            .fs-link-btn,.fs-nfo-btn {font:11px Arial,sans-serif!important;cursor:pointer;margin-left:8px;padding:2px 7px;background:transparent;border:1px solid rgba(0,229,255,.35);border-radius:4px;color:#00e5ff;vertical-align:middle;white-space:nowrap}
            .fs-nfo-btn {color:#a8b8c8;border-color:rgba(168,184,200,.35)}
            .fs-link-btn:hover,.fs-nfo-btn:hover {background:rgba(0,229,255,.08)}
            .fs-nfo-panel {background:#161b22!important;color:#c9d1d9!important;border:1px solid #21262d;border-radius:6px;padding:10px;white-space:pre-wrap;word-break:break-word;max-height:400px;overflow:auto;font:11px/1.6 Consolas,monospace;margin-top:6px}
            #fs-detail-links-panel {background:#0d1117;color:#e6edf3;border:1px solid #21262d;border-radius:10px;padding:14px 16px;margin-bottom:16px;font:13px Arial,sans-serif;overflow-wrap:anywhere}
            #fs-detail-links-panel button,.fs-copy-all-inline,.fs-copy-inline {cursor:pointer;font:12px Arial,sans-serif;color:#e6edf3;background:#21262d;border:1px solid #444c56;border-radius:5px;padding:4px 10px;white-space:nowrap}
            #fs-detail-links-panel button:hover,.fs-copy-all-inline:hover,.fs-copy-inline:hover {border-color:#00e5ff}
            #fs-detail-links-panel .fs-copy-mini {font-size:10px;padding:1px 6px;color:#8b949e;background:transparent;border:1px solid #30363d;border-radius:4px;min-height:0}
            #fs-detail-links-panel .fs-host-dot {display:inline-block;width:8px;height:8px;border-radius:50%;flex-shrink:0}
            #fs-detail-links-panel .fs-host-name {color:#8b949e;font-size:10px;font-weight:600;letter-spacing:.5px;text-transform:uppercase}
            #fs-detail-settings {margin-top:10px;padding:10px 12px;background:#161b22;border:1px solid #21262d;border-radius:8px;color:#c9d1d9;font-size:12px}
            #fs-detail-settings .fs-setting-title {color:#8b949e;font-size:11px;text-transform:uppercase;letter-spacing:.5px;margin-bottom:6px}
            #fs-detail-settings select {background:#0d1117;color:#e6edf3;border:1px solid #30363d;border-radius:5px;padding:4px 8px;font-size:12px}
            #fs-detail-settings label {display:flex;align-items:center;gap:4px;cursor:pointer;margin-bottom:4px}
            /* The list uses floated items, so display:flow-root lets the list contain
               its items and measure its own height. Scroll anchoring is turned off so
               Firefox does not jump when items are hidden. */
            .item_2.items {display:flow-root;overflow-anchor:none}
        `;
        document.head.appendChild(style);
    }

    function createBar() {
        const bar = document.createElement("div");
        bar.id = SCRIPT_ID + "-bar";
        bar.innerHTML = `
            <div class="fs-row" style="margin-bottom:10px">
                <strong style="color:#00e5ff;font-size:14px;letter-spacing:.5px">⚡ HDEncode Filter Suite</strong>
                <div class="fs-controls"><span id="f-counter" style="color:#8b949e;font-size:12px"></span><button id="f-settings-toggle" type="button" title="Advanced settings">⚙️</button></div>
            </div>
            <div id="f-settings-panel" hidden>
                <div style="color:#8b949e;font-size:11px;margin-bottom:8px;text-transform:uppercase;letter-spacing:.5px">Saved filters · uncheck to stop saving a filter between visits</div>
                <div class="fs-controls">${Object.entries(FILTER_NAMES)
                    .map(([id, label]) => checkHTML("fs-persist-" + id, label))
                    .join("")}</div>
            </div>
            <div class="fs-row" style="margin-bottom:8px">
                <div class="fs-controls">
                    ${checkHTML("f-sdr", "SDR")}<span style="height:16px;border-left:1px solid #30363d"></span>
                    ${checkHTML("f-dv", "Dolby Vision")}${checkHTML("f-hdr", "HDR")}
                    ${selectHTML("f-res", 130, [
                        ["", "All resolutions"],
                        ["2160p", "2160p"],
                        ["1080p", "1080p"],
                        ["720p", "720p"],
                    ])}
                    ${inputHTML("f-rating", "Min rating")}${inputHTML("f-minsize", "Min GB")}${inputHTML("f-maxsize", "Max GB")}
                </div>
                ${selectHTML("f-category", 110, [
                    ["", "All"],
                    ["movies", "Movies"],
                    ["tv-shows", "TV Shows"],
                    ["tv-packs", "TV Packs"],
                ])}
            </div>
            <div style="border-top:1px solid #21262d;margin-bottom:8px"></div>
            <div class="fs-row">
                <div class="fs-controls">
                    ${selectHTML("f-group", 150, [["", "All groups"]])}
                    ${inputHTML("f-search", "Search anything...", "text", 180)}
                    ${selectHTML("f-year", 115, [["", "All years"]])}
                </div>
                <div class="fs-controls">
                    <span id="f-load-status" style="color:#8b949e;font-size:12px"></span>
                    ${selectHTML("f-pagelimit", 115, [["all", "All pages"], ...[5, 10, 20, 50, 100].map((n) => [String(n), n + " pages"])])}
                    <button id="f-loadall" type="button">↓ Load pages</button>
                    <button id="f-stop" type="button" hidden>⏹ Stop</button>
                    <span style="height:20px;border-left:1px solid #30363d"></span>
                    <button id="f-clear" type="button">✕ Clear</button>
                </div>
            </div>
            <div id="f-progress-wrap" hidden style="margin-top:10px">
                <progress id="f-progress" value="0" max="100" style="width:100%;accent-color:#00e5ff"></progress>
                <div id="f-progress-label" style="color:#8b949e;font-size:12px"></div>
            </div>
            <div id="f-recommended-hint" hidden style="color:#8b949e;font-size:11px;margin-top:8px">💡 For best results, search or browse a category first before loading pages.</div>
        `;
        return bar;
    }

    // ─── MediaInfo / release buttons ────────────────────────────────────────

    function rowText(row) {
        return `${$(".minfo-key", row)?.textContent.trim() || ""}: ${$(".minfo-value", row)?.textContent.trim() || ""}`;
    }
    function mediaInfoText(doc) {
        const body = $(".minfo-body", doc);
        if (!body) return $(".entry-content pre", doc)?.textContent || "";
        const lines = [];
        const file = $(".minfo-filename", body)?.textContent.trim();
        if (file) lines.push(file, "");
        for (const section of $$(".minfo-section-title", body)) {
            lines.push("", section.textContent.trim());
            const table = section.nextElementSibling;
            if (!table) continue;
            for (const child of table.children) {
                if (child.classList.contains("minfo-audio-block")) {
                    lines.push("Track " + ($(".minfo-audio-title", child)?.textContent.trim() || ""));
                    $$(".minfo-row", child).forEach((row) => lines.push(rowText(row)));
                } else if (child.classList.contains("minfo-row")) lines.push(rowText(child));
                else if (child.classList.contains("minfo-sub"))
                    lines.push("  " + child.textContent.trim());
            }
        }
        return lines.join("\n").trim();
    }

    const nfoCache = new Map();
    function injectReleaseButtons(grid) {
        for (const item of $$(".fit.item", grid)) {
            const heading = $("h5", item);
            const url = $("h5 a", item)?.href;
            if (!heading || !url || $(".fs-link-btn", item)) continue;
            const links = document.createElement("button");
            links.type = "button";
            links.className = "fs-link-btn";
            links.textContent = "🔗 Links";
            links.title = "Open detail page to view download links";
            links.addEventListener("click", (e) => {
                e.preventDefault();
                e.stopPropagation();
                window.open(url, "_blank", "noopener");
            });
            const nfo = document.createElement("button");
            nfo.type = "button";
            nfo.className = "fs-nfo-btn";
            nfo.textContent = "📄 NFO";
            const panel = document.createElement("pre");
            panel.className = "fs-nfo-panel";
            panel.hidden = true;
            nfo.addEventListener("click", async (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!panel.hidden) {
                    panel.hidden = true;
                    return;
                }
                panel.hidden = false;
                panel.textContent = "Loading MediaInfo...";
                if (!nfoCache.has(url)) {
                    try {
                        const response = await fetch(url, { credentials: "same-origin" });
                        if (!response.ok) throw new Error("HTTP " + response.status);
                        nfoCache.set(
                            url,
                            mediaInfoText(
                                new DOMParser().parseFromString(await response.text(), "text/html"),
                            ),
                        );
                    } catch {
                        panel.textContent = "Could not load MediaInfo";
                        return;
                    }
                }
                panel.textContent = nfoCache.get(url) || "No MediaInfo found.";
            });
            heading.append(links, nfo);
            heading.after(panel);
        }
    }

    // ─── Multi-page loading ─────────────────────────────────────────────────

    function pageUrl(page) {
        const url = new URL(location.href);
        url.pathname =
            url.pathname.replace(/\/page\/\d+\/?$/, "/").replace(/\/$/, "") + "/page/" + page + "/";
        return url.href;
    }

    function initListing(grid) {
        injectStyles();
        if ($("#" + SCRIPT_ID + "-bar")) return;
        const bar = createBar();
        grid.before(bar);
        const apply = () => {
            syncRange();
            applyFilters(grid);
        };
        for (const id of Object.keys(FILTER_NAMES)) {
            if (id === "f-pagelimit") continue;
            const el = $("#" + id);
            el.addEventListener("input", apply);
            el.addEventListener("change", apply);
        }
        $("#f-settings-toggle").addEventListener("click", () => {
            $("#f-settings-panel").hidden = !$("#f-settings-panel").hidden;
        });
        for (const id of Object.keys(FILTER_NAMES)) {
            const cb = $("#fs-persist-" + id);
            cb.checked = persists(id);
            cb.addEventListener("change", () => {
                const settings = loadJSON(SETTINGS_KEY);
                settings["persist_" + id] = cb.checked;
                saveJSON(SETTINGS_KEY, settings);
                saveFilters();
            });
        }
        $("#f-clear").addEventListener("click", () => {
            for (const id of Object.keys(FILTER_NAMES)) {
                const el = $("#" + id);
                if (id === "f-pagelimit") {
                    if (!persists(id)) el.value = "all";
                    continue;
                }
                if (el.type === "checkbox") el.checked = false;
                else el.value = "";
            }
            try {
                localStorage.removeItem(FILTER_KEY);
            } catch {
                /* Ignore */
            }
            apply();
        });
        $("#f-recommended-hint").hidden =
            /\/(tag|quality|top-downloads)\//.test(location.pathname) ||
            new URL(location.href).searchParams.has("s");

        const load = $("#f-loadall"),
            stop = $("#f-stop"),
            progress = $("#f-progress");
        let controller = null;
        stop.addEventListener("click", () => controller?.abort());
        load.addEventListener("click", async () => {
            if (controller) return;
            controller = new AbortController();
            const signal = controller.signal;
            load.disabled = true;
            stop.hidden = false;
            $("#f-progress-wrap").hidden = false;
            const selected = $("#f-pagelimit").value;
            const limit = selected === "all" ? Infinity : Number(selected);
            let loaded = 0,
                page = Number(location.pathname.match(/\/page\/(\d+)/)?.[1] || 1) + 1;
            let result = "Done";
            const seen = new Set($$(".fit.item h5 a", grid).map((a) => a.href));
            try {
                while (loaded < limit && !signal.aborted) {
                    const response = await fetch(pageUrl(page), { credentials: "same-origin", signal });
                    if (!response.ok) {
                        result = "HTTP " + response.status;
                        break;
                    }
                    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
                    const items = $$(".item_2.items .fit.item", doc);
                    if (!items.length) {
                        result = "No more pages";
                        break;
                    }
                    const fragment = document.createDocumentFragment();
                    let added = 0;
                    for (const item of items) {
                        const href = $("h5 a", item)?.href;
                        if (!href || seen.has(href)) continue;
                        seen.add(href);
                        const clone = document.importNode(item, true);
                        clone.removeAttribute("style");
                        fragment.appendChild(clone);
                        added++;
                    }
                    if (!added) {
                        result = "No new releases";
                        break;
                    }
                    grid.appendChild(fragment);
                    loaded++;
                    page++;
                    progress.value = Number.isFinite(limit) ? Math.round((100 * loaded) / limit) : 0;
                    $("#f-progress-label").textContent = `${loaded} page(s) loaded`;
                    injectReleaseButtons(grid);
                    applyFilters(grid);
                    await new Promise((resolve) => setTimeout(resolve, 300));
                }
                if (signal.aborted) result = "Stopped";
            } catch (error) {
                result = error.name === "AbortError" ? "Stopped" : "Error: " + error.message;
            } finally {
                controller = null;
                load.disabled = false;
                stop.hidden = true;
                $("#f-progress-wrap").hidden = true;
                $("#f-load-status").textContent = `${loaded} page(s) loaded · ${result}`;
                if (loaded && $("#paginador")) $("#paginador").style.display = "none";
            }
        });

        restoreFilters();
        if (!persists("f-pagelimit")) $("#f-pagelimit").value = "all";
        apply();
        injectReleaseButtons(grid);
        let timer;
        new MutationObserver((mutations) => {
            if (
                !mutations.some((m) =>
                    [...m.addedNodes].some(
                        (n) =>
                            n.nodeType === 1 &&
                            (n.matches?.(".fit.item") || n.querySelector?.(".fit.item")),
                    ),
                )
            )
                return;
            clearTimeout(timer);
            timer = setTimeout(() => {
                injectReleaseButtons(grid);
                applyFilters(grid);
            }, 150);
        }).observe(grid, { childList: true, subtree: true });
    }

    // ─── Detail page: download panel and settings ───────────────────────────

    const HOST_NAMES = {
        rg: "Rapidgator",
        rapidgator: "Rapidgator",
        nf: "Nitroflare",
        nitroflare: "Nitroflare",
        mega: "Mega",
        "1fichier": "1Fichier",
        ul: "Uploadgig",
        uploadgig: "Uploadgig",
        katfile: "Katfile",
        filefox: "Filefox",
    };
    const HOST_COLORS = {
        Rapidgator: "#00b4d8",
        Nitroflare: "#f59e0b",
        Mega: "#e74c3c",
        "1Fichier": "#8b5cf6",
        Uploadgig: "#22c55e",
        Katfile: "#ec4899",
        Filefox: "#f97316",
    };
    function hostName(blockquote) {
        const img = blockquote.previousElementSibling?.querySelector("img");
        const raw = (
            img?.getAttribute("alt") ||
            img
                ?.getAttribute("src")
                ?.split("/")
                .pop()
                ?.replace(/\.[^.]+$/, "") ||
            "Link"
        )
            .toLowerCase()
            .trim();
        return HOST_NAMES[raw] || raw.charAt(0).toUpperCase() + raw.slice(1);
    }
    function toast(message) {
        $("#fs-toast")?.remove();
        const div = document.createElement("div");
        div.id = "fs-toast";
        div.textContent = message;
        div.style.cssText =
            "position:fixed;bottom:32px;right:32px;background:#0d1117;color:#00e5ff;border:2px solid rgba(0,229,255,.6);border-radius:10px;padding:14px 22px;font:600 15px Arial,sans-serif;z-index:999999;box-shadow:0 6px 24px rgba(0,229,255,.15)";
        document.body.appendChild(div);
        setTimeout(() => div.remove(), 2500);
    }
    async function copy(text, button) {
        try {
            await navigator.clipboard.writeText(text);
            toast("✓ Links copied!");
            if (button) {
                const original = button.textContent;
                button.textContent = "✓ Copied";
                button.style.color = "#00e5ff";
                setTimeout(() => {
                    button.textContent = original;
                    button.style.color = "";
                }, 1500);
            }
        } catch {
            toast("Clipboard access failed");
        }
    }
    function blockquotes() {
        return $$(".content-protector-access-form blockquote").filter((b) => $$("a[href]", b).length);
    }

    function initDetail() {
        injectStyles();
        if ($("#fs-detail-links-panel")) return;
        const settings = loadJSON(DETAIL_KEY);
        const target = settings.scrollTarget || "panel";
        let rendered = false;
        let scrollTimers = [];
        const scheduleScroll = (panel) => {
            // HDEncode scrolls to #unlocked after its own load handler. Re-assert the
            // selected target after that handler has run, without scrolling forever.
            scrollTimers.forEach(clearTimeout);
            const scroll = () => {
                if (target === "panel") panel.scrollIntoView({ behavior: "instant", block: "start" });
                else if (target === "links")
                    $("#unlocked")?.scrollIntoView({ behavior: "instant", block: "start" });
                else window.scrollTo({ top: 0, behavior: "instant" });
            };
            scroll();
            for (const delay of [150, 450, 850, 1500]) scrollTimers.push(setTimeout(scroll, delay));
        };

        function render() {
            if (rendered || !blockquotes().length) return;
            rendered = true;
            const grouped = new Map();
            for (const bq of blockquotes()) {
                const host = hostName(bq);
                if (!grouped.has(host)) grouped.set(host, []);
                for (const a of $$("a[href]", bq)) grouped.get(host).push(a.href);
            }
            const panel = document.createElement("section");
            panel.id = "fs-detail-links-panel";
            const header = document.createElement("div");
            header.style.cssText =
                "display:flex;justify-content:space-between;align-items:center;margin-bottom:10px";
            const title = document.createElement("strong");
            title.textContent = "⚡ Download Links";
            title.style.color = "#00e5ff";
            const gear = document.createElement("button");
            gear.type = "button";
            gear.textContent = "⚙️ Settings";
            header.append(title, gear);
            panel.appendChild(header);

            const settingsPanel = document.createElement("div");
            settingsPanel.id = "fs-detail-settings";
            settingsPanel.hidden = true;
            const settingsRow = document.createElement("div");
            settingsRow.style.cssText =
                "display:flex;flex-wrap:wrap;gap:12px 24px;align-items:flex-start";
            const scrollColumn = document.createElement("div");
            const scrollHeading = document.createElement("div");
            scrollHeading.className = "fs-setting-title";
            scrollHeading.textContent = "Scroll to";
            scrollColumn.appendChild(scrollHeading);
            for (const [value, label] of [
                ["panel", "Our panel (top)"],
                ["links", "Download links (bottom)"],
                ["off", "Off"],
            ]) {
                const wrapper = document.createElement("label");
                const radio = document.createElement("input");
                radio.type = "radio";
                radio.name = "fs-scroll";
                radio.value = value;
                radio.checked = target === value;
                radio.addEventListener("change", () => {
                    const data = loadJSON(DETAIL_KEY);
                    data.scrollTarget = value;
                    saveJSON(DETAIL_KEY, data);
                });
                wrapper.append(radio, document.createTextNode(label));
                scrollColumn.appendChild(wrapper);
            }
            const copyColumn = document.createElement("div");
            const copyHeading = document.createElement("div");
            copyHeading.className = "fs-setting-title";
            copyHeading.textContent = "Auto-copy on load";
            const hostSelect = document.createElement("select");
            hostSelect.add(new Option("Off", ""));
            for (const host of grouped.keys()) hostSelect.add(new Option(host, host));
            hostSelect.value = settings.autoCopyHost || "";
            hostSelect.addEventListener("change", () => {
                const data = loadJSON(DETAIL_KEY);
                data.autoCopyHost = hostSelect.value;
                saveJSON(DETAIL_KEY, data);
            });
            copyColumn.append(copyHeading, hostSelect);
            settingsRow.append(scrollColumn, copyColumn);
            settingsPanel.appendChild(settingsRow);
            panel.appendChild(settingsPanel);
            gear.addEventListener("click", () => {
                settingsPanel.hidden = !settingsPanel.hidden;
            });

            for (const [host, urls] of grouped) {
                const section = document.createElement("div");
                section.style.marginBottom = "10px";
                const row = document.createElement("div");
                row.style.cssText = "display:flex;align-items:center;gap:6px;margin-bottom:4px";
                const dot = document.createElement("span");
                dot.className = "fs-host-dot";
                dot.style.backgroundColor = HOST_COLORS[host] || "#8b949e";
                const name = document.createElement("span");
                name.className = "fs-host-name";
                name.textContent = host;
                const all = document.createElement("button");
                all.className = "fs-copy-mini";
                all.textContent = "📋 Copy all";
                all.addEventListener("click", () => copy(urls.join("\n"), all));
                row.append(dot, name, all);
                section.appendChild(row);
                for (const url of urls) {
                    const linkRow = document.createElement("div");
                    linkRow.style.cssText =
                        "display:flex;align-items:center;gap:6px;margin:3px 0;flex-wrap:wrap";
                    const anchor = document.createElement("a");
                    anchor.href = url;
                    anchor.textContent = url;
                    anchor.target = "_blank";
                    anchor.rel = "noopener noreferrer";
                    anchor.style.cssText =
                        "color:#00e5ff;text-decoration:none;word-break:break-all;font-size:12px";
                    const button = document.createElement("button");
                    button.className = "fs-copy-mini";
                    button.textContent = "📋";
                    button.addEventListener("click", () => copy(url, button));
                    linkRow.append(anchor, button);
                    section.appendChild(linkRow);
                }
                panel.appendChild(section);
            }
            $("#single").prepend(panel);

            // Keep the original download section usable and add matching copy buttons.
            for (const bq of blockquotes()) {
                const anchors = $$("a[href]", bq);
                if (
                    anchors.length > 1 &&
                    !bq.previousElementSibling?.classList.contains("fs-copy-all-inline")
                ) {
                    const button = document.createElement("button");
                    button.className = "fs-copy-all-inline";
                    button.textContent = "📋 Copy all";
                    button.addEventListener("click", () =>
                        copy(anchors.map((a) => a.href).join("\n"), button),
                    );
                    bq.before(button);
                }
                for (const a of anchors) {
                    if (a.parentElement.classList.contains("fs-link-row")) continue;
                    const row = document.createElement("div");
                    row.className = "fs-link-row";
                    row.style.cssText =
                        "display:flex;align-items:center;gap:8px;margin:4px 0;flex-wrap:wrap";
                    a.before(row);
                    const button = document.createElement("button");
                    button.className = "fs-copy-inline";
                    button.textContent = "📋 Copy";
                    button.addEventListener("click", () => copy(a.href, button));
                    row.append(button, a);
                }
            }
            if (settings.autoCopyHost && grouped.has(settings.autoCopyHost)) {
                copy(grouped.get(settings.autoCopyHost).join("\n"));
            }
            scheduleScroll(panel);
        }

        if (blockquotes().length) {
            render();
            return;
        }
        const form = $('form[id^="content-protector-access-form"]');
        if (!form) return;
        let clicked = false;
        const poll = setInterval(() => {
            if (!form.isConnected) {
                clearInterval(poll);
                return;
            }
            const button = $('input[type="submit"]', form);
            // Only click after the website itself enables the verified form.
            if (
                !clicked &&
                button &&
                !button.disabled &&
                button.value.trim().toLowerCase() === "view links"
            ) {
                clicked = true;
                clearInterval(poll);
                button.click();
            }
        }, 300);
        setTimeout(() => clearInterval(poll), 60000);
        const observer = new MutationObserver(() => {
            if (blockquotes().length) {
                observer.disconnect();
                render();
            }
        });
        observer.observe($("#single"), { childList: true, subtree: true });
        setTimeout(() => observer.disconnect(), 120000);
    }

    function start() {
        if ($("#single .entry-content")) {
            initDetail();
            return;
        }
        const grid = $(".item_2.items");
        if (grid) {
            initListing(grid);
            return;
        }
        setTimeout(start, 400);
    }
    start();
})();