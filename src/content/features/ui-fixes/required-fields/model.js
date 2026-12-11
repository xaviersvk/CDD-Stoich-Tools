// required-fields/model.js — pure half of the required-field tint.
//
// Which fields CDD itself requires comes from two places:
//   - the field definitions (api/field-definitions.js): a definition with a
//     `required_group_number` is required. Fields sharing a group number are
//     "one of these": the group is satisfied once any of them has a value.
//   - the form itself: on Add / Create CDD prints " *" into the header's
//     `span.field-required-indicator`. Its Edit form leaves that span empty,
//     hence the definitions.
// A "*" that is part of a field's NAME ("Appearance*") is a lab convention
// CDD does not enforce, and is deliberately ignored.

const DEF_KEYS = [
    "molecule_field_definitions",
    "batch_field_definitions",
    "inventory_sample_field_definitions",
    "inventory_event_field_definitions",
];

/**
 * Field name → required group ("<kind>:<group number>").
 * @param {any} json  registration_form_definitions response
 * @returns {Map<string, string>}
 */
export function requiredGroupsByName(json) {
    const map = new Map();
    for (const key of DEF_KEYS) {
        const defs = Array.isArray(json?.[key]) ? json[key] : [];
        for (const d of defs) {
            if (!d?.name || d.required_group_number == null || d.disabled) continue;
            map.set(String(d.name).trim(), `${key}:${d.required_group_number}`);
        }
    }
    return map;
}

/**
 * Header cell → required group, or null when the field is optional.
 * @param {string} name             the header's field name
 * @param {string} indicatorText    text of its .field-required-indicator
 * @param {Map<string, string>} groups
 */
export function groupFor(name, indicatorText, groups) {
    const fromDefs = groups.get(String(name).trim());
    if (fromDefs) return fromDefs;
    if (String(indicatorText || "").includes("*")) return `field:${String(name).trim()}`;
    return null;
}

/**
 * Which of the required fields to tint: those whose whole group is empty.
 * @param {Array<{group: string, empty: boolean}>} fields
 * @returns {boolean[]}
 */
export function tintMask(fields) {
    const filled = new Set(fields.filter((f) => !f.empty).map((f) => f.group));
    return fields.map((f) => f.empty && !filled.has(f.group));
}

/** True when a control holds nothing worth keeping. */
export function isBlank(value) {
    return String(value ?? "").trim() === "";
}
