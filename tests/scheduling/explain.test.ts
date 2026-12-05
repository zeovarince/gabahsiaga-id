import { describe, expect, it } from "vitest";
import {
  assessLots,
  explainTurn,
  rankLots,
  table1Config,
  table1Lots,
  table1Now,
} from "../../lib/scheduling";
import type { RankedLot } from "../../lib/scheduling";

function table1Ranked(): RankedLot[] {
  return rankLots(assessLots(table1Lots(), table1Config(), table1Now()).assessed);
}

describe("explainTurn — Mengapa giliran saya?", () => {
  it("menjelaskan risiko dan dasar kadar air tanpa istilah teknis", () => {
    const explanation = explainTurn("C", table1Ranked());
    expect(explanation).not.toBeNull();
    expect(explanation?.rank).toBe(1);
    expect(explanation?.total).toBe(6);
    expect(explanation?.sentences).toHaveLength(2);
    expect(explanation?.text).toContain("risiko Tinggi");
    expect(explanation?.text).toContain("kadar air 24,9%");
    expect(explanation?.text.toLocaleLowerCase("id")).not.toContain("comparator");
  });

  it("menyebut aturan petani kecil saat risiko sama", () => {
    const explanation = explainTurn("B", table1Ranked());
    expect(explanation?.rank).toBe(4);
    expect(explanation?.text).toContain("risiko Sedang");
    expect(explanation?.text.toLocaleLowerCase("id")).toContain("petani kecil");
  });

  it("menyebut risiko lebih tinggi bagi lot yang berada di belakang", () => {
    const explanation = explainTurn("D", table1Ranked());
    expect(explanation?.rank).toBe(6);
    expect(explanation?.text.toLocaleLowerCase("id")).toContain("risiko lebih tinggi");
  });

  it("menambahkan perkiraan baru saat giliran bergeser", () => {
    const explanation = explainTurn("A", table1Ranked(), { newEstimate: "18.30 WIB" });
    expect(explanation?.text).toContain("Perkiraan giliran baru: 18.30 WIB.");
  });

  it("mengembalikan null untuk lot yang tidak ada", () => {
    expect(explainTurn("TIDAK-ADA", table1Ranked())).toBeNull();
  });
});
