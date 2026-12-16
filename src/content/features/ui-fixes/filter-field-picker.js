// content/features/ui-fixes/filter-field-picker.js
//
// Redesigns CDD's Inventory "Filter Entries" field selector.
//
// CDD renders that selector as a single MUI <Menu> (portalled to end of <body>
// as `#menu- .MuiPaper-root > ul[role="listbox"]`) whose <li> options stack
// Sample, Batch, Entity and Event attributes into one very long, very narrow
// column. On a Vault with many custom fields it becomes an endless scroll.
//
// We do NOT own that React component, so instead of rebuilding it we overlay it:
// when the field menu opens we build our own four-column picker and append it
// *inside* CDD's own .MuiPaper-root, then hide (but keep) the native <ul>.
//
// Appending inside the Paper matters for two reasons:
//   1. MUI's Modal focus-trap only allows focus between its sentinel nodes,
//      which wrap the Paper. Our search input lives inside the Paper, so the
//      trap is satisfied and never yanks focus away from us.
//   2. When the menu closes, React removes the Paper subtree in one shot; our
//      injected panel is an unknown DOM descendant that rides along with it, so
//      React never calls removeChild on a node it didn't create (which is what
//      throws the infamous NotFoundError when you move React-managed nodes).
//
// Selection is delegated straight back to CDD: clicking one of our items
// dispatches a real mousedown/mouseup/click sequence on the original <li>, so
// CDD's own MenuItem handler runs, the same value is chosen, and the menu closes
// itself. We never touch data-value, request payloads, or filter semantics —
// this is a pure presentation layer over the existing options.
//
// The visual/search/keyboard machinery is shared with the Search-page Keywords
// picker; see field-picker-core.js. This file is just the menu adapter:
// parse <li> options, position, delegate selection.
//
// CDD's 2026-12 update replaced the MUI menu with its own select. The <li>
// classes and data-values stayed, everything around them changed:
//
//   .filter-field-select .bui-select-root
//     > .bui-select-trigger[role="combobox"][aria-expanded]
//     > .bui-select-panel (position: fixed, not portalled)
//       > ul.bui-select-list
//
// The panel is NOT removed on close, only hidden, so `aria-expanded` is the one
// signal for open and closed, and we have to take our picker out ourselves.
// Both menus are handled: scanMui() is the old one, scanBui() the new one.
// Measured on vault 6884, 2026-12-16.

import {
    injectPickerStyles,
    buildPickerPanel,
    positionPanel,
} from "./field-picker-core.js";
import {
    buildChipSpec,
    initFormFilterChips,
    refreshChipsWhenReady,
} from "./form-filter-chips.js";
import { watchDocument } from "../../utils/dom.js";

// The single marker that identifies THIS menu (and separates it from CDD's
// operator/style selects, the columns editor, and every other MUI menu, which
// contain neither of these classes).
const FIELD_ITEM_SELECTOR = "li.search-bar__filters__field-name";

// data-value prefix -> our four buckets. The prefix is authoritative, so we
// never classify by the (localisable) visible text.
const CATEGORY_BY_PREFIX = {
    SAMPLE: "sample",
    BATCH: "batch",
    MOLECULE: "entity", // CDD calls the Entity object "molecule" internally
    EVENT: "event",
};

// Fixed left-to-right column order + headings (matches the requested design).
const COLUMNS = [
    { key: "sample", heading: "Sample" },
    { key: "batch", heading: "Batch" },
    { key: "entity", heading: "Entity" },
    { key: "event", heading: "Event" },
];

let started = false;
// The window-level listeners for the currently-open panel, torn down on close.
let activeCleanup = null;

const BUI_OPEN_TRIGGER =
    '.filter-field-select .bui-select-trigger[aria-expanded="true"]';
// The open picker in CDD's own select: { trigger, panel, cleanup }.
let openBui = null;

/* --------------------------------------------------------------------------- */
/* Parsing CDD's native option list                                            */
/* --------------------------------------------------------------------------- */

// Walk the native <ul> once and bucket every field <li> into one of the four
// categories, preserving CDD's grouping (vault groups first, then "Default").
// Returns { sample: [group,…], batch: […], entity: […], event: […] } where each
// group is { label, items:[{ label, required, li }] }. We keep live references
// to the original <li>s — the picker is a view over CDD's data, not a copy.
function parseNativeItems(ul) {
    const buckets = { sample: [], batch: [], entity: [], event: [] };
    // Track the current second-level group label per category, so a group only
    // materialises in the category its fields actually belong to.
    const currentGroupLabel = {};
    const currentGroupRef = {};

    for (const li of ul.children) {
        if (li.classList.contains("search-bar__filters__second-level-category")) {
            // A new grouping header (e.g. the vault name, or "Default").
            const label = li.textContent.trim();
            // Applies to whichever category's fields come next; reset all so the
            // next field in each category opens a fresh group under this label.
            for (const key of Object.keys(buckets)) {
                currentGroupLabel[key] = label;
                currentGroupRef[key] = null;
            }
            continue;
        }

        if (!li.classList.contains("search-bar__filters__field-name")) {
            // top-level-category headers and anything else: skip, category is
            // taken from the field's own data-value below.
            continue;
        }

        const value = li.getAttribute("data-value") || "";
        const prefix = value.split("::")[0];
        const category = CATEGORY_BY_PREFIX[prefix];
        if (!category) continue;

        const rawLabel = li.textContent.trim();
        const required = rawLabel.startsWith("*");

        // Open a group lazily so empty groups never render.
        let group = currentGroupRef[category];
        if (!group) {
            group = {
                label: currentGroupLabel[category] || "Fields",
                items: [],
            };
            buckets[category].push(group);
            currentGroupRef[category] = group;
        }

        group.items.push({
            label: rawLabel,
            required,
            selected: li.getAttribute("aria-selected") === "true",
            kind: category, // for the registration-form chip filter
            li,
        });
    }

    return buckets;
}

// How the chip filter reads an item's column kind. Here it's just the bucket the
// item was sorted into, which already comes from CDD's authoritative data-value
// prefix (SAMPLE/BATCH/MOLECULE/EVENT).
function itemKind(item) {
    return item?.kind || "";
}

/* --------------------------------------------------------------------------- */
/* Selection (delegated to CDD's real <li>)                                    */
/* --------------------------------------------------------------------------- */

// Fire the same mouse sequence CDD's MenuItem expects, on the original <li>.
// This runs CDD's own React onClick handler — the value chosen and everything
// downstream is exactly as if the user had clicked the native option.
function selectNative(li) {
    const rect = li.getBoundingClientRect();
    const opts = {
        bubbles: true,
        cancelable: true,
        view: window,
        button: 0,
        // The native <li> is hidden (display:none) so its rect is empty; the
        // coordinates are irrelevant to MUI's click handler, they're only here
        // to form well-shaped events.
        clientX: rect.left + rect.width / 2,
        clientY: rect.top + rect.height / 2,
    };
    li.dispatchEvent(new MouseEvent("mousedown", opts));
    li.dispatchEvent(new MouseEvent("mouseup", opts));
    li.dispatchEvent(new MouseEvent("click", opts));
}

/* --------------------------------------------------------------------------- */
/* Positioning + lifecycle                                                     */
/* --------------------------------------------------------------------------- */

// The field <select> that opened this menu: it owns the list via aria-controls.
function findAnchor(ul) {
    if (ul.id) {
        const byControls = document.querySelector(`[aria-controls="${ul.id}"]`);
        if (byControls) return byControls;
    }
    return document.querySelector(
        '.filter-field-select [role="combobox"][aria-expanded="true"]'
    );
}

function enhance(paper) {
    const ul = paper.querySelector('ul[role="listbox"]');
    if (!ul) return;

    // Drop any stray listener from a previous menu that closed without a scan
    // clearing it, so resize listeners can never accumulate.
    if (activeCleanup) {
        activeCleanup();
        activeCleanup = null;
    }

    // Re-entrancy guard: mark before building (buildPanel mutates the DOM and
    // re-triggers the observer).
    paper.setAttribute("data-cdd-ffp-paper", "1");
    ul.setAttribute("data-cdd-ffp-native", "1");

    // Capture the trigger now, before selecting anything can collapse the menu.
    const anchor = findAnchor(ul);

    const buckets = parseNativeItems(ul);
    // Escape/dismissal is owned by MUI's Modal here, so no onEscape.
    const { panel, input, setChips } = buildPickerPanel(COLUMNS, buckets, {
        chips: buildChipSpec(itemKind),
        onSelect: (item) => selectNative(item.li),
    });

    // Cold open: fill the chips in once the harvested map lands.
    refreshChipsWhenReady(setChips, itemKind);

    // Insert our panel where the list was, inside the Paper (see file header).
    paper.insertBefore(panel, ul);

    // MUI auto-focuses the (now hidden) list on mount; move focus to our search.
    // Deferring one frame lets MUI's own focus logic settle first.
    requestAnimationFrame(() => {
        if (input && input.isConnected) input.focus();
        if (paper.isConnected) positionPanel(paper, anchor);
    });

    // Reflow if the window resizes while the menu is open; torn down on close.
    const onResize = () => {
        if (paper.isConnected) positionPanel(paper, anchor);
    };
    window.addEventListener("resize", onResize);
    activeCleanup = () => window.removeEventListener("resize", onResize);
}

/* --------------------------------------------------------------------------- */
/* CDD's own select (since 2026-12)                                            */
/* --------------------------------------------------------------------------- */

// Close CDD's menu the way the keyboard does; aria-expanded then flips and
// scanBui() takes our panel out.
function dismissBui(trigger) {
    trigger.dispatchEvent(
        new KeyboardEvent("keydown", {
            key: "Escape",
            code: "Escape",
            keyCode: 27,
            which: 27,
            bubbles: true,
            cancelable: true,
        })
    );
    trigger.focus();
}

function enhanceBui(trigger) {
    const surface = trigger.closest(".bui-select-root")?.querySelector(".bui-select-panel");
    const ul = surface?.querySelector("ul.bui-select-list");
    // Options not rendered yet: their arrival triggers the next scan.
    if (!ul?.querySelector(FIELD_ITEM_SELECTOR)) return;

    const { panel, input, setChips } = buildPickerPanel(COLUMNS, parseNativeItems(ul), {
        chips: buildChipSpec(itemKind),
        onSelect: (item) => {
            // CDD disables the field that is already chosen, so a click on it
            // does nothing there; picking it again just closes the menu.
            if (item.li.getAttribute("aria-disabled") === "true") dismissBui(trigger);
            else selectNative(item.li);
        },
        onEscape: () => dismissBui(trigger),
    });
    refreshChipsWhenReady(setChips, itemKind);

    // CDD's select navigates its own (hidden) list on keydown. Registered after
    // the picker's handler on the same element, so ours still runs.
    panel.addEventListener("keydown", (event) => event.stopPropagation());

    surface.setAttribute("data-cdd-ffp-paper", "1");
    ul.setAttribute("data-cdd-ffp-native", "1");
    surface.insertBefore(panel, ul);

    // At most one layout pass per frame: positionPanel restores scrollTop,
    // which fires scroll events of its own.
    let raf = 0;
    const reposition = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            if (panel.isConnected) positionPanel(surface, trigger);
        });
    };
    const onScroll = (event) => {
        if (!surface.contains(event.target)) reposition();
    };
    window.addEventListener("resize", reposition);
    window.addEventListener("scroll", onScroll, true);

    openBui = {
        trigger,
        panel,
        cleanup: () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", reposition);
            window.removeEventListener("scroll", onScroll, true);
            panel.remove();
            surface.removeAttribute("data-cdd-ffp-paper");
            ul.removeAttribute("data-cdd-ffp-native");
            surface.style.removeProperty("left");
            surface.style.removeProperty("top");
        },
    };

    positionPanel(surface, trigger);
    // After CDD's own focus logic on open has settled.
    requestAnimationFrame(() => {
        if (input.isConnected) input.focus();
    });
}

function scanBui() {
    const trigger = document.querySelector(BUI_OPEN_TRIGGER);
    if (openBui && (openBui.trigger !== trigger || !openBui.panel.isConnected)) {
        openBui.cleanup();
        openBui = null;
    }
    if (trigger && !openBui) enhanceBui(trigger);
}

/* --------------------------------------------------------------------------- */
/* Observation                                                                 */
/* --------------------------------------------------------------------------- */

function scanMui() {
    // Any open MUI menu Paper that holds field-name options and isn't ours yet.
    const papers = document.querySelectorAll(
        ".MuiPaper-root.MuiMenu-paper:not([data-cdd-ffp-paper]), " +
        ".MuiPopover-paper:not([data-cdd-ffp-paper])"
    );

    for (const paper of papers) {
        if (paper.querySelector(FIELD_ITEM_SELECTOR)) {
            enhance(paper);
        }
    }

    // The menu (and our panel) is gone: drop the window listener.
    if (activeCleanup && !document.querySelector("[data-cdd-ffp-paper]")) {
        activeCleanup();
        activeCleanup = null;
    }
}

function scan() {
    scanMui();
    scanBui();
}

export function initFilterFieldPicker() {
    if (started) return;
    started = true;

    injectPickerStyles();
    void initFormFilterChips();   // deliberate: the chips render on their own

    // Once per frame, and once now to catch a menu that's somehow already
    // open at init time.
    // aria-expanded: CDD's own select opens and closes without adding nodes.
    watchDocument(scan, { attributes: true, attributeFilter: ["aria-expanded"] })();
}
