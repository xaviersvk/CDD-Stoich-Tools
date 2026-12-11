// eln-step/model.js — pure half of the previous / next entry arrows.
//
// CDD's entries list (GET /vaults/<v>/eln/entries, Accept: application/json)
// has no sort or page-size parameter we can pass, and each row carries its
// structures (~85 kB for a reaction entry), so we never pull the whole list.
// Instead we ask for the author's entries created in a window of days next
// to the current one and pick the nearest; an empty window is widened.
// The list already honours the projects ticked in the left sidebar.
//
// Filter shape, read off CDD's own filter UI (vault 1000000109, 2026-12-11):
//   Author:  field_name=Author,  data_type_name=PickList, style "has",
//            field_values[]=<user id>
//   Created: field_name=Created, data_type_name=Date,     style "from",
//            field_values[]=<from YYYY-MM-DD>&field_values[]=<to>, both
//            inclusive, either may be "" for open-ended.
// `page` is 0-based, 30 rows a page.

export const PAGE_SIZE = 30;

// Days on the far side of the current entry. null = no limit.
export const WINDOWS_DAYS = [7, 60, 365, null];

const DAY_MS = 24 * 60 * 60 * 1000;

/** "2026-08-18T22:28:57.000+02:00" → "2026-08-18" shifted by `days`. */
export function shiftDay(isoDate, days) {
    const [y, m, d] = String(isoDate).slice(0, 10).split("-").map(Number);
    const t = Date.UTC(y, m - 1, d) + days * DAY_MS;
    return new Date(t).toISOString().slice(0, 10);
}

/**
 * The Created range to ask for. The first window starts a day behind the
 * entry: CDD may read the date in another time zone than the one created_at
 * is written in, and pickNeighbour compares exact timestamps anyway. A wider
 * window starts where the previous one ended (sharing that one day), so the
 * days already searched, the current entry with its structures among them,
 * are not downloaded again.
 * @param {"prev"|"next"} direction
 * @param {string} createdAt  the current entry's created_at
 * @param {number|null} windowDays
 * @param {number} [afterDays]  the previous window's size; 0 for the first
 */
export function createdRange(direction, createdAt, windowDays, afterDays = 0) {
    const near = afterDays > 0 ? afterDays : -1;
    if (direction === "next") {
        return {
            from: shiftDay(createdAt, near),
            to: windowDays == null ? "" : shiftDay(createdAt, windowDays),
        };
    }
    return {
        from: windowDays == null ? "" : shiftDay(createdAt, -windowDays),
        to: shiftDay(createdAt, -near),
    };
}

/** Query string for the author's entries created in [from, to]. */
export function entriesQuery({ authorId, from, to, page = 0 }) {
    const q = new URLSearchParams();
    q.set("query_filters[0][eln_field_definition_id]", "");
    q.set("query_filters[0][field_name]", "Author");
    q.set("query_filters[0][data_type_name]", "PickList");
    q.set("query_filters[0][filter_style_key]", "has");
    q.append("query_filters[0][field_values][]", String(authorId));
    q.set("query_filters[1][eln_field_definition_id]", "");
    q.set("query_filters[1][field_name]", "Created");
    q.set("query_filters[1][data_type_name]", "Date");
    q.set("query_filters[1][filter_style_key]", "from");
    q.append("query_filters[1][field_values][]", from);
    q.append("query_filters[1][field_values][]", to);
    q.set("page", String(page));
    return q.toString();
}

function sortKey(entry) {
    return [Date.parse(entry.created_at), Number(entry.id)];
}

function compare(a, b) {
    return a[0] - b[0] || a[1] - b[1];
}

/**
 * The entry right before / after `current` by creation time (id breaks ties,
 * two entries created in the same second). Null when there is none.
 * @param {Array<{id:number, created_at:string}>} entries
 * @param {{id:number, created_at:string}} current
 * @param {"prev"|"next"} direction
 */
export function pickNeighbour(entries, current, direction) {
    const here = sortKey(current);
    let best = null;
    let bestKey = null;
    for (const entry of entries) {
        if (Number(entry.id) === Number(current.id)) continue;
        const key = sortKey(entry);
        if (Number.isNaN(key[0])) continue;
        const c = compare(key, here);
        if (direction === "next" ? c <= 0 : c >= 0) continue;
        if (!best || (direction === "next" ? compare(key, bestKey) < 0 : compare(key, bestKey) > 0)) {
            best = entry;
            bestKey = key;
        }
    }
    return best;
}

/** What the arrow keeps of a neighbour. */
export function summarise(entry) {
    return entry ? { id: Number(entry.id), identifier: entry.identifier || "", title: entry.title || "" } : null;
}

/** Tooltip for an arrow. */
export function arrowTitle(direction, neighbour) {
    if (neighbour === undefined) return direction === "next" ? "Your next entry" : "Your previous entry";
    if (neighbour === null) {
        return direction === "next"
            ? "No later entry of yours in the selected projects"
            : "No earlier entry of yours in the selected projects";
    }
    const label = [neighbour.identifier, neighbour.title].filter(Boolean).join(" – ");
    return `${direction === "next" ? "Next" : "Previous"}: ${label}`;
}
