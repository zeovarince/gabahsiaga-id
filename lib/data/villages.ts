export interface Village {
  name: string;
  district: string;
  regency: string;
  province: string;
  adm4: string;
}

/**
 * Dataset wilayah demo Banyumas. Kode ADM4 memakai format Kemendagri
 * bertitik yang juga diminta oleh API prakiraan BMKG.
 */
export const VILLAGES: Village[] = [
  {
    name: "Karangpetir",
    district: "Tambak",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.08.2004",
  },
  {
    name: "Tambaksogra",
    district: "Sumbang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.21.2005",
  },
  {
    name: "Kebasen",
    district: "Kebasen",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.05.2009",
  },
  {
    name: "Kalisalak",
    district: "Kebasen",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.05.2007",
  },
  {
    name: "Rempoah",
    district: "Baturaden",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.22.2005",
  },
  {
    name: "Ajibarang Wetan",
    district: "Ajibarang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.14.2012",
  },
  {
    name: "Sokaraja Kulon",
    district: "Sokaraja",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.19.2016",
  },
  {
    name: "Sikapat",
    district: "Sumbang",
    regency: "Banyumas",
    province: "Jawa Tengah",
    adm4: "33.02.21.2015",
  },
];

export function findVillageByName(name: string): Village | undefined {
  const needle = name.trim().toLocaleLowerCase("id");
  return VILLAGES.find((village) => village.name.toLocaleLowerCase("id") === needle);
}

export function villageLabel(village: Village): string {
  return `${village.name} — ${village.district}, ${village.regency}`;
}
