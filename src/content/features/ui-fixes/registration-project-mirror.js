// content/features/ui-fixes/registration-project-mirror.js
//
// Two CDD forms put the required Project select at the very top and the submit
// button at the very bottom, often a full screen apart:
//
//   - "Create a New Entity" (registration): Project … Create Entity
//   - a molecule's "Add a Batch" panel:      Project … Add this batch
//
// Filling the form in, hitting the button and only then being told the project
// is missing costs a rejected submit and a scroll back to the top. CDD keeps
// what you typed -- the cost is the round trip, not the data.
//
// This mirrors the Project select next to the submit button, keeps the two in
// sync in both directions, and disables the button until a project is chosen
// -- so the round trip never happens.
//
// Both controls are the same underlying field: only CDD's original select
// carries the `name`, so the POST body is unchanged.
//
// Add a Batch DOM (CDD, verified 2026-12-11, vault 6884):
//   form#new_specified_batch.new_specified_batch
//     select#project_id[name="project_id"][required]
//     .editableData-editLink-save > button.new_specified_batch-button + span.orcancel

import { watchDocument } from "../../utils/dom.js";
import { initBatchProjectMirror, isBatchProjectMirrorEnabled, onBatchProjectMirrorChanged } from "../../../shared/batch-project-mirror-flag.js";

const STYLE_ID = "cdd-registration-project-mirror-style";
const WRAP_CLASS = "cdd-project-mirror";
const MIRROR_CLASS = "cdd-project-mirror-select";

// Marks the button as disabled *by us*, so CDD's own disabled state (it starts
// the form off `data-initally-disabled`) is never cleared on our behalf.
const OWNED_ATTR = "data-cdd-project-disabled";

const NO_PROJECT_TITLE = "Select a project first";

/**
 * @typedef {object} Target
 * @property {string} key
 * @property {string} form     the displayed form
 * @property {string} source   CDD's Project select inside it
 * @property {string} submit   the submit button inside it
 * @property {(submit: Element) => Element | null} row  where the mirror goes
 * @property {() => boolean} enabled
 */

/** @type {Target[]} */
const TARGETS = [
    {
        key: "registration",
        // CDD renders two `form#new_molecule` copies -- the live one and a
        // hidden template for the other registration types -- so every lookup
        // is scoped to the displayed one.
        form: ".displayed_form_content form.new_molecule",
        source: 'select[name="molecule[batch][project_id]"]',
        submit: "button.new_molecule-button[type=submit]",
        row: (submit) => submit.closest(".buttons-right"),
        enabled: () => true,
    },
    {
        key: "batch",
        form: "form.new_specified_batch",
        source: 'select[name="project_id"]',
        submit: "button.new_specified_batch-button",
        row: (submit) => submit.parentElement,
        enabled: () => isBatchProjectMirrorEnabled(),
    },
];

let started = false;

function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
        .${WRAP_CLASS} {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            margin-right: 14px;
            vertical-align: middle;
            font-size: 13px;
        }

        /* Add a Batch: the button and "or cancel" are left floats in a
           right-floated box; an inline mirror would flow after them, over
           "cancel". Floating it too puts it first, left of the button. */
        .${WRAP_CLASS}[data-target="batch"] {
            float: left;
            height: 28px;
            margin-right: 12px;
        }

        .${WRAP_CLASS} label {
            color: #57606a;
            white-space: nowrap;
        }

        .${WRAP_CLASS} .${MIRROR_CLASS} {
            max-width: 220px;
        }

        .${WRAP_CLASS}[data-missing="true"] label {
            color: #b45309;
            font-weight: 600;
        }

        .${WRAP_CLASS}[data-missing="true"] .${MIRROR_CLASS} {
            border: 1px solid #d97706;
            background: #fffbeb;
        }

        .${WRAP_CLASS}[data-nudge="true"] .${MIRROR_CLASS} {
            animation: cdd-project-mirror-nudge 0.45s ease;
        }

        [${OWNED_ATTR}] {
            opacity: 0.5;
            cursor: not-allowed;
        }

        @keyframes cdd-project-mirror-nudge {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-4px); }
            75% { transform: translateX(4px); }
        }
    `;

    document.head.appendChild(style);
}

/** @param {Target} target */
function getForm(target) {
    return /** @type {HTMLFormElement | null} */ (
        [...document.querySelectorAll(target.form)].find((f) => /** @type {HTMLElement} */ (f).offsetParent !== null) ||
        document.querySelector(target.form)
    );
}

/** @param {Target} target */
function getSource(target, form) {
    return /** @type {HTMLSelectElement | null} */ (form?.querySelector(target.source) || null);
}

/** @param {Target} target */
function getButtonsRow(target, form) {
    const submit = form?.querySelector(target.submit);
    return submit ? target.row(submit) : null;
}

function wrapOf(target) {
    return document.querySelector(`.${WRAP_CLASS}[data-target="${target.key}"]`);
}

// Cheap identity for the option list, so the mirror is only rebuilt when CDD
// actually swaps the projects (it re-renders the form on registration-type and
// project changes).
function optionsSignature(select) {
    return JSON.stringify(
        Array.from(select.options).map((option) => [option.value, option.text])
    );
}

function rebuildOptions(mirror, source) {
    const signature = optionsSignature(source);
    if (mirror.dataset.cddSignature === signature) return;

    mirror.dataset.cddSignature = signature;
    mirror.replaceChildren();

    Array.from(source.options).forEach((option) => {
        const clone = document.createElement("option");
        clone.value = option.value;
        clone.text = option.text;
        mirror.add(clone);
    });
}

/** @param {Target} target */
function createMirror(target) {
    const wrap = document.createElement("span");
    wrap.className = WRAP_CLASS;
    wrap.dataset.target = target.key;

    const label = document.createElement("label");
    label.textContent = "Project:";

    // Deliberately no `name` and no `id`: this control never reaches the POST
    // body and must not collide with CDD's own `#project_id`.
    const mirror = document.createElement("select");
    mirror.className = MIRROR_CLASS;

    label.addEventListener("click", () => mirror.focus());

    mirror.addEventListener("change", () => {
        const source = getSource(target, getForm(target));
        if (!source || source.value === mirror.value) return;

        source.value = mirror.value;
        source.dispatchEvent(new Event("input", { bubbles: true }));
        source.dispatchEvent(new Event("change", { bubbles: true }));

        syncTarget(target);
    });

    wrap.append(label, mirror);
    return wrap;
}

function nudge(wrap) {
    wrap.dataset.nudge = "true";
    window.setTimeout(() => delete wrap.dataset.nudge, 500);
}

// Locks the submit button while no project is picked. Ownership is one-way: we
// only ever release a button we locked ourselves, so a button CDD disabled for
// its own reasons (no structure drawn yet) stays disabled.
/** @param {Target} target */
function setSubmitLocked(target, form, locked) {
    const submit = /** @type {HTMLButtonElement | null} */ (form.querySelector(target.submit));
    if (!submit) return;

    const owned = submit.hasAttribute(OWNED_ATTR);

    if (locked) {
        if (submit.disabled && !owned) return;

        submit.disabled = true;
        submit.setAttribute(OWNED_ATTR, "");
        submit.title = NO_PROJECT_TITLE;
        return;
    }

    if (!owned) return;

    submit.disabled = false;
    submit.removeAttribute(OWNED_ATTR);
    if (submit.title === NO_PROJECT_TITLE) submit.removeAttribute("title");
}

/** @param {Target} target */
function syncTarget(target) {
    const form = getForm(target);
    const source = getSource(target, form);
    const buttonsRow = getButtonsRow(target, form);

    // "Other"-style registration types drop the project field entirely; there
    // is then nothing to wait for, so hand the button back. Same when the
    // feature is switched off.
    if (!target.enabled() || !source || !buttonsRow) {
        wrapOf(target)?.remove();
        if (form) setSubmitLocked(target, form, false);
        return null;
    }

    injectStyles();

    let wrap = buttonsRow.querySelector(`.${WRAP_CLASS}[data-target="${target.key}"]`);

    if (!wrap) {
        wrapOf(target)?.remove();
        wrap = createMirror(target);
        buttonsRow.prepend(wrap);
    }

    const mirror = /** @type {HTMLSelectElement} */ (wrap.querySelector(`.${MIRROR_CLASS}`));

    rebuildOptions(mirror, source);

    if (mirror.value !== source.value) {
        mirror.value = source.value;
    }

    const missing = !source.value;

    /** @type {HTMLElement} */ (wrap).dataset.missing = String(missing);
    setSubmitLocked(target, form, missing);

    return wrap;
}

function sync() {
    for (const target of TARGETS) syncTarget(target);
}

// Backstop for the disabled button: CDD re-renders the form on its own
// schedule, so there is a frame between a fresh (enabled) button appearing and
// the next sync() locking it. A click landing in that gap must not post the
// form -- CDD's Stimulus controller submits directly, so the browser's
// `required` validation would never run.
function guardSubmit() {
    document.addEventListener(
        "click",
        (event) => {
            const el = /** @type {Element} */ (event.target);
            for (const target of TARGETS) {
                const submit = el?.closest?.(target.submit);
                if (!submit || !target.enabled()) continue;

                const form = getForm(target);
                if (!form || !form.contains(submit)) continue;

                const source = getSource(target, form);
                if (!source || source.value) continue;

                event.preventDefault();
                event.stopImmediatePropagation();

                const wrap = syncTarget(target);
                if (!wrap) return;

                /** @type {HTMLElement} */ (wrap.querySelector(`.${MIRROR_CLASS}`)).focus();
                nudge(wrap);
                return;
            }
        },
        true
    );
}

export function initRegistrationProjectMirror() {
    if (started) return;
    started = true;

    guardSubmit();

    // Picking a project (in either control) makes CDD re-render the
    // registration fields, which can replace the source select -- hence the
    // delegated listener and the observer, rather than a one-shot binding.
    const sources = TARGETS.map((t) => t.source).join(", ");
    document.addEventListener(
        "change",
        (event) => {
            if (/** @type {Element} */ (event.target)?.matches?.(sources)) sync();
        },
        true
    );

    initBatchProjectMirror().then(sync);
    onBatchProjectMirrorChanged(sync);

    const run = watchDocument(sync);
    run();
}
