# Delete several plates of a run at once — design

Date: 2026-12-07 · Branch: `run-plate-delete`

## Problem

A run's **Data Summary** lists its plates, each with a **Delete** link that
removes that plate's readouts from the run and asks first. A run of 16 plates
(vault 6884, run 1000016191) takes 16 clicks and 16 confirmations. CDD's only
bulk option is *Delete this run*, which also takes the run's details and files.

## What it does

Tick boxes in the plates table and one **Delete N selected** — the same thing
the readout table on *All Data* already has (`run-readout-filter/selection.js`).

- A box before each plate's Delete link, and one in the header that ticks
  every plate shown. Unticking the header clears the whole selection.
- A row without CDD's Delete link (no permission) gets no box.
- When the run has more plates than the page shows (the plate column's
  "N Plates" is larger than the row count) and every shown plate is ticked,
  the bar offers **Select all N plates in this run**. The other plates are
  read from CDD's own pages, `<run>?page[plates]=1, 2, …`, until N are found
  or a page brings nothing new. If the count does not come out to N, nothing
  is added and the bar says so.
- **Delete N selected** asks once, in the bar: the count, the first five
  names ("and 11 more", full list in the tooltip), **Delete N plates** and
  **Cancel**.
- While it runs the bar reads "Deleting 3 of 16…". Afterwards the page is
  reloaded, so counts and protocol averages are CDD's again.
- Always on, no setting: it does nothing until a box is ticked.

## How it deletes

Exactly what the plate's own link does (rails-ujs, `data-method="delete"
data-remote="true"`):

```
DELETE /vaults/<v>/runs/<r>?plate=<plateId>&page[plates]=…&sort_by=…
X-CSRF-Token: <meta csrf-token>
X-Requested-With: XMLHttpRequest
```

One plate at a time, in table order, stopping at the first one CDD refuses:
"Deleted 3 of 16; CDD refused <name>. Reloading…".

### The guard

`DELETE` on the same path **without** `plate` deletes the whole run. So:

- The URL is taken from the plate's own Delete link and sent only if its path
  is this run's path and it carries exactly one `plate` parameter equal to the
  row's plate id (`plateDeleteUrl` in `model.js`). Anything else stops the run
  before the request.
- `redirect: "manual"`: a 302 would make the browser repeat the DELETE on the
  redirect target. A redirect counts as a refusal.

## Code

`src/content/features/ui-fixes/run-plate-delete/`

- `model.js` — no DOM: `plateIdOfRow`, `runPathOf`, `totalPlates`,
  `plateDeleteUrl`, `nameSummary`, `deletePlates(plates, runPath, { fetch,
  csrf, onProgress })`.
- `index.js` — boxes, bar, page walk. The table (`#run-plates`) is a
  bigDataTable of four clones: the selection is kept by plate id and painted
  onto every clone, and after adding boxes to `.cells` the clones are rebuilt
  through the existing page-world bridge with CDD's own options
  (`fixedRowHeaders: true, fixedRowHeaderCount: 2`).

## Testing

- `tests/run-plate-delete-model.test.js`: the guard (missing, empty, foreign,
  doubled `plate`; other path; other host), no request for a bad URL, stop at
  the first refusal, redirect treated as refusal, header count parsing.
- Live: vault 1000000109 only. Vault 6884 is real data — nothing is deleted
  there while testing.
