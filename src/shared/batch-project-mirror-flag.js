// shared/batch-project-mirror-flag.js — on a molecule's "Add a Batch" panel,
// a copy of the Project select beside "Add this batch".
// On by default; an explicit `false` in storage turns it off.

import { createBooleanFlag } from "./boolean-flag.js";

export const BATCH_PROJECT_MIRROR_STORAGE_KEY = "cddBatchProjectMirror";

const flag = createBooleanFlag(BATCH_PROJECT_MIRROR_STORAGE_KEY, true);

export const getBatchProjectMirrorEnabled = flag.get;
export const saveBatchProjectMirrorEnabled = flag.save;
export const isBatchProjectMirrorEnabled = flag.isEnabled;
export const onBatchProjectMirrorChanged = flag.onChanged;
export const initBatchProjectMirror = flag.init;
