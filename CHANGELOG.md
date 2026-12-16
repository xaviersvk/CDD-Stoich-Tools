# Changelog

All notable changes to **CDD Stoichiometric Table Tools** are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/) and the
project loosely follows [Semantic Versioning](https://semver.org/). Versions are
taken from `manifest.json` bumps in the git history; dates are commit dates
(UTC, `YYYY-MM-DD`).

> **Version reconciliation:** `manifest.json` is the version that counts — now
> `14.8.0`, and the publish workflow refuses a tag that does not match it.
> `package.json` carries an unrelated `1.0.0` (build-only metadata). Releases are
> tagged `vX.Y.Z`; two legacy tags predate that rule — `7.7.0` (commit `b1c9f3c`)
> and `v7.7.0` (commit `6f8a861`, a **non-building** checkout). Not every
> `manifest.json` bump becomes a tag: numbers used while work was being written
> and tested ship under the next tagged version, and
> [`RELEASES.md`](./RELEASES.md) folds them into that one section. See
> [`DOCUMENTATION_AUDIT.md`](./DOCUMENTATION_AUDIT.md) §3 for the full version
> analysis.

---
## [19.27.1] — 2026-12-16

### Fixed
- **Inventory filter field picker is back.** CDD replaced the MUI menu behind
  Inventory's filter field with its own select (`.bui-select-*`), so the
  four-column picker no longer found it and CDD's single long list showed
  instead. The option classes and `data-value`s are unchanged; the container
  is new, and it stays in the DOM when closed. `filter-field-picker.js` now
  follows `aria-expanded` on the trigger and puts the picker in and out of
  CDD's panel itself. The MUI path is kept.

## [19.27.0] — 2026-12-11

### Added
- **Empty required fields are tinted.** In a molecule's *Add a Batch* and
  *Edit* batch forms, the sample rows of *Add a Batch*, and *Create a New
  Entity*, every empty field CDD requires gets a light amber background and
  outline until it (or another field of its "one of these" group) has a
  value. "Required" means what CDD enforces: a field definition with a
  `required_group_number` (from the vault's `registration_form_definitions`,
  needed because the Edit form leaves `.field-required-indicator` empty), or
  the " *" CDD prints into that indicator on Add / Create (covers *Units*,
  which has no definition). A `*` that is part of a field's name
  (*Appearance\**, *Date\**) is a lab convention CDD does not enforce, and is
  ignored. Disabled, read-only and hidden controls are skipped, so the
  sample rows count only once *Create a New Sample* is ticked. The control
  sits in the next table row, in the cell covering the header's column.
  On by default; *Settings → Registration form*.
- **Project select beside "Add this batch".** The *Create Entity* project
  mirror now also serves a molecule's *Add a Batch* panel
  (`form.new_specified_batch`, `select[name=project_id]`): the two selects
  stay in sync, and the button stays disabled until a project is picked.
  `registration-project-mirror.js` is now driven by a list of targets. On by
  default; *Settings → Registration form*.

## [19.26.0] — 2026-12-11

### Added
- **‹ › beside an ELN entry's ID open your previous / next entry.** Order is
  by date created; scope is the projects ticked in CDD's left sidebar, which
  CDD's entries list already honours. Shown only on your own entries
  (`eln_entry.user_id` = `active_user_id` from the entry's
  `data-eln-entry-props`). On by default; *Settings → ELN Tab title*.
- Nothing is fetched until the pointer reaches an arrow (or focus lands on
  it). The entries list has no sort or page-size parameter and carries every
  row's structures (~85–135 kB for a reaction entry), so the whole list is
  never pulled: the lookup asks for the author's entries created within 7,
  then 60, then 365 days, then without limit, each wider window starting
  where the last one ended, and picks the nearest by exact timestamp (id
  breaks ties). Filters as CDD's own UI sends them: Author `has` and Created
  `from` [from, to], inclusive. Results kept in sessionStorage for 5 minutes,
  so flipping back and forth is instant. Ctrl-click opens in a new tab.
- The arrows sit inside CDD's `entry-identifier` span and carry no text (the
  glyph is CSS), so the ID the tab title and ELN-ID carry-over read is
  unchanged.

## [19.25.0] — 2026-12-10

### Added
- **The molecule's synonym on its own Batches and Samples tabs.** Both tabs
  showed every batch and sample field but not the name the compound is known
  by — that sat on the Overview tab only. Now the batch heading reads
  `001 (RPC-05 MV2+)` and each sample header shows the synonym at the right,
  before the action icons. Only the first synonym; it inherits the page's own
  font (the heading's for batches, the header values' for samples). Read from
  the molecule's `RegistrationFormRenderer` props already on the page, so no
  request. `ui-fixes/own-synonym.js`; `synonymsFromRendererProps` is now
  exported from `api/molecule-image.js` (the DOM fallback of
  `extractSynonymList` rewrites `<br>`s and must not run on the live page).

## [19.24.2] — 2026-12-09

### Fixed
- **Plate QC showed "error" for every plate** ("12 plate(s) could not be
  read"). CDD retired the heat map viewer's `.js` format:
  `GET …/heat_maps/<plate>.js?readout_definition_id=<id>` now answers
  HTTP 406 whatever the `Accept` header. The viewer loads each plate as a lazy
  Turbo frame instead, so `fetchPlateControls` asks for
  `…/heat_maps/<plate>?readout_definition_id=<id>` with
  `Turbo-Frame: heat_map_frame_plate_<plate>` (`plateHeatMapRequest`), which
  returns the frame without the page layout. The well table, the
  `positive` / `negative` classes and `CDD.HeatMap.wellDetails` are unchanged,
  so the parsing stays as it was. Checked on run 755607 (1536-well plates):
  18 / 18 control wells, Z′ −0.37, the same as CDD's Data Summary.

## [19.24.1] — 2026-12-09

### Fixed
- **Import mapping: pick-list buttons for a required readout failed on a long
  protocol name.** Clicking a value under *You must map Tracer when importing
  protocol data for GPR3 NanoBRET Screening* answered *Not applied: no column
  is mapped to GPR3 NanoBRET Screening yet*, although five columns were. The
  column footer shortens a long name (`GPR3 Nano...creening`) and keeps the
  full one in the span's `title`; `mappedColumnFor` compared the visible text.
  It now reads the names through `footerNames` (title first, text otherwise).
  Short names such as *MTAP FP DR Assay* are not shortened, which is why this
  went unnoticed.

## [19.24.0] — 2026-12-07

### Added
- **Delete several plates of a run at once.** The plates table on a run's
  *Data Summary* has a tick box before each plate's *Delete* link and one in
  the header for every plate shown; **Delete N selected** above the table
  asks once (count and plate names) and removes the readouts of each ticked
  plate from the run, one plate at a time, then reloads the page. When the
  run has more plates than the page shows, **Select all N plates in this
  run** reads the rest from CDD's own pages (`?page[plates]=N`). It stops at
  the first plate CDD refuses and says which. Rows without CDD's Delete link
  get no box. Each request is the plate's own Delete link
  (`DELETE <run>?plate=<id>`); the same request without `plate` would delete
  the whole run, so a URL is only sent when it is this run's path with
  exactly that plate in it, and redirects are not followed
  (`plateDeleteUrl`, `deletePlates` in `run-plate-delete/model.js`).

## [19.23.0] — 2026-12-06

### Added
- **Plate QC: 1/AW column.** Next to AW = mean(pos) / mean(neg) the table now
  shows its inverse, 1/AW = mean(neg) / mean(pos). Which control counts as
  the high signal depends on the assay: where the positive control is the low
  one (inhibition), AW came out as 0.5 where the reader expected 2. Both are
  always shown rather than switched, so a plate with swapped controls still
  stands out. The run's mean ± SD of 1/AW is taken over the plates' own 1/AW
  values, not as the inverse of the mean AW. The column has the same header
  and per-cell tooltips as the others and is included in *Copy*
  (`awInv` in `shared/assay-window.js`).

## [19.22.0] — 2026-12-01

### Added
- **Paste a well list into a control layout.** The control-layout editor
  toolbar (run's *Edit this layout*, plate-specific layouts) has a box in the
  *Paint wells* row for a list such as `A1, A2, H12, B3-B10`. With wells in
  it, a brush button (positive, negative, reference, clear) sets every listed
  well to that state, empties the box and arms the brush, so dragging can add
  more; the rest of the grid is left alone. With the box empty the buttons
  toggle the brush as before.
  Separators can be commas, semicolons, spaces or line breaks (an Excel
  column pastes as is), leading zeros are fine, and `A1-B4` / `A1:B4` fill
  the rectangle. Well names are resolved against the grid's own row and
  column headers (`shared/well-list.js`), so two-letter rows on 1536-well
  plates work and a well that is not on the plate is never guessed: if any
  item does not parse, nothing is painted and the status line names the
  items to fix (an error stays on screen instead of fading after 5 s). The
  box is a textarea because an `<input>` drops line breaks on paste.
  CDD's *Save changes* still stores the layout.

## [19.21.1] — 2026-11-30

### Fixed
- **Plate *Inventory Location* picker squashed into a tiny box.** CDD moved
  plate editing (*Edit plate definition → Inventory Location*) to its MUI
  *Pick Location* dialog, in a new layout (`.location-picker-plate-placement`)
  that stacks the tree in a flex **column**. `location-picker-resize.js`
  forced `flex: 0 0 <width>` on every `.LocationPicker .tree-container`; in a
  column that basis is the height, so the tree shrank to ~120 px tall. The
  width CSS now applies only to panels the script opts in
  (`data-cdd-resizable="true"`), and the script skips a tree whose parent is a
  column flexbox. The sample picker, where the tree sits beside the box grid,
  keeps its width handle.

## [19.21.0] — 2026-11-23

### Added
- **Pin a phrase.** ☆ on a phrase row — in the panel's *Phrases* tab and in
  *Settings → Phrases* — pins it. Pinned phrases are listed in a **★ Pinned**
  group at the top of the tab (and stay under their categories), come first
  in Settings, and are never the phrase dropped at the 50-phrase limit:
  `enforceLimit()` now evicts unpinned phrases first and touches a pinned one
  only when the pinned ones alone exceed the cap. `pinned` is a new boolean
  on the stored phrase (absent = false, so existing phrases and old export
  files need no migration) and travels through export / import. Pinning is
  not a use — it does not refresh the last-used stamp.
- **Duplicates are caught.** Two phrases are the same when their plain text
  matches after whitespace is collapsed (`phraseBodyKey()`); name, categories
  and formatting do not count, case does.
  - *Save phrase* says "You already have this text saved as …" and the button
    reads **Save anyway** — a second copy is still allowed.
  - A merge import skips a phrase whose text is already stored under another
    id, and the status line says how many were skipped. Same id still
    replaces. The file's phrases are not compared with each other, and
    *Import replaces everything* takes the file as it is.

### Changed
- *Save phrase* refuses to save when all 50 phrases are pinned — the new one
  would be the phrase evicted — and says to unpin one.
- `importPhrases()` returns `{ imported, skipped }` instead of a count; the
  merge itself is the pure `mergeImportedPhrases()`.
- *Settings → Phrases*: the row head grid has a column per control (pin,
  name, last use, ✎, ✕).
- **22 more lines for cards without a sample.** The pool `pickNoSampleQuote()`
  draws from grows from 74 to 96 (IT, space, fairy tales, bookkeeping, and a
  few short ones).

### Internal
- **CI back to green, no behaviour change.** Test and Qodana had been red
  since 19.18.1 (run 45258283390: HIGH 1, MODERATE 82 against a ceiling of
  79), all of it from code that predates this version.
  - `steady-stoich-edit/index.js`: `begin()` reads `lastEdit` into a local
    once, so the checker can see it is not null inside the block (the HIGH).
  - `location-tree-bridge.js`: `nativeEvent` is put on the synthetic event
    with `Object.assign` — the `npm run typecheck` failure (TS2339).
  - `src/types/xhr-marks.d.ts` declares the four private marks the page-world
    hooks keep on an XMLHttpRequest (`__cdd_url`, `__cddMethod`, `__cddUrl`,
    `__cddExact`); `jsconfig.json` includes `src/**/*.d.ts`.
  - Left alone: `vite` 8.2.1 → 8.2.4 (a dev-server advisory; nothing of vite
    ships in the extension) and two clone findings.

### Tests
- `tests/phrases.test.js` — 8 cases over the cap with pins, the body key,
  duplicate lookup and the import merge.

## [19.20.0] — 2026-11-23

### Added
- **Download the last recording.** A ⬇ button appears next to the language
  picker in the Write-up tab once something has been recorded (from the tab,
  a reaction, Ask or Reply). It saves the audio exactly as it was sent to the
  dictation service — `dictation-YYYY-MM-DD-HHMM.webm` (or `.ogg` / `.m4a`,
  whatever the browser recorded) — and its tooltip gives the length and size.
  The recording lives in the content script's memory only: the next recording
  replaces it and a page reload drops it. Meant for checking what the
  microphone actually picked up when a transcript comes back wrong.
- **The recording limit is on the button.** ■ Stop now reads
  `■ Stop 0:12 / 10:00`, and the status line says the recording stops by
  itself at 10:00. The limit is the extension's own `MAX_SECONDS`; it was
  never shown before.

### Changed
- **A dictation may run 10 minutes** (was 5). Ten minutes of the browser's
  Opus stays under 10 MB even at 128 kbit/s, against OpenAI's 25 MB upload
  limit; CERIT-SC's own limit is not verified. The answer timeout stays at
  its 300 s default.

## [19.19.0] — 2026-11-23

### Added
- **Microphone level on the recording button.** While a dictation records,
  the button showing ■ Stop (Write-up tab, reaction 🎤, Ask and Reply 🎤)
  fills from the left in translucent green with the input level, so it is
  plain that the microphone hears something. `dictation.js` taps the
  recording stream with an `AnalyserNode` (RMS → dB, −58 dB to −16 dB mapped
  to 0–1, instant attack, slow release) and writes the level to the
  `--cdd-mic-level` CSS variable on `<html>` once per animation frame; the
  buttons only carry the `cdd-mic-live` class, so their repaints never
  restart the meter. The meter's AudioContext closes when the recording
  stops; if it cannot start, the recording goes on without it.

## [19.18.1] — 2026-11-23

### Fixed
- **Paste fields fills Pick Lists again.** CDD replaced the Pick List editor on
  the "… Fields" settings pages with an MUI dialog (`.listItemsDialog`, values
  in `.listItemsEditor` inputs, confirmed by **Save**). Paste looked for the old
  `.pickListDefinitionDialog` and its "Update Pick List" button, so every Pick
  List field failed. The paste event into the entry box still adds one value
  per line; only the dialog selector and the confirm button changed. Both the
  new and the old dialog are accepted. Copy was not affected — the page's
  React rows still carry `pick_list_values`. Verified live on vaults
  1000000091 and 1000000109 with an unsaved row.

## [19.18.0] — 2026-11-09

### Added
- **Merge vaults in Edit Locations.** A switch in the dialog's footer swaps
  CDD's tree for one tree folded from every vault of the account, as the
  management page's location tree does. A location whose path of names is
  the same in several vaults (case and runs of spaces ignored) is one row;
  coloured dots after it say which vaults hold it, and the tooltip lists
  *In:* and *Not in:* — the vaults that have the parent but not this
  location, i.e. where the structures have drifted apart. Filter box,
  legend, box counts on collapsed branches.
- Each row has one action for the dialog's own vault, found in the LIVE
  tree (bridge) by name path, not id, so an unsaved location counts:
  **Show** switches the view off and opens CDD's tree at the location
  (expands its ancestors through `LOCATION_TREE_EXPAND`, scrolls, selects
  it), so CDD's row icons add under it; **Create here** makes the missing
  part of the path through CDD's own buttons (`createLocationUnder` /
  `createBoxUnder`, as Scan racks does), a box at the size the first vault
  holding it has (`position_limit` is an unorganized box's capacity). The
  view stays on, so several can be made in a row; what was made shows as a
  ring in this vault's colour until saved. Nothing is kept without Save.
- CDD's tree is hidden with CSS, never unmounted, so unsaved edits survive
  switching back, and Create here drives it while hidden. Opening Scan
  racks switches the view off (it picks targets in CDD's tree).
- New CDD endpoints (`content/api/vault-locations.js`), all GETs on the
  session cookie, nothing switched: `/api/internal/v1/vaults/{v}` for the
  account id, `/api/internal/v1/accounts/{a}/vaults` for the vault list
  (the header's vault links go through `/switch_vault`, which changes the
  user's current vault, so they are not used), and per vault
  `inventory_field_definitions.json` → the `Location` event field id (it
  differs per vault) → `inventory_locations.json`, the tree the dialog
  itself loads. Shows the saved trees; this vault's unsaved edits are not
  in it. Fetched once per dialog.

## [19.17.0] — 2026-11-09

### Added
- **The location filter now also sits above the tree in Pick Location**
  (Create a New Sample → Click to Pick Location). Same box as in Edit
  Locations: type part of a name, the tree unfolds every branch holding a
  match and shows only the matches and the path to each; Esc clears it and
  Enter does nothing (it would otherwise press OK).
- The page-world bridge (`location-tree-bridge.js`) takes a `scope`:
  `"edit"` (default) or `"picker"`. The picker's tree is built differently,
  measured: the whole tree (938 nodes in the test vault, every branch loaded)
  is the `locations` prop of a component 19 levels above the `<ul>`, while
  `expandedItems` / `onExpandedItemsChange` sit on the SimpleTreeView itself.
  The picker's handler reads `event.nativeEvent.type`, so the synthetic event
  carries itself as its own `nativeEvent`. Plates ride along in `plates` and
  are not tree rows, so the filter skips them. Picker rows have no
  `data-nodeid`; the id is the tail of the row's MUI id
  (`mui-tree-view-1-25573`).

### Changed
- Clearing the filter (in both dialogs) puts the earlier expansion back
  **plus the path down to the selected row**, so a box picked from the
  filtered list stays on screen instead of folding away.

## [19.16.0] — 2026-11-04

### Changed
- **The panel's fill buttons move the table like a click does.** The steady
  edit animation (19.15.0: the clicked value stays put, the rest slides)
  only followed the user's own clicks — it listens for `pointerdown`, skips
  clicks in the panel, and a fill clicks the table with synthetic mouse
  events that carry no pointerdown. So Fill density / purity / concentration
  / %w/w ratio, and Fill all, made the table jump into and out of edit mode.
  steady-stoich-edit now exports `steadyBeforeClick(target)`, and row-fill
  calls it before the two clicks that change the table's size: the click
  that opens the row (the row stays where it was) and the click outside
  that ends the fill (the value just filled stays where it is — for a fill
  this holds even though that click lands in the entry text, which for a
  user's click would mean "hold where I am about to type"). Same Settings
  flag as the click animation.
- **Sample picker hints now cover reagents from shared vaults.** The batch /
  sample picker's "most used" bold and the early depleted strike-through
  used to skip every molecule registered outside the entry's vault
  (`inThisVault`), on the assumption that shared/public vaults hold no
  samples of ours. They do: entry 1000018140 (vault 1000000109) adds
  I34-SM-0039847, registered in shared vault 8158, whose sample I34S007039
  sits in our inventory. Molecule lookups and CDD's own sample lists are
  now taken from any vault, and samples are fetched from the molecule's
  own vault (`GET /vaults/8158/molecules/<id>/inventory_samples.json`
  answers 200 from the other vault's entry). Fetches stay limited to the
  entity the picker actually shows.
- The reaction-row parser exposes `moleculeVaultId`, read from the row's
  `molecules[].moleculeUrl`, so a row already in the table resolves its
  molecule in the right vault too.

### Fixed
- **A w/w percentage is filled as a solution with a %w/w ratio, not as a
  %w/v concentration.** The concentration fill read a sample's bare "%" as
  `%w/v` — I34S007039 (ammonia, "28 %" in Water, which is w/w) would have
  become a `28 %w/v` solution. CDD models a w/w solution differently
  (verified on entry 1000018140): after Make solution the row keeps its own
  "%w/w ratio" field (`wwRatio`, a fraction, 1 = the 100 % default;
  `inline-input-wwRatio` takes the bare number), Concentration becomes
  Optional, and the solvent row's Name takes the solvent. So a bare "%",
  "%w/w" or "wt%" (`isWeightPercent`) is now one offer, "Fill %w/w ratio
  (28 % in Water)": Make solution, the ratio, the solvent picked;
  Concentration is left empty. Without a solvent only the ratio is written.
  The offer stays while either half is missing (`tableWwRatio` from the
  parser, `tableSolvent`), so a ratio typed by hand still gets its solvent.
  Make solution is now one helper (`ensureSolution`) shared with the
  concentration fill. An explicit "%w/v" is still a concentration.

## [19.15.1] — 2026-11-02

### Fixed
- **The clicked value no longer dips during the slide.** It ended in the
  right place, but on the way the cell holding it was animated from its own
  old top — and that top moves (rows above grow, a Role line appears above
  the value), so the value sank ~18 px and came back over the 0.7 s. The
  anchor's cell now takes its vertical offset from the kept spot (zero once
  pinned) and keeps only the sideways glide of its column. Measured live on
  entry 1000000823, Purity of row 2: offset from the click 0 px at every
  sampled point of the animation, entering and leaving edit mode.

## [19.15.0] — 2026-11-02

### Added
- **The value you click in a stoichiometry table stays where you clicked
  it.** Clicking a value switches the whole table into edit mode: every row
  grows (Role, Entity, %w/w and %v/v ratios, Equivalent), a reaction
  conditions block appears above the header and the columns shift sideways
  (Amounts by ~66 px), so the value lands somewhere else, often several lines
  lower (Purity moves from the 2nd to the 5th line of its cell). Chrome's own
  scroll anchoring keeps it in place only sometimes, depending on which
  element it happens to pick. Now, on pointerdown, the position of every table
  cell and of the page blocks around the reaction is recorded; when the table
  changes size, the page scrolls so the inline editor CDD opened (or the
  clicked element, or its cell) is back at the click, and every cell and
  nearby block slides from its old position to its new one (FLIP, 700 ms):
  what is above moves up, what is below moves down, the columns glide
  sideways, and cells that edit mode adds fade in. The spot stays pinned for
  450 ms while CDD finishes rendering; a wheel or touch scroll ends it early.
  Leaving edit mode holds the value that was just edited: the last inline
  editor opened (`inline-input-<field>`, remembered on focusin) turns back
  into the view-mode line `field-<field>` of the same cell, and that line
  stays where the editor was. Exception: a click into the entry text or
  another input — there the clicked spot is held, so the caret does not run
  away. (CDD needs two clicks outside the table to leave edit mode: the first
  only closes the editor.) `ui-fixes/steady-stoich-edit/`.
- Strictly an observer, because of the 15.4.3 lesson with
  `stoich-table-copy.js`: passive capture listeners, no event cancelled, no
  attribute or style written on CDD's nodes — the motion is Web Animations
  (`element.animate`). Relies on CDD's React keeping the same `<tr>`/`<td>`
  nodes across the mode switch (verified on entry 1000000823). Edit mode is
  recognised by its `reaction-conditions-*` rows. `prefers-reduced-motion`
  keeps the scroll fix and skips the motion.
- Setting *Settings → Panel fields → Keep the value you clicked where it was*
  (`cddSteadyStoichEdit`), on by default.

## [19.14.1] — 2026-11-02

### Fixed
- **Sample values shown in the wrong order.** The left-ellipsis CSS for long
  locations set `direction: rtl` on every `.AutoEllipsisTooltip.value-text`
  value in the Samples table, not just locations, and on the inner text too.
  In a right-to-left line the bidi algorithm moves a leading number to the
  end, so *Freezing medium* `90% FBS, 10% DMSO` read `FBS, 10% DMSO 90%`.
  Only the display was wrong; the stored value was never touched. The outer
  box keeps `rtl` (the ellipsis still lands on the left of long locations);
  the text inside is now `direction: ltr; unicode-bidi: isolate`.

### Changed
- **What's new page: untagged versions sit inside the release that carried
  them.** A version that never got a tag (19.10–19.13) used to get a card of
  its own with a *Went out in 19.14.0* pill; it is now a sub-section of the
  19.14.0 card under *Also in this release*, keeping its `#v19-13-0` anchor.
  A folded version whose carrier has no `RELEASES.md` section (15.6.0) keeps
  its own card. `RELEASES.md` itself is unchanged.

## [19.14.0] — 2026-10-30

### Added
- **Filter box over a run's readout table** (run page → *All Data*), at the
  right above the table. Type a molecule, plate or well and CDD's own table
  shows only the matching readouts of the whole run, every page of it; the
  pagination is hidden while filtered and *Clear* puts CDD's page back.
  Words in one search must all match (`1059 H*` = plate 1059, row H), a
  comma separates alternatives (`PHA-0334303, PHA-0334468`), `*` is a
  wildcard; a molecule matches by substring with dashes ignored, a plate
  exactly, a well with or without its leading zero, and a bare row letter
  means the whole row (so `H` does not match every `PHA-…` name). Rules
  and tests: `run-readout-filter/model.js`. The query is kept per run in
  sessionStorage, so a reload comes back filtered.
- **Tick boxes and *Delete N selected*.** A box before every row's Edit
  link, one in the header for every row shown. *Delete N selected* asks
  inline (*Delete N rows and all their readouts? Yes, delete / Cancel*),
  then deletes the rows one at a time the way their own Delete link does
  (DELETE on the link's path with the page's CSRF token), stops at the
  first refusal, and reloads the page. A change of filter unticks every row
  it hides, so only rows on screen can be deleted.
- The other pages are CDD's own `…/readouts?page[run_readouts]=N`, fetched
  three at a time on the first filter of a page visit. Not `per_page`: CDD
  stores that in the session, so one large request would change the page
  size of every readout table the user opens afterwards (measured).
- The table is a CDD bigDataTable — four clones (cells, column headers, row
  headers, corner); the frozen left columns a user clicks are the
  `.rowHeaders` clone. Rows are swapped in the `.cells` table and CDD's own
  `rebuildBigDataTable` splits it again, called through a new page-world
  bridge (`inject/hooks/big-data-table-bridge.js`, event
  `BIG_DATA_TABLE_REBUILD`). The selection lives by row id and is painted
  onto every clone after each rebuild.

### Notes
- The page has two elements with `id="page_run_readouts"`: a hidden input in
  the *Add a readout* form, then the pagination select. The page count is
  read from the select inside `#readoutRowsPagination`.
- Checked on vault 6884, run 1000013747 (376 readouts, 19 pages):
  `PHA-0334303` → 20 rows on plate 1059, H01–H10 and H13–H22; `1059 H*` →
  23; ticking, select-all, the inline confirmation and *Cancel*.
- Delete checked on vault 6772, run 765816: `105 A10, 105 A11` → 2 rows
  ticked, deleted, page reloaded with the filter kept; A10 and A11 gone,
  A01–A09 still there.

---
## [19.13.0] — 2026-10-30

### Added
- **Registration form paste lists the missing fields and hands them to the
  field clipboard**, as protocol form paste has done since 19.8.0. *Copy
  registration forms* now stores, beside the neutral forms, the definitions
  of the molecule, batch, sample and inventory fields those forms use, in
  the field clipboard's shape. When *Paste* is blocked by missing fields,
  the card lists them under the forms, one line per settings page, with
  type and pick list size, the page name linked. The molecule and batch
  labels take the settings menu's own link text when the page has it (a
  vault that renamed its nouns reads *Entity Fields*), falling back to
  *Molecule Fields* / *Batch Fields*. *Copy N missing fields* writes them to
  the field clipboard, one entry per kind, for that page's own *Paste* +
  *Update*.
- A clipboard copied before this version still names the missing fields,
  with *copy the forms again*.

### Fixed
- **Field clipboard: pasting exactly one field stopped with "CDD did not add
  a row".** The card's own *Add 1 field* button matched the pattern for
  CDD's *Add a … field* link (*Add 2 fields* does not, `field\b`), sat next
  to the table, and so counted as that link: the page was taken to be in
  edit mode already, and the run clicked its own button instead of CDD's.
  `page-dom.js` now ignores anything inside the bar. Reproduced and checked
  on vault 1000000096's Entity Fields page.

### Changed
- `usedFieldDefinitions` and `missingFields` in the protocol form model take
  the kinds (and the field-name walk) as parameters; the registration model
  wraps them with its four components.

### Not measured
- Whether the Registration page's field definitions carry
  `required_group_number`, `unique_value`, `overwritable` and
  `is_single_use` (the test browser profile was not signed in to CDD). If
  not, the fields arrive optional and not unique, and the field paste
  preview shows it.

## [19.12.0] — 2026-10-29

### Added
- **Startup health check for CDD markup changes.** A CDD change to the
  markup a feature stands on throws nothing: the feature's `querySelector`
  finds nothing, and its button or fill silently never appears.
  `content/health-check.js` now looks at each page 10 s after it loads, and
  again after every in-app navigation. Anchors still missing 10 s later are
  reported in one console warning per page. The warning lists each selector
  with the features that depend on it:
  `[CDD Stoich Tools] health check: N CDD anchor(s) missing on <path>`.

  Only anchors that must be on the page are checked:
  - **Every vault page:** the header user name.
  - **ELN entry, always:** the identifier and the editor.
  - **ELN entry, when the payload has a reaction:** the reaction blocks and
    the stoichiometry tables.
  - **ELN entry, when the panel has samples:** the stoichiometry rows.
  - **Run page, when it has a Data Summary:** its summary links.

  Dialogs and menus are never checked.
- **`content/selectors.js`** holds the CDD anchors that several features
  share. Twelve modules now import them from there instead of keeping their
  own copy of the string, and the health check looks for exactly the same
  strings. A CDD rename is now fixed in one place.
- `tests/health-check.test.js`.

---
## [19.11.0] — 2026-10-29

### Changed
- **Seven document-wide observers now run at most once per frame.** They used
  to run their whole pass on every mutation batch, and CDD's grids and editors
  produce many of those per render. The affected observers:
  - column manager
  - both filter field pickers
  - location picker resize
  - overlay watcher (panel hidden behind Ketcher and CDD sidebars)
  - file-dialog fixes in `content/main.js`
  - ELN tab title (both observers)

  All of them except the second title observer use `watchDocument`
  (`content/utils/dom.js`), which already throttles to one call per animation
  frame. That title observer keeps its own observer so that it can still be
  disconnected, and is throttled in the same way. A frame is still before the
  paint, so the panel never shows over a dialog that has just opened.
- **Five on/off settings share one implementation.** `shared/boolean-flag.js`
  (`createBooleanFlag(key, defaultOn)`) replaces five copies of the same
  60-line module: show products, active reaction, dose-response drag,
  heat-map outlier drag, and ELN shift. Each `*-flag.js` keeps its exported
  names, so no caller changed. Storage keys and defaults are unchanged.

### Added
- `tests/inject-parsers.test.js` covers the page-world parsers, which had no
  tests: reaction order from the entry body, row numbering by role and
  `displayIndex`, parallel letters and the dropped *Variable product*, purity
  as a fraction, dedupe, sample vault, field resolvers, and print data.
- `tests/boolean-flag.test.js` covers the flag defaults, change listeners, and
  storage that throws.

---
## [19.10.0] — 2026-10-29

### Fixed
- **One failing feature no longer stops the rest from starting.** The content
  script started about 80 features one after another with nothing between
  them, so a single one that threw, for example on a CDD markup change it did
  not expect, left every feature after it unstarted with no message.
  `content/main.js` now runs each one through `guard()`, which logs
  `[CDD Stoich Tools] <name> failed` and moves on. Promises an init returns
  are watched too, so an async init that rejects is logged as well.
- **CDD no longer waits for the extension on every request.** The page-world
  fetch hook used to read and parse the cloned response *before* handing the
  original back to CDD, so every JSON-ish answer reached CDD only after the
  whole body had downloaded and been processed. The clone is now read in a
  detached task, and the response is returned at once. The JSON branch, which
  read the clone a second time after a failed `json()` (a read that could
  never succeed), is gone: the body is read once, as text.
- **A broken payload parser now says so.** `createTextParser` caught errors
  from the payload processor as if the response were "not JSON". Only
  `JSON.parse` is inside the `try` now. A processor error reaches the hook,
  which logs it as a warning (it used to log at debug level, which is hidden
  by default).

### Added
- `.github/workflows/test.yml` runs `npm test` on every push to `main` and on
  every pull request. Before this, tests ran only from `publish.yml`, when a
  release tag was pushed.
- `tests/text-parser.test.js` covers the parser behaviour above.

---
## [19.9.0] — 2026-10-29

### Added
- **Bulk edit of sample fields.** A molecule's Samples tab has a **Bulk
  edit** link next to *Create a new sample*. Inventory search has a **Bulk
  edit fields** button next to CDD's *Bulk Update*, which can only add
  events. Both open one dialog: pick a sample field (from the vault's
  definitions; Sample ID, Sample Number and Barcode are never offered), a
  new value by the field's type or *Clear the field*, and tick samples. Ticks
  can be set all, none, or by current value. Each ticked row previews
  `old → new`, and rows that already hold the value are skipped. **Write**
  saves the samples one at a time with the same PUT CDD's sample Edit dialog
  sends (`/vaults/<v>/molecules/<m>/inventory_samples/<id>`, multipart, every
  field of the sample with the one replaced). The samples are re-read just
  before writing. Each row shows ✓ or CDD's error, and a failure does not
  stop the rest. On the molecule page, closing after a write reloads the
  page. On search, the dialog asks to run the search again, so the query is
  kept.
- On Inventory search, the ticked rows are matched to sample and molecule ids
  through the search response that `MOLECULE_SEARCH` already forwards. The
  match uses the sample name in any cell, so column order does not matter.
  Each involved molecule's samples are loaded, 4 at a time.

---
## [19.8.0] — 2026-10-27

### Added
- **A form paste says which fields to make first.** Pasting a protocol form
  into a vault that lacks some of its protocol or run fields used to stop at
  *missing fields: A, B*, and the user had to look up each field's type and
  pick list in the source vault. The Paste card now lists them under the
  forms, one line per settings page — *Run Fields: Temperature (Number),
  Solvent (Pick List, 4 values)* — with the page name linked. **Copy N
  missing fields** writes their definitions to the field clipboard (one entry
  per kind, replacing what was there; the card says so), so that page's own
  **Paste** adds them and the user presses *Update*. Creating the fields
  automatically was considered and dropped: it would write vault settings or
  press *Update … fields* on the user's behalf.
- **Copy forms carries the field definitions** its forms use
  (`entry.fieldDefinitions`), normalized like a field copy: type, visible
  pick list values, required, unique, overwritable, single use. Built-in
  fields are left out. A clipboard copied before this version names the
  missing fields without definitions and asks for a fresh copy.
- **All / None on the Copy forms and Paste forms cards**, as on the field
  clipboard's cards (`form-bar.js` `pickButtons()`). Forms that cannot be
  copied or pasted stay unticked; on Paste, rows whose name clashes are
  unticked again by the usual name check.

### Technical notes
- `form-model.js`: `usedFieldDefinitions()` and `missingFields()`.
  `form-bar.js` takes optional adapter hooks `fieldDefinitions`,
  `missingFields` and `copyMissingFields` (protocol adapter in `panel.js`;
  registration forms unchanged).
- `inject/hooks/form-store-bridge.js` passes `required_group_number`,
  `unique_value`, `overwritable` and `is_single_use` through when the page
  store has them. **Not measured** on that store: if they are absent, fields
  arrive optional and not unique, and the field paste preview shows that.
- `typeLabel()` moved to `field-clipboard/field-model.js`, beside the new
  `describeField()`.
- Tests: `tests/form-paste-missing-fields.test.js`.

---
## [19.7.0] — 2026-10-27

### Fixed
- **Prefix colours no longer collect molecule names**
  (`shared/prefix-colors.js`): `extractPrefix` cut any text at its third dash
  from the right, so systematic names such as `(E)-2-benzyl-1-…` were
  discovered as Sample ID prefixes and filled *Settings → Prefix colours*. It
  now accepts only the Sample ID shape `<prefix>-<digits>-<digits>-<letter-led
  sample code>`, with a prefix of plain dash-separated segments (no spaces,
  brackets or commas). The inventory box reader (`inject/main.js`
  `pickInventoryName`) no longer falls back to `molecule_name`.
- **Existing junk is cleaned out of storage**: `sanitizePrefixColorMap` drops
  colourless entries that are not valid prefixes, and `getPrefixColorMap`
  writes the cleaned map back when it dropped anything. Entries the user
  coloured are kept whatever their shape.

## [19.6.0] — 2026-10-26

### Changed
- **Write-up puts dropped numbers back itself**
  (`content/features/ai-write-up/dictation.js` `repairLostNumbers`): when
  the lost-number check finds values the English dropped, the draft goes
  back once more — as a Reply would, with the missing values as the reply —
  before the card is shown. The repaired text is kept only when it loses
  fewer numbers and is still English; whatever is still missing is listed
  in Checks as before. Not for Ask.
- **Quantities in digits** (`ai-write-up/model.js` `DIGITS_RULE`): the
  dictation, Polish and Reply prompts ask for "30 min", never "thirty
  minutes". The lost-number check reads digits only, so a spelled-out time
  was reported as "the English dropped it" although it was there.

### Fixed
- **Value memory could remember a typed value the record already has**
  (`shared/density-memory.js`, `content/features/inventory-sample-enrichment.js`):
  the capture gate assumed a row with a sample carries its batch and sample
  fields in the entry payload. Since CDD's 2026-09 update it carries a
  stripped copy, and the panel may draw before the inventory sample arrives
  (`HOLD_MS`), so a typed density, purity, concentration or solvent could be
  remembered over the record's own value. Rows with a sample now wait for
  `inventorySampleSettled` — the lookup is over, found or not. A sample that
  cannot be read still counts as "the record has no value", and the typed
  value is remembered as before. Concentration and solvent are gated on the
  sample only; batch-only rows are unchanged.

### Removed
- **Mass / Volume unit safety net** (`ui-fixes/stoich-amount-editing.js`):
  CDD's inline editor now shows the field's current unit beside the number
  and commits a bare number in that unit (verified: "10" on a 10 g row stays
  10 g), so the 1000× mg/g slip it guarded against no longer happens. It
  targeted the old MuiPaper popup and had been inert since 2026-10-26.
- **Role quick pick** (`ui-fixes/stoich-role-quick-pick.js`): CDD's inline
  Role editor (`inline-input-roleDetails`) opens with its list already
  dropped. The module looked for the old `Role-input` popup and did nothing.

### Added
- **AI write-up works with OpenAI and Anthropic (Claude) too**, not only
  CERIT-SC: *Settings → AI write-up → AI service* picks the one that writes.
  Each service keeps its own API key and model in `cddAiWriteUp`
  (`apiKeys`, `models`, `provider`), so switching back and forth loses
  nothing; settings from before hold CERIT's as `apiKey`/`model` and are
  read as CERIT's entries. OpenAI goes through the same OpenAI-compatible
  path as CERIT (without `temperature`, which GPT-5 models refuse;
  dictation by `gpt-4o-transcribe`). Anthropic goes through the Messages
  API (`x-api-key`, `anthropic-version: 2023-06-01`, system prompt on its
  own, no `temperature`, default `claude-haiku-5-5`). Anthropic has no
  speech-to-text, so with Claude writing a *Dictation by* row picks CERIT-SC
  or OpenAI, with its own key.
- Host permissions: `api.openai.com` and `api.anthropic.com` join the
  optional ones. Only the hosts of the picked services are requested — the
  dictation service only once its key is entered, so a Claude-only setup
  asks for `api.anthropic.com` alone; picking another service while it is
  on asks for the new one and gives back the old; switching off gives back all.
- Without a key for the dictation service every 🎤 (Write-up tab, reaction,
  Ask, Reply) is greyed out and its tooltip says which key is missing
  (`dictationUnavailable()` in `dictation.js`), instead of failing on a click.
- Error messages, the Polish status and Test connection name the service
  in use instead of CERIT. Privacy policy, README and store copy updated.
- Run with a real OpenAI key (writing and dictation) before release;
  Anthropic has not been tried against a live key yet.

## [19.5.0] — 2026-10-26

### Fixed
- **Fills into the stoichiometry table did nothing after CDD's update**
  (`content/features/row-fill.js`): CDD replaced the floating one-field
  MuiPaper popup with an inline editor — the clicked value turns into
  `<textarea data-autotest-id="inline-input-<field>">` in place, with no
  units `<select>`. `findEditorInput` / `findEditorSelect` never found it, so
  every fill (name, density, purity, concentration, solvent, and purity's
  equivalent restore) gave up with "editor did not open". The editor is now
  found by its autotest id (`findInlineEditor`), and `setNativeInputValue`
  uses the textarea's own value setter. Verified live on entry 1000000814.
- **Concentration unit goes into the text** (`shared/concentration-text.js`):
  the editor accepts only `mmol/ml, mmol/l, mol/ml, mol/l, m, %w/v` typed
  after the number and rejects "mM". Sample units are translated (mM →
  mmol/l, M → mol/l), µM and nM are scaled into mmol/l, and a unit CDD
  cannot take (mg/mL…) fails before "Make solution" is clicked. The write is
  confirmed against the mol/L the field displays. Tested in
  `tests/concentration-text.test.js`.
- **Solvent row** (`row-fill.js`): the solution's solvent row is now a full
  row whose solvent is its "Name:" (was "Solvent:"); the list is
  `inline-input-name-options` and the free-text entry
  `inline-solvent-create`. Both labels are accepted, and the write is
  confirmed in either mode — after a pick the table can drop back to view
  mode, which prints the solvent in `stoichiometry-role-name`.
- **A set row Name now keeps its label** (`row-fill.js` `readRowName`,
  `name-watch.js` `rowName`): edit mode renders `<b>Name:</b> DIPEA`, view
  mode a `stoichiometry-role-name` span. Both readers understood only the
  old bare value, so a name write reported "did not stick" and the panel
  could offer a name the row already had.
- **Edit-mode batch label** (`name-watch.js` `batchLabelOf`,
  `row-fill.js` `readMoleculeLabel`): the prefix is the vault's own word —
  "Molecule:" or "Entity:" — so any single word before the colon is dropped.
- **Name picker in the inline editor** (`content/features/name-picker.js`):
  the synonym list hangs under the inline Name box (no popup to hang it in),
  is removed when the box loses focus, and is kept off the solvent row,
  whose Name uses the same autotest id.
- **Most used sample/batch no longer bold, depleted samples not crossed out
  at once** (`content/features/sample-picker-hints.js`): two CDD changes.
  The sample radio's value is now `sample-<record id>` (the identifier is
  only the label), so the "is this the molecule's picker" check never
  passed; samples are now matched by record id (`id` added to
  `api/molecule-samples.js`'s SampleInfo) or, as before, by identifier.
  And opening the picker on a row already in the table no longer requests
  `/molecules/<id>.json`, so the entity name was never mapped to an id; it
  is now also looked up in the entry payload's rows. Verified on entry
  1000000814: batch 001 and SM000002 bold, depleted SM003152 crossed out.
- **"Write … into Internal ID on this batch" did nothing**
  (`content/features/eln-id-to-batch-write.js`): the molecule page's batch
  Edit link is now `/batches/<id>/edit` (was `/specified_batches/<id>/edit`),
  so the framed page was never switched into edit mode and the write ended
  with "the edit form never appeared". Both hrefs are accepted; the form it
  opens is unchanged (`specified_batch_<id>_field_<def>`, PUT to
  `/batches/<id>`). Verified on entry 1000000814's product batch 1000318374.
- **Printed sheet showed "Location: [object Object]"**
  (`inject/parsers/print-data.js`, `content/features/print-buttons.js`): the
  entry's stripped sample copy carries `location: { value: null }`, and the
  parser fell back to the object itself. It now takes only a string, and
  the print fills a missing location from the inventory sample the panel
  has already loaded (`peekRawMoleculeSamples`, by sample and molecule id),
  so the sheet shows the full location as the panel does.

## [19.4.0] — 2026-10-26

### Added
- **Drag to select positions in a box** (`content/features/box-selection/overlay.js`):
  in the box picker of multi-position sample create, Shift-drag adds every
  empty well the box touches to the selection and Ctrl/Cmd-drag removes the
  wells it touches. Occupied wells are skipped as with the Shift-click
  rectangle; a move under 3 px is still a click, so click, Ctrl-click and
  Shift-click keep their meaning. Escape cancels; the click ending a drag is
  swallowed. Spec: `docs/superpowers/specs/2026-10-26-box-selection-drag-design.md`.
- **Only batch chosen in Create a New Sample** (`content/features/ui-fixes/sample-single-batch.js`):
  when the Batch select (`[id="sample.batch_id"]`) opens empty and offers
  exactly one batch, it is chosen. The options exist only while the MUI menu
  is open, so the menu is opened once with its popover hidden, read, and
  either the batch is clicked or the menu closed. Each select is tried once;
  a dialog "Duplicate sample" fills is marked `data-cdd-sample-duplicate`
  and left alone.

### Changed
- **One drag box for every area gesture** (`shared/drag-box.js`): the dashed
  box and label the heat map and dose-response outlier drags each drew on
  their own now come from one module, with the picker as third user. Red
  marks, grey unmarks, blue selects. `dragArea` / `touches` are pure and
  tested (`tests/drag-box.test.js`).

## [19.3.1] — 2026-10-26

### Fixed
- **Synonyms after batch links came back empty** (`api/molecule-image.js`):
  CDD no longer prints the molecule page's "Synonyms" row in the server
  HTML — the list now travels only in the molecule-level
  RegistrationFormRenderer's `react_props.synonyms`
  (`[{ synonym, index, ... }]`) and React draws it. `extractSynonymList`
  reads those props first (renderer with `resource_type: "molecule"`,
  sorted by `index`) and keeps the old `.molecule_field` row as a fallback.
  It replaces `extractSynonymsText`; every synonym reader shares it, so the
  stoichiometry panel's Synonym field, row names and the inventory tooltip
  are fixed by the same change. Entries are taken as CDD stores them, no
  longer re-split on ", ".

## [19.3.0] — 2026-10-22

### Added
- **Drag to flag outliers on run heat maps** (`inject/hooks/heat-map-outlier-drag.js`,
  switch `shared/heat-map-outlier-drag-flag.js` passed in by
  `content/features/ui-fixes/heat-map-outlier-drag.js`): Shift-drag a box
  over a heat map to flag every well it touches as an outlier for the
  readout the viewer shows; Ctrl-drag unflags; Shift/Ctrl-click acts on one
  well. Unlike the dose-response drag this saves at once — the same
  `PUT /vaults/<v>/readouts/<id>/flag_as_outlier?outlier_type=1|0` CDD's
  flag link in the well popup sends, four at a time, readout ids read from
  `CDD.HeatMap.wellDetails`. Only wells not already in the wanted state are
  sent. Each touched plate is then reloaded once through
  `CDD.ConnectionPool.enqueue` with the wrapper's `data-run-heat-map-path`,
  as CDD does after a single flag, so X marks and Z′ follow. A label at the
  cursor shows progress and the result. *Settings → Plate QC*, on by default.

---
## [19.2.0] — 2026-10-21

### Added
- **Synonyms after batch links** (`content/features/ui-fixes/batch-link-synonyms.js`):
  a link to another molecule's batch is followed by that molecule's synonyms
  in brackets, cut to 22 characters + "..." with the whole list in the
  tooltip — `NUC-0000131-001 (hA3A_E72A_FL_in_pSqrl0...)`. Four places:
  batch fields on the molecule page (e.g. "Vector CDD ID"), the protocol's
  Runs table, the run's Details, and readout columns in search results.
  Synonyms come from one read of the linked molecule's page per page session
  (`api/molecule-synonyms.js`, shared with the panel), in whatever vault it
  lives. A molecule with no synonyms, or a page that will not load, adds
  nothing; a search row linking to its own molecule is skipped (its Synonyms
  column says it already). Ctrl+click copy still copies the link text alone.
- Run Details' BatchLink fields are `<a>` with no href; the page-world
  bridge `inject/hooks/batch-link-id-bridge.js` stamps the batch id from the
  field's React props (`field.value.batch_link_id`) as
  `data-cdd-batch-link-id`, and a HEAD of `/vaults/<vault>/batches/<id>`
  follows CDD's redirect to the molecule page.

### Changed
- Write-up: the answer timeout defaults to 300 s (was 180 s, which a
  5-minute dictation could exceed). A stored 180 — the old default — is
  lifted to 300 once on install/update; a 180 set after that is kept.

### Fixed
- Write-up Checks: a compound link carries the table's amount ("3.01 mmol")
  and the model's own bracket is dropped, so "3.0 mmol" was flagged as lost.
  A number now counts as kept when the English has the same kind of quantity
  agreeing with it to the precision it was written in.

## [19.1.0] — 2026-10-20

### Added
- **Ask about this entry** — a field in the Write-up tab (typed, or 🎤
  dictated into the field) whose request goes with the whole entry, every
  table and the text, as background (`buildAskMessages`). The model returns
  only what was asked for — new text or an answer, never the entry
  rewritten — as JSON like a dictation's, so the "Ask" card gets mentions,
  placeholders and Checks.
- **Reply** on a dictation, selection or Ask card: a field (typed, or 🎤
  dictated into it) whose answer goes with the card's draft (its tokens and
  filled placeholders, `mentionsToTokens`) and its open points — unfilled
  slots, notes, missing compounds — to `buildReviseMessages`. The revised
  draft takes the card's place ("… · revised", "Replied: …") with Checks
  against the same table; a failed reply leaves the card and the typed text.
- 🎤 in the Polish + dialog dictates the instruction into its field.
- **Lost numbers** (`lostQuantities`): every number with a unit written in
  the source (entry text, transcript, selection) must still be in the
  English, compared by value (0.5 g = 500 mg; °C, h, min, %, equiv/ekv).
  A missing one is a red "Put back 25 mg". Not for Ask.
- Dictation can be cancelled: the busy 🎤 (✕ on its label) cancels the
  transcription or the chat request. A chat request that fails leaves a
  "… — not translated" card holding what was heard or selected, with Retry.

### Changed
- Tolerance: the text's rounding counts at most 5 % of the value — "1 equiv"
  stood for 0.5–1.5 and hid real differences.
- Yield: from the product's own reaction and its row marked limiting
  (reactant or reagent), scaled by product and limiting equivalents; with no
  limiting row marked, no yield is shown instead of a guess.
- **Compound links** setting (*Settings → AI write-up*): "like an
  @-mention" (default) pastes CDD's own label, "Tenofovir (36.8 mg, 128
  µmol)" — the token stands for the name and the amounts after it, and a
  name the model writes (often a sample ID for a row with no name) links
  with that label too, and a "(10 g, 40.2 mmol)" the model still writes
  right after a token is dropped instead of showing the amounts twice; the
  prompt also says a token is not for workup water or solvents. "Only the
  name" keeps the text's own amounts. With
  the default, amounts in the text that differ from the table show up as
  "Put back …".
- Products get mentions: CDD numbers components over the other rows
  first, then the products (entry 1000000814: product = component 9).
  Links with no id (a paper, a patent) no longer collapse into one.
- "Mention X in the text" drops rows the text names and never lists
  products; notes name rows instead of "row 1"; "mol %" is a percentage.
- Requests ask for `response_format: json_object` (retried without it on a
  400). The English is dug out of JSON that does not parse; a raw `{…` is
  never shown as text.
- An answer equal to its source is no longer refused as untranslated (an
  English dictation may need no change); refusal is for Slovak/Czech left in
  it, now also recognised by common words when diacritics are missing.
- Slots the table answers come filled in (still editable): a yield slot
  with the calculated yield, a mass slot about the product with the
  product's mass. The prompts now forbid placeholders for what the table or
  text gives.
- The prompt numbers table rows the way CDD shows them — the other rows,
  then the products — so "reactants 1 to 4" in a dictation means the rows
  the chemist sees as 1 to 4; past the first reaction a row says
  "reaction 2 no. 1". The product is made, never added; Unnamed rows are
  not ingredients.
  "Unspecified Batch" is no longer taken for a compound name.
- Notes that repeat a placeholder ("Add the temperature" next to a
  temperature slot) are dropped, and the prompts ask for that too.

## [19.0.0] — 2026-10-20

### Added
- **AI write-up** (off by default; *Settings → AI write-up*). Uses the
  OpenAI-compatible CERIT-SC AI as a Service API (`https://llm.ai.e-infra.cz/v1`)
  under the user's own API key. Turning it on requests the optional host
  permission `https://llm.ai.e-infra.cz/*` (Firefox: plus the optional
  `websiteContent` and `authenticationInfo` data collection); turning it off
  removes it. All requests
  go through `background.js`, so the key never reaches the CDD page. Settings:
  key, chat model (from `/v1/models`, default `mini`), dictation language
  (*Auto* by default — whisper detects it; Slovak, Czech or English to pin it),
  how long to wait (15 s – 30 min, default 180 s), and *house rules* —
  instructions added to every system prompt while ticked (six starters, all
  off). *Test connection* lists the models and whether `whisper-large-v3` is
  there.
- **Write-up tab** in the floating panel (shown only while the feature is on):
  - **Polish entry**: the entry's text, read from the editor DOM (the saved
    body can lag — autosave was seen to 409) and the stoichiometry tables from
    `/vaults/{v}/eln/v2/entries/{id}` go to the chat model, which returns JSON:
    English text plus the quantities it read per table row. The plugin
    converts units and compares them with the table (2 % or the text's
    rounding, whichever is wider) and calculates the yield itself from the
    product mass, MW and the limiting reactant — the model does no arithmetic.
  - **Dictation**: record → `whisper-large-v3` (`sk`/`cs`/`en`) → the chat model
    turns the transcript into English. 🎤 in the tab sends every table and the
    entry text (last 12 000 characters) as context; 🎤 on a reaction (next to
    Print and ⤳) sends that reaction's rows and the section it sits in.
  - **Polish / Polish +** beside *Save phrase* on a selection: the same step
    for written text; ＋ takes an instruction ("make it a bullet list").
  - Dictation and selections come back as JSON too, so their cards get
    Checks: amounts and yield against the table they were sent with, placeholders
    to fill in, notes on what the passage leaves out — and, for 🎤 on a
    reaction only, the rows it never mentions. A card with nothing to report
    shows no Checks.
  - Results are cards with **Copy** and **✕** (*Clear all* once there are
    several) and a foot saying when the answer came, how long it took from
    the click and which model gave it. Newest first across the tab — Polish
    entry's result sits above the dictation cards when it is the newer; per
    entry; Ctrl+click (Cmd on a Mac) on a paragraph copies just that one;
    nothing is
    written into the entry. Copy puts a Slate fragment in `text/html`
    (`data-slate-fragment`, as CDD's own Copy does), so Ctrl+V makes real
    content in CDD and ordinary HTML elsewhere.
  - **Mentions**: table rows and records the entry links to are given to the
    model as tokens (`[[R3]]`, `[[L1]]`); tokens, and failing those the first
    time an entity is *named* (row name, sample, molecule code, IUPAC name),
    become CDD @-mentions. A row mention points at
    `#attached_structures/{structure}%23reaction_components/{n}`, n being the
    row's position among the reaction's non-product rows — not its uid.
    An existing mention of the row is reused with CDD's own label.
  - **Placeholders**: the model writes `[[?temperature]]` where a sentence
    needs a fact nobody gave (≤ 5); the panel shows a slot to fill in, Copy
    prints the value or a bold `[temperature?]`.
  - **Checks**: one bullet per finding, red (text vs table), amber (fill in,
    mention), blue (advice, a yield nobody stated).
  - Answers that are empty, echo the source or are still Slovak/Czech are
    reported instead of shown.
- Privacy policy and store copy describe what is sent: entry text (or the
  selection), table names, amounts and equivalents, linked record names,
  house rules, dictated audio — only on a click. Never structures: no SMILES,
  mol/MRV, images, molecular weights (MW was dropped from the prompt) or the
  table's IUPAC names — a row known only by its IUPAC name goes as
  "Unnamed"; the IUPAC name is used only locally, to link the compound and
  label the checks. Tests feed rows full of structure fields and IUPAC names
  and check none reaches a prompt.

## [18.16.0] — 2026-10-16

### Added
- **Pick list buttons for required protocol readouts on bulk import.** On the
  slurp mapping page (`/vaults/{v}/slurps/{s}/mapping/edit`), CDD blocks a
  protocol-data import with "You must map Buffer when importing protocol data
  for …" but, unlike molecule fields, offers no "provide a default" link.
  Under the first such line per protocol and readout the readout's visible
  pick list values (from `/vaults/{v}/protocols/{p}/readout_definitions`) are
  now buttons. A click reads the run from a column already mapped to that
  protocol, adds a virtual column (`virtual_header[name|virtual_value]`,
  the "+ Add a field…" form), maps it through its own Readouts drilldown to
  that run and readout, and reloads the page. The run is checked before
  anything is written; an unmapped leftover column with the same value is
  reused instead of adding another. A file going into several runs of one
  protocol uses the run of the first mapped column.
  `ui-fixes/slurp-protocol-picklist-defaults.js`, always on. Unit tests added.

## [18.15.2] — 2026-10-13

### Fixed
- **Copy readout definitions keeps fits without intercepts.** A
  `DoseResponseCalculation` was copied only when it had at least one
  intercept readout (IC50, EC50, …); fits whose equation has none — Linear
  Equation, Scatterplot, Line Graph, Michaelis-Menten, Receptor Binding — came
  back from `doseResponseStep` as `null` and were skipped, reported under
  *Not copied* as "Slope – DoseResponseCalculation". Such a fit is now copied with an empty
  `intercept_readout_definitions_attributes` and named after its placeholder
  readout (e.g. "Slope"), which is one of the outputs CDD creates, so paste
  still recognises a fit that is already in the target. Unit test added.

## [18.15.1] — 2026-10-13

### Fixed
- **Field names read from CDD's definitions API.** CDD stopped embedding
  `registration_form_definitions` and `batch_field_definitions` in the
  RegistrationFormRenderer `react_props` (Create Entity and molecule pages);
  the props now carry only `definitions_url` and the data rows. Everything
  that joined the two came back empty:
  - Form chips in the Search → Keywords and Inventory → Filter field pickers
    could not refresh (they kept whatever map was cached; a vault with no cache
    showed no chips).
  - Batch fields on panel cards (batch-only rows and products), the ELN ID →
    batch button, synonym-panel batch fields and the heat-map / link tooltips
    found no names for the lot's values.

  New `api/field-definitions.js` loads
  `/api/internal/v1/vaults/{v}/data_sets/{v}/registration_form_definitions`
  once per vault per page session; props that still carry definitions win.
  The endpoint answers non-admin users too (CDD's own form depends on it).
- **Create a new… → Location** stayed hidden for a user who had just been made
  inventory admin, or after another login in the same tab: the permission
  answer was cached for the whole tab session. It is now keyed to the
  logged-in user; a yes holds for the session, a no for five minutes.

---
## [18.15.0] — 2026-10-13

### Added
- **Bulk registration: pick list values as one-click defaults.** On the
  slurp mapping page (`/vaults/{v}/slurps/{s}/mapping/edit`), every
  "You must map X … or provide a default x" line and its default dialog get
  the field's allowed values as buttons; a click fills CDD's own default form
  and submits it, so the value applies to every record in the file. Values
  come from `GET /api/internal/v1/vaults/{v}/data_sets/{v}/registration_form_definitions`
  (session cookie, small — no need to scrape `/molecules/new`); hidden values
  are left out. `ui-fixes/slurp-picklist-defaults.js`, always on.
- **Protocols: copy readout definitions between vaults.** On a protocol's
  Protocol Details, *Copy readout definitions* stores the protocol's
  readouts in the extension clipboard; *Paste* (shown where CDD allows
  editing) recreates them in a protocol in any vault, reloads the page and
  shows the report again after the reload. `ui-fixes/readout-clipboard/`.
  - Copies what Protocol Details lists: plain readouts (type, unit,
    precision, description, required, condition, pick list values),
    normalisations (`normalized_calculations_attributes`, created together
    with their input readout), dose-response fits (dose and response looked
    up by name in the target; equation, constraints, inactivity bound,
    intercepts) and custom calculations (`formatted_formula`, with the
    source protocol's name swapped for the target's).
  - Outputs CDD generates for a calculation (CI, fold change, R squared,
    plateau, …: `parent_readout_definition_id` set, or `calculation_id`
    without `calculation_type`) are not copied; CDD recreates them with the
    fit (an unreleased first cut copied them: 67 readouts instead of 16).
  - Other calculation types (Boltz-2, folding, …) are reported as not copied.
  - A name already in the target is skipped; nothing is overwritten or
    deleted. Calculations that depend on each other are retried in rounds.
  - Measured quirks: create ignores `precision_type`/`precision_number`
    (send `display_format`) and a custom calculation's `formula` (send
    `formatted_formula`).

## [18.14.1] — 2026-10-12

### Changed
- **The ELN entry moves only when the panel would cover it, and only as far
  as needed.** Before, the panel's whole strip was always reserved and the
  entry re-centred in what was left — on a 1920px screen, where the centred
  ~1190px entry already clears a 300px panel, it still jumped ~150px left
  for nothing. `measureReserve()` in `ui-fixes/eln-shift-left.js` now
  reserves `W + entryW − 2·(panel.left − 24)` on the right (mirrored on the
  left): the width that lets CDD's `margin: 0 auto` put the entry 24px clear
  of the panel. Zero or less → nothing moves; as the window narrows or the
  panel widens, the entry slides away smoothly instead of jumping at a
  threshold. Still capped at the room the entry leaves. On a tight laptop
  screen the entry now sits 24px from the panel rather than at equal gaps.
- The settings label and setup-guide hint for the shift say so.

## [18.14.0] — 2026-10-09

`manifest.json` was bumped to 18.10.0, 18.10.1, 18.11.0, 18.11.1, 18.12.0
and 18.13.0 for the changes below and in the 18.10.0 section; none was
tagged, and all ship here.

**Inventory search changes are in the code but switched off** in this
release (`installInventoryExactFirst()` in `inject/main.js`,
`initInventoryExactTable()` in `content/main.js`, both commented out): while
they were being tested, CDD's own text search returned nothing for any term
with all eight projects selected, and inventory work was parked until that
is understood. The two entries below describe the code as it stands.

### Added
- **Inventory search: the exact match is the first row.** CDD's keyword
  search (`POST /vaults/<v>/inventory_search.json`, body
  `{"text":"SM000008","page":0}`) splits the term — the server's own
  `highlights` show only `<em>SM</em>` matched on most hits — so
  "SM000008" returned **all 46** samples of the test vault, sorted by Name,
  30 to a page; the sample asked for sat 15th, and for another query could
  be on page 2. The same endpoint with the text in quotes
  (`{"text":"\"SM000008\""}`) returns exactly that one sample.
  The page-world script now answers that request itself: it sends the
  original and the quoted query (same headers, CSRF token included), and
  hands CDD one ordinary response with the exact hits first and the rest
  after them, those hits removed. CDD renders its own table from it, so the
  row is a real row — structure, columns, expand arrow, links all as usual.
  Later pages just lose the duplicates. Skipped when the text holds quotes
  or a `*`; on any failure the original request goes out untouched.
  `src/inject/hooks/inventory-exact-first.js`, installed after the XHR
  hook so it wraps it. CDD sends this search through XHR (axios): the hook
  records `open`/`setRequestHeader`, and for a matching POST does the two
  requests with `fetch`, then finishes the XHR itself — `readyState`,
  `status`, `responseText`, `response`, headers, then `readystatechange`
  / `load` / `loadend`. Verified live on vault 1000000109: `SM000008` →
  IXX-DEMO-0000011-001-SM000008 in row 1, once, and its expand arrow opens
  the event history as usual.
- **…and a view-only "Exact" table above CDD's.** The hook also publishes
  the exact hits on `<html>` as `data-cdd-exact` (JSON: name, sample link;
  empty when there are none or the search was skipped, page 1 only).
  `src/content/features/ui-fixes/inventory-exact-table.js` finds those rows
  in CDD's table (`.InventorySearchTable table`, main rows only — the
  `child-row` rows after each are its collapsed event history) and shows a
  copy of them under an *Exact* heading, with a clone of CDD's header and
  the same column widths (CDD's table is `table-layout: auto`, so the widths
  are copied from its header cells), then labels CDD's table *Similar*. The
  rows stay in CDD's table as well — the chemist wanted to see the matches
  first, not to lose them below. The copy is view-only (`pointer-events:
  none`, checkbox and expand arrow hidden) and the sample name links to the
  sample; Export stays with CDD's table. Rebuilt only when the original
  rows' HTML changes — e.g. when CDD's lazily drawn structure PNG arrives.
  A first cut drew its own name/location/amount block instead; a second one
  only reordered CDD's table. Neither shipped.
- **Link search puts the exact match on top.** CDD lists the hits of its
  link search (`@` in the text, *Insert link*, *Bulk link*) in identifier
  order: searching `IXX-DEMO-0000011-001-SM000008` put that sample 16th of
  30, below every sample of IXX-DEMO-0000006…0000010. The exact match (case
  ignored) now comes first, in bold, then the hits that start with the query; the
  rest keep CDD's order. It is also made the highlighted item, so **Enter
  picks it** — verified live: Enter filled the link with sample 1000002060
  (SM000008), not CDD's first row.
  `src/content/features/ui-fixes/link-search-rank.js`: the dropdown
  (`[data-autotest-id="link-suggestion__dropdown"]`) is one flex column, so
  the lift is CSS `order` on its children — no node moves, React's list is
  untouched. The highlight is a synthetic `mouseover` on the item, which is
  how CDD moves it; done once per dropdown and query so it never fights the
  mouse. The query is the popup's search box when focused (its last word —
  Bulk link takes several IDs), otherwise the `@…` word before the caret.
  Arrow keys still walk CDD's own order. A hit CDD does not return (it shows
  about 30) cannot be lifted.
- **Insert link offers a batch field as one more link name.** In *Display
  Options* CDD offers *Description* (free text) and the record's identifier.
  For a batch or sample link, the extension adds a third radio next to the
  identifier, 3 px apart — the batch's **Internal ID**, e.g. `ab123` (the field name in its tooltip) for
  IXX-DEMO-0000011-001-SM000008. **Nothing is picked for you.** The field
  is set under *Settings → Panel fields → Link name from*
  (`shared/link-alias.js`, key `cddLinkAliasField`, default
  `Internal ID`; CDD's `*` required marker and case don't count). Empty
  in that batch, or the lookup fails → no extra radio.
  `src/content/features/ui-fixes/link-alias.js`. CDD's choices are React
  state the extension cannot add to, so the extra radio is a clone of CDD's
  identifier row (inert — `cloneNode` carries no handlers) wired as a
  shortcut onto the one free-text choice: picking it writes the value into
  Description through the native setter, and CDD selects Description on its
  own. It shows as picked exactly while Description is picked and holds that
  value, so another choice or an edit of the text unticks it. Appended after
  CDD's last choice, re-added if a re-render drops it, replaced when a
  different link is picked in the same popup. The link URL
  (`…/molecules/<m>#molecule-(batches|inventory_samples)/<id>`) gives the
  molecule; a sample is mapped to its batch through `fetchMoleculeSamples`
  (mentions/store.js), and the batch field is read from the molecule page's
  batch `react_props` via `getBatchFieldData` (api/batch-fields.js) — that
  covers a batch with no samples too. Not for a molecule link (many
  batches; CDD offers synonyms there), not for `@` (no Display Options)
  and not for *Bulk link* (one display choice for all items).
  A first cut filled and selected Description by itself; the chemist wanted
  a choice, not a default, so it never shipped that way.
- **`@` search: the query is read across Slate leaves.** The first cut read
  only the caret's text node, and nothing was ranked in `@` search — most
  likely because the `@` and the query sit in different Slate leaves (not
  confirmed live: typing in the test entry hit "Invalid entry version" while
  it was open elsewhere). The query is now the
  paragraph's text from its start to the caret (a DOM Range), zero-width
  placeholders removed.

### Changed
- **Insert link: "Include structure" starts unticked.** CDD's link popup
  (toolbar → Insert link, pick an entity) opens its *Display Options* with
  *Include structure* ticked, so every link dropped a structure drawing into
  the entry unless it was unticked by hand. The extension unticks it once as
  it appears; ticking it again is respected for the rest of that popup.
  `src/content/features/ui-fixes/link-structure-default.js`: a
  `watchDocument` callback looks for
  `[data-autotest-id="show-structure-checkbox"] input[type="checkbox"]`
  (inside `[data-autotest-id="display-options"]`) and calls `.click()` on
  it once per checkbox element (WeakSet) — CDD's React state follows a plain
  click, measured live: the box re-renders unticked, and a re-tick by the
  user survives the next pass. No setting.
- **Settings → Panel fields:** the *Mentioned in text* switch now says what
  the cards are (a batch or sample linked with `@`) and what they show
  (location, amount left, purity), instead of why they cannot fill anything.

### Added
- **The panel marks the reaction in view.** On an entry with two or more
  reactions, the panel group of the reaction taking up most of the viewport
  gets a 3 px frame (same colour, weight rather than a new colour) and the
  panel's own body scrolls to it — the page never scrolls. Other groups are
  left as they are, not dimmed. Switch: *Settings → Panel fields*, "Mark the
  reaction you are looking at", **on by default**
  (`shared/active-reaction-flag.js`, storage key `cddActiveReaction`).
- **Sticky switching.** Another reaction takes over only once it shows 40 %
  of the viewport height more than the current one (`SWITCH_MARGIN = 0.4`)
  — with two blocks sharing the screen, about 70 % of it rather than the
  halfway mark — so the panel does not jump at the seam between reactions.
  With no reaction on screen (prose between them) the last one stays marked.
- The panel scrolls only when the active reaction **changes**, so a
  re-render never fights the user scrolling the panel.

### Technical
- `src/content/features/active-reaction.js`. One `IntersectionObserver`
  (21 thresholds) on the reaction blocks from `getReactionContainers()`
  (`row-fill.js`); block N = `reactionIndex` N, the rule the fill already
  relies on. When the block count and the panel's reaction-group count
  disagree (the page sometimes renders fewer blocks than reactions), nothing
  is marked — no highlight beats the wrong one.
- The panel rebuilds its cards dozens of times a second on a live entry, so
  the active index lives in module scope; `renderSamples` calls
  `syncReactionBlocks()` (one `querySelectorAll` and a comparison when
  nothing changed) and `markActiveReaction()` on every render. Reaction
  groups carry `data-reaction-index`; the "Mentioned in text" group does not
  and is never marked.
- The panel is scrolled with `body.scrollTo`, not `scrollIntoView`, which
  would scroll the page too. An IntersectionObserver does not fire in a
  hidden tab; the reaction switch itself was verified by geometry (the same
  visible-height rule computed synchronously on entry 1000000823: R1 at the
  top, R2 from y ≈ 2100) and the frame and panel scroll by hand.
- The *Panel fields* label and the setup guide for the ELN shift now say
  "beside the panel" instead of "the left edge".

### Fixed
- **Move the ELN entry left while the panel is open** never worked. The rule
  in `src/content/features/ui-fixes/eln-shift-left.js` was keyed on
  `body:has(#cdd-stoich-panel:not(.collapsed))`, but `sample-panel.js`
  appends the panel to `<html>` (it has since the first commit), so
  `body:has()` never matched and `#content-inner` stayed centred by CDD's
  `margin: 0 auto`. Now keyed on `:root:has(…)`. Measured live on entry
  1000000823 at a 1646 px viewport: entry at x = 0, right edge 1186 px,
  panel from 1310 px; collapsing the panel puts the entry back at 223 px.
- **…and centred in the room left of the panel, not jammed against the left
  edge.** Flush-left left a 62 px band at the left, nothing, and a 124 px
  gap before the panel. Now the strip the panel occupies is taken out of
  `#content` (`padding-right: var(--cdd-stoich-panel-reserve)`) and CDD's
  own `margin: 0 auto` centres the entry in the rest: 62 px | entry | 62 px |
  panel at a 1646 px viewport. `#content-inner` gets `flex-shrink: 0`, so
  where the room is too narrow the entry keeps its 1186 px instead of being
  squeezed (measured: it shrank to 1010 px without it) and starts at the
  left edge — the old flush-left behaviour, as a fallback only. The reserve
  is measured from the panel's left edge (page width − left), since the
  panel can be dragged and resized; a panel dragged into the left half
  reserves nothing. Re-measured on window resize, on the panel's `style`
  attribute (drag and resize both write there) and when the panel is
  rebuilt (a `childList` observer on `<html>`, not the subtree).
- **Either side.** A panel whose centre is in the left half reserves its
  strip on the left (`--cdd-stoich-panel-reserve-left`, page edge to the
  panel's right edge); the right half as above. Measured with the panel at
  20 px: panel 20–313, entry 379–1565 — 66 px either side. Both strips are
  capped at the room the entry leaves (page width − entry width): without
  the cap a left-side panel at 300 px pushed the entry to 593–1779 and gave
  the page a horizontal scrollbar; with it the entry sits against the right
  edge (445–1631) and the panel overlaps its left side, mirroring the
  right-side fallback. The panel's `class` is observed as well as `style`,
  so the cap is re-measured when the panel is collapsed, reopened or
  un-hidden — while the rule applies and the entry has its full width.
- **The shift now applies on a fresh page load.** The cap above made the
  first measurement come out 0: the panel can be up before CDD has rendered
  the entry, while `#content-inner` still spans the whole page, so "room
  the entry leaves" was 0 — and nothing re-measured until the panel was
  dragged, resized or collapsed. A `ResizeObserver` on the panel and on
  `#content-inner` now re-measures when either settles; `#content-inner`
  is re-acquired when Turbo swaps `<body>` (the `<html>` childList
  observer now re-measures on every change, not only a new panel). No
  feedback loop: with `flex-shrink: 0` the entry's width does not depend
  on the padding being set.

### Changed
- **The panel hides while CDD's Comments or Table of contents sidebar is
  open.** Both are flex siblings of `#content-inner` inside `#content`, and
  CDD re-margins the entry around them itself. Comments is 300 px on the
  right (1331–1631 px at a 1646 px viewport) — exactly under the panel
  (1310–1610 px), which covered it completely. Reserving room for the panel
  instead (`padding-right` on `#content`) was tried live and rejected: with
  Comments open the entry shrank to 1015 px and the editor grew a horizontal
  scrollbar, 715 px with both sidebars. So the panel steps aside the same way
  it already does for the Ketcher editor (`display: none` from
  `overlay-watcher.js`), and returns on close with its collapsed state and
  position untouched — nothing is written to storage.

### Technical
- Both sidebars are always in the DOM and open by width alone
  (`[data-autotest-id="toc-sidebar-content"]`,
  `[data-autotest-id="comments-sidebar-header"]`, 0 px when closed). Their
  width is followed with a `ResizeObserver`; the existing document
  MutationObserver only re-finds the two elements (two `querySelector`
  calls, no layout read) when CDD re-renders them. A ResizeObserver does not
  fire in a hidden tab — fine here, since the sidebars open on a click.
- A hidden panel carries `cdd-overlay-hidden`, and the shift-left rule
  excludes it, so CDD's own sidebar layout is never overridden.
- `STATE.isKetcherOpen` still reflects Ketcher only: a sidebar hides the
  panel but does not stop it being built.

## [18.10.0] — 2026-10-09 (untagged, ships in 18.14.0)

`manifest.json` was bumped to 18.9.1 for the change under *Removed*; it was
never tagged and ships here.

### Added
- **Role list opens with its popup.** Picking a stoichiometry row's Role took
  three clicks: *Role: Optional* opens CDD's popup with a read-only
  *Select role* box, a second click drops the list (Reactant / Reagent /
  Catalyst on a reactant row, Product on a product row), a third picks. The
  extension now makes the second click, so the list is open as soon as the
  popup is. Nothing is chosen or written by the extension — CDD's own list
  takes the pick and saves it. On a solvent row CDD's list is empty, so the
  dropped list shows nothing, as before.

### Removed
- **Number preselection in the stoichiometry popup.** CDD now selects the
  value itself when the one-field popup opens, so the extension's own
  `setSelectionRange` on `focusin` was doing the same job twice. The
  `mousedown` listener and the click-window check that existed only to
  suppress the preselection for a hand-placed caret are gone with it.

### Unchanged
- The unit safety net in the same module stays: a field committed as a bare
  number (`25`) when it opened with a unit (`19 g`) still gets that unit back
  before CDD reads it against the popup label (`Mass [mg]`). Listeners left:
  `focusin` (remembers the unit), `keydown` (Enter), `focusout`.

### Technical
- `src/content/features/ui-fixes/stoich-role-quick-pick.js`, initialised from
  `content/main.js`. One capture-phase `click` listener: a trusted click
  inside `[data-autotest-id="stoichiometry-role-select"]` polls (20 ms, 15
  tries) for `input[data-autotest-id="Role-input"]` and calls `.click()` on
  it — a synthetic click is enough to drop CDD's list, measured live. It
  skips the click when `[data-autotest-id="stoichiometry-role-select-popup"]`
  is already open, because the box toggles the list. A timer, not
  `requestAnimationFrame`: rAF never fires in a hidden tab, which is where
  live verification runs.
- The Role label exists only in the table's edit mode — click a free spot in
  the table's values to get there.
- `stoich-amount-editing.js` ignores the Role box: it is `readOnly`.

## [18.9.0] — 2026-10-09

`manifest.json` was bumped through 18.7.0 and 18.8.0 while this was built;
neither was tagged.

### Added
- **Drag to select outliers** on a dose-response plot (CDD Visualization,
  *Edit Outliers & Override*): **Shift**-drag a box to mark every point in it
  as an outlier, **Ctrl**-drag to unmark them; a Shift/Ctrl click with no drag
  acts on the point under the cursor. Points already in the wanted state are
  left alone. Nothing is written: each point goes through CDD's own
  `store.markPoint` — what a click on it does — and CDD's *Save* / *Cancel*
  decide. A plain drag is still CDD's zoom. On by default; *Settings → Dose
  response*.
  - `inject/hooks/dose-response-drag.js`: points are drawn on a `<canvas>`, so
    the bridge reads them from React props — the component carrying
    `scatterplotXScale` has `allPoints` (`type` `"point"` / `"outlier"`) and
    `xScale` / `yScale`, measured to map data to pixels from the top-left of
    the plot's `.brush-1 > rect`. The MobX store (`props.value.store` of a
    context provider above) has `mode === "outliers"` while editing and
    `markPoint(point)`, which toggles. A cancelled pointerdown keeps the zoom
    brush out; the click that follows is swallowed, else CDD resets the zoom.
  - React keeps two copies of each fiber, and the canvas's `__reactFiber$`
    (set once) can lead to the old copy of the plot props, one render behind
    — a Ctrl-drag right after a Shift-drag saw the points as not yet marked
    and did nothing. Checking the root's `current` was not enough (`return`
    pointers of a subtree that did not re-render lead to old parents). So a
    point's type is read from the store, which is never behind, and of the
    two copies of the plot props the one whose scales put the axis ticks
    where the committed SVG draws them is used.
  - `shared/dose-response-drag-flag.js`, `dose-response-override/drag-select.js`:
    the switch, posted to the page world as `DOSE_RESPONSE_DRAG_ENABLED`
    (again on the bridge's `DOSE_RESPONSE_DRAG_HELLO`).
  - Tested live on a plot in vault 6884 with synthetic Shift/Ctrl pointer
    events (marked 2, unmarked 1 of them), then *Cancel*.
- **Copy tree** in the *Edit Locations* footer (6.10): the whole location
  tree — collapsed branches included — onto the clipboard as the lines
  *Scan racks* reads, one per box or empty location:
  `Locations > Lab 1 > Fridge 1 > Box 1 ⇥ 9 ⇥ 9`, `… > UBox1 ⇥ 100`
  (unorganized), `… > Bench 1 > Shelf >` (empty location). Pasted into
  *Scan racks* in another vault, it builds the same tree. Plates are left
  out; under one parent locations come before boxes, because CDD offers no
  "Create new location" on a location that already holds a box (measured on
  `Bench 1`, vault 1000000109). Always shown — it only reads.
  - `inventory-location-scan/tree-text.js` (DOM-free): `treeToLines`, and
    `parsePastedLine` moved out of `scan-panel.js`.
  - `tree-copy-button.js`; `tree-source.js readRawTree()` (bridge only, no
    DOM fallback — half a tree must not be copied silently).
  - `location-tree-bridge.js`: each node also carries `isPlate`
    (`plate_id`), `organized`, `columns`, `rows`, `capacity` (measured:
    `capacity: 100` on an unorganized box, no `position_limit`).
  - `scripts/check-location-tree.mjs`: the exact text for the tree measured
    in 1000000109 (11 locations, 8 boxes, 7 plates skipped) and its paste
    into an empty vault.
  - Tested live: copied from 1000000109; pasted into *Scan racks* in the
    empty vault 1000000075 — 11 rows, none refused, *Create 8 boxes, 11
    locations*.

### Changed
- **Scan racks** takes a whole tree. A pasted line carries its own box kind:
  two numbers make an organized box, one number an **unorganized** box of
  that capacity — whatever the *Organized* checkbox says (before, a single
  number was ignored while the checkbox was on). In a vault where no
  location can hold a box yet, the scan box is no longer disabled: lines
  that start with the root's name are accepted, others are refused with
  "pick a location in Into first".
- Clipboard: the Clipboard API refusing (page without focus, a click that was
  not the user's) is logged at debug; only a copy that failed both ways
  warns, so chrome://extensions no longer lists a copy that worked.

### Added (earlier in this batch)
- **Add fields to forms for every kind, on both form pages** (6.9e). The
  card has a switch of the form's tables: **Entity · Batch · Sample ·
  Inventory** on Settings → Registration, **Run · Protocol** on Settings →
  Protocol Forms (new: the bar sits under that page's Copy / Paste, same
  administrator rule). Everything else — row order, Pick List default,
  preview per form, backup, re-list before and after each PUT, stop at the
  first failure — is unchanged and applies to every kind.
  - `ui-fixes/registration-form-rows/` → `ui-fixes/form-rows/`.
    `row-model.js`: `planForm`/`withRows` take the `components` key (default
    `batch`); `putBody`/`verifySaved` take the PUT keys (`REGISTRATION_SENT`,
    `PROTOCOL_SENT`); notes name the kind ("shows every inventory field").
  - `pages.js`: the two page configs (forms API, definitions source, kinds,
    PUT keys). `panel.js` builds the card from one; the selected kind is
    bold.
  - `selection.js`: picks per key and last kind per page under
    `cddFormRowSelection`; the old batch list
    (`cddRegistrationFormRowSelection`) is read as the batch entry.
  - `form-clipboard/api.js updateForm` — measured in CDD's bundle: `PUT
    …/protocol_form_definitions/{id}` with `{ form_definition: { name,
    components } }`.
  - `form-store-bridge.js`: protocol/run definitions now carry
    `data_type_name`, `pick_list_values`, `disabled` (the form clipboard
    still reads only id and name).
  - `scripts/check-form-rows.mjs`: the model's cases on shapes measured in
    vault 8289 — run table with a string `fieldID` and an `L6` row, protocol
    table with `ontologyAssn` cells (returned untouched), entity, inventory
    with no layout, and the old batch call shape.
  - Tested live in vault 1000000109: a run field into one protocol form and
    an entity field into one registration form; in both, the server held
    exactly one new row and every other table and key unchanged.
- **Which protocol forms show a field** — the ⓘ after a field's name (6.9f)
  now also appears on the *Protocol Fields* and *Run Fields* settings pages,
  listing the protocol forms whose `components.protocol` / `components.run`
  layout carries the field's id (*In 3 of 17 protocol forms*; red when none
  does).
  - `field-forms/init.js`: `KEPT_KINDS` replaced by `SOURCE_BY_KIND`, which
    pairs each field kind with its form list — `listRegistrationForms` for
    molecule/batch/sample/inventory, `form-clipboard/api.js listForms`
    (`/api/internal/v1/vaults/<id>/protocol_form_definitions`) for
    protocol/run. The forms cache is keyed by source and vault.
  - `forms-model.js describeForms()` takes the form noun ("registration" /
    "protocol"); the default keeps the registration wording.
  - ELN fields stay unannotated: no form lays them out.
  - Checked against vault 8289: 17 protocol forms, every one with both a
    protocol and a run layout; numeric `fieldID`s are the field ids, and
    built-ins (`"run_date"`) are strings and never match.

### Fixed (before release)
- The *Add fields to forms* card could not open on Registration:
  `readRegistrationMap()` is async and its `.defs` was read off the promise.

## [18.6.1] — 2026-09-30

### Fixed
- Molecule Plates tab, Protocols column: `white-space: nowrap` moved from the
  whole dates span to each date link. A protocol with many runs on one plate
  now wraps between dates instead of stretching the column past its
  `max-width`.

## [18.6.0] — 2026-09-30

### Added
- **Protocols column on a molecule's Plates tab**
  (`table#molecule-plates-table`, new
  `content/features/ui-fixes/molecule-plate-protocols.js`). Right after
  *Name*: each protocol the plate was run in, linked, with its run dates
  (linked to the runs); `—` for a plate never assayed, `?` when the plate page
  could not be read.
  - Source: the plate page's `div#plate-runs` table, read by
    `api/plate-info.js`, which now returns `runs` beside the two locations —
    same fetch and session cache as the Plates list columns and the plate hover
    bubble, so no new request type.
  - Lazy: a row is fetched only when it comes within 400 px of the viewport
    (IntersectionObserver), 4 in flight. A molecule can sit on ~200 plates and
    the tab is usually closed; rows of a hidden tab never intersect, so opening
    a molecule costs nothing until the tab is viewed.
  - A plate with two batches spans two rows (`rowspan="2"` on its Name `th`);
    the Protocols cell copies the rowspan and the continuation row gets none.
  - Checked in the browser on a molecule with 193 plates: 23 fetched on
    opening the tab, the rest as they scrolled in; rowspan rows aligned.

### Changed
- The plate-page semaphore of the Plates list columns moved to
  `content/utils/concurrency.js` as `createLimiter(limit)`, shared by both.

## [18.5.1] — 2026-09-30

### Changed
- **Duplicated code merged into shared helpers** (no behaviour change;
  reviewed line by line, browser-checked on the Plates list, plate-map and
  run-plates bubbles and the three settings clipboards). Qodana reported 14
  duplicated fragments; it now reports none.
  - `content/utils/dom.js`: `watchDocument` (the rAF-coalesced
    MutationObserver on `<html>`, now used by 21 features), `floatingBubble`
    (three hover tooltips), `setNativeValue` (was copied five times).
  - `content/utils/settings-page.js`, `settings-card.js`,
    `form-definitions-api.js`, `form-walk.js`, `wait.js`: shared by the
    field-, form- and registration-form clipboards, registration-form rows
    and registration systems.
  - Options page: `delete-button.js` (six ✕ buttons) and `disclaimer.css`,
    which the public release page now appends to its `style.css`.
  - `shared/phrases.js` `plainTextOf`, used by the selection reader too.
- Fire-and-forget async calls say so with `void`; the dead import of the
  disabled stoichiometry-table copy (off since 15.4.3) is gone.
- `qodana.yaml`: `ExceptionCaughtLocallyJS` excluded (guard-throws inside a
  try are house style); MODERATE ratchet 84 → 79. The check had been red
  since 2026-08-25.

### Fixed
- **Scan racks tree filter** (`inventory-location-scan/tree-filter.js`):
  `apply` had no `catch`, so a failed pass was an unhandled rejection. It now
  warns and carries on, like the duplicate-name pass.

## [18.5.0] — 2026-09-30

### Added
- **The plate's Location field beside its Inventory Location.** A plate page
  shows two values: the plate definition's free-text **Location**
  (`#plate_data_table_location`, e.g. `Used: 2`) and the **Inventory
  Location** (`#plate_data_table_inventory_location`). `api/plate-info.js`
  now reads both from the same fetched plate page, so no extra request.
  - Plates list (`plate-list-locations.js`): the column that showed the
    inventory location is renamed **Inventory Location** (it used to be
    headed "Location", which clashed with CDD's own field name) and a
    **Location** column follows it.
  - Search-results hover bubble (`plate-location-tooltip.js`): one line per
    value that is set; "No location set" when neither is.
  - Plate-location CSV (`plate-location-csv.js`, both exports): a third
    column, **Location**.

---
## [18.4.0] — 2026-09-29

### Added
- **Duplicate a run** (`run-form-templates/protocol-runs.js`). A
  `duplicate` button beside `copy` on every row of a protocol's Run Data
  table, and **Duplicate this run** in a run page's left menu. Both read the
  run's fields from its own page (the annotator's `react_props`, via
  `readFilledFields` — every field, exact, unlike the table's columns), leave
  out Run Date and Person as Copy does, put the lines on the clipboard and in
  the paste stash, open the protocol page's "Create a new run"
  (`#protocol-newRun-edit`) and press the bar's own Paste into form there, so
  the report is Paste's. CDD's Create Run is never pressed.
- The run page has no new-run form, so its menu item links to the protocol
  with `#cdd-duplicate-run=<runId>`; the protocol page's scan picks that up
  once the new-run form's bar exists, drops the hash (a reload does not
  duplicate again) and reports progress and failures in the bar's status.
  The icon carries CDD's `icon-16` class so it hangs in the list margin like
  CDD's own.
- The Paste into form button carries `data-cdd-rft-paste` so the duplicate
  can find it without matching its label.

## [18.3.0] — 2026-09-29

### Added
- **Plate names over a run's Plates count**
  (`ui-fixes/run-plates-tooltip.js`). On a protocol page the runs table's
  Plates cell is only a count linking to `/vaults/<v>/runs/<r>/heat_maps`;
  hovering it now shows the run's plate names in a bubble. The names come
  from that heat map viewer (`fetchRunHeatMapIndex` in
  `api/run-heat-maps.js`: one `div#heat_map_plate_<id>` per plate, name in
  its `<h4>`), fetched once per run and cached for the page; a failed fetch
  is not cached. Same bubble behaviour as the plate location tooltip — one
  delegated listener, one reused bubble, a late answer dropped unless the
  pointer is still on that run. Any link to a run's heat maps gets the
  bubble, not only the protocol table.

## [18.2.0] — 2026-09-29

### Added
- **Remove fields from a registration form in one click**
  (`ui-fixes/registration-field-delete.js`). In the form editor on
  Settings → Registration (Entity / Batch / Sample / Inventory event tabs),
  every field gets a × beside its pencil. CDD draws the pencil as the
  label's `::after`, which would land after anything put into the label, and
  the label is a full-width block, so a sibling would wrap; the label
  therefore gets its own pencil (CDD's glyph and font, read off the
  `::after`) followed by the ×, and CDD's `::after` is hidden. A click on
  that pencil still reaches CDD's Edit Field.
- **Bulk removal**: Ctrl+click marks fields, Shift+click marks the range
  from the last marked one, Esc clears the marks (with none marked, Esc
  still closes the editor). A bar at the top right of the editor removes
  the marked fields top to bottom. Marks are kept by layout id
  (`data-draggable`), since React re-renders the fields after each removal;
  marks on another tab are dropped.
- Every removal does what the user would: it double-clicks the field and
  presses Delete in CDD's Edit Field dialog (hidden while up). That only
  calls `store.deleteField` on the layout being edited — the field returns
  to the sidebar and nothing is sent until the form's own Save; Cancel
  discards it. So neither the × nor the bar asks for confirmation. A field
  whose Edit Field has no Delete keeps its dialog open, and a bulk run stops
  there and says how many were removed.

## [18.1.0] — 2026-09-25

### Added
- **Copy as next step** (`features/next-step-reaction.js`,
  `shared/next-step-reaction.js`). A ⤳ button on every ELN reaction (on
  hover, beside the print button) puts a new reaction on the clipboard whose
  reactants are this reaction's products; Ctrl+V pastes it below a reaction
  or into a paragraph, in any entry. Built from the saved entry: the drawing
  (MRV) moves the product molecules — superatoms included — left of the
  arrow and empties the product side; "+" signs on the product side move
  with them, reactant-side signs and text boxes are dropped. The table keeps
  only the old product rows, now reactants with their batch, sample and
  mass; the first is the limiting reagent, moles are recomputed from mass,
  purity and formula weight. The preview image is re-deflated from the new
  MRV. The clipboard text is exactly CDD's own *Copy reaction* format
  (`application/x-slate-fragment:` + base64); CDD assigns a new feature,
  node key and structure on paste. A reaction without a product, or a
  parallel one, copies nothing and says why.

### Fixed
- **Molecule pages the user may not open** (`api/molecule-page.js`): a
  403/404 (e.g. a molecule from a vault without access) is logged as a debug
  line instead of a warning — Chrome listed it among the extension's errors —
  and is remembered for the page session instead of being fetched again on
  every payload.

## [18.0.2] — 2026-09-25

### Fixed
- **Panel cards showed only names after CDD's September update**
  (new `features/inventory-sample-enrichment.js`). CDD now puts only a
  stripped copy of each inventory sample into the entry payload: on entry
  1000000814 older rows arrive with `batch_fields: {}`, a null location and
  sample fields holding only "Sample ID". The panel no longer relies on that
  copy: it fetches `/vaults/<v>/molecules/<m>/inventory_samples.json` itself
  (one request per molecule, cached and shared with the sample picker hints,
  in the sample's own vault) and resolves location, batch fields and sample
  fields from the full sample.
- **Row numbers wrong after moving a row in the stoichiometry table**
  (`inject/parsers/sample-data.js`). CDD rows can now be dragged; the new
  position lives in `row.displayIndex` (0-based within the role group) while
  the payload order and `row.order` stay the same. Row numbers — which the
  fill buttons use to find their row — and the card order now follow
  `displayIndex`, so a fill can no longer land in the wrong row. Product
  letters for ELN IDs follow the displayed order too.
- **Cards flickered: full, bare, full** (`message-router.js`). A reaction
  payload used to be drawn before its samples were fetched. It is now held
  (the panel keeps what it shows) until the samples and batch fields are in,
  at most 1.5 s, and drawn once. Samples and molecule pages already loaded are
  applied synchronously (`peekRawMoleculeSamples`, `peekMoleculePageInfo`),
  so the payloads CDD sends after every save redraw without a wait.

## [18.0.1] — 2026-09-24

### Fixed
- **Browser froze when renaming an ELN entry** (`features/eln-title.js`).
  Deleting a word in the middle of the title left two spaces in a row.
  `document.title` reads back with whitespace collapsed, so the tab title we
  wrote (`ID - foo  bar`) never equalled what came back (`ID - foo bar`);
  every write replaced the `<title>` text node, which re-fired our own
  `MutationObserver` on `<html>`, which wrote again — an endless microtask
  loop that locked the tab. The entry title is now collapsed the same way
  before it is compared and written. Present since the tab-title feature
  (7.6.1); only a double space inside the title triggered it.

## [18.0.0] — 2026-09-23

### Added
- **Duplicate sample** (`features/sample-duplicate.js`). A fourth icon next to
  CDD's Deplete / Edit / New event icons on every sample of a molecule's
  *Samples* tab. It opens CDD's own *Create a New Sample* dialog filled in
  like that sample: Batch, Units, Initial Amount (= the parent's **current**
  amount) and every sample field the dialog shows, matched by field name.
  Sample ID (autogenerated), Barcode (unique), the location and the event
  fields (Comment, Freezing cycle…) stay empty — the user picks a location
  and saves. Nothing is saved by the extension; the data are read fresh from
  `inventory_samples.json` at the click. Fields that could not be filled are
  listed in a note at the top of the dialog. The multi-position Batch Create
  bar works in the dialog as usual, so several picked positions give several
  copies.

## [17.1.0] — 2026-09-23

### Added
- **Sample picker hints** (`features/sample-picker-hints.js`). In a
  stoichiometry row's batch / sample picker — editing a row (Entity select)
  or a row added with *+ Reagent* (Name field) — the molecule's samples are
  loaded as soon as the entity is known, with depleted ones
  (`inventory_samples.json?include_depleted=true`, `api/molecule-samples.js`):
  - **Depleted samples crossed out at once.** The depleted list used to come
    only from the entry payload after CDD's save; measured on *+ Reagent*,
    the save came ~3 s after the entity was picked and took 2.5–7 s, so
    samples showed plain first and were crossed out seconds later. Now they
    are fed into the existing marker's set before a batch is picked — on the
    demo entry, SM003152 was crossed out 1 ms after it appeared.
  - **Most used sample in bold**: the most debits (`inventory_events`
    with `Debit > 0`) among the batch's samples, ties to the most recent
    debit; never a depleted or never-debited one. The batch holding the
    molecule's most used sample is bold too when there is a choice. Every
    live sample's tooltip gives its debits, last debit and amount left.
  - Name → id comes from CDD's own `molecules/<id>.json` lookups (new page
    event `MOLECULE_LOADED`); CDD's own `inventory_samples` answers with
    `include_depleted=true` are reused (`MOLECULE_SAMPLES`), its post-save
    ones leave depleted samples out and are not. A Name field holding a
    synonym falls back to the molecule CDD looked up last, and hints are
    only applied when the picker's samples/batches belong to that molecule.

### Performance
Three fixes ported from the old `dev` branch (`6212a99`, 2026-06-30, never
merged; the branch is deleted).
- **fetch / XHR hooks skip bodies that cannot hold JSON.** Both hooks read
  every response to spot CDD payloads — including the full HTML of each
  Turbo navigation and ~400 kB of `text/javascript` per heat map plate.
  Responses typed HTML, CSS, JavaScript, turbo-stream, image, font, audio or
  video are now left alone (`inject/hooks/content-type.js`). Unlike `dev`,
  which read only `application/json`, anything else — `text/plain`, no type —
  is still read, so JSON served under a loose type keeps working. Checked on
  an ELN entry: all its data requests are `application/json`.
- **Location tree resize** writes its width to `localStorage` once on
  mouseup, not on every mousemove of the drag.
- **Depleted-sample marker** reads `textContent`, not `innerText`, which
  forced a layout for every radio button in the sample selector.
- Not ported from `dev`: the 40-prefix cap on prefix colours (it pruned
  saved — even coloured — prefixes on load) and the ELN tab-title TreeWalker
  (the code it changed has since been rewritten).

## [17.0.0] — 2026-09-23

### Added
- **Plate QC above a run's Data Summary** (`/vaults/<v>/runs/<r>`). Per
  plate: n of positive / negative control wells, their mean ± SD, CV % of
  each, assay window AW = mean(pos)/mean(neg), S/N = |Δmean|/SD(neg), signal
  window SW = |Δmean|/(SD(pos) + SD(neg)),
  Z′ = 1 − 3·(SD(pos) + SD(neg))/|Δmean|, robust Z′ (median for mean,
  1.4826·MAD for SD) and plate drift of each control — the plate's mean vs
  the run's average plate, in %; a footer row gives the run's mean ± SD of
  each metric (not of drift, which averages to 0). Z′ and robust Z′ below
  0.5 and drift beyond ±20 % are shown in red. Every column header carries
  a tooltip with the metric's meaning and formula, every value one with the
  formula filled in with that plate's numbers. A readout picker
  (default: the heat map viewer's default readout) and **Copy** (TSV, the
  browser's decimal separator, no grouping) sit above the table.
- Why not from the Data Summary itself: CDD lists Z′ and the *negative*
  control mean per plate but no positive control mean, so the assay window
  cannot be derived from it (reported to CDD). The values come from the
  control wells instead — a new CDD endpoint for the extension:
  `GET …/runs/<r>/heat_maps` (readouts, plates) and
  `GET …/runs/<r>/heat_maps/<plate>.js?readout_definition_id=<id>` per plate
  (`td.heat-map-well.positive/.negative` + `CDD.HeatMap.wellDetails`).
  Outliers flagged in CDD (`span.flaggable.flagged`) are left out, as CDD
  does. Sample SD (n − 1); verified against CDD's own Z′ on run 2221879
  (0.720 / 0.610 / 0.695 vs CDD 0.72 / 0.61 / 0.70).
- A plate response is ~400 kB, so plates load three at a time and are cached
  per plate + readout while the panel is open.
- On by default; its own *Settings → Plate QC* card and rail item with an
  on/off chip (`cddAssayWindow`, `shared/assay-window.js`).
- The panel folds to its title line (▸ / ▾) and every run starts folded —
  whoever wants the table opens it; nothing is remembered. Folded, it
  fetches nothing — the heat maps
  are read the first time it is shown open. A run without plates or
  readouts hides the panel rather than removing it, which would have had
  the page observer rebuild it and fetch again.

## [16.0.0] — 2026-09-20

### Added
- **Batch fields can be added to registration forms that already exist.**
  *Settings → Vault → Registration* grows **Add fields to forms** above the
  Registration Forms table, for administrators. The card lists the vault's
  batch fields — tick the ones to add, in the order they should stand in the
  row, and give a Pick List its default — and then the vault's forms with what
  would happen to each. The new row goes into the form's batch table above
  the rows of File fields it ends in — forms made from the vault template
  close with *NMR · COA · MS*, *MSDS File · Vendor QC/COA*, *Documentation*,
  and the files should stay last — or at the end when it does not end in
  files. Only a closing run of file-only rows counts; a row that mixes a file
  with another field is left where it is. Three label/field pairs to a row,
  built exactly as CDD builds its own (a row is always 6 wide: *L1 F1 ×3*,
  *L1 F2 ×2* or *L1 F5*). A form that has
  some of the fields gets only the ones it lacks; a form that has them all is
  left alone, so a second run does nothing.
  The choice is remembered by name and default value text, so the next vault
  opens with the same fields ticked. A remembered field the vault does not
  have blocks the run until it is pasted on *Batch Fields* or unticked — the
  point is the same row everywhere.
- **A row that stands below the file rows is moved above them.** The first
  vaults were done with the row at the very end, under the files. A form that
  has all the fields, in rows of nothing but those fields, below its closing
  file rows, is offered as *moves them above*; the row travels as it is. A row
  that shares its place with other fields, or is followed by anything but
  files, is nobody's to move.
- **A Pick List cell with no default gets the chosen one.** Forms laid out by
  hand often show the field without a default. Where a default was chosen in
  the card and the form's own cell has none, the preview says *sets the
  default "No" on Consumed* and the cell is written as CDD writes it
  (`isLocked`, then `defaultValue`) — alone, or in the same save as a row
  added or moved. A cell that already has a default, any default, is
  somebody's decision and is left alone.
- **Forms with no layout of their own are never touched.** A registration
  form whose `components.batch` is `null` shows every batch field by itself;
  giving it a layout with one row would hide all the others. Such forms are
  listed, struck through, with that reason. So is a form whose batch section
  has no table or whose rows are not 6 wide — measured over 329 forms in 56
  vaults, none is.
- **The run is written for forms that are in use.** A JSON file of the forms
  as they were is downloaded before anything is sent. Each form is listed
  again right before its `PUT` and the run stops if it is no longer the form
  that was previewed; it is listed again right after and the run stops unless
  the server holds exactly the document that was sent (key order aside). The
  rest of the document — dead `fieldID`s, `expanded_aligned_fields`, the other
  three components — goes back as it came. The first failure stops everything,
  with the server's words.
- **Field Copy asks which fields.** *Copy N fields* on a *… Fields* settings
  page used to take every field on the page, and Paste adds everything the
  clipboard holds that the target vault lacks — so carrying three fields out
  of sixty into another vault meant deleting the other rows by hand before
  *Update*. Copy now opens a card with a checkbox per field (all ticked), a
  filter, and **All** / **None**, which act on what the filter leaves in
  view. Paste is unchanged.
- **Field settings pages say which registration forms show each field.** On
  *Molecule / Batch / Sample / Inventory Fields* every field gets a small
  **ⓘ** after its name; hovering it (or tabbing to it) opens a bubble —
  *In 3 of 11 registration forms* and the forms, one per line. The ⓘ is red
  when the field is in no registration form. A form with no layout for that
  kind counts — it shows every field — and its line says so. Read mode only;
  the ⓘ is taken out in edit mode.

### Technical notes
- New CDD endpoint, hence the major bump: `PUT
  /api/internal/v1/vaults/{id}/registration_form_definitions/{form_id}` with
  `{ form_definition: { name, components, registration_type,
  structureless_image_name, allow_new_molecules, registration_system_id } }`,
  the body `updateFormDefinition` sends in CDD's own bundle. The answer is
  not relied on.
- `registration-form-rows/row-model.js` is pure (`resolveChosen`, `planForm`,
  `buildRows`, `withRows`, `putBody`, `verifySaved`); `selection.js` keeps
  `cddRegistrationFormRowSelection` in `chrome.storage.local`.
- Learned while the feature was used across 56 vaults and 268 laid-out
  forms (2026-09-20): the server stores the `PUT` document exactly as sent, so
  the strict comparison after each save holds. A form that lacks a **required**
  batch field (or every member of an *or … is required* group) is refused
  with `422 { errors: { batch_form: ["is missing required fields: …"] } }` —
  for anyone, CDD's own editor included; the run stops there with the
  server's words. Saving a *… Fields* page makes CDD renumber
  `required_group_number` to close gaps, so required fields are compared as a
  partition, never by number. Once a form uses a Pick List value as a default,
  CDD reports that value as `deletable: false`. Details in
  `docs/cdd-integration-notes.md`.
- `field-forms/` reads the forms through `listRegistrationForms` once per
  page visit and the field ids through the field-rows bridge, which already
  carries `id`. Its ⓘ sits in the name cell, so `page-dom.js` grew
  `readModeName()` and `namesFromDom()` reads around it — otherwise Field
  Paste would stop recognising names already on the page. The bubble is one
  `position: fixed` element on `<body>`, so a scrolling table wrapper cannot
  clip it.

---
## [15.17.0] — 2026-09-20

### Changed
- **A form that cannot be copied now says why in the user's terms.** A field
  deleted from a vault leaves its cell behind on any form that showed it, and
  CDD keeps the dead `fieldID` in the form document. The form clipboards
  rightly refuse such a form — there is no name to carry — but the reason read
  *carries an id this extension cannot translate: batch.sections[0]…: id
  1000008839*, which sounds like a fault in the extension and names nothing the
  user can find. It now reads *points at a field this vault no longer has:
  "Vault of Origin" in batch. Remove that row from the form in CDD, then copy
  again.* The label is the label cell before the dead cell in its row; without
  one the message falls back to the id and path. An id under a key the model
  does not know keeps the old wording. Applies to registration forms, protocol
  forms and the protocol form **Duplicate** link.

### Technical notes
- `walk()` in both form models hands `onCell` the preceding label cell's text;
  `lostField()` and `explainProblems()` in `form-clipboard/form-model.js` hold
  the wording for `form-bar.js` and `row-actions.js`.

---
## [15.16.0] — 2026-09-17

### Added
- **Registration forms can be copied from one vault and pasted into another.**
  *Settings → Vault → Registration* grows **Copy N forms** and **Paste** above
  the Registration Forms table, for administrators. It is the protocol form
  clipboard with a registration adapter: fields travel by name under
  molecule / batch / sample / inventory, a Pick List default travels by its
  value text (and is left off, with a note, when the target list lacks it),
  and the registration system is chosen by prefix, then by what follows the
  first dash (*I25-SM* finds *AHL-SM*), then the vault's first system. The
  preview says which system each form gets.
- **Create multiple systems** beside CDD's *Create a new System*: a card with
  one prefix per line; prefixes already in the vault or listed twice are
  struck through. Each system is made through CDD's own dialog and starts
  at 1 (current value 0).

### Fixed
- **Field Copy/Paste in a vault that renamed Molecule** (e.g. *Entity*): the
  bar never appeared, because the *Add/Edit … Fields*, *Add a … field* and
  *Update … fields* texts were matched word for word. They are now matched
  by shape, and each link to its own table on the Sample/Inventory page.
- **Paste into a vault with only the built-in rows** stopped silently: edit
  mode was recognised only by an editable row. The *Add a … field* link
  counts too, and the run reports into the bar CDD repaints.
- **Copy and Paste could not be clicked in edit mode**: CDD's invisible error
  box sat over the bar. The bar now stacks above it.

### Technical notes
- `form-clipboard/form-bar.js` is the shared Copy/Paste bar, driven by an
  adapter; `form-clipboard/panel.js` is now the protocol adapter.
- Registration forms are created with
  `POST /api/internal/v1/vaults/{id}/registration_form_definitions` and
  `{ form_definition: { name, form_type, components, registration_type,
  structureless_image_name, allow_new_molecules, registration_system_id } }`,
  the body CDD's own bundle sends. Field definitions and systems come from
  the page's `RegistrationFormDefinitionsPage` react_props.

---
## [15.15.0] — 2026-09-15

### Added
- **Protocol forms can be copied from one vault and pasted into another.**
  *Settings → Vault → Protocol Forms* grows **Copy N forms** and **Paste**
  above the table, beside CDD's own *Create a new form* and therefore only
  for administrators. Copy opens a list with a checkbox per form, so one
  form can travel alone. Paste previews every copied form with a checkbox
  and an **editable name** — add, *same name here*, or *missing fields:
  Lab, SOP* — and **Create N forms** makes the checked ones.
- **Every row of the forms table gets a *Duplicate* link**: one click makes
  *X (copy)* beside the original through the same names-not-ids model and
  the same POST, and the page reloads. Two forms sharing a name cannot be
  told apart by the row, so their links are disabled with a tooltip.
- **A form can also be duplicated through the clipboard**: Copy, Paste on
  the same page, and the clash gets a free name proposed — *X (copy)*,
  *X (copy 2)* — which can be changed before pressing Create. A name still taken, on
  the page or by another checked row, keeps its row unticked; the count on
  the button is always the number of forms that will appear.
- **Nothing that identifies the source vault is ever sent to the target.**
  A form's cells refer to protocol and run field definitions by id, and an
  id means nothing — or something else — in another vault. So the clipboard
  holds **names**: at copy time every numeric `fieldID` becomes
  `{ $field: "Lab", $component: "run" }` and the form's own `id`,
  `data_set_id` and timestamps are dropped; at paste time the names are
  looked up in the target vault's own definitions, exact match. A form that
  names a field the target lacks is skipped and the preview says which —
  copy the fields first, then the forms. A form carrying a numeric value
  under any key this extension does not know how to translate is left out
  of the copy and named, rather than shipped half-translated; and the run
  refuses to send a document in which a placeholder survived.
- Creation goes through the internal API the page itself uses — one `POST`
  per form, the same headers and `{ form_definition: … }` wrapper as the
  page's Save — because the builder is a drag-and-drop canvas that could
  not be driven honestly through the DOM. This is the extension's first
  write through an internal CDD endpoint rather than a CDD button. It is
  undocumented; every answer is checked and a failure stops the run with
  the status and the server's words. After a successful run the page
  reloads so the table shows the new forms.

### Technical notes
- New `src/content/features/ui-fixes/form-clipboard/`: `form-model.js`
  (`neutralize`, `resolve`, `planForms` — DOM-free), `api.js`
  (`listForms`, `createForm`, CSRF from the page's meta tag),
  `clipboard.js` (`chrome.storage.local` key `cddFormClipboard`),
  `panel.js`, `init.js`; the field clipboard's stylesheet is shared.
- New `inject/hooks/form-store-bridge.js` (`FORM_FIELD_MAP_REQUEST` →
  `FORM_FIELD_MAP`): no internal endpoint serves the protocol and run field
  definitions (`404`), but the page keeps `store.fieldDefinitionsMap` in
  React props a few levels above the forms table, dialog closed or not.
- Measured: `GET /api/internal/v1/vaults/<id>/protocol_form_definitions`
  lists the forms; `POST` with `{ form_definition: { name, form_type,
  components } }` answers `200` and the form, without the wrapper `400`;
  `DELETE …/<id>` answers `204`. A document is `components.{protocol,run,
  readout}.sections[].contents[].contents[].contents[]` of cells with
  `label` or `fieldID`, where `fieldID` is a built-in string
  (`protocol_name`, `run_date`) or a numeric definition id. A copy → names
  → ids → `POST` round trip in the sandbox produced a form whose cells
  matched the source exactly; it was then deleted.
- Ontology template references are not translated: a form with one is
  reported as carrying an unknown id and left out of the copy.

---
## [15.14.0] — 2026-09-15

### Added
- **Field definitions can be copied from one vault and pasted into
  another.** Every *… Fields* settings page — Molecule, Batch, Sample,
  Inventory, Protocol, Run, ELN — grows **Copy N fields** and **Paste**
  above its table, beside CDD's own *Add/Edit* link and therefore only for
  administrators. Copy reads the page's definitions and keeps them in the
  extension's storage under that page's kind, one clipboard per kind, so a
  whole vault can be copied page by page and pasted page by page.
- **Paste shows its plan before it touches anything**: one line per copied
  field with the type and either the size of its pick list or the reason it
  will be skipped. A field whose exact name — case-sensitive, trimmed at
  the ends — is already on the page is skipped. A type the target page does
  not offer is skipped. A field that was *or X is required* is added as
  *is optional* and says so; the group is rebuilt by hand. *Add N fields*
  counts only what will appear.
- **The run drives CDD's own edit mode**: *Add a … field*, name, type,
  *Must be Unique*, *Overwritable*, *Single Use*, *Dropdown Display*,
  *is required* / *is optional*, and for a pick list the pencil, the dialog
  and *Update Pick List*. **The extension never presses *Update … fields***;
  the status line says to, or to cancel. On a failure the run stops, keeps
  the rows it made, and says how far it got.
- Never copied: built-in rows (CDD marks them `disabled`), hidden pick-list
  values, and the *Sample Identifier* flag — one field per vault, and the
  target may already have one.

### Technical notes
- New `src/content/features/ui-fixes/field-clipboard/`: `field-model.js`
  (kinds, `normalizeRows`, `planPaste` — DOM-free), `clipboard.js`
  (`chrome.storage.local`, key `cddFieldClipboard`), `page-dom.js` (the only
  file with these pages' selectors), `panel.js`, `styles.js`, `init.js`.
- New `inject/hooks/field-rows-bridge.js` (`FIELD_ROWS_REQUEST { tableIndex }`
  → `FIELD_ROWS`). Most of these pages have no JSON endpoint (`406`), and
  the read-mode table shows neither pick-list values nor which rows are
  built in; the rows in React state above each table do. Measured:
  `memoizedState.rows` on the `vault_*` pages, `memoizedProps.rows` on the
  Sample/Inventory page, which draws two tables.
- `required_group_number` is a group id: `null` is optional, a group of one
  is *is required*, a group of several is *or X is required*. Type option
  VALUES are `Text`, `Number`, `Date`, `PickList`, `File`, plus `LongText`
  and `BatchLink` where offered — read live from the select at run time.
- The pick-list dialog takes values only through a keystroke or a paste —
  its placeholder says so — so the run dispatches one `paste` event with all
  values joined by newlines, waits until every value is in an input, and
  presses *Update Pick List*. Measured on an unsaved row: the pencil exists
  as soon as the type is *Pick List*, and the values stay on the row after
  the dialog closes.
- *Must be Unique* is disabled by CDD on anything but a Text field; the run
  leaves disabled checkboxes alone rather than fail on them.

---
## [15.13.0] — 2026-09-15

### Added
- **A *Location* entry in Explore Data's *Create a new…* menu**, after
  Protocol, Molecule, Project and ELN Entry. It lands on the vault's
  inventory-field settings with *Edit Locations* already open — the same
  dialog, with Scan racks, the filter and the orange names — instead of
  four clicks through Settings. Opens in a new tab, so the search being
  built stays where it is.
- **Shown only to people who may edit locations.** Two gates, the cheap one
  first: the header's user dropdown names the user's role as a link to the
  help topic `user_roles`, and *Vault Administrator* is enough with no
  request. Anyone else is judged by the door itself — one `GET` of the
  settings page, allowed when it answers `200` at the path asked for (a
  redirect to the vault home also ends in 200, so the path is checked),
  remembered per vault for the session. That is how inventory
  administrators get in: the help page lists roles from Read Only to Vault
  Admin and no inventory role, because it is a grant on top of a role and
  the header does not show it.
- The negative case — a plain member sees nothing, an inventory
  administrator sees the entry — was not verifiable with the one admin
  account at hand and is the reload test. If CDD answered an unauthorised
  `GET` with 200 on the same path, the entry would show and the click
  would land on CDD's own refusal; nothing worse.

### Technical notes
- New `src/content/features/ui-fixes/create-location-link/`:
  `permission.js` (`vaultIdFromPath`, `headerSaysAdmin`,
  `canEditLocations` with a session cache and one in-flight probe),
  `menu-item.js` (a plain `<li><a>` appended to `#dataSources-createNew
  ul`, so CDD's styling and Turbo's link handling apply), `auto-open.js`,
  `init.js`.
- The link carries `#edit-locations`. On the settings page the hash is
  dropped with `replaceState` first — a reload must not reopen the dialog —
  then CDD's own two links are waited for and clicked: *Add/Edit Inventory
  Fields*, then *Edit Locations*, which exists only once the table is in
  edit mode. Measured: Turbo keeps the hash across the visit, both links are
  `<a>`, and the dialog is up about two seconds after the click.

---
## [15.12.0] — 2026-09-15

### Added
- **A scanned or pasted line may carry a path, and the shelf is made on the
  way.** `Shelf A > Bay 2 > R-1` in the Scan racks box creates *Shelf A* and
  *Bay 2* under the target location if they are not there, then the box.
  Existing segments are reused, case-insensitively. A line ending in `>`
  creates locations only. A first segment naming the root (*Locations*)
  makes the path absolute, so a whole vault can be pasted from one Excel
  column. The button says what it will do: *Create 3 boxes, 2 locations*,
  the shelf counted once however many racks go on it.
- **A row that cannot be built is refused as it is typed**, struck out with
  the reason, and left out of the count — like a duplicate. Three reasons:
  `"Racks" already holds boxes` (CDD allows no sub-location under a location
  that holds a box — measured: such a row shows only the add-box button,
  while a location with locations, or nothing, shows both), `"AAA" is a
  box, not a location`, and `"Locations" cannot hold a box`. The verdict is
  judged again whenever *Into* moves or the tree is clicked, so pointing the
  panel at an empty shelf un-refuses the rows. A folded location has not
  shown its buttons and is not judged; the run says if it must.
- The practical consequence for a vault whose every location already holds
  racks: a new shelf goes in from the top, `Locations > Cold room > R-9`,
  or under a location that holds only locations. Under *Racks* it cannot.
- **A filter box above the location tree.** Type part of a name; rows that
  match stay, with the path above them, and everything else is hidden.
  Branches that hold a match unfold. Clearing the box, or Escape, puts the
  tree back the way it was. Enter in it does nothing — it would have been
  *Save*. Always on.
- **An unorganized box gets its capacity from the panel.** With *Organized*
  off, the grid fields give way to one *Capacity* field, starting at CDD's
  own 100, and every row carries its own — the same "untouched rows follow"
  rule as the grid. A pasted line with one number after the name sets the
  capacity; two numbers stay columns and rows. Measured: unticking
  *Organized* in CDD swaps the two grid inputs for one Capacity input, and
  the native setter reaches it.
- **An ⓘ beside the Scan racks title opens the manual inside the panel** —
  eight lines, one per thing the panel does, and a link to the full guide.
  The same eight lines sit under **How it works** on the Scan racks card in
  Settings, rendered from one shared list (`shared/location-tree-guide.js`)
  so the two cannot drift. The full guide is a new *Location tree (Edit
  Locations)* section in `README.md`, the first user-facing description of
  the scan panel, the filter and the orange names.
- **Size presets in Scan racks.** *SBS 96 · 12 × 8*, *SBS 384 · 24 × 16*,
  *Cryobox 9 × 9*, *Cryobox 10 × 10* in a dropdown before the two number
  fields. A preset fills the fields and follows the same rule as typing into
  them: rows nobody sized by hand take the new size. Typing a size the
  presets do not know reads *Custom*. Settings keep their numeric defaults.

### Technical notes
- `tree-model.js` grows `parsePath`, `resolvePath`, `childNamed`, `rootOf`,
  `locationsToCreate` and `findPreset`, all DOM-free. `classifyScan` takes a
  fourth argument `{ targetId }` and returns the parsed path with the row.
- `dialog-dom.js`: `createBoxUnder` and the new `createLocationUnder` share
  `createNamedNode` — press the row's button, wait for the node, check it is
  the selected one, name it, read the label back. The Name field has the
  same id for both kinds, which is why the selection check is the guard.
- The run re-reads the tree through the bridge after every node it makes:
  the next step needs the id CDD just handed out.
- The bridge's `LOCATION_TREE` answer carries `expanded` (the tree's
  `expandedItems`, string ids) and a new `LOCATION_TREE_EXPAND { ids }`
  calls the tree's own `onExpandedItemsChange`. Measured: a number where a
  string id is expected expands nothing.
- `tree-filter.js` hides rows with `data-cdd-filtered`, an attribute React
  does not manage, and the discovery pass re-applies it after the duplicate
  marks so a repainted row stays hidden.

---
## [15.11.0] — 2026-09-15

### Added
- **A box whose name another box already carries is orange in the *Edit
  Locations* tree.** Hovering it names the twins by path — *Same name:
  Locations > Racks > AAA*. Box against box only, anywhere in the vault,
  case-insensitively; a location sharing a box's name is not a clash, and
  neither are two locations. Always on. CDD itself accepts the duplicate
  without a word — measured: a second `AAA` under a different location, Save
  enabled.
- The rename repaints the row while it is being typed, and *Cancel* clears
  everything with the dialog.

### Fixed
- **The Scan racks duplicate check now sees collapsed branches.** MUI does not
  render a collapsed node's children at all, so the 15.9.0 check — read from
  the DOM — missed every rack in a folded location, contrary to what its
  notes claimed. Both the check and the new colour read the whole tree from
  React props through a page-world bridge, pending nodes included; if the
  bridge cannot answer, the DOM read stands in and behaves as before.

### Technical notes
- New `src/inject/hooks/location-tree-bridge.js` (`LOCATION_TREE_REQUEST` →
  `LOCATION_TREE`), the SelectBox bridge's pattern. The content side is
  `inventory-location-scan/tree-source.js` (merges `canTakeBox` from the DOM,
  500 ms timeout, DOM fallback), `tree-model.js` (`isBoxNode`,
  `duplicateBoxNames`) and `name-marks.js`.
- Box versus location is not typed in CDD's props. The rule that held for all
  nine measured node shapes: `organized === false || num_columns > 0`.
- The marks are `data-cdd-dup` on the `li` and `title` on the label —
  attributes React does not manage, so its re-renders leave them alone. The
  box icon sits inside the label and inherits the colour, which reads well.
- A rename repaints the tree label as a **characterData** mutation — React
  rewrites the text node in place. The discovery observer therefore watches
  `characterData` as well as `childList`; with children alone the pass ran
  only when something else on the page changed shape, and the colour
  arrived seconds late.
- Measured on the way: the Name field carries the id `location-box-node-name`
  for a LOCATION too, not only for a box. `createBoxUnder` is unaffected — it
  checks that the node it just made is the selected one before writing.

---
## [15.10.0] — 2026-09-09

### Added
- **Column copy now covers the Inventory search results.** Ctrl+click (Cmd on a
  Mac) a column header on *Inventory → search* copies the whole column, one
  value per line; Ctrl+click a single cell copies just that value. Same gesture,
  same green flash and toast as Explore's search results.
- The inventory grid is a different table — MUI's `NestedExpandableDataTable`
  rather than the Rails `search_results_table` — so the module now matches
  a list of tables. The injected CSS is composed per selector: pasting a comma
  list in front of a descendant combinator (`"a, b thead th"`) would have
  scoped the second half only.
- Every sample hangs an event row underneath it that stays in the DOM while it
  is collapsed, with every cell empty. Those are left out of the copy: taken as
  they stand they would drop a blank line between two samples and pull every
  value below them out of step with the other columns. An expanded event row is
  copied, so its Debit/Credit amount lands under its own sample.
- The expand and gear columns are untouched. Both carry controls, so the existing
  "a column whose body is controls is not a column of values" check lets those
  clicks through to CDD.

---
## [15.9.0] — 2026-09-07

### Added
- **A barcode scanner can now fill a whole shelf of racks into the location
  tree in one pass.** *Settings → Sample/Inventory Fields → Add/Edit Inventory
  Fields → Edit Locations* grows a **Scan racks** button next to *Print
  Labels*. It opens a panel with one scan box: every code becomes a row in a
  list, and one button turns the list into boxes under a chosen location.
  On after installing; Settings → **Scan racks** switches it off.
- Three problems made adding a rack by hand cost a round trip through three
  screens, and the panel answers all three. A handheld scanner ends every
  barcode with a carriage return, and Enter in that dialog is *Save*, so the
  dialog closed after every single rack. The new box arrives pre-named `Box N`
  with the text selected — which is exactly why the scan lands in it, and
  exactly why the Enter that follows is fatal. And it arrives 9 × 9, while an
  SBS rack is 12 × 8, so both number fields needed correcting every time.
- **The grid belongs to the row, not to the batch.** A shelf is not all one
  size. Every scanned row starts at the settings default and carries its own
  columns and rows, editable in place. The pair at the top of the panel is
  what the NEXT scan starts from, and changing it rewrites only the rows
  nobody has touched — otherwise "they are all 10 × 10 actually" would mean
  editing a hundred rows by hand.
- **A list can be pasted instead of scanned.** One rack per line. A line may
  carry two more TAB-separated numbers, which become that rack's columns and
  rows, so a mixed-size shelf comes straight out of Excel in one paste. Only
  TAB is a separator — splitting on commas too would quietly cut a rack whose
  code contains one. A single pasted code with no tabs and no newlines is
  left alone, because that is someone pasting one barcode.
- **The target location can be clicked in the tree**, not only chosen from
  the dropdown — the tree is already sitting on the left of that dialog.
  Clicking a BOX picks the location holding it, which is the only reading
  that is ever useful since a box cannot hold a box, and the targeted row
  is outlined so the click has an answer. A click that merely unfolds a
  branch selects nothing and leaves the target alone; falling back to the
  first location there would move the shelf out from under the user
  without a word. The tree is re-read on every such click, so a location
  added with CDD's own + button while the panel is open is both offered
  and checked against.
- **Duplicates are refused against the whole tree**, not just the target
  location, and case-insensitively. A rack barcode belongs to one rack; the
  same code twice means a double scan or a rack already shelved somewhere
  else. The refused row stays visible, says which it is, and is left out of
  the count — the number in the button is always the number of boxes that will
  appear.

### Changed
- **The product suffix now defaults to letters after a dash** — `MDX-113`,
  `MDX-113-B`, `MDX-113-C`. It was a bare letter, `MDX-113B`, which reads as
  part of the compound number rather than as a mark on it.
- **Only the default moved.** `cddElnTableSuffixStyle` is written to storage
  solely when someone picks a style (`options.js:752` — a `change` handler on
  the radios, nothing writes it on load), so an absent key is the honest
  signal for "never chose". The new default therefore reaches exactly the
  people who never chose, and anyone who did — *Letters* included — keeps
  what they picked. No stored preference is overwritten, the same rule the
  HPLC comfort band followed in 14.12.0.
- An ID already written into a record is never rewritten. Only the next one
  minted follows the new default, so an entry whose first product was
  registered before the upgrade can end up beside a differently-marked
  sibling; pick *Letters* in Settings → **Product suffix** to keep the old
  shape.

### Fixed
- **The settings page fills the window instead of scrolling as one long
  document.** The masthead and the notice stay put; the rail and the pane
  each scroll on their own. The rail was `position: sticky`, which only
  helps while the BODY scrolls — so it slid away the moment a card was
  taller than the window, which is most of them.
- The card lists that capped themselves at 560px no longer do inside that
  shell: the pane supplies the height, and the cap was putting a scrollbar
  inside a scrollbar.
- Guarded on both axes (`min-width: 641px and min-height: 560px`) — below
  640px the rail is a strip above the pane and wants a normal page scroll,
  and a short window is better off scrolling than squeezed into panes a few
  lines tall. The block sits LAST in `options.css` on purpose: a media query
  carries no extra specificity, so placed earlier every one of these rules
  would have lost to the base `.rail` / `.panes` / `.card__body--scroll`.
- **The *Not a CDD product* notice runs the full width of the page.** It was
  capped at `82ch` against a 1180px layout, which read as a narrow column
  pinned to the left; the extra width also buys back two lines of height.

- The panel sits at `z-index: 1200`. At 5 it covered CDD's inputs but not
  its LABELS: MUI floats those at `position: absolute; z-index: 1000`, and
  `.MuiDialogContent-root` is `z-index: auto` so it opens no stacking
  context to contain them — the panel and the labels competed directly, and
  the header read "Scan racksName" with *# columns* and *# rows* printed
  through it. The dialog root is `z-index: 1300` and IS a stacking context,
  so nothing here escapes the dialog.
- Discovery debounces on the same timer-raced frame the create run uses.
  A bare `requestAnimationFrame` is paused in a hidden tab, which left the
  footer empty until the tab was looked at — measured, not guessed.

### Technical notes
- New feature at `src/content/features/ui-fixes/inventory-location-scan/`:
  `tree-model.js` (DOM-free — breadcrumbs, eligibility, the duplicate rule),
  `dialog-dom.js` (the only file holding CDD's selectors), `scan-panel.js`,
  `styles.js`, `init.js`. Settings in `src/shared/inventory-scan.js`.
- **The extension never presses Save.** The run creates pending nodes through
  CDD's own controls and steps aside; committing them stays a conscious click,
  as with every other write this extension makes. If a step fails the run
  stops, keeps what it made, and reports how far it got — discarding those is
  what CDD's own *Cancel* is for.
- Enter is claimed on `window` in the **capture** phase while the panel is
  open, so it runs before anything CDD could have registered on `document` or
  below, in either phase. In the scan box it commits a row; anywhere else in
  the dialog it returns focus to the scan box.
- Three DOM facts were measured rather than assumed, and the code depends on
  each. Every tree row carries all four action buttons and CDD hides the ones
  that do not apply with `display: none` — so "can this node take a box?" is a
  style question, and it is also how the root `Locations` is excluded, since
  CDD allows no box directly under it. The add-box button creates an organized
  9 × 9 box **outright** and selects it; the two large cards are the location
  editor, not a type chooser in the way. Selection is `.Mui-selected` on the
  row's content div — `aria-selected` is not set at all.
- Node ids are not a persistence marker: pending nodes are negative, but so is
  the root, and the root's id changed between two mounts of the same dialog.
  The root is the node whose `data-parentid` is the string `"undefined"`.
- `requestAnimationFrame` does not fire while the tab is hidden, and a run
  started in a background tab stopped dead after the first box. The internal
  wait races the animation frame against a timer.
- Measured in the sandbox vault: three boxes created, named as scanned and
  12 × 8, in 758 ms — roughly 25 s for a hundred racks, with the list showing
  progress row by row. CDD itself rejects a duplicate name with *"Name is
  already taken"*; the run's own check that the tree row reads the name it
  asked for catches that too.

---
## [15.8.0] — 2026-09-06

### Added
- **The inventory location field is a collapsed tree instead of a flat list.**
  CDD offers all 425 locations as one list of full breadcrumbs, so every row
  repeats `PharmTheon > MedChem Lab > 01-12: Fume Hoods > 01` and the segment
  that identifies the location sits at the far right of a line otherwise
  identical to its neighbours. The field now opens on the five roots and
  unfolds one level at a time. A node that is both a branch and a choice of its
  own — `PharmTheon` is an option AND the parent of 306 others — can be either
  expanded or picked. Collapsed branches carry the count below them. Arrow keys
  walk the tree (→ unfolds, ← folds or steps to the parent, Enter picks);
  typing switches the panel to flat search results with the match highlighted,
  leaf first and path beneath.
- **A search row at the top of the picker.** It mirrors the field CDD already
  renders, because it cannot be an input of its own: MUI closes the whole popup
  the moment focus leaves its own field. CDD's field holds the focus and
  therefore every keystroke, so typing works with no click; the row shows what
  is being typed, and a clear button empties it.

### Changed
- `RELEASES.md` entries are now held to a much shorter form — an opening
  sentence and two or three bullets. `CLAUDE.md` previously allowed roughly
  120 words per feature.

### Technical notes
- New feature at `src/content/features/ui-fixes/inventory-location-tree/`,
  split into a pure tree model, styles, the view, and discovery, following the
  shape of `box-selection`. Always on, like the other `ui-fixes`.
- **The extension never writes the location.** Picking a leaf clicks the
  original `<li>` CDD rendered and lets CDD's own React set the visible text
  and `plate[inventory_location_id]`; the source `<ul>` is therefore only
  visually hidden, never removed or `display:none`d. Verified live against a
  real plate — the hidden input took the id CDD assigned.
- Discovery anchors on `.locationPickerFormField` and falls back to a shape
  test (most options are breadcrumbs), so a portalled popup is caught too.
- Two guards, because this UI lives inside CDD's React tree: a redraw is
  skipped when the option set is unchanged, and a redraw budget stands the
  feature down — restoring CDD's own list — rather than ever locking the tab.

---

## [15.7.0] — 2026-08-28

### Fixed
- **Two products of one reaction no longer register under the same Internal
  ID.** The suffix counted stoichiometry tables, so both product rows of a
  single table were handed the same mark — the exact collision the mark exists
  to prevent. It now counts the entry's PRODUCTS, in the order the entry shows
  them: reaction 1's products, then reaction 2's. Every product row counts,
  registered or not, so an ordinal minted today is the one minted tomorrow.

  For the ordinary entry — one product per reaction — nothing changes:
  `MDX-113`, `MDX-113B`, `MDX-113C` as before.

### Changed
- **Only product rows are filled.** A Register link on a reagent row used to be
  stamped with its table's mark; it now writes nothing. A starting material is
  not a product of the entry, and its invented ID collided with a real one. The
  panel button has always been products-only, so the two routes now agree.
- The role of a row is read from the entry payload the panel is built from
  (`isProduct`, `reactionIndex`, `rowNumber`), never guessed from the markup:
  ordinary product rows carry no autotest id of their own. The clicked row is
  matched to its sample by the number the table prints, the identity
  `name-watch.js` already uses. Until that payload arrives, nothing is stamped
  — an empty field beats a wrong ID on a registration.
- `tableSuffix()` became `productMark(ordinal, style, markFirst)` and
  `productSuffix({ tableIndex })` became `productSuffix({ productIndex })`;
  `composeBatchElnId()`'s third argument is the product ordinal. Two new pure
  helpers, `productOrdinalOf()` and `findRowSample()`, hold the counting and
  the row identity. Both storage keys keep their names, so no setting is lost.
- Parallel ("bulk") products are untouched — `-1A`, `-1B`, `-2A` — and are not
  counted in the ordinary sequence: a seven-pair block cannot push the entry's
  other product to `H`.

---
## [15.6.0] — 2026-08-27

### Added
- **Small letters as a product suffix.** *Product suffix* gains two styles
  beside the three from 15.5.0:

  | style | 2nd table | 3rd table |
  | --- | --- | --- |
  | Small letters | `MDX-113b` | `MDX-113c` |
  | Small letters after a dash | `MDX-113-b` | `MDX-113-c` |

  `cddElnTableSuffixStyle` therefore reads `"letter"` | `"lower-letter"` |
  `"dash-letter"` | `"dash-lower-letter"` | `"number"`, and with the
  independent *Mark the first table too* switch there are ten combinations —
  `MDX-113a` and `MDX-113-a` join the marked first table. Defaults are
  untouched: capital letters, first table bare.

  `tableSuffix()` stopped branching per style. The four letter styles differ
  in two independent ways — dash or no dash, capital or small — so both are now
  read off the style name, and an unrecognised style still falls back to the
  original bare capital. Nothing else moved: both stamping routes and both
  `storage.onChanged` listeners already went through `productSuffix()`.

  Parallel ("bulk") pairs are deliberately exempt. `parallelSuffix()` keeps
  upper-casing the pair letter, because that letter is CDD's own and is printed
  beside the row — `MDX-113-1A` has to keep matching what is on screen.

---
## [15.5.0] — 2026-08-27

### Added
- **The mark that says which stoichiometry table a product came from is now
  configurable** — Settings → *Product suffix*, in the registration card. Three
  styles for the second and third table:

  | style | 2nd table | 3rd table |
  | --- | --- | --- |
  | Letters (the original) | `MDX-113B` | `MDX-113C` |
  | Letters after a dash | `MDX-113-B` | `MDX-113-C` |
  | Numbers | `MDX-113-2` | `MDX-113-3` |

  Plus a separate switch, **Mark the first table too**, which turns the bare
  `MDX-113` of a first (or only) reaction into `MDX-113A`, `MDX-113-A` or
  `MDX-113-1`. It is deliberately independent of the style: whether an entry
  with one reaction should carry a mark at all is a different question from
  which alphabet the others are in, and it applies to the original letters as
  much as to the new styles.

  Six combinations, and the defaults — letters, first table bare — are what this
  plugin has always written. Nothing changes until something is switched.

  Both routes that stamp the ID take it from the same place: the **Register**
  link in a stoichiometry row and the panel button that writes onto a batch
  registered earlier. Two new storage keys, `cddElnTableSuffixStyle` and
  `cddElnTableSuffixFirst`, read through `getElnIdCarrySettings()` and watched
  by both `storage.onChanged` listeners, so flipping a radio takes effect on an
  ELN entry already open.

  Parallel ("bulk") reactions are untouched in every combination: their
  `-1A` / `-1B` carries the pair letter CDD itself prints beside the row, and
  the ID has to keep matching what is on screen.

  Internally `tableSuffix(index, style, markFirst)` holds all of it, with the
  letters coming from a `columnName(n)` helper — so `A` for the first table and
  `AA` for the 27th fall out of one rule rather than two. `composeBatchElnId()`
  takes the pair as a `{ style, markFirst }` object rather than growing a sixth
  positional parameter.

---
## [15.4.3] — 2026-08-25

Hotfix, plus phrase bodies became editable and a disclaimer the project should
have carried from the start.

### Added
- **A saved phrase's wording can be edited in Settings.** `✎` on a phrase row
  opens its body; *Save* / *Cancel* close it.

  The body is edited **as it looks**, in a `contenteditable`, not as raw text.
  A phrase saved out of an ELN entry can carry links to CDD records, bold, or a
  table, and typing around them has to leave them intact — a `<textarea>` could
  not do that without throwing the markup away. There is deliberately no
  formatting toolbar: this is for fixing wording, not authoring.

  Both bodies are rewritten together on save. The edited HTML goes through the
  existing `sanitizePhraseHtml()`, and `text` is recomputed from the result by
  a new `phraseTextFromHtml()` in `shared/phrases.js` — blocks on their own
  lines, table cells tab-separated, list items bulleted, the same rules the
  capture side reads off a selection. The clipboard carries both flavours, so
  bodies that disagreed would paste differently into the ELN than into Excel.

  Unlike everything else on the page there is a Save button, because a mangled
  paste into a phrase carrying entity links has no undo. While an editor is
  open the list does not redraw: copying a phrase in the ELN panel writes to
  this same storage, and the redraw would otherwise replace the editor
  mid-sentence. Held changes are painted the moment editing ends.

- **The settings page and the What's new site say plainly that this is not a
  CDD product**, and ask that any problem be checked with the extension
  disabled before it reaches CDD support. The bug below is the argument for
  it — a fault that looks entirely like a CDD defect, right down to CDD's own
  error box and a 422 from their server.

### Removed
- **Stoichiometry table copy is disabled** — `initStoichTableCopy()` is
  commented out in `src/content/main.js`. Selecting table text by dragging,
  `Ctrl`/`Cmd`+click to copy a field and `Ctrl+C` for a grid are gone for now.
  The module is untouched apart from one change below and a single line
  restores it.

### Fixed
- **Entity links written into an entry no longer vanish when the
  stoichiometry table is edited.** Insert a link with `@`, then change a value
  in the table **in the same page session**, and the link — along with
  anything else typed since the page loaded — was gone. Reload between the two
  steps and it survived, which is why this read as intermittent for so long.

  The faulty module is
  **`src/content/features/ui-fixes/stoich-table-copy.js`**, established by
  bisecting 25 feature inits with a page-side kill list: with only this module
  running the fault reproduces, with only `stoich-amount-editing.js` running it
  does not, and with the extension off it never happens. **Which part of it is
  at fault is still open** — `suppressDraggables()` was the first suspect and
  replacing it with a cancelled `dragstart` did not fix it, and the
  `user-select: text` rule was ruled out separately. So the module is disabled
  rather than patched.

  The failure chain, measured — worth recording because every visible symptom
  is the *end* of it and points away from the cause:
  - a Slate transform throws `undefined is not iterable` inside
    `Object.withoutNormalizing`, with no extension frames on the stack
  - CDD's error boundary paints *"The last action caused an error"*
  - CDD reports it with `PUT /eln/entries/<id>` carrying
    `{"errored": true}` and a stale `lock_version`, which the server rejects
    with **422 `["Invalid entry version"]`** — the only thing in the console,
    and a red herring
  - the editor is recovered from an earlier document and the next autosave
    writes it back, re-sending the entry body **byte-identical** to a previous
    version

  Ruled out along the way: the server (saves carrying the link were accepted
  and echoed back with it), `inject/hooks/fetch-hook.js` (entry saves go over
  XHR, so it was never on that path), `print-buttons.js`, the *Mentioned in
  text* panel source, Grammarly, and DOM deletion — `removeChild` never fires,
  the node is dropped from Slate's model.

  Full notes and the reproduction: [`docs/BACKLOG.md`](./docs/BACKLOG.md).

### Changed
- `stoich-table-copy.js` no longer rewrites the `draggable` attribute on nodes
  Slate owns; the drag is cancelled at the `dragstart` event instead. This did
  not fix the bug above, but writing attributes into someone else's editor is
  wrong on its own and the module should not come back carrying it.

---
## [15.4.2] — 2026-08-24

### Changed
- **Row name from synonym now defaults to *Suggest in the Name editor*.** The
  feature shipped off, so the synonyms only ever appeared for someone who went
  looking for the setting. A fresh install now lists them under CDD's own Name
  box; writing a name without being asked (`auto`) is still a separate choice,
  as is `#autoFillEnabled`.
  - The default lives in one exported constant, `ROW_NAME_DEFAULT` in
    `shared/row-name-flag.js`. There was no second copy to keep in step: the
    options page and the content script both go through `getFillRowNameMode()`,
    and `options.html` ticks no radio of its own.
  - `normalizeMode()` gained an explicit `stored === false` → `off` arm. The key
    predates the modes and used to hold a boolean; with the fallback flipped to
    `suggest`, a stored `false` would otherwise have switched the feature *on*
    for exactly the people who had unticked the old checkbox.
  - `let cached` still starts at `off` — that is not the default but the answer
    the sync readers give before storage has been read, and guessing `suggest`
    there would fire a molecule-page request per page load for a user who chose
    off. `initFillRowName()` ends with `notify()`, which starts the real work.

### Fixed
- **The results toolbar and the select column are no longer offered as
  columns.** Two halves of the same defect, both on `search_results_table`:
  - The hover hint did not share the click's predicate. `findColumnSpan()`
    already refused the toolbar row ("N Selected: Launch Visualization · …",
    one `th` with `colSpan` 21 over 21 columns), so Ctrl+click there was
    correctly let through to CDD — but the `mouseover` handler set
    `title="Ctrl+click to copy this column"` on it anyway, advertising a copy
    that never happened. The hint now asks `findColumnSpan()` too, and caches
    a refusal on the cell (`data-cdd-no-column-hint`) so a mouse crossing the
    toolbar is not re-measured on every event.
  - CDD's row selector is not a checkbox. It is `td.selector` holding
    `<span class="toggleSwitch"><a href="#">` — no form control at all, so
    `isCopyableCell()` read it as data: Ctrl+click swallowed the link and
    copied an empty string instead of ticking the row, and the *all · none*
    header copied a column of blanks. The control test is now
    `CONTROL_SELECTOR` (`button, input, select, textarea, .toggleSwitch`) plus
    `td.selector`, shared by the header and the cell paths.
  - `findColumnSpan()` also checks the first body row of the resolved span:
    a column whose body holds only controls is not a column of values.
    `rowSpan` merging means one body row covers every column, so this costs a
    one-row grid, not a walk of the table.
- **The plate location bubble is no longer painted over by the copy hint.**
  Hovering a plate name in the search results shows the plate's Inventory
  Location in our own bubble (`plate-location-tooltip.js`); a second later the
  native `title` that `search-column-copy.js` sets for discoverability —
  "Ctrl+click to copy this value" — drew straight over it. The hint now skips
  any cell holding a `.plate_name a[href*="/plates/"]`, the same anchor the
  bubble answers to, so the two features no longer own the same hover. The
  selector is exported from the tooltip rather than copied a third time.
  Ctrl+click still copies that cell, and the header's column hint is untouched.

---
## [15.4.1] — 2026-08-24

### Fixed
- **The setup guide opens itself once, not on every ⚙ click.** The panel's ⚙
  set a one-shot `cddSetupWizardRequested` flag on every click, and the
  settings page read that flag *ahead of* `cddSetupWizardSeenV1` — so opening
  the settings from the panel brought the whole nine-step tour back every
  time. The ⚙ now only asks the background to open the options page (title
  **Settings**); a newcomer still lands on the guide, because the seen flag is
  not set yet, and everyone else lands on the settings with the guide behind
  the masthead's **Setup guide** button.
- `cddSetupWizardRequested` and its two helpers (`requestSetupWizard`,
  `takeSetupWizardRequest`) are gone from `shared/setup-wizard-flag.js`: one
  flag, one reader. The guide's own wording no longer promises that the ⚙
  reopens it.

---
## [15.4.0] — 2026-08-23

### Added
- **Ctrl+click a search-results cell copies that one value.** The column copy
  already lived on the header (`search-column-copy.js`); the same gesture on a
  body cell now puts just that cell on the clipboard — an IP address, a batch
  name, an id — instead of having to select the text by hand. The cell flashes
  and a toast shows what was taken (truncated at 60 characters).
  - The value is read with the same `readCellText()` the column copy uses, so a
    cell copies as exactly the line the column copy would have produced for
    that row — including the Molecule cell, where the single `/molecules/` link
    wins over the structure image and the project chips.
  - Inside these tables the modifier means **copy**, links included: Ctrl+click
    on a molecule id no longer opens it in a new tab. The click is swallowed in
    the capture phase (`preventDefault` + `stopImmediatePropagation`) exactly as
    the header copy is, now through a shared `swallow()`.
  - Cells carrying a real control — the select column's checkbox — are left
    alone and keep their own click, mirroring the `findColumnSpan()` rule that
    keeps the thead toolbar row out of the column copy.
  - Alt+Ctrl+click is now ignored by both halves of the feature, so the
    combination stays free for the browser.
  - Hovering a body cell sets `title="Ctrl+click to copy this value"`, next to
    the header's existing hint, and never overwrites a title CDD set itself.

---
## [15.3.0] — 2026-08-23

### Added
- **Setup guide.** A nine-step tour on the settings page — what the
  extension does, where each thing shows up in CDD, and the switches worth
  deciding up front (vault identifier format and the Internal ID field, what
  the panel shows, table filling, the two entry-ID writers, HPLC, the
  registration form, and a list of the always-on page fixes). It opens by
  itself the first time the settings page is ever shown
  (`cddSetupWizardSeenV1`), and on demand from the **Setup guide** button in
  the masthead or the new **⚙** in the floating panel's header. The ⚙ sets a
  one-shot `cddSetupWizardRequested` flag and asks the background to open the
  options page, which reads and clears the flag — a content script cannot
  pass a query string to `openOptionsPage`.
  - The guide owns no settings. Each of its controls is a **mirror** of the
    real control on the page behind it: a change copies the value onto the
    real control and fires its `change`/`input`, so the existing save code
    runs and there is exactly one writer per storage key. Mirrors are
    re-read from the real controls every time their step is shown, and the
    last step prints the live state of every switch.
  - Files: `options/setup-wizard.js` (steps, mirrors, overlay),
    `shared/setup-wizard-flag.js`, the `.wizard*` block in `options.css`, and
    the `#setupWizard` root in `options.html` — outside `.panes` on purpose,
    because the mirrors look their real controls up under `.panes`.

### Changed
- **Panel header: one `Export` split button** instead of `Print` + `CSV ▾`.
  The main half prints (the PDF people actually file); the caret holds
  `CSV` and `CSV — products only`. One control fewer keeps the header on a
  single row now that the ⚙ has joined it. Ids are unchanged
  (`…-print`, `…-csv`, `…-csv-products`).
- **The panel print sheet says where it came from.** It used to open with a
  bare `CDD Samples` heading. It now carries the same header as the
  stoichiometry sheet — the entry's title, *Experiment ID*, source URL, print
  time, row count — and the same attribution footer, which now lives in one
  place (`PRINT_FOOTER_TEXT` in `panel-print.js`, imported by
  `print-buttons.js`). The title is read from `[data-autotest-id="title"]`,
  the ID through `readElnEntryId()`.

---
## [15.2.0] — 2026-08-23

### Changed
- **ELN ID suffix for products of a parallel (bulk) reaction.** They used to
  get the plain table letter (`MDX-0095B` for every product of the second
  table), which cannot tell seven products of one bulk block apart. Now the
  suffix is `-<n><letter>`: `n` counts the entry's PARALLEL reactions only
  (an ordinary table before the first bulk one does not push it to `-2`),
  the letter is the one CDD prints beside the reagent/product pair —
  `MDX-0095-1A`, `-1B`, … `-2A`. Ordinary tables are unchanged (bare, `B`,
  `C`…). Both writers agree: the Register link reads the letter from the
  `stoichiometry-table-parallelReactant` row above the product row and
  counts the tables that hold `stoichiometry-table-parallelProduct` rows
  (verified on entry 2761893, pairs A–G); the panel's *Write … into Internal
  ID* button reads `parallelOrdinal` / `parallelLetter`, which the parser now
  puts on every row (letter by first appearance of
  `parallelReactionsPairId`, the rule the print sheet already used). The
  choice lives in one place, `productSuffix()` in `shared/eln-id-carry.js`;
  `composeBatchElnId` takes the parallel pair as a fourth argument.

### Removed
- **The floating panel's `Refresh` button.** It only ever called
  `renderFromState()`, which redraws the panel from `STATE.lastPayload` —
  it never re-fetched anything from CDD. Every event that changes what the
  panel should show (a new reaction payload, an edit to the entry text, name /
  synonym / batch enrichment, auto-fill, any settings change, Ketcher closing,
  SPA navigation) already triggers that same redraw, so the button duplicated
  work the panel does on its own while its label promised a reload it did not
  do.
- **The panel header's `CDD` title.** Decoration, not a control: it was
  already the first thing hidden when the panel got narrow. With both gone the
  header — `Entities | Phrases` tabs, `Print`, `CSV`, collapse — fits on one
  row at the default 300px width, and the `@container` / `container-type`
  machinery that existed only to hide the title is gone with it.

---
## [15.1.0] — 2026-08-23

### Added
- **Row name from synonym.** A stoichiometry row's free-text `Name` is filled
  from the names the molecule already answers to. *Settings → Row name from
  synonym* has three states: `Off`, `Suggest in the Name editor` (CDD's own
  Name popup grows a list of candidates), and `Suggest, and fill automatically`
  (the same list, plus the name is written into rows added while working).
  Off by default: each new molecule costs one request for its page.
  - The order — remembered name, shortest synonym, the batch's Internal ID,
    then the remaining synonyms — lives in one place,
    `shared/row-name-choice.js`, because three readers consume it: the
    automatic write, the panel's offer and the editor's list. They could
    previously disagree, and a suggestion that differs from what the button
    writes is worse than either alone. The synonym leads because it describes
    the SUBSTANCE and is the same wherever the molecule turns up; an Internal
    ID describes one bottle of it, so it answers when there is no synonym
    rather than competing with one.
  - Names typed by hand are remembered per molecule (300 entries, LRU) and
    offered wherever that molecule appears, including in other entries.
    *Settings → Remembered names* lists them; it had no rail entry until now,
    so the card existed but could not be reached.
  - A captured name that IS the molecule's shortest synonym is not stored. The
    memory is for choices that cannot be derived; storing a derivable one
    spends a slot to reach the same answer.
- **Saved phrases.** Select text in the ELN editor and click *Save phrase*; the
  phrase keeps plain text and semantic HTML, so pasting restores formatting.
  The panel gains an `Entities | Phrases` tab, phrases group by category and one
  click copies. *Settings → Phrases* renames, re-files, deletes, exports and
  imports. Capped at 50. The panel now shows on every ELN entry, not only those
  with a reaction table or mentions.
  - Categories are one level, and a phrase can sit in several at once
    (`categories: string[]`). Subcategories were built first and dropped: two
    levels plus multi-filing made Settings a tree in which one phrase appeared
    many times. Records saved with a subcategory migrate on read — the
    category is kept, the subcategory discarded.
  - The category fields are combo inputs (`shared/combo-input.js`): free text,
    or ▾ to pick an existing category. A `<datalist>` did the same but Chrome
    only shows it after a keystroke, so nobody knew the list was there.
  - Slate's DOM is converted to semantic HTML on save
    (`phrases/selection-html.js`): `div.slate-p` has no inner `<p>` and gets
    one; `div.slate-h2` / `slate-ul` already wrap a real `<h2>` / `<ul>` and
    are unwrapped; marks are real `<strong>` / `<sub>` and stay. Verified
    against the editor's paste handler: bold, italic, subscript and lists
    survive a round trip. Reaction tables, attachments and timestamps are
    kept as text only.
- **The molecule page heading is click-to-copy** (`#pageHeader h1 > .title`,
  e.g. `PHA-0334382`), like the batch and sample fields under it. One
  selector added to `copyable-fields.js`; the generic click path serves it.

- **The ELN entries filter gets the field picker** Inventory and the Search
  page already have: one searchable panel, built-in ELN fields in one column
  and the vault's own fields in the next, instead of a 270px list that
  scrolls. `ui-fixes/eln-filter-field-picker.js` over the shared
  `field-picker-core.js`. The selector is CDD's own SelectBox, not the MUI
  menu, and two of its habits shaped the adapter:
  - The list is virtualised — only the rows inside its 400px window exist in
    the DOM, so most of a vault's fields never render and could not be
    clicked. The full option list lives in the SelectBox's React props,
    readable only from the page world: a new inject bridge
    (`inject/hooks/selectbox-bridge.js`, events `SELECTBOX_OPTIONS_REQUEST` /
    `SELECTBOX_OPTIONS` / `SELECTBOX_SELECT`) hands the options over and
    applies a pick through the component's own `onChange(value, option)`,
    which also closes the popup. DOM parsing plus a synthetic click on the
    native option remain as the fallback when the bridge does not answer.
  - The popup closes the moment its trigger input loses focus. The panel
    lives in the same floating host as the Keywords picker and swallows the
    `focusout` that would reach React when focus moves into it, so the search
    box has real focus and the full keyboard. Should CDD still drop its popup
    while the user is in the panel, the panel stays; Escape, a click outside
    or a pick close it (a synthetic Escape on CDD's input closes the popup).
  - Found on the way: restoring the columns' scrollTop fires scroll events,
    and a scroll listener that repositioned synchronously froze the page —
    now one layout pass per frame, host-internal scrolls ignored. And CDD's
    `option.selected` is a string on every option, so "selected" is computed
    against the SelectBox's value instead.

### Changed
- **One reader for a molecule's synonyms.** The panel's Synonym field and the
  row-name feature each walked the payload and parsed the molecule page for
  themselves. Both now use `content/api/molecule-synonyms.js`: one fetch, one
  parse, one list — the first synonym for the panel, the shortest for the
  offer, all of them for the editor.

---


- **The ELN entry moves aside for the panel.** CDD renders an entry at a fixed
  ~1 190px and centres it, so on a laptop the 300px panel pinned to the right
  covered the entry's right-hand columns while the same width sat empty on
  the left. While the panel is open (not collapsed), `#content-inner` is now
  pushed to the left edge — one `:has()`-keyed stylesheet in
  `ui-fixes/eln-shift-left.js`, so nothing has to follow the panel's lifecycle.
  On a full-HD 14" display at 100–125 % scaling the two fit side by side; at
  1366px or 150 % the overlap only shrinks, because the entry is wider than
  what is left. On by default; *Settings → Panel fields → move the ELN entry to
  the left edge* turns it off (`shared/eln-shift-flag.js`).

### Fixed
- **The automatic name arrived only after the entry was saved.** Adding a
  reagent through the row's own Name field never puts the molecule id on the
  page — measured on a live row: no `/molecules/<id>` link in edit mode, none
  in the batch popover, and the only number near the row is the attached
  STRUCTURE. Everything keyed on the id therefore waited for the payload, which
  only comes with an autosave. But the search that found the molecule already
  answered with its synonyms, and the fetch hook sees that response: they are
  now read from `inventory_search.json` and stored under the molecule's NAME,
  so the name lands while the user is still choosing a batch. Writing a name
  never needed the id.
- **The panel stayed empty until the entry was saved.** Opening an ELN entry
  puts no payload on the wire — measured on entry 2761893, a full load and a
  Turbo navigation both leave the panel at `0 sample(s) from 0 reaction(s)`
  while `/vaults/<vault>/eln/v2/entries/<id>` serves the complete thing. The
  panel only woke on the first autosave, whose response carries the payload, so
  the entry had to be edited before it could be read. The inject script now
  asks for the payload itself after a grace period, and only when nothing has
  arrived on its own.
- **A failed molecule-page request was retried on every DOM mutation.** The
  synonym store recorded nothing on failure so the next caller would retry —
  and the row watcher scans per redraw, which turned one unreachable molecule
  into a request per frame. Failures are now counted and given up on after two.
- **`/molecules/null` was requested.** A row is keyed by its printed batch,
  which exists before the numeric molecule id is known; `String(null)` turned
  the missing id into the string `"null"`, which passed every emptiness check.
- **Two fills could drive CDD's editor at once.** Card buttons, *Fill all*, the
  auto-fill queue and the row-name watcher all write by replaying clicks into
  one popup; overlapping runs collided rather than interleaving, and both
  reported failure over a table that had taken one of the writes. Every write
  now passes through a single queue (`content/features/write-lock.js`).
- **The Name editor's own suggestion list broke the writer.** A fill identifies
  that popup by its whole text being the bare word `Name`; the candidate list
  is rendered inside it, so the marker stopped matching and the fill abandoned
  an editor it had opened itself. Popup text is now read past anything this
  extension added to it.
- **A landed name was reported as not written.** The confirmation looked the row
  up again by its printed number, but CDD renumbers as it regroups the table
  (reactants, agents, products), so it read a different row. It now finds the
  row by the batch it prints, which re-rendering does not change.

## [14.12.0] — 2026-08-21

### Changed
- **The HPLC injection block is quiet at rest.** It shows the title and the
  injection volume on one line; the molarity, the three inputs and `reset` open
  on a click of the header. The block answers "how much do I inject", and
  everything else on screen was competing with the answer.
- **One warning line instead of two.** The note and the advice bar could print
  at once, one restating what the other had already said with a fix attached.
  They are one element now, outside the collapse so it stays readable when the
  calculator is shut.
- **The fault is shown, the fix is written.** While a suggestion stands, the
  header strikes the current volume through and prints the suggested one beside
  it — `7̶.̶2̶ ̶µ̶L̶  1.2 µL` — which says both that the injection is wrong and which
  way, without a sentence saying so. The line below carries only what to do, in
  the imperative and in bench order: `⚠ Use a 250 µL insert, take 3 drops`. It
  names the vessel the way the bench names it; below a millilitre nothing is a
  vial, it is an insert. An `apply` chip on the line says out loud that
  clicking it rewrites the reaction — that used to live in a tooltip.
- **The default comfortable injection range widened from 0.3–2 µL to
  0.1–5 µL.** 0.3–2 is where the method is happiest, which is not the same
  question as where a re-dilution is worth the bench time: at 0.3 the block was
  asking for a sample to be redone over an injection of 0.2 µL, which the loop
  delivers without complaint. A stored value still wins, so anyone who has
  edited that setting keeps their own band — **Settings → HPLC injection →
  Comfortable injection range** gains a `reset` button that returns it to the
  default. It removes the two keys rather than writing today's numbers into
  them, so a future default change reaches those users too.
- **A reaction using its own numbers is marked with an amber dot** after the
  title. The marked input fields and the `reset` pill that used to show it are
  now behind the collapse.

### Removed
- The `exact … µL · … nmol on column` line. Tenth-microlitre rounding moves the
  delivered amount by a few percent, and this is reaction monitoring, not
  quantitation — nobody was acting on the difference.
- The floored note (*"Rounded up to the 0.1 µL minimum…"*). That case is by
  definition too concentrated, so the optimiser already said the same thing
  with something to click.

### Fixed
- The comfortable-range echo under **Vial volumes you stock** was painted only
  at init, so it sat quoting a band that had already been changed until the
  options page was reloaded.
- `.range-pair` was defined twice in the options stylesheet; the first copy was
  dead.

## [14.11.0] — 2026-08-21

### Added
- **Write this entry's ID onto a product's existing batch.** `eln-id-carry`
  already put the ELN ID into *Internal ID* on the way into a registration
  form, which covers the compound you register FROM an entry. It did not cover
  the one registered first — a target with a molecule, a batch, no inventory
  sample and an empty *Internal ID*, which only becomes the product of an entry
  once someone actually makes it. A button on the product card now writes it,
  directly, with no tab and no Save. Off by default.
- **The write submits CDD's own edit form rather than a body of ours.** The
  endpoint (`PUT /vaults/<v>/specified_batches/<b>`) takes the batch's *whole*
  field set, so an assembled body decides the fate of all thirty fields, not
  just the one we want — and pick lists, dates, batch links and uploads are
  where such a reconstruction goes wrong, silently, in a record. Instead a
  hidden same-origin iframe (`X-Frame-Options: SAMEORIGIN`,
  `frame-ancestors` on CDD's own host) lets CDD render its form with its own
  values and CSRF token; one input changes and that form's `FormData` goes to
  its own action.
- `content/api/batch-registration-props.js` — one reader for a molecule page's
  `RegistrationFormRenderer` props. The enrichment pass and the check guarding
  the write have to agree byte for byte on what "*Internal ID* is empty" means;
  two copies would drift, and the drifted one would be the guard.

### Changed
- **Product batches are enriched too.** They were skipped as "display-only in
  v1"; the button has to know whether *Internal ID* is already set. Product
  cards consequently gain the batch fields they never showed. Density memory is
  unaffected — it carries its own `isProduct` guard.
- `content/api/molecule-page.js` gains `getMoleculePageInfo` (the page plus the
  vault it actually came FROM, which a batch URL needs and `location.pathname`
  cannot tell you) and `forgetMoleculePage`. The widened enrichment pass had
  grown a second cache of the same pages, so every molecule was being fetched
  twice; it now uses this one.
- The products checkbox no longer claims "display only — no fill buttons". Half
  of that stopped being true.

### Fixed
- Three defects found in live testing, all in the same lesson. **A fresh iframe
  starts on `about:blank`, whose `readyState` is already `"complete"`** — the
  first version polled it and got the blank document 5 ms in, so every read
  came back empty and a working write reported failure. The gate is now "are
  this batch's props readable from the frame". **The batches tab lands
  read-only inside an iframe**, measured at twelve seconds with no input; its
  Edit anchor opens it in 766 ms, so the nudge is the normal path rather than a
  fallback. And **the panel rebuilds every card about 56 times in 10 seconds**,
  while a write takes six to eight — so a button updated in place is detached
  almost immediately and neither the progress nor the final tick was ever
  visible. Write state now lives in module scope keyed by `batchId`, the same
  rule the HPLC block already follows, and is cleared on navigation.

### Verified
- On production batch `192201177`: *Internal ID* became `MDX-0095` on a value
  row that did not exist before (`id: null` → `id: 792165193`), and Chem
  Purpose, Batch Status, Synth. Assigned To, Priority, Batch Name and Date are
  all exactly as they were. That single check is what the whole design exists
  for.
- **Not** verified: the claim that CDD refuses a second product given the same
  ID because *Internal ID* is `unique_value: true`. The test entry turned out
  to hold only one product with an empty field, so the collision was never
  exercised.

## [14.10.1] — 2026-08-21

### Changed
- **The per-card "Reaction 1" badge is gone.** The group is already headed with
  the reaction's name and every card in it carries that reaction's colour on
  its edge, so the badge was a third statement of one fact on every card in the
  panel. The card top is now only appended when it holds a warning, since most
  cards hold none and an empty one still cost its bottom margin.
- **The reaction is drawn as a watermark instead** — `R1`, `R2`, in that
  reaction's own colour, bottom-right, behind the text. It costs no height
  because it is not in the layout. `isolation: isolate` on the card is
  load-bearing here: the mark sits at `z-index: -1` so text paints over it, and
  without a stacking context that would put it behind the card's own background
  instead of in front of it. Opacity is `--cdd-reaction-watermark`, at 0.13.
- **"Some of these values aren't saved on the batch/sample record" is now a
  mark, not a sentence.** It was two lines under every card that had a
  remembered fill offer. It is a footnote about that offer, so it became an
  information glyph inside the offer's own button with the sentence in its
  tooltip.

## [14.10.0] — 2026-08-21

### Added
- **Registration defaults, per vault.** Registering a compound from an ELN entry
  fills in the constants you always type — `Origin` is `Synthesized` for
  anything that came out of a reaction. Kept per vault, because vault 8158 has
  an Origin field and the next one may not. Filled only when the registration
  was opened from an ELN entry; a form opened by hand from Explore Data is left
  alone.
- **Initial amount and units from the stoichiometry row.** Tick *Create a New
  Sample* and both fill from the row the Register link sat in.
- **The HPLC block says what to change.** When the injection lands outside the
  comfortable range, one sentence gives the cheapest fix — more drops, a
  different vessel, or diluting the aliquot — and clicking it applies that to
  the reaction. The order of those levers depends on which way the injection is
  wrong: more drops when the mixture is too dilute, the pour-out dilution when
  it is too concentrated.
- **Two ranges are now settings.** The injector range (the ceiling belongs to
  the sample loop) and the comfortable range inside it. They are stored
  independently and the optimiser searches their overlap.
- **A fourth ELN tab title mode**, `Entry ID only` — `I34E-KRAP-0123`.

### Changed
- **Injection volumes round to 0.1 µL**, not 0.5. The bench works from a printed
  UPLC-MS guide given to one decimal, and every cell of it is this plugin's own
  formula; half-microlitre steps disagreed with it and were coarse enough to
  matter. The exact figure now appears only when rounding actually moved the
  amount.
- **Optimiser parameters replaced with measured ones.** Three drops rather than
  five, dilutions of 2× and 5× only, a comfortable range starting at 0.3 µL, and
  two vessels — a 0.25 mL insert and a vial filled to 1.5 mL. The previous
  defaults offered a 0.1 mL insert that does not exist.
- **The settings page is a rail and one pane.** Eight cards on one page read as a
  wall however they were arranged. Rail items carry a count, so a prefix or
  custom field the plugin discovered while you worked is still visible with the
  card shut.
- **`From the ELN` moved from Registration form into Registration defaults.** One
  card is about which form opens, the other about what gets filled in; the entry
  ID is a value being filled in.
- **Release headings carry a date**, not a month. All 51 sections took theirs
  from `CHANGELOG.md`, which had them all along.

### Fixed
- The sample-amount fill did nothing, for three independent reasons — the row
  selector matched the row's first cell rather than the row, the checkbox
  selector matched Rails' hidden partner field whose `checked` is always false,
  and the amount input was found by a name that seven controls share.
- The HPLC advice bar rendered as an empty amber strip when there was no advice:
  its `display: block` beat the `[hidden]` attribute.
- Vault boxes in Registration defaults kept a light border in dark mode —
  `var(--line, …)` where `--line` was never declared.
- A focused number input no longer steps on the mouse wheel. With no Save button,
  scrolling the page past a threshold you had clicked rewrote it silently.
- The panel could restore off-screen. Its size was clamped to the window on
  restore but its POSITION never was, and nothing re-clamped on resize — so a
  panel left near the right edge of a wide monitor reopened at the same
  absolute x on a laptop, with no way back but clearing storage.
- The panel narrows to 100px with the mouse, for shoving it aside without
  collapsing it. That is only safe because the header now wraps instead of
  clipping and drops its title below 300px, so every control stays reachable
  however narrow it gets.
- The panel could be resized to a width at which it could not be collapsed.
  The minimum was 240px against a header needing 275, and the panel is
  `overflow: hidden`, so the collapse toggle sat entirely outside it.
  Minimum is now 280.
- `⚠ LOW PURITY` was the least legible text in the panel at 4.12:1 on 10px
  bold — red on a red tint, below the 4.5 WCAG AA wants — on the one badge
  that must never be missed. The glyphs move to #f87171 (5.62:1); the badge
  still reads red. The same red elsewhere measures 4.57–4.74 and passes, so
  nothing else changed.
- *Remembered batch values* renders up to a hundred rows and was the one card
  with no height cap.

### Internal
- The package is declared ESM, so checks import straight from `src/` instead of
  copying modules into a scratchpad first — every test had been running against
  a copy. Fixing the build warning that prompted it exposed a second one it had
  been masking: `__dirname` does not exist in ESM and only worked because Vite
  bundles the config.

## [14.9.0] — 2026-08-20

### Added
- **HPLC injection volume in the panel.** Working out how much of a diluted
  reaction sample to put on the column was arithmetic done by hand every
  time, even though every number for it is already on the ELN page. A new
  block at the top of each reaction group does it: an aliquot is drawn from
  the mixture, diluted to the vial volume, and the injection is however much
  of that carries the target amount.

  The reaction molarity comes off the stoichiometry table's solvent row. It
  could not come from the panel's own cards — the row filter drops any row
  with neither a sample nor a registered batch, which is exactly what a
  solvent row is — so the parser gained a second, unfiltered pass over the
  same rows.

- **Half-microlitre steps, with the exact figure kept in view.** Nobody dials
  an arbitrary volume into a sequence, so the block leads with the nearest
  0.5 µL and prints the exact volume underneath, next to what that rounded
  injection really delivers: `exact 0.30 µL · 0.333 nmol on column`.
  Rounding 0.30 up to 0.50 is two thirds more compound, and that is not
  something to hide. 0.5 µL is also the floor — rounding 0.08 µL to the
  nearest half would give zero, which is not an injection.

- **Parameters are per reaction, not global.** One assay takes a single 10 µL
  drop and the next takes two. The options page holds the defaults a block
  starts from; typing into a block overrides them for that reaction alone,
  marks the field, and offers a `reset` back to the defaults. Nothing is
  written back to settings, and no other reaction moves.

- **Reactions with several solvents** combine into one effective molarity,
  `1 / Σ(1/Mᵢ)` — the concentration of the mixture the aliquot is actually
  drawn from.

- **Options card 7**, with an on/off switch and the three defaults (10 µL,
  1.5 mL, 0.2 nmol). **The block is off by default**: it answers a question
  only some workflows ask, and a panel that grows a new box for everyone on
  upgrade is a worse default than one you switch on.

## [14.8.0] — 2026-08-19

> **Shipped as one release.** `v14.5.0` was the last tag to reach the stores, so
> 14.6.0, 14.7.0 and 14.8.0 all go out under this number. The sections below
> stay per-version — that is the history the manifest bumps actually have —
> while [`RELEASES.md`](./RELEASES.md) tells it as the single release users see.

### Added
- **Molecule-Batch ID as a panel field.** CDD's own identifier for a batch —
  `RGT-0001620-001` — was the one thing the panel could not be told to show.
  There was no reason for the gap: the value is simply not a single field in
  the payload. A stoichiometry row carries the batch's own name, usually the
  bare suffix `001`, beside the molecule name, and it is the pair that makes
  the ID. `Batch name` (already in the list) is that suffix, which is why it
  looked like the ID was there and was not.

  The new field composes the two the same way `resolveRowName` already does
  for batch-only rows, and returns an ID that already starts with the molecule
  name untouched — which is what a "Mentioned in text" card carries, since
  those get the full `molecule_batch_identifier` from the molecule's sample
  list. CDD's placeholder `Unspecified` batch is not an identifier and is
  skipped; so is a bare number with no molecule name to put in front of it.

  Off by default, like every optional row, and it costs no request: both
  halves are already in the payload. It joins the print sheets and the CSV
  export with the rest.

### Internal
- **Two Qodana rounds ride along** (PRs #3 and #4, neither carrying a version
  bump of its own): redundant regex escapes dropped, two clone pairs merged
  (`mouseClick` into `utils/dom.js`, `column-manager.js` onto
  `field-picker-core.js`'s normalisers), vite `^7.3.1` → `^8.2.1` for
  CVE-2026-39363/4/5, and six exception-as-control-flow / dead-condition
  findings cleared — `selection-model.js#toggle`, `overlay.js#isSelectable`
  (De Morgan, same truth table), `search-plates.js` (a bad HTTP status is now
  recorded and handled outside the try that logs it, first page still fatal,
  later pages still end the scan with what was collected),
  `molecule-page.js` (the status throw split into `requestMoleculePage` so it
  is no longer caught by its own catch — same warnings, same rejection), the
  `readLocationPath` scope fallback, and missing `await`s in `toolbar.js` and
  `options.js`. No behaviour was meant to change; the box-selection, plate
  export, synonym, multi-position and template paths were all re-tested.

---

## [14.7.0] — 2026-08-19

### Fixed
- **Synonyms never reached the "Mentioned in text" cards.** 14.6.0 promised the
  row on every kind of card, but the enrichment only ever walked
  `STATE.lastPayload.samples` — and mention cards do not live there. They are
  built by the mention scanner into its own store
  (`features/mentions/state.js`) and joined to the payload cards at render
  time, so no fetch was ever started for them and the row stayed empty.
  `enrichSampleSynonyms()` now reads BOTH sources, and
  `features/mentions/init.js` calls it after each scan, since those cards never
  pass through `SAMPLE_DATA`. An entry whose panel is made of mentions alone is
  covered too — the old "no payload samples, nothing to do" early return is
  gone. Still one GET per distinct molecule, still nothing at all while the
  Synonym field is unticked. The re-render guard now accepts either source
  still being current.

- **"No templates saved yet" appeared twice after forgetting the last
  template.** Deleting starts two renders of the fill panel — the Delete
  handler's own, and the one from the storage-change listener, because
  `chrome.storage.onChanged` fires in the tab that wrote as well. Both cleared
  the panel and then awaited the list, so both appended their own copy of the
  result. `renderFillPanel()` now stamps each render with a token and the
  earlier one stops at its await, so the panel is drawn once whatever starts
  it.

### Changed
- **The multi-position action bar stays out of the debit dialog until "Create
  sample from debit" is ticked.** With the box clear, CDD's Save records a
  debit and creates nothing, so a "Create N Samples" button there offered
  something that could not happen — and the selection survives the location
  picker closing, so it could show up on a dialog the user never meant to
  create from. The bar hides itself while the box is unticked and comes back
  the moment it is ticked (a delegated, capture-phase `change` listener, since
  MUI replaces the input on re-render). The selected wells are kept, not
  cleared: ticking the box brings the same destinations back. The plain "Create
  a New Sample" dialog has no such checkbox and is unaffected.

---

## [14.6.0] — 2026-08-19

### Added
- **Synonym as a panel field.** The floating ELN sample panel can now show a
  molecule's synonym, on every kind of card — reagents, products and the
  batches mentioned in the entry text alike. A molecule may carry several
  synonyms; the **first** one is shown, using the same parser the inventory and
  heat-map tooltips already use (`extractSynonym`), which turns `<br>`
  separators into real ones and splits on a separator *followed by whitespace*
  so a name like `N,N-diethylhydroxylamine` is not sawn in half.

  The value does not exist in CDD's `eln_entry` JSON — it lives on the molecule
  page — so showing it costs one HTML GET per distinct molecule in the entry.
  That is why the field is **off by default** and why the whole enrichment
  (`content/features/synonym-enrichment.js`) returns before touching the
  network while the checkbox is clear: nobody who does not want the row pays
  for it. Ticking the box fills in the entry that is already open rather than
  waiting for the next one, via a new panel-fields change subscription in
  `sample-panel.js`.

  A new `content/api/molecule-page.js` does the fetching: one request and one
  `DOMParser` pass per (vault, molecule) per session, failures evicted so a
  later payload retries. It deliberately does not go through
  `getMoleculeData()`, which would render a SMILES structure per molecule that
  the panel never displays. "No synonym" and "the page failed" are kept apart —
  the first is remembered as a final answer, the second is not.

- **The panel is resizable.** Drag either side edge, the bottom edge, or a
  bottom corner. Both sides are grabbable on purpose: the panel starts anchored
  to the top right, where widening means pulling the *left* edge, but once it
  has been dragged elsewhere the right edge is as likely to be the one facing
  free space. Pulling the left edge keeps the right edge still, growing the
  panel leftwards instead of sliding it.

  The size is remembered next to the position in the same
  `cdd-stoich-panel-state` localStorage record, and is capped to the current
  window on load, so a size saved on a wide monitor cannot hand a laptop an
  off-screen panel. Minimums are 240 x 160 px.

  The edges announce themselves: a permanent grip mark in the bottom-right
  corner, and a tint under the cursor on any grabbable edge. The first cut used
  6px transparent strips and was, in testing, impossible to find or hit — the
  hit area is now 10px on the edges and 18px in the corners, deliberately
  larger than the mark it draws.

### Settings
- **Panel fields lists the ticked fields first, then everything else
  alphabetically.** The ticked ones keep the registry's order, which is the
  reading order of the panel card itself, so the top of the list mirrors what
  the user is looking at. The rest is not a layout but a menu to find something
  in — and it had grown long enough that finding a field in it meant reading
  every line. Both lists follow the rule, the static registry and the "From
  your vault" custom fields.

  The order is settled when the list is built, never on a click: reshuffling
  under the cursor would move the next checkbox out from under the hand ticking
  them.

### Changed
- **Panel layout is now a flex column** (`.cdd-stoich-body` grows and scrolls
  inside whatever height the panel has, `min-height: 0`) instead of the body
  carrying its own `max-height: calc(100vh - 90px)`. That is what lets a
  dragged height actually govern the panel. Size is applied through the
  `--cdd-panel-width` / `--cdd-panel-height` custom properties rather than
  inline width/height, so the stylesheet keeps the last word — which is how the
  collapsed panel ignores a remembered height and shrinks back to its header.
- **Panel position/size persistence moved** out of `sample-panel.js` into
  `content/features/panel-state.js`, shared by the drag and the resize. Saving
  a size can no longer forget a position, or the other way round.

---

## [14.5.0] — 2026-08-18

### Added
- **The carried ELN ID drops the vault prefix.** CDD offers three ELN identifier
  formats — Global Identifier, Vault Identifier, Vault-User Identifier — and on
  the last of these an entry ID reads `<vault>-<user>-<number>`
  (`PHA-MDX-0095`). The vault prefix is the same on every entry in the vault, so
  it says nothing a batch registered there does not already say: the entity is
  now registered as `MDX-0095`, and the second stoichiometry table of that entry
  as `MDX-0095B`. The other two formats are carried whole — they have no such
  repeated piece to lose.

  The trim happens before the table letter is added, so the letter always sits
  on the end of whatever the ID has been cut down to.

  Two dashes are required for a cut. An ID with fewer is left whole, however the
  format is set: better to carry one prefix too many than to saw a real ID in
  half because the setting says one thing and the vault does another.

### Settings
- **Registration form → From the ELN → ELN identifier format.** The same three
  choices CDD lists under its own ELN settings, defaulting to **Vault-User
  Identifier**. It is a plugin setting rather than something read off the page
  because CDD keeps that choice on a settings page only an admin can open — a
  normal session cannot see it, so the user names it once instead.

---

## [14.4.0] — 2026-08-18

### Fixed
- **`Ctrl+C` over a stoichiometry table now actually copies it.** 14.2.0 made
  the table selectable, but the clipboard still came out empty — pasting into
  Excel gave nothing. Selecting the text was only half the job: **Slate owns the
  copy**. Its React handler runs on the editor root, calls `preventDefault()`,
  and writes its own serialisation of the selection — and the table is a *void*
  node, so Slate's model has nothing inside it to serialise. What reached the
  clipboard was three empty lines (`text/plain: "\n\n\n"`, alongside an
  `application/x-slate-fragment`).

  A capture-phase `copy` listener on `document` runs ahead of anything mounted
  under it, so the clipboard is filled there and the event stopped before Slate
  ever sees it. What it writes:
  - **A selection spanning more than one cell** becomes a real grid — tab-
    separated `text/plain` plus a `<table>` in `text/html`, which is the flavour
    Excel prefers. One output row per table row, one cell per column. Fields
    inside a cell are joined with ` | ` in the plain text (a newline there would
    break the TSV back into rows) and kept on separate lines in the HTML.
    Labels are kept: a Properties cell carries FW, Density, Concentration and
    Exact mass at once, and four bare numbers in a cell mean nothing.
  - **A selection inside one cell** — a compound name, a mass — is copied
    exactly as highlighted. That is already what was asked for; a grid would
    answer a question nobody put.
  - **A selection anywhere else on the page** is left entirely alone, Slate
    included.

## [14.3.0] — 2026-08-18

### Added
- **The ELN entry's ID follows you into the entity you register from it.**
  Every unregistered row of a stoichiometry table offers *Entity: Register*,
  which opens the Create a New Entity page in a new tab. CDD carries the
  structure and the project across, but not the one thing that says where the
  compound came from — the entry ID had to be typed in by hand, from memory or
  from the other tab. It is now written into the form's **Internal ID** field
  (`IDEMO-MDX-0014`) — and which field that is can be changed on the settings
  page.
- **Which stoichiometry table it came from rides along, as a letter.** An entry
  can hold several reactions, and a product registered from the second table is
  not the product of the first. The first table registers bare
  (`PHA-MDX-0095`), the second adds a `B` (`PHA-MDX-0095B`), the third a `C`.
  The first is left bare deliberately: one reaction per entry is the ordinary
  case and should read the way it always has. The letters are the spreadsheet
  column names of `index + 1` with the first left off, which also settles what a
  27th table gets (`AA`, then `AB`) instead of running off the end of the
  alphabet.

  Tables are counted, not reactions — CDD renders each reaction as
  `<figure data-autotest-id="reaction">` around one
  `<div data-autotest-id="stoichiometry">`, and counting the latter means a
  reaction carrying only a scheme cannot shift the letters of the ones that do.
  The index is the table's position in document order, which is the order the
  entry reads in. A Register link outside any table counts as the first and gets
  no letter.

  How the ID travels: the Register control is a plain
  `<a data-autotest-id="registerLink" target="_blank">`, and a new tab is a new
  JavaScript world, so the two pages cannot simply talk to each other. Storage
  would work but would be a race against the new tab's load. Instead the ID
  rides in the URL — `cdd_eln_id=...` is appended to the link's `href` in the
  capture phase of `mousedown` (before the `click` that follows, and before
  React can re-render the link back), and the registration page reads its own
  query string. One click, one ID, no timing, and a reload still fills the
  field. `mousedown` also covers middle-click and `Ctrl`+click, which fire
  `auxclick` and never `click`.

  The field is found by its label rather than by an id: the cell announces
  itself as `data-editable-cell-label="*Internal ID"`, and CDD's required
  marker is stripped before matching, so `Internal ID` and `*Internal ID` are
  the same field. Only an **empty** field is written to, and only once per
  rendered input — CDD rebuilds the whole form when the project or the
  registration form changes, and the fresh (again empty) input is filled again
  because the value the re-render discarded was ours. A field the user cleared
  by hand is the same DOM node, so it stays cleared. A field the user is typing
  in is never touched.

  Off an ELN entry page nothing is stamped: the ID is read from the entry on
  screen (`[data-autotest-id="entry-identifier"]`), so Register links elsewhere
  in CDD are left exactly as CDD wrote them.

### Settings
- **Registration form → From the ELN.** A checkbox (on by default) and the name
  of the field the ID goes into (`Internal ID` by default). The name is
  per-vault configuration, not a constant — the label is matched ignoring case,
  spacing and CDD's `*` marker, and emptying the box restores the default
  rather than matching nothing.

### Changed
- **One reader for "the entry ID".** The tab-title feature scanned every `<div>`
  on the page for text starting with `ID:`; that reader now lives in
  `content/utils/eln-entry-id.js`, prefers CDD's own
  `[data-autotest-id="entry-identifier"]` hook, and keeps the document scan only
  as a fallback. Both the tab title and the carry-over ask it, so the two can
  never disagree about what the entry ID is.

---

## [14.2.0] — 2026-08-18

### Added
- **Text in a stoichiometry table can be selected and copied.** Nothing in the
  table could be highlighted before — not a molecule name, not a mass, not a
  formula weight. Two of CDD's own decisions were behind it, and both are now
  lifted for the stoichiometry table only:
  - The table sits inside a Slate *void* node — a `<figure>` that switches text
    selection off for everything under it. Every one of the 398 elements in a
    two-reaction table computed `user-select: none`.
  - That same `<figure>` is `draggable`, so pressing the mouse down on a
    molecule name started an HTML5 drag of the whole reaction block. The
    browser never got as far as firing `selectstart`.

  Drag across the table now and it highlights like any other text; `Ctrl+C`
  copies it, tab-separated by column so it pastes into Excel as a table. The
  `draggable` attribute is switched off for the length of a single mouse
  gesture and restored on mouse-up, so Slate can still drag the reaction block
  and every link on the page stays draggable.
- **`Ctrl`/`⌘`+click on a field copies that field's value.** One gesture, no
  popup, no menu — the field flashes green and the value is on the clipboard.
  Hold `Shift` as well to get `Label: value` instead of the bare value. Fields
  showing only a placeholder (`Optional`, `Required`) copy nothing rather than
  the placeholder text. Inside this table the modifier means *copy*, links
  included: `Ctrl`+clicking a batch id copies `PHA-0333427-001` instead of
  opening it in a new tab, which is the point of the gesture. The pointer turns
  into a copy cursor while the modifier is held, so the gesture is visible
  before it is used.

### Fixed
- **A drag that selects text no longer opens the field editor on release.** A
  drag that starts and ends inside one field still fires a click, and CDD's
  edit popup would land straight on top of the text that was just highlighted.
  Past 4 px of travel with a live selection, that click is dropped. A plain
  click travels no distance, so click-to-edit is untouched.

## [14.1.0] — 2026-08-18

### Added
- **Editing an amount in a stoichiometry row now starts on the number.** CDD's
  one-field popup opens with the caret at the *end* of the value and nothing
  selected, so changing `19 g` to `25 g` cost four backspaces before a single
  digit could be typed — and the same in every other numeric field (Purity,
  Density, Equivalent, Concentration). The number is now preselected and the
  unit is left in the box *after* the caret, so typing a new number keeps the
  unit by construction.
- **A cleared field can no longer change the unit behind your back.** Mass and
  Volume carry their unit inside the input text while the popup label states
  the vault default (`Mass [mg]`), so a field cleared and retyped as `25` was
  committed as 25 mg — a 1000× error that looked like an ordinary edit. On
  Enter, a bare number in a field that *had* a unit gets that unit back first.
  A typed `25 mg` is committed exactly as typed, and a field emptied on purpose
  stays empty.
- **The Samples panel's CSV button opens.** It is now a split button: `CSV`
  still downloads the whole table in one click, and the caret next to it offers
  **Products only** — the reaction product rows on their own. That export
  deliberately ignores the *Show products* option, since asking for products is
  already the answer to the question that option poses; an entry with no product
  rows says so instead of downloading an empty sheet. The `Type` column is
  dropped from it (every row would repeat "Product"), and the file is named
  `cdd-products-…` so the two exports do not shadow each other in Downloads.

### Fixed
- **A bulk (parallel) reaction no longer contributes a product that is nowhere
  in the entry.** CDD keeps the template rows a parallel reaction was drawn
  from and renders the two slots the enumeration replaces as *Variable reagent*
  and *Variable product* — but the payload still carries the structures drawn
  **before** the parallel block existed. In entry 2504170 that meant a card, a
  printed row and a CSV line for an acetamide that appears in no table on the
  page. The panel now drops that placeholder, and the enumerated products are
  untouched.

### Technical
- `src/content/features/ui-fixes/stoich-amount-editing.js`, initialised from
  `content/main.js`. Four capture-phase `document` listeners (`mousedown`,
  `focusin`, `keydown`, `focusout`) — no MutationObserver and no table
  scraping. A popup box is recognised by shape (`input.material-input` inside a
  `.MuiPaper-root`, value empty or a number with an optional unit), so the
  solvent picker and the field pickers are never touched.
- A `mousedown` on the box itself suppresses the preselection: that is the user
  aiming the caret, most likely at the unit — the one thing preselecting the
  number would put out of reach.
- The unit correction swallows the Enter, writes the corrected value through
  the React-aware native setter and re-sends Enter on the next frame; the
  re-sent event is synthetic, so the handler ignores it and cannot loop. Both
  branches act on `event.isTrusted` only, so `row-fill.js`'s own fills of these
  same popups pass through untouched.
- Whether CDD also commits on click-outside is unverified; the `focusout`
  branch corrects the value there as a best effort and re-dispatches nothing.
- `exportPanelCsv(visibleFields, { productsOnly })` in
  `content/features/panel-csv.js`; the default path is unchanged apart from
  refusing to write a header-only file when the filter leaves nothing. The menu
  in `sample-panel.js` is `position: fixed` and placed from the caret's rect —
  the panel clips its overflow and is no taller than its header when collapsed,
  so a menu laid out inside its box would be cut off. Its document-level
  close listeners are attached only while it is open, so a panel torn down and
  rebuilt cannot accumulate them.
- The parallel placeholder is dropped in `inject/parsers/sample-data.js`: a
  `product` row is skipped when the table also holds `parallelProduct` rows
  **and** the row has no identity of its own (no `moleculeId`, no batch id, no
  sample). The parallel precondition is what makes it safe — an ordinary
  reaction's unregistered, drawn-only product has exactly the same empty shape,
  and CDD *does* display that one, so it keeps its card. Verified against all
  three reaction features of entry 2504170: the rule drops that one row and no
  other. Row numbering is computed from the full row list and so still matches
  what CDD prints, placeholder included.
- Not fixed, and worth knowing: nothing in the payload distinguishes the
  template reactant CDD labels *Variable reagent* from a real one — it carries
  a full `moleculeId`/`moleculeName`. Today it never reaches the panel (no
  sample, no batch id), so it costs nothing; an entry where that row does carry
  a batch would need a rule we cannot yet derive.

## [14.0.0] — 2026-08-18

`13.2.0`, `13.3.0` and `13.4.0` were built and tested but never tagged, so none
of them reached the stores. This release carries all three — the last public
one was `13.1.1` — as well as the entries below.

### Added
- **The field pickers can be narrowed to one registration form.** Both the
  Search page's *Keywords* selector and Inventory's *Filter Entries* selector
  list every field the vault owns — 129 options in the vault this was built
  against. A row of chips above the columns (`All`, `Molecule`, `Plasmid`,
  `Antibody`, …) cuts that to the fields the chosen form actually uses:
  **21–46 options**, i.e. 3–6× shorter. Default is `All`; the choice is
  remembered per vault, and the chips follow the form order already
  configurable on the options page.
- The map of which fields each form uses is **scraped from
  `/vaults/<v>/molecules/new`**, out of the `RegistrationFormRenderer`
  `react_props`: each `registration_form_definitions[].components` is a nested
  layout tree whose leaves carry a `fieldID`, joined against
  `molecule_field_definitions` / `batch_field_definitions` /
  `inventory_sample_field_definitions`. There is no JSON API for this —
  `/api/v1/vaults/<v>/fields` wants an API token and 401s on a session cookie.
- **That page is ~1 MB and takes the server ~10 s**, so it is never on the
  critical path. It is harvested for free from the live DOM whenever the user
  is on the Create Entity page anyway; the fetch only happens if nothing is
  cached *and* a picker is actually opened, never on page load. A stale map is
  served immediately and refreshed behind the user's back (7-day TTL).
- Matching is **by field name**, because the Search `<option value>` is a plain
  array index into CDD's own list, not a field id. Verified exact across both
  pickers; the handful of labels that don't match are CDD built-ins (Entity
  Name, Salt, Formula Weight, Current Amount, …). Those are detected as
  "not a vault-defined field" rather than from a hardcoded list, so they stay
  visible in a vault we've never seen. `Event` fields are never filtered —
  events belong to no registration form.
- The chip filter is a **second, independent input to visibility**, so it
  composes with the search box instead of fighting it: a chip-filtered field
  scores 0 no matter what is typed, and the browse view drops emptied groups
  and columns. See [`docs/REGISTRATION_FORM_FIELD_FILTER.md`](./docs/REGISTRATION_FORM_FIELD_FILTER.md)
  for the measurements and the full design record.

### Fixed
- **The Samples panel never rendered at all.** `renderFromState()` called
  `isTableRowsEnabled()` without importing it, so it threw a `ReferenceError`
  on every entry that had anything to show. `ensurePanel()` had already built
  the panel a few lines earlier, which is why it sat on its initial
  *"Waiting for reaction data…"* status with no cards — on an entry whose
  mention links had in fact resolved. Nothing reached the console either: the
  mention scan's `refresh().catch()`, there so a failed scan cannot break the
  page, swallowed the programming error along with it. Introduced in 13.4.0
  and never published.
- **The panel outlived the entry.** It hangs off `<html>` rather than `<body>`
  so that Turbo's `<body>` swap cannot take it away, which also means nothing
  removes it on its own — and `renderFromState()` returned on
  `!isElnEntryPage()` *before* reaching the branch that would have. After an
  in-app navigation the panel stayed on screen, still listing the previous
  entry's samples, until the next full page load. The page check moved into
  `shouldShowPanel()`, the one question both callers already ask:
  `ensurePanel()` now refuses to build a panel off an entry, and
  `renderFromState()` takes the old one down. It runs before the Ketcher
  guard, so leaving an entry with the structure editor open removes the panel
  rather than freezing it.
- `updatePanelVisibilityForOverlays()` sets `STATE.isKetcherOpen` **before** it
  looks for the panel. Returning early when there was no panel left the flag
  stuck at `true` — harmless while the panel was never removed, a trap once it
  is: closing the structure editor on a page without a panel would have meant
  never getting a panel on the next entry.

---

## [13.4.0] — 2026-08-17

### Added
- **Batches and samples linked in an entry's text now reach the Samples
  panel**, in their own *Mentioned in text* group below the reactions. Both
  shapes count: a link typed inline into the body (a Slate `.slate-a`) and
  one that is part of an embedded card. They look nothing alike in the DOM
  but carry the same href, which is the whole identity —
  `/vaults/<v>/molecules/<m>#molecule-batches/<id>` or
  `#molecule-inventory_samples/<id>` — so nothing here has to understand the
  editor's document model.
- One endpoint answers both kinds:
  `/vaults/<v>/molecules/<m>/inventory_samples.json`. Each entry carries its
  own `id` AND its `batch_id`, plus `location`, `current_amount`/`units`,
  `fields`, `batch_fields` and a nested `batch` — so a sample mention is a
  direct hit and a batch mention reads the batch half of any sample of that
  batch. One GET per molecule, cached, whichever way.
- **A batch mention deliberately shows no location, amount or
  concentration.** Those belong to one bottle and the entry did not mention
  a bottle; borrowing an arbitrary sample's shelf would be an invented fact.
- `include_depleted=true`: a mention of a bottle since used up still
  resolves, and the panel already knows how to badge it. Filtering it out
  would leave a card with a name and no explanation.
- **A substance already in a stoichiometry table is not shown again as a
  mention.** Writing "we used RGT-0000204-002-I003520" in the text AND
  putting that bottle in the table is the normal way to record an
  experiment, so the duplicate is the common case, not the odd one.
  Matching is by **id, never by name**: the two sources name the same record
  differently — the table row calls that bottle `I003520` (its
  `sample_identifier`) while the link calls it `RGT-0000204-002-I003520`
  (its full name) — so a name comparison would miss exactly the case it
  exists for. Both the sample id and the batch id are checked, so it fires
  whichever of the two the ELN row happens to carry. Hidden mentions are
  **counted in the status line**; a card that is simply gone is
  indistinguishable from a scan that failed.
- **The trailing record id in the href is optional.** Some links CDD writes
  stop at the section — `…#molecule-inventory_samples` with no `/<id>` —
  while still naming the record in their text. Requiring the id dropped
  those silently; they are now resolved by matching the link's text against
  the record's `name`, `sample_identifier` or `molecule_batch_identifier`.
- **Print and CSV now export what the panel shows**, mentions included.
  Both read `STATE.lastPayload` before, which holds only the stoichiometry
  rows — everything linked in the entry's text was missing from every sheet
  and every export. All three now read one function, so they cannot
  disagree.
- **Panel sources are now a setting** — stoichiometry table rows and
  in-text mentions, independently. Both default ON.
- An entry with no stoichiometry table but a batch linked in its text now
  gets a panel at all. Three gates had to agree, not one: `renderFromState`,
  `ensurePanel` (which refused to build a panel without a reaction) and the
  message router (which *deleted* the panel the moment reaction visibility
  went false). They now share a single `shouldShowPanel()`.
- **A Copy button on every row of a protocol's Run Data table.** That table
  is the one place where every run of a protocol is visible at once, so it
  is the natural place to say "that one, give me those settings" without
  opening the run. It produces exactly what the run page's Copy produces,
  so *Paste into form* does not care where the values came from.

### Technical
- Mention cards are built in the SAME shape the stoichiometry parser
  produces, so the field registry, custom-field discovery, the depleted
  badge and the CSV export all work on them unchanged.
- `computeFillOffers` returns nothing for a mention: it is prose, not a row
  — there is no table cell to write to and no row number to find one by.
- The scan compares a signature of what it found before doing anything. The
  entry body is a live editor that re-renders on every autosave, and
  rendering the panel is itself a mutation, so an autosave that moved the
  DOM without touching a link must cost one `querySelectorAll` and stop —
  otherwise the observer feeds itself.
- The cards live in their own tiny module. The panel reads them and the
  scanner writes them; keeping both in the scanner would have meant the
  panel importing the scanner while the scanner imports the panel.
- Which columns of the protocol's run table are real fields is read from
  that page's own run annotator, not guessed from the headers — so
  `Molecules` and `Plates`, which are row counts, drop out on their own
  rather than by a hand-maintained blocklist.

---

## [13.3.0] — 2026-08-17

### Added
- **Run definition templates.** A bar above a run's *Run Definition* card
  saves the values it already holds under a name, and replays them into the
  next run — `chrome.storage.local`, up to 50, same storage split as the
  control-layout presets (`shared/run-form-templates.js` is DOM-free so the
  options page could list them later).
- **Saving picks the fields.** Everything with a value is listed with its
  value; fields that belong to one run rather than to the method (*Run
  Date*, *Person*) start unticked, and a `File` cannot be ticked at all —
  an uploaded file lives on CDD's server and no remembered string brings it
  back.
- **Filling never overwrites silently.** Empty fields are written straight
  away; a field already holding something *different* is left alone and
  listed as `current → template`, with a button per row and a *use all*.
  Identical values, fields this form does not render, and non-replayable
  kinds are reported as skipped. **CDD's Save is never pressed** — the form
  is loaded and handed back for review, which is also why this is safe on a
  run somebody already started.
- **Copy / Paste for the one-off case**, when a saved template is more
  ceremony than the job needs. *Copy* puts the method fields on the
  clipboard as `name<TAB>value` lines — tab-separated so the block pastes
  into a spreadsheet, gets edited there and comes back unchanged. *Paste*
  is **one click**: it writes what Copy last put down and **overwrites**,
  deliberately, reporting every field it changed as `old → new`. Lines that
  went out to a spreadsheet and were edited there come back through a box
  behind the *paste edited lines* link.
- **Reading works anywhere, writing waits for the editor.** *Save* and
  *Copy* work from the read-only view — that is where you are when you
  decide to reuse a definition. *Fill* and *Paste* stay disabled until
  **Edit run definition** is open: a button that silently opened the editor
  would leave the run in an editable, unsaved state nobody asked for.
- **Run definition values are click-to-copy** outside edit mode, the same as
  the fields on batches, samples and entities. In edit mode those cells hold
  form controls, and the existing interactive-content guard leaves them —
  and the batch links — alone.

### Technical
- Copy writes its text twice: to the system clipboard, and to a small stash
  in `chrome.storage.local`. Reading the system clipboard back would need
  the `clipboardRead` permission, which reads as "read data you copy and
  paste" and would make every installed copy ask for consent again on
  update — a one-click Paste is not worth that.
- The two writing buttons are re-enabled from the discovery scan, which
  already runs on every mutation batch, so the bar follows the form in and
  out of edit mode without this feature tracking any state of its own.
- The run definition's `td` cells got their own container/selector pair in
  `copyable-fields.js` rather than a bare `td` added to the shared list,
  which would have made every table cell on the molecule pages copyable.
- A template field carries BOTH `defId` (CDD's `run_field_definition_id`,
  exact within a protocol) and `name` (portable to a different protocol
  rendering the same form). The fill tries the id, then the name, so neither
  case has to be known in advance. No CDD row id is stored, so a template
  can never carry a stale reference into a run it does not belong to.
- The bar is inserted as a **sibling** of `div.protocolAnnotator`, never
  inside it: the annotator is a React root that re-renders wholesale on
  edit/cancel, and a node of ours among its children would be destroyed on
  the next render — or make React throw while removing children it does not
  own. Stale bars are swept the same way the control-layout toolbar sweeps
  its own.
- `react_props` is a ~400 kB JSON string and the scan runs on every mutation
  batch, so it is parsed only when a bar is actually missing.
- The `BatchLink` picker needed three separate concessions, each found the
  hard way against the live form: it **ignores input on an unfocused box**,
  it treats a `change` event as a commit and **discards the typed text**
  (so its writes send `input` only), and it wants to be **clicked open**
  first. Its results are a remote search portaled to `<body>`.
- A `BatchLink` is typed straight OVER its current value and never cleared
  first — clearing would leave a moment holding nothing, and a search that
  then found no match would make that moment permanent. On failure only the
  display text is put back; CDD's committed selection is never touched.
- Every multi-field write runs in SEQUENCE. A BatchLink drives CDD's shared
  search picker, so two at once would type into each other's dropdown.

---

## [13.2.0] — 2026-08-17

### Added
- **The value memory now remembers a batch's solvent too.** `solvent` joins
  `density`, `purity` and `concentration` in `VALUE_FIELDS`, captured by the
  same rule as the rest: the sample record's own *Solvent* field wins and
  frees the slot, otherwise the one picked in the table is kept. The table
  value comes from `row.solvent.name` — the solvent of a solution row is a
  nested row object, never a member of `stoichiometryTable.rows`, so
  `sample-data.js` now resolves it into `tableSolvent` (the same shape
  `print-data.js` has read since 12.8.6).
- **A concentration fill picks the solvent on the way.** `Make solution`
  creates the solution *and* an empty solvent row; filling the concentration
  now goes on to pick the remembered solvent in that row, so one click
  produces a complete stock solution. The button says which solvent it will
  use — *Fill remembered concentration (0.4 mol/L in ethanol) into table*.
  The solvent is best-effort: the concentration is already written, so a
  solvent the picker refuses outright comes back as a note on a successful
  fill, never as a failure.
- **Any string works as a solvent, not just CDD's list.** A remembered
  solvent is matched against the 38 built-in entries first — those carry
  CAS-RN, FW, density and boiling point — and anything else is set as free
  text through the picker's `Create "…"` entry, exactly as a chemist typing
  "EtOAc/Hexane 1:1" would. That names the solvent on that row only; the
  vault's solvent list is never added to.
- **A solvent fill of its own**, offered when the row already *is* a solution
  (it has a concentration) but no solvent was ever picked — the state CDD
  labels *Solvent: Required*. A row that is not a solution gets no such
  offer: turning it into one is the concentration fill's job.
- The settings page lists the remembered solvent next to the density, purity
  and concentration columns.

### Technical
- `row-fill.js` gained the first fill that drives a **dropdown** rather than a
  text field. The solvent of a solution row is its own `<tr>` directly under
  it (`data-autotest-id="stoichiometry-table-solutionSolvent"`, no row
  number); its picker filters CDD's 38 built-in solvents as you type and
  lists them all when the box is empty. The fill types the remembered name
  first and falls back to the full list — in that order, because React
  ignores an input event that does not change the value and the box already
  starts empty.
- The list search and the free-text `Create "…"` entry are looked up
  separately — the list by `solvent-…` autotest id, `Create` by its own
  label with the quoted text checked against what was typed. CDD offers
  `Create` alongside real matches, so trying the list first is what keeps
  "ethanol" from being created as text next to the real Ethanol entry.
- Picker labels and stored names disagree by design: the list says
  *Ethanol (EtOH)*, the payload says *ethanol*. A match is tried against the
  whole label, the label without its trailing parenthesis, and each
  comma-separated abbreviation inside it — so *ethanol*, *EtOH*, *DMSO* and
  *dichloromethane* all resolve. Confirmation compares the stripped strings,
  never numerically: `2,2,2-Trifluoroethanol` parses as a number.

---

## [13.1.1] — 2026-08-12

### Added
- **Ctrl+click a section header to copy the whole block.** The search results
  thead has a grouping row above the column labels — `Properties`
  (`colSpan` 30) and `Batch Fields` (`colSpan` 5) on a 37-column table.
  `findColumnSpan()` now returns the cell's whole span instead of a single
  index, so clicking a section copies every column under it: tab-separated
  (which is what a spreadsheet splits into columns) and led by the leaf labels,
  since 30 unlabelled property columns would be unreadable. A single column is
  unchanged — still pure data with no heading, so a list of IDs pastes clean.

### Fixed
- **13.1.0 swallowed Ctrl+clicks on the search results toolbar.** That toolbar
  (`N Selected: Launch Visualization · Export · Add to collection · Save this
  search …`) lives inside the `thead` as one full-width `th`, so the handler
  treated it as a column header: it called `preventDefault()` and
  `stopImmediatePropagation()`, and the button did nothing. The column span is
  now resolved **before** the event is swallowed, and a header cell is skipped
  when it spans the entire table or contains a `button` / `input` / `select` /
  `textarea` — those clicks reach CDD untouched.

---

## [13.1.0] — 2026-08-12

### Added
- **Ctrl+click a search results column header to copy the whole column.** New
  `src/content/features/ui-fixes/search-column-copy.js`: Ctrl+click (Cmd+click
  on macOS) any header of `table.search_results_table` and every value in that
  column goes to the clipboard, one per line, ready to paste into Excel. The
  copied cells flash green and a toast reports how many rows were taken.
  - **The column cannot be read with `row.cells[n]`.** CDD merges the select
    and molecule columns across all of a molecule's batches via `rowSpan` — in
    the test vault one molecule spans **828** rows — so only the first row of
    each molecule has 7 cells and every continuation row has 5. `cellIndex`
    and the visual column therefore drift apart after the first molecule, and
    a naive read returns the Owner where Batch Name was asked for. Both the
    header and the body are mapped onto a real grid (`buildGrid()`) that
    repeats each cell across every slot its colspan/rowspan covers.
  - Values are **row-aligned**: a merged cell repeats down its rows, so every
    column yields the same line count (933 in the test search) and two copied
    columns line up when pasted side by side.
  - `readCellText()` prefers the single `a[href*="/molecules/"]` in a cell, so
    the Molecule column copies as `TEST-0260386` rather than
    `TEST-0260386 ITR Sandbox` — its raw text also carries the project chips.
  - Newlines inside a cell are collapsed to spaces; a cell wrapping onto two
    lines would otherwise shift every later value out of step.
  - The listener is delegated on `documentElement` in the **capture** phase:
    the headers are `<a>` links that also carry CDD's sort handler, so without
    intercepting first, the copy would re-sort the table or open the search in
    a new tab.

---

## [13.0.1] — 2026-08-12

### Changed
- **The heat map well balloon is 1.4× wider, so its rows stop wrapping.** CDD
  sizes `#balloon` to its own content, which left the `.details-popup` body
  around 140 px wide. Once the configurable batch rows (12.8.0+) were added,
  almost every line wrapped onto a second row — even short ones like
  `Batch name: 001`. New `widenBalloon()` in
  `heat-map-well-fields.js` multiplies the width CDD picked by
  `BALLOON_WIDTH_FACTOR = 1.4`; measured on a live popup that takes the usable
  text column from 136 px to **223 px** (+64 %, since the fixed padding no
  longer eats a proportional share). CDD's own `max-width: 600px` still caps
  the result.
  - Only `#balloon` gets the new width: `#contents` carries the visible box
    (background + border) and has no width of its own, so it follows, while
    the `#topRight` / `#bottomRight` / `#bottomLeft` siblings turned out to be
    fully transparent skin remnants — no background, no border — so their
    stale geometry needs no patching.
  - The guard sits on `.details-popup`, which CDD rebuilds for every well;
    `#balloon` is a single reused element, so a flag there would only widen
    the first popup, and re-running on it would compound 1.4× each time.
  - Applied before the extra rows are inserted, so they lay out at the final
    width, and whether or not any fields are configured — CDD's own rows wrap
    too. A balloon near the right edge of the window is nudged left, since CDD
    placed it while it was still narrow.

---

## [13.0.0] — 2026-08-12

### Added
- **Rectangle selection and saved layouts for CDD's control-layout editor.**
  Editing a control layout (`Run Details` → *Control Layouts* → *Edit this
  layout*, for the 96/384/1536-well run defaults and for plate-specific
  layouts) meant clicking every well individually and cycling it through
  *empty → positive → negative → reference* until it landed on the state you
  wanted. Marking a 1536-well plate that way is thousands of clicks. Two
  toolbars now sit above every layout editor:
  - **Paint wells** — arm *Positive control*, *Negative control*,
    *Reference molecule* or *Clear*, then **drag a rectangle** across the
    grid. Every well inside the band takes the armed state live, and the band
    follows the pointer in all four directions; shrinking it restores the
    wells it no longer covers to exactly the state they had. A row or column
    header fills that whole line, the blank corner header fills the plate,
    and shift+click extends a rectangle from the last well painted. Clicking
    the armed button again disarms it and hands the grid straight back to
    CDD.
  - **Saved N-well layouts** — name the current grid, reload it later, delete
    it. Presets live in `chrome.storage.local` under
    `cddControlLayoutPresets`, keyed by the grid's own geometry (`8x12`,
    `16x24`, `32x48`), so a 96-well layout cannot be loaded into a 384-well
    plate by construction rather than by a runtime check. A row is stored as
    one character per well (`.`/`+`/`-`/`#`), keeping a 1536-well preset at
    roughly 1.5 kB. Loading only fills the grid — CDD's own **Save changes**
    is still what writes it to the vault, and the status line says so.

  New `src/shared/control-layout-presets.js` (storage, DOM-free) and
  `src/content/features/control-layout/` (`layout-grid.js` — every selector
  and the read/write of a well's hidden `control_layout[control_states][r][c]`
  input; `painter.js` — the rubber band; `toolbar.js` — the two bars;
  `styles.js`; `init.js` — discovery).

  Notes on how it stays out of CDD's way:
  - Wells are set through the hidden input CDD itself submits, never through
    the class that paints them, so what gets POSTed is exactly what is on
    screen.
  - CDD delegates `click` for `.well-control-cell`, `.well-row-header` and
    `.well-column-header` from `document`. The painter listens in the
    **capture** phase on the table, so while a brush is armed the native
    per-well cycle never fires; with no brush armed the feature adds no
    listeners' worth of behaviour at all.
  - Discovery is by DOM shape — a `table.plateLayout` holding wells with a
    `control_layout[control_states]` input — not by URL, so plate-specific
    layouts and any other page using the same editor are covered.
  - Reopening a layout editor is hostile to anything the extension puts inside
    CDD's `<form>`, in two different ways, so every scan sweeps before it
    attaches. First, CDD swaps the `<table>` while keeping the form, orphaning
    the toolbar next to it — untreated, *Edit → cancel → Edit* stacked a
    second and third **Paint wells** bar. Second, a section restored after a
    cancel is re-parsed from serialized HTML, which **clones** the toolbar:
    identical markup, no event listeners, so every button is inert while
    looking perfectly normal (pressing CDD's Save and reopening appeared to
    "fix" it, because that path fetches the form from the server without a
    toolbar in it). A toolbar therefore counts as live only if this instance
    built it — tracked in a module-level `WeakSet` of toolbar nodes — not
    merely because one is present. Replacing a toolbar we did not build is
    capped per grid (`MAX_FOREIGN_REPLACEMENTS`), so a second installed copy
    of the extension cannot end up trading toolbars with the first forever.
  - The bars use the `hidden` attribute to swap the preset row for the
    "Save as" row, and the stylesheet re-asserts `[hidden] { display: none }`
    at class specificity: the bars' own `display: flex` rule would otherwise
    outrank the UA default and leave both rows on screen permanently, Cancel
    included.

---

## [12.8.8] — 2026-08-12

### Reverted
- **12.8.7's `clampPanelIntoView()` is gone.** Pulling the panel back inside
  the window on every `resize` meant it moved on its own while you worked:
  it drifted away from wherever you had deliberately dragged it each time the
  window changed size, which is worse than the problem it solved.
  `sample-panel.js` is back to its 12.8.6 state — the panel is dragged by its
  header, `left`/`top` are saved to `localStorage` on mouse-up and restored
  verbatim, and nothing repositions it behind your back.
  - The original trap therefore stands: a position picked on a wide monitor
    can leave the panel off-screen in a much narrower window, recoverable by
    clearing `cdd-stoich-panel-state` in localStorage. A clamp applied **only
    when the panel is created** would close that hole without any
    move-while-you-work behaviour, should it ever become a nuisance.
- Panel collapse state was never part of this and is untouched: it is
  remembered as it always has been — `savePanelState({ collapsed })` on
  toggle (`sample-panel.js:543`), read back in `ensurePanel()`
  (`sample-panel.js:210`).

---

## [12.8.7] — 2026-08-12

### Fixed
- **The CDD Samples panel could go missing after the browser window was
  made smaller.** `makePanelDraggable()` clamps the panel to the viewport
  while it is being dragged, but `ensurePanel()` restored the position saved
  in `localStorage` (`cdd-stoich-panel-state`) verbatim. A panel dragged to
  `left: 2389px` on a wide monitor therefore reappeared at 2389 px in a
  1537 px-wide window — entirely off-screen, and unreachable, since the only
  way to move it is to drag its header. It looked exactly like the panel had
  failed to load, even though it was in the DOM and fully populated. New
  `clampPanelIntoView()` pulls it back inside the window on creation and on
  every `resize`, then persists the correction so the next load starts from a
  reachable spot. A panel taller than the window keeps at least its header —
  and with it the drag handle, Refresh/Print/CSV and the collapse button — on
  screen.

---

## [12.8.6] — 2026-08-12

### Fixed
- **The printed stoichiometry sheet dropped the solvent of every solution
  row.** A reagent used as a stock solution (`rowType === "solution"`, e.g.
  *N-methyl(3-bromo-2-nitrophenyl)amine* in benzene) keeps its solvent
  **nested** under `row.solvent` — a complete row object of its own with
  `role === "solutionSolvent"` — instead of as a member of
  `stoichiometryTable.rows`. `extractRows()` only mapped the top-level array,
  so the solvent never reached the content script and the sheet printed the
  reagent as if it were neat material. `resolveSolventRow()`
  (`src/inject/parsers/print-data.js`) now resolves the nested row one level
  deep, and `renderSolventRowHtml()`
  (`src/content/features/print-buttons.js`) prints it as an indented
  **Solvent** sub-row directly under its parent — name, CAS-RN, FW, density,
  boiling point, mass, volume and mole — mirroring CDD's own on-screen
  layout. A solution whose solvent has no molecule picked yet still prints,
  as `Solvent: not specified`, with whatever volume was typed.
  - `extractRows()` passed `Array.prototype.map`'s index straight into the
    new recursion-depth parameter; it now maps through an arrow so every row
    is resolved at depth 0.

### Added
- **Concentration and reaction molarity on the printed sheet.** Solution rows
  print `Concentration:` in the Properties column and solvent rows print
  `Reaction molarity:` in the Calculation column. Both come from plain
  payload numbers that CDD always keeps in mol/L (`row.concentration`,
  `row.molarity`); `formatMolarity()` keeps that unit and trims trailing
  zeros so the sheet reads exactly like the table on screen
  (`0.6 mol/L`, not `600.00 mmol/L`).

---

## [12.8.5] — 2026-08-09

### Fixed
- **Plate map CSV export left Batch ID/Sample ID unsplit for mixed
  alphanumeric sample codes.** `splitBatchAndSample()` accepted a sample
  code only if it matched `^[A-Za-z]+\d+$` — letters, then digits, and
  nothing else. Real codes interleave the two, so
  `I88-SM-0060050-005-I88S034537` failed the test: the whole name landed
  in **Batch ID** and **Sample ID** came out empty. The test is now simply
  "the last dash-segment starts with a letter", which is what distinguishes
  a sample code from a batch's trailing `-001`. Batch-only ids
  (`PHA-0334442-001`) still stay unsplit, and `S003559` / `SM003035`
  behave exactly as before.

---

## [12.8.4] — 2026-08-07

### Changed
- **Heat-map tooltip default is now EMPTY (reverts 12.8.3's default).**
  No preset rows: the popup shows nothing extra until the user picks
  fields in the options card — discovery fills "Available", choosing is
  deliberate (same philosophy as prefix colours). `DEFAULT_HEAT_MAP_FIELDS`
  is gone; an empty selection is simply "off".

---

## [12.8.3] — 2026-08-07

### Fixed
- **Heat-map tooltip defaults could vanish.** An empty selection array in
  storage (left behind by the 12.8.0 free-text card) made the options list
  start with nothing selected and the popup show no extra rows.
  `sanitizeHeatMapFields` now treats anything that cleans up to zero
  labels as "unset" and returns the defaults (Synonyms, Internal ID), on
  read AND write — so the defaults can never silently disappear; removing
  every row in the options card brings them back. The options page also
  no longer repaints from a discovery event before the initial selection
  has loaded.

---

## [12.8.2] — 2026-08-07

### Changed
- **Heat-map tooltip rows are now user-ordered.** The options card shows
  the chosen rows as a reorderable list (▲/▼ arrows, ✕ to remove) — the
  popup renders them in exactly that order, all in the block under the
  molecule link. The synonym is no longer pinned to the bottom: "Synonyms"
  sits in the same ordered list as the batch fields, and unchosen fields
  (Synonyms included) wait under "Available". The stored selection array
  is unchanged in shape — it was always ordered; the UI just finally
  exposes the order.

---

## [12.8.1] — 2026-08-07

### Changed
- **Heat-map tooltip settings are now checkboxes, not a text box.** The
  content script records every batch field definition it parses off a
  molecule page (`recordHeatMapFieldDefs` in `shared/heat-map-fields.js`,
  fed from `api/batch-fields.js` — the blank new-batch form counts too, so
  discovery works before any batch is saved). The "Heat map tooltip"
  options card lists the discovered fields in the vault's own
  `display_order` with a built-in "Synonyms" entry on top; ticking builds
  the same ordered label array as before, so stored selections carry over.
- **Batch fields moved to the top of the popup.** Rows like Internal ID
  now sit directly under the molecule link, before the structure image;
  the synonym row (first synonym only) stays at the bottom of the readout
  list where a long IUPAC name doesn't push the structure around.
- `extractSynonym` now converts `<br>` separators to ", " before reading,
  so multi-line synonym lists can't concatenate into one string.

---

## [12.8.0] — 2026-08-07

### Added
- **Configurable batch fields in the heat-map well tooltip.** On run heat
  maps (`/vaults/<v>/runs/<r>/heat_maps/<p>`), CDD's native hover popup on
  a well gains extra rows: by default the molecule's **Synonyms** and the
  batch's **Internal ID**, configurable as a one-label-per-line list in the
  new "Heat map tooltip" options card. Labels match the vault's batch field
  names ignoring case and `*` markers; the special label `Synonyms` shows
  the molecule synonym; clearing the list disables the feature. Data is
  parsed from the molecule page's `RegistrationFormRenderer` `react_props`
  (`api/batch-fields.js`, one cached fetch per molecule per session) with
  neighbour-well prefetch driven by CDD's inline
  `CDD.HeatMap.wellDetails` data. New shared config module
  `shared/heat-map-fields.js`; `extractSynonym` is now exported from
  `api/molecule-image.js`.

---

## [12.7.0] — 2026-08-07

### Added
- **Plate Map CSV export.** Plate pages (`/vaults/<v>/plates/<p>`) get an
  "Export Plate Map (CSV)" link in the Plate Details / Projects / Plate Map
  tab bar. One click downloads a CSV with one row per occupied well:
  `Barcode, Well, Name, Batch ID, Sample ID`. The barcode column uses the
  plate's barcode field when the vault shows one and falls back to the
  plate name; wells are read straight from the rendered `.plateLayout`
  grid, so the export is instant (no extra requests). The Batch ID /
  Sample ID split (last letter-led dash-segment = sample code) lives in
  the shared `splitBatchAndSample()` in `shared/prefix-colors.js`, next to
  the existing prefix parsing.

---

## [12.6.2] — 2026-08-07

### Added
- **39 more no-sample quotes.** The pool on batch-only cards grows from 35
  to 74 — detective stories, wildlife documentaries, office life and more
  short jabs. Same deterministic per-card-per-day rotation.

---

## [12.6.1] — 2026-08-07

### Added
- **17 new no-sample quotes.** The educational-quote pool on batch-only
  cards (introduced in 12.2.3) grows from 18 to 35 entries — more lab
  humor, audit jokes, and gentle mockery in the same spirit. Rotation
  stays deterministic per card per day.

---

## [12.6.0] — 2026-08-07

### Added
- **Products in the panel and print (optional).** A Panel-fields checkbox
  (default off) renders each reaction's product rows as PRODUCT-badged
  cards with the same configurable fields as reagents, adds a Products
  section to the per-reaction print sheet and a Type column to the panel
  print table. Products are display-only: no fill buttons, no remembered
  values, no metafield fetches. The parsers now emit product rows (with
  `isProduct`) and all gating happens content-side.
- **Two purity thresholds** (both default 93 %, own settings): purity fill
  offers appear only at or below the fill threshold — a batch purity above
  it stays authoritative and never falls through to a remembered value —
  and the ⚠ LOW PURITY badge follows the warning threshold instead of a
  hardcoded 93.
- **CSV export of the panel table.** A CSV button next to Print downloads
  the same rows and columns in the English CSV convention (comma
  separator, dot decimals, RFC 4180 quoting) with a UTF-8 BOM so Excel
  reads diacritics correctly.

### Fixed
- **The equivalent restore after a purity fill could be skipped silently.**
  Waits were wall-clock bound and Chrome throttles background-tab timers to
  roughly one tick per minute, so the 3 s deadline expired before the
  second poll and the "did the equivalent change?" wait gave up. Waits now
  count poll attempts (with a generous hard cap), the purity fill decides
  on the current equivalent rather than on whether the wait observed the
  change, and it verifies the restored value at the end — reporting loudly
  when it still differs. Fill all warns when the tab is in the background.
- Write verification compares the field's own value (numeric,
  unit-tolerant) instead of substring-matching the whole row text, where a
  value like "1" matched almost any row.

## [12.5.0] — 2026-08-07

### Added
- **Remembered purity & concentration.** The per-batch memory
  (`cddDensityMemoryV1`) now holds density, purity and concentration
  (+units) in one entry per batch. Same contract as density: the
  authoritative source — batch field for purity/density, sample field for
  concentration — always wins and clears the remembered copy; typed values
  are captured passively from the payloads CDD sends on autosave. Typed
  purity is read from the row-level fraction (1 = CDD's untyped 100 %
  default), typed concentration from the row-level mol/L number. Cards
  offer up to three fill buttons; one shared amber notice marks
  memory-sourced values. The purity fill snapshots the row's Equivalent and
  writes it back after CDD's recalculation; the concentration fill clicks
  "Make solution" first when the row isn't a solution yet. The options card
  became **Remembered batch values** (two grid columns wide) with
  per-field columns.
- **"⤵ Fill all missing values (N)" panel button.** One deliberate click
  runs every offer the cards show, sequentially, with progress in the
  button label and failures in the status line. Keep the tab visible while
  it runs — background tabs are timer-throttled by Chrome.
- **Experimental auto-fill (options checkbox, default off).** When
  enabled, the extension automatically fills values — but ONLY into rows
  added while you work on the page. Rows that existed when the entry
  loaded are never touched automatically (a ~5 s baseline window after
  load registers them; URL changes reset it); the card buttons and Fill
  all remain the conscious path for those.

### Fixed
- **Fills now target the exact table row, keyed by its printed number.**
  The table renders rows grouped by role (reactants → agents → products;
  parallel rows are lettered), not in payload order — and in edit mode
  every row renders the edit labels, so name- or label-based matching
  cannot tell duplicates apart. All fill steps (field link, popup,
  verification, Make solution, Equivalent snapshot) now address the one
  row whose first cell prints the sample's display number, which makes
  fills reliable when the same batch sits in a reaction twice.
- Sample-carrying cards can fill again: their row is found via the
  composed molecule-batch name (the table never shows the sample name).
- Density offers no longer linger on rows whose density lives outside
  `userInput` (molecule-derived or moved by CDD); only genuinely typed
  densities are remembered.
- Ended a panel redraw loop (and the visibly shuffling NO SAMPLE quotes):
  a batch's stored label is written once instead of ping-ponging between
  the display names of its rows, and quotes are now seeded per batch and
  day instead of re-randomized on every render.
- Orphaned content scripts (extension reloaded while a CDD tab stayed
  open) no longer throw "Extension context invalidated" from storage
  writes.

## [12.4.0] — 2026-08-07

### Added
- **Remembered densities.** When you type a density into a stoichiometry row
  whose registered batch has none, the extension remembers it (up to 100,
  keyed by molecule batch id in `chrome.storage.local`, LRU-evicted) and
  offers a one-click **⤵ Fill remembered density** wherever that batch
  appears again without one — with an amber nudge to save the value on the
  batch record itself, which always takes precedence and removes the
  remembered copy on the next parse. Capture is passive (reads
  `userInput.density` from the payloads CDD already sends on autosave; no
  DOM watching) and, for batch-only rows, waits for batch-field enrichment
  so a density that lives on the batch is never mistaken for a user value.
  A new options-page card **Remembered densities** lists the entries
  (name, value, saved date, `N / 100` counter) with per-row forget and
  Clear all; edits propagate live to open ELN tabs via
  `chrome.storage.onChanged`. New shared module
  `src/shared/density-memory.js`; `fillDensityIntoTable()` now takes the
  value to write as an explicit parameter.

### Fixed
- Batch-field enrichment now marks a batch-only row as enriched even when
  the molecule page has no field values for that batch — previously such a
  row could never have its typed density remembered.

## [12.3.0] — 2026-08-06

### Added
- **"Fill density into table" button on batch-only cards.** When the
  registered batch knows a density (from the batch-field enrichment) that the
  stoichiometry row is missing (`userInput.density` empty — now passed
  through as `tableDensity`), the card offers a one-click fill. A new module
  (`content/features/density-fill.js`) replays the user's own editing
  gestures: click the row (the table flips to edit mode), click the row's
  `Density: Optional/Required` link, set the popup input natively (React
  value-tracker aware) and press Enter — so CDD itself recalculates volume,
  autosaves and keeps its undo history. Every step re-verifies the DOM it
  expects and aborts cleanly with a reason on the button when CDD's markup
  changed; the worst case writes nothing. Deliberately button-triggered only
  (one click = one write to a scientific record); automatic filling is a
  possible later step.
  - Hardened against two live-found traps: the density popup's input only
    sometimes carries `placeholder="Density"` (the popup's `Density [g/cm3]`
    label is the reliable marker), and the trigger click itself — being
    outside the table — would bubble to CDD's outside-click handler and
    instantly close the edit mode it had just opened, so the button stops
    propagation and defers the sequence until the click has fully settled.

## [12.2.3] — 2026-08-06

### Changed
- **Batch-only cards now educate — loudly and at random.** The grey
  BATCH ONLY badge became an amber **⚠ NO SAMPLE** badge (tooltip: creating a
  sample is the right way — it tracks location, amount and depletion), and
  every batch-only card closes with a randomly picked one-liner from an
  18-quote pool — from the factual ("This purity is from registration day,
  not from the bottle on your shelf.") through "Schrödinger's reagent: both
  full and empty until someone makes a sample." to "No sample means the
  amount is vibes-based." A fresh quote on every render keeps the nudge
  readable instead of letting it fade into wallpaper. Quote text is 12px
  italic amber so it can actually be read.

## [12.2.2] — 2026-08-06

### Fixed
- **Print sheets and the CDD samples panel pair each reaction with its own
  stoichiometry table again after reactions are reordered in an entry.** The
  parsers read reactions from `eln_entry.feature_map`, whose keys are numeric
  feature ids — and JavaScript iterates numeric object keys in ascending order,
  i.e. creation order. The reaction scheme image and the print buttons, by
  contrast, follow the on-screen DOM order. As long as reactions were never
  moved the two orders coincided, but after dragging a reaction elsewhere in
  the entry (or duplicating entries) the printed sheet showed the correct
  scheme with another reaction's reagent table, and the samples panel grouped
  rows under the wrong "Reaction N". `getReactionFeatures()`
  (`inject/parsers/common.js`) now reads the true display order from
  `eln_entry.body` — the serialized editor document, whose `reaction` nodes
  carry `data.feature_id` in document order — and sorts the features by it.
  Features absent from the body (or a missing/unparsable body) fall back to
  the previous id order. Print, depleted-marker and samples-panel extractors
  all share this helper, so one sort fixes them all.

## [12.2.1] — 2026-08-06

### Added
- **The CDD Samples panel now shows cards for batches without an inventory
  sample.** Stoichiometry rows that reference a registered batch (e.g.
  `RGT-0001620-001`) but no sample used to be skipped entirely, because CDD's
  `eln_entry` JSON only ships batch metafields alongside a sample. Now:
  - the inject parser (`inject/parsers/sample-data.js`) keeps sample-less rows
    that carry a batch (products excluded — their batches are synthesis
    targets with no QC metadata) and flags every sample with `hasSample`;
  - card names compose the batch identifier the way CDD displays it
    (`RGT-0001620` + `001` → `RGT-0001620-001`);
  - a new content module (`content/features/batch-field-enrichment.js`)
    fetches the batch's molecule page (one GET per molecule, promise-cached;
    the ELN-vault URL redirects to the molecule's home vault and fetch follows
    it), parses the `RegistrationFormRenderer` `react_props` embedded in the
    HTML, joins `batch_field_definitions` with the lot's values and merges
    Purity, Density, Vendor ID, Internal ID plus all custom batch fields into
    the card before re-rendering;
  - batch-only cards wear a grey **BATCH ONLY** badge so it's obvious why
    sample-side fields (Location, Concentration…) are absent.

## [12.2.0] — 2026-08-06

### Changed
- **The stoichiometry print sheet labels bulk-reaction rows A, B, C… like CDD
  does.** Parallel ("bulk") reactions store their variable reagent/product rows
  with roles `parallelReactant`/`parallelProduct`, joined by a
  `parallelReactionsPairId`; CDD's own table shows each pair under a letter in
  its "Reagents and products" section, but our PDF report numbered every row
  1–N. The print-data extractor (`inject/parsers/print-data.js`) now passes
  each row's `role` and pair id through, and the sheet builder
  (`content/features/print-buttons.js`) assigns letters per pair in order of
  first appearance (A…Z, then AA, AB…). Plain rows keep their 1..N numbering,
  so reports for ordinary reactions are unchanged.
- **Each pair prints as its own bordered block, mirroring CDD's "Reagents and
  products" section.** Instead of interleaving lettered rows into the main
  table (A, A, B, B…), the sheet now renders the fixed rows first and then a
  "Reagents and products" section where every pair is a rounded, bordered
  block: the letter sits in a shaded band on the left spanning both rows, and
  each row carries a small VARIABLE REAGENT / PRODUCT tag above its name. Pair
  blocks avoid page breaks inside themselves.

### Fixed
- **No more "Extension context invalidated" console errors after reloading the
  extension.** When the (unpacked) extension is reloaded while a CDD tab is
  open, the tab's orphaned content script loses its `chrome.storage` bridge and
  the panel's settings/custom-field writes threw uncaught promise errors. Both
  storage writers in `shared/sample-panel-fields.js` now swallow that failure —
  the fresh content script takes over on the next page refresh anyway.

## [12.1.4] — 2026-08-06

### Removed
- **Filter default operator** (`ui-fixes/filter-default.js`). The feature
  auto-selected the second filter operator (e.g. "Has") instead of "Any value"
  when a filter was added in ELN or Inventory. CDD now does this natively, so
  the whole feature — its `MutationObserver`, synthetic-click dropdown driving
  and chained timeouts — was deleted (it was also the most timing-/DOM-fragile
  code in the extension). One less permanent page observer.

## [12.1.3] — 2026-07-15

### Fixed
- **Firefox: the field picker's columns get an explicit pixel height when the
  panel overflows.** The 12.1.2 grid-row fix was not enough in Gecko: a column
  flex container sized only by `max-height` does not reliably re-flex its
  children against the clamped height, so long columns still scrolled against
  their unclamped content height and the list tail stayed out of reach. The
  shared picker (`ui-fixes/field-picker-core.js`) now runs `syncColumnsHeight()`
  on open, resize and after every search keystroke: when the panel content
  overflows its capped box, the columns grid receives an explicit pixel height
  (panel client height minus the search row); otherwise it stays `auto`. In
  Chromium the overflow never materialises and behaviour is pixel-identical.
- **The Search-page Keywords picker no longer fights its own scroll.** Its
  adapter (`ui-fixes/keywords-field-picker.js`) never used the shared
  `positionPanel`, so the explicit column height never reached it — and its
  window-level capture scroll listener treated scrolls *inside* the picker as
  page scrolls: every wheel tick re-ran `positionHost`, whose uncapped
  measurement pass momentarily removed the columns' overflow and clamped the
  very `scrollTop` the user was advancing (the thumb jittered near the top).
  `onReflow` now ignores scroll events originating inside the host,
  `positionHost` preserves the column bodies' scroll positions across its
  measurement pass and calls `syncColumnsHeight` after applying the final cap,
  and `syncColumnsHeight` itself preserves scroller positions so no caller can
  snap a mid-scroll list back to the top.

## [12.1.2] — 2026-07-14

### Fixed
- **Firefox: the field picker's columns now scroll all the way to the bottom.**
  The shared picker's columns grid (`ui-fixes/field-picker-core.js`) declared
  `grid-template-columns` but left its single row implicit (`auto`), so the row
  sized to the tallest column's content instead of the panel's capped height and
  the per-column scrollers never received a constrained height. Firefox follows
  grid track sizing strictly, so the tail of the Entity/Batch columns was
  clipped beyond the reach of the scrollbar; Chromium re-constrains stretched
  items in a lone `auto` row against the container, which masked the bug. The
  row is now an explicit `minmax(0, 1fr)` (reset to content-sized rows in the
  ≤900px layout, where the grid itself is the scroller). Also: the panel is
  capped at `min(70vh, 640px)`, the column scrollers reserve a stable
  scrollbar gutter, and the list's bottom padding grew to 10px so the last item
  never sits flush against the clip edge. Applies to both the Inventory filter
  picker and the Search-page Keywords picker, in every browser.

## [12.1.1] — 2026-07-14

### Fixed
- **Features no longer die after in-app (Turbo) navigation.** CDD navigates
  between pages by swapping the whole `<body>` element (Turbo), which silently
  disconnects any `MutationObserver` attached to the old body — so features like
  the Inventory filter operator default (`ui-fixes/filter-default.js`) and the
  filter field picker only worked after a hard refresh of the page, not when the
  user browsed to Inventory from elsewhere in the app. All 14 remaining
  body-attached observers (filter default, filter field picker, Column Manager,
  copyable fields, consumed-batches collapse, location picker resize, options
  menu link, registration form default, registration project mirror, slurp type
  default, dose-response override, ELN title, file-dialog watcher, Ketcher
  overlay watcher) now observe `document.documentElement` instead — the same
  pattern the newer inventory features (`inventory-grid-colors`,
  `plate-list-*`) already used, since `<html>` survives the body swap and
  `subtree: true` covers everything below it. No behaviour change beyond the
  observers staying alive across navigations.

## [12.1.0] — 2026-07-14

### Added
- **A structured field picker for the Search page's "Keywords" selector.** The
  Keywords field selector is a plain native `<select>` that stacks the General
  choices, every Entity field and every Batch field into one long, narrow OS
  dropdown. A new content-script feature (`ui-fixes/keywords-field-picker.js`)
  suppresses the native dropdown (pointer **and** keyboard, including type-ahead)
  and opens the same wide, searchable, multi-column popover already used by the
  Inventory filter — one column per category, each headed and scrolled on its
  own, with the relevance-ranked (exact › prefix › whole-word › substring),
  case- and accent-insensitive search that hides non-matches and highlights the
  matched slice. Delegated on `document`, so the selectors CDD clones in via
  "Add a term" are covered automatically.
  - **Categories are derived from the option list itself**, in source order: a
    "General" column for the leading standalone options, then one column per
    `<Object> Fields` heading the vault actually emits (Entity + Batch today;
    Sample/Event appear automatically where present). Empty categories are never
    rendered.
  - **The `Entity Fields` / `Batch Fields` headings stay selectable.** They are
    real options in CDD's native list (each with its own value — a "whole
    object" search scope), so besides switching the parsing section they are
    also kept as choices under General with their original value preserved.
  - **Selection is delegated to the real `<select>`**: the chosen option's
    numeric value is written back via the `HTMLSelectElement` prototype setter
    (updating React's value tracker) and `input`+`change` are dispatched, so
    CDD's own handler computes field/path/data_type_name exactly as before.
    Operator select, value input, Add/Remove term, saved-search serialisation,
    URL params and request payloads are untouched — no backend change.
  - **Positioning keeps the panel tethered to the field**: it opens directly
    below with a small gap, caps its height to the room available beside the
    field (columns scroll internally) so it never slides over the trigger to
    fit, flips above only when below is too cramped, stays clear of the Search
    button where it can, ties a panel edge to a field edge horizontally, and
    stays inside the viewport.

### Changed
- **Extracted a shared field-picker engine (`ui-fixes/field-picker-core.js`).**
  The styles, relevance search, highlight, column rendering, keyboard navigation
  and viewport-aware positioning that powered the Inventory picker now live in
  one module. `filter-field-picker.js` is refactored to consume it (behaviour
  unchanged — same MUI-menu overlay and click delegation) and the new Keywords
  picker reuses the same engine, so the two selectors are one component with two
  small adapters rather than duplicated logic. The shared grid now renders only
  non-empty columns and sizes itself to the count actually shown (1–5).

---

## [12.0.0] — 2026-07-12

### Added
- **A four-column attribute picker for the Inventory filter field.** CDD renders
  the "Filter Entries" field selector as one very long, very narrow dropdown that
  mixes Sample, Batch, Entity and Event attributes into a single scroll (130+
  fields on a busy vault). A new content-script feature
  (`ui-fixes/filter-field-picker.js`) overlays it with a wide four-column popover
  — one column per object type, each with its own heading, vault/Default grouping
  and scroll — anchored under the trigger like a normal dropdown. It is a
  non-destructive overlay built **inside** CDD's own MUI menu Paper: the native
  `<ul>` is hidden but kept, and selecting one of our items dispatches a real
  click on the original `<li>`, so CDD's handler, values and requests are
  untouched. The search box is relevance-scored (exact › prefix › whole-word ›
  substring), case- and diacritics-insensitive, hides non-matches and empty
  columns, lets a lone surviving column expand, and highlights the matched slice
  of each name.
- **A searchable "Column Manager" for the Select-and-reorder-columns dialog.**
  The columns editor is a flat list of every available column (152 on the sample
  vault) with a drag handle on every row. A new feature
  (`ui-fixes/column-manager.js`) adds a sticky toolbar with a *Visible columns /
  Total available* summary, a ranked **and fuzzy** search (exact › prefix ›
  whole-word › substring › fuzzy, empties hidden), and category chips
  (Sample/Batch/Entity/Event with live counts) that focus one type. It replaces
  the italic `(Category)` suffix with coloured badges, tints selected rows, and
  shows a drag handle **only** on selected rows. Because reordering uses
  react-beautiful-dnd over one global order, no native row is moved or
  restructured — all state is expressed through `data-*` attributes and scoped
  CSS (`:has()`), so selection and drag reordering stay byte-for-byte intact.
- **Order + last-used default for the bulk-registration entity-type picklist.**
  The "slurp" type select (`select[name="slurp[registration_form_definition_id]"]`)
  now gets the same treatment as the Create-a-New-Entity picklist
  (`ui-fixes/slurp-type-default.js`): its options are ordered by the sequence
  configured on the settings page, and it is preselected from the entity type you
  last used in that vault (or a pinned one). Its option values are the same
  per-vault `registration_form_definition_id`, so it reuses
  `shared/registration-form.js` verbatim — both entity-type pickers now share one
  order, one mode, and one per-vault last-used memory. Preselecting dispatches
  `change`, so CDD's `slurp-type` controller rebuilds the dependent with/without
  list.

### Changed
- **The README and public release notes now link to GitHub Issues for feedback**,
  so anyone can report a problem or request a change without hunting for the repo.

## [11.1.0] — 2026-07-10

### Added
- **"What's new" link on the settings page.** The masthead now carries the
  running version — read from `chrome.runtime.getManifest()`, so it cannot
  disagree with the build the user is on — next to a link to the public release
  notes at <https://xaviersvk.github.io/CDD-Stoich-Tools/>.
- **A public release-notes page and a GitHub Release per tag.** `RELEASES.md`
  becomes the single source for both: `scripts/build-releases-page.mjs` renders
  it into `site/` (deployed by `.github/workflows/pages.yml`), and a new
  `github-release` job in `publish.yml` creates each release from the matching
  section, failing when a tag has no notes. Nine existing tags were backfilled.
  The page reports the newest *tagged* version rather than `manifest.json`, and
  marks a written-up-but-untagged version "Not yet released", so it never
  promises a build nobody can install.

### Changed
- **The extension's icon now heads both pages**, as a logo and as a favicon. The
  settings page loads it straight from `icons/`; the release-notes build copies
  it to `site/icon.png`. It is set in a rounded white tile rather than floated on
  the surface, because the PNG has an opaque white background — on a dark theme a
  bare `<img>` would read as a transparency bug.
- **The accent colour is now sampled from that icon** (`#033c8e`, the flask's
  navy; `#7fa9ef` on dark). It was an unrelated green, which beside a navy logo
  read as two brands sharing a page. The CSS variable is renamed
  `--reagent` → `--accent` in both stylesheets to stop the name lying about the
  hue.

### Removed
- **`docs/RELEASE_NOTES.md`.** A stale 8.0.0-era draft for a version that never
  shipped, long superseded by `RELEASES.md`.

---

## [11.0.0] — 2026-07-10

Major bump: the browser-action popup is gone, replaced by a four-column
settings page, and the registration picklist becomes configurable.

### Added
- **Settings page (`src/options/`).** Four columns — tab title, panel fields,
  prefix colours, registration form. Reached from the toolbar icon or from a new
  **CDD Plugin options** entry the extension adds to CDD's own user dropdown
  (`ui-fixes/options-menu-link.js`). Columns 1–3 are the old popup's settings,
  unchanged in behaviour.
- **Registration-form order.** The Create Entity page's Registration Form
  picklist (`#registration-form-select`) is reordered into a sequence the user
  drags together on the settings page — a cell biologist wants Eukaryote on top,
  a chemist Molecule. Reordering moves `<option>` nodes, which changes neither
  `select.value` nor which option is selected, so CDD's Stimulus controller is
  untouched. Forms the vault adds later append at the bottom rather than jumping
  the queue.
- **Registration-form default.** The picklist preselects either the form last
  used *in that vault*, or one pinned on the settings page, or nothing at all
  (`ui-fixes/registration-form-default.js`, `shared/registration-form.js`).
  Preselecting dispatches `change`, because CDD's
  `new-molecule#handleRegistrationFormChange` is what rebuilds the type-specific
  form below — setting `.value` alone would leave the picklist and the form
  disagreeing. It is one-shot per page, so it never fights a user who picks
  something else afterwards.
- **`src/background.js`.** Turns a click on the toolbar icon, and the CDD menu
  entry's message, into `chrome.runtime.openOptionsPage()`. Content scripts have
  no access to that API, hence the message hop.

### Changed
- **Everything is keyed by form NAME, not by `value`.** A
  `registration_form_definition_id` is per-vault, so "Molecule" is `1000000170`
  in one vault and something else in the next. A pinned form the current vault
  does not offer leaves CDD's own default alone rather than guessing.
- **Per-browser manifests.** Chrome MV3 accepts only
  `background.service_worker` and rejects `background.scripts` ("requires
  manifest version of 2 or lower"); Firefox MV3 implements no service worker and
  needs `background.scripts`. Chrome also warns about `browser_specific_settings`,
  a Gecko-only key. Neither browser tolerates the other's keys, so the build now
  emits `dist/manifest.json` (Chrome, no Gecko block) and
  `dist/manifest.firefox.json`, and `publish.yml` picks the right one per store.
  Both are warning-free: `web-ext lint` reports 0 errors / 0 warnings / 0 notices
  on the Firefox package, and the Chrome manifest carries no key outside the MV3
  schema.

### Removed
- **The browser-action popup (`src/popup/`).** Its 800×600 ceiling could not
  hold four columns. The toolbar icon now opens the settings page instead;
  `action.default_popup` is gone, which is precisely what lets
  `action.onClicked` fire.

---

## [10.1.0] — 2026-07-10

### Added
- **Project select mirrored next to Create Entity.** On the "Create a New
  Entity" registration page the required Project select sits at the top of the
  form while the Create Entity button sits at the bottom, so a forgotten project
  was only discovered after submitting — a rejected submit and a scroll back to
  the top. (CDD rejects the submit and keeps the entered data; the cost is the
  round trip, not the form.) A second,
  synchronized Project select is now rendered inside the button row, immediately
  left of Create Entity (`ui-fixes/registration-project-mirror.js`). The two
  controls track each other in both directions; setting the mirror dispatches
  `input` + `change` on CDD's own select, so the project-dependent re-render of
  the registration fields still fires.
- **Create Entity is disabled until a project is picked.** While the project is
  blank the button is disabled (`title="Select a project first"`, dimmed) and
  the mirror is highlighted amber. Ownership is one-way: the button is only ever
  re-enabled if *we* disabled it, so a button CDD disabled for its own reasons
  (`data-initally-disabled`, no structure drawn) is never silently released. A
  capture-phase click guard on the submit button backstops the frame between
  CDD re-rendering a fresh, enabled button and the next sync — necessary because
  CDD's Stimulus controller (`new-molecule#interceptSubmitForm`) posts the form
  itself, so the browser's native `required` validation never runs.

### Notes
- The mirror carries no `name` and no `id`, so the POST body and CDD's own
  `#project_id` are untouched. Everything is scoped to
  `.displayed_form_content` — the page ships a second, hidden `form#new_molecule`
  template for the other registration types. Registration types with no project
  field at all (e.g. "Other") remove the mirror and release the button.

---

## [10.0.0] — 2026-07-08

Major bump: the plate tooling grows from a single hover tooltip into a set of
features covering the Plates list, plate export, and the Plate Map.

### Added
- **Location column in the Plates list.** The Explore Data → Plates table
  (`table#plateList`) gets a new **Location** column right after Name. Each row
  starts with a spinner and fills in as the plate's Inventory Location resolves
  (`ui-fixes/plate-list-locations.js`). Values come from the same
  fetch-once-and-cached plate-page lookup as the hover tooltip
  (`api/plate-info.js`), so anything already hovered or exported fills
  instantly, and vice versa. At most 4 plate pages load concurrently (a local
  semaphore), rows/header are marked with data attributes so the
  MutationObserver re-runs (Turbo body swaps, re-sorts, per-page changes) stay
  idempotent, and a plate with no location shows a muted "—".
- **Export Plate Locations (CSV) on the Plates tab.** A new link next to CDD's
  native "Export Plates" (`ui-fixes/plate-list-export.js`). It pages through the
  *whole* plate list 500 rows at a time (respecting the current search-box
  `query`, deduped by href, hard-capped at 200 pages), resolves each plate's
  Inventory Location through the shared cache, and downloads
  `cdd-plate-locations.csv` (Plate Name + Inventory Location, name-sorted,
  BOM-prefixed for Excel). Live progress, a Cancel link, and a confirm prompt
  above 500 plates. Same output as the search-dialog export, driven from the
  Plates tab instead.
- **Structure + synonym hover bubble on the Plate Map.** Hovering a well on a
  plate's Plate Map (or a heat map — same `.plateLayout` table) shows a floating
  bubble with the molecule's first synonym and its rendered structure
  (`ui-fixes/plate-map-structure-tooltip.js`). Vault + molecule ids are read off
  the well link's href; data comes from the same `api/molecule-image.js`
  cache as the inventory Pick Location tooltip (molecule-page fetch → SMILES +
  synonym → client-side SVG). Owned bubble end to end (delegated listeners, one
  reused fixed-position `<div>`, race guard against stale responses, viewport
  edge flipping), like `plate-location-tooltip.js`.
- **Neighbour prefetch on the Plate Map.** While hovering a well, the molecules
  in the surrounding ±2 rows/columns (a 5×5 block clipped to the plate edges)
  are prefetched in the background via the existing `prefetchMolecules()` idle
  queue (concurrency 2), so sweeping across a plate feels instant.

### Changed
- **CSV + concurrency helpers extracted to `content/utils/`.**
  `csvField`/`buildCsv`/`downloadCsv` now live in `utils/csv.js` (with
  `buildCsv` taking the header as a parameter) and `mapLimit` in
  `utils/concurrency.js`; `ui-fixes/plate-location-export.js` was refactored to
  consume them so both plate-location exports share one implementation.

---

## [9.3.0] — 2026-07-07

### Added
- **The sample title is now click-to-copy too.** Each sample's header title
  (e.g. `IXX-NUC-0000009-001-SM003059`) can now be clicked to copy. It lives in a
  `.sticky-header > .label-text` span that also holds the collapse/expand toggle
  button, so it can't go through the generic path — labels are excluded from
  `VALUE_SELECTORS`, and the button would trip the interactive-content guard.
  Handled by a dedicated `enhanceSampleNames()` in `copyable-fields.js` that
  copies only the span's direct text nodes (skipping the toggle's SVG) and skips
  the copy when the click lands on the toggle button, so collapse/expand still
  works. Re-run from the same `MutationObserver`; binding stays idempotent via
  `data-cddCopyableBound`.

---

## [9.2.0] — 2026-07-07

### Added
- **Click-to-copy now works on sample fields too.** The existing click-to-copy
  behaviour (entity/molecule and batch fields in the Overview, Properties and
  Batches sections) now also covers the per-sample header values in the Samples
  tab: **Sample ID**, **Current Amount**, and **Location**. Two additive changes
  in `copyable-fields.js`: `#molecule-inventory_samples` was added to
  `CONTAINER_SELECTORS`, and `.value-text` to `VALUE_SELECTORS`. The event-table
  cells below each header are deliberately left untouched (they carry no
  `.value-text` class), and the field labels / sample name (`.label-text`) are
  not made copyable. The existing `MutationObserver` handles collapse/expand and
  sticky-header re-renders; re-tagging stays idempotent via
  `data-cddCopyableBound`.

---

## [9.1.1] — 2026-07-07

### Fixed
- **Child-sample batch bar never appeared.** The v9.1.0 detection looked for
  `[data-testid="createSampleFromDebit"]` on the dialog, but CDD's real markup
  titles the dialog **"Create Sample from Debit"** (an `h2.MuiDialogTitle-root`)
  and puts `data-testid=".createSampleFromDebit"` (leading dot) on a *checkbox*,
  not the container — so nothing matched and no "Create N Samples" bar showed.
  Detection now keys off the dialog title, with the checkbox marker (dot-prefixed
  or not) as a fallback, still requiring a real dialog ancestor (`init.js`,
  `findDebitDialogRoot`).

---

## [9.1.0] — 2026-07-07

### Added
- **Batch creation of CHILD samples (create-from-debit).** The multi-position
  flow now also works when creating a child sample (aliquot) from a parent
  sample's debit event. CDD sends that create as
  `PUT .../inventory_samples/<parentId>/create_sample_from_debit` with the new
  sample nested under `child_sample_attributes`; the extension captures it,
  swaps only the position part of the child's Location value
  (`"<boxId>,<position>"`, same `field_definition_id` 1000001955) and replays it
  for every remaining selected position. Minor bump: it reuses the existing
  batch-create replay mechanism on a sibling endpoint rather than adding a new
  capability tier.
  - The debit dialog has no "Create a New Sample" heading; it is detected by its
    **"Create Sample from Debit"** title (with the `.createSampleFromDebit`
    checkbox marker as a fallback), accepted only inside a real dialog container
    so the same marker elsewhere on the page can't match.
  - The response to a debit create is the updated *parent* — the created child's
    id/name are read from the newest `inventory_events[]` entry carrying a
    `child_sample_id`.
  - CDD assigns child sample identifiers server-side, so replaying an identical
    payload cannot produce duplicate names.
  - Each replay debits the parent by the payload's Debit amount (N children =
    N × debit); an insufficient parent amount shows as a per-position error in
    the results panel with Retry.
  - `findLocationField` now prefers Location fields under
    `[child_sample_attributes]` when a payload carries more than one;
    `createInventorySample` replays with the captured HTTP verb (POST or PUT).

---

## [9.0.2] — 2026-07-06

### Fixed
- **Page freeze in "Pick Location" with very large molecules.** The well tooltip
  renders molecule structures with SmilesDrawer, whose ring perception runs
  synchronously on the main thread and can take effectively forever on very
  large molecules (macrocycles, peptides, polymers). One such molecule in a box
  froze the whole page — no console error, just a permanently pending molecule
  request. `renderSmilesToSvg()` now skips SMILES longer than 250 characters and
  the tooltip shows "Structure unavailable" instead (`structure-render.js`,
  `MAX_SMILES_LENGTH`).

---

## [9.0.1] — 2026-06-30

### Fixed
- **Firefox: batch sample creation crash.** `FormData.entries()` and
  `FormData.keys()` return iterators that Firefox wraps in Xray wrappers inside
  WebExtension content scripts; those wrappers strip `[Symbol.iterator]`, causing
  `TypeError: formData.entries() is not iterable` when the extension tried to
  build the replay payload. All iteration in `shared/cdd-form-data.js` now uses
  `FormData.forEach()`, which is callback-based and avoids the iterator protocol
  entirely. Chrome is unaffected.

---

## [9.0.0] — 2026-06-29

### Added
- **Production batch sample creation.** Select multiple empty wells in the
  "Pick Location" box grid, then click **Create N Samples** in the Create Sample
  dialog footer — the extension creates all samples with one click.
  - Arm → click CDD's native Save once → capture the outgoing request as a
    replay template → tap the response; **hard gate**: nothing replays unless
    CDD's own first save succeeded (HTTP 2xx).
  - Remaining positions replayed sequentially via the inventory-samples API
    (`POST /vaults/…/inventory_samples`); only the location field is swapped,
    box ID and all form fields are preserved from the captured payload.
  - **Floating results panel** (`position: fixed`) survives the dialog closing
    on native Save; shows ✓/✗ per position with a "Retry failed (N)" button.
  - **Auto page-refresh** on full success — uses `Turbo.visit` (soft nav) when
    available, falls back to `location.reload()`.
  - Architecture: inject hook (`create-request-capture.js`) wraps `fetch` /
    `XMLHttpRequest` once and forwards captured body + tapped response via
    `postMessage`; `response-store.js` bridges the async gate.

- **Spreadsheet-style well selection** in the "Pick Location" box grid.
  - **Normal click** — clear previous selection, select the clicked well, set
    the shift-anchor.
  - **Ctrl / Cmd click** — toggle one well, keep the rest; anchor unchanged.
  - **Shift-click** — rectangle from anchor → clicked well (inclusive); only
    empty wells inside the rect are selected (occupied wells silently skipped);
    anchor unchanged so repeated Shift-clicks extend from the same origin.
  - **Deselection priority** — clicking an already-selected well always removes
    it, regardless of modifier key or occupancy change since selection.
  - **Occupancy validation** on every grid repaint: selected positions that have
    since become occupied are automatically evicted from the model.
  - **Toast** after rect selection: "N positions selected" pill at the bottom of
    the screen, fades out after ~2 s.

### Changed
- **Action bar redesign** (Create Sample dialog footer).
  - No background or box border — a single top divider separates it from the
    rest of the dialog, matching MUI's own section style.
  - **Single well selected (N = 1):** the "Create 1 Sample" button is hidden;
    CDD's native Save handles creation. The selected well coordinate ("D2") is
    shown instead, with a `ⓘ` icon whose hover tooltip carries the full location
    hierarchy (`Lab → Fridge → Box → D2`).
  - **Multiple wells selected (N > 1):** a comma-preview of well labels
    ("D2, D3, D4…") is shown; `ⓘ` appears only when the list is truncated
    (> 6 wells) and reveals the complete list on hover. **Create N Samples** and
    **Clear** buttons follow MUI contained-primary / outlined style (height 36 px,
    font-weight 500, border-radius 4 px).
  - **No wells selected:** placeholder text "No destination selected" (grayed,
    italic); Clear is disabled.
  - Position numbers are converted to well labels (A1, D3…) using the column
    count read from the live box grid when the picker opens; the column count
    persists after the picker closes so the action bar keeps showing labels.

- **Molecule-loading error reporting** — `describeErr()` helper flattens
  `Error`, Response-like, and plain objects into named string fields
  (`errorName`, `errorMessage`, `errorStack`, `httpStatus`, etc.) so logs remain
  readable both in DevTools (expandable object) and in CDD's own error panel
  (which stringifies its arguments). The same pattern is applied in
  `inventory-well-structure.js`.

### Fixed
- **Prefix extraction counts dashes from the right, not the left.**
  The previous algorithm found the 2nd dash from the left, which worked for
  short codes (`IXX-SM-…` → `IXX-SM`) but misidentified the prefix for longer
  compound codes where the project identifier itself contains dashes
  (`PHA-0265229-001-S001095` was yielding `PHA-0265229` instead of `PHA`;
  `IXX-CL-0000002-001-SM003035` was yielding `IXX-CL-0000002` instead of
  `IXX-CL`). The fixed rule cuts at the **3rd dash from the right**, which
  always strips the trailing `{compound}-{batch}-{sample}` suffix regardless
  of how many segments the project prefix contains.

---

## [8.5.0] — 2026-06-28

### Added
- **Prefix-based visualization colours.** Sample IDs are grouped by a *prefix*
  (everything before the second dash, e.g. `IXX-DEMO` in
  `IXX-DEMO-0000048-001-SM000025`) and each prefix can be given a user-chosen
  colour, used consistently across the plugin's visualizations.
  - **Inventory box grid.** Each occupied well in the "Pick Location" / Location
    Tree box view (`.LocationBoxPicker .positions .box-position-filled`) is
    tinted by the prefix colour of the compound in it. Wells whose prefix has no
    colour yet fall back to a default (`rgb(10, 98, 230)`); empty wells keep
    their native look.
  - **No DOM text scraping for the mapping.** The well→compound data comes from
    the box-contents API response already intercepted on the page
    (`inject/main.js`), now forwarded as `EVENTS.INVENTORY_BOX` with one record
    per occupied well (`{ position, moleculeId, name }`).
  - **Per-box cache.** Position `1` is a different compound in every box and CDD
    serves a re-opened box from its own client cache (no new fetch), so records
    are cached by the selected tree node's `data-nodeid` and recolour always
    uses the box currently shown — re-selecting a box keeps the right colours.
  - **Settings → Visualization → Prefix Colors** (extension popup): add / edit /
    delete a prefix and pick its colour. Stored in `chrome.storage.local` as a
    `Record<prefix, hexColor>` (O(1) lookup); changes propagate live to the page
    via `chrome.storage.onChanged`.
  - **Auto-discovery.** Prefixes seen in the data (well tooltip, ELN sample
    panel, box grid) are saved automatically **without a colour** so they appear
    in the popup for the user to colour; an existing prefix's colour is never
    changed automatically.
  - All prefix parsing is centralised in `src/shared/prefix-colors.js`
    (`extractPrefix` / `getColorForSampleId`) — the single source of truth, so
    the matching rule can be changed in one place. No colours are hardcoded in
    the visualizations.

---

## [8.4.0] — 2026-06-27

### Added
- **Export Plate Locations (CSV).** A collapsed "Plate locations (experimental)"
  section in CDD's native Export dialog downloads a CSV of every plate in the
  current search results paired with its **Inventory Location** — so a plate
  list can be walked in the lab.
  - Gathers plates across the *whole* result set, not just the loaded page, via
    the per-render `search_results` endpoint (the one "Load next 100 results" and
    sorting use): a `PUT` with sort + limit/offset form data. The rows come back
    wrapped in `<template name="ujs-replace-content">`, so they are read from the
    template's `.content` fragment (a plain document query does not see them).
  - Pages by **distinct entity count** (CDD's limit/offset count results, not
    table rows — one entity spans several readout `<tr>`s in Details view), so no
    rows are skipped; deduped by plate id (`api/search-plates.js`).
  - Each plate's location is resolved from its plate page
    (`api/plate-info.js`, fetch-once-and-cached), max 4 concurrent.
  - Large sets are guarded: a confirm prompt above a threshold, live progress on
    the button (results scanned, plates found, locations resolved), and a
    **Cancel** (AbortController). CSV is one row per unique plate, sorted by name,
    UTF-8 BOM for Excel.

---

## [8.3.0] — 2026-06-27

### Added
- **Plate Inventory Location hover tooltip.** On the search results table,
  hovering a plate link in the "Plate Fields → Name" column
  (`.plate_name a[href*="/plates/"]`) now shows a small bubble with that plate's
  **Inventory Location** (e.g. `Lab 2 > Fridge 2`).
  - The value lives only on the plate page, so it is fetched from there once and
    parsed from `#plate_data_table_inventory_location` (new
    `api/plate-info.js`, mirroring the fetch-once-and-cache approach of
    `api/molecule-image.js`; failures are cached too, so repeat hovers are free).
  - The bubble is owned end to end (CDD renders none for these links): one
    delegated `mouseover` listener on `document` — surviving Turbo `<body>`
    swaps and covering rows added by "Load next 100 results…" — plus one reused
    floating `<div>` that tracks the cursor.
  - A delayed fetch result is dropped unless the pointer is still on the plate it
    was requested for, so a slow response never paints into the wrong (or hidden)
    bubble. Empty locations show "No inventory location set".

---

## [8.2.1] — 2026-06-26

### Changed
- **Removed all `innerHTML` assignments** (AMO add-on validation flagged them).
  - The inventory tooltip now inserts the structure as a cloned `SVGElement`
    (`renderSmilesToSvg` returns a DOM node) and clears via `replaceChildren()`.
  - A Vite build transform (`patchSmilesDrawerInnerHtml`) rewrites the one
    `innerHTML` in `smiles-drawer`'s unused `PixelsToSvg` to a `DOMParser` parse.
  - Result: zero `innerHTML` in the built `content.js`.

---

## [8.2.0] — 2026-06-26

### Added
- **Inventory well structure tooltip.** In the "Pick Location" box view, hovering
  an occupied well now adds the molecule structure image + first synonym to CDD's
  native tooltip.
  - The molecule id and vault id are read straight from the tooltip's molecule
    link (`a[href*="/molecules/"]`) — no inventory-payload correlation needed.
  - The SMILES is pulled from the molecule page's `react_props` and rendered to
    inline SVG client-side via **`smiles-drawer`** (new dependency, bundled by
    Vite). CDD's own `imgUrl` is not reusable cross-page, hence local rendering.
  - Results are cached per molecule (negative results included) with a token
    race-guard so a delayed response never lands in the wrong/closed tooltip.
  - Opening a box pre-warms every well's structure in the background on
    `requestIdleCallback`, capped at 3 concurrent fetches, via a new
    `INVENTORY_MOLECULES` event from the inject hook.
  - New: `src/content/features/ui-fixes/inventory-well-structure.js`,
    `src/content/api/molecule-image.js`, `src/content/api/structure-render.js`.

---

## [8.1.0] — 2026-06-26

### Removed
- **Depleted-samples collapse** UI fix
  (`src/content/features/ui-fixes/depleted-samples-collapse.js`). CDD now hides /
  collapses depleted samples natively on the sample data view, so the extension's
  `<details>` grouping is redundant. The **depleted-sample marker** (strike-through
  in selectors) and the separate **consumed-batches collapse** are unaffected.

---

## [8.0.0] — 2026-06-16

> `manifest.json` bumped to `8.0.0`. Makes the customizable Sample Panel fully
> functional and copy-to-clipboard reliable on every CDD page, plus internal
> clean-up. Full notes in [`docs/RELEASE_NOTES.md`](./docs/RELEASE_NOTES.md).

### Added
- **Configurable Sample Panel fields** — popup toggles for each attribute (Name,
  Location, Purity, Internal ID, Density, Concentration, Solvent, Molecular
  weight, Formula weight, Batch name, Vendor ID, Owner, Amount, Volume).
- **Automatic custom-field discovery** — vault-specific batch/sample fields
  (e.g. `*Hygroscopic`) detected from CDD's data and offered as checkboxes, with
  a 120-day "last seen" lifecycle (enabled fields are always kept).
- **CDD-ready concentration copy** — clicking a concentration copies a normalised,
  paste-ready value (µM/nM → mmol/L, etc.).
- **Shared field registry** `src/shared/sample-panel-fields.js` used by both the
  in-page panel and the popup.
- **Comprehensive documentation set** under `docs/` (architecture review, data-flow
  diagrams, feature catalog, adding-fields guide, learning guide, release notes).

### Changed
- **Panel print follows field choices** — builds its table from exactly the
  enabled columns and skips columns with no data.
- **Unified clipboard** — three separate copy implementations merged into
  `src/content/utils/clipboard.js` with an automatic legacy `execCommand`
  fallback (Sample Panel, copyable fields, saved-search links).
- **Standardised message names** — all cross-component events go through a single
  `EVENTS` constant in `src/shared/event-types.js` (no loose string literals).
- De-duplicated the text-normalisation helper into `src/content/utils/format.js`.

### Fixed
- **Configurable Sample Panel now loads at all** — the prior `v7.7.0` tag shipped
  importers for a shared module that was not yet in the tree, breaking the panel
  and its print view in a built extension; the module is now included.
- **Copy no longer fails on restricted pages** — the new clipboard fallback
  recovers when the modern Clipboard API is blocked.
- Distinct copy **error state** instead of silent failure.

### Removed
- Unused files: empty `src/inject/constants.js`, unused root `vite.config.js`,
  and an unused host-detection helper (`isCddHost`).

### Follow-up
- `manifest.json` bumped to `8.0.0`. A clean `8.0.0` git tag should still be cut
  from a building commit (the legacy `v7.7.0` tag points at a non-building one).

---

## [7.7.0] — 2026-06-05

> Tagged twice: `7.7.0` (`b1c9f3c`, building) and `v7.7.0` (`6f8a861`,
> **non-building** — see 8.0.0 "Fixed"). Commit messages here say "bump to
> v8.0.0", but the manifest landed at `7.7.0`.

### Added
- Customizable sample-panel fields, enhanced field resolvers, and shared-settings
  integration (the groundwork completed in the prepared `8.0.0`).
- Shared `sample-panel-fields.js` with the central field registry and formatting
  helpers.
- `.gitignore` update.

---

## [7.6.2] — 2026-05-28

### Changed
- Manifest bump.
- Updated icon asset to a new version; kept a legacy icon backup.

---

## [7.6.1] — 2026-05-28

### Added
- **ELN tab-title customization** with popup UI (modes: original / ELN title /
  `EntryID - ELN title`).

---

## [7.6.0] — 2026-05-28

### Added
- **ELN tab-title synchronization** feature.
- **Docked layout** for tighter panel integration (`origin/new-desing` branch).

---

## [7.5.1] — 2026-05-16

### Fixed
- Restore consumed-batch blocks on non-molecule pages.

---

## [7.5.0] — 2026-05-14

### Added
- **Sample Panel state persistence** — remembers position and collapsed/expanded
  state between visits.

---

## [7.4.1] — 2026-05-14

### Fixed
- Alignment adjustments for the saved-search "Copy Link" styles.

---

## [7.4.0] — 2026-05-14

### Added
- **"Copy Link" for saved searches** — copies the absolute search URL from each
  saved-search row on `/searches`.

---

## [7.3.0] — 2026-05-11

### Added
- **Consumed-batches collapse** — collapses consumed batches into a togglable
  block on the molecule batches page.

### Changed
- Refactored the consumed-batches collapse logic.
- Refined depleted-samples collapse logic.

---

## [7.2.0] — 2026-05-06

### Changed
- Expanded field-resolver support for additional **"Purity"** and **"Density"**
  label variations.

---

## [7.1.0] — 2026-05-05

### Changed
- **Molecule links** laid out as a responsive, grid-based multi-column design;
  refined responsive breakpoints for the collapsible grid.

---

## [7.0.0] — 2026-05-05

### Fixed
- **Depleted-samples collapse** UI fix.

### Changed
- Reduced the inventory final-value timeout in `filter-default.js` for faster UI
  updates.

---

## [6.1.0] — 2026-05-05

### Fixed
- **Molecule-links** UI fixes.

---

## [6.0.0] — 2026-05-05

### Added
- **Resizable location-picker tree** — draggable resizer with width persisted in
  `localStorage`.

### Changed
- Iterated on location-picker styling: initially injected tree styling, then
  removed it in favour of refined resize logic, selectors, and padding.

---

## [5.1.1] — 2026-05-04

### Changed
- Manifest bump; disabled debug mode in the filter-default script.
- Merged `origin/main`.

---

## [5.1.0] — 2026-05-04

### Changed
- Enhanced **filter-default** fixes across **ELN and Inventory** contexts; added
  helper functions and tracking to prevent redundant operator fixes.

---

## [5.0.0] — 2026-05-04

### Added
- **Smart filter default** — auto-selects the second filter operator instead of
  "Any value".

### Changed
- README: documented plugin availability and the detailed feature overview.

---

## [4.0.1] — 2026-04-28

### Changed
- Disabled debug mode; debounced `enhanceCopyableFields` via `setTimeout` inside
  the `MutationObserver`.
- Removed redundant logging from `enhanceCopyableFields`.

### Added / Changed (left-ellipsis locations)
- Added left-ellipsis styling for location fields with a dynamic observer (first
  pass was "too aggressive"), then refactored to streamline location handling and
  improve performance with `requestAnimationFrame`, and finally **simplified to a
  lightweight CSS injection** (replacing the JS-based location updates).

---

## [4.0.0] — 2026-04-28

### Added
- **Copyable fields** UI feature — click-to-copy on molecule overview / property /
  batch field values.

---

## [3.0.4] — 2026-04-26

### Fixed
- File-dialog styling adjustments.

---

## [3.0.3] — 2026-04-22

### Fixed
- Further file-dialog fixes.

---

## [3.0.2] — 2026-04-21

### Fixed
- File-dialog UI issues (long file-preview links, dialog width, "associate file"
  button bar).

---

## [3.0.1] — 2026-04-20

### Changed
- Updated labels for the dose-response override actions.

### Fixed
- `decodeHtmlEntities` now safely handles `null`/`undefined` input.

---

## [3.0.0] — 2026-04-19

### Added
- **Dose-response override ("Easy Override")** — ON/OFF toggle in the search
  results bar; per-plot action menu (`> Max`, `< Min`, `Do not calculate`,
  `Do not overwrite`) that PUTs an intercept-override payload back to CDD via its
  API. Includes refreshed UI and data handling.

---

## [2.1.1] — 2026-04-09

### Changed
- Manifest bump.
- Expanded solvent/buffer/medium field resolution to support additional
  permutations.

---

## [2.0.0] — 2026-03-26 → 2026-03-30

> Extension renamed to **"CDD Stoichiometric Table Tools"** to reflect the
> expanded feature set.

### Added
- **Solvent** and **Internal ID** fields in sample handling.
- **Concentration unit normalization** and clipboard formatting.

### Changed
- Renamed the extension and bumped to `2.0.0`.
- Refactored DOM generation for maintainability and performance.
- Refactored sample handling with UI enhancements.
- Bumped Gecko `strict_min_version` to **142.0** in the manifest.

---

## [1.x] — 2026-03-24 → 2026-03-25 (initial "CDD Stoich Tools")

> The project's earliest milestone, originally named **"CDD Stoich Tools"**.

### Added
- Initial commit and **Chrome extension scaffolding** with the core
  stoichiometry-tools functionality.
- **Depleted-sample marker** (introduced and then refactored/enhanced).

### Changed
- Refactored and expanded the early feature-handling code.

---

## Historical milestone grouping

For readers who prefer development phases over exact versions, the history splits
into five eras:

| Era | Versions | Dates | Theme |
| --- | --- | --- | --- |
| **Foundation** | `1.x` | 2026-03-24 → 03-25 | Scaffolding, depleted-sample marker. |
| **Stoichiometry core** | `2.0.0`–`2.1.1` | 2026-03-26 → 04-09 | Rename, sample/field handling, concentration normalization, Firefox 142+ target. |
| **Write-back & dialogs** | `3.0.0`–`4.0.1` | 2026-04-19 → 04-28 | Dose-response override (writes to CDD), file-dialog fixes, copyable fields, left-ellipsis. |
| **UI-fix sweep** | `5.0.0`–`7.2.0` | 2026-05-04 → 05-06 | Smart filter defaults, location-picker resize, molecule links grid, depleted/consumed collapses, resolver coverage. |
| **Panel maturity** | `7.3.0`–`8.0.0` | 2026-05-11 → 06-16 | Saved-search links, panel state persistence, ELN tab-title, customizable fields, shared registry, unified clipboard, standardised events. |

---

## Notes on reconstruction

- Versions and dates come from `git log` and `manifest.json` bumps; where a
  commit message references a version, that anchors the entry.
- The stale `commits.txt` dump (ends ~2026-05-04) and the dated `*.zip` source
  snapshots in the repo root were **not** used as primary sources — they are
  redundant with git and are flagged for cleanup in
  [`DOCUMENTATION_AUDIT.md`](./DOCUMENTATION_AUDIT.md) §5.
- Architectural/technology changes captured above include: the two-world
  content+inject design, the Firefox 142+ target bump, the dose-response API
  write-back, the shared field registry, the unified clipboard helper, and the
  standardised `EVENTS` messaging.

[8.0.0]: manifest `8.0.0` (untagged — clean tag pending)
[7.7.0]: tag `7.7.0` (`b1c9f3c`) / `v7.7.0` (`6f8a861`)
