// Preview di tab terpisah (preview.html): editor mengirim HTML jadi setiap ada perubahan
let previewWin = null, previewHTML = '', previewVersion = '', previewTimer = 0, previewCount = 0;
const session = Date.now().toString(36);

function sendPreview() {
  if (!previewWin || previewWin.closed) return;
  previewWin.postMessage({type: 'miniweb-page', html: previewHTML, version: previewVersion}, '*');
}
function updatePreview() {
  clearTimeout(previewTimer);
  previewTimer = 0;
  const source = buildHTML(true);
  if (source === previewHTML) return;
  previewHTML = source;
  previewVersion = session + '-' + ++previewCount;
  try { localStorage.setItem('miniweb-preview', source); } catch(e) {}   // cadangan kalau editor ditutup
  sendPreview();
}
// dipanggil setiap kanvas digambar ulang; digabung supaya tidak terlalu sering
function queuePreview() {
  if (previewWin && !previewWin.closed && !previewTimer) previewTimer = setTimeout(updatePreview, 150);
}
function openPreview() {
  previewWin = window.open('preview.html', 'miniweb-preview');
  if (!previewWin) return alert('Tab baru diblokir browser. Izinkan pop-up untuk halaman ini.');
  previewHTML = '';
  updatePreview();
  previewWin.focus();
}
addEventListener('message', e => {
  if (e.data?.type !== 'miniweb-ready' || !e.source) return;
  // setelah editor di-refresh, sambungkan lagi dengan preview yang dibuka dari sini
  let mine = e.source === previewWin;
  try { mine = mine || e.source.opener === window; } catch(err) {}
  if (!mine) return;
  previewWin = e.source;
  if (!previewHTML) return updatePreview();
  if (e.data.version !== previewVersion) sendPreview();
});
