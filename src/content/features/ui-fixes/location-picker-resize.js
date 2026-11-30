import { watchDocument } from "../../utils/dom.js";

let stylesInjected = false;
let observerStarted = false;

const STORAGE_KEY = "cdd-location-picker-tree-width";
const DEFAULT_WIDTH = 250;
const MIN_WIDTH = 120;
const MAX_WIDTH = 520;
const TREE_PANEL_SELECTOR = [
    ".LocationPicker .tree-container",
    ".LocationPickerDialog .tree-container",
    ".LocationPicker .tree-root",
    ".LocationPickerDialog .tree-root",
].join(", ");

function injectStyles() {
    if (stylesInjected) return;
    stylesInjected = true;

    const style = document.createElement("style");
    style.id = "cdd-location-picker-resize-style";

    // Only panels the JS has opted in. The plate-placement picker (2026-11) stacks
    // the tree in a COLUMN, where a fixed flex-basis means height, not width -
    // it squashed the tree into a 120 px box. See isSideBySide().
    style.textContent = `
    /* ===== LEFT PANEL WIDTH CONTROL ===== */
    .tree-container[data-cdd-resizable="true"],
    .tree-root[data-cdd-resizable="true"] {
        flex: 0 0 var(--cdd-location-tree-width, 320px) !important;
        width: var(--cdd-location-tree-width, 320px) !important;
        min-width: 220px !important;
        max-width: 520px !important;
        position: relative !important;
    }

    /* ===== TREE SHOULD FILL PANEL ===== */
    .LocationPicker ul.MuiSimpleTreeView-root,
    .LocationPickerDialog ul.MuiSimpleTreeView-root,
    .LocationPicker [role="tree"],
    .LocationPickerDialog [role="tree"] {
        width: 100% !important;
        min-width: 100% !important;
        max-width: none !important;
    }

    /* ===== INDENT FIX ===== */
    .LocationPicker [role="treeitem"] .location-picker-tree-item-content,
    .LocationPickerDialog [role="treeitem"] .location-picker-tree-item-content {
        padding-left: calc(var(--TreeView-itemDepth, 0) * 8px) !important;
    }

    /* ===== RESIZER HANDLE ===== */
    .cdd-location-tree-resizer {
        position: absolute;
        top: 0;
        right: -3px;
        width: 6px;
        height: 100%;
        cursor: col-resize;
        z-index: 9999;

        background: rgba(0, 0, 0, 0.08);
        border-left: 1px solid rgba(0, 0, 0, 0.15);
        transition: background 0.15s ease;
    }

    .cdd-location-tree-resizer:hover {
        background: rgba(0, 119, 204, 0.35);
    }

    /* ===== VISUAL GRIP ===== */
    .cdd-location-tree-resizer::after {
        content: "";
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 2px;
        height: 24px;
        background: rgba(0, 0, 0, 0.25);
        border-radius: 1px;
    }

    /* ===== ACTIVE DRAG STATE ===== */
    body.cdd-location-resizing {
        cursor: col-resize !important;
        user-select: none !important;
    }

    body.cdd-location-resizing .cdd-location-tree-resizer {
        background: rgba(0, 119, 204, 0.5);
    }
    `;

    document.head.appendChild(style);
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function getSavedWidth() {
    const saved = Number(localStorage.getItem(STORAGE_KEY));
    return Number.isFinite(saved) ? clamp(saved, MIN_WIDTH, MAX_WIDTH) : DEFAULT_WIDTH;
}

function applyWidth(treeContainer, width) {
    treeContainer.style.setProperty("--cdd-location-tree-width", `${width}px`);
}

// A width handle only makes sense when the tree sits BESIDE the box grid (the
// sample picker). The plate picker puts it above, full width - leave it alone.
function isSideBySide(treeContainer) {
    const parent = treeContainer.parentElement;
    if (!parent) return true;
    const style = getComputedStyle(parent);
    return !(style.display.includes("flex") && style.flexDirection.startsWith("column"));
}

function enhanceTreeContainer(treeContainer) {
    if (treeContainer.dataset.cddResizable) return;
    if (!isSideBySide(treeContainer)) {
        treeContainer.dataset.cddResizable = "skip";
        return;
    }
    treeContainer.dataset.cddResizable = "true";

    applyWidth(treeContainer, getSavedWidth());

    const resizer = document.createElement("div");
    resizer.className = "cdd-location-tree-resizer";
    treeContainer.appendChild(resizer);

    let startX = 0;
    let startWidth = 0;

    resizer.addEventListener("mousedown", (event) => {
        event.preventDefault();

        startX = event.clientX;
        startWidth = treeContainer.getBoundingClientRect().width;

        document.body.classList.add("cdd-location-resizing");

        let lastWidth = startWidth;

        function onMouseMove(moveEvent) {
            const delta = moveEvent.clientX - startX;
            lastWidth = clamp(startWidth + delta, MIN_WIDTH, MAX_WIDTH);
            applyWidth(treeContainer, lastWidth);
        }

        // localStorage writes are synchronous: once per drag, not per pixel.
        function onMouseUp() {
            document.body.classList.remove("cdd-location-resizing");
            document.removeEventListener("mousemove", onMouseMove);
            document.removeEventListener("mouseup", onMouseUp);
            localStorage.setItem(STORAGE_KEY, String(lastWidth));
        }

        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
    });

    resizer.addEventListener("dblclick", () => {
        applyWidth(treeContainer, DEFAULT_WIDTH);
        localStorage.setItem(STORAGE_KEY, String(DEFAULT_WIDTH));
    });
}

export function initLocationPickerResize() {
    injectStyles();

    if (observerStarted) return;
    observerStarted = true;

    watchDocument(() => {
        document
            .querySelectorAll(TREE_PANEL_SELECTOR)
            .forEach(enhanceTreeContainer);
    })();
}