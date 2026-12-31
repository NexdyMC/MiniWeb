// Popup geser dan pembacaan nilai
const swatch = c => { const [f, n] = c.split('-'); return n ? `oklch(${PAL[f].split(';')[SHADES.indexOf(+n)]})` : c; };
// warna CSS dari nilai seperti "red-500/50" atau "[#fff]"
function cssColor(v) {
  const [base, a] = String(v).split('/');
  const c = base.startsWith('[') ? show(base) : swatch(base);
  return a === undefined ? c : `color-mix(in srgb, ${c} ${+a}%, transparent)`;
}
function dot(v) {
  const el = document.createElement('i');
  el.className = v ? 'dot' : 'dot empty';
  if (v) el.style.setProperty('--c', cssColor(v));
  return el;
}
let pop = null, modes = {};
const show = v => String(v).replace(/^\[|\](?=$|\/)/g, '').replace(/_/g, ' ');
// Ubah ketikan bebas jadi nilai Tailwind. null = tidak valid
function parse(id, text) {
  const v = text.trim().toLowerCase();
  if (!v) return '';
  const prop = id.split('.')[1], isColor = id.toLowerCase().endsWith('color');
  if (isColor) {
    if (COLORS.includes(v)) return v;
    if (/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v)) return `[${v}]`;
    return /^(rgb|rgba|hsl|hsla|oklch)\([\d.,%\s\/]+\)$/.test(v) ? `[${v.replace(/\s+/g, '_')}]` : null;
  }
  const known = PROPS.find(p => p[0] === id);
  if (known && known[3].includes(v)) return v;
  if (/^\d+(\.\d+)?$/.test(v)) {
    // tebal dan offset: Tailwind hanya menerima bilangan bulat, desimal ditulis px
    if (['width','olWidth','olOffset'].includes(prop) || /^w[trbl]$/.test(prop)) return Number.isInteger(+v) ? v : `[${v}px]`;
    if (['size','radius','shadow','tracking'].includes(prop) || /^r(tl|tr|br|bl)$/.test(prop)) return prop === 'shadow' ? null : `[${v}px]`;
    if (prop === 'weight') return `[${v}]`;
    // skala Tailwind: kelipatan 0.25
    return Number.isInteger(v * 4) ? v : null;
  }
  if (id.startsWith('spacing.m') && v === 'auto') return v;
  if (/^\d+\/\d+$/.test(v) && ['w','h'].includes(prop)) return v;
  const unit = /^\d+(\.\d+)?(px|rem|em|%|vw|vh)$/.test(v);
  return unit && !['weight','cols','rows','opacity','shadow'].includes(prop) ? `[${v}]` : null;
}
function openPop(title, icon, draw) {
  if (!pop) {
    pop = document.createElement('div');
    pop.id = 'pop';
    pop.style.left = Math.max(8, innerWidth - 530) + 'px';
    pop.style.top = '120px';
    pop.innerHTML = '<header><i></i><b></b><button title="Tutup"><i class="ms">close</i></button></header><div></div>';
    document.body.appendChild(pop);
    const head = pop.firstChild;
    head.lastChild.onclick = () => { pop.remove(); pop = null; };
    head.onpointerdown = e => {
      if (e.target.closest('button')) return;
      const dx = e.clientX - pop.offsetLeft, dy = e.clientY - pop.offsetTop;
      head.setPointerCapture(e.pointerId);
      head.onpointermove = m => {
        pop.style.left = Math.min(innerWidth - 60, Math.max(60 - pop.offsetWidth, m.clientX - dx)) + 'px';
        pop.style.top = Math.min(innerHeight - 40, Math.max(0, m.clientY - dy)) + 'px';
      };
      head.onpointerup = head.onpointercancel = () => head.onpointermove = null;
    };
  }
  pop.draw = draw;
  pop.querySelector('header i').className = 'ms';
  pop.querySelector('header i').textContent = MAP[icon] || icon;
  pop.querySelector('b').textContent = title;
  drawPop();
}
function drawPop() {
  if (!pop) return;
  const body = pop.lastChild, top = body.scrollTop;
  body.innerHTML = '';
  pop.draw(body);
  pop.classList.toggle('wide', !!body.querySelector('.tabs') && !body.querySelector('.preview'));
  body.scrollTop = top;
}

