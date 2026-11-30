// ERA-VIS — VMD Compliance → "Database Performance Store Pilot" sync, via Apps Script proxy
// Netlify Function ini hanya proxy CORS-safe ke Apps Script yang bound ke
// Google Sheet "Database Performance Store Pilot" (lihat
// js/apps-script-vmd-database-pilot-sync.gs untuk kode Apps Script + cara deploy-nya).
//
// POST { tahun: 2026, bulan: 11, mingguKe: 3, stores: [{namaToko:"...", score:86}, ...] }
//   → update/tambah baris Parameter=Operation, Sub Parameter=VMD Compliance
//     di tab "Database" sheet tersebut.
//
// Tidak butuh package npm apapun — gunakan built-in fetch (Node 18)

// ⚠️ Isi URL ini SETELAH deploy js/apps-script-vmd-database-pilot-sync.gs
// sebagai Web App (Deploy → New deployment → Web app → Execute as Me → Anyone).
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyVqzXpfCbRuTs-5kG3o8b95Xo5TYoPlp0OKCuwA5jul1JD75Ta8kvFTaS6v9Xl9ehf/exec';

const HEADERS = {
  'Access-Control-Allow-Origin' : '*',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type'                : 'application/json',
};

exports.handler = async (event) => {
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers: HEADERS, body: '' };
  }

  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, headers: HEADERS, body: JSON.stringify({ ok: false, error: 'Method not allowed' }) };
  }

  if (!APPS_SCRIPT_URL) {
    return {
      statusCode: 501,
      headers   : HEADERS,
      body      : JSON.stringify({
        ok: false,
        error: 'APPS_SCRIPT_URL belum diisi. Deploy js/apps-script-vmd-database-pilot-sync.gs dulu, ' +
               'lalu isi URL /exec-nya di netlify/functions/vmd-database-pilot-sync.js.',
      }),
    };
  }

  try {
    // Sama seperti vmd-5store-sync.js: /exec jalanin doPost lewat POST, lalu
    // redirect (302) ke script.googleusercontent.com/macros/echo yang CUMA
    // terima GET buat ambil hasilnya.
    let targetUrl = APPS_SCRIPT_URL;
    let method    = 'POST';
    let resp;
    let redirects = 0;

    while (redirects <= 5) {
      resp = await fetch(targetUrl, {
        method  : method,
        headers : method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
        body    : method === 'POST' ? event.body : undefined,
        redirect: 'manual',
      });

      const location = resp.headers.get('location');
      if ((resp.status === 301 || resp.status === 302 || resp.status === 307 || resp.status === 308) && location) {
        targetUrl = location;
        method    = 'GET';
        redirects++;
      } else {
        break;
      }
    }

    const text = await resp.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { ok: false, error: 'Apps Script balas non-JSON (HTTP ' + resp.status + ')' }; }
    return { statusCode: 200, headers: HEADERS, body: JSON.stringify(data) };

  } catch (err) {
    console.error('[ERA-VIS vmd-database-pilot-sync] Proxy error:', err.message);
    return { statusCode: 500, headers: HEADERS, body: JSON.stringify({ ok: false, error: err.message }) };
  }
};
