// ================================================================
// ERA-REVISUAL — Wall Branding "Upgrade Terus" (Region 5)
// ----------------------------------------------------------------
// Data asli dari form HP  /revisual/submit  (backend: netlify/functions/
// revisual-sync.js, Netlify Blobs). Kalau backend tidak bisa dihubungi
// (mis. dibuka lewat server lokal biasa), halaman jatuh ke DATA CONTOH
// dan menampilkan label MOCKUP.
// ================================================================

const RV_CONFIG = {
  submitUrl : 'https://era-vis.netlify.app/revisual/submit',
  api       : '/.netlify/functions/revisual-sync',
  deadline  : '2026-11-27T23:59:59+07:00',
  deadlineLabel: '27 November 2026',
  target    : 'SOB Aksesoris +10%',
};

// Jenis wall branding — dari deck "Revisual Wallbranding - Upgrade Terus"
const RV_TYPES = [
  { key: 'kasir',    name: 'Wallbranding Kasir',  size: '80 × 130 cm',
    note: 'Poster di dinding belakang kasir', imgs: ['assets/revisual/kasir-1.jpg', 'assets/revisual/kasir-2.jpg'] },
  { key: 'custom',   name: 'Custom Size',         size: '150 × 190 cm',
    note: 'Wall besar — ukuran mengikuti dinding toko', imgs: ['assets/revisual/custom-1.jpg'] },
  { key: 'custom2',  name: 'Custom Size',         size: '200 × 155 cm',
    note: 'Wall besar — ukuran mengikuti dinding toko', imgs: ['assets/revisual/custom-1.jpg'] },
  { key: 'lightbox', name: 'Lightbox',            size: 'tbc',
    note: 'Lightbox di pilar / area display', imgs: ['assets/revisual/lightbox.jpg'] },
  { key: 'poster-table', name: 'Poster Table',  size: '40 × 55 / 50 × 65 cm',
    note: 'Poster di sisi meja display', imgs: ['assets/revisual/poster-table.jpg'] },
];

// Toko dummy — dipakai kalau master toko Region 5 belum ke-load
const RV_DUMMY_STORES = [
  ['E501', 'ERAFONE MEGASTORE CIBUBUR JUNCTION', 'Bekasi'],
  ['E502', 'ERAFONE MALL CIPUTRA CIBUBUR',       'Bogor'],
  ['E503', 'ERAFONE BOTANI SQUARE',              'Bogor'],
  ['E504', 'ERAFONE AEON MALL SENTUL',           'Bogor'],
  ['E505', 'ERAFONE CIBINONG CITY MALL',         'Bogor'],
  ['E506', 'ERAFONE MARGO CITY',                 'Depok'],
  ['E507', 'ERAFONE DEPOK TOWN SQUARE',          'Depok'],
  ['E508', 'ERAFONE CIMANGGIS SQUARE',           'Depok'],
  ['E509', 'ERAFONE BEKASI CYBER PARK',          'Bekasi'],
  ['E510', 'ERAFONE SUMMARECON MAL BEKASI',      'Bekasi'],
  ['E511', 'ERAFONE GRAND GALAXY PARK',          'Bekasi'],
  ['E512', 'ERAFONE METROPOLITAN MALL',          'Bekasi'],
  ['E513', 'ERAFONE MAL CIPUTRA CIKARANG',       'Bekasi'],
  ['E514', 'ERAFONE LIPPO CIKARANG',             'Bekasi'],
  ['E515', 'ERAFONE KARAWANG CENTRAL PLAZA',     'Karawang'],
  ['E516', 'ERAFONE RESINDA PARK MALL',          'Karawang'],
  ['E517', 'ERAFONE BOGOR TRADE MALL',           'Bogor'],
  ['E518', 'ERAFONE TRANS STUDIO MALL CIBUBUR',  'Depok'],
];

const RV_STATUS = {
  SUBMIT : { label: 'Sudah Submit', cls: 'badge-done' },
  REVISI : { label: 'Perlu Revisi', cls: 'badge-pending' },
  BELUM  : { label: 'Belum Submit', cls: 'badge-notdone' },
};

// Jenis wall yang dipilih di form submit → label untuk tabel
const RV_SUB_TYPES = {
  'kasir'          : { name: 'Kasir (80×130)' },
  'custom-150x190' : { name: 'Custom 150×190' },
  'custom-200x155' : { name: 'Custom 200×155' },
  'lightbox'       : { name: 'Lightbox' },
  'poster-table'   : { name: 'Poster Table' },
};

// Jenis wall → kolom JENIS MEDIA / BAHAN di BOQ (lihat pola "Draft BOQ Wall
// Branding_Region 5.xlsx": tiap jenis wall selalu dipasangkan bahan yang sama)
const RV_BOQ_MEDIA = {
  'kasir'        : { jenis: 'WALLBRANDING KASIR', bahan: 'Sticker Blockout' },
  'custom'       : { jenis: 'WALLBRANDING',       bahan: 'Sticker Blockout' },
  'lightbox'     : { jenis: 'BRANDING LIGHTED',   bahan: 'Fabric Finishing Jahit Silicone' },
  'poster-table' : { jenis: 'MEDIA PROMO',        bahan: 'Sticker Outdoor Blockout' },
};
function rvBoqMediaKey(w) {
  const raw = w.rawType || (w.type && w.type.key) || '';
  if (/kasir/i.test(raw)) return 'kasir';
  if (/lightbox/i.test(raw)) return 'lightbox';
  if (/poster/i.test(raw)) return 'poster-table';
  return 'custom';
}

// ALAMAT lookup — dari "ALAMAT & DATA STO PERIODE DESEMBER 2026 REGION 5.xlsx"
// kolom AT (Store Address), key = kolom B (SAP Code / Plant Code)
let rvAddressMap = null;
async function rvLoadAddresses() {
  if (rvAddressMap) return rvAddressMap;
  try {
    const res = await fetch('assets/revisual/store-addresses.json');
    rvAddressMap = res.ok ? await res.json() : {};
  } catch (e) { rvAddressMap = {}; }
  return rvAddressMap;
}

let rvRows = [];
let rvInited = false;
let rvMock = false;
const rvPhotoUrl = key => `${RV_CONFIG.api}?photo=${encodeURIComponent(key)}`;

// Pseudo-random deterministik supaya mockup stabil tiap reload
function rvRand(seed) {
  let x = 2166136261;
  for (const ch of String(seed)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; }
  return () => { // mulberry32
    x = (x + 0x6D2B79F5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rvRegion5Stores() {
  let stores = [];
  if (typeof allMasterToko !== 'undefined' && Array.isArray(allMasterToko)) {
    stores = allMasterToko
      .filter(s => /\b5\b/.test(String(s.region || '')))
      .map(s => ({ code: s.plantCode, name: s.plantDesc, city: s.city || '' }));
  }
  if (!stores.length && typeof storeLeaderDB !== 'undefined') {
    stores = Object.entries(storeLeaderDB).map(([code, v]) => ({ code, name: v.storeName || code, city: '' }));
  }
  return stores;
}

// Data asli: semua toko R5 (DB Store Leader / master) + submission dari cloud
function rvBuildReal(items) {
  const byCode = new Map(items.map(it => [String(it.code).toUpperCase(), it]));
  const stores = rvRegion5Stores();
  const seen = new Set(stores.map(s => String(s.code).toUpperCase()));
  items.forEach(it => { if (!seen.has(it.code)) stores.push({ code: it.code, name: it.storeName || it.code, city: '' }); });
  const fmt = iso => {
    const d = new Date(iso);
    return isNaN(d) ? '' : d.toLocaleString('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };
  return stores.map(s => {
    const it = byCode.get(String(s.code).toUpperCase());
    const sl = (typeof getSL === 'function' && getSL(s.code)) || null;
    if (!it) return { ...s, status: 'BELUM', sl: sl ? sl.name : '', walls: [], ticket: '', time: '' };
    return {
      ...s, name: s.name || it.storeName,
      status: it.status === 'REVISI' ? 'REVISI' : 'SUBMIT',
      sl: it.nama, hp: it.hp, revisi: it.note || '',
      ticket: it.ticket, time: fmt(it.submittedAt) + (it.version > 1 ? ` · v${it.version}` : ''),
      walls: it.walls.map(w => ({ type: RV_SUB_TYPES[w.type] || null, rawType: w.type, w: w.w, h: w.h, photos: w.photos, img: rvPhotoUrl(w.photos.depan) })),
    };
  });
}

function rvBuildMock() {
  let stores = rvRegion5Stores();
  if (!stores.length) stores = RV_DUMMY_STORES.map(([code, name, city]) => ({ code, name, city }));

  const names = ['Andi', 'Rina', 'Budi', 'Sari', 'Dimas', 'Putri', 'Fajar', 'Lina', 'Yoga', 'Maya'];
  return stores.map((s, i) => {
    const r = rvRand(s.code);
    const roll = r();
    const status = roll < 0.58 ? 'SUBMIT' : roll < 0.7 ? 'REVISI' : 'BELUM';
    const sl = (typeof getSL === 'function' && getSL(s.code)) || null;
    const row = { ...s, status, sl: sl ? (sl.nama || sl.name || '') : names[i % names.length], walls: [], ticket: '', time: '' };
    if (status !== 'BELUM') {
      const n = 1 + Math.floor(r() * 3);
      for (let w = 0; w < n; w++) {
        const t = RV_TYPES[Math.floor(r() * RV_TYPES.length)];
        const W = t.key === 'kasir' ? 80 : 120 + Math.round(r() * 10) * 10;
        const H = t.key === 'kasir' ? 130 : 150 + Math.round(r() * 6) * 10;
        row.walls.push({ type: t, w: W, h: H, img: t.imgs[0] });
      }
      row.ticket = 'RV-' + String(s.code).replace(/\W/g, '').slice(-4).toUpperCase() + '-' + String(100 + Math.floor(r() * 900));
      const day = 20 + Math.floor(r() * 6), hh = 8 + Math.floor(r() * 12), mm = Math.floor(r() * 60);
      row.time = `${day} Nov · ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      if (status === 'REVISI') row.revisi = r() < 0.5 ? 'Foto meteran tidak terbaca' : 'Foto depan terpotong (plafon tidak terlihat)';
    }
    return row;
  });
}

async function initRevisual() {
  if (!rvInited) {
    rvInited = true;
    document.getElementById('rv-filter').addEventListener('change', rvRenderTable);
    document.getElementById('rv-search').addEventListener('input', rvRenderTable);
    rvRenderTypes();
    rvRenderPhone(0);
    document.getElementById('rv-blast-text').textContent = rvBlastText();
  }
  rvRenderHero();
  document.getElementById('rv-table').innerHTML = '<div class="empty-state"><p>Memuat submission…</p></div>';
  try {
    const res = await fetch(`${RV_CONFIG.api}?list=1`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    rvRows = rvBuildReal(data.items || []);
    rvMock = false;
  } catch (e) {
    console.warn('[ERA-REVISUAL] backend tidak tersedia, pakai data contoh:', e.message);
    rvRows = rvBuildMock();
    rvMock = true;
  }
  document.getElementById('rv-mock-flag').style.display = rvMock ? '' : 'none';
  rvRenderKpi();
  rvRenderTable();
}

function rvRenderHero() {
  const ms = new Date(RV_CONFIG.deadline) - new Date();
  const days = Math.floor(ms / 86400000);
  const el = document.getElementById('rv-countdown');
  el.textContent = ms <= 0 ? 'Deadline lewat' : days < 1 ? 'Hari terakhir!' : `Sisa ${days} hari`;
  el.classList.toggle('urgent', days <= 2);
}

function rvRenderKpi() {
  const total = rvRows.length;
  const sub = rvRows.filter(r => r.status === 'SUBMIT').length;
  const rev = rvRows.filter(r => r.status === 'REVISI').length;
  const bel = rvRows.filter(r => r.status === 'BELUM').length;
  const walls = rvRows.reduce((a, r) => a + r.walls.length, 0);
  const pct = total ? Math.round((sub / total) * 100) : 0;
  document.getElementById('rv-kpi').innerHTML = `
    <div class="kpi-card c-blue"><div class="kpi-label">Toko Region 5</div><div class="kpi-value">${total}</div><div class="kpi-sub">Wajib submit</div></div>
    <div class="kpi-card c-teal"><div class="kpi-label">Sudah Submit</div><div class="kpi-value">${sub}</div><div class="kpi-sub">Foto + ukuran OK</div></div>
    <div class="kpi-card c-gold"><div class="kpi-label">Perlu Revisi</div><div class="kpi-value">${rev}</div><div class="kpi-sub">Foto / ukuran salah</div></div>
    <div class="kpi-card c-red"><div class="kpi-label">Belum Submit</div><div class="kpi-value">${bel}</div><div class="kpi-sub">Perlu di-follow up</div></div>
    <div class="kpi-card c-purple"><div class="kpi-label">Total Wall</div><div class="kpi-value">${walls}</div><div class="kpi-sub">Terukur & terfoto</div></div>
    <div class="kpi-card c-green"><div class="kpi-label">Progress</div><div class="kpi-value">${pct}%</div>
      <div class="rv-bar"><span style="width:${pct}%"></span></div></div>`;
}

function rvRenderTypes() {
  document.getElementById('rv-types').innerHTML = RV_TYPES.map(t => `
    <div class="rv-type">
      <div class="rv-type-imgs">${t.imgs.map(src => `<img src="${src}" alt="${esc(t.name)}" loading="lazy">`).join('')}</div>
      <div class="rv-type-body">
        <div class="rv-type-name">${esc(t.name)}</div>
        <div class="rv-type-size">${esc(t.size)}</div>
        <div class="rv-type-note">${esc(t.note)}</div>
      </div>
    </div>`).join('');
}

function rvFilteredRows() {
  const f = document.getElementById('rv-filter').value;
  const q = document.getElementById('rv-search').value.trim().toLowerCase();
  return rvRows.filter(r =>
    (f === 'ALL' || r.status === f) &&
    (!q || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q) || (r.city || '').toLowerCase().includes(q)));
}

function rvRenderTable() {
  const rows = rvFilteredRows();
  document.getElementById('rv-count').textContent = `${rows.length} dari ${rvRows.length} toko`;
  document.getElementById('rv-table').innerHTML = rows.length ? `
    <table>
      <thead><tr><th>Plant Code</th><th>Toko</th><th>Store Leader</th><th>Wall</th><th>Foto</th><th>Tiket</th><th>Waktu</th><th>Status</th><th></th></tr></thead>
      <tbody>${rows.map(r => `
        <tr>
          <td><strong>${esc(r.code)}</strong></td>
          <td>${esc(r.name)}<div class="rv-sub">${esc(r.city)}</div></td>
          <td>${esc(r.sl)}</td>
          <td>${r.walls.length ? r.walls.map(w => `<div class="rv-wall">${w.type ? `<b>${esc(w.type.name)}</b> ` : ''}${w.w}×${w.h} cm</div>`).join('') : '<span class="rv-sub">—</span>'}</td>
          <td><div class="rv-thumbs">${r.walls.map(w => w.photos
            ? Object.values(w.photos).map(k => `<a href="${rvPhotoUrl(k)}" target="_blank" rel="noopener"><img src="${rvPhotoUrl(k)}" alt="" loading="lazy"></a>`).join('')
            : `<img src="${w.img}" alt="" loading="lazy">`).join('<span class="rv-sep"></span>')}</div></td>
          <td class="rv-mono">${esc(r.ticket || '—')}</td>
          <td class="rv-sub">${esc(r.time || '—')}</td>
          <td><span class="badge ${RV_STATUS[r.status].cls}">${RV_STATUS[r.status].label}</span>${r.revisi ? `<div class="rv-sub rv-warn">${esc(r.revisi)}</div>` : ''}</td>
          <td>${!rvMock && r.status !== 'BELUM' ? (r.status === 'REVISI'
              ? `<button class="btn btn-sm" onclick="rvReview('${esc(r.code)}','SUBMIT')">✓ OK</button>`
              : `<button class="btn btn-sm" onclick="rvReview('${esc(r.code)}','REVISI')">✏ Revisi</button>`) : ''}</td>
        </tr>`).join('')}
      </tbody>
    </table>` : '<div class="empty-state"><p>Tidak ada toko yang cocok dengan filter.</p></div>';
}

// ── Preview form submit (tampilan HP) ──────────────────────────────
const RV_STEPS = ['Plant Code', 'Data Diri', 'Foto & Ukuran', 'Selesai'];

function rvRenderPhone(step) {
  document.querySelectorAll('.rv-step').forEach((b, i) => b.classList.toggle('active', i === step));
  const screens = [
    `<div class="rv-ph-h">Masukkan Plant Code</div>
     <div class="rv-ph-row"><div class="rv-ph-input">E506</div><div class="rv-ph-btn">Cek</div></div>
     <div class="rv-ph-ok">✓ ERAFONE MARGO CITY · Depok</div>
     <div class="rv-ph-hint">Plant Code bisa dilihat di papan nama toko / sistem POS.</div>`,
    `<div class="rv-ph-h">Data Pengirim</div>
     <label>Nama</label><div class="rv-ph-input">Putri Lestari</div>
     <label>No. HP</label><div class="rv-ph-input">0812-xxxx-xxxx</div>
     <label>Kategori</label>
     <div class="rv-ph-chips"><span class="on">Wall Branding · Upgrade Terus</span></div>`,
    `<div class="rv-ph-h">Wall #1</div>
     <div class="rv-ph-grid">
       <div class="rv-ph-slot filled"><img src="assets/revisual/custom-1.jpg" alt=""><span>Depan *</span></div>
       <div class="rv-ph-slot filled"><img src="assets/revisual/kasir-2.jpg" alt=""><span>Meteran *</span></div>
       <div class="rv-ph-slot"><b>+</b><span>Kiri</span></div>
       <div class="rv-ph-slot"><b>+</b><span>Kanan</span></div>
     </div>
     <div class="rv-ph-row"><div class="rv-ph-input">L 150 cm</div><div class="rv-ph-x">×</div><div class="rv-ph-input">T 190 cm</div></div>
     <div class="rv-ph-ghost">+ Tambah Wall</div>
     <div class="rv-ph-btn full">Kirim</div>`,
    `<div class="rv-ph-done">✅</div>
     <div class="rv-ph-h center">Terkirim!</div>
     <div class="rv-ph-ticket">RV-E506-482</div>
     <div class="rv-ph-hint center">Simpan nomor tiket ini. Salah foto/ukuran? Buka link yang sama, masukkan Plant Code lagi → data lama otomatis ditimpa.</div>`,
  ];
  document.getElementById('rv-phone-screen').innerHTML = screens[step];
}

// ── Pesan WA blast ─────────────────────────────────────────────────
function rvBlastText() {
  return `*📢 ERA-REVISUAL*

Semangat Pagi rekan-rekan Store Leader / TSH / LOB 🙏

🎯 *Target kita: naikkan SOB Aksesoris +10%!*
Salah satu caranya: Revisual Wall Branding *Upgrade Terus* yang visibility-nya tidak produktif di toko Erafone.

Mohon bantuannya *foto & ukur wall branding* tersebut lewat link berikut:
🔗 ${RV_CONFIG.submitUrl}

*Cara submit (±5 menit dari HP):*
1️⃣ Masukkan *Plant Code* → klik *Cek*
2️⃣ Isi *Nama* & *No. HP*
3️⃣ Pilih kategori: *Wall Branding* = Upgrade Terus
4️⃣ Upload foto:
   • *Depan* (wajib) → lurus, lantai–plafon terlihat
   • *Meteran* (wajib) → angka meteran terbaca
   • Sudut kiri/kanan & area sekitar (opsional)
5️⃣ Isi *ukuran* Lebar × Tinggi (cm)
6️⃣ Ada wall lain? Klik *+ Tambah Wall*
7️⃣ Klik *Kirim* → simpan nomor tiket ✅

✏️ *Salah foto/ukuran?* Buka link yang sama, masukkan Plant Code lagi, ganti yang salah → Kirim. Data lama otomatis *ditimpa*.

⏰ Mohon submit paling lambat *${RV_CONFIG.deadlineLabel}*.`;
}

function rvCopy(text, msg) {
  const done = () => typeof toast === 'function' && toast(msg);
  if (navigator.clipboard) navigator.clipboard.writeText(text).then(done).catch(done);
  else done();
}

// ── Admin: tandai perlu revisi / OK ────────────────────────────────
async function rvReview(code, status) {
  let note = '';
  if (status === 'REVISI') {
    note = prompt(`Alasan revisi untuk ${code}? (contoh: Foto meteran tidak terbaca)`);
    if (note === null) return;
  }
  try {
    const res = await fetch(RV_CONFIG.api, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'review', code, status, note }),
    });
    if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'HTTP ' + res.status);
    toast(status === 'REVISI' ? `${code} ditandai perlu revisi` : `${code} ditandai OK`);
    initRevisual();
  } catch (e) {
    toast('Gagal update status: ' + e.message, 'error');
  }
}

// ── Export Excel ──────────────────────────────────────────────────
function rvExportExcel() {
  if (typeof XLSX === 'undefined') { toast('Library Excel belum ter-load', 'error'); return; }
  const origin = location.origin;
  const rows = [['No', 'Plant Code', 'Toko', 'Pengirim', 'No. HP', 'Status', 'Catatan Revisi', 'Tiket', 'Waktu', 'Wall #', 'Jenis Wall', 'Lebar (cm)', 'Tinggi (cm)', 'Foto Depan', 'Foto Meteran', 'Foto Kiri', 'Foto Kanan', 'Foto Sekitar']];
  let n = 0;
  rvRows.forEach(r => {
    const base = [r.code, r.name, r.sl || '', r.hp || '', RV_STATUS[r.status].label, r.revisi || '', r.ticket || '', r.time || ''];
    if (!r.walls.length) { rows.push([++n, ...base, '', '', '', '', '', '', '', '', '']); return; }
    r.walls.forEach((w, i) => {
      const p = w.photos || {};
      const link = k => (k ? origin + rvPhotoUrl(k) : '');
      rows.push([++n, ...base, i + 1, w.type ? w.type.name : '', w.w, w.h, link(p.depan), link(p.meteran), link(p.kiri), link(p.kanan), link(p.sekitar)]);
    });
  });
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), 'Wall Branding');
  XLSX.writeFile(wb, `ERA-REVISUAL_Wall-Branding_${new Date().toISOString().slice(0, 10)}${rvMock ? '_MOCKUP' : ''}.xlsx`);
}

// ── Export BOQ ─────────────────────────────────────────────────────
// Format kolom sama persis dengan "Draft BOQ Wall Branding_Region 5.xlsx":
// NOMOR · KODE STORE · NAMA STORE · REGION · UKURAN · JENIS MEDIA · FOTO ·
// BAHAN · QTY · KETERANGAN · ALAMAT · HARGA · TOTAL — kolom FOTO berisi
// gambar asli (ditempel ke sel), bukan link, sama seperti file contoh.
// Hanya toko yang sudah submit (SUBMIT/REVISI) dengan data wall terukur yang
// masuk. ALAMAT otomatis diambil dari assets/revisual/store-addresses.json
// (hasil export kolom AT "Store Address" file ALAMAT & DATA STO).
const RV_BOQ_HEADER = ['NOMOR', 'KODE STORE', 'NAMA STORE', 'REGION', 'UKURAN', 'JENIS MEDIA', 'FOTO', 'BAHAN', 'QTY', 'KETERANGAN', 'ALAMAT', 'HARGA', 'TOTAL'];

async function rvFetchImageBuffer(url) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.arrayBuffer();
  } catch (e) {
    console.warn('[ERA-REVISUAL] gagal ambil foto untuk BOQ:', url, e.message);
    return null;
  }
}

async function rvExportBOQ() {
  if (typeof ExcelJS === 'undefined') { toast('Library Excel (ExcelJS) belum ter-load', 'error'); return; }
  const boqRows = rvRows.filter(r => (r.status === 'SUBMIT' || r.status === 'REVISI') && r.walls.length);
  if (!boqRows.length) { toast('Belum ada toko dengan data wall terukur untuk di-BOQ-kan', 'error'); return; }

  toast('Menyiapkan BOQ & mengunduh foto toko…', 'info');
  const addresses = await rvLoadAddresses();
  const origin = location.origin;

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('REGION 5');
  ws.columns = [
    { key: 'no', width: 7 }, { key: 'kode', width: 12 }, { key: 'nama', width: 26 },
    { key: 'region', width: 10 }, { key: 'ukuran', width: 18 }, { key: 'jenis', width: 18 },
    { key: 'foto', width: 18 }, { key: 'bahan', width: 26 }, { key: 'qty', width: 12 },
    { key: 'ket', width: 28 }, { key: 'alamat', width: 48 }, { key: 'harga', width: 14 }, { key: 'total', width: 14 },
  ];
  const header = ws.addRow(RV_BOQ_HEADER);
  header.eachCell(c => {
    c.font = { bold: true };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } };
    c.alignment = { horizontal: 'center', vertical: 'middle' };
    c.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
  });

  let n = 0;
  for (const r of boqRows) {
    const alamat = addresses[String(r.code).toUpperCase()] || '';
    for (const w of r.walls) {
      const media = RV_BOQ_MEDIA[rvBoqMediaKey(w)];
      const photoUrl = w.photos && w.photos.depan ? origin + rvPhotoUrl(w.photos.depan) : (w.img ? new URL(w.img, origin).href : '');
      const row = ws.addRow({
        no: ++n, kode: r.code, nama: r.name, region: 'REGION 5',
        ukuran: `L : ${w.w} cm x T : ${w.h} cm`,
        jenis: media.jenis, foto: '', bahan: media.bahan, qty: '1 Pcs', ket: 'Produksi & Pasang',
        alamat, harga: '', total: '',
      });
      row.eachCell(c => {
        c.alignment = { vertical: 'middle', wrapText: true, horizontal: (c.col === 10 || c.col === 11) ? 'left' : 'center' };
        c.border = { top: { style: 'thin' }, bottom: { style: 'thin' }, left: { style: 'thin' }, right: { style: 'thin' } };
      });
      row.height = 85;

      const buf = await rvFetchImageBuffer(photoUrl);
      if (buf) {
        const imgId = wb.addImage({ buffer: buf, extension: 'jpeg' });
        ws.addImage(imgId, { tl: { col: 6, row: row.number - 1 }, ext: { width: 110, height: 110 }, editAs: 'oneCell' });
      } else if (photoUrl) {
        row.getCell('foto').value = { text: 'Buka foto', hyperlink: photoUrl };
      }
    }
  }

  const buffer = await wb.xlsx.writeBuffer();
  const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `ERA-REVISUAL_BOQ-Wall-Branding_Region5_${new Date().toISOString().slice(0, 10)}${rvMock ? '_MOCKUP' : ''}.xlsx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(a.href);
  toast(`BOQ terunduh — ${n} baris`, 'success');
}
