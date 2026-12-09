import { test } from "node:test";
import assert from "node:assert/strict";

import { plateHeatMapRequest } from "../src/content/api/run-heat-maps.js";

test("plateHeatMapRequest asks for the plate's Turbo frame, not the retired .js", () => {
    const { url, headers } = plateHeatMapRequest("6772", "755607", "885335", "894492");
    assert.equal(url, "/vaults/6772/runs/755607/heat_maps/885335?readout_definition_id=894492");
    assert.equal(headers["Turbo-Frame"], "heat_map_frame_plate_885335");
    assert.equal(headers.Accept, "text/html");
});
