"use client";

import { useState } from "react";
import { Printer, Upload } from "lucide-react";
import { useSessionUser } from "@/components/portal/session-context";
import { findVillageByName } from "@/lib/data/villages";
import { createRequest, loadMembers, recordLateEntry } from "@/lib/demo/store";

function parseDate(value: string): string | null {
  const date = new Date(value.trim());
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function OperatorBackup() {
  const operator = useSessionUser();
  const [rawRows, setRawRows] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function importRows() {
    setError(null);
    setFeedback(null);
    const lines = rawRows.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    if (!lines.length) return setError("Tempelkan setidaknya satu baris data.");
    const parsed = lines.map((line, index) => {
      const [name, phone, villageName, weightText, harvestText, readyText] = line.split("|").map((field) => field?.trim() ?? "");
      const village = findVillageByName(villageName);
      const weight = Number(weightText);
      const harvestAt = parseDate(harvestText);
      const readyAt = parseDate(readyText);
      if (!name || !phone || !village || !Number.isFinite(weight) || weight <= 0 || !harvestAt || !readyAt) {
        return { error: `Baris ${index + 1}: periksa nama, nomor HP, nama desa, berat, dan waktu ISO.` };
      }
      if (new Date(readyAt).getTime() < new Date(harvestAt).getTime()) {
        return { error: `Baris ${index + 1}: waktu siap kirim harus setelah panen selesai.` };
      }
      return { name, phone, village, weight, harvestAt, readyAt };
    });
    const firstError = parsed.find((row) => "error" in row);
    if (firstError && "error" in firstError) return setError(firstError.error ?? "Baris data tidak valid.");

    let count = 0;
    for (const row of parsed) {
      if ("error" in row) continue;
      const member = loadMembers().find((item) => item.phone === row.phone);
      const request = createRequest({
        farmerName: row.name,
        phone: row.phone,
        village: row.village.name,
        adm4: row.village.adm4,
        harvestPlanAt: row.harvestAt,
        estWeightKg: row.weight,
        readyAt: row.readyAt,
        serviceNeeds: ["Pengeringan gabah"],
        isSmallFarmer: member?.isSmallFarmer ?? false,
        createdBy: operator.name,
      });
      recordLateEntry(request.id, row.harvestAt, operator.name);
      count += 1;
    }
    setFeedback(`${count} permohonan dimasukkan. Riwayat menandai waktu kejadian dan waktu entri susulan.`);
    setRawRows("");
  }

  return (
    <div className="space-y-5">
      <header><p className="text-sm font-semibold uppercase tracking-wide text-green-700">Operator · cadangan</p><h1 className="mt-1 text-2xl text-green-900 sm:text-3xl">Formulir kertas & entri susulan</h1><p className="mt-1 max-w-2xl text-sm text-ink-600">Cetak formulir saat koneksi terputus. Setelah sinyal kembali, masukkan beberapa baris sekaligus dan catat waktu kejadian asli.</p></header>

      {feedback ? <p role="status" className="rounded-xl bg-success-bg p-3 text-sm text-green-900">{feedback}</p> : null}
      {error ? <p role="alert" className="rounded-xl bg-risk-high-bg p-3 text-sm text-risk-high">{error}</p> : null}

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="flex flex-wrap items-start justify-between gap-3 print:hidden"><div><h2 className="text-xl text-green-900">Formulir penerimaan gabah</h2><p className="mt-1 text-sm text-ink-600">Gunakan browser untuk mencetak atau memilih “Save as PDF”.</p></div><button type="button" onClick={() => window.print()} className="inline-flex min-h-12 items-center gap-2 rounded-button bg-green-900 px-4 py-3 font-semibold text-white hover:bg-green-700"><Printer className="size-5" aria-hidden="true" />Cetak / simpan PDF</button></div>
        <div className="print-form mt-5">
          <div className="border-b-2 border-black pb-3 text-center"><p className="text-sm font-bold uppercase tracking-widest">GABAHSIAGA-ID</p><h2 className="mt-1 text-2xl font-bold">Formulir Penerimaan Gabah</h2><p className="mt-1 text-sm">Salinan kertas untuk entri saat sinyal terbatas · Simulasi</p></div>
          <div className="mt-4 grid grid-cols-2 gap-x-8 gap-y-3 text-sm"><p>Fasilitas: _______________________________</p><p>Tanggal: _______________________________</p><p>Nama operator: __________________________</p><p>Nomor mesin: __________________________</p></div>
          <table className="mt-5 w-full border-collapse text-sm"><thead><tr>{["No.", "Nomor GS", "Nama petani", "Desa", "Berat (kg)", "KA (%)", "Panen selesai", "Paraf"].map((item) => <th key={item} className="border border-black p-2 text-left">{item}</th>)}</tr></thead><tbody>{Array.from({ length: 8 }, (_, index) => <tr key={index} className="h-14"><td className="border border-black p-2">{index + 1}</td>{Array.from({ length: 7 }, (_, cell) => <td key={cell} className="border border-black p-2" />)}</tr>)}</tbody></table>
          <div className="mt-8 grid grid-cols-2 gap-10 text-sm"><p>Petani / pendamping,<br /><br /><br />________________________</p><p>Operator penerima,<br /><br /><br />________________________</p></div>
        </div>
      </section>

      <section className="rounded-card border border-line bg-paper p-5">
        <div className="flex items-start gap-3"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-green-100 text-green-800"><Upload className="size-5" aria-hidden="true" /></span><div><h2 className="text-xl text-green-900">Entri susulan massal</h2><p className="mt-1 text-sm text-ink-600">Satu baris untuk satu permohonan. Pisahkan kolom dengan tanda pipa (<code>|</code>).</p></div></div>
        <p className="mt-4 rounded-xl bg-green-50 p-3 text-xs leading-relaxed text-ink-700">Format: <code>nama | nomor HP | desa | berat kg | waktu panen selesai | waktu siap kirim</code><br />Contoh waktu: <code>2026-12-05T07:00</code>. Nama desa harus ada pada daftar desa demo.</p>
        <label htmlFor="bulk-requests" className="mt-4 block text-sm font-semibold text-ink-900">Baris pengajuan</label>
        <textarea id="bulk-requests" rows={7} value={rawRows} onChange={(event) => setRawRows(event.target.value)} className="mt-1 w-full rounded-button border border-line p-3 font-mono text-sm" placeholder={"Slamet Riyadi | 081200000001 | Karangpetir | 1200 | 2026-12-05T07:00 | 2026-12-05T10:00\nSukarman | 081200000011 | Karangpetir | 3000 | 2026-12-05T08:00 | 2026-12-05T11:00"} />
        <button type="button" onClick={importRows} className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-button bg-green-900 px-5 py-3 font-semibold text-white hover:bg-green-700 sm:w-auto"><Upload className="size-5" aria-hidden="true" />Impor semua baris</button>
      </section>
      <style jsx global>{`@media print { body * { visibility: hidden; } .print-form, .print-form * { visibility: visible; } .print-form { position: absolute; inset: 0; width: 100%; padding: 12mm; color: #000; background: #fff; } }`}</style>
    </div>
  );
}
