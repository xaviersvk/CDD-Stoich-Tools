// content/features/ui-fixes/run-plate-delete/model.js
//
// The DOM-free half of "Delete selected" for a run's plates: reading ids and
// counts, and the deleting itself with the fetch handed in.
//
// The one rule that matters: a plate is deleted with
//   DELETE /vaults/<v>/runs/<r>?plate=<plateId>
// and the same DELETE without `plate` deletes the whole run. plateDeleteUrl
// is the only way to a URL, and it gives none unless the plate is in it.

// Any origin will do: it only makes a relative href parseable and shows up an
// absolute one pointing elsewhere.
const BASE = "https://cdd.invalid";

const NAMES_SHOWN = 5;

// "plate_1000010513" → "1000010513"
export function plateIdOfRow(rowId) {
    const match = /^plate_(\d+)$/.exec(rowId || "");
    return match ? match[1] : null;
}

// The run's own path, from whichever of its tabs the location is on.
export function runPathOf(pathname) {
    const match = /^\/vaults\/\d+\/runs\/\d+/.exec(pathname || "");
    return match ? match[0] : null;
}

// The plate column's sort link, "16 Plates" → 16. The whole text and nothing
// else: the header row also says "(n = 24 plates)" under every readout, the
// protocol's count, not this run's.
export function totalPlates(linkText) {
    const match = /^\s*(\d[\d,]*)\s+Plates?\s*$/i.exec(linkText || "");
    return match ? Number(match[1].replace(/,/g, "")) : null;
}

// The path + query of a plate's Delete link, or null when it is not, beyond
// doubt, "delete this one plate from this run".
export function plateDeleteUrl(href, plateId, runPath) {
    if (!href || !runPath || !/^\d+$/.test(plateId || "")) return null;

    let url;
    try {
        url = new URL(href, BASE);
    } catch {
        return null;
    }
    if (url.origin !== BASE) return null;
    if (url.pathname !== runPath) return null;

    const plates = url.searchParams.getAll("plate");
    if (plates.length !== 1 || plates[0] !== plateId) return null;

    return url.pathname + url.search;
}

export function nameSummary(names) {
    if (names.length <= NAMES_SHOWN) return names.join(", ");
    return `${names.slice(0, NAMES_SHOWN).join(", ")} and ${names.length - NAMES_SHOWN} more`;
}

// Delete the plates one at a time. Resolves with how many went; rejects with
// { deleted, plate, error } at the first one that cannot be or is not deleted.
//
// redirect "manual": a 302 answer would have the browser repeat the DELETE on
// wherever it points. A redirect is treated as a refusal instead.
export async function deletePlates(plates, runPath, { fetch, csrf, onProgress }) {
    let deleted = 0;
    for (const plate of plates) {
        try {
            const url = plateDeleteUrl(plate.href, plate.id, runPath);
            if (!url) throw new Error(`plate ${plate.id}: no safe Delete URL`);

            const response = await fetch(url, {
                method: "DELETE",
                credentials: "include",
                redirect: "manual",
                headers: {
                    "X-CSRF-Token": csrf,
                    "X-Requested-With": "XMLHttpRequest",
                    Accept: "text/javascript, application/javascript, */*;q=0.5",
                },
            });
            if (response.type === "opaqueredirect") throw new Error(`plate ${plate.id}: answered with a redirect`);
            if (!response.ok) throw new Error(`plate ${plate.id}: HTTP ${response.status}`);
        } catch (error) {
            throw { deleted, plate, error };
        }
        deleted += 1;
        onProgress?.(deleted, plates.length);
    }
    return deleted;
}
