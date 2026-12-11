// required-fields/index.js — tint the empty fields CDD requires, so a long
// batch / sample / registration form shows at a glance what is still missing.
// The tint goes as soon as the field (or another of its "one of these"
// group) has a value.
//
// Page DOM (CDD, verified 2026-12-11, vault 6884 — molecule Add a Batch, Edit
// batch, Create a New Molecule): every field is a header row + value row
// table pair,
//   <tr><th colspan="3">Chem Purpose*<span class="field-required-indicator"> *</span></th>…</tr>
//   <tr><td colspan="3"><select …></td>…</tr>
// so the control sits in the next row, in the cell covering the header's
// column. The indicator text is " *" on Add / Create and empty on Edit;
// model.js explains where else "required" comes from.

import { loadFieldDefinitions } from "../../../api/field-definitions.js";
import { initRequiredFields, isRequiredFieldsEnabled, onRequiredFieldsChanged } from "../../../../shared/required-fields-flag.js";
import { watchDocument } from "../../../utils/dom.js";
import { groupFor, isBlank, requiredGroupsByName, tintMask } from "./model.js";

const TINT_CLASS = "cdd-required-empty";
const STYLE_ID = "cdd-required-empty-style";
const INDICATOR = "th > .field-required-indicator";
const CONTROL =
    "select, textarea, input:not([type=hidden]):not([type=file]):not([type=radio]):not([type=checkbox]):not([type=button]):not([type=submit])";

/** @type {Map<string, string>} */
let groups = new Map();
let loadedVault = null;
let scheduled = false;

function vaultId() {
    return /^\/vaults\/(\d+)/.exec(location.pathname)?.[1] ?? null;
}

function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
        .${TINT_CLASS} {
            background-color: #fffbeb !important;
            outline: 1px solid #d97706 !important;
            outline-offset: -1px;
        }
    `;
    document.head.appendChild(style);
}

function columnOf(cell) {
    let col = 0;
    for (const sibling of cell.parentElement.children) {
        if (sibling === cell) return col;
        col += /** @type {HTMLTableCellElement} */ (sibling).colSpan || 1;
    }
    return -1;
}

function cellAt(row, col) {
    let start = 0;
    for (const cell of row.children) {
        const span = /** @type {HTMLTableCellElement} */ (cell).colSpan || 1;
        if (col >= start && col < start + span) return cell;
        start += span;
    }
    return null;
}

/** @returns {HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement | null} */
function controlBelow(th) {
    const row = th.parentElement?.nextElementSibling;
    if (!row) return null;
    const cell = cellAt(row, columnOf(th));
    return cell ? /** @type {any} */ (cell.querySelector(CONTROL)) : null;
}

function clearAll() {
    for (const el of document.querySelectorAll(`.${TINT_CLASS}`)) el.classList.remove(TINT_CLASS);
}

function scan() {
    scheduled = false;
    if (!isRequiredFieldsEnabled()) {
        clearAll();
        return;
    }
    const indicators = document.querySelectorAll(INDICATOR);
    if (!indicators.length) return;

    const vault = vaultId();
    if (vault && loadedVault !== vault) {
        loadedVault = vault;
        loadFieldDefinitions(vault).then((json) => {
            if (json) groups = requiredGroupsByName(json);
            schedule();
        });
    }

    // Grouped per form: a "one of these" group never spans two forms.
    /** @type {Map<Element, Array<{control: HTMLElement, group: string, empty: boolean}>>} */
    const byForm = new Map();
    for (const indicator of indicators) {
        const th = indicator.parentElement;
        const name = (th.textContent || "").replace(indicator.textContent || "", "").trim();
        const group = groupFor(name, indicator.textContent || "", groups);
        const control = controlBelow(th);
        if (!control) continue;
        // Hidden: the Add a Batch sample rows stay in the form, hidden, until
        // "Create a New Sample" is ticked — not required while unticked.
        if (
            !group ||
            control.disabled ||
            /** @type {HTMLInputElement} */ (control).readOnly ||
            control.offsetParent === null
        ) {
            control.classList.remove(TINT_CLASS);
            continue;
        }
        const form = control.closest("form") || document.body;
        if (!byForm.has(form)) byForm.set(form, []);
        byForm.get(form).push({ control, group, empty: isBlank(control.value) });
    }

    let any = false;
    for (const fields of byForm.values()) {
        const mask = tintMask(fields);
        fields.forEach((f, i) => {
            f.control.classList.toggle(TINT_CLASS, mask[i]);
            any ||= mask[i];
        });
    }
    if (any) ensureStyle();
}

function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(scan);
}

export function initRequiredFieldsTint() {
    initRequiredFields().then(schedule);
    onRequiredFieldsChanged(schedule);
    // Typing does not mutate the DOM; the observer alone would miss it.
    document.addEventListener("input", schedule, true);
    document.addEventListener("change", schedule, true);
    watchDocument(schedule);
}
