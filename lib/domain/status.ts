export type RequestStatus =
  | "draft"
  | "diajukan"
  | "menunggu_penerimaan"
  | "diterima"
  | "dinilai"
  | "terjadwal"
  | "terkonfirmasi"
  | "daftar_tunggu"
  | "berjalan"
  | "selesai"
  | "terlewati"
  | "dibatalkan";

export type StatusTone =
  | "neutral"
  | "info"
  | "warning"
  | "danger"
  | "success"
  | "scheduled"
  | "running"
  | "muted";

export interface StatusMeta {
  label: string;
  description: string;
  step: number | null;
  tone: StatusTone;
}

export const STATUS_META: Record<RequestStatus, StatusMeta> = {
  draft: {
    label: "Draf",
    description: "Pengajuan belum dikirim.",
    step: null,
    tone: "muted",
  },
  diajukan: {
    label: "Pengajuan Diterima",
    description: "Permohonan Anda tercatat. Tunggu kabar penerimaan gabah.",
    step: 0,
    tone: "info",
  },
  menunggu_penerimaan: {
    label: "Menunggu Penerimaan",
    description: "Mesin belum siap menerima. Kami kabari saat bisa.",
    step: 0,
    tone: "warning",
  },
  diterima: {
    label: "Gabah Diterima",
    description: "Gabah ditimbang; kadar air akan diukur.",
    step: 1,
    tone: "info",
  },
  dinilai: {
    label: "Sedang Dinilai",
    description: "Kondisi gabah sedang dinilai untuk menentukan giliran.",
    step: 2,
    tone: "warning",
  },
  terjadwal: {
    label: "Terjadwal",
    description: "Giliran Anda sudah disusun. Mohon konfirmasi.",
    step: 3,
    tone: "scheduled",
  },
  terkonfirmasi: {
    label: "Terkonfirmasi",
    description: "Giliran Anda pasti.",
    step: 3,
    tone: "scheduled",
  },
  daftar_tunggu: {
    label: "Daftar Tunggu",
    description: "Anda akan ditawari giliran bila ada yang batal.",
    step: 3,
    tone: "neutral",
  },
  berjalan: {
    label: "Sedang Dikeringkan",
    description: "Gabah Anda sedang diproses.",
    step: 4,
    tone: "running",
  },
  selesai: {
    label: "Selesai",
    description: "Pengeringan selesai. Lihat hasilnya.",
    step: 5,
    tone: "success",
  },
  terlewati: {
    label: "Giliran Ditunda",
    description: "Giliran bergeser karena kendala muatan/mesin. Lihat alasan.",
    step: null,
    tone: "warning",
  },
  dibatalkan: {
    label: "Dibatalkan",
    description: "Permohonan dibatalkan.",
    step: null,
    tone: "muted",
  },
};

export const TIMELINE_STEPS = [
  { step: 0, label: "Diajukan" },
  { step: 1, label: "Diterima" },
  { step: 2, label: "Diukur" },
  { step: 3, label: "Terjadwal" },
  { step: 4, label: "Berjalan" },
  { step: 5, label: "Selesai" },
] as const;

export function getStatusMeta(status: RequestStatus): StatusMeta {
  return STATUS_META[status];
}

export const ACTIVE_STATUSES: RequestStatus[] = [
  "diajukan",
  "menunggu_penerimaan",
  "diterima",
  "dinilai",
  "terjadwal",
  "terkonfirmasi",
  "daftar_tunggu",
  "berjalan",
];
