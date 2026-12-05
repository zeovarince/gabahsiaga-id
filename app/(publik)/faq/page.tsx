import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, HelpCircle, MessageCircle, PhoneOff } from "lucide-react";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Pertanyaan Umum — GABAHSIAGA-ID",
  description:
    "Jawaban atas pertanyaan umum tentang pengajuan, petani kecil, biaya, sinyal, cuaca, dan keamanan data di GABAHSIAGA-ID.",
};

const FAQ = [
  {
    question: "Apakah saya harus memasang aplikasi?",
    answer:
      "Tidak. GABAHSIAGA-ID dibuka lewat peramban (browser) di HP atau komputer.",
  },
  {
    question: "Saya kesulitan memakai HP. Bagaimana?",
    answer:
      "Gapoktan dapat mengisi formulir untuk Anda tanpa tahapan persetujuan tambahan. Cukup datangi koordinator kelompok tani Anda.",
  },
  {
    question: "Apa itu petani kecil dan siapa yang menentukan?",
    answer:
      "Kriteria ditetapkan terbuka oleh pengelola bersama Gapoktan dan penyuluh sebelum periode layanan, misalnya berdasarkan luas lahan garapan atau volume panen sesuai kondisi wilayah. Status diverifikasi Gapoktan, bukan ditentukan sepihak oleh operator. [Kriteria lokasi: asumsi, menunggu penetapan tim.]",
  },
  {
    question: "Apakah petani kecil selalu didahulukan?",
    answer:
      "Tidak selalu. Gabah berisiko lebih tinggi didahulukan lebih dulu. Prioritas petani kecil berlaku ketika beberapa permohonan memiliki tingkat risiko yang sama.",
  },
  {
    question: "Mengapa giliran saya bergeser?",
    answer:
      "Ada gabah lain dengan risiko lebih tinggi, atau ada kendala muatan/mesin. Operator wajib memberi tahu alasannya.",
  },
  {
    question: "Bagaimana biaya dihitung?",
    answer:
      "Perkiraan biaya muncul sejak pengajuan berdasarkan tarif pengelola dan perkiraan berat. Biaya akhir dikonfirmasi setelah penimbangan dan pemeriksaan, sebelum pengeringan dimulai.",
  },
  {
    question: "Bagaimana jika giliran saya batal atau saya tidak bisa datang?",
    answer:
      "Batalkan lewat halaman permohonan agar giliran bisa dipakai pemohon lain. Giliran yang tidak dikonfirmasi sampai batas waktu akan ditawarkan kembali.",
  },
  {
    question: "Bagaimana jika tidak ada sinyal?",
    answer:
      "Isi formulir; data tersimpan di HP dan terkirim saat sinyal kembali. Anda juga bisa memakai formulir cadangan lewat Gapoktan atau operator.",
  },
  {
    question: "Dari mana data cuaca?",
    answer:
      "Prakiraan terbuka BMKG tingkat desa/kelurahan. Cuaca dipakai untuk antisipasi pasokan, bukan untuk menilai kondisi gabah.",
  },
  {
    question: "Apakah data saya aman?",
    answer:
      "Kami hanya menyimpan data yang diperlukan. Nomor HP dan lokasi tidak ditampilkan publik; dasbor publik hanya menampilkan angka agregat. [Sesuaikan dengan kebijakan privasi final.]",
  },
  {
    question: "Apakah GABAHSIAGA-ID menggantikan pengelola pengering?",
    answer:
      "Tidak. Platform menguatkan koordinasi dan penentuan giliran; operator tetap memeriksa gabah dan mengesahkan jadwal.",
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="Pertanyaan umum"
        title="Hal yang Sering Ditanyakan."
        description="Jawaban singkat seputar pengajuan, giliran, biaya, sinyal, cuaca, dan data pribadi. Bila masih ragu, hubungi koordinator Gapoktan setempat."
        compact
      />

      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.42fr] lg:items-start">
          <div className="space-y-3">
            {FAQ.map((item, index) => (
              <details
                key={item.question}
                className="group rounded-card border border-line bg-paper p-0 open:ring-1 open:ring-green-500/20"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-5 py-4 font-semibold text-green-900 marker:hidden">
                  <span
                    aria-hidden="true"
                    className="grid size-7 shrink-0 place-items-center rounded-full bg-green-100 text-xs font-bold text-green-900"
                  >
                    {index + 1}
                  </span>
                  <span className="flex-1">{item.question}</span>
                  <span
                    aria-hidden="true"
                    className="text-xl leading-none text-green-700 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <div className="border-t border-line px-5 py-4 pl-[3.75rem] text-sm leading-relaxed text-ink-600 sm:text-base">
                  {item.answer}
                </div>
              </details>
            ))}
          </div>

          <aside className="space-y-4">
            <div className="rounded-card border border-line bg-green-100 p-5">
              <p className="flex items-center gap-2 font-semibold text-green-900">
                <HelpCircle className="size-5" aria-hidden="true" />
                Masih butuh bantuan?
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Datangi koordinator Gapoktan atau operator pengering di lokasi.
                Mereka dapat mengisi formulir bersama Anda.
              </p>
              <Link
                href="/cara-kerja"
                className="mt-4 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-green-700 hover:underline"
              >
                Lihat alur enam langkah
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="rounded-card border border-line bg-paper p-5">
              <p className="flex items-center gap-2 font-semibold text-green-900">
                <MessageCircle className="size-5 text-green-700" aria-hidden="true" />
                Lewat WhatsApp
              </p>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Notifikasi MVP berupa tautan WhatsApp siap kirim. Nomor petugas
                dicantumkan di halaman permohonan setelah Anda masuk.
              </p>
              <p className="mt-3 flex items-start gap-2 text-xs text-ink-600">
                <PhoneOff className="mt-0.5 size-3.5 shrink-0 text-green-700" aria-hidden="true" />
                Nomor HP tidak pernah ditampilkan di halaman publik.
              </p>
            </div>

            <div className="rounded-card border border-line bg-paper p-5 text-sm text-ink-600">
              <p className="font-semibold text-green-900">Catatan prototipe</p>
              <p className="mt-2 text-xs leading-relaxed">
                Jawaban di halaman ini mengikuti dokumen konten proyek. Kebijakan
                privasi dan angka final menunggu penetapan tim sebelum rilis.
              </p>
            </div>
          </aside>
        </div>

        <div className="mt-10 flex flex-col gap-4 rounded-card bg-green-900 p-6 text-paper sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-sm text-green-100">
            Siap mencoba alurnya? Ajukan pengeringan dari HP atau masuk dengan
            akun demo untuk melihat portal petani.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Link
              href="/ajukan"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-paper px-5 py-2.5 text-sm font-semibold text-green-900 hover:bg-green-100"
            >
              Ajukan Pengeringan
            </Link>
            <Link
              href="/masuk"
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-paper/40 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-green-700"
            >
              Masuk portal
            </Link>
          </div>
        </div>
      </Container>
    </>
  );
}
