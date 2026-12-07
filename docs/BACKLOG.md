# Backlog

Ideas and requests that are understood but deliberately not built yet. Each
entry records what was already investigated, so picking it up does not mean
starting the research over.

Priority is about **when we would spend time on it**, not about how useful it
would be.

---

## Next up

### One shared document watcher — Firefox says the extension slows it down

Decided 2026-12-07: **to be done.** Firefox now shows "the extension is slowing
down the browser" often. Which pages, and whether on load or while typing, was
asked and not yet answered — ask again before starting.

**Where it stands today**

- 42 features call `watchDocument` (`content/utils/dom.js`), which gives each
  its **own** `MutationObserver` on the document root and its own
  `requestAnimationFrame`. About 13 more carry a private document-wide
  observer. So roughly 55 callbacks wake on any DOM change and each sweeps the
  page again.
- Measured 2026-12-07 in Chrome on a run page (6 073 nodes): one no-op DOM
  mutation costs **14 ms** of frame work (median of 30, max 30 ms) against
  0.4 ms for a frame without one. CDD's own share of that was not separated.
  Idle, the page had 0 mutations in 4 s — no feedback loop there.
- This agrees with the 2026-09-10 measurement below
  ([What a link-heavy ELN costs](#what-a-link-heavy-eln-costs--measured-2026-09-10)):
  delivery to many observers is free, the sweeps inside the callbacks are the
  cost, and it grows with node count. There were 36 document-wide observers
  then.
- Not measured in Firefox.

**What to build**

1. **`watchDocument` becomes one observer and one frame** for everyone, with
   per-callback timing behind a switch (count and accumulated ms, dumped
   sorted). No behaviour change. This is item 1 of
   [Measure what the extension costs the browser](#measure-what-the-extension-costs-the-browser)
   and moves all 42 users at once; the ~13 private observers follow one by one.
   Merging alone saves little — it is what makes the next steps possible.
2. **Page guards**, driven by those numbers: a feature says which paths it
   lives on and is not called elsewhere. The list of callbacks with no guard
   is in the 2026-09-10 entry, finding 1. Expected to be the largest gain.
3. **Skip our own mutations**: a change inside an element the extension made
   should not wake every watcher.
4. **Slice a long batch** across frames if one callback still dominates.

**Risk.** Step 2: a wrong path test silently switches a feature off on some
page. Move features one at a time, not in one commit.

### Store pages — redo the screenshots

The text side is done (2026-09-07): AMO is saved and live with the
description, homepage, support link and privacy policy from
[`store/listing.md`](../store/listing.md); the Chrome listing was pasted the
same day and goes through Google's review. The subtitle on Chrome comes from
`manifest.description`, already changed; it lands with the next version
bump.

**Screenshots** were deliberately left out. Chrome has ~27 and AMO 5, mostly
the old panel; nothing shows Column Manager, plate maps, the location tree
or scan racks. Next step is a shot list of 6–8 screens to take from a real
vault, crop to 1280×800 and upload in the same order in both stores.

### 15.7.0 reload test — the suffix that counts products

Built and committed on 2026-08-28, branch `eln-id-product-ordinal`, **not
merged and not tagged**. The pure part is covered — 28 cases over
`eln-id-carry.js` in node — but everything below is DOM-bound and could only
be checked on a live entry.

What changed: the ELN-ID suffix counts the entry's PRODUCTS instead of its
stoichiometry tables (so a reaction with two products stops registering both
under one Internal ID), and a Register link on a non-product row no longer
writes anything at all.

*To test,* after reloading the unpacked extension and refreshing the page:

1. **Two products in one reaction.** Their two Register links must pre-fill
   `MDX-…` and `MDX-…B` (in whichever style is picked), not the same string
   twice.
2. **The panel button on those same two product cards** must offer exactly
   those two strings. The two routes agreeing is the point of the change.
3. **A reagent row.** Its Register link must leave *Internal ID* empty.
4. **An entry with a parallel (bulk) block.** Its products still read `-1A`,
   `-1B`, and the entry's ordinary product is not pushed along by them. This
   is the riskiest one: the parallel branch is asked before the payload
   precisely because parallel rows print no row number, and that ordering has
   been reasoned about but not seen to work.
5. **Flipping the style or *Mark the first product too*** takes effect on the
   open entry, no reload.

If it passes: merge to `main --no-ff`, tag `v15.7.0`, push both. If test 1 or
2 fails, the thing to look at first is whether the product rows of one table
arrive in the payload in the order the table displays them —
`productOrdinalOf()` in `src/shared/eln-id-carry.js` assumes they do, and the
design doc says so in as many words.

### Two things 14.11.0 shipped without proving

The ELN-id-to-batch write went out on 2026-08-21. Both claims below are
written as *unverified* in `CHANGELOG.md` rather than assumed; neither is a
known bug, and neither could be tested on the entry we had.

**1. The uniqueness collision.** *Internal ID* is `unique_value: true` in vault
6884, so an entry with two products pushed to the same ELN ID should have its
second write refused by CDD — the design deliberately does not predict the
refusal or invent a suffix to dodge it, it just shows what CDD said. Test entry
`2504170` turned out to hold exactly **one** product with an empty *Internal
ID*, so the second write never happened.

*To test:* an entry with two or more products whose batches both have an empty
*Internal ID*. Push both. Expect the second card to report CDD's own refusal
text, and expect the batch to be untouched.

**2. Enrichment of products that HAVE a sample.** The pass originally gated on
`hasSample === false`; the last commit of the release widened it so products
join whether or not they have a sample, because a sampled product can have an
empty *Internal ID* just as easily. All seven sampled products in `2504170`
already had one, so the widened path was never seen to do anything.

*To test:* a product with an inventory sample whose batch has an empty
*Internal ID*. Expect the button to appear on it.

### Mentions: say which row a deduped mention matched

Agreed in outline on 2026-08-21 and never started. The panel currently collapses
mentions that already appear in the stoichiometry table into a bare count — "21
mention(s) already in the table" — which tells you the number and nothing you
can act on.

Three pieces, in order:

1. `splitMentionsAlreadyShown` keeps a `Set`; make it a `Map` so it remembers
   **which table row** each deduped mention matched.
2. A `¶` chip on the table card, marking rows that are also mentioned in the
   entry text.
3. The count becomes an expandable list whose entries scroll to the matching
   card in the panel.

**Open question, asked and never answered:** should that list default to
collapsed? The count is currently one line; an always-open list of 21 entries
is not.

### Qodana findings — triaged 2026-08-19, items 1–4 done and measured 2026-08-21

**2026-09-30.** Red since 2026-08-25 (HIGH 14, MODERATE 112). Brought back to
HIGH 0 and a ratchet of 93: the per-finding walk is in `qodana.yaml`.
`ExceptionCaughtLocallyJS` is excluded there: guard-throws inside a try are
house style. All 14 clones were then merged into shared helpers, including
the rAF + MutationObserver boilerplate below (`watchDocument` in
`content/utils/dom.js`, 21 callers; the timer-based and observer-keeping
sites stay hand-written on purpose). `doc.write` still stays: `srcdoc` would
switch the doctype-less print sheet from quirks to standards mode and change
its layout.

**Where it stands.** `main` reports **94** (63 ignored promises, 24 deprecated,
7 clones) against a ratchet of 80, so the check has been **red**. Branch
`qodana-chrome-types` brought it to **74** in CI, and 14.11.0 took it to
**76** — 70 promises, 4 clones, 2 deprecated. The ratchet sits at **76**.
The +2 are two more of the options page’s independent `init*UI()` calls, the
same deliberate shape as the eleven beside them. Still far from the agreed
ceiling of 20; see "What is left" below for the only honest ways there.

**A fifth change was needed, and it was a CI defect.** The first run of the
branch reported **90**, not the ~72 predicted: deprecated had gone 24 → 23, so
item 2 had done nothing at all. The workflow never ran `npm ci`, so there was
no `node_modules`, `jsconfig.json`'s `types: ["chrome"]` resolved to nothing,
`chrome` stayed an unresolved global, and every `chrome.*.addListener` was
resolved against the DOM — landing on the deprecated
`MediaQueryList.addListener`. Adding a setup-node + `npm ci` step took the run
to 74. **A config change that depends on a dependency is worth nothing until
something installs it.**

**Judge counts by CI, never by a local run.** Locally it reports 70: the clone
check does not run at all, and a dev machine's untracked `.idea/workspace.xml`
already tells WebStorm what `chrome` is regardless of config. Reproducing CI
needs the cloud token (GitHub secret `QODANA_TOKEN_2139620105`, same value in
the Qodana Cloud project settings — do **not** commit it):

```
qodana scan --image jetbrains/qodana-js:2026.1 --results-dir <tmp>
```

`<tmp>/qodana.sarif.json` then carries every finding with `file:line`.

#### 1. Paste/Fill race in the run-definition toolbar — DONE, a real bug

`src/content/features/run-form-templates/toolbar.js`

Paste and Fill wrote into the **same** `panel` element and neither disabled the
other's button while it ran. `applyPaste` walks its plan one `writeField` at a
time, each polling through `waitFor`/`setTimeout` — seconds on a definition with
picker or BatchLink fields. Press Fill mid-write and, when the paste resolved,
`renderPasteOutcome` called `panel.replaceChildren()` over the dropdown the user
was looking at and appended a second Close bar; `panel.dataset.mode` was still
`"fill"`, so the storage listener later redrew the fill panel over the paste
report.

Fixed by promoting the 14.7.0 render token to **one token per panel consulted by
every writer** — `renderFillPanel`, `renderSavePanel`, `renderEditedLinesPanel`,
`runPaste`, `pasteLines`, plus `closePanel` and the edit-mode teardown, which
are writes too. Each claims before its first `replaceChildren()` and bails after
every `await` when it is no longer the latest.

**It cleared zero findings.** The triage guessed "up to 4" and was wrong: the
three surviving hits (`:212`, `:249`, `:264`) are at the *call sites* — click
handlers that must not block, and a storage listener — which stay
fire-and-forget by design. Worth doing entirely on its own merits.

#### 2. Make `chrome` resolve — DONE, 24 → 2 (but only after the workflow fix)

`@types/chrome` as a devDependency plus `jsconfig.json` with
`compilerOptions.types: ["chrome"]`.

All 22 (later 24) "Deprecated symbol used" hits were checked individually and 20
were false: `chrome` was an unresolved global, so the analyser resolved the
method name against the DOM and landed on `MediaQueryList.addListener`, which
*is* deprecated. `chrome.storage.onChanged.addListener` is current MV3 API and
the only way to observe storage changes.

As predicted, correct typings surfaced **five new** promise findings —
`chrome.storage.local.set` is finally known to return one. That is the change
working, not a regression.

The two that remain are real and stay: `document.execCommand("copy")` and
`doc.write` (see "What NOT to do").

#### 3. The nine `shared/` helpers without a `try/catch` — DONE, 0 findings moved

`saveFieldMap`, `savePrefixColorMap`, `saveAutoFillEnabled`,
`clearRegistrationFormLastUsed` and the four other `saveRegistrationForm*`
writers now wrap their `chrome.storage.local.set` exactly like every sibling in
`shared/` already did, with the same reason: "Extension context invalidated" —
the extension was reloaded while an old content script was still alive.

Seven **content-script** call sites let those promises float, so each was a
genuine unhandled rejection on every reload with a CDD tab open. It never broke
the page (isolated world, console noise only). Fixing it in the helpers rather
than with `.catch()` at seven call sites is what makes the fire-and-forget calls
honest rather than merely quiet — and it is also why the finding count did not
move: Qodana flags the call site, not the callee.

#### 4. Five duplications — DONE, 7 → 4

1. `plate-list-export.js` ↔ `plate-location-export.js` — 29 identical lines
   (`mapLimit` over plates, `getPlateInfo` each, progress, cancel check, numeric
   sort, `downloadCsv`) extracted to
   `ui-fixes/plate-location-csv.js` as `resolveAndDownloadPlateLocations({
   plates, status, stop })`. The differing `WARN_THRESHOLD` (500 vs 1000) and
   the two `finally` blocks stayed in the callers.
2. `registration-form-default.js` ↔ `slurp-type-default.js` — `optionNames` and
   `applyOrder` moved to `ui-fixes/entity-type-select.js` as `applyOptionOrder(
   select, order)`. It sits in `ui-fixes/`, not `shared/`, because `shared/` is
   deliberately DOM-free — the options page imports it.
3. The same pair's `chrome.storage.onChanged` listener with its three-key filter
   became `onRegistrationFormSettingsChanged(cb)` in
   `shared/registration-form.js`.
4. The `positionBubble` pair in the two plate tooltips became
   `positionAtCursor(el, event)` in `content/utils/dom.js`. They differed in one
   line — the map tooltip clamped the flipped-above position with `Math.max(pad,
   …)`, the location one did not, so a tall bubble near the bottom of a long
   plate map could sit off the top of the screen. Both took the clamped form.
5. `sample-panel.js` — the clone here *was* the reaction badge, which 14.10.1
   deleted. What was left is four badges built the same three lines each, now
   one `cardTopBadge(className, text, title)`.

**Four clones remain, not the two predicted.** Two are the rAF +
`MutationObserver` boilerplate left alone deliberately (see "What NOT to do").
The other two are unidentified: the clone check does not run locally, and the
per-location detail only exists in the cloud report for the run. Open it and
name them before deciding whether they are worth merging.

**Smoke-tested 2026-08-21:** both plate export paths and both entity-type
picklists behave as before. Worth repeating if any of them is touched again —
they run against live CDD pages and have no test coverage.

#### What is left, and the honest choice

The remaining ~68 are `JSIgnoredPromiseFromCall`, and the triage found ~46 of
them deliberate. Getting to 20 means one of:

- **Scope the inspection off `src/options/` and `src/shared/`.** Now defensible
  in a way it was not before item 3: every `shared/` writer guards itself, so a
  floating call there cannot reject. The options page's eleven independent
  `init*UI()` calls are the same story — one section failing must not stop the
  other ten.
- **Take a baseline** (`--baseline qodana.sarif.json`), which counts only what a
  change adds and freezes the rest out of sight.

Do not `await` or `void` the rest. They are deliberate: the content-script
startup warm-ups that already carry "fire-and-forget" comments, debounced writes
inside `setTimeout` that *cannot* be awaited, and long-running click handlers
with their own re-entry guard and `try/catch/finally`. Silencing them means ~40
lines of `.catch(() => {})` in front of callees that already swallow the error.

#### What NOT to do

- **`document.execCommand("copy")` (`content/utils/clipboard.js:19`) stays.** It
  is the fallback after `navigator.clipboard.writeText` is missing or rejects
  (unfocused document, gesture window drift — routine on a Turbo app), and it is
  still the only synchronous clipboard write in Chromium and Firefox.
- **`doc.write` (`inject/print/dispatcher.js:57`) stays for now.** `srcdoc` is
  the replacement and is available in both browsers, but it populates
  asynchronously, so `waitForImages` would have to move into an
  `iframe.addEventListener("load", …)`. A restructure of the print path in a
  repo with no test suite, for a rarely exercised feature — not worth it to move
  a number.
- **Do not merge the rAF + `MutationObserver` boilerplate to chase findings.**
  Qodana flagged 3 copies of an idiom that appears ~21 times (`let scheduled =
  false` occurs 21× in `src/`). A `watchDocument(run, opts)` helper in
  `content/utils/dom.js` is the right refactor and would delete ~150 lines — but
  it touches ~25 feature entry points and a bug in it breaks every feature at
  once. Do it because the code deserves it, on its own change, with a manual
  smoke pass; not for two findings.
- **Separate, real, and not fixed by any of this:** `savePrefixColorMap` is a
  whole-map replace written from both the options page and the content-script
  cache, so an options-page colour edit concurrent with a content-side prefix
  discovery can clobber the other. A lost update, unrelated to the missing
  `await`. Worth its own look.

---

## Low priority

### Measure what the extension costs the browser

Asked for on 2026-09-08, nothing built. The wish is two things at once: a
**one-off diagnosis** of which features are expensive, and a **regression
guard** that gives a comparable number release over release.

**What the code looks like today**

- `dist/assets/content.js` is **902 kB** — parsed and compiled on every CDD
  page load.
- `src/` holds **39 `new MutationObserver`**, of which **36 observe
  `document.documentElement` or `document.body` with `subtree: true`**. Every
  DOM mutation on the page is delivered to all of them; most callbacks are
  debounced through `requestAnimationFrame`.
  **Corrected 2026-09-10:** this entry used to add "which softens the callback
  cost but not the delivery", suspecting delivery. Delivery was then measured
  and is free — the cost is entirely in what the callbacks do. See
  [What a link-heavy ELN costs](#what-a-link-heavy-eln-costs--measured-2026-09-10).
- **31 `requestAnimationFrame`**, one `setInterval`, no `ResizeObserver`.
- **No `performance.mark` / `measure` anywhere.** Nothing in the extension
  knows what it costs.
- [`PERFORMANCE_AUDIT.md`](../PERFORMANCE_AUDIT.md) (2026-06-30) already called
  the observer count the biggest systemic problem — at **6–8** observers. There
  are now five times as many.

**What can be measured today, with no code**

- **Chrome Task Manager (Shift+Esc) is a trap here.** Content scripts run in
  the *page's* process, so the "Extension: CDD Stoich Tools" row shows only the
  service worker and the options page — near zero. The cost sits in the CDD tab
  row.
- **DevTools → Performance, A/B.** Record ~10 s of typical work, filter
  *Bottom-Up* by `content.js` for scripting time, watch Long Tasks (>50 ms) and
  recalculate-style; repeat with the extension toggled off in
  `chrome://extensions`. Three runs per side, or the noise swallows the
  difference.
- **Firefox `about:performance`** for a rough second reading per add-on.

**What an automatic version would need**

1. **One `MutationObserver` wrapper** that counts callbacks and accumulated ms
   per observer. One place in the code, covers 36 of the 39 suspects at once,
   and is the only way to tell whether one feature dominates or the cost is
   spread evenly.
2. **`performance.mark` around each feature's init**, so the startup cost is
   attributable feature by feature.
3. **A console dump** (`__cddPerf()`) sorted by ms, off by default.
4. **Fixtures for the repeatable run.** The vault the numbers come from must be
   identical every time, so a live vault is out. Agreed direction: capture the
   DOM of 3–4 typical pages (reaction with a stoichiometry table, inventory
   grid, plate view) **from the demo vault**, commit them, and have headless
   Chrome load them, run `content.js` and report. Re-capture when CDD changes
   its UI.

**Open question, not answered.** The repo is public. Whether demo-vault DOM can
be committed as-is, or whether the capture script has to rewrite sample IDs and
project names to neutral ones first, was asked and never settled.

**Note.** There is no test or benchmark infrastructure in this repo at all —
Vite build plus a few Node scripts. Whatever runs the fixtures is built from
scratch, including the headless browser dependency.

### What a link-heavy ELN costs — measured 2026-09-10

Asked on 2026-09-10, after Firefox started complaining on entries carrying many
entity links. Two questions: what that actually costs, and whether we throw away
the parts of a CDD API answer we do not need. Nothing built — this entry is the
measurement, so picking it up does not mean measuring again.

Measured on synthetic fixtures, not on a live vault: a payload builder for the
parser half, and a page approximating an ELN entry (chrome + a Slate body of
`a.slate-a` links) for the DOM half, run in Chrome. Absolute milliseconds are
therefore indicative; the shape of the curves is the finding.

#### The parser half is not the problem

Real `extractAllReactionRows` + `extractPrintData` over a two-reaction entry:

| entity links | body | `JSON.parse` + both parsers |
|---|---|---|
| 20 | 6 kB | 0.08 ms |
| 200 | 62 kB | 0.54 ms |
| 400 | 124 kB | 1.05 ms |

About 1 ms per autosave at 400 links. Worth one cheap fix anyway:
`getReactionFeatures()` runs **three times per payload**
(`sample-data.js:257`, `print-data.js:149`, `print-data.js:200`) and each call
does its own `JSON.parse(eln_entry.body)` plus a full walk of the document tree.
That is why `extractPrintData` measures exactly twice `extractAllReactionRows`.
Passing the features in, or memoising per payload, removes two thirds of it.

#### The DOM half is the problem

36 observers on the document root, each `requestAnimationFrame`-coalesced, means
up to 36 whole-document `querySelectorAll` calls in every frame the DOM moved.
Sweeping the 30 selectors those callbacks actually use:

| nodes | mentions selector alone | all 30 selectors |
|---|---|---|
| 4 500 | 0.21 ms | 1.2 ms |
| 18 300 | 0.99 ms | 5.2 ms |
| 38 400 | 2.11 ms | 12.8 ms |

At ~38 k nodes one sweep is 12.8 ms of a 16.7 ms frame, on every keystroke into
the Slate editor. Firefox is generally slower than Chrome on the
`a[href*="#molecule-batches"]` substring form, which is the mentions scan's own
selector (`mentions/scan.js:21`).

**Delivery is free.** 200 mutations with 0 vs 36 observers whose callbacks do
nothing: 971 ms vs 999 ms, with 7 200 callbacks delivered in the second run. The
observer *count* is not what costs; the sweeps inside the callbacks are. This is
the correction to the entry above.

**The cost tracks node count, not link count.** Links matter because they add
nodes and because each one can pull a request (below), not because the selector
is link-sensitive.

Three findings that follow from this, cheapest first:

1. **Most of those observers can never match on an ELN entry page** and still
   sweep it on every frame. No page guard in: `box-selection/init`,
   `control-layout/init`, `depleted-marker`, `dose-response-override/init`,
   `multi-position-sample-create/init`, `run-form-templates/init`,
   `ui-fixes/column-manager`, `ui-fixes/copyable-fields`,
   `ui-fixes/filter-field-picker`, `ui-fixes/inventory-grid-colors`,
   `ui-fixes/inventory-location-tree/init`, `ui-fixes/location-picker-resize`,
   `ui-fixes/options-menu-link`, `ui-fixes/plate-list-locations`,
   `ui-fixes/plate-location-export`, `ui-fixes/registration-project-mirror`,
   and `main.js watchFileDialog`. A one-line path test at the top of each
   callback is the whole fix.
2. **`mentions/init.js:60` fans out with an unbounded `Promise.all`** — one
   request per distinct molecule, all at once. The codebase already decided this
   question elsewhere and capped it at 2–3 (`api/molecule-image.js:223`,
   `api/batch-fields.js:138`), and `utils/concurrency.js` exists for it. Same
   unbounded shape in `synonym-enrichment.js:72`, `name-enrichment.js:63` and
   `batch-field-enrichment.js:94`.
3. **A latent cliff in `utils/eln-entry-id.js:26`.** Its fallback is
   `document.querySelectorAll("div, span")` followed by a `textContent` read per
   element. It sleeps only because CDD still emits
   `[data-autotest-id="entry-identifier"]`. The day that hook goes, this runs on
   every mutation frame.

#### Do we discard what we do not need?

Some of it. Trimmed properly: `api/molecule-image.js` keeps only
`{ svg, synonym }`, and both ELN parsers project onto a fixed field set.

Not trimmed:

- **`api/molecule-page.js:23` — the biggest item.** The cache holds a whole
  parsed `Document` per (vault, molecule) for the life of the tab. It is fetched
  to read one *Synonyms* row (`api/molecule-synonyms.js:86`) and a few
  registration fields (`batch-field-enrichment.js:98`). An entry linking N
  molecules retains N detached HTML documents. Extracting the handful of values
  at parse time and caching those instead would drop the document.
- **`mentions/store.js:44`** keeps the full raw sample records, referenced from
  three Maps, for the life of the tab. `buildMentionSample` reads about a dozen
  fields off each.
- **`reactionImage` is dead weight.** `print-data.js:209` copies it into every
  PRINT_DATA payload, it crosses `postMessage` by structured clone, and
  `PRINT_STATE.lastNonEmptyReactionPayloads` retains it forever — and nothing
  reads it. `print-buttons.js:754` takes the image off the DOM
  (`.ChemistryImage img`). Deleting the field costs nothing.
- **`MOLECULE_SEARCH` ships the entire search body** across `postMessage`
  (`inject/main.js`), and `search-learning.js` then walks it for
  `{ name, synonyms, moleculeId }`. That walk can run in the inject world so
  only the result crosses.
- **`hooks/fetch-hook.js` clones and `JSON.parse`s every response** on any CDD
  page, whatever its URL or size, before deciding it is uninteresting. A URL or
  `content-length` test in front of the clone would skip most of them.
- **No cache is cleared on navigation.** `resetState()` clears `STATE` but not
  `pageCache`, `moleculeSamplesCache`, `moleculeCache` or `PRINT_STATE`, so they
  accumulate across every entry visited in a tab session. Some of that is
  deliberate caching; that it is unbounded and survives the entry it belongs to
  is not a decision anyone recorded.

#### Not verified

The real node count of a CDD ELN entry page and the real size of a molecule
page, both of which set the true scale of the numbers above — that needs a
logged-in vault. On a CDD page:

```js
document.getElementsByTagName("*").length
(await (await fetch(location.pathname)).text()).length
```

The fixture-based harness the entry above asks for would make all of this
repeatable; none of the fixes listed here have to wait for it.

### Copy a column on the Visualization page

**Request.** Extend the search-results column copy
(`src/content/features/ui-fixes/search-column-copy.js`, 13.1.0/13.1.1) to the
Data Table on the visualization page, e.g.
`/vaults/<v>/searches/<id>/visualization?launched_from_search=true`.

**Why it is not a small change.** The visualization is a separate React
application, not the CDD page the rest of the extension works against.
Investigated 2026-08-12:

- **It is not a `<table>`.** `document.querySelectorAll('table')` returns
  nothing for the grid. It is nested `div`s — `.header-container`,
  `.cell-header`, inside `.rc-scrollbars-view` — with **no ARIA table
  semantics** at all (`[role="grid"]`, `[role="row"]`, `[role="columnheader"]`
  are all absent). So `buildGrid()`, which the search-results feature is built
  on, has nothing to attach to.
- **Styling classes are generated** (`css-1o3264n`, `css-jb504p`). They change
  whenever CDD rebuilds the app, so a selector aimed at them is not durable.
  Only `.cell-header` / `.header-container` look semantic enough to rely on.
- **The rows are virtualised.** Only the visible rows exist in the DOM, so
  "copy the column" cannot simply read the DOM — it would have to scroll the
  whole grid and stitch the pieces together.
- **The values are already aggregated and truncated.** The grid shows one row
  per *molecule*, not per batch, and squashes the batches into one cell:
  `001, 002, 003, …, 013` and
  `TEST-0002895-001, TEST-0002895-002, TEST-0002895-003, TEST-…` with a
  trailing ellipsis. Even a perfect DOM read would therefore yield cut-off
  strings rather than usable data.

**What a real implementation would need.** Reading the component's own state
(React fibre / the app's store) rather than the DOM, which is fragile against
every CDD release — the kind of coupling the rest of the codebase avoids.

**Workaround today.** The visualization page has CDD's own **Export**, and the
plain search results page supports the Ctrl+click column and section copy.

**Decision.** Parked at low priority (2026-08-12) — revisit only if Export
turns out not to cover the need.

---

## Stoichiometry table copy — disabled, cause not yet isolated

**Status.** `initStoichTableCopy()` is commented out in `src/content/main.js`
as of **15.4.3**. The module still builds and one line brings it back.

**Symptom.** Insert an entity link into an ELN entry with `@`, then edit the
stoichiometry table in the **same page session**, and the link — plus anything
else typed since the page loaded — disappears. Reload between the two steps and
it survives, which is why it looked intermittent for a long time.

**Cause.** `src/content/features/ui-fixes/stoich-table-copy.js`. Bisected on
2026-08-25 with a page-side kill list over 25 feature inits: with only this
module running the fault reproduces; with only `stoich-amount-editing.js`
running it does not; with the extension off it never happens.

**Which part of it is still open.** Two suspects were tested and neither is the
answer on its own:

- `suppressDraggables()` — rewrote the `draggable` attribute on the reaction
  `<figure>` and the batch `<a>`, both nodes Slate owns. Replaced with a
  cancelled `dragstart` (no DOM write at all). **Did not fix it.**
- the `user-select: text !important` rule, which lifts Slate's void
  protection — ruled out in a separate run.

That leaves the capture-phase gesture handlers (`pointerdown`, `pointerup`,
`mousedown`, `mouseup`, `click`, `dblclick`), the `copy` handler, and
`markTables()` adding `cdd-stoich-selectable` to a `<table>` inside the editor.

**The failure chain, measured.** Worth keeping, because every visible symptom is
the *end* of it and points away from the real cause:

1. a Slate transform throws `undefined is not iterable (cannot read property
   Symbol(Symbol.iterator))` inside `Object.withoutNormalizing` — no extension
   frames anywhere on the stack
2. CDD's error boundary catches it and paints *"The last action caused an
   error. If the error persists, contact us."*
3. CDD reports the failure with `PUT /vaults/<v>/eln/entries/<id>` carrying
   `{"eln_entry":{"lock_version":N},"errored":true}` plus a
   `POST /eln/debugs/`
4. that reporter's `lock_version` was captured before the last autosave, so the
   server answers **422 `["Invalid entry version"]`** — this is the only thing
   visible in the console, and it is a red herring
5. the editor is recovered from an earlier document and the next autosave
   writes it back — the entry body is re-sent **byte-identical** to a previous
   version

**Ruled out along the way.** The server (saves carrying the link were accepted
and echoed back with it); `inject/hooks/fetch-hook.js` (entry saves go over
XHR, so it was never on the path); `print-buttons.js` appending a `<button>`
inside the contenteditable; the *Mentioned in text* panel source; Grammarly;
and DOM deletion (`removeChild`/`remove` never fire — the node is dropped from
Slate's model, not from the DOM).

**Plan for the next session** (parked 2026-08-26, picking up the week of
2026-08-31).

Four candidates are left in the file. Ranked:

1. **`markTables()`** — the favourite. It does
   `row.closest("table")?.classList.add("cdd-stoich-selectable")`, which writes
   an attribute onto a `<table>` **inside the Slate editor**: the same category
   of sin as `suppressDraggables()`, which was the first suspect. Worse, it is
   driven by a MutationObserver on a 200 ms debounce, so it fires again every
   time CDD re-renders the table — immediately after an autosave, which is
   exactly when the fault lands.
2. **`onGestureEvent`** — capture-phase listeners on `pointerdown`,
   `pointerup`, `mousedown`, `mouseup`, `click`, `dblclick`. It only calls
   `preventDefault`/`stopImmediatePropagation` under a Ctrl/Cmd modifier or a
   real selection drag, neither of which the reproduction uses — but it is on
   every one of those events.
3. **`onCopy`** — capture-phase `copy` on `document`. Not in the reproduction
   path at all; listed for completeness.
4. **`updateArmed`** — toggles a class on `document.documentElement`, outside
   the editor. Lowest risk.

**Method.** Do not re-enable the module for users. Put a kill list inside
`initStoichTableCopy()` itself, read from `localStorage.CDD_DIAG_STC`
(`styles`, `mark`, `gestures`, `copy`, `armed`, `dragstart`), and have the
function return immediately when the key is absent — so the shipped default
stays off and a page reload is all a test round costs. The same pattern as the
`CDD_DIAG_OFF` list used to find the module, which worked well: no extension
reload between rounds.

First round: run **only `mark`**, nothing else. If the fault appears, it is
confirmed in one step and the fix is to stop marking the table — style it by
an ancestor outside the editor, or match CDD's own `[data-autotest-id]`
attributes instead of adding a class of ours.

**Signal to measure**, not "did the link vanish" — that is confounded by
duplicate Slate node keys (three `a` nodes shared `link-node-key-1`), which
make a node persist in the body yet never render:

- `undefined is not iterable` in the console, or
- the red *"The last action caused an error"* box

Both are immediate and unambiguous. The console survives a page reload, so a
round is: set the list → reload the page → reproduce → read the console.

**Note for whoever picks this up.** CDD's own debug payload says
`"Editor data not available - likely the error did not occur in the editor"`.
That is wrong — it only means `slate_history` was not attached. The stack shows
Slate.

**Reproduction.** ELN entry, extension on: `@` → pick a batch → *Save* → wait
for *Saved* → change a value in the stoichiometry table. Both steps in one page
session. Signal to watch: `undefined is not iterable` in the console, or the red
error box.

---

## Phrases — ideas from other snippet extensions

Looked at on 2026-11-23, after comparing with *Prompt Saves* (a small
popup snippet vault in the Chrome Web Store). Two ideas were worth taking and
were **built in 19.21.0**; the rest is recorded so the comparison is not
repeated.

**Built (19.21.0)**

- **Pinning.** ☆ on a row, a *★ Pinned* group at the top of the panel tab, and
  a pinned phrase is never the one dropped at the 50-phrase cap. That last
  part is what makes it worth more here than in a plain snippet list: before
  it, a rarely copied but important phrase could vanish silently.
- **Duplicates.** *Save phrase* warns when the same text is already saved
  (*Save anyway* still allowed); a merge import skips phrases already stored.
  "Same" = plain text equal after collapsing whitespace, case kept.

**Not built**

- **Order of pinned phrases by drag.** They are sorted by name. Needs a stored
  order and drag handling in a panel that is itself draggable; only worth it
  if someone pins more than a handful.
- **Search by words.** The filter is one substring over name + categories +
  text. Matching every typed word separately ("workup EtOAc") is a few lines;
  real fuzzy matching is not needed at 50 phrases.
- **Category colours.** Cosmetic. Sample ID prefixes already have a colour
  picker (`prefix-colors.js`) whose pattern could be reused.
- **Flagging duplicates already in the list**, and warning when an edited body
  in Settings becomes the same as another phrase. Today only saving and
  importing check.
- **Sharing one phrase** — see the share code in the next section.
- **Starter phrases** for organic chemistry (workup, drying, TLC, inert
  atmosphere, purification). Asked for on 2026-11-23; five generic
  experimental-section sentences were proposed the same day and **all five
  were rejected**, so nothing ships. If it comes back, the wording has to come
  from the user, not be invented. Open question then: seed them once on first
  use, or offer them as an "Add starter phrases" button in Settings — the
  button is safer, nothing appears in a list the user did not ask for.

---

## Sharing phrases with colleagues — options, and what they cost

Analysed 2026-08-25. Nothing built; this is the decision record so the question
does not get re-opened from scratch.

**What constrains it**

- The manifest asks for **`permissions: ["storage"]` only**, with the content
  script confined to `collaborativedrug.com` and no `host_permissions`.
- The Firefox manifest declares `data_collection_permissions: required: ["none"]`.
  Anything that sends phrase text to a server changes that declaration and
  brings a privacy policy and fresh review in both stores.
- **Phrases are ELN text** — potentially the employer's IP. That is the real
  constraint, and it is not a technical one.

**The options**

| Path | What it means | Cost | Verdict |
| --- | --- | --- | --- |
| **File (today)** | Export JSON → email/Teams → Import | done | works, but is not "online" |
| **Share code** | Phrases deflated (`CompressionStream('deflate-raw')`) + base64url into one string. "Copy code" in Settings, colleague pastes it into a "Paste code" box. | ~150 lines, **no new permissions, no server, nothing stored anywhere** | **recommended** |
| **Share link** | Same payload behind `#` on the existing GitHub Pages site — a fragment is never sent to the server, so the page never sees the content. | + a landing page; Teams/Outlook break links past ~2 000 chars, so ~5–15 phrases per link | nice, fragile |
| **Curated packs** | Starter packs (Workup, HPLC, Safety) as JSON in the repo, served from Pages, "Browse packs" in Settings | + `host_permissions` for the Pages origin | one-way — good for starter sets, not for "send Peter my twelve" |
| **Own backend** | Short code `CDD-7K2Q`, Cloudflare Worker + KV | hosting, TTL, moderation, GDPR, privacy policy, changed Firefox declaration, review | the only route to a genuinely nice UX, but it puts **ELN text on a third-party server**; defensible only end-to-end encrypted, key in the code, server holding ciphertext |
| **Through CDD** | The pack lives in a shared vault (an ELN entry, "Phrase library"); the extension already runs there with the user's session | medium, but brittle (DOM / undocumented API) | **data never leaves CDD, permissions handled by CDD** — the right answer for colleagues in the same vault |
| **`chrome.storage.sync`** | — | — | **not sharing at all** — it syncs a user's own devices, and 8 KB per item against a 20 000-char text limit does not fit anyway |

**Decision.** If this is picked up, build the **share code** first: nothing is
uploaded, no new permission, identical in Chrome and Firefox, and the "online"
part is handled by the email or chat everyone already uses. **Through CDD** is
the natural follow-on once colleagues are known to share a vault. A backend
should only be opened if those two prove insufficient.
