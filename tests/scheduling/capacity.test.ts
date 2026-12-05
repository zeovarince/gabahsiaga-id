import { describe, expect, it } from "vitest";
import {
  capacityEstimate,
  KARANGPETIR_PRESET,
} from "../../lib/scheduling";

describe("capacityEstimate — T8 Karangpetir", () => {
  it("70 ton, 3,5 ton/siklus, 12 jam/siklus -> 20 siklus, 240 jam, 10 hari", () => {
    const result = capacityEstimate(
      KARANGPETIR_PRESET.tons,
      KARANGPETIR_PRESET.capacityPerCycleTons,
      KARANGPETIR_PRESET.hoursPerCycle,
    );
    expect(result).toEqual({ cycles: 20, hours: 240, days: 10 });
    expect(result.cycles).toBe(KARANGPETIR_PRESET.expectedCycles);
    expect(result.hours).toBe(KARANGPETIR_PRESET.expectedHours);
    expect(result.days).toBe(KARANGPETIR_PRESET.expectedDays);
  });

  it("membulatkan siklus ke atas", () => {
    expect(capacityEstimate(10, 3.5, 12)).toEqual({
      cycles: 3,
      hours: 36,
      days: 1.5,
    });
  });

  it("tidak menambah siklus karena galat pecahan", () => {
    expect(capacityEstimate(7, 3.5, 12).cycles).toBe(2);
    expect(capacityEstimate(10.5, 3.5, 12).cycles).toBe(3);
  });

  it("total nol menghasilkan nol siklus", () => {
    expect(capacityEstimate(0, 3.5, 12)).toEqual({ cycles: 0, hours: 0, days: 0 });
  });

  it("menolak input tidak valid", () => {
    expect(() => capacityEstimate(-1, 3.5, 12)).toThrow(/Total gabah/);
    expect(() => capacityEstimate(70, 0, 12)).toThrow(/Kapasitas/);
    expect(() => capacityEstimate(70, 3.5, 0)).toThrow(/Durasi/);
    expect(() => capacityEstimate(Number.NaN, 3.5, 12)).toThrow(/Total gabah/);
  });
});
