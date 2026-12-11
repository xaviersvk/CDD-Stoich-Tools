// content/main.js
import { injectPageScript } from "./inject-loader.js";
import { handleMessage } from "./message-router.js";
import { watchUrlChanges } from "./url-watcher.js";
import { watchKetcherDialog } from "./overlay-watcher.js";
import { ensurePanel, renderFromState, initSamplePanelFields, clearElnIdToBatchWrites } from "./features/sample-panel.js";
import { ensurePrintButtons } from "./features/print-buttons.js";
import { ensureNextStepButtons } from "./features/next-step-reaction.js";
import { ensureDictateButtons } from "./features/ai-write-up/reaction-buttons.js";
import { initSynonymEnrichment } from "./features/synonym-enrichment.js";
import { initRowNameEnrichment } from "./features/name-enrichment.js";
import { initNamePicker } from "./features/name-picker.js";
import { initNameWatch } from "./features/name-watch.js";
import { initPhraseCapture } from "./features/phrases/capture.js";
import { initAiWriteUp, onAiWriteUpChanged } from "../shared/ai-write-up-settings.js";
import { initSamplePickerHints } from "./features/sample-picker-hints.js";
import { initSampleDuplicate } from "./features/sample-duplicate.js";
import { initSampleBulkEdit } from "./features/sample-bulk-edit/init.js";
import { initSampleSingleBatch } from "./features/ui-fixes/sample-single-batch.js";
import {
  ensureDepletedStyle,
  markDepletedSamplesInSelector,
  startDepletedMarkerObserver
} from "./features/depleted-marker.js";
import {resetState} from "./state";
import {initDoseResponseOverride} from "./features/dose-response-override/init";
import {initDoseResponseDragSelect} from "./features/dose-response-override/drag-select";
import {initHeatMapOutlierDragSelect} from "./features/ui-fixes/heat-map-outlier-drag";
import {
  applyFileDialogFixes,
  fixAssociateFileBar,
  injectAssociateFileBarStyles
} from "./features/ui-fixes/file-dialog-fixes";
import {observeCopyableFields} from "./features/ui-fixes/copyable-fields";
import {injectLeftEllipsisForLocations} from "./features/ui-fixes/left-ellipsis-locations";
import {initFilterFieldPicker} from "./features/ui-fixes/filter-field-picker";
import {initElnFilterFieldPicker} from "./features/ui-fixes/eln-filter-field-picker";
import {initKeywordsFieldPicker} from "./features/ui-fixes/keywords-field-picker";
import {initColumnManager} from "./features/ui-fixes/column-manager";
import {initLocationPickerResize} from "./features/ui-fixes/location-picker-resize";
import {initInventoryLocationTree} from "./features/ui-fixes/inventory-location-tree/init";
import {initInventoryLocationScan} from "./features/ui-fixes/inventory-location-scan/init";
import {initCreateLocationLink} from "./features/ui-fixes/create-location-link/init";
import {initFieldClipboard} from "./features/ui-fixes/field-clipboard/init";
import {initFieldForms} from "./features/ui-fixes/field-forms/init";
import {initFormClipboard} from "./features/ui-fixes/form-clipboard/init";
import {initRegistrationSystems} from "./features/ui-fixes/registration-systems/init";
import {initRegistrationFormClipboard} from "./features/ui-fixes/registration-form-clipboard/init";
import {initFormRows} from "./features/ui-fixes/form-rows/init";
import {initRegistrationFieldDelete} from "./features/ui-fixes/registration-field-delete";
import {injectMoleculeLinksStyles} from "./features/ui-fixes/molecule-links-fixes";
import {initElnShiftLeft} from "./features/ui-fixes/eln-shift-left";
import {watchConsumedBatches} from "./features/ui-fixes/consumed-batches-collapse";
import {watchInventoryWellStructure} from "./features/ui-fixes/inventory-well-structure";
import {initInventoryGridColors} from "./features/ui-fixes/inventory-grid-colors";
import {initPlateLocationTooltip} from "./features/ui-fixes/plate-location-tooltip";
import {initRunPlatesTooltip} from "./features/ui-fixes/run-plates-tooltip";
import {initPlateLocationExport} from "./features/ui-fixes/plate-location-export";
import {initPlateListLocations} from "./features/ui-fixes/plate-list-locations";
import {initMoleculePlateProtocols} from "./features/ui-fixes/molecule-plate-protocols";
import {initBatchLinkSynonyms} from "./features/ui-fixes/batch-link-synonyms";
import {initOwnSynonym} from "./features/ui-fixes/own-synonym";
import {initPlateListExport} from "./features/ui-fixes/plate-list-export";
import {initPlateMapStructureTooltip} from "./features/ui-fixes/plate-map-structure-tooltip";
import {initPlateMapExport} from "./features/ui-fixes/plate-map-export";
import {initHeatMapWellFields} from "./features/ui-fixes/heat-map-well-fields";
import {initRunAssayWindow} from "./features/ui-fixes/run-assay-window";
import {initRunReadoutFilter} from "./features/ui-fixes/run-readout-filter/index.js";
import {initRunPlateDelete} from "./features/ui-fixes/run-plate-delete/index.js";
import {initSteadyStoichEdit} from "./features/ui-fixes/steady-stoich-edit/index.js";
import {initControlLayoutTools} from "./features/control-layout/init";
import {initRunFormTemplates} from "./features/run-form-templates/init";
import {initRegistrationProjectMirror} from "./features/ui-fixes/registration-project-mirror";
import {initRegistrationFormDefault} from "./features/ui-fixes/registration-form-default";
import {initElnIdToRegistration} from "./features/ui-fixes/eln-id-to-registration";
import {initRegistrationDefaults} from "./features/ui-fixes/registration-defaults";
import {initLinkStructureDefault} from "./features/ui-fixes/link-structure-default";
import {initLinkSearchRank} from "./features/ui-fixes/link-search-rank";
import {initLinkAlias} from "./features/ui-fixes/link-alias";
import {initSlurpTypeDefault} from "./features/ui-fixes/slurp-type-default";
import {initSlurpPicklistDefaults} from "./features/ui-fixes/slurp-picklist-defaults";
import {initSlurpProtocolPicklistDefaults} from "./features/ui-fixes/slurp-protocol-picklist-defaults";
import {initReadoutClipboard} from "./features/ui-fixes/readout-clipboard/init";
import {initOptionsMenuLink} from "./features/ui-fixes/options-menu-link";
import {initSavedSearchCopyLinks} from "./features/savedSearchCopyLinks/savedSearchCopyLinks";
import {initSearchColumnCopy} from "./features/ui-fixes/search-column-copy";
import {initElnTitle} from "./features/eln-title";
import {initElnStepArrows} from "./features/ui-fixes/eln-step/index.js";
import {initRequiredFieldsTint} from "./features/ui-fixes/required-fields/index.js";
import {initBoxSelection} from "./features/box-selection/init";
import {initMultiPositionSampleCreate} from "./features/multi-position-sample-create/init";
import {initPrefixColorCache} from "../shared/prefix-colors.js";
import {initDensityMemory, onDensityMemoryChanged} from "../shared/density-memory.js";
import {initAutoFill} from "./features/auto-fill.js";
import {initPurityThresholds, onPurityThresholdChanged} from "../shared/purity-threshold.js";
import {initHplcSettings, onHplcBlockEnabledChanged} from "../shared/hplc-injection.js";
import {clearHplcInjectionState} from "./features/hplc-injection-block.js";
import {initShowProducts, onShowProductsChanged} from "../shared/show-products-flag.js";
import {initFillRowName} from "../shared/row-name-flag.js";
import {initNameMemory, onNameMemoryChanged} from "../shared/name-memory.js";
import {initElnIdToBatch, onElnIdToBatchChanged} from "../shared/eln-id-to-batch.js";
import {initHeatMapFieldsConfig} from "../shared/heat-map-fields.js";
import {initInventoryScan} from "../shared/inventory-scan.js";
import {initPanelSources, onPanelSourcesChanged} from "../shared/panel-sources-flag.js";
import {initElnMentions} from "./features/mentions/init.js";
import { watchDocument } from "./utils/dom.js";
import { scheduleHealthCheck } from "./health-check.js";


function isSupportedHost() {
  return /collaborativedrug\.com/i.test(location.hostname);
}

function watchFileDialog() {
  watchDocument(() => {
    applyFileDialogFixes();
    fixAssociateFileBar();
  });
}

// One feature that throws — a CDD markup change it did not expect — must not
// stop every feature after it from starting. A returned promise is watched
// too, so an async init that rejects is logged instead of lost.
function guard(fn, name = fn.name) {
  try {
    const result = fn();
    if (result && typeof result.catch === "function") {
      result.catch((err) => console.error(`[CDD Stoich Tools] ${name} failed`, err));
    }
  } catch (err) {
    console.error(`[CDD Stoich Tools] ${name} failed`, err);
  }
}

function init() {
  if (!isSupportedHost()) return;

  if (/** @type {any} */ (window).__CDD_STOICH_TOOLS_CONTENT__) return;
  /** @type {any} */ (window).__CDD_STOICH_TOOLS_CONTENT__ = true;

  // Before the page script loads, so its hello finds a listener.
  guard(initDoseResponseDragSelect);
  guard(initHeatMapOutlierDragSelect);
  guard(injectPageScript);
  guard(initDoseResponseOverride);
  guard(initSamplePanelFields);
  guard(initSynonymEnrichment);
  guard(initRowNameEnrichment);
  guard(initNamePicker);
  guard(initNameWatch);
  guard(initPhraseCapture);
  // The panel's Write-up tab follows it on its own; the reactions' 🎤 here.
  guard(initAiWriteUp);
  guard(() => onAiWriteUpChanged(() => ensureDictateButtons()), "onAiWriteUpChanged");

  window.addEventListener("message", handleMessage);

  guard(ensurePanel);
  guard(ensureDepletedStyle);
  guard(startDepletedMarkerObserver);
  // Batch/sample picker: depleted crossed out and the most used sample
  // starred as soon as an entity is chosen, not after the entry saves.
  guard(initSamplePickerHints);
  // Molecule → Samples: "Duplicate sample" opens CDD's create dialog filled
  // in like that sample; the user only picks a location.
  guard(initSampleDuplicate);
  // Molecule → Samples: "Bulk edit" sets one field on many samples at once.
  guard(initSampleBulkEdit);
  // Create a New Sample: a molecule with one batch gets it chosen.
  guard(initSampleSingleBatch);

  guard(renderFromState);
  guard(ensurePrintButtons);
  guard(ensureNextStepButtons);

  guard(ensureDictateButtons);
  guard(markDepletedSamplesInSelector);
  guard(applyFileDialogFixes);
  guard(injectAssociateFileBarStyles);
  guard(watchFileDialog);

  watchUrlChanges(() => {
    resetState();
    // Per-reaction HPLC overrides describe the entry being left, not the one
    // being opened — "reaction 1 took two drops" does not carry over.
    guard(clearHplcInjectionState);

    // Same reasoning: a "✓ Internal ID set to MDX-0095" belongs to the entry
    // it was clicked in.
    guard(clearElnIdToBatchWrites);

    guard(ensurePanel);
    guard(renderFromState);

    guard(ensurePrintButtons);
    guard(ensureNextStepButtons);

    guard(ensureDictateButtons);
    guard(markDepletedSamplesInSelector);
    guard(scheduleHealthCheck);
  });

  guard(watchKetcherDialog);

  guard(observeCopyableFields);


  guard(injectLeftEllipsisForLocations);
  guard(initFilterFieldPicker);
  guard(initElnFilterFieldPicker);
  guard(initKeywordsFieldPicker);
  guard(initColumnManager);
  guard(initLocationPickerResize);
  guard(initInventoryLocationTree);

  // "Scan racks" in the Edit Locations dialog: a barcode scanner's Enter is
  // Save there, which made adding a shelf of racks one round trip per rack.
  // Off unless switched on in the options page.
  guard(initInventoryLocationScan);
  guard(initCreateLocationLink);
  guard(initFieldClipboard);
  guard(initFieldForms);
  guard(initFormClipboard);
  guard(initRegistrationSystems);
  guard(initRegistrationFormClipboard);
  guard(initFormRows);
  guard(initRegistrationFieldDelete);

  guard(injectMoleculeLinksStyles);
  guard(initElnShiftLeft);
  // Clicking a stoichiometry value: the table switches into edit mode and
  // grows, but the value (now its editor) stays where it was clicked; the
  // rest slides out of its way. Leaving edit mode the same in reverse.
  guard(initSteadyStoichEdit);
  guard(watchConsumedBatches);
  guard(watchInventoryWellStructure);
  guard(initInventoryGridColors);
  guard(initPlateLocationTooltip);
  guard(initRunPlatesTooltip);
  guard(initPlateLocationExport);
  guard(initPlateListLocations);
  guard(initMoleculePlateProtocols);
  // A batch field linking to another batch: the linked molecule's synonyms
  // in brackets after the link.
  guard(initBatchLinkSynonyms);
  // The molecule's first synonym on its own Batches and Samples tabs.
  guard(initOwnSynonym);
  guard(initPlateListExport);
  guard(initPlateMapStructureTooltip);
  guard(initPlateMapExport);
  guard(initHeatMapWellFields);

  // Assay window, signal window and Z′ per plate above a run's Data Summary,
  // from the control wells of the run's heat maps.
  guard(initRunAssayWindow);

  // A filter box over a run's readout table: molecule, plate or well, over
  // every page of the run, shown in CDD's own table.
  guard(initRunReadoutFilter);

  // Tick boxes in a run's plates table and one Delete selected for them.
  guard(initRunPlateDelete);

  // Control-layout editor: arm a control type, then drag a rectangle over the
  // wells (or click a row/column header) to set them all at once, plus named
  // layout presets per plate format. Inert until a brush is armed — CDD's
  // one-well click cycling is untouched otherwise.
  guard(initControlLayoutTools);
  guard(initRunFormTemplates);

  guard(initRegistrationProjectMirror);
  guard(initRegistrationFormDefault);

  // Registering a product straight out of a reaction: the Register link in a
  // stoichiometry row carries the entry's own ID (IDEMO-MDX-0014) across in its
  // URL, and the Create a New Entity page writes it into Internal ID.
  guard(initElnIdToRegistration);

  // Per-vault constants (Origin -> Synthesized) plus the amount out of the
  // stoichiometry row, both only on a registration opened FROM an ELN entry.
  guard(initRegistrationDefaults);

  // Insert link → Display Options: "Include structure" starts unticked.
  guard(initLinkStructureDefault);

  // Link search (@, Insert link, Bulk link): the exact match on top.
  guard(initLinkSearchRank);

  // Insert link on a batch or sample: its Internal ID (or the field set in
  // Settings) offered and preselected as the link's description.
  guard(initLinkAlias);

  // Inventory search: the exact hits (lifted first by the page-world hook)
  // also shown in a view-only "Exact" table above CDD's results.
  // OFF since 18.14.0, together with installInventoryExactFirst() in
  // inject/main.js — the table has nothing to show without it.
  // initInventoryExactTable();  (import it from ./features/ui-fixes/inventory-exact-table)

  // Selecting text in a stoichiometry table: CDD's Slate void turns
  // user-select off and hijacks the mouse into a block drag, so nothing in
  // the table could be copied. Both are lifted there, plus Ctrl/Cmd+click to
  // copy a single field.
  //
  // OFF since 15.4.3 — it loses ELN data. Insert an entity link with `@` and
  // then edit the stoichiometry table in the same page session, and the link
  // (and anything else typed since the page loaded) is gone: a Slate
  // transform throws `undefined is not iterable`, CDD's error boundary paints
  // "The last action caused an error", and the editor is recovered from an
  // earlier document. Bisected to this module with every other feature
  // switched off, one at a time; which part of it is at fault is still open —
  // rewriting `draggable` was the first suspect and replacing that with a
  // cancelled `dragstart` did NOT fix it, so the cause is elsewhere in the
  // file. Notes and the full measurement trail: docs/BACKLOG.md.
  //
  // To bring it back, re-add
  //   import {initStoichTableCopy} from "./features/ui-fixes/stoich-table-copy";
  // and call initStoichTableCopy() here.

  guard(initSlurpTypeDefault);
  guard(initSlurpPicklistDefaults);
  guard(initSlurpProtocolPicklistDefaults);
  guard(initReadoutClipboard);
  guard(initOptionsMenuLink);
  guard(initSavedSearchCopyLinks);
  guard(initSearchColumnCopy);
  guard(initElnTitle);
  guard(initElnStepArrows);
  guard(initRequiredFieldsTint);

  // Box Selection Framework (Phase 1): injects styles + a console debug handle.
  // Attaches no selection UI by itself — a consumer (e.g. multi-position sample
  // create, Phase 2) calls observeBoxGrids() to opt a grid into selection.
  guard(initBoxSelection);

  // Multi-position sample create (Phase 3): production batch create — one click
  // creates N samples (native first save + sequential replay of the rest).
  // Consumes the Box Selection SelectionContext; CDD's native Save is untouched
  // outside batch mode.
  guard(initMultiPositionSampleCreate);

  // Load the prefix->colour map into the in-memory cache and keep it live.
  // Called LAST so every feature that subscribed via onPrefixColorsChanged()
  // above gets notified once the initial map resolves, and again on any later
  // popup edit. Fire-and-forget: features render with the default look until the
  // (fast) storage read completes.
  guard(initPrefixColorCache);

  // Ten seconds after the page settles: which CDD anchors the features stand
  // on are missing (a CDD markup change). Warns once per page in the console.
  guard(scheduleHealthCheck);

  // Remembered densities: load the batch->density map, then re-render the
  // panel whenever it changes in any context (typing on another tab, deleting
  // from the options page) so fill offers appear/disappear live.
  guard(() => initDensityMemory().then(() => {
    guard(() => onDensityMemoryChanged(() => renderFromState()), "onDensityMemoryChanged");
  }), "initDensityMemory");

  // Experimental auto-fill (opt-in via the options checkbox): runs the
  // same fills the card buttons offer, sequentially, once the page settles.
  guard(initAutoFill);

  // Purity thresholds (fill + warn): badge and offers re-render when they
  // change in the options page.
  guard(() => initPurityThresholds().then(() => {
    guard(() => onPurityThresholdChanged(() => renderFromState()), "onPurityThresholdChanged");
  }), "initPurityThresholds");

  // The HPLC injection parameters. Fire-and-forget: the block paints with
  // the defaults until the (fast) storage read lands, and the block's own
  // listener repaints it then — no panel re-render involved, which is what
  // keeps focus in an input the user is typing in.
  //
  // The on/off flag is the exception: it adds and removes whole blocks, so
  // it does need a re-render. It has its own subscription for exactly that
  // reason — see the two listener sets in shared/hplc-injection.js.
  guard(initHplcSettings);
  guard(() => onHplcBlockEnabledChanged(() => renderFromState()), "onHplcBlockEnabledChanged");

  // Optional products section (panel + print).
  guard(() => initShowProducts().then(() => {
    guard(() => onShowProductsChanged(() => renderFromState()), "onShowProductsChanged");
  }), "initShowProducts");

  // Row name from synonym. Defaults to "suggest"; nothing that depends on it
  // runs until the mode has been read out of storage.
  guard(initFillRowName);

  // Remembered row names: load the molecule->name map, then re-render the
  // panel whenever it changes in any context (typing on another tab, deleting
  // from the options page) so fill offers appear/disappear live.
  guard(() => initNameMemory().then(() => {
    guard(() => onNameMemoryChanged(() => renderFromState()), "onNameMemoryChanged");
  }), "initNameMemory");

  // Writing this entry's ID onto a product's existing batch. Off by default:
  // it is the only thing in the panel that saves to a record rather than to
  // the stoichiometry table.
  guard(() => initElnIdToBatch().then(() => {
    guard(() => onElnIdToBatchChanged(() => renderFromState()), "onElnIdToBatchChanged");
  }), "initElnIdToBatch");

  // Which sources the panel draws from (stoichiometry tables / entity links
  // written into the entry body). The mention scan starts only once the flag
  // is known, so a disabled scan never fires a single request.
  guard(() => initPanelSources().then(() => {
    guard(() => onPanelSourcesChanged(() => renderFromState()), "onPanelSourcesChanged");
    guard(initElnMentions);
  }), "initPanelSources");

  // Extra rows in the heat-map well tooltip. Fire-and-forget: hovers before
  // the (fast) storage read completes just show CDD's native popup.
  guard(initHeatMapFieldsConfig);

  // The "Scan racks" button in CDD's Edit Locations dialog. Fire-and-forget:
  // the dialog watcher (initInventoryLocationScan) asks the cache each time a
  // dialog appears, and the cache's own subscription adds or removes the
  // button if the switch is flipped while one is open.
  guard(initInventoryScan);
}

init();