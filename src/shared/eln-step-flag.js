// shared/eln-step-flag.js — ‹ › arrows beside an ELN entry's ID that open
// your previous / next entry (by creation date, in the selected projects).
// On by default; an explicit `false` in storage turns it off.

import { createBooleanFlag } from "./boolean-flag.js";

export const ELN_STEP_STORAGE_KEY = "cddElnStep";

const flag = createBooleanFlag(ELN_STEP_STORAGE_KEY, true);

export const getElnStepEnabled = flag.get;
export const saveElnStepEnabled = flag.save;
export const isElnStepEnabled = flag.isEnabled;
export const onElnStepChanged = flag.onChanged;
export const initElnStep = flag.init;
