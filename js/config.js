/* ================================================================
   ERA-VIS AI v2.0 — config.js
   Central configuration: spreadsheet IDs, campaigns, column maps
   ================================================================ */

'use strict';

// ── GOOGLE SHEETS ─────────────────────────────────────────────────
// Spreadsheet ID campaign utama (dari URL Google Sheets)
const SPREADSHEET_ID = '1MpGnsBYbL1faYOaQplQKWQFX2CMEXVXgUCfpW1W97Yc';

// API Key Google Sheets (opsional — ERA-VIS pakai gviz/CSV publik, tidak wajib)
// Isi jika sheet tidak dipublish dan butuh auth
const GOOGLE_API_KEY = '';   // ← isi jika diperlukan

// ── CLOUD SYNC (Google Apps Script) ──────────────────────────────
// URL Apps Script Web App untuk sync campaign ke semua device.
// Isi setelah deploy Apps Script (lihat panduan Setup Guide).
// Kosongkan ('') untuk tetap pakai localStorage saja.
const CAMPAIGN_SYNC_URL = 'https://script.google.com/macros/s/AKfycbyEXaVRvtRb2ofZTNA-FVIj8wqjZaIasWbf6UsluEBDbIUolKlMFHLAlWI1Wolc-Ivrng/exec';

// Base URL helper untuk fetch CSV publik
function sheetCsvUrl(spreadsheetId, sheetName) {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(sheetName)}`;
}


// ── LOCALSTORAGE KEYS ─────────────────────────────────────────────
const SK = {
  campaigns    : 'eravis_campaigns',
  cache        : 'eravis_cache',
  settings     : 'eravis_settings',
  logs         : 'eravis_logs',
  reminders    : 'eravis_reminders',
  master       : 'eravis_master',
  sldb         : 'eravis_sldb',
  deleted      : 'eravis_deleted_campaigns',
  closedStores : 'eravis_closed_stores',
};


// ── DEFAULT CAMPAIGNS ─────────────────────────────────────────────
// Dipakai hanya jika localStorage kosong (first-run seed)
const DEFAULT_CAMPAIGNS = [
  {
    id            : 'c_hanging_mobile',
    name          : 'Hanging Mobile & Click N Pick — April 2026',
    mode          : 'sheet',
    spreadsheetId : SPREADSHEET_ID,
    masterSheet   : 'MASTER GHS',
    importSheet   : 'IMPORTING',
    headerRow     : 6,
    formLink      : 'https://forms.gle/skeCp6dpcm83o6tw8',
    deadline      : '2026-04-15',
    status        : 'active',
    createdAt     : new Date().toISOString(),
  },
];


// ── COLUMN MAP — MASTER GHS sheet ─────────────────────────────────
// Indeks kolom (0-based) setelah header row dilewati
// Sesuaikan jika format sheet berubah
const COL_MASTER = {
  NO          : 0,
  REGION      : 1,
  PLANT_CODE  : 2,
  PLANT_DESC  : 3,
  CITY        : 4,
  NOMOR_RESI  : 5,
  DOKUMENTASI : 6,
  STATUS      : 7,   // "DONE" / "NOT DONE"
  PENERIMA    : 8,
};

// Indeks kolom — IMPORTING sheet (form responses)
const COL_IMPORT = {
  TIMESTAMP   : 0,
  KODE_STORE  : 1,
  NAMA_STORE  : 2,
  REGION      : 3,
  DOKUMENTASI : 4,
};


// ── COLUMN MAP — STORE LEADER Excel ───────────────────────────────
// parseStoreLeaderExcel() menggunakan fallback ke indeks ini
// jika header keyword tidak ditemukan
const COL_SL_FALLBACK = {
  SAP_CODE : 1,    // kolom SAP / Plant Code
  SL_NAME  : 37,   // kolom "SL (Nama HRIS)" atau "SL (Nama KTP)"
  SL_PHONE : 38,   // kolom kontak SL (bukan "contact store" / landline)
};


// ── STATUS VALUES ──────────────────────────────────────────────────
const STATUS = {
  DONE     : 'DONE',
  NOT_DONE : 'NOT DONE',
  NOT_IKUT : 'TIDAK IKUT',
};


// ── REMINDER LEVELS ────────────────────────────────────────────────
const REMINDER_LEVELS = {
  1: { label: 'Gentle',   days: '1–2',  color: 'teal'   },
  2: { label: 'Urgent',   days: '3–4',  color: 'orange' },
  3: { label: 'Escalate', days: '5+',   color: 'red'    },
};


// ── PAGE META (titles + sub-labels for topbar) ────────────────────
const PAGE_TITLES = {
  dashboard      : 'Dashboard',
  stores         : 'Data Toko',
  leaderboard    : 'Leaderboard',
  'weekly-report'  : 'Weekly Report',
  'summary-report' : 'Summary Weekly Report',
  'vmd-compliance' : 'VMD Compliance',
  'revisual-wall'  : 'ERA-REVISUAL · Wall Branding',
  reminder         : 'Auto Reminder',
  blast            : 'WhatsApp Blast',
  insights       : 'AI Insights',
  logs           : 'Activity Log',
  campaigns      : 'Campaigns',
  fbe            : 'Festival Belanja Erafone',
  settings       : 'Settings',
  guide          : 'Setup Guide',
};

const PAGE_SUBLABELS = {
  dashboard      : 'KPI + Progress Overview',
  stores         : 'Data & Filter Toko',
  leaderboard    : 'Performance Ranking',
  'weekly-report'  : 'Generate Presentasi Senin Pagi',
  'summary-report' : 'Rekap Semua Campaign — Export Slide & PDF',
  'vmd-compliance' : 'Kepatuhan Visibility Toko per Bulan',
  'revisual-wall'  : 'Revisual Upgrade Terus — Foto & Ukur Wall Branding',
  reminder         : 'WhatsApp Auto Reminder',
  blast            : 'Broadcast Pesan Custom ke Store Leader',
  insights       : 'AI Analysis',
  logs           : 'Activity History',
  campaigns      : 'Kelola Campaign',
  fbe            : 'Multi-Material Visibility Tracking',
  settings       : 'Konfigurasi',
  guide          : 'Panduan Setup',
};


// ── FBE (Festival Belanja Erafone) MATERIALS ──────────────────────
// formLabel = frasa lowercase yang dipakai untuk mencocokkan kolom
// "Status ..." / "Foto ..." materi ini di sheet respons Google Form
// konfirmasi (lihat js/fbeImport.js parseFbeConfirmation()).
// Catatan: Hanging Mobile Desain 1 & 2 sengaja DIGABUNG jadi 1 key
// (bukan 2 key terpisah seperti versi awal) — di lapangan, alokasinya
// masih 2 file Excel terpisah, tapi konfirmasinya cuma 1 sheet/form
// yang tidak membedakan desain, jadi tidak ada gunanya dibedakan di
// sisi materi juga. Lihat FBE_CONFIRM_GROUPS di bawah.
const FBE_MATERIALS = {
  EASEL_POSTER:       { label: 'Easel & Poster',         formLabel: 'easel & poster' },
  HANGING_GATE:       { label: 'Hanging Gate',            formLabel: 'hanging gate' },
  HANGING_MOBILE:     { label: 'Hanging Mobile',          formLabel: 'hanging mobile' },
  STICKER_KACA:       { label: 'Sticker Kaca',            formLabel: 'sticker kaca' },
  FRAME_HANGING_LFD:  { label: 'Frame Hanging LFD',       formLabel: 'frame hanging lfd' },
  FRAME_STANDING_LFD: { label: 'Frame Standing LFD',      formLabel: 'frame standing lfd' },
  // Key khusus campaign "Scoring Visibility FBE" (lihat FBE_SCORING_MATERIALS)
  // — POI dan SIGNBOARD/SPANDUK tidak dipakai campaign FBE alokasi materi biasa.
  POI:                { label: 'POI',                    formLabel: 'poi' },
  SIGNBOARD:          { label: 'Signboard',               formLabel: 'signboard' },
  SPANDUK:            { label: 'Spanduk',                 formLabel: 'spanduk' },
};

// ── FBE GRUP UPLOAD & KONFIRMASI (realita lapangan) ────────────────
// Dipakai untuk 2 hal sekaligus (key-nya sama persis untuk keduanya):
// 1. Slot upload file alokasi master di modal campaign — Hanging
//    Mobile terima 2 file Excel sekaligus (Desain 1 + Desain 2, isinya
//    digabung jadi materi "HANGING_MOBILE" yang sama); Sticker Kaca
//    dan Frame Hanging/Standing LFD masing-masing file Excel sendiri
//    (parseFbeStickerKacaFile() otomatis cuma mengambil kolom yang
//    memang ada di file itu, jadi aman dipakai untuk kedua file ini).
// 2. Grup Google Form/sheet konfirmasi — Store Leader submit
//    dokumentasi lewat 5 form terpisah per grup ini, BUKAN 1 form
//    gabungan dengan banyak kolom Status+Foto seperti asumsi awal.
//    Form "Frame Hanging LFD & Frame Standing LFD" tidak membedakan
//    keduanya, jadi 1 submission dianggap berlaku untuk kedua materi
//    di grup itu (lihat parseFbeSimpleConfirmation() di
//    js/fbeImport.js).
const FBE_CONFIRM_GROUPS = {
  EASEL_POSTER  : { label: 'Easel & Poster',                          materials: ['EASEL_POSTER'] },
  HANGING_GATE  : { label: 'Hanging Gate',                             materials: ['HANGING_GATE'] },
  HANGING_MOBILE: { label: 'Hanging Mobile',                           materials: ['HANGING_MOBILE'] },
  FRAME_LFD     : { label: 'Frame Hanging LFD & Frame Standing LFD',   materials: ['FRAME_HANGING_LFD', 'FRAME_STANDING_LFD'] },
  STICKER_KACA  : { label: 'Sticker Kaca',                             materials: ['STICKER_KACA'] },
};
const DEFAULT_FBE_CONFIRM_SHEET_NAME = 'Form Responses 1';

// ── SCORING VISIBILITY FBE ─────────────────────────────────────────
// Campaign kedua (terpisah dari alokasi materi FBE di atas): 1 form
// gabungan tempat Store Leader wajib submit ke-6 foto ini sekaligus per
// toko (lihat parseFbeScoringConfirmation() di js/fbeImport.js). Semua
// toko wajib isi semuanya — tidak ada konsep alokasi per toko seperti
// campaign FBE biasa, jadi master toko-nya diturunkan otomatis dari
// campaign FBE yang sudah ada (lihat _deriveScoringMasterRows() di
// js/campaigns.js), bukan upload Excel terpisah.
const FBE_SCORING_MATERIALS = ['EASEL_POSTER', 'HANGING_MOBILE', 'HANGING_GATE', 'POI', 'SIGNBOARD', 'SPANDUK'];


// ── HEALTH SCORE WEIGHTS ───────────────────────────────────────────
const HEALTH_WEIGHTS = {
  compliance : 0.50,
  momentum   : 0.20,
  deadline   : 0.20,
  coverage   : 0.10,
};


// ── MISC CONSTANTS ─────────────────────────────────────────────────
const MAX_LOG_ENTRIES    = 500;   // batas entri activity log
const MAX_RECENT_ROWS    = 15;    // baris "Submission Terbaru" di dashboard
const MAX_CITY_LB_ROWS   = 15;   // baris leaderboard kota
const REMINDER_DELAY_MS  = 500;  // jeda antar kirim WA (ms) agar tidak rate-limit
const FONNTE_SEND_URL    = 'https://api.fonnte.com/send';
const FONNTE_DEVICE_URL  = 'https://api.fonnte.com/device';
const DEFAULT_COUNTRY    = '+62';
const DEFAULT_MASTER_SHEET = 'MASTER GHS';
const DEFAULT_IMPORT_SHEET = 'IMPORTING';
const DEFAULT_HEADER_ROW   = 6;


// ── VMD COMPLIANCE → "5 Store Mall Performance" (Google Sheet) sync ──
// SAP code 5 toko mall yang di-track di tab "VMD COMPLIANCE" sheet itu.
// Lihat js/apps-script-vmd-5store-sync.gs untuk kode backend + cara deploy.
const VMD_5STORE_CODES      = ['E281', 'E113', 'E029', 'M091', 'M019'];
const VMD_5STORE_SYNC_PROXY = '/.netlify/functions/vmd-5store-sync';

// ── VMD COMPLIANCE → "Database Performance Store Pilot" (Google Sheet) sync ──
// Sheet terpisah (punya tim Region 5 lain), tab "Database" — log mingguan per
// toko/parameter. VMD Compliance masuk sebagai baris Parameter=Operation,
// Sub Parameter=VMD Compliance, 1 baris per "Minggu Ke" berjalan.
// Lihat js/apps-script-vmd-database-pilot-sync.gs untuk kode backend + cara deploy.
const VMD_DB_PILOT_SYNC_PROXY = '/.netlify/functions/vmd-database-pilot-sync';
