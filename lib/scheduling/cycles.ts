import { validatePlanningConfig } from "./config";
import { formatDecimal, formatPercent } from "./format";
import type {
  CyclePlan,
  CyclePlanResult,
  Machine,
  PlannedItem,
  PlanningConfig,
  RankedLot,
  SkippedLot,
} from "./types";

const MS_PER_HOUR = 3_600_000;
const EPSILON = 1e-9;

function assertMachine(machine: Machine): void {
  if (!machine.id) throw new Error("Mesin harus memiliki id.");
  if (!Number.isFinite(machine.capacityKg) || machine.capacityKg <= 0) {
    throw new Error(`Kapasitas mesin ${machine.id} harus lebih besar dari nol.`);
  }
  if (!Number.isFinite(machine.cycleHours) || machine.cycleHours <= 0) {
    throw new Error(`Durasi siklus mesin ${machine.id} harus lebih besar dari nol.`);
  }
  if (!Number.isFinite(machine.minLoadKg) || machine.minLoadKg < 0) {
    throw new Error(`Batas muatan mesin ${machine.id} tidak valid.`);
  }
  if (machine.minLoadKg > machine.capacityKg) {
    throw new Error(`Batas muatan mesin ${machine.id} melebihi kapasitasnya.`);
  }
  if (!Number.isFinite(machine.maxMoistureGapPct) || machine.maxMoistureGapPct < 0) {
    throw new Error(`Batas selisih kadar air mesin ${machine.id} tidak valid.`);
  }
  if (machine.freeAt && !Number.isFinite(machine.freeAt.getTime())) {
    throw new Error(`Waktu bebas mesin ${machine.id} tidak valid.`);
  }
}

function normalizeTarget(value: number | null | undefined): number | null {
  if (value == null || !Number.isFinite(value)) return null;
  return value;
}

function targetsCompatible(a: number | null, b: number | null): boolean {
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  return Math.abs(a - b) < EPSILON;
}

function maxDate(dates: Date[]): Date {
  return dates.reduce((latest, current) => (current.getTime() > latest.getTime() ? current : latest));
}

function addHours(date: Date, hours: number): Date {
  return new Date(date.getTime() + hours * MS_PER_HOUR);
}

/**
 * Alokasi lot berperingkat ke siklus mesin (greedy, dapat dijelaskan).
 *
 * Aturan penting:
 * - Lot diisi mengikuti urutan peringkat. Bila lot berikutnya tidak muat atau
 *   tidak kompatibel, siklus ditutup; lot sesudahnya tidak boleh menyalip.
 * - Lot yang tidak mungkin dijadwalkan (terlalu berat / tidak dapat ditelusuri)
 *   ditandai `skipped` dengan alasan, tetap mempertahankan peringkatnya.
 * - Muatan di bawah `minLoadKg` menjadi `MENUNGGU_KONSOLIDASI`, bukan dibuang.
 *
 * @param ranked hasil `rankLots`, sudah terurut peringkat
 * @param machines mesin aktif pada fasilitas
 * @param config parameter operasi (batas tunggu konsolidasi)
 * @param now waktu perencanaan; mesin tanpa `freeAt` dianggap bebas saat ini
 */
export function planCycles(
  ranked: RankedLot[],
  machines: Machine[],
  config: PlanningConfig,
  now: Date,
): CyclePlanResult {
  validatePlanningConfig(config);
  if (!Number.isFinite(now.getTime())) throw new Error("Waktu perencanaan tidak valid.");
  machines.forEach(assertMachine);

  if (machines.length === 0) {
    return {
      cycles: [],
      skipped: [...ranked]
        .sort((a, b) => a.rank - b.rank)
        .map((item) => ({
          ranked: item,
          status: "TERLEWATI" as const,
          reasons: ["Tidak ada mesin aktif untuk menjadwalkan lot ini."],
        })),
    };
  }

  const ordered = [...ranked].sort((a, b) => a.rank - b.rank);
  const largestCapacity = Math.max(...machines.map((machine) => machine.capacityKg));
  const skipped: SkippedLot[] = [];
  const queue: RankedLot[] = [];

  for (const item of ordered) {
    const weight = item.lot.weightKg;
    if (!Number.isFinite(weight) || weight <= 0) {
      skipped.push({
        ranked: item,
        status: "TERLEWATI",
        reasons: ["Berat lot tidak valid untuk dijadwalkan."],
      });
      continue;
    }
    if (item.lot.traceable === false) {
      skipped.push({
        ranked: item,
        status: "TERLEWATI",
        reasons: ["Lot tidak dapat ditelusuri sehingga tidak boleh dikonsolidasikan."],
      });
      continue;
    }
    if (weight > largestCapacity + EPSILON) {
      skipped.push({
        ranked: item,
        status: "TERLEWATI",
        reasons: [
          `Berat ${formatDecimal(weight)} kg melebihi kapasitas mesin terbesar (${formatDecimal(largestCapacity)} kg).`,
        ],
      });
      continue;
    }
    queue.push(item);
  }

  const machineFree = new Map<string, Date>(
    machines.map((machine) => [machine.id, machine.freeAt ?? now]),
  );
  const cycles: CyclePlan[] = [];

  while (queue.length > 0) {
    const anchor = queue.shift() as RankedLot;
    const weight = anchor.lot.weightKg;
    const fittingMachines = machines.filter(
      (machine) => weight <= machine.capacityKg + EPSILON,
    );
    const machine = fittingMachines.reduce((best, candidate) => {
      const bestFree = (machineFree.get(best.id) as Date).getTime();
      const candidateFree = (machineFree.get(candidate.id) as Date).getTime();
      if (candidateFree !== bestFree) return candidateFree < bestFree ? candidate : best;
      return candidate.id.localeCompare(best.id, "id") < 0 ? candidate : best;
    });

    const items: RankedLot[] = [anchor];
    let totalWeightKg = weight;
    let moistureMinPct = anchor.lot.moisturePct;
    let moistureMaxPct = anchor.lot.moisturePct;
    const targetMoisturePct = normalizeTarget(anchor.lot.targetMoisturePct);

    // Isi siklus dengan lot berikutnya selama tetap memenuhi kendala fisik.
    while (queue.length > 0) {
      const next = queue[0];
      const nextWeight = next.lot.weightKg;
      if (totalWeightKg + nextWeight > machine.capacityKg + EPSILON) break;
      if (!targetsCompatible(targetMoisturePct, normalizeTarget(next.lot.targetMoisturePct))) {
        break;
      }

      const candidateMin = Math.min(
        moistureMinPct ?? Number.POSITIVE_INFINITY,
        next.lot.moisturePct ?? Number.POSITIVE_INFINITY,
      );
      const candidateMax = Math.max(
        moistureMaxPct ?? Number.NEGATIVE_INFINITY,
        next.lot.moisturePct ?? Number.NEGATIVE_INFINITY,
      );
      const candidateGap = candidateMax - candidateMin;
      if (candidateGap > machine.maxMoistureGapPct + EPSILON) break;

      queue.shift();
      items.push(next);
      totalWeightKg += nextWeight;
      moistureMinPct = Number.isFinite(candidateMin) ? candidateMin : null;
      moistureMaxPct = Number.isFinite(candidateMax) ? candidateMax : null;
    }

    const freeAt = machineFree.get(machine.id) as Date;
    // Siklus baru dapat mulai setelah mesin bebas DAN semua lot sudah tiba.
    const plannedStart = maxDate([freeAt, ...items.map((item) => item.lot.arrivedAt)]);
    const plannedEnd = addHours(plannedStart, machine.cycleHours);
    machineFree.set(machine.id, plannedEnd);

    const moistureGapPct =
      moistureMinPct != null && moistureMaxPct != null
        ? Math.round((moistureMaxPct - moistureMinPct) * 10) / 10
        : null;
    const belowMinLoad = totalWeightKg + EPSILON < machine.minLoadKg;
    const reasons: string[] = [
      `Muatan ${formatDecimal(totalWeightKg)} kg dari kapasitas ${formatDecimal(machine.capacityKg)} kg.`,
    ];

    if (belowMinLoad) {
      const deadline = addHours(plannedStart, config.consolidationWaitHours);
      reasons.push(
        `Muatan di bawah batas operasi ${formatDecimal(machine.minLoadKg)} kg; menunggu konsolidasi hingga ${formatClock(deadline)}.`,
      );
    }
    if (moistureGapPct != null && items.length > 1) {
      reasons.push(
        `Selisih kadar air ${formatPercent(moistureGapPct)} (batas ${formatPercent(machine.maxMoistureGapPct)}).`,
      );
    }

    const plannedItems: PlannedItem[] = items.map((item) => ({
      lot: item.lot,
      rank: item.rank,
      risk: item.risk,
      weightKg: item.lot.weightKg,
      moisturePct: item.lot.moisturePct,
    }));

    cycles.push({
      id: `cycle-${cycles.length + 1}`,
      machineId: machine.id,
      machineName: machine.name,
      items: plannedItems,
      totalWeightKg,
      moistureMinPct,
      moistureMaxPct,
      moistureGapPct,
      targetMoisturePct,
      plannedStart,
      plannedEnd,
      status: belowMinLoad ? "MENUNGGU_KONSOLIDASI" : "RENCANA",
      reasons,
    });
  }

  return { cycles, skipped };
}

function formatClock(date: Date): string {
  // Representasi ringkas waktu lokal WIB; hindari dependensi Intl di logika.
  const wib = new Date(date.getTime() + 7 * MS_PER_HOUR);
  const hours = String(wib.getUTCHours()).padStart(2, "0");
  const minutes = String(wib.getUTCMinutes()).padStart(2, "0");
  return `${hours}.${minutes} WIB`;
}
