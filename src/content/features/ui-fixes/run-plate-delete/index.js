// content/features/ui-fixes/run-plate-delete/index.js
//
// Tick boxes in a run's plates table (Data Summary, #run-plates) and one
// "Delete N selected" for them: CDD's own Delete link takes one plate's
// readouts out of the run and asks every time.
//
// Every plate row with a Delete link gets a box before it, and the header one
// that ticks every plate shown. When the run has more plates than the page
// shows, the bar offers the rest too; they are read from CDD's own pages
// (<run>?page[plates]=N).
//
// The table is a CDD bigDataTable — four clones of one table, see
// run-readout-filter — so the selection is kept by plate id, painted onto
// every clone, and the clones are rebuilt after boxes go into .cells.
//
// The deleting, and the guard that keeps it from ever deleting the run:
// model.js. The page is reloaded afterwards so the counts and the protocol
// averages are CDD's again.

import { EVENTS, EVENT_SOURCE } from "../../../../shared/event-types.js";
import { watchDocument } from "../../../utils/dom.js";
import { deletePlates, nameSummary, plateIdOfRow, runPathOf, totalPlates } from "./model.js";

const LOG_PREFIX = "[CDD run plate delete]";

const STYLE_ID = "cdd-plate-delete-style";
const BAR_CLASS = "cdd-plate-delete";
const CHECK_CLASS = "cdd-plate-select";
const ALL_CLASS = "cdd-plate-select-all";

const ROOT_ID = "run-plates";
const ROW_SELECTOR = 'tr[id^="plate_"]';
const DELETE_LINK_SELECTOR = 'a[id^="delete_link_plate_"]';
// What CDD's own inline script passes to setupBigDataTable('run-plates', …).
const REBUILD_OPTIONS = { fixedRowHeaders: true, fixedRowHeaderCount: 2 };

// Far more pages than a run has; only there so a walk cannot go on for ever.
const MAX_PAGES = 200;

let started = false;

/** @type {WeakMap<Element, ReturnType<typeof newState>>} */
const states = new WeakMap();

function newState() {
    return {
        /** @type {Map<string, { id: string, name: string, href: string }>} ticked plates, by plate id */
        selected: new Map(),
        /** @type {HTMLElement | null} */
        bar: null,
        // What the bar shows now, so a sync with nothing new leaves it alone.
        shown: "",
        mode: /** @type {"idle" | "confirming" | "loading" | "deleting"} */ ("idle"),
        note: "",
        noteIsError: false,
        // Bumped on every tick: a page walk that comes back late is dropped.
        token: 0,
    };
}

function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
        .${BAR_CLASS} {
            display: flex;
            align-items: center;
            flex-wrap: wrap;
            gap: 8px;
            margin: 4px 0 8px;
            font-size: 12px;
        }

        .${BAR_CLASS}:empty { display: none; }

        .${BAR_CLASS} button {
            padding: 2px 8px;
            font-size: 12px;
            cursor: pointer;
        }

        .${BAR_CLASS} .is-danger {
            color: #b00020;
            font-weight: 600;
        }

        .${BAR_CLASS} .is-note { color: #555; }
        .${BAR_CLASS} .is-error { color: #b00020; }

        #${ROOT_ID} input.${CHECK_CLASS},
        #${ROOT_ID} input.${ALL_CLASS} {
            margin: 0 6px 0 0;
            vertical-align: middle;
        }
    `;
    document.head.appendChild(style);
}

/* ------------------------------------------------------------------ *
 * The table
 * ------------------------------------------------------------------ */

function mainTable(root) {
    return root.querySelector(".cells table") || root.querySelector("table");
}

// A plate row CDD lets this user delete; null for one without a Delete link.
function readPlate(row) {
    const id = plateIdOfRow(row.id);
    const link = row.querySelector(DELETE_LINK_SELECTOR);
    if (!id || !link) return null;
    const name = row.querySelector('a[href*="/plates/"]')?.textContent.trim() || `plate ${id}`;
    return { id, name, href: link.getAttribute("href") || "" };
}

function platesIn(table) {
    return table ? [...table.querySelectorAll(ROW_SELECTOR)].map(readPlate).filter(Boolean) : [];
}

function shownPlates(root) {
    return platesIn(mainTable(root));
}

function headerRow(table) {
    const row = table.tHead?.rows[0] || table.rows[0];
    return row && !plateIdOfRow(row.id) ? row : null;
}

function runTotal(root) {
    const table = mainTable(root);
    const header = table && headerRow(table);
    // Only the plate column's own sort link: the readout columns carry the
    // protocol's "(n = 24 plates)".
    const link = header?.cells[1]?.querySelector("a");
    return link ? totalPlates(link.textContent) : null;
}

function box(className, title) {
    const input = document.createElement("input");
    input.type = "checkbox";
    input.className = className;
    input.title = title;
    return input;
}

// Add the boxes CDD's rows and header rows lack. True when the .cells table
// changed, which is when the clones need rebuilding to the new widths.
function ensureBoxes(root) {
    let cellsChanged = false;

    for (const row of root.querySelectorAll(ROW_SELECTOR)) {
        const link = row.cells[0]?.querySelector(DELETE_LINK_SELECTOR);
        const id = plateIdOfRow(row.id);
        if (!link || !id || row.cells[0].querySelector(`.${CHECK_CLASS}`)) continue;
        const input = box(CHECK_CLASS, "Select for Delete selected");
        input.dataset.plateId = id;
        link.before(input);
        if (row.closest(".cells")) cellsChanged = true;
    }

    for (const table of root.querySelectorAll("table")) {
        const cell = headerRow(table)?.cells[0];
        if (!cell || cell.querySelector(`.${ALL_CLASS}`)) continue;
        if (!table.querySelector(`.${CHECK_CLASS}`)) continue; // nothing here to tick
        cell.prepend(box(ALL_CLASS, "Select every plate shown"));
        if (table.closest(".cells")) cellsChanged = true;
    }

    return cellsChanged;
}

function rebuild() {
    window.postMessage(
        { source: EVENT_SOURCE, type: EVENTS.BIG_DATA_TABLE_REBUILD, payload: { id: ROOT_ID, options: REBUILD_OPTIONS } },
        "*",
    );
}

function paint(root, state) {
    for (const input of root.querySelectorAll(`.${CHECK_CLASS}`)) {
        input.checked = state.selected.has(input.dataset.plateId);
    }
    const shown = shownPlates(root);
    const all = shown.length > 0 && shown.every((plate) => state.selected.has(plate.id));
    const some = state.selected.size > 0;
    for (const input of root.querySelectorAll(`.${ALL_CLASS}`)) {
        input.checked = all;
        input.indeterminate = some && !all;
    }
}

// A change on any box, in any clone → the new selection.
function onBoxChange(root, state, target) {
    const shown = shownPlates(root);
    if (target.classList.contains(ALL_CLASS)) {
        // Unticking takes the plates of the other pages with it: there is no
        // other box for them.
        if (!target.checked) state.selected.clear();
        else for (const plate of shown) state.selected.set(plate.id, plate);
    } else if (target.classList.contains(CHECK_CLASS)) {
        const id = target.dataset.plateId;
        const plate = shown.find((p) => p.id === id);
        if (target.checked && plate) state.selected.set(id, plate);
        else state.selected.delete(id);
    } else {
        return;
    }
    state.token += 1;
    state.note = "";
    state.noteIsError = false;
    if (state.mode !== "deleting") state.mode = "idle";
}

/* ------------------------------------------------------------------ *
 * The plates of the other pages
 * ------------------------------------------------------------------ */

async function fetchPagePlates(runPath, page) {
    const response = await fetch(`${runPath}?${encodeURIComponent("page[plates]")}=${page}`, { credentials: "include" });
    if (!response.ok) throw new Error(`page ${page}: HTTP ${response.status}`);
    const doc = new DOMParser().parseFromString(await response.text(), "text/html");
    const root = doc.getElementById(ROOT_ID);
    if (!root) throw new Error(`page ${page}: no plates table`);
    return platesIn(mainTable(root));
}

// Every plate of the run, walking CDD's pages from the first: all of them
// asked the same way, so no plate falls between two pages.
async function loadAllPlates(runPath, total) {
    const found = new Map();
    for (let page = 1; page <= MAX_PAGES && found.size < total; page += 1) {
        let fresh = 0;
        for (const plate of await fetchPagePlates(runPath, page)) {
            if (found.has(plate.id)) continue;
            found.set(plate.id, plate);
            fresh += 1;
        }
        if (!fresh) break;
    }
    if (found.size !== total) throw new Error(`found ${found.size} of ${total} plates`);
    return found;
}

async function selectAllInRun(root, state, runPath, total) {
    const token = state.token;
    state.mode = "loading";
    renderBar(root, state);

    let found;
    try {
        found = await loadAllPlates(runPath, total);
    } catch (error) {
        if (token !== state.token) return;
        state.mode = "idle";
        state.note = "Could not read every plate of the run — only this page is selected";
        state.noteIsError = true;
        renderBar(root, state);
        throw error;
    }
    if (token !== state.token) return;

    for (const [id, plate] of found) state.selected.set(id, plate);
    state.mode = "idle";
    state.note = `All ${total} plates of this run are selected`;
    state.noteIsError = false;
    paint(root, state);
    renderBar(root, state);
}

/* ------------------------------------------------------------------ *
 * The bar
 * ------------------------------------------------------------------ */

function span(text, className) {
    const el = document.createElement("span");
    el.textContent = text;
    if (className) el.className = className;
    return el;
}

function button(text, className, onClick) {
    const el = document.createElement("button");
    el.type = "button";
    el.textContent = text;
    if (className) el.className = className;
    el.addEventListener("click", onClick);
    return el;
}

function csrfToken() {
    return document.querySelector('meta[name="csrf-token"]')?.getAttribute("content") || "";
}

function plural(count) {
    return `${count} ${count === 1 ? "plate" : "plates"}`;
}

function renderBar(root, state) {
    const bar = state.bar;
    if (!bar || state.mode === "deleting") return;

    const runPath = runPathOf(location.pathname);
    const shown = shownPlates(root);
    const total = runTotal(root);
    const count = state.selected.size;
    const allShown = shown.length > 0 && shown.every((plate) => state.selected.has(plate.id));
    const offerAll = !!runPath && allShown && total !== null && total > shown.length && count < total;

    const key = [state.mode, count, offerAll, total, state.note, state.noteIsError].join("|");
    if (key === state.shown) return;
    state.shown = key;
    bar.replaceChildren();

    if (state.mode === "loading") {
        bar.append(span("Reading the run's plates…", "is-note"));
        return;
    }

    if (state.mode === "confirming") {
        const plates = [...state.selected.values()];
        const question = span(
            `Delete all readouts of ${plural(plates.length)} from this run? ${nameSummary(plates.map((p) => p.name))}`,
            "is-danger",
        );
        question.title = plates.map((p) => p.name).join("\n");
        bar.append(
            question,
            button(`Delete ${plural(plates.length)}`, "is-danger", () => {
                runDelete(root, state, plates, runPath).catch((err) => console.warn(LOG_PREFIX, err));
            }),
            button("Cancel", "", () => {
                state.mode = "idle";
                renderBar(root, state);
            }),
        );
        return;
    }

    if (count) {
        bar.append(
            button(`Delete ${count} selected`, "is-danger", () => {
                state.mode = "confirming";
                renderBar(root, state);
            }),
        );
    }
    if (offerAll) {
        bar.append(
            button(`Select all ${total} plates in this run`, "", () => {
                selectAllInRun(root, state, runPath, total).catch((err) => console.warn(LOG_PREFIX, err));
            }),
        );
    }
    if (state.note) bar.append(span(state.note, state.noteIsError ? "is-error" : "is-note"));
}

async function runDelete(root, state, plates, runPath) {
    const bar = state.bar;
    if (!bar || !runPath || !plates.length) return;
    state.mode = "deleting";
    const say = (text, isError = false) => bar.replaceChildren(span(text, isError ? "is-error" : "is-note"));

    say(`Deleting 0 of ${plates.length}…`);
    try {
        await deletePlates(plates, runPath, {
            fetch: (url, init) => fetch(url, init),
            csrf: csrfToken(),
            onProgress: (done, total) => say(`Deleting ${done} of ${total}…`),
        });
    } catch (failure) {
        const { deleted = 0, plate, error } = failure || {};
        console.warn(LOG_PREFIX, "delete stopped", error);
        say(`Deleted ${deleted} of ${plates.length}; CDD refused ${plate?.name || "the next one"}. Reloading…`, true);
        setTimeout(() => location.reload(), 3000);
        return;
    }
    say(`Deleted ${plural(plates.length)}. Reloading…`);
    location.reload();
}

/* ------------------------------------------------------------------ *
 * Wiring
 * ------------------------------------------------------------------ */

function sync() {
    const root = document.getElementById(ROOT_ID);
    if (!root || !runPathOf(location.pathname)) return;
    if (!root.querySelector(DELETE_LINK_SELECTOR)) return; // nothing this user may delete

    let state = states.get(root);
    if (!state) {
        state = newState();
        states.set(root, state);
    }

    if (!state.bar?.isConnected) {
        injectStyles();
        const bar = document.createElement("div");
        bar.className = BAR_CLASS;
        root.before(bar);
        state.bar = bar;
        state.shown = "";
    }

    if (ensureBoxes(root)) rebuild();
    paint(root, state);
    renderBar(root, state);
}

export function initRunPlateDelete() {
    if (started) return;
    started = true;

    // Delegated: the boxes a user clicks are in whichever clone is on top, and
    // CDD's rebuild replaces three of them.
    document.addEventListener("change", (event) => {
        const target = event.target;
        if (!(target instanceof HTMLInputElement)) return;
        const root = target.closest(`#${ROOT_ID}`);
        const state = root && states.get(root);
        if (!state) return;
        onBoxChange(root, state, target);
        paint(root, state);
        renderBar(root, state);
    });

    const schedule = watchDocument(() => {
        try {
            sync();
        } catch (error) {
            console.warn(LOG_PREFIX, error);
        }
    });
    schedule();
}
