// shared/required-fields-flag.js — tint the empty fields CDD requires in
// batch / sample / registration forms.
// On by default; an explicit `false` in storage turns it off.

import { createBooleanFlag } from "./boolean-flag.js";

export const REQUIRED_FIELDS_STORAGE_KEY = "cddRequiredFieldsTint";

const flag = createBooleanFlag(REQUIRED_FIELDS_STORAGE_KEY, true);

export const getRequiredFieldsEnabled = flag.get;
export const saveRequiredFieldsEnabled = flag.save;
export const isRequiredFieldsEnabled = flag.isEnabled;
export const onRequiredFieldsChanged = flag.onChanged;
export const initRequiredFields = flag.init;
