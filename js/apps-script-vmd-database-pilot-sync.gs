/**
 * ERA-VIS — Apps Script: sync VMD Compliance ke Sheet "Database Performance
 * Store Pilot" (tab "Database").
 * Simpan file ini di Apps Script yang BOUND ke spreadsheet
 * "Database Performance Store Pilot" (bukan di project ERA-VIS, dan bukan
 * di Apps Script "5 Store Mall Performance" — ini project Apps Script
 * TERPISAH lagi).
 *
 * CARA SETUP (sekali saja):
 * 1. Buka Google Sheet "Database Performance Store Pilot"
 *    (https://docs.google.com/spreadsheets/d/1C6yMVL-vCiYBsUHF8MYgPgojYELsk1b4AeCmB4RIsn8)
 * 2. Extensions → Apps Script
 * 3. Hapus semua kode default di Code.gs, paste kode ini
 * 4. Klik Deploy → New deployment → pilih tipe "Web app"
 *    - Execute as: Me
 *    - Who has access: Anyone
 *    - Deploy, lalu Authorize kalau diminta
 * 5. Copy URL "/exec" yang muncul, lalu tempel ke
 *    netlify/functions/vmd-database-pilot-sync.js (konstanta APPS_SCRIPT_URL)
 *    di project ERA-VIS, commit + push supaya Netlify re-deploy.
 *
 * CARA UPDATE KODE INI NANTI:
 * Deploy → Manage deployments → edit deployment lama → Version: New
 * version → Deploy (JANGAN buat deployment baru, URL-nya akan berubah).
 *
 * APA YANG DILAKUKAN:
 * Terima POST { tahun: 2026, bulan: 11, mingguKe: 3,
 *               stores: [{namaToko:"ERAFONE 3.0 SENAYAN CITY", score:86}, ...] }
 * dari ERA-VIS (tiap kali user klik "Kirim ke 5 Store Mall" di halaman
 * VMD Compliance), lalu di tab "Database":
 *   - Cari baris yang Tahun + Bulan + Minggu Ke + Nama Toko-nya cocok, DAN
 *     Parameter = "Operation", Sub Parameter = "VMD Compliance".
 *   - Kalau ketemu → update kolom Nilai (Target selalu dipaksa 100).
 *   - Kalau belum ada → tambah baris baru di akhir (Timestamp = sekarang,
 *     Periode Label = Minggu Ke, Parameter = "Operation",
 *     Sub Parameter = "VMD Compliance").
 * ================================================================ */

const VMDDB_SHEET_NAME   = 'Database';
const VMDDB_HEADER_ROW   = 1;
const VMDDB_DATA_ROW     = 2;
const VMDDB_PARAMETER     = 'Operation';
const VMDDB_SUB_PARAMETER = 'VMD Compliance';
const VMDDB_TARGET        = 100;

// Kolom (1-based), sesuai header row 1 tab "Database":
// Timestamp | Tahun | Bulan | Minggu Ke | Periode Label | Tanggal Mulai |
// Tanggal Akhir | Nama Toko | Parameter | Sub Parameter | Nilai | Target
const COL_TIMESTAMP     = 1;
const COL_TAHUN         = 2;
const COL_BULAN         = 3;
const COL_MINGGU_KE     = 4;
const COL_PERIODE_LABEL = 5;
const COL_NAMA_TOKO     = 8;
const COL_PARAMETER     = 9;
const COL_SUB_PARAMETER = 10;
const COL_NILAI         = 11;
const COL_TARGET        = 12;


function doPost(e) {
  try {
    const body     = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const tahun    = Number(body.tahun);
    const bulan    = Number(body.bulan);
    const mingguKe = Number(body.mingguKe);
    const stores   = Array.isArray(body.stores) ? body.stores : [];

    if (!tahun || !bulan) throw new Error('tahun/bulan wajib diisi');
    if (!mingguKe) throw new Error('mingguKe wajib diisi');
    if (!stores.length) throw new Error('stores kosong');

    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(VMDDB_SHEET_NAME);
    if (!sheet) throw new Error('Sheet "' + VMDDB_SHEET_NAME + '" tidak ditemukan');

    const lastRow = sheet.getLastRow();
    const nRows   = Math.max(lastRow - VMDDB_DATA_ROW + 1, 0);
    const rows    = nRows > 0
      ? sheet.getRange(VMDDB_DATA_ROW, 1, nRows, COL_TARGET).getValues()
      : [];

    // Index baris VMD Compliance yang sudah ada, key = tahun|bulan|mingguKe|namaToko
    const rowIndexByKey = {};
    rows.forEach((r, idx) => {
      const parameter    = String(r[COL_PARAMETER - 1] || '').trim();
      const subParameter = String(r[COL_SUB_PARAMETER - 1] || '').trim();
      if (parameter !== VMDDB_PARAMETER || subParameter !== VMDDB_SUB_PARAMETER) return;

      const key = [
        Number(r[COL_TAHUN - 1]),
        Number(r[COL_BULAN - 1]),
        Number(r[COL_MINGGU_KE - 1]),
        String(r[COL_NAMA_TOKO - 1] || '').trim().toUpperCase(),
      ].join('|');
      rowIndexByKey[key] = idx; // baris terakhir yang cocok menang kalau ada duplikat
    });

    let updated = 0, appended = 0;
    const now = new Date();

    stores.forEach(s => {
      if (!s || !s.namaToko) return;
      const score = s.score;
      if (score === null || score === undefined || isNaN(Number(score))) return;

      const namaToko = String(s.namaToko).trim();
      const key = [tahun, bulan, mingguKe, namaToko.toUpperCase()].join('|');
      const idx = rowIndexByKey[key];

      if (idx !== undefined) {
        const sheetRow = VMDDB_DATA_ROW + idx;
        sheet.getRange(sheetRow, COL_NILAI).setValue(Number(score));
        sheet.getRange(sheetRow, COL_TARGET).setValue(VMDDB_TARGET);
        updated++;
      } else {
        const newRow = new Array(COL_TARGET).fill('');
        newRow[COL_TIMESTAMP - 1]     = now;
        newRow[COL_TAHUN - 1]         = tahun;
        newRow[COL_BULAN - 1]         = bulan;
        newRow[COL_MINGGU_KE - 1]     = mingguKe;
        newRow[COL_PERIODE_LABEL - 1] = mingguKe;
        newRow[COL_NAMA_TOKO - 1]     = namaToko;
        newRow[COL_PARAMETER - 1]     = VMDDB_PARAMETER;
        newRow[COL_SUB_PARAMETER - 1] = VMDDB_SUB_PARAMETER;
        newRow[COL_NILAI - 1]         = Number(score);
        newRow[COL_TARGET - 1]        = VMDDB_TARGET;
        sheet.appendRow(newRow);
        appended++;
      }
    });

    return ContentService
      .createTextOutput(JSON.stringify({
        ok: true, written: updated + appended, updated: updated, appended: appended,
      }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err && err.message || err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ ok: true, info: 'ERA-VIS VMD Database Performance Store Pilot sync endpoint. Gunakan POST.' }))
    .setMimeType(ContentService.MimeType.JSON);
}
