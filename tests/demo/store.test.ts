import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cancelRequest,
  clearDraft,
  clearPending,
  confirmRequest,
  createRequest,
  generateRequestCode,
  getRequestByCode,
  loadDraft,
  loadMembers,
  loadPending,
  loadRequests,
  resetDemoData,
  saveDraft,
  savePending,
  verifyMember,
  type CreateRequestInput,
} from "@/lib/demo/store";

/**
 * Store demo memakai `window.localStorage`. Test ini mengganti `window`
 * dengan penyimpanan in-memory agar alur CRUD bisa diuji tanpa browser.
 */
const storage = new Map<string, string>();

function fakeWindow() {
  return {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => {
        storage.set(key, value);
      },
      removeItem: (key: string) => {
        storage.delete(key);
      },
    },
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => true,
  };
}

function makeInput(overrides: Partial<CreateRequestInput> = {}): CreateRequestInput {
  return {
    farmerName: "Slamet Riyadi",
    phone: "081200000001",
    village: "Karangpetir",
    adm4: "33.02.08.2004",
    harvestPlanAt: "2026-06-01T07:00:00.000Z",
    estWeightKg: 1200,
    readyAt: "2026-06-02T07:00:00.000Z",
    serviceNeeds: ["Pengeringan gabah"],
    isSmallFarmer: true,
    createdBy: "Slamet Riyadi",
    ...overrides,
  };
}

beforeEach(() => {
  storage.clear();
  vi.stubGlobal("window", fakeWindow());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("data demo", () => {
  it("memuat enam permohonan contoh", () => {
    const requests = loadRequests();
    expect(requests).toHaveLength(6);
    expect(requests.map((request) => request.code)).toContain("GS-2026-0037");
  });

  it("menghitung kode berikutnya dari kode tertinggi", () => {
    const code = generateRequestCode(loadRequests());
    expect(code).toMatch(/^GS-\d{4}-\d{4}$/);
    const year = new Date().getFullYear();
    expect(code).toBe(`GS-${year}-0044`);
  });

  it("membuat permohonan baru berstatus diajukan dan menyimpannya", () => {
    const created = createRequest(makeInput());

    expect(created.status).toBe("diajukan");
    expect(created.code).toBe(`GS-${new Date().getFullYear()}-0044`);
    expect(created.estCostIdr).toBe(1200 * 500);
    expect(created.timeline).toHaveLength(1);
    expect(created.timeline[0].type).toBe("diajukan");

    const stored = loadRequests().find((request) => request.id === created.id);
    expect(stored?.code).toBe(created.code);
    expect(loadRequests()).toHaveLength(7);
  });

  it("menandai pengajuan atas nama anggota", () => {
    const created = createRequest(
      makeInput({ farmerName: "Sukarman", phone: "081200000011", assistedBy: "Siti Aminah" }),
    );

    expect(created.assistedBy).toBe("Siti Aminah");
    expect(created.timeline[0].label).toContain("pendampingan Gapoktan");
  });

  it("mencari permohonan dengan kode dan nomor HP yang dinormalkan", () => {
    expect(getRequestByCode("gs-2026-0037", "+62 812-0000-0001")?.id).toBe("req-terjadwal");
    expect(getRequestByCode("GS-2026-0037", "081200000099")).toBeNull();
  });
});

describe("konfirmasi dan pembatalan giliran", () => {
  it("mengonfirmasi permohonan berstatus terjadwal", () => {
    const updated = confirmRequest("req-terjadwal", "Slamet Riyadi");

    expect(updated?.status).toBe("terkonfirmasi");
    expect(updated?.timeline.at(-1)?.type).toBe("terkonfirmasi");
  });

  it("tidak mengubah permohonan yang belum terjadwal", () => {
    const before = loadRequests().find((request) => request.id === "req-selesai");
    const updated = confirmRequest("req-selesai", "Slamet Riyadi");

    expect(updated?.status).toBe("selesai");
    expect(updated?.timeline).toHaveLength(before?.timeline.length ?? 0);
  });

  it("membatalkan permohonan aktif beserta alasannya", () => {
    const updated = cancelRequest("req-menunggu", "Panen mundur.", "Slamet Riyadi");

    expect(updated?.status).toBe("dibatalkan");
    const event = updated?.timeline.at(-1);
    expect(event?.type).toBe("dibatalkan");
    expect(event?.note).toBe("Panen mundur.");
  });

  it("tidak membatalkan permohonan yang sudah selesai", () => {
    expect(cancelRequest("req-selesai", "Uji", "Slamet Riyadi")?.status).toBe("selesai");
  });
});

describe("verifikasi petani kecil", () => {
  it("menyimpan keputusan Gapoktan dan memakainya di daftar anggota", () => {
    verifyMember("081200000011", true, "Luas 1,2 ha; verifikasi ulang.", "Siti Aminah");

    const sukarman = loadMembers().find((member) => member.phone === "081200000011");
    expect(sukarman?.isSmallFarmer).toBe(true);
    expect(sukarman?.verifiedAt).toBeTruthy();
    expect(sukarman?.note).toContain("verifikasi ulang");
  });

  it("mengganti keputusan sebelumnya, bukan menumpuk", () => {
    verifyMember("081200000011", true, "Pertama.", "Siti Aminah");
    verifyMember("081200000011", false, "Kedua.", "Siti Aminah");

    const sukarman = loadMembers().find((member) => member.phone === "081200000011");
    expect(sukarman?.isSmallFarmer).toBe(false);
    expect(sukarman?.note).toBe("Kedua.");
  });
});

describe("draf dan antrean offline", () => {
  it("menyimpan, memuat, dan menghapus draf per nomor HP", () => {
    saveDraft("081200000001", { step: 2, form: { weight: "1200" } });

    expect(loadDraft<{ step: number }>("+62 812-0000-0001")?.step).toBe(2);

    clearDraft("081200000001");
    expect(loadDraft("081200000001")).toBeNull();
  });

  it("menyimpan dan mengirim ulang permohonan tertunda", () => {
    const payload = makeInput();
    savePending("081200000001", payload);

    expect(loadPending("+62 812-0000-0001")?.estWeightKg).toBe(1200);

    clearPending("081200000001");
    expect(loadPending("081200000001")).toBeNull();
  });

  it("mengabaikan data draf yang rusak", () => {
    storage.set("gsi.draft.v1.081200000001", "{bukan json");
    expect(loadDraft("081200000001")).toBeNull();
  });

  it("mengembalikan data ke seed saat direset", () => {
    createRequest(makeInput());
    expect(loadRequests()).toHaveLength(7);

    resetDemoData();
    expect(loadRequests()).toHaveLength(6);
  });
});
