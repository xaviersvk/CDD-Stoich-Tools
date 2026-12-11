import { test } from "node:test";
import assert from "node:assert/strict";

import {
    groupFor,
    isBlank,
    requiredGroupsByName,
    tintMask,
} from "../src/content/features/ui-fixes/required-fields/model.js";

const defs = {
    batch_field_definitions: [
        { name: "Chem Purpose*", required_group_number: 1 },
        { name: "Appearance*", required_group_number: null },
        { name: "Old field", required_group_number: 2, disabled: true },
    ],
    inventory_sample_field_definitions: [
        { name: "Sample Number", required_group_number: 1 },
        { name: "Barcode", required_group_number: 3 },
        { name: "Lot", required_group_number: 3 },
    ],
};

test("only definitions with a required group count, not a * in the name", () => {
    const groups = requiredGroupsByName(defs);
    assert.equal(groups.get("Chem Purpose*"), "batch_field_definitions:1");
    assert.equal(groups.has("Appearance*"), false);
    assert.equal(groups.has("Old field"), false);
    // Same group number, different kind: not the same group.
    assert.notEqual(groups.get("Sample Number"), groups.get("Chem Purpose*"));
});

test("CDD's indicator marks a field the definitions do not know", () => {
    const groups = requiredGroupsByName(defs);
    assert.equal(groupFor("Units", " *", groups), "field:Units");
    assert.equal(groupFor("Appearance*", "", groups), null);
    assert.equal(groupFor("Chem Purpose*", "", groups), "batch_field_definitions:1");
});

test("a group is tinted until any of its fields has a value", () => {
    assert.deepEqual(
        tintMask([
            { group: "s:3", empty: true },
            { group: "s:3", empty: false },
            { group: "b:1", empty: true },
            { group: "b:2", empty: false },
        ]),
        [false, false, true, false]
    );
});

test("blank means nothing but whitespace", () => {
    assert.equal(isBlank("  "), true);
    assert.equal(isBlank(null), true);
    assert.equal(isBlank("0"), false);
});
