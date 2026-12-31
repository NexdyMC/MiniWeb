// Popup Pengaturan. Tampilannya ada di index.html (<dialog id="settings">), di sini hanya fungsinya.
// data-page    : menu yang membuka <section id="page-...">
// data-setting : kontrol yang nilainya disimpan
// data-do      : tombol aksi (lihat DO di bawah)

const dlg = $('#settings');
const savePrefs = () => { try { localStorage.setItem('miniweb-settings', JSON.stringify(prefs)); } catch(e) {} };
const DEFAULT_ICONS = $('#iconcss').href;

// terapkan pengaturan tersimpan
if (prefs.lines === false) view.lines = false;
view.zoom = +prefs.zoom || 0;
if (validUrl(prefs.icons || '')) $('#iconcss').href = prefs.icons;
SHORTCUT.forEach(s => { s.def = s.key; s.key = prefs.keys?.[s.def] || s.key; });

function showPage(name) {
  dlg.querySelectorAll('section').forEach(s => s.hidden = s.id !== 'page-' + name);
  dlg.querySelectorAll('[data-page]').forEach(b => b.classList.toggle('on', b.dataset.page === name));
  if (name === 'shortcut') listShortcuts();
  if (name === 'storage') listStorage();
  if (name === 'cdn') listCdn();
}
function openSettings() {
  const set = (k, v) => { const i = dlg.querySelector(`[data-setting="${k}"]`); if (i) i[i.type === 'checkbox' ? 'checked' : 'value'] = v; };
  set('lines', view.lines);
  set('zoom', String(prefs.zoom || 0));
  set('theme', root.theme || 'light');
  set('themeToggle', !!root.themeToggle);
  set('tw', TW);
  set('icons', $('#iconcss').href);
  dlg.showModal();
  showPage('general');
}
const CHANGE = {
  lines: v => { prefs.lines = view.lines = v; savePrefs(); },
  zoom: v => { prefs.zoom = view.zoom = +v; pan = null; savePrefs(); },
  theme: v => { snap(); root.theme = v; },
  themeToggle: v => { snap(); root.themeToggle = v; }
};

// ---- pintasan
let waiting = null;
function listShortcuts() {
  const box = $('#shortcut-list');
  box.innerHTML = '';
  SHORTCUT.forEach(s => {
    const row = el(box, 'div', 'item', `<span>${esc(s.title)}</span>`);
    btnIn(row, waiting === s ? 'tekan tombol...' : esc(s.key), 'Klik lalu tekan tombol baru', () => { waiting = s; listShortcuts(); }, waiting === s);
  });
}
addEventListener('keydown', e => {
  if (!waiting) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (['control', 'shift', 'alt', 'meta'].includes(e.key.toLowerCase())) return;
  if (e.key !== 'Escape') {
    const combo = [(e.ctrlKey || e.metaKey) && 'ctrl', e.shiftKey && 'shift', e.key.toLowerCase()].filter(Boolean).join('+');
    const used = SHORTCUT.find(s => s !== waiting && s.key === combo);
    if (used) return alert(`${combo} sudah dipakai untuk "${used.title}"`);
    waiting.key = combo;
    (prefs.keys = prefs.keys || {})[waiting.def] = combo;
    savePrefs();
  }
  waiting = null;
  listShortcuts();
}, true);

// ---- CDN tambahan
function changeCdn(fn) {
  snap();
  root.cdn = root.cdn || [];
  fn(root.cdn);
  render();
  listCdn();
}
function listCdn() {
  const box = $('#cdn-list');
  box.innerHTML = root.cdn?.length ? '' : '<p>Belum ada CDN tambahan.</p>';
  (root.cdn || []).forEach((c, i) => {
    const row = el(box, 'div', 'item cdn');
    btnIn(row, ic(c.on ? 'toggle_on' : 'toggle_off'), c.on ? 'Aktif' : 'Mati', () => changeCdn(l => l[i].on = !l[i].on), c.on);
    btnIn(row, c.type.toUpperCase(), 'Klik untuk ganti jenis', () => changeCdn(l => l[i].type = l[i].type === 'css' ? 'js' : 'css'));
    el(row, 'span', '', esc(c.url)).title = c.url;
    btnIn(row, ic('delete'), 'Hapus', () => changeCdn(l => l.splice(i, 1)));
  });
}
function addCdn() {
  const input = $('#cdn-url'), url = input.value.trim();
  if (!validUrl(url)) return alert('Alamat harus diawali https:// dan tanpa spasi atau tanda kutip.');
  if (root.cdn?.some(c => c.url === url)) return alert('Alamat itu sudah ada di daftar.');
  const type = /\.css($|\?)|fonts\.googleapis\.com\/css/i.test(url) ? 'css' : 'js';
  changeCdn(l => l.push({url, type, on: true}));
  input.value = '';
}

// ---- penyimpanan
async function listStorage() {
  const box = $('#asset-list');
  box.innerHTML = Object.keys(fonts).length ? '' : '<p>Belum ada font atau gambar.</p>';
  Object.keys(fonts).forEach(name => {
    const row = el(box, 'div', 'item', `<span>${ic(name.startsWith('img-') ? 'image' : 'font_download')} ${esc(name)} · ${Math.round(fonts[name].length * .75 / 1024)} KB</span>`);
    btnIn(row, ic('delete'), 'Hapus', () => {
      if (usedFonts().includes(name) && !confirm('Masih dipakai di desain. Tetap hapus?')) return;
      delete fonts[name];
      if (db) store().delete(name);
      fontsChanged();
      listStorage();
    });
  });
  const info = await navigator.storage?.estimate?.().catch(() => null);
  $('#storage-used').textContent = info?.usage !== undefined ? (info.usage / 1048576).toFixed(1) + ' MB' : 'tidak diketahui';
}
const DO = {
  close: () => dlg.close(),
  addCdn,
  resetKeys: () => { delete prefs.keys; savePrefs(); SHORTCUT.forEach(s => s.key = s.def); listShortcuts(); },
  pickFolder: async () => {
    const status = $('#folder-status');
    if (!window.showDirectoryPicker) return status.textContent = 'Browser ini belum mendukung. Pakai Chrome atau Edge.';
    try {
      const dir = await showDirectoryPicker();
      let count = 0;
      for await (const [name, handle] of dir.entries()) {
        if (handle.kind !== 'file' || !/\.(mp4|webm|ogv|mp3|wav|ogg|m4a|png|jpe?g|webp|gif)$/i.test(name)) continue;
        const path = 'media/' + encodeURIComponent(name);
        await loadHandle(path, handle);
        if (mdb) mstore().put(handle, path);
        count++;
      }
      status.textContent = `${count} file dari folder "${dir.name}" siap dipakai.`;
      render();
    } catch(e) { if (e.name !== 'AbortError') status.textContent = 'Folder tidak bisa dibaca.'; }
  },
  allowFiles: async () => {
    for (const [path, handle] of Object.entries(locked)) await loadHandle(path, handle, true);
    $('#folder-status').textContent = Object.keys(locked).length ? 'Sebagian file belum diizinkan.' : 'Semua file sudah diizinkan.';
    render();
  },
  backup: () => saveJSON(),
  clearDesign: () => { if (confirm('Kosongkan desain? Masih bisa di-undo.')) { snap(); root = fresh(); sel = 0; render(); } },
  saveCdn: () => {
    const tw = dlg.querySelector('[data-setting="tw"]').value.trim(), icons = dlg.querySelector('[data-setting="icons"]').value.trim();
    if (!validUrl(tw) || !validUrl(icons)) return alert('Alamat harus diawali https:// dan tanpa spasi atau tanda kutip.');
    prefs.tw = tw; prefs.icons = icons; savePrefs(); location.reload();
  },
  resetCdn: () => { delete prefs.tw; delete prefs.icons; savePrefs(); location.reload(); }
};
dlg.addEventListener('click', e => {
  if (e.target === dlg) return dlg.close();   // klik area gelap
  const b = e.target.closest('button');
  if (b?.dataset.page) showPage(b.dataset.page);
  if (b?.dataset.do) DO[b.dataset.do]?.();
});
dlg.addEventListener('change', e => {
  const k = e.target.dataset.setting;
  if (CHANGE[k]) { CHANGE[k](e.target.type === 'checkbox' ? e.target.checked : e.target.value); render(); }
});
dlg.addEventListener('close', () => waiting = null);
$('#cdn-url').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addCdn(); } });
