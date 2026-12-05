import type {
  DemoMember,
  DemoRequest,
  TimelineEvent,
} from "@/lib/domain/requests";
import type { Risk } from "@/lib/scheduling";

export const DEMO_GAPOKTAN = {
  name: "Gapoktan Sumber Rejeki",
  village: "Karangpetir",
  adm4: "33.02.08.2004",
};

export const DEMO_FACILITY = {
  name: "Pengering Karangpetir",
  village: "Karangpetir",
  adm4: "33.02.08.2004",
};

/** [ASUMSI] Kriteria petani kecil versi demo; ditetapkan terbuka sebelum periode layanan. */
export const SMALL_FARMER_CRITERIA = {
  version: 1,
  period: "2026",
  maxLandAreaHa: 0.5,
  maxHarvestKg: 2000,
  decidedBy: "Pengelola, Gapoktan, dan Penyuluh (contoh)",
  publishedAt: "2026-01-05T08:00:00+07:00",
  note:
    "Contoh kriteria untuk prototipe. Nilai final harus ditetapkan bersama sebelum periode layanan.",
};

/** [ASUMSI] Tarif demo Rp500/kg; biaya final dikonfirmasi setelah penimbangan. */
export const DEMO_TARIFF = {
  version: 1,
  perKgIdr: 500,
  note: "Tarif simulasi. Biaya final dikonfirmasi setelah penimbangan dan pemeriksaan.",
};

export const DEMO_MEMBERS: DemoMember[] = [
  {
    phone: "081200000001",
    name: "Slamet Riyadi",
    village: "Karangpetir",
    adm4: "33.02.08.2004",
    landAreaHa: 0.4,
    typicalHarvestKg: 1200,
    isSmallFarmer: true,
  },
  {
    phone: "081200000011",
    name: "Sukarman",
    village: "Karangpetir",
    adm4: "33.02.08.2004",
    landAreaHa: 1.2,
    typicalHarvestKg: 3200,
    isSmallFarmer: false,
  },
  {
    phone: "081200000012",
    name: "Marsih",
    village: "Tambaksogra",
    adm4: "33.02.21.2005",
    landAreaHa: 0.3,
    typicalHarvestKg: 850,
    isSmallFarmer: true,
  },
  {
    phone: "081200000013",
    name: "Warto",
    village: "Kebasen",
    adm4: "33.02.05.2009",
    landAreaHa: 0.45,
    typicalHarvestKg: 1800,
    isSmallFarmer: true,
  },
  {
    phone: "081200000014",
    name: "Painem",
    village: "Kalisalak",
    adm4: "33.02.05.2007",
    landAreaHa: 0.2,
    typicalHarvestKg: 600,
    isSmallFarmer: true,
  },
  {
    phone: "081200000015",
    name: "Joko Susilo",
    village: "Rempoah",
    adm4: "33.02.22.2005",
    landAreaHa: 2,
    typicalHarvestKg: 5200,
    isSmallFarmer: false,
  },
];

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

function iso(value: Date): string {
  return value.toISOString();
}

function hoursAgo(hours: number, now: Date): string {
  return iso(new Date(now.getTime() - hours * HOUR));
}

function hoursFromNow(hours: number, now: Date): string {
  return iso(new Date(now.getTime() + hours * HOUR));
}

function daysAgo(days: number, now: Date): string {
  return iso(new Date(now.getTime() - days * DAY));
}

function events(
  requestId: string,
  now: Date,
  items: Array<{
    hoursAgo: number;
    type: string;
    label: string;
    actor: string;
    note?: string;
  }>,
): TimelineEvent[] {
  return items.map((item, index) => ({
    id: `${requestId}-evt-${index + 1}`,
    at: hoursAgo(item.hoursAgo, now),
    type: item.type,
    label: item.label,
    actor: item.actor,
    note: item.note,
  }));
}

interface SeedInput {
  id: string;
  code: string;
  farmerName: string;
  phone: string;
  village: string;
  adm4: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  harvestPlanAt: string;
  estWeightKg: number;
  readyAt: string;
  serviceNeeds: string[];
  status: DemoRequest["status"];
  isSmallFarmer: boolean;
  assistedBy?: string;
  moisturePct?: number | null;
  actualWeightKg?: number | null;
  arrivedAt?: string | null;
  cycleStartAt?: string | null;
  cycleEndAt?: string | null;
  risk?: Risk | null;
  riskReasons?: string[];
  finalMoisturePct?: number | null;
  estCostIdr?: number;
  timeline: TimelineEvent[];
}

function makeRequest(input: SeedInput): DemoRequest {
  return {
    gapoktanName: DEMO_GAPOKTAN.name,
    estCostIdr: Math.round(input.estWeightKg * DEMO_TARIFF.perKgIdr),
    ...input,
  };
}

/**
 * Data demo sengaja selalu berlabel “Simulasi” di UI. Tanggal dibuat relatif
 * terhadap saat pertama dibuka agar portal terasa hidup saat dipresentasikan.
 */
export function seedRequests(now = new Date()): DemoRequest[] {
  const gapoktan = DEMO_GAPOKTAN.name;
  const petani = "Slamet Riyadi";

  return [
    makeRequest({
      id: "req-terjadwal",
      code: "GS-2026-0037",
      farmerName: petani,
      phone: "081200000001",
      village: "Karangpetir",
      adm4: "33.02.08.2004",
      createdBy: petani,
      createdAt: daysAgo(2, now),
      updatedAt: hoursAgo(18, now),
      harvestPlanAt: hoursAgo(26, now),
      estWeightKg: 1200,
      readyAt: hoursAgo(2, now),
      serviceNeeds: ["Pengeringan gabah"],
      status: "terjadwal",
      isSmallFarmer: true,
      moisturePct: 25.8,
      actualWeightKg: 1180,
      arrivedAt: hoursAgo(24, now),
      cycleStartAt: hoursFromNow(2, now),
      cycleEndAt: hoursFromNow(14, now),
      risk: "TINGGI",
      riskReasons: [
        "Kadar air 25,8% (≥ 24%)",
        "26 jam sejak panen (≥ 24 jam)",
      ],
      timeline: events("req-terjadwal", now, [
        { hoursAgo: 48, type: "diajukan", label: "Pengajuan diterima", actor: petani },
        { hoursAgo: 26, type: "diterima", label: "Gabah diterima dan ditimbang", actor: "Mas Andi" },
        { hoursAgo: 24, type: "dinilai", label: "Kadar air diukur, risiko Tinggi", actor: "Mas Andi" },
        {
          hoursAgo: 18,
          type: "terjadwal",
          label: "Giliran disusun untuk siklus 14.00 WIB",
          actor: "Mas Andi",
          note: "Rekomendasi sistem disahkan operator.",
        },
      ]),
    }),
    makeRequest({
      id: "req-selesai",
      code: "GS-2026-0029",
      farmerName: petani,
      phone: "081200000001",
      village: "Karangpetir",
      adm4: "33.02.08.2004",
      createdBy: petani,
      createdAt: daysAgo(5, now),
      updatedAt: daysAgo(2, now),
      harvestPlanAt: daysAgo(4, now),
      estWeightKg: 800,
      readyAt: daysAgo(4, now),
      serviceNeeds: ["Pengeringan gabah"],
      status: "selesai",
      isSmallFarmer: true,
      moisturePct: 21.9,
      actualWeightKg: 790,
      arrivedAt: hoursAgo(100, now),
      cycleStartAt: hoursAgo(90, now),
      cycleEndAt: hoursAgo(78, now),
      risk: "SEDANG",
      riskReasons: ["Kadar air 21,9% (≥ 20%)", "14 jam sejak panen (≥ 12 jam)"],
      finalMoisturePct: 13.8,
      estCostIdr: 395_000,
      timeline: events("req-selesai", now, [
        { hoursAgo: 120, type: "diajukan", label: "Pengajuan diterima", actor: petani },
        { hoursAgo: 100, type: "diterima", label: "Gabah diterima dan ditimbang", actor: "Mas Andi" },
        { hoursAgo: 96, type: "dinilai", label: "Kadar air diukur, risiko Sedang", actor: "Mas Andi" },
        { hoursAgo: 92, type: "terjadwal", label: "Giliran disusun", actor: "Mas Andi" },
        { hoursAgo: 91, type: "terkonfirmasi", label: "Giliran dikonfirmasi petani", actor: petani },
        { hoursAgo: 90, type: "berjalan", label: "Pengeringan dimulai", actor: "Mas Andi" },
        {
          hoursAgo: 78,
          type: "selesai",
          label: "Pengeringan selesai, kadar air akhir 13,8%",
          actor: "Mas Andi",
        },
      ]),
    }),
    makeRequest({
      id: "req-menunggu",
      code: "GS-2026-0041",
      farmerName: petani,
      phone: "081200000001",
      village: "Karangpetir",
      adm4: "33.02.08.2004",
      createdBy: petani,
      createdAt: hoursAgo(6, now),
      updatedAt: hoursAgo(5, now),
      harvestPlanAt: hoursFromNow(28, now),
      estWeightKg: 1500,
      readyAt: hoursFromNow(36, now),
      serviceNeeds: ["Pengeringan gabah", "Pendampingan pickup"],
      status: "menunggu_penerimaan",
      isSmallFarmer: true,
      timeline: events("req-menunggu", now, [
        { hoursAgo: 6, type: "diajukan", label: "Pengajuan diterima", actor: petani },
        {
          hoursAgo: 5,
          type: "menunggu_penerimaan",
          label: "Menunggu penerimaan",
          actor: "Mas Andi",
          note: "Fasilitas sedang penuh.",
        },
      ]),
    }),
    makeRequest({
      id: "req-sukarman",
      code: "GS-2026-0040",
      farmerName: "Sukarman",
      phone: "081200000011",
      village: "Karangpetir",
      adm4: "33.02.08.2004",
      createdBy: "Siti Aminah",
      assistedBy: gapoktan,
      createdAt: daysAgo(1, now),
      updatedAt: hoursAgo(16, now),
      harvestPlanAt: hoursAgo(20, now),
      estWeightKg: 3000,
      readyAt: hoursAgo(18, now),
      serviceNeeds: ["Pengeringan gabah"],
      status: "dinilai",
      isSmallFarmer: false,
      moisturePct: 22.4,
      actualWeightKg: 2980,
      arrivedAt: hoursAgo(18, now),
      risk: "SEDANG",
      riskReasons: ["Kadar air 22,4% (≥ 20%)", "20 jam sejak panen (≥ 12 jam)"],
      timeline: events("req-sukarman", now, [
        { hoursAgo: 24, type: "diajukan", label: "Pengajuan diterima (pendampingan Gapoktan)", actor: "Siti Aminah" },
        { hoursAgo: 18, type: "diterima", label: "Gabah diterima dan ditimbang", actor: "Mas Andi" },
        { hoursAgo: 16, type: "dinilai", label: "Kadar air diukur, risiko Sedang", actor: "Mas Andi" },
      ]),
    }),
    makeRequest({
      id: "req-marsih",
      code: "GS-2026-0042",
      farmerName: "Marsih",
      phone: "081200000012",
      village: "Tambaksogra",
      adm4: "33.02.21.2005",
      createdBy: "Siti Aminah",
      assistedBy: gapoktan,
      createdAt: hoursAgo(9, now),
      updatedAt: hoursAgo(4, now),
      harvestPlanAt: hoursAgo(10, now),
      estWeightKg: 850,
      readyAt: hoursAgo(4, now),
      serviceNeeds: ["Pengeringan gabah"],
      status: "diterima",
      isSmallFarmer: true,
      actualWeightKg: 840,
      arrivedAt: hoursAgo(4, now),
      timeline: events("req-marsih", now, [
        { hoursAgo: 9, type: "diajukan", label: "Pengajuan diterima", actor: "Siti Aminah" },
        { hoursAgo: 4, type: "diterima", label: "Gabah diterima dan ditimbang", actor: "Mas Andi" },
      ]),
    }),
    makeRequest({
      id: "req-warto",
      code: "GS-2026-0043",
      farmerName: "Warto",
      phone: "081200000013",
      village: "Kebasen",
      adm4: "33.02.05.2009",
      createdBy: "Siti Aminah",
      assistedBy: gapoktan,
      createdAt: hoursAgo(3, now),
      updatedAt: hoursAgo(3, now),
      harvestPlanAt: hoursFromNow(22, now),
      estWeightKg: 1800,
      readyAt: hoursFromNow(30, now),
      serviceNeeds: ["Pengeringan gabah"],
      status: "diajukan",
      isSmallFarmer: true,
      timeline: events("req-warto", now, [
        { hoursAgo: 3, type: "diajukan", label: "Pengajuan diterima", actor: "Siti Aminah" },
      ]),
    }),
  ];
}

export function seedVerifications(now = new Date()): Array<{
  farmerPhone: string;
  isSmall: boolean;
  criteriaVersion: number;
  note: string;
  verifiedBy: string;
  verifiedAt: string;
}> {
  return DEMO_MEMBERS.map((member) => ({
    farmerPhone: member.phone,
    isSmall: member.isSmallFarmer,
    criteriaVersion: SMALL_FARMER_CRITERIA.version,
    note: member.isSmallFarmer
      ? `Luas ${member.landAreaHa} ha dan panen ±${member.typicalHarvestKg} kg, memenuhi kriteria.`
      : `Luas ${member.landAreaHa} ha atau panen ±${member.typicalHarvestKg} kg, di atas kriteria.`,
    verifiedBy: "Siti Aminah",
    verifiedAt: hoursAgo(72, now),
  }));
}
