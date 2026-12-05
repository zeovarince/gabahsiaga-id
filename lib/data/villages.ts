export interface Village {
  name: string;
  district: string;
  regency: string;
  province: string;
  adm4: string;
}

/**
 * Dataset desa contoh untuk demo pencarian ADM4.
 * [ASUMSI] Kode ADM4 di bawah adalah placeholder demo. Sebelum produksi,
 * ganti dengan dataset resmi Kemendagri/BPS dan verifikasi lisensinya
 * (BACKLOG.md — risiko dataset kode wilayah).
 */
export const VILLAGES: Village[] = [
  {
    name: "Karangpetir",
    district: "Purwokerto Barat",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000001",
  },
  {
    name: "Tambaksogra",
    district: "Sumbang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000002",
  },
  {
    name: "Kebasen",
    district: "Kebasen",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000003",
  },
  {
    name: "Kalisalak",
    district: "Kebasen",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000004",
  },
  {
    name: "Baturaden",
    district: "Baturaden",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000005",
  },
  {
    name: "Ajibarang",
    district: "Ajibarang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000006",
  },
  {
    name: "Sokaraja",
    district: "Sokaraja",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000007",
  },
  {
    name: "Sumbang",
    district: "Sumbang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "3302000008",
  },
];

export function findVillageByName(name: string): Village | undefined {
  const needle = name.trim().toLocaleLowerCase("id");
  return VILLAGES.find((village) => village.name.toLocaleLowerCase("id") === needle);
}

export function villageLabel(village: Village): string {
  return `${village.name} — ${village.district}, ${village.regency}`;
}
