// content/features/ui-fixes/own-synonym.js
//
// A molecule's Batches and Samples tabs show everything about each batch and
// sample except the name the chemist actually knows the compound by: the
// synonym sits on the Overview tab only. This prints the molecule's FIRST
// synonym on both tabs:
//
//   Batches:  the batch heading "001"  ->  "001 (RPC-05 MV2+)"
//   Samples:  each sample's header row, at the right, before the action icons
//
// Page DOM (CDD, verified 2026-12-10, vault 1000000109):
//   #molecule-batches-table [id^="list-batch-"] > .show-panel > h3
//       > div.batchElnLink.react_component (block) > a "001"
//   #molecule-inventory_samples .sticky-header
//       > .additionalHeaderElements > .right > a.sample-icon-button …
//
// The synonyms come from the page itself — the molecule's
// RegistrationFormRenderer react_props — so this costs no request. A molecule
// without synonyms gets nothing added.

import { watchDocument } from "../../utils/dom.js";
import { synonymsFromRendererProps } from "../../api/molecule-image.js";

const MOLECULE_PATH = /^\/vaults\/\d+\/molecules\/(\d+)/;
const BATCH_HEADING = '#molecule-batches-table [id^="list-batch-"] h3';
const SAMPLE_ICONS = "#molecule-inventory_samples .sticky-header > .additionalHeaderElements > .right";
const BATCH_CLASS = "cdd-own-synonym-batch";
const SAMPLE_CLASS = "cdd-own-synonym-sample";
const STYLE_ID = "cdd-own-synonym-style";

// moleculeId -> first synonym ("" when it has none). The renderer's props are
// a large JSON attribute; parsing them on every DOM mutation is not free.
const firstByMolecule = new Map();

function firstSynonym(moleculeId) {
    if (!firstByMolecule.has(moleculeId)) {
        const list = synonymsFromRendererProps(document);
        // null: the renderer is not on the page yet — ask again on the next scan.
        if (list === null) return "";
        firstByMolecule.set(moleculeId, list[0] ?? "");
    }
    return firstByMolecule.get(moleculeId);
}

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    // The batch link's wrapper is a block; a flex heading keeps the bracket on
    // the same line as "001".
    style.textContent = `
        h3:has(> .${BATCH_CLASS}) { display: flex; align-items: baseline; }
        .${BATCH_CLASS} { margin-left: 0.3em; }
        .${SAMPLE_CLASS} { display: inline-block; max-width: 24em; margin-right: 12px;
            overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
            vertical-align: middle; }
    `;
    document.head.appendChild(style);
}

function check() {
    const moleculeId = MOLECULE_PATH.exec(location.pathname)?.[1];
    if (!moleculeId) return;

    const headings = document.querySelectorAll(BATCH_HEADING);
    const icons = document.querySelectorAll(SAMPLE_ICONS);
    if (!headings.length && !icons.length) return;

    const synonym = firstSynonym(moleculeId);
    if (!synonym) return;
    ensureStyle();

    for (const h3 of headings) {
        const link = h3.querySelector(":scope > .batchElnLink");
        if (!link || h3.querySelector(`:scope > .${BATCH_CLASS}`)) continue;
        const span = document.createElement("span");
        span.className = BATCH_CLASS;
        span.textContent = `(${synonym})`;
        link.after(span);
    }

    for (const right of icons) {
        if (right.querySelector(`:scope > .${SAMPLE_CLASS}`)) continue;
        const span = document.createElement("span");
        span.className = SAMPLE_CLASS;
        span.textContent = synonym;
        span.title = synonym;
        right.prepend(span);
    }
}

export function initOwnSynonym() {
    watchDocument(check);
    check();
}
