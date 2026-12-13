import { describe, expect, it } from "vitest";
import { BAUD_RATES } from "./types.ts";
import { nearestRate } from "../components/BaudRateField.tsx";

describe("BAUD_RATES presets", () => {
  it("stays sorted and unique", () => {
    expect([...BAUD_RATES].sort((a, b) => a - b)).toEqual(BAUD_RATES);
    expect(new Set(BAUD_RATES).size).toBe(BAUD_RATES.length);
  });

  // Issue #63: the list used to carry 43 entries (134, 1800, 76800, 3.5M…).
  // A near-miss option sits right next to the right one, and picking it still
  // opens the port, so the mistake only surfaces as garbage on the wire.
  it("keeps only common rates inside 1200..2000000", () => {
    expect(BAUD_RATES[0]).toBe(1200);
    expect(BAUD_RATES[BAUD_RATES.length - 1]).toBe(2000000);
    expect(BAUD_RATES.length).toBeLessThanOrEqual(24);
    expect(BAUD_RATES).not.toContain(76800);
    expect(BAUD_RATES).not.toContain(4000000);
  });

  it("includes the default and the rates the reporter asked for", () => {
    for (const rate of [9600, 57600, 115200, 921600, 56000, 512000]) {
      expect(BAUD_RATES).toContain(rate);
    }
  });
});

describe("nearestRate", () => {
  it("snaps an off-list value to the closest preset", () => {
    expect(nearestRate(76800, BAUD_RATES)).toBe(57600);
    expect(nearestRate(4000000, BAUD_RATES)).toBe(2000000);
    expect(nearestRate(100, BAUD_RATES)).toBe(1200);
  });

  it("returns the value itself when it is already a preset", () => {
    expect(nearestRate(115200, BAUD_RATES)).toBe(115200);
  });

  it("falls back to 115200 for an empty preset list", () => {
    expect(nearestRate(9600, [])).toBe(115200);
  });
});
