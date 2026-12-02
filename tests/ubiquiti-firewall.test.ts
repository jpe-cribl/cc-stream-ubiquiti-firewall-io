import { readFileSync } from "node:fs";
import * as path from "node:path";
import { describe, expect, it } from "vitest";
import type { CriblEvent } from "./cribl-client.js";
import { getInstalledPackId, makeClient } from "./test-helpers.js";

const FIXTURE_DIR = path.join(
  import.meta.dirname,
  "fixtures",
  "ubiquiti_firewall",
);

function loadEvents(name: string): CriblEvent[] {
  return JSON.parse(
    readFileSync(path.join(FIXTURE_DIR, `${name}.json`), "utf-8"),
  ) as CriblEvent[];
}

describe("Ubiquiti firewall optional outputs", () => {
  it("keeps outputs disabled and passes headerless lines through", async () => {
    const client = makeClient();
    const packId = getInstalledPackId();

    for (const name of ["deny-tcp", "accept-udp", "no-header"]) {
      const events = loadEvents(name);
      const sampleId = await client.saveSample(name, events);
      try {
        const output = await client.runPipeline("ubiquiti_firewall", sampleId, {
          pack: packId,
        });
        expect(output).toHaveLength(1);
        const event = output[0];
        if (event === undefined) throw new Error(`No output for ${name}`);

        expect(event._raw).toBe(events[0]?._raw);
        expect(event).not.toHaveProperty("ocsf");
        expect(event).not.toHaveProperty("action");
        expect(event).not.toHaveProperty("src");
        if (name === "no-header") {
          expect(
            Object.keys(event).some((field) => field.startsWith("fw_")),
          ).toBe(false);
        }
      } finally {
        await client.deleteSample(sampleId);
      }
    }
  });
});
