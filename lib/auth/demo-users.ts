export type Role = "petani" | "gapoktan" | "operator" | "admin" | "pemantau";

export interface DemoUser {
  name: string;
  phone: string;
  role: Role;
  gapoktanName?: string;
  facilityName?: string;
}

export const DEMO_OTP = "123456";

export const DEMO_ACCOUNTS: DemoUser[] = [
  {
    name: "Slamet Riyadi",
    phone: "081200000001",
    role: "petani",
    gapoktanName: "Gapoktan Sumber Rejeki",
  },
  {
    name: "Siti Aminah",
    phone: "081200000002",
    role: "gapoktan",
    gapoktanName: "Gapoktan Sumber Rejeki",
  },
  {
    name: "Andi Pratama",
    phone: "081200000003",
    role: "operator",
    facilityName: "Pengering Karangpetir",
  },
  {
    name: "Rina Wulandari",
    phone: "081200000004",
    role: "admin",
    facilityName: "Pengering Karangpetir",
  },
  {
    name: "Dinas Pertanian",
    phone: "081200000005",
    role: "pemantau",
  },
];

export const ROLE_LABEL: Record<Role, string> = {
  petani: "Petani",
  gapoktan: "Gapoktan",
  operator: "Operator",
  admin: "Admin",
  pemantau: "Pemantau",
};

export function normalizePhone(input: string): string {
  let digits = input.replace(/[^\d+]/g, "");
  if (digits.startsWith("+62")) digits = `0${digits.slice(3)}`;
  else if (digits.startsWith("62")) digits = `0${digits.slice(2)}`;
  else if (digits.startsWith("8")) digits = `0${digits}`;
  return digits.replace(/\D/g, "");
}

export function isValidPhone(input: string): boolean {
  const phone = normalizePhone(input);
  return /^08\d{8,12}$/.test(phone);
}

export function resolveDemoUser(phoneInput: string): DemoUser {
  const phone = normalizePhone(phoneInput);
  const found = DEMO_ACCOUNTS.find((account) => account.phone === phone);
  if (found) return found;

  // Nomor lain tetap dapat mencoba mode demo sebagai petani.
  return {
    name: "Petani Demo",
    phone,
    role: "petani",
    gapoktanName: "Gapoktan Sumber Rejeki",
  };
}

export function roleHome(role: Role): string {
  switch (role) {
    case "petani":
      return "/petani";
    case "gapoktan":
      return "/gapoktan";
    case "operator":
      return "/operator";
    case "admin":
      return "/admin";
    case "pemantau":
      return "/dasbor";
    default:
      return "/";
  }
}

export function maskPhone(phone: string): string {
  if (phone.length < 6) return phone;
  return `${phone.slice(0, 4)}••••${phone.slice(-3)}`;
}
