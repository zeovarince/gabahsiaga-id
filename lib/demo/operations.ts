import type { Machine, PlanningConfig } from "@/lib/scheduling";

export const DEMO_MACHINES: Machine[] = [
  { id: "dryer-1", name: "Pengering 1", capacityKg: 3_500, cycleHours: 12, minLoadKg: 500, maxMoistureGapPct: 5 },
  { id: "dryer-2", name: "Pengering 2", capacityKg: 3_500, cycleHours: 12, minLoadKg: 500, maxMoistureGapPct: 5 },
];

export const DEMO_PLANNING_CONFIG: PlanningConfig = {
  consolidationWaitHours: 12,
  agingHours: null,
};

export const DEMO_OFFER_TTL_MINUTES = 30;
export const DEMO_CONFIRM_DEADLINE_HOURS = 6;
