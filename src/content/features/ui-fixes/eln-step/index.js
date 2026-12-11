// eln-step/index.js — ‹ › beside an ELN entry's "ID: …" that open the
// author's previous / next entry by creation date, within the projects
// ticked in CDD's left sidebar.
//
// Only on your own entries. Nothing is fetched until the pointer reaches
// (or focus lands on) an arrow; then both neighbours are looked up through
// CDD's entries list, a few days' worth at a time (see model.js), and kept
// in sessionStorage for a few minutes so flipping back and forth is instant.
//
// Page DOM (CDD, verified 2026-12-11, vault 1000000109):
//   <span data-autotest-id="entry-identifier">ID: IDEMO-MDX-0014</span>
//   div.wrapper-class[data-eln-entry-props] — JSON with eln_entry
//   {id, user_id, created_at, …} and active_user_id.
// The arrows go INSIDE the identifier span (its parent is a column flexbox,
// a sibling would stack). They hold no text — the glyph is CSS — so the
// span's textContent, which readElnEntryId parses, is unchanged.

import { isElnEntryPage } from "../../../../shared/page-detection.js";
import { initElnStep, isElnStepEnabled, onElnStepChanged } from "../../../../shared/eln-step-flag.js";
import { SELECTORS } from "../../../selectors.js";
import { watchDocument } from "../../../utils/dom.js";
import {
    PAGE_SIZE,
    WINDOWS_DAYS,
    arrowTitle,
    createdRange,
    entriesQuery,
    pickNeighbour,
    summarise,
} from "./model.js";

const ARROW_CLASS = "cdd-eln-step";
const STYLE_ID = "cdd-eln-step-style";
const CACHE_PREFIX = "cddElnStep:";
const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_PAGES = 10;

const ENTRY_PATH = /^\/vaults\/(\d+)\/eln\/entries\/(\d+)/;

/** @type {{key: string, info: any} | null} */
let entryInfoCache = null;
/** @type {Map<string, Promise<any>>} */
const lookups = new Map();

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
        .${ARROW_CLASS} { display: inline-flex; align-items: center; justify-content: center;
            box-sizing: border-box; width: 26px; height: 26px; margin: 0 8px;
            vertical-align: middle; border: 1.5px solid currentColor; border-radius: 6px;
            cursor: pointer; color: inherit; text-decoration: none; user-select: none;
            font-size: 22px; font-weight: 700; line-height: 1; }
        .${ARROW_CLASS}:hover, .${ARROW_CLASS}:focus-visible { color: #fff;
            background: #1565c0; border-color: #1565c0; text-decoration: none; outline: none; }
        .${ARROW_CLASS}[data-dir="prev"]::before { content: "\\2039"; margin-top: -3px; }
        .${ARROW_CLASS}[data-dir="next"]::before { content: "\\203A"; margin-top: -3px; }
        .${ARROW_CLASS}[data-state="loading"] { cursor: progress; }
        .${ARROW_CLASS}[data-state="none"] { opacity: 0.25; cursor: default; }
        .${ARROW_CLASS}[data-state="none"]:hover { color: inherit; background: none;
            border-color: currentColor; }
    `;
    document.head.appendChild(style);
}

// The current entry's id, author, creation time and the logged-in user,
// from the entry's own props. Parsed once per entry.
function readEntryInfo() {
    const m = ENTRY_PATH.exec(location.pathname);
    if (!m) return null;
    const key = `${m[1]}:${m[2]}`;
    if (entryInfoCache?.key === key) return entryInfoCache.info;
    const holder = document.querySelector("[data-eln-entry-props]");
    if (!holder) return null;
    let info = null;
    try {
        const props = JSON.parse(holder.getAttribute("data-eln-entry-props") || "");
        const entry = props?.eln_entry;
        if (entry && Number(entry.id) === Number(m[2]) && entry.created_at) {
            info = {
                vaultId: m[1],
                id: Number(entry.id),
                created_at: entry.created_at,
                authorId: Number(entry.user_id),
                isMine: Number(entry.user_id) === Number(props.active_user_id),
            };
        }
    } catch {
        info = null;
    }
    // Not cached while the props are not there yet — ask again next scan.
    if (info) entryInfoCache = { key, info };
    return info;
}

function cacheKey(info) {
    return `${CACHE_PREFIX}${info.vaultId}:${info.id}`;
}

function readCache(info) {
    try {
        const raw = JSON.parse(sessionStorage.getItem(cacheKey(info)) || "null");
        if (raw && Date.now() - raw.at < CACHE_TTL_MS) return raw;
    } catch {
        /* ignore */
    }
    return null;
}

function writeCache(info, result) {
    try {
        sessionStorage.setItem(cacheKey(info), JSON.stringify({ ...result, at: Date.now() }));
    } catch {
        /* storage full or blocked — just no cache */
    }
}

async function fetchEntries(info, range) {
    const all = [];
    for (let page = 0; page < MAX_PAGES; page++) {
        const url = `/vaults/${info.vaultId}/eln/entries?${entriesQuery({ authorId: info.authorId, ...range, page })}`;
        const res = await fetch(url, { credentials: "same-origin", headers: { Accept: "application/json" } });
        if (!res.ok) throw new Error(`ELN entries ${res.status}`);
        const json = await res.json();
        const rows = Array.isArray(json?.eln_entries) ? json.eln_entries : [];
        all.push(...rows);
        if (rows.length < PAGE_SIZE || all.length >= Number(json?.count ?? 0)) break;
    }
    return all;
}

async function findNeighbour(info, direction) {
    let searched = 0;
    for (const days of WINDOWS_DAYS) {
        const entries = await fetchEntries(info, createdRange(direction, info.created_at, days, searched));
        const hit = pickNeighbour(entries, info, direction);
        if (hit) return summarise(hit);
        searched = days ?? searched;
    }
    return null;
}

/** Both neighbours, once per entry per page view (and sessionStorage). */
function lookup(info) {
    const key = cacheKey(info);
    const cached = readCache(info);
    if (cached) return Promise.resolve(cached);
    if (!lookups.has(key)) {
        const p = Promise.all([findNeighbour(info, "prev"), findNeighbour(info, "next")])
            .then(([prev, next]) => {
                const result = { prev, next };
                writeCache(info, result);
                return result;
            })
            .catch((err) => {
                lookups.delete(key);
                throw err;
            });
        lookups.set(key, p);
    }
    return lookups.get(key);
}

/** @returns {HTMLAnchorElement[]} */
function arrows() {
    return /** @type {HTMLAnchorElement[]} */ ([...document.querySelectorAll(`a.${ARROW_CLASS}`)]);
}

function hrefFor(info, neighbour) {
    return `/vaults/${info.vaultId}/eln/entries/${neighbour.id}`;
}

function applyResult(info, result) {
    for (const a of arrows()) {
        const dir = /** @type {"prev"|"next"} */ (a.getAttribute("data-dir"));
        const neighbour = result[dir];
        a.title = arrowTitle(dir, neighbour);
        if (neighbour) {
            a.setAttribute("href", hrefFor(info, neighbour));
            a.setAttribute("data-state", "ready");
            a.removeAttribute("aria-disabled");
        } else {
            a.removeAttribute("href");
            a.setAttribute("data-state", "none");
            a.setAttribute("aria-disabled", "true");
        }
    }
}

function prefetch(info) {
    const pending = [...document.querySelectorAll(`.${ARROW_CLASS}:not([data-state])`)];
    if (!pending.length) return;
    for (const a of pending) a.setAttribute("data-state", "loading");
    lookup(info)
        .then((result) => applyResult(info, result))
        .catch((err) => {
            console.warn("[CDD Stoich Tools] ELN previous/next lookup failed", err);
            for (const a of arrows()) {
                a.removeAttribute("data-state");
                a.title = "Could not look up your entries — try again";
            }
        });
}

function onArrowClick(event, info) {
    const a = /** @type {HTMLAnchorElement} */ (event.currentTarget);
    if (a.getAttribute("href")) return; // ready: the browser follows the link (ctrl-click → new tab)
    event.preventDefault();
    if (a.getAttribute("data-state") === "none") return;
    const dir = /** @type {"prev"|"next"} */ (a.getAttribute("data-dir"));
    const newTab = event.ctrlKey || event.metaKey || event.button === 1;
    prefetch(info);
    lookup(info)
        .then((result) => {
            const neighbour = result[dir];
            if (!neighbour) return;
            if (newTab) window.open(hrefFor(info, neighbour), "_blank");
            else location.assign(hrefFor(info, neighbour));
        })
        .catch(() => {
            /* reported by prefetch */
        });
}

function makeArrow(dir, info) {
    const a = document.createElement("a");
    a.className = ARROW_CLASS;
    a.setAttribute("data-dir", dir);
    a.setAttribute("role", "link");
    a.setAttribute("tabindex", "0");
    a.setAttribute("aria-label", dir === "next" ? "Next entry" : "Previous entry");
    a.title = arrowTitle(dir, undefined);
    a.addEventListener("pointerenter", () => prefetch(info));
    a.addEventListener("focus", () => prefetch(info));
    a.addEventListener("click", (e) => onArrowClick(e, info));
    a.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !a.getAttribute("href")) onArrowClick(e, info);
    });
    return a;
}

function removeArrows() {
    for (const a of document.querySelectorAll(`.${ARROW_CLASS}`)) a.remove();
}

function check() {
    if (!isElnStepEnabled() || !isElnEntryPage()) {
        removeArrows();
        return;
    }
    const span = document.querySelector(SELECTORS.entryIdentifier);
    if (!span || span.querySelector(`.${ARROW_CLASS}`)) return;
    const info = readEntryInfo();
    if (!info?.isMine) return;

    ensureStyle();
    span.prepend(makeArrow("prev", info));
    span.append(makeArrow("next", info));

    // Already looked up in this session: show the targets straight away.
    const cached = readCache(info);
    if (cached) applyResult(info, cached);
}

export function initElnStepArrows() {
    initElnStep().then(check);
    onElnStepChanged(check);
    watchDocument(check);
}
