// Kanvas (iframe), render HTML, zoom
// edit: mode select, live: tampil di kanvas (path file diganti isi file)
function html(n, edit, live) {
  const extra = esc(n.cls || '');
  const cls = edit ? classes(effective(n)).join(' ') + ' ' + extra + (n.id === sel ? ' sel' : '') : compile(n) + ' ' + extra;
  const a = (cls.trim() ? `class="${cls.trim()}"` : '') + (edit ? ` data-id="${n.id}"` : '') + attrHTML(n);
  const url = p => esc(live && media[p] || p);
  if (n.type === 'img') return `<img ${a} src="${url(n.src || 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%224%22 height=%223%22><rect width=%224%22 height=%223%22 fill=%22silver%22/></svg>')}"${n.attr?.alt ? '' : ' alt=""'}>`;
  if (n.type === 'video' || n.type === 'audio') {
    let tag = `<${n.type} ${a}${n.src ? ` src="${url(n.src)}"` : ''}>`;
    if (live && n.attr?.poster) tag = tag.replace(`poster="${esc(n.attr.poster)}"`, `poster="${url(n.attr.poster)}"`);
    // mode select: selalu ada kontrol, tanpa putar otomatis
    if (edit) tag = tag.replace(' autoplay', '').replace(/>$/, n.attr?.controls ? '>' : ' controls>');
    return tag + `</${n.type}>`;
  }
  if (n.type === 'input') return `<input ${a} placeholder="${esc(n.text)}">`;
  if (n.type === 'textarea') return `<textarea ${a} placeholder="${esc(n.text)}"></textarea>`;
  if (VOID.includes(n.type)) return `<${n.type} ${a}>`;
  if (n.type === 'iframe') {
    // di mode select diganti kotak, karena klik di dalam iframe tidak bisa ditangkap
    if (edit) return `<div ${(cls.trim() ? `class="${cls.trim()} overflow-hidden"` : '')} data-id="${n.id}">iframe: ${esc(n.src || 'isi src di tab Atribut')}</div>`;
    return `<iframe ${a}${n.src ? ` src="${esc(n.src)}"` : ''}></iframe>`;
  }
  const open = edit && n.type === 'details' && !n.attr?.open ? ' open' : '';
  const href = n.type === 'a' ? ` href="${esc(n.href || '#')}"` : '';
  return `<${n.type} ${a}${href}${open}>${esc(n.text || '')}${n.controls.map(c => html(c, edit, live)).join('')}</${n.type}>`;
}
const frame = $('#view');
const doc = () => frame.contentDocument;
function paint() {
  queuePreview();
  const d = doc();
  if (!d || !d.getElementById('css')) return;
  // daftar CDN berubah: kanvas dimuat ulang
  if (cdnKey() !== frameCdn) return loadFrame();
  const names = Object.keys(fonts);
  const put = (id, text) => { const el = d.getElementById(id); if (el.textContent !== text) el.textContent = text; };
  put('fonts', fontFace(names));
  put('css', '@custom-variant dark (&:where(.dark, .dark *));' + fontUtil(names));
  const tmp = new DOMParser().parseFromString(html(root, view.edit, true), 'text/html').body;
  [...d.body.attributes].forEach(a => d.body.removeAttribute(a.name));
  [...tmp.attributes].forEach(a => d.body.setAttribute(a.name, a.value));
  d.body.innerHTML = tmp.innerHTML;
  d.querySelectorAll('video[autoplay],audio[autoplay]').forEach(m => { m.muted = true; m.play().catch(() => {}); });
  if (view.edit) d.body.classList.add('edit');
  if (view.edit && view.lines) d.body.classList.add('lines');
  d.documentElement.classList.toggle('dark', view.theme === 'dark');
}
