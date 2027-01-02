// Import file HTML (+ CSS) menjadi desain JSON
const CLASS_ORDER = ['layout', 'position', 'flexgrid', 'self', 'spacing', 'sizing', 'typography', 'backgrounds', 'borders'];
const HTML_VOID = ['img','input','hr','br','source','track','wbr','area','col','embed'];
const INLINE = ['span','a','b','strong','em','i','u','s','small','mark','code','sub','sup','label'];
const URL_ATTRS = ['href','src','action','formaction','xlink:href','poster'];

// daftarkan tag yang tidak ada di elements.js supaya tetap bisa tampil di Layers
function ensureTags(n) {
  if (n.type !== 'body' && !EL[n.type] && !SUB[n.type]) {
    SUB[n.type] = ['code', '', {}];
    if (HTML_VOID.includes(n.type)) { VOID.push(n.type); NOTEXT.push(n.type); }
    else BOX.push(n.type);
  }
  n.controls.forEach(ensureTags);
}

// cari key panel untuk satu class Tailwind. null = bukan class yang dikenal panel
function matchClass(token) {
  const parts = token.split(':');
  let base = parts.pop();
  const minus = base[0] === '-';
  if (minus) base = base.slice(1);
  const rank = p => ['max-lg', 'max-md'].includes(p) ? 0 : p === 'dark' ? 1 : p === 'hover' ? 2 : -1;
  if (parts.some(p => rank(p) < 0)) return null;
  const state = parts.sort((a, b) => rank(a) - rank(b)).join(':') || 'default';
  const known = Object.fromEntries(PROPS.map(p => [p[0], p[3]]));
  const ids = Object.keys(PRE).filter(id => !/gradient|image|img|Pos$|from|via|\.to$/.test(id))
    .sort((a, b) => PRE[b].length - PRE[a].length);
  for (const id of ids) {
    const pre = PRE[id];
    if (!base.startsWith(pre)) continue;
    const v = base.slice(pre.length);
    if (!v) continue;
    if (minus && !/^position\.(top|left|bottom|right|z)$/.test(id)) continue;
    const ok = id === 'position.type' ? /^(static|relative|absolute|fixed|sticky)$/.test(v)
      : id === 'position.z' ? /^(\d+|auto)$/.test(v)
      : id === 'position.overflow' ? /^(visible|hidden|auto|scroll)$/.test(v)
      : id.startsWith('position.') ? /^(\d+(\.5)?|\d+\/\d+|full|auto|px)$/.test(v)
      : id.startsWith('spacing.') ? /^(\d+(\.5)?|auto)$/.test(v)
      : /[cC]olor$/.test(id) ? COLORS.includes(v.split('/')[0]) && /^[^/]+(\/\d+)?$/.test(v)
      : /^borders\.w/.test(id) ? /^[01248]$/.test(v)
      : known[id]?.includes(v);
    if (ok) return [state, id, (minus ? '-' : '') + v];
  }
  return null;
}
function readClasses(node, text) {
  const extra = [];
  text.split(/\s+/).filter(Boolean).forEach(token => {
    const m = matchClass(token);
    const style = m && (node.style[m[0]] = node.style[m[0]] || {});
    if (m && style[m[1]] === undefined) style[m[1]] = m[2];
    else extra.push(token);
  });
  if (extra.length) node.cls = extra.join(' ');
}
const safeUrl = v => !/^(javascript|vbscript|data:text)/i.test(v.replace(/[\u0000-\u0020]/g, ''));

function readElement(el, next) {
  const type = el.localName;
  const node = {type, id: next(), text: '', style: {default: {}}, controls: []};
  [...el.attributes].forEach(({name, value}) => {
    // atribut on... (script) dan penanda milik editor dibuang
    if (/^on/i.test(name) || ['data-id', 'data-ghost', 'srcdoc'].includes(name) || !/^[a-zA-Z_:][\w:.-]*$/.test(name)) return;
    if (URL_ATTRS.includes(name) && !safeUrl(value)) return;
    if (name === 'class') readClasses(node, value);
    else if (name === 'src' && ['img', 'video', 'audio', 'iframe'].includes(type)) node.src = value;
    else if (name === 'href' && type === 'a') node.href = value;
    else if (name === 'placeholder' && ['input', 'textarea'].includes(type)) node.text = value;
    else if (name === 'alt' || (attrsOf(type).find(a => a[0] === name))) {
      const flag = attrsOf(type).find(a => a[0] === name)?.[1] === 'flag';
      (node.attr = node.attr || {})[name] = flag ? '1' : value;
    } else (node.raw = node.raw || {})[name] = value;
  });
  if (type === 'textarea' || HTML_VOID.includes(type)) return node;
  const pre = type === 'pre';
  const inline = x => x?.nodeType === 1 && INLINE.includes(x.localName);
  const kids = [...el.childNodes].filter(c =>
    (c.nodeType === 1 && !['script', 'style', 'noscript', 'template', 'link', 'meta'].includes(c.localName)) ||
    (c.nodeType === 3 && (c.textContent.trim() || (inline(c.previousSibling) && inline(c.nextSibling)))));
  kids.forEach((c, i) => {
    if (c.nodeType === 1) return node.controls.push(readElement(c, next));
    let t = pre ? c.textContent : c.textContent.replace(/\s+/g, ' ');
    if (!pre && i === 0 && !INLINE.includes(type)) t = t.trimStart();
    if (!pre && i === kids.length - 1 && !INLINE.includes(type)) t = t.trimEnd();
    if (i === 0) node.text = t;
    else node.controls.push({type: 'span', id: next(), text: t, style: {default: {}}, controls: []});
  });
  return node;
}

function importHTML(source, cssText) {
  const d = new DOMParser().parseFromString(source, 'text/html');
  const scripts = [...d.querySelectorAll('script')];
  const tailwind = scripts.some(s => /tailwind/i.test(s.src)) || !!d.querySelector('style[type="text/tailwindcss"]');
  // tombol ganti tema hasil export MiniWeb jangan jadi elemen
  const toggle = d.querySelector('button[aria-label="Ganti tema"]');
  toggle?.remove();
  let count = 1;
  const page = readElement(d.body, () => count++);
  page.id = 0;
  page.themeToggle = !!toggle;

  const urls = [];
  d.querySelectorAll('link[rel="stylesheet"][href]').forEach(l => urls.push({url: l.getAttribute('href'), type: 'css'}));
  scripts.forEach(s => s.getAttribute('src') && !/tailwind/i.test(s.src) && urls.push({url: s.getAttribute('src'), type: 'js'}));
  const cdn = urls.filter(c => validUrl(c.url));
  page.cdn = cdn.length && confirm('File ini memakai CDN berikut. Muat hanya kalau kamu percaya:\n\n' + cdn.map(c => c.url).join('\n'))
    ? cdn.map(c => ({...c, on: true})) : [];

  let css = [...d.querySelectorAll('style')].filter(s => s.type !== 'text/tailwindcss')
    .map(s => s.textContent.replace('html.dark{color-scheme:dark}', '')).concat(cssText || []).join('\n').trim();
  // halaman tanpa Tailwind: kembalikan tampilan bawaan browser yang direset Tailwind
  if (!tailwind && !css.startsWith('/* bawaan browser */')) {
    css = '/* bawaan browser */\n@layer components { :where(h1,h2,h3,h4,h5,h6,p,ul,ol,dl,dd,figure,blockquote,hr) { margin: revert; padding: revert; } :where(h1,h2,h3,h4,h5,h6,b,strong,th) { font-size: revert; font-weight: revert; } :where(ul,ol) { list-style: revert; } :where(a) { color: revert; text-decoration: revert; } :where(button,input,select,textarea) { border: revert; padding: revert; background: revert; } }\n' + css;
  }
  if (css) page.css = css;

  const missing = [...d.querySelectorAll('link[rel="stylesheet"][href]')].map(l => l.getAttribute('href')).filter(h => !/^https?:/.test(h));
  page.next = count;
  snap();
  root = page;
  sel = 0;
  ensureTags(root);
  render();
  if (missing.length && !cssText.length) alert('CSS lokal ini belum ikut: ' + missing.join(', ') + '\nBuka lagi dan pilih file .html dan .css sekaligus.');
}
