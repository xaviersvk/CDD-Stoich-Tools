// shared/well-list.js — parse a pasted list of wells ("A1, A2, H12", "B3-B10",
// one well per line from an Excel column ...) into grid coordinates.
//
// DOM-free so it can be unit-tested; the control-layout toolbar hands it the
// plate's own row and column header labels, so the plate decides what "AF" or
// "48" means and a well outside the plate is reported, never guessed.
//
// Accepted
// --------
//   - A well: row letters + column number, any case, leading zeros fine:
//     "A1", "a01", "AF48".
//   - A rectangle between two wells: "A1-B4", "A1:B4", "A1–B4" (en dash).
//   - Any separator between items: comma, semicolon, whitespace, newline, tab.
//     Spaces around a range dash are tolerated ("A1 - A12").

const RANGE_DASH = /\s*[-–—:]\s*/g;
const WELL = /^([A-Za-z]{1,2})0*(\d{1,3})$/;

/**
 * @param {string} text
 * @param {{ rowLabels: string[], colLabels: string[] }} plate
 *   Header text in grid order, e.g. ["A".."H"] and ["01".."12"].
 * @returns {{ wells: Array<{ row: number, col: number }>, bad: string[] }}
 *   `wells` is de-duplicated, in the order first named. `bad` lists every item
 *   that is not a well on this plate, as typed.
 */
export function parseWellList(text, plate) {
    const rowIndex = new Map(plate.rowLabels.map((label, i) => [String(label).trim().toUpperCase(), i]));
    const colIndex = new Map(plate.colLabels.map((label, i) => [Number.parseInt(String(label), 10), i]));

    function locate(token) {
        const match = WELL.exec(token);
        if (!match) return null;
        const row = rowIndex.get(match[1].toUpperCase());
        const col = colIndex.get(Number.parseInt(match[2], 10));
        return row === undefined || col === undefined ? null : { row, col };
    }

    const wells = [];
    const seen = new Set();
    const bad = [];

    function add(row, col) {
        const key = `${row},${col}`;
        if (seen.has(key)) return;
        seen.add(key);
        wells.push({ row, col });
    }

    const items = String(text ?? "")
        .replace(RANGE_DASH, "-")
        .split(/[\s,;]+/)
        .filter(Boolean);

    for (const item of items) {
        const ends = item.split("-");
        if (ends.length === 1) {
            const well = locate(ends[0]);
            if (well) add(well.row, well.col);
            else bad.push(item);
            continue;
        }

        const a = ends.length === 2 ? locate(ends[0]) : null;
        const b = ends.length === 2 ? locate(ends[1]) : null;
        if (!a || !b) {
            bad.push(item);
            continue;
        }
        for (let r = Math.min(a.row, b.row); r <= Math.max(a.row, b.row); r += 1) {
            for (let c = Math.min(a.col, b.col); c <= Math.max(a.col, b.col); c += 1) add(r, c);
        }
    }

    return { wells, bad };
}
