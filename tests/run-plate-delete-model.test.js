import { test } from "node:test";
import assert from "node:assert/strict";

import {
    deletePlates,
    nameSummary,
    plateDeleteUrl,
    plateIdOfRow,
    runPathOf,
    totalPlates,
} from "../src/content/features/ui-fixes/run-plate-delete/model.js";

const RUN = "/vaults/6884/runs/1000016191";
const href = (query) => `${RUN}?${query}`;

test("a plate row's id gives the plate id", () => {
    assert.equal(plateIdOfRow("plate_1000010513"), "1000010513");
    assert.equal(plateIdOfRow("detail_row_5"), null);
    assert.equal(plateIdOfRow("plate_"), null);
    assert.equal(plateIdOfRow(""), null);
});

test("the run path is read off any of the run's tabs", () => {
    assert.equal(runPathOf(RUN), RUN);
    assert.equal(runPathOf(`${RUN}/readouts`), RUN);
    assert.equal(runPathOf("/vaults/6884/protocols/12"), null);
});

test("the plate column's sort link gives the run's plate count", () => {
    assert.equal(totalPlates("16 Plates"), 16);
    assert.equal(totalPlates(" 1 Plate\n"), 1);
    assert.equal(totalPlates("1,204 Plates"), 1204);
    assert.equal(totalPlates("Plates"), null);
});

test("the protocol's plate count in the header is not the run's", () => {
    // The header row as CDD renders it: no space after "16 Plates".
    const row = "16 PlatesProtocol Averages: BodipyZ′-factor (controls)0.63 ± 0.126 (n = 24 plates)";
    assert.equal(totalPlates(row), null);
    assert.equal(totalPlates("0.63 ± 0.126 (n = 24 plates)"), null);
});

test("the plate's own Delete link is the URL that is sent", () => {
    const link = href("page%5Bplates%5D=1&plate=1000010513&sort_by=name&sort_direction=asc");
    assert.equal(plateDeleteUrl(link, "1000010513", RUN), link);
});

test("no URL without exactly this plate: that DELETE would take the whole run", () => {
    assert.equal(plateDeleteUrl(RUN, "1000010513", RUN), null);
    assert.equal(plateDeleteUrl(href("sort_by=name"), "1000010513", RUN), null);
    assert.equal(plateDeleteUrl(href("plate="), "1000010513", RUN), null);
    assert.equal(plateDeleteUrl(href("plate=7"), "1000010513", RUN), null);
    assert.equal(plateDeleteUrl(href("plate=1000010513&plate=7"), "1000010513", RUN), null);
    assert.equal(plateDeleteUrl(href("plate=1000010513"), "", RUN), null);
    assert.equal(plateDeleteUrl("", "1000010513", RUN), null);
});

test("no URL for another run, another kind of page or another host", () => {
    assert.equal(plateDeleteUrl("/vaults/6884/runs/5?plate=1", "1", RUN), null);
    assert.equal(plateDeleteUrl(`${RUN}/readouts?plate=1`, "1", RUN), null);
    assert.equal(plateDeleteUrl(`https://example.com${RUN}?plate=1`, "1", RUN), null);
    assert.equal(plateDeleteUrl(`//example.com${RUN}?plate=1`, "1", RUN), null);
});

test("names are cut to the first few", () => {
    assert.equal(nameSummary(["a", "b"]), "a, b");
    assert.equal(nameSummary(["a", "b", "c", "d", "e", "f", "g"]), "a, b, c, d, e and 2 more");
});

const plate = (id, link = href(`plate=${id}`)) => ({ id, name: `P${id}`, href: link });

function fakeFetch(answers = {}) {
    const calls = [];
    const fetch = async (url, init) => {
        calls.push({ url, init });
        return answers[url] || { ok: true, status: 200, type: "basic" };
    };
    return { fetch, calls };
}

test("every plate is deleted with its own URL, the token and no redirect following", async () => {
    const { fetch, calls } = fakeFetch();
    const progress = [];
    const deleted = await deletePlates([plate("1"), plate("2")], RUN, {
        fetch,
        csrf: "tok",
        onProgress: (done, total) => progress.push(`${done}/${total}`),
    });

    assert.equal(deleted, 2);
    assert.deepEqual(calls.map((c) => c.url), [href("plate=1"), href("plate=2")]);
    assert.equal(calls[0].init.method, "DELETE");
    assert.equal(calls[0].init.redirect, "manual");
    assert.equal(calls[0].init.headers["X-CSRF-Token"], "tok");
    assert.deepEqual(progress, ["1/2", "2/2"]);
});

test("a plate without a safe URL stops the run before any request for it", async () => {
    const { fetch, calls } = fakeFetch();
    await assert.rejects(
        deletePlates([plate("1"), plate("2", RUN), plate("3")], RUN, { fetch, csrf: "tok" }),
        (failure) => failure.deleted === 1 && failure.plate.id === "2",
    );
    assert.deepEqual(calls.map((c) => c.url), [href("plate=1")]);
});

test("the first refusal stops the run", async () => {
    const { fetch, calls } = fakeFetch({ [href("plate=2")]: { ok: false, status: 403, type: "basic" } });
    await assert.rejects(
        deletePlates([plate("1"), plate("2"), plate("3")], RUN, { fetch, csrf: "tok" }),
        (failure) => failure.deleted === 1 && failure.plate.id === "2" && /403/.test(failure.error.message),
    );
    assert.equal(calls.length, 2);
});

test("a redirect is a refusal, not something to follow", async () => {
    const { fetch, calls } = fakeFetch({ [href("plate=1")]: { ok: false, status: 0, type: "opaqueredirect" } });
    await assert.rejects(
        deletePlates([plate("1"), plate("2")], RUN, { fetch, csrf: "tok" }),
        (failure) => failure.deleted === 0 && /redirect/.test(failure.error.message),
    );
    assert.equal(calls.length, 1);
});
