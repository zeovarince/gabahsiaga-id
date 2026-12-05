import { DEMO_TARIFF, SMALL_FARMER_CRITERIA } from "./seed";
import { DEFAULT_RISK_CONFIG } from "@/lib/scheduling";

const SETTINGS_KEY = "gsi.admin-settings.v1";
const SURVEYS_KEY = "gsi.admin-surveys.v1";
const CHANGE_EVENT = "gsi:admin";

export interface DemoAdminSettings {
  version: number;
  updatedAt: string;
  updatedBy: string;
  risk: { moistHighPct: number; moistMedPct: number; hoursHigh: number; hoursMed: number };
  smallFarmer: { period: string; maxLandAreaHa: number; maxHarvestKg: number };
  tariffPerKg: number;
  confirmHours: number;
  offerMinutes: number;
  facilityName: string;
  machineCount: number;
  machineCapacityKg: number;
  cycleHours: number;
  demoRoles: Record<string, boolean>;
}

export interface DemoSurvey {
  id: string;
  createdAt: string;
  minutes: number;
  visits: number;
  assisted: boolean;
}

export const DEFAULT_ADMIN_SETTINGS: DemoAdminSettings = {
  version: 1,
  updatedAt: new Date(0).toISOString(),
  updatedBy: "Seed demo",
  risk: {
    moistHighPct: DEFAULT_RISK_CONFIG.moistHighPct,
    moistMedPct: DEFAULT_RISK_CONFIG.moistMedPct,
    hoursHigh: DEFAULT_RISK_CONFIG.hoursHigh,
    hoursMed: DEFAULT_RISK_CONFIG.hoursMed,
  },
  smallFarmer: {
    period: SMALL_FARMER_CRITERIA.period,
    maxLandAreaHa: SMALL_FARMER_CRITERIA.maxLandAreaHa,
    maxHarvestKg: SMALL_FARMER_CRITERIA.maxHarvestKg,
  },
  tariffPerKg: DEMO_TARIFF.perKgIdr,
  confirmHours: 6,
  offerMinutes: 30,
  facilityName: "Pengering Karangpetir",
  machineCount: 2,
  machineCapacityKg: 3500,
  cycleHours: 12,
  demoRoles: { petani: true, gapoktan: true, operator: true, admin: true, pemantau: true },
};

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function loadAdminSettings(): DemoAdminSettings {
  if (!canUseStorage()) return DEFAULT_ADMIN_SETTINGS;
  try {
    return { ...DEFAULT_ADMIN_SETTINGS, ...JSON.parse(window.localStorage.getItem(SETTINGS_KEY) ?? "{}") } as DemoAdminSettings;
  } catch {
    return DEFAULT_ADMIN_SETTINGS;
  }
}

export function subscribeAdminSettings(listener: () => void): () => void {
  if (!canUseStorage()) return () => undefined;
  const handleChange = () => listener();
  window.addEventListener(CHANGE_EVENT, handleChange);
  window.addEventListener("storage", handleChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, handleChange);
    window.removeEventListener("storage", handleChange);
  };
}

export function loadAdminSettingHistory(): DemoAdminSettings[] {
  if (!canUseStorage()) return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(`${SETTINGS_KEY}.history`) ?? "[]") as unknown;
    return Array.isArray(value) ? value as DemoAdminSettings[] : [];
  } catch {
    return [];
  }
}

export function saveAdminSettings(
  values: Omit<DemoAdminSettings, "version" | "updatedAt" | "updatedBy">,
  actor: string,
): DemoAdminSettings {
  const current = loadAdminSettings();
  const next: DemoAdminSettings = {
    ...values,
    version: current.version + 1,
    updatedAt: new Date().toISOString(),
    updatedBy: actor,
  };
  if (canUseStorage()) {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    window.localStorage.setItem(`${SETTINGS_KEY}.history`, JSON.stringify([next, ...loadAdminSettingHistory()]));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return next;
}

export function loadDemoSurveys(): DemoSurvey[] {
  if (!canUseStorage()) return [];
  try {
    const value = JSON.parse(window.localStorage.getItem(SURVEYS_KEY) ?? "[]") as unknown;
    return Array.isArray(value) ? value as DemoSurvey[] : [];
  } catch {
    return [];
  }
}

export function saveDemoSurvey(input: Omit<DemoSurvey, "id" | "createdAt">): void {
  if (!canUseStorage()) return;
  const survey: DemoSurvey = { ...input, id: `survey-${Date.now()}`, createdAt: new Date().toISOString() };
  window.localStorage.setItem(SURVEYS_KEY, JSON.stringify([survey, ...loadDemoSurveys()]));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}
