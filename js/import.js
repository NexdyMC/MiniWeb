// Simpan dan buka JSON
function saveJSON() {
  download('layout.json', JSON.stringify({...root, fonts: Object.fromEntries(usedFonts().map(f => [f, fonts[f]]))}, null, 2));
}
function openJSON() {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = '.json';
  i.onchange = () => i.files[0].text().then(t => {
    try { const j = JSON.parse(t); if (!j.controls) throw 0; snap();
      Object.entries(j.fonts || {}).forEach(([n, data]) => {
        if (!/^[a-z0-9-]+$/.test(n) || !/^data:[\w\/+.-]*;base64,[A-Za-z0-9+\/=]+$/.test(data)) return;
        fonts[n] = data; if (db) store().put(data, n);
      });
      delete j.fonts;
      // CDN dari file luar bisa menjalankan script, jadi minta izin dulu
      const cdn = (Array.isArray(j.cdn) ? j.cdn : []).filter(c => c && validUrl(c.url));
      j.cdn = cdn.length && confirm('File ini memakai CDN berikut. Muat hanya kalau kamu percaya:\n\n' + cdn.map(c => c.url).join('\n')) ? cdn : [];
      root = j; sel = 0; fontsChanged(); }
    catch(e) { alert('File JSON tidak cocok'); }
  });
  i.click();
}
