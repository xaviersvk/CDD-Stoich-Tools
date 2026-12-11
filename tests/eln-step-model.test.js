import { test } from "node:test";
import assert from "node:assert/strict";

import {
    arrowTitle,
    createdRange,
    entriesQuery,
    pickNeighbour,
    shiftDay,
} from "../src/content/features/ui-fixes/eln-step/model.js";

const e = (id, created_at, identifier = `E-${id}`) => ({ id, created_at, identifier, title: `T${id}` });

test("shiftDay crosses month and year ends", () => {
    assert.equal(shiftDay("2026-08-18T22:28:57.000+02:00", 0), "2026-08-18");
    assert.equal(shiftDay("2026-11-30", 1), "2026-12-01");
    assert.equal(shiftDay("2026-01-01", -1), "2025-12-31");
});

test("next looks forward with a day of slack behind", () => {
    assert.deepEqual(createdRange("next", "2026-11-20T15:18:00+01:00", 7), { from: "2026-11-19", to: "2026-11-27" });
    assert.deepEqual(createdRange("next", "2026-11-20T15:18:00+01:00", null), { from: "2026-11-19", to: "" });
});

test("prev looks back with a day of slack ahead", () => {
    assert.deepEqual(createdRange("prev", "2026-11-20T15:18:00+01:00", 60), { from: "2026-09-21", to: "2026-11-21" });
    assert.deepEqual(createdRange("prev", "2026-11-20T15:18:00+01:00", null), { from: "", to: "2026-11-21" });
});

test("a wider window skips the days already searched", () => {
    assert.deepEqual(createdRange("next", "2026-11-20T15:18:00+01:00", 60, 7), { from: "2026-11-27", to: "2027-01-19" });
    assert.deepEqual(createdRange("prev", "2026-11-20T15:18:00+01:00", null, 365), { from: "", to: "2025-11-20" });
});

test("the query filters by author and created range", () => {
    const q = new URLSearchParams(entriesQuery({ authorId: 40268, from: "2026-11-19", to: "", page: 1 }));
    assert.equal(q.get("query_filters[0][field_name]"), "Author");
    assert.equal(q.get("query_filters[0][filter_style_key]"), "has");
    assert.deepEqual(q.getAll("query_filters[0][field_values][]"), ["40268"]);
    assert.equal(q.get("query_filters[1][field_name]"), "Created");
    assert.equal(q.get("query_filters[1][filter_style_key]"), "from");
    assert.deepEqual(q.getAll("query_filters[1][field_values][]"), ["2026-11-19", ""]);
    assert.equal(q.get("page"), "1");
});

test("picks the nearest entry on each side, skipping itself", () => {
    const current = e(5, "2026-11-20T15:18:00+01:00");
    const list = [
        e(1, "2026-11-09T15:14:00+01:00"),
        e(2, "2026-11-19T14:10:00+01:00"),
        current,
        e(7, "2026-11-25T12:45:00+01:00"),
        e(6, "2026-11-20T15:37:00+01:00"),
    ];
    assert.equal(pickNeighbour(list, current, "prev")?.id, 2);
    assert.equal(pickNeighbour(list, current, "next")?.id, 6);
});

test("compares instants, not the written time zone", () => {
    const current = e(5, "2026-11-20T15:00:00+01:00"); // 14:00Z
    const list = [e(8, "2026-11-20T14:30:00+00:00"), e(9, "2026-11-20T15:30:00+02:00")]; // 14:30Z, 13:30Z
    assert.equal(pickNeighbour(list, current, "next")?.id, 8);
    assert.equal(pickNeighbour(list, current, "prev")?.id, 9);
});

test("same second: id breaks the tie both ways", () => {
    const t = "2026-11-25T12:45:00+01:00";
    const list = [e(10, t), e(11, t), e(12, t)];
    assert.equal(pickNeighbour(list, list[1], "prev")?.id, 10);
    assert.equal(pickNeighbour(list, list[1], "next")?.id, 12);
});

test("nothing on that side gives null", () => {
    const current = e(5, "2026-11-20T15:18:00+01:00");
    assert.equal(pickNeighbour([current, e(1, "2026-11-01T10:00:00+01:00")], current, "next"), null);
});

test("tooltips name the target or say there is none", () => {
    assert.equal(arrowTitle("next", { id: 1, identifier: "IDEMO-MDX-0019", title: "Suzuki" }), "Next: IDEMO-MDX-0019 – Suzuki");
    assert.equal(arrowTitle("prev", null), "No earlier entry of yours in the selected projects");
    assert.equal(arrowTitle("prev", undefined), "Your previous entry");
});
