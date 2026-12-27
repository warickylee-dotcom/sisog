/**
 * Config.gs - Identitas aplikasi, struktur tabel, dan pengaturan bawaan SISOG.
 * Tidak ada rahasia di berkas ini. Token dan kunci disimpan di Script Properties.
 */
var APP = {
  NAMA: 'SISOG', PANJANG: 'Sistem Operasional Shakta Group',
  TAGLINE: 'One System, One Standard, One Shakta.', VERSI: '1.5.0',
  OFS: 7, ZONA: 'WIB'            // selisih jam dari UTC
};
var SA = 'SUPERADMIN', SEK = 'SEKRETARIS', STAF = 'STAF';

/** Status task (urutan alur kerja). */
var ST = {
  DRAF: 'Akan Diberikan', TUNGGU: 'Menunggu Disposisi', DISPO: 'Didisposisi', KERJA: 'Dikerjakan',
  TUNDA: 'Tertunda', SUPER: 'Diperiksa Supervisor', PIMPIN: 'Diperiksa Pimpinan', REVISI: 'Revisi',
  SELESAI: 'Selesai', BATAL: 'Dibatalkan'
};
var ST_AKTIF_STAF = [ST.DISPO, ST.KERJA, ST.TUNDA, ST.REVISI];

/** Kolom jejak yang diisi otomatis oleh mesin DB. */
var _J = ['dibuat_pada', 'diubah_pada', 'diubah_oleh'];

/** Struktur seluruh tabel. Kolom baru selalu ditambah di akhir; setup dan migrasi melengkapinya sendiri. */
var SKEMA = {
  Users: ['id', 'username', 'nama', 'email', 'no_wa', 'password_hash', 'salt', 'peran', 'aktif', 'wajib_ganti', 'jadwal_id', 'rev', 'setuju_absen', 'login_terakhir'].concat(_J, ['role_id', 'menu_tutup']),
  Role: ['id', 'nama', 'ket', 'izin', 'absen', 'kpi', 'hapus'].concat(_J, ['menu_tutup']),
  Foto: ['id', 'data'],
  Jabatan: ['id', 'nama', 'aktif'].concat(_J),
  Divisi: ['id', 'nama', 'aktif'].concat(_J),
  Perusahaan: ['id', 'nama', 'kode', 'aktif'].concat(_J, ['induk']),
  Project: ['id', 'nama', 'perusahaan_id', 'ket', 'warna', 'mulai', 'selesai', 'aktif', 'hapus'].concat(_J),
  Penugasan: ['id', 'user_id', 'perusahaan_id', 'divisi_id', 'jabatan_id', 'fungsi', 'job_desc', 'mulai', 'selesai', 'hapus'].concat(_J),
  Otorisasi: ['id', 'user_id', 'izin', 'cakupan_tipe', 'cakupan_id', 'berlaku_sampai', 'hapus'].concat(_J),

  Tasks: ['id', 'judul', 'deskripsi', 'perusahaan_id', 'divisi_id', 'pemberi_id', 'pelaksana_id', 'supervisor_id', 'prioritas', 'jenis', 'rahasia',
    'target_jam', 'deadline_awal', 'deadline_aktif', 'status', 'instruksi', 'didisposisi_pada', 'diterima_pada', 'mulai_hitung', 'jam_kerja', 'tunda_sejak',
    'diajukan_pada', 'selesai_pada', 'sesuai_harapan', 'revisi', 'perpanjangan', 'skor', 'rincian_skor', 'kpi', 'ck_total', 'ck_selesai', 'ck_wajib', 'alasan', 'rutin_id', 'versi'].concat(_J, ['pelaksana_lain', 'project_id', 'hapus']),
  Disposisi: ['id', 'task_id', 'dari_id', 'kepada_id', 'supervisor_id', 'instruksi', 'waktu'],
  Riwayat_Task: ['id', 'task_id', 'aksi', 'status_lama', 'status_baru', 'alasan', 'oleh', 'waktu'],
  Komentar: ['id', 'task_id', 'user_id', 'isi', 'waktu'],
  Ceklist: ['id', 'task_id', 'urutan', 'langkah', 'wajib', 'selesai', 'dicentang_pada', 'sumber', 'hapus'],
  Template_Ceklist: ['id', 'nama', 'divisi_id', 'kata_kunci', 'langkah', 'hapus'].concat(_J),
  Task_Rutin: ['id', 'judul', 'deskripsi', 'pelaksana_id', 'supervisor_id', 'perusahaan_id', 'divisi_id', 'prioritas', 'pola', 'hari', 'jam_deadline', 'target_jam', 'template_id', 'aktif', 'terakhir', 'hapus'].concat(_J, ['pelaksana_lain', 'project_id']),
  Lampiran: ['id', 'task_id', 'file_id', 'nama', 'mime', 'ukuran', 'versi', 'oleh', 'waktu', 'hapus'],
  Pengajuan: ['id', 'task_id', 'user_id', 'jenis', 'nilai_lama', 'nilai_baru', 'alasan', 'status', 'oleh', 'catatan', 'waktu', 'diputus_pada'],

  Lokasi_Kantor: ['id', 'nama', 'perusahaan_id', 'lat', 'lng', 'radius', 'aktif'].concat(_J),
  Jadwal_Kerja: ['id', 'nama', 'hari', 'masuk', 'pulang', 'toleransi', 'aktif'].concat(_J),
  Absensi: ['id', 'user_id', 'tanggal', 'tipe', 'waktu', 'lat', 'lng', 'akurasi', 'alamat', 'lokasi_id', 'jarak', 'foto_id', 'thumb', 'status', 'tanda', 'catatan'],
  Izin: ['id', 'user_id', 'jenis', 'mulai', 'selesai', 'alasan', 'bukti_id', 'bukti_nama', 'status', 'oleh', 'catatan', 'waktu', 'nomor_surat'],

  Pengumuman: ['id', 'judul', 'isi', 'target_tipe', 'target_id', 'kanal', 'oleh', 'waktu', 'dibaca', 'berjalan', 'berjalan_sampai', 'ingat_task', 'diubah', 'hapus'],
  Agenda: ['id', 'judul', 'mulai', 'selesai', 'ket', 'libur', 'hapus'].concat(_J, ['jenis']),
  Chat_Room: ['id', 'tipe', 'nama', 'anggota', 'dibuat_oleh', 'waktu', 'hapus'],
  Chat_Baca: ['id', 'terakhir'],
  Chat_Pesan: ['id', 'room_id', 'user_id', 'isi', 'waktu', 'file_id', 'file_nama', 'file_mime'],
  Notifikasi: ['id', 'user_id', 'jenis', 'judul', 'isi', 'link', 'dibaca', 'waktu'],
  Antrean: ['id', 'kanal', 'tujuan', 'nama', 'subjek', 'pesan', 'event', 'blast_id', 'status', 'percobaan', 'respon', 'waktu', 'dikirim', 'pengirim'],
  Blast: ['id', 'judul', 'pesan', 'segmen', 'total', 'batch', 'jeda', 'status', 'oleh', 'waktu', 'kanal', 'pengirim', 'subjek'],
  Email_Pengirim: ['id', 'nama', 'email', 'url', 'batas', 'urutan', 'aktif', 'terpakai', 'tanggal', 'galat', 'hapus'].concat(_J),
  Kontak: ['id', 'nama', 'email', 'no_wa', 'segmen', 'sumber', 'ref_id', 'status_wa', 'opt_out', 'catatan', 'jumlah_pesan', 'terakhir', 'hapus'].concat(_J),

  Dok_Template: ['id', 'nama', 'file_id', 'bidang', 'format_nomor', 'aktif'].concat(_J),
  Dokumen: ['id', 'template_id', 'nama', 'nomor', 'isian', 'status', 'kode', 'hash', 'pdf_id', 'docx_id', 'oleh', 'penyetuju', 'catatan', 'waktu', 'terbit_pada'],

  Preferensi: ['id', 'data'],
  Studio: ['id', 'versi', 'konfigurasi', 'status', 'oleh', 'waktu'],
  Pengaturan: ['id', 'nilai'],
  Log_Audit: ['id', 'waktu', 'user_id', 'aksi', 'objek', 'detail'],
  Log_Error: ['id', 'waktu', 'kode', 'aksi', 'user_id', 'pesan']
};
/** Tabel yang hanya ditambah (tidak pernah dimuat penuh saat menulis). */
var TABEL_LOG = { Log_Audit: 1, Log_Error: 1 };
/** Tabel yang dipindah ke tab Arsip_* oleh pekerjaan malam. */
var TABEL_ARSIP = ['Tasks', 'Ceklist', 'Riwayat_Task', 'Komentar', 'Lampiran', 'Disposisi', 'Pengajuan', 'Absensi', 'Chat_Pesan', 'Notifikasi', 'Antrean'];
/** Kelompok versi cache. Chat dan notifikasi dipisah agar pesan baru tidak membatalkan cache data kerja. */
var GRUP = { Chat_Room: 'chat', Chat_Baca: 'chat', Chat_Pesan: 'chat', Notifikasi: 'notif', Antrean: 'antre', Blast: 'antre', Foto: 'foto', Absensi: 'absen', Izin: 'absen', Preferensi: 'pref', Users: 'org', Role: 'org', Penugasan: 'org', Otorisasi: 'org', Jabatan: 'org', Divisi: 'org', Perusahaan: 'org', Project: 'org', Jadwal_Kerja: 'org', Studio: 'org', Pengaturan: 'org' };
var VERSI_GRUP = ['data', 'chat', 'notif', 'antre', 'foto', 'absen', 'pref', 'org'];
/** Data awal (org) ikut menentukan data kerja, jadi perubahan org juga menaikkan versi data. Sebaliknya tidak, agar perubahan task tidak menghitung ulang data awal. */
var GRUP_IKUT = { org: 'data' };

/** Semua fitur yang memerlukan otorisasi. Diberikan lewat role, atau per orang lewat menu Otorisasi. */
var IZIN = {
  lihat_task: 'Melihat task staff lain', task_buat: 'Membuat, mengubah, dan membatalkan task', disposisi: 'Mendisposisikan dan mengatur pelaksana', rutin: 'Mengatur task rutin dan template',
  periksa: 'Memeriksa hasil akhir', setujui: 'Menyetujui waktu, penundaan, dan izin', ganti_supervisor: 'Menyetujui pergantian supervisor', batal: 'Membatalkan dan menghapus task tanpa persetujuan', project: 'Mengatur project',
  absen_rekap: 'Melihat rekap absensi tim', absen_koreksi: 'Mengoreksi absensi', agenda: 'Mengatur agenda dan hari libur', pengumuman: 'Membuat pengumuman dan teks berjalan', kontak: 'Mengelola kontak dan blast',
  dokumen: 'Melihat semua dokumen dan mengatur template', dok_setujui: 'Menyetujui dan menerbitkan dokumen', laporan: 'Membuka Laporan & KPI', rekap: 'Mengunduh rekap kinerja',
  organisasi: 'Mengelola staff dan data organisasi', lokasi: 'Mengatur lokasi kantor dan jadwal kerja', studio: 'Mengatur Studio dan logo aplikasi', sistem: 'Mengatur Sistem dan email pengirim'
};
var IZIN_GRUP = { 'Pekerjaan': ['lihat_task', 'task_buat', 'disposisi', 'rutin', 'periksa', 'setujui', 'ganti_supervisor', 'batal', 'project'], 'Tim': ['absen_rekap', 'absen_koreksi', 'agenda', 'pengumuman', 'kontak', 'dokumen', 'dok_setujui', 'laporan', 'rekap'], 'Pengaturan': ['organisasi', 'lokasi', 'studio', 'sistem'] };
/** Menu yang dapat ditutup per role atau per orang. Dashboard, Task, dan Pengaturan selalu terbuka. */
var MENU_ATUR = ['disposisi', 'pemeriksaan', 'persetujuan', 'rutin', 'kalender', 'absensi', 'chat', 'pengumuman', 'skor', 'laporan', 'dokumen', 'kontak', 'organisasi', 'panduan'];
/** Awalan aksi yang ikut ditolak saat menunya ditutup. */
var MENU_AKSI = { chat: 'chat', dok: 'dokumen' };
/** Izin yang dapat dibatasi per perusahaan atau divisi saat diberikan per orang. */
var IZIN_CAKUP = { lihat_task: 1, periksa: 1, setujui: 1, rekap: 1 };
/** Role bawaan. Tabel Role menimpa nilai ini jika Superadmin mengubahnya. */
var ROLE_BAWAAN = {
  SUPERADMIN: { nama: 'Superadmin', ket: 'Direktur atau pimpinan. Memiliki semua akses.', izin: Object.keys(IZIN), absen: '', kpi: '' },
  SEKRETARIS: { nama: 'Sekretaris', ket: 'Membagi pekerjaan dan memantau seluruh tim.', izin: ['lihat_task', 'task_buat', 'disposisi', 'rutin', 'ganti_supervisor', 'absen_rekap', 'agenda', 'pengumuman', 'kontak', 'dokumen', 'laporan', 'project'], absen: 'Y', kpi: 'Y' },
  STAF: { nama: 'Staf', ket: 'Hanya melihat pekerjaan sendiri.', izin: [], absen: 'Y', kpi: 'Y' }
};
/** Nilai khusus kolom divisi untuk pekerjaan semua divisi. */
var SEMUA_DIVISI = 'SEMUA';

/** Kejadian yang dapat mengirim email atau WhatsApp. */
var EVENT = {
  TASK_BARU: { label: 'Task didisposisikan ke staff', email: true, wa: true },
  TASK_UBAH: { label: 'Isi task diubah', email: false, wa: false },
  PERIKSA: { label: 'Hasil kerja menunggu pemeriksaan', email: false, wa: false },
  HASIL: { label: 'Hasil diterima atau diminta revisi', email: true, wa: true },
  PENGAJUAN: { label: 'Pengajuan baru dan keputusannya', email: true, wa: false },
  CEKLIST: { label: 'Ceklist task diubah', email: false, wa: false },
  IZIN: { label: 'Pengajuan izin dan keputusannya', email: true, wa: false },
  DISPOSISI: { label: 'Task baru menunggu disposisi', email: true, wa: false },
  REMINDER: { label: 'Ringkasan deadline pagi', email: true, wa: true },
  PENGUMUMAN: { label: 'Pengumuman (kanal dipilih pengirim)', email: true, wa: true }
};

/** Pengaturan bawaan (tabel Pengaturan menimpa nilai ini). */
var SETELAN = {
  kpi: { ketepatan: 50, lama: 30, mutu: 20, potong_telat: 10, potong_revisi: 20 },
  auto_terima_jam: 4,
  reminder: { h3: true, h1: true, h0: true, telat: true },
  email_aktif: true, wa_aktif: false, wa_jeda: '3-8', matriks: {},
  ai: { aktif: false, jenis: 'gemini', model: 'gemini-flash-latest', endpoint: 'https://generativelanguage.googleapis.com/v1beta' },
  akurasi_maks: 100, simpan_foto_bulan: 12, app_url: '',
  minggu_libur: true,
  teks_jalan: { aktif: true, kecepatan: 60, warna: 'tema' }
};

/** Tampilan bawaan (menu Studio menimpa nilai ini). */
var STUDIO_BAWAAN = {
  nama: 'SISOG', panjang: 'Sistem Operasional Shakta Group', tagline: 'One System, One Standard, One Shakta.', logo: '', ikon: null,
  login: { sambutan: 'Selamat Datang', sub: 'Masuk untuk melanjutkan pekerjaan Anda', ket: 'Pusat koordinasi tugas, ceklist kerja, dan absensi Shakta Group.', latar1: '#B9DCF0', latar2: '#E8F5FC', posisi: 'kiri', media: [], rotasi: 8, animasi: true },
  tema: { aksen: '#F4511E', tombol: '#C2410C', radius: 16, corak: 'polos', mode: 'terang', font: 'jakarta', sisi: 'bawaan', sisiCorak: 'polos' },
  widget: {}, menu: {}, urutan: []
};

/**
 * Hari libur sesuai SKB 3 Menteri Nomor 1205, 3, dan 2 Tahun 2026 (ditandatangani 15 September 2026), ditambah akhir 2026.
 * Cuti bersama ditandai di kalender tetapi tidak otomatis libur, karena bagi perusahaan swasta sifatnya pilihan.
 */
var LIBUR_NASIONAL = [
  ['2026-12-24', 'Cuti Bersama Natal', 1], ['2026-12-25', 'Hari Raya Natal'], ['2027-01-01', 'Tahun Baru 2027 Masehi'], ['2027-01-05', 'Isra Mikraj Nabi Muhammad SAW'], ['2027-02-05', 'Cuti Bersama Tahun Baru Imlek', 1], ['2027-02-06', 'Tahun Baru Imlek 2578 Kongzili'],
  ['2027-03-08', 'Hari Suci Nyepi (Tahun Baru Saka 1949)'], ['2027-03-09', 'Cuti Bersama Idulfitri 1448 H', 1], ['2027-03-10', 'Idulfitri 1448 Hijriah'], ['2027-03-11', 'Idulfitri 1448 Hijriah (hari kedua)'], ['2027-03-12', 'Cuti Bersama Idulfitri 1448 H', 1], ['2027-03-15', 'Cuti Bersama Idulfitri 1448 H', 1],
  ['2027-03-25', 'Cuti Bersama Wafat Yesus Kristus', 1], ['2027-03-26', 'Wafat Yesus Kristus'], ['2027-03-28', 'Kebangkitan Yesus Kristus (Paskah)'], ['2027-05-01', 'Hari Buruh Internasional'], ['2027-05-06', 'Kenaikan Yesus Kristus'], ['2027-05-17', 'Iduladha 1448 Hijriah'],
  ['2027-05-18', 'Cuti Bersama Iduladha 1448 H', 1], ['2027-05-19', 'Cuti Bersama Waisak', 1], ['2027-05-20', 'Hari Raya Waisak 2571 BE'], ['2027-06-01', 'Hari Lahir Pancasila'], ['2027-06-06', 'Tahun Baru Islam 1449 Hijriah'], ['2027-08-15', 'Maulid Nabi Muhammad SAW'],
  ['2027-08-17', 'Proklamasi Kemerdekaan RI'], ['2027-12-24', 'Cuti Bersama Natal', 1], ['2027-12-25', 'Hari Raya Natal'], ['2027-12-26', 'Isra Mikraj Nabi Muhammad SAW']
];
