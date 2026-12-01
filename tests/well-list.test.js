import { test } from "node:test";
import assert from "node:assert/strict";

import { parseWellList } from "../src/shared/well-list.js";

const PLATE_96 = {
    rowLabels: ["A", "B", "C", "D", "E", "F", "G", "H"],
    colLabels: ["01", "02", "03", "04", "05", "06", "07", "08", "09", "10", "11", "12"],
};

const rows32 = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "AA", "AB", "AC", "AD", "AE", "AF"];
const PLATE_1536 = {
    rowLabels: rows32,
    colLabels: Array.from({ length: 48 }, (_, i) => String(i + 1).padStart(2, "0")),
};

test("single wells with any separator, case and leading zeros", () => {
    const { wells, bad } = parseWellList("A1, a02;H12\nB3\tC04  D5", PLATE_96);
    assert.deepEqual(bad, []);
    assert.deepEqual(wells, [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 7, col: 11 },
        { row: 1, col: 2 },
        { row: 2, col: 3 },
        { row: 3, col: 4 },
    ]);
});

test("a range fills the rectangle, whichever corner comes first", () => {
    const { wells } = parseWellList("B2:A1", PLATE_96);
    assert.deepEqual(wells, [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
        { row: 1, col: 1 },
    ]);
});

test("range dashes: hyphen, en dash, spaced", () => {
    assert.equal(parseWellList("A1-A12", PLATE_96).wells.length, 12);
    assert.equal(parseWellList("A1–H1", PLATE_96).wells.length, 8);
    assert.equal(parseWellList("A1 - A3, H12", PLATE_96).wells.length, 4);
});

test("duplicates are painted once", () => {
    assert.equal(parseWellList("A1 A1 A1-A2", PLATE_96).wells.length, 2);
});

test("anything not on this plate is reported as typed", () => {
    const { wells, bad } = parseWellList("A1, I1, A13, foo, A1-Z9, A1-B2-C3", PLATE_96);
    assert.deepEqual(wells, [{ row: 0, col: 0 }]);
    assert.deepEqual(bad, ["I1", "A13", "foo", "A1-Z9", "A1-B2-C3"]);
});

test("two-letter rows on a 1536-well plate", () => {
    const { wells, bad } = parseWellList("AF48, AA1", PLATE_1536);
    assert.deepEqual(bad, []);
    assert.deepEqual(wells, [
        { row: 31, col: 47 },
        { row: 26, col: 0 },
    ]);
});

test("empty input is no wells and no errors", () => {
    assert.deepEqual(parseWellList("  \n ", PLATE_96), { wells: [], bad: [] });
});
