-- GABAHSIAGA-ID — data demo untuk pengembangan lokal
--
-- Jalankan SETELAH migrasi:
--   supabase db reset          (migrasi + seed dari awal, disarankan)
--   supabase db push && psql ... -f supabase/seed.sql
--
-- Catatan penting:
--   * Ini BUKAN data lapangan. Semua angka demo/Simulasi.
--   * Jangan dijalankan pada database produksi berisi data nyata.
--   * UUID sengaja tetap agar relasi antar tabel mudah diperiksa.
--   * `audit_log` terisi otomatis lewat trigger `requests_audit`.
--   * Akun auth.users TIDAK dibuat di sini; lihat supabase/README.md
--     untuk menautkan nomor HP ke akun Supabase Auth.

begin;

-- ---------------------------------------------------------------------------
-- Fasilitas, mesin, Gapoktan
-- ---------------------------------------------------------------------------

insert into public.facilities (id, name, adm4_code, address, operating_hours)
values (
  '00000000-0000-4000-8000-000000000001',
  'Pengering Karangpetir',
  '33.02.08.2004',
  'Karangpetir, Banyumas (lokasi demo)',
  '{"buka":"06:00","tutup":"22:00","zona":"Asia/Jakarta"}'::jsonb
)
on conflict (id) do nothing;

insert into public.machines (
  id, facility_id, name, capacity_kg, cycle_hours_default,
  min_load_kg, max_moisture_gap_pct, active
)
values (
  '00000000-0000-4000-8000-000000000002',
  '00000000-0000-4000-8000-000000000001',
  'Mesin Pengering 1',
  3500,
  12,
  500,
  2,
  true
)
on conflict (id) do nothing;

insert into public.gapoktans (id, name, village, adm4_code)
values (
  '00000000-0000-4000-8000-000000000003',
  'Gapoktan Sumber Rejeki',
  'Karangpetir',
  '33.02.08.2004'
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Pengguna demo (lima peran)
-- auth_user_id null: diisi otomatis saat akun Supabase Auth memakai nomor sama.
-- ---------------------------------------------------------------------------

insert into public.users (id, name, phone, role, gapoktan_id, facility_id)
values
  ('00000000-0000-4000-8000-000000000011', 'Slamet Riyadi',   '081200000001', 'petani',   '00000000-0000-4000-8000-000000000003', null),
  ('00000000-0000-4000-8000-000000000012', 'Siti Aminah',     '081200000002', 'gapoktan', '00000000-0000-4000-8000-000000000003', null),
  ('00000000-0000-4000-8000-000000000013', 'Andi Pratama',    '081200000003', 'operator', null, '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000014', 'Rina Wulandari',  '081200000004', 'admin',    null, '00000000-0000-4000-8000-000000000001'),
  ('00000000-0000-4000-8000-000000000015', 'Dinas Pertanian', '081200000005', 'pemantau', null, null)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Petani / anggota
-- ---------------------------------------------------------------------------

insert into public.farmers (
  id, user_id, name, phone, gapoktan_id, adm4_code, land_area_ha, typical_harvest_kg
)
values
  ('00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000011', 'Slamet Riyadi', '081200000001', '00000000-0000-4000-8000-000000000003', '33.02.08.2004', 0.4,  1200),
  ('00000000-0000-4000-8000-000000000022', null, 'Sukarman', '081200000011', '00000000-0000-4000-8000-000000000003', '33.02.08.2004', 1.2,  3200),
  ('00000000-0000-4000-8000-000000000023', null, 'Marsih',   '081200000012', '00000000-0000-4000-8000-000000000003', '33.02.21.2005', 0.3,   850),
  ('00000000-0000-4000-8000-000000000024', null, 'Warto',    '081200000013', '00000000-0000-4000-8000-000000000003', '33.02.05.2009', 0.45, 1800),
  ('00000000-0000-4000-8000-000000000025', null, 'Painem',   '081200000014', '00000000-0000-4000-8000-000000000003', '33.02.05.2007', 0.2,   600),
  ('00000000-0000-4000-8000-000000000026', null, 'Joko Susilo', '081200000015', '00000000-0000-4000-8000-000000000003', '33.02.22.2005', 2.0, 5200)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Konfigurasi ber-versi: tarif, kriteria petani kecil, ambang risiko
-- [ASUMSI] semua nilai demo, belum tervalidasi.
-- ---------------------------------------------------------------------------

insert into public.tariffs (id, version, per_kg_idr, active_from, note)
values (
  '00000000-0000-4000-8000-000000000031',
  1,
  500,
  timestamptz '2026-01-05 08:00:00+07',
  'Tarif simulasi. Biaya final setelah penimbangan dan pemeriksaan.'
)
on conflict (id) do nothing;

insert into public.small_farmer_criteria (
  id, period_id, version, max_land_area_ha, max_harvest_kg, decided_by, published_at, note
)
values (
  '00000000-0000-4000-8000-000000000032',
  '2026',
  1,
  0.5,
  2000,
  'Pengelola, Gapoktan, dan Penyuluh (contoh)',
  timestamptz '2026-01-05 08:00:00+07',
  'Contoh kriteria prototipe. Nilai final ditetapkan terbuka sebelum periode layanan.'
)
on conflict (id) do nothing;

insert into public.risk_config (
  id, version, moist_high_pct, moist_med_pct, hours_high, hours_med, active_from, active
)
values (
  '00000000-0000-4000-8000-000000000033',
  1,
  24,
  20,
  24,
  12,
  timestamptz '2026-01-05 08:00:00+07',
  true
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Verifikasi petani kecil oleh Gapoktan
-- ---------------------------------------------------------------------------

insert into public.small_farmer_verifications (
  id, farmer_id, criteria_id, is_small, verified_by, recorded_by, note, verified_at
)
values
  ('00000000-0000-4000-8000-000000000041', '00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000032', true,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 0.4 ha dan panen ±1200 kg, memenuhi kriteria.', now() - interval '72 hours'),
  ('00000000-0000-4000-8000-000000000042', '00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000032', false,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 1.2 ha atau panen ±3200 kg, di atas kriteria.', now() - interval '72 hours'),
  ('00000000-0000-4000-8000-000000000043', '00000000-0000-4000-8000-000000000023', '00000000-0000-4000-8000-000000000032', true,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 0.3 ha dan panen ±850 kg, memenuhi kriteria.', now() - interval '72 hours'),
  ('00000000-0000-4000-8000-000000000044', '00000000-0000-4000-8000-000000000024', '00000000-0000-4000-8000-000000000032', true,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 0.45 ha dan panen ±1800 kg, memenuhi kriteria.', now() - interval '72 hours'),
  ('00000000-0000-4000-8000-000000000045', '00000000-0000-4000-8000-000000000025', '00000000-0000-4000-8000-000000000032', true,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 0.2 ha dan panen ±600 kg, memenuhi kriteria.', now() - interval '72 hours'),
  ('00000000-0000-4000-8000-000000000046', '00000000-0000-4000-8000-000000000026', '00000000-0000-4000-8000-000000000032', false,
   '00000000-0000-4000-8000-000000000012', '00000000-0000-4000-8000-000000000012',
   'Luas 2 ha atau panen ±5200 kg, di atas kriteria.', now() - interval '72 hours')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Permohonan demo (status beragam agar portal terasa hidup)
-- ---------------------------------------------------------------------------

insert into public.requests (
  id, code, farmer_id, facility_id, field_adm4, harvest_plan_at, est_weight_kg,
  ready_at, service_needs, assisted_by, status, est_cost_idr, created_by, created_at, updated_at
)
values
  -- Terjadwal, risiko TINGGI (muncul di antrean operator & portal petani)
  ('00000000-0000-4000-8000-000000000051', 'GS-2026-0037',
   '00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000001', '33.02.08.2004',
   now() - interval '26 hours', 1200, now() - interval '2 hours',
   array['Pengeringan gabah'], null, 'terjadwal', 600000,
   '00000000-0000-4000-8000-000000000011', now() - interval '2 days', now() - interval '18 hours'),

  -- Selesai, risiko SEDANG
  ('00000000-0000-4000-8000-000000000052', 'GS-2026-0029',
   '00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000001', '33.02.08.2004',
   now() - interval '4 days', 800, now() - interval '4 days',
   array['Pengeringan gabah'], null, 'selesai', 395000,
   '00000000-0000-4000-8000-000000000011', now() - interval '5 days', now() - interval '2 days'),

  -- Menunggu penerimaan (fasilitas penuh)
  ('00000000-0000-4000-8000-000000000053', 'GS-2026-0041',
   '00000000-0000-4000-8000-000000000021', '00000000-0000-4000-8000-000000000001', '33.02.08.2004',
   now() + interval '28 hours', 1500, now() + interval '36 hours',
   array['Pengeringan gabah', 'Bantuan angkut'], null, 'menunggu_penerimaan', 750000,
   '00000000-0000-4000-8000-000000000011', now() - interval '6 hours', now() - interval '5 hours'),

  -- Dinilai, pendampingan Gapoktan, risiko SEDANG
  ('00000000-0000-4000-8000-000000000054', 'GS-2026-0040',
   '00000000-0000-4000-8000-000000000022', '00000000-0000-4000-8000-000000000001', '33.02.08.2004',
   now() - interval '20 hours', 3000, now() - interval '18 hours',
   array['Pengeringan gabah'], '00000000-0000-4000-8000-000000000012', 'dinilai', 1500000,
   '00000000-0000-4000-8000-000000000012', now() - interval '1 day', now() - interval '16 hours'),

  -- Diterima, menunggu pengukuran kadar air
  ('00000000-0000-4000-8000-000000000055', 'GS-2026-0042',
   '00000000-0000-4000-8000-000000000023', '00000000-0000-4000-8000-000000000001', '33.02.21.2005',
   now() - interval '10 hours', 850, now() - interval '4 hours',
   array['Pengeringan gabah'], '00000000-0000-4000-8000-000000000012', 'diterima', 425000,
   '00000000-0000-4000-8000-000000000012', now() - interval '9 hours', now() - interval '4 hours'),

  -- Baru diajukan
  ('00000000-0000-4000-8000-000000000056', 'GS-2026-0043',
   '00000000-0000-4000-8000-000000000024', '00000000-0000-4000-8000-000000000001', '33.02.05.2009',
   now() + interval '22 hours', 1800, now() + interval '30 hours',
   array['Pengeringan gabah'], '00000000-0000-4000-8000-000000000012', 'diajukan', 900000,
   '00000000-0000-4000-8000-000000000012', now() - interval '3 hours', now() - interval '3 hours')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Penerimaan & pengukuran (receipts)
-- ---------------------------------------------------------------------------

insert into public.receipts (
  id, request_id, arrived_at, harvest_done_at, actual_weight_kg, moisture_pct,
  sample_note, device_id, recorded_by
)
values
  ('00000000-0000-4000-8000-000000000061', '00000000-0000-4000-8000-000000000051',
   now() - interval '24 hours', now() - interval '26 hours', 1180, 25.8,
   'Sampel demo, risiko Tinggi.', 'DEMO-METER-1', '00000000-0000-4000-8000-000000000013'),
  ('00000000-0000-4000-8000-000000000062', '00000000-0000-4000-8000-000000000052',
   now() - interval '100 hours', now() - interval '104 hours', 790, 21.9,
   'Sampel demo, risiko Sedang.', 'DEMO-METER-1', '00000000-0000-4000-8000-000000000013'),
  ('00000000-0000-4000-8000-000000000063', '00000000-0000-4000-8000-000000000054',
   now() - interval '18 hours', now() - interval '20 hours', 2980, 22.4,
   'Sampel demo, risiko Sedang.', 'DEMO-METER-1', '00000000-0000-4000-8000-000000000013'),
  ('00000000-0000-4000-8000-000000000064', '00000000-0000-4000-8000-000000000055',
   now() - interval '4 hours', now() - interval '10 hours', 840, 23.1,
   'Sampel demo, menunggu penilaian.', 'DEMO-METER-1', '00000000-0000-4000-8000-000000000013')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Penilaian risiko (memakai risk config versi 1)
-- Cuaca TIDAK dipakai dalam penilaian ini.
-- ---------------------------------------------------------------------------

insert into public.risk_assessments (id, request_id, risk, reasons, config_version, computed_at)
values
  ('00000000-0000-4000-8000-000000000071', '00000000-0000-4000-8000-000000000051', 'TINGGI',
   array['Kadar air 25,8% (≥ 24%)', '26 jam sejak panen (≥ 24 jam)'], 1, now() - interval '24 hours'),
  ('00000000-0000-4000-8000-000000000072', '00000000-0000-4000-8000-000000000052', 'SEDANG',
   array['Kadar air 21,9% (≥ 20%)', '14 jam sejak panen (≥ 12 jam)'], 1, now() - interval '96 hours'),
  ('00000000-0000-4000-8000-000000000073', '00000000-0000-4000-8000-000000000054', 'SEDANG',
   array['Kadar air 22,4% (≥ 20%)', '20 jam sejak panen (≥ 12 jam)'], 1, now() - interval '16 hours')
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Siklus pengeringan & isi siklus
-- ---------------------------------------------------------------------------

insert into public.cycles (id, machine_id, planned_start, planned_end, status, load_kg)
values (
  '00000000-0000-4000-8000-000000000081',
  '00000000-0000-4000-8000-000000000002',
  now() + interval '2 hours',
  now() + interval '14 hours',
  'RENCANA',
  1180
)
on conflict (id) do nothing;

insert into public.cycle_items (id, cycle_id, request_id, rank_at_plan, weight_kg, position)
values (
  '00000000-0000-4000-8000-000000000091',
  '00000000-0000-4000-8000-000000000081',
  '00000000-0000-4000-8000-000000000051',
  1,
  1180,
  0
)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Riwayat permohonan (request_events)
-- ---------------------------------------------------------------------------

insert into public.request_events (id, request_id, type, actor, actor_id, at, meta)
values
  -- GS-2026-0037
  ('00000000-0000-4000-8000-0000000000a1', '00000000-0000-4000-8000-000000000051', 'diajukan',
   'Slamet Riyadi', '00000000-0000-4000-8000-000000000011', now() - interval '48 hours',
   '{"label":"Pengajuan diterima"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000a2', '00000000-0000-4000-8000-000000000051', 'diterima',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '26 hours',
   '{"label":"Gabah diterima dan ditimbang"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000a3', '00000000-0000-4000-8000-000000000051', 'dinilai',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '24 hours',
   '{"label":"Kadar air diukur, risiko Tinggi"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000a4', '00000000-0000-4000-8000-000000000051', 'terjadwal',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '18 hours',
   '{"label":"Giliran disusun untuk siklus 14.00 WIB","note":"Rekomendasi sistem disahkan operator."}'::jsonb),

  -- GS-2026-0029
  ('00000000-0000-4000-8000-0000000000b1', '00000000-0000-4000-8000-000000000052', 'diajukan',
   'Slamet Riyadi', '00000000-0000-4000-8000-000000000011', now() - interval '120 hours',
   '{"label":"Pengajuan diterima"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b2', '00000000-0000-4000-8000-000000000052', 'diterima',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '100 hours',
   '{"label":"Gabah diterima dan ditimbang"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b3', '00000000-0000-4000-8000-000000000052', 'dinilai',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '96 hours',
   '{"label":"Kadar air diukur, risiko Sedang"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b4', '00000000-0000-4000-8000-000000000052', 'terjadwal',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '92 hours',
   '{"label":"Giliran disusun"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b5', '00000000-0000-4000-8000-000000000052', 'terkonfirmasi',
   'Slamet Riyadi', '00000000-0000-4000-8000-000000000011', now() - interval '91 hours',
   '{"label":"Giliran dikonfirmasi petani"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b6', '00000000-0000-4000-8000-000000000052', 'berjalan',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '90 hours',
   '{"label":"Pengeringan dimulai"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000b7', '00000000-0000-4000-8000-000000000052', 'selesai',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '78 hours',
   '{"label":"Pengeringan selesai, kadar air akhir 13,8%"}'::jsonb),

  -- GS-2026-0041
  ('00000000-0000-4000-8000-0000000000c1', '00000000-0000-4000-8000-000000000053', 'diajukan',
   'Slamet Riyadi', '00000000-0000-4000-8000-000000000011', now() - interval '6 hours',
   '{"label":"Pengajuan diterima"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000c2', '00000000-0000-4000-8000-000000000053', 'menunggu_penerimaan',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '5 hours',
   '{"label":"Menunggu penerimaan","note":"Fasilitas sedang penuh."}'::jsonb),

  -- GS-2026-0040
  ('00000000-0000-4000-8000-0000000000d1', '00000000-0000-4000-8000-000000000054', 'diajukan',
   'Siti Aminah', '00000000-0000-4000-8000-000000000012', now() - interval '24 hours',
   '{"label":"Pengajuan diterima (pendampingan Gapoktan)"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000d2', '00000000-0000-4000-8000-000000000054', 'diterima',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '18 hours',
   '{"label":"Gabah diterima dan ditimbang"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000d3', '00000000-0000-4000-8000-000000000054', 'dinilai',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '16 hours',
   '{"label":"Kadar air diukur, risiko Sedang"}'::jsonb),

  -- GS-2026-0042
  ('00000000-0000-4000-8000-0000000000e1', '00000000-0000-4000-8000-000000000055', 'diajukan',
   'Siti Aminah', '00000000-0000-4000-8000-000000000012', now() - interval '9 hours',
   '{"label":"Pengajuan diterima"}'::jsonb),
  ('00000000-0000-4000-8000-0000000000e2', '00000000-0000-4000-8000-000000000055', 'diterima',
   'Andi Pratama', '00000000-0000-4000-8000-000000000013', now() - interval '4 hours',
   '{"label":"Gabah diterima dan ditimbang"}'::jsonb),

  -- GS-2026-0043
  ('00000000-0000-4000-8000-0000000000f1', '00000000-0000-4000-8000-000000000056', 'diajukan',
   'Siti Aminah', '00000000-0000-4000-8000-000000000012', now() - interval '3 hours',
   '{"label":"Pengajuan diterima"}'::jsonb)
on conflict (id) do nothing;

-- ---------------------------------------------------------------------------
-- Sampel hasil pengeringan & mutu (untuk demo evaluasi)
-- ---------------------------------------------------------------------------

insert into public.dry_runs (
  id, cycle_id, request_id, started_at, finished_at,
  final_weight_kg, final_moisture_pct, target_moisture_pct
)
values (
  '00000000-0000-4000-8000-00000000ad01',
  null,
  '00000000-0000-4000-8000-000000000052',
  now() - interval '90 hours',
  now() - interval '78 hours',
  760,
  13.8,
  14
)
on conflict (id) do nothing;

insert into public.quality_samples (
  id, request_id, before_yellow_pct, after_yellow_pct
)
values (
  '00000000-0000-4000-8000-00000000ad02',
  '00000000-0000-4000-8000-000000000052',
  8.5,
  3.2
)
on conflict (id) do nothing;

commit;
