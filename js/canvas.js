// Kanvas bebas: geser dan zoom seperti Figma, tinggi website mengikuti isi
let pan = null;                 // posisi website {x, y}; null = otomatis di tengah
let grab = null;                // titik terakhir saat sedang menggeser
let pageHeight = 800, fitQueued = false;

const pageWidth = () => view.screen === 'max-md' ? 390 : view.screen === 'max-lg' ? 834 : 1280;
// ruang yang tidak tertutup panel
function freeArea() {
  const hidden = document.body.classList.contains('nopanel');
  const left = hidden ? 70 : $('#left').getBoundingClientRect().right + 16;
  const right = hidden ? innerWidth - 16 : $('#props').getBoundingClientRect().left - 16;
  return {left, width: Math.max(200, right - left)};
}
const scaleNow = () => view.zoom || Math.min(1, freeArea().width / pageWidth());
function position() {
  const w = pageWidth(), z = scaleNow(), free = freeArea();
  return pan || {x: free.left + (free.width - w * z) / 2, y: 24};
}
function size() {
  const w = pageWidth(), z = scaleNow(), {x, y} = position();
  Object.assign(frame.style, {width: w + 'px', height: pageHeight + 'px', transform: `scale(${z})`});
  Object.assign($('#wrap').style, {width: w * z + 'px', height: pageHeight * z + 'px', left: x + 'px', top: y + 'px'});
  $('#area').style.backgroundPosition = `${x}px ${y}px`;
  $('#wrap').classList.toggle('variant', key() !== 'default');
}
// ukur tinggi isi website
function fitHeight() {
  fitQueued = false;
  const d = doc();
  if (!d?.body) return;
  const min = view.screen === 'max-md' ? 760 : 800;
  frame.style.height = min + 'px';
  pageHeight = Math.min(20000, Math.max(min, d.documentElement.scrollHeight));
  size();
}
const queueFit = () => { if (!fitQueued) { fitQueued = true; requestAnimationFrame(fitHeight); } };

function panBy(dx, dy) {
  const p = position();
  pan = {x: p.x + dx, y: p.y + dy};
  size();
}
// zoom dengan titik (cx, cy) di layar tetap diam
function zoomAt(nz, cx, cy) {
  const z = scaleNow(), p = position();
  nz = Math.min(3, Math.max(.1, nz));
  pan = {x: cx - (cx - p.x) * nz / z, y: cy - (cy - p.y) * nz / z};
  view.zoom = nz;
  size();
}
const zoom = d => zoomAt(scaleNow() + d, freeArea().left + freeArea().width / 2, innerHeight / 2);
const zoomFit = () => { view.zoom = 0; pan = null; size(); };
function togglePanels() {
  document.body.classList.toggle('nopanel');
  size();
}

function onWheel(e, cx, cy) {
  // kotak yang punya scroll sendiri (textarea, overflow-auto) dibiarkan
  for (let n = e.target; n?.nodeType === 1 && !['BODY', 'HTML'].includes(n.tagName) && n.id !== 'area'; n = n.parentElement) {
    if (n.scrollHeight > n.clientHeight + 1 && /auto|scroll/.test(n.ownerDocument.defaultView.getComputedStyle(n).overflowY) && !e.ctrlKey) return;
  }
  e.preventDefault();
  const step = e.deltaMode === 1 ? 32 : 1;
  if (e.ctrlKey || e.metaKey) zoomAt(scaleNow() * Math.exp(-e.deltaY * step / 500), cx, cy);
  else if (e.shiftKey) panBy(-(e.deltaY || e.deltaX) * step, 0);
  else panBy(-e.deltaX * step, -e.deltaY * step);
}
const startPan = e => { e.preventDefault(); grab = {x: e.screenX, y: e.screenY}; document.body.classList.add('grabbing'); };
function movePan(e) {
  if (!grab) return;
  panBy(e.screenX - grab.x, e.screenY - grab.y);
  grab = {x: e.screenX, y: e.screenY};
}
const stopPan = () => { grab = null; document.body.classList.remove('grabbing'); };
function spaceKey(e) {
  if (e.code !== 'Space') return;
  const down = e.type === 'keydown', t = e.target;
  if (down && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable || document.querySelector('#settings[open]'))) return;
  if (down) e.preventDefault();
  document.body.classList.toggle('panning', down);
}
function bindKeys(target) {
  target.addEventListener('keydown', spaceKey);
  target.addEventListener('keyup', spaceKey);
  target.addEventListener('pointermove', movePan);
  target.addEventListener('pointerup', stopPan);
}
bindKeys(window);
addEventListener('blur', () => { stopPan(); document.body.classList.remove('panning'); });
$('#area').addEventListener('wheel', e => onWheel(e, e.clientX, e.clientY), {passive: false});
$('#area').addEventListener('pointerdown', e => {
  // tombol tengah, Space + seret, atau seret area kosong
  if (e.button === 1 || (e.button === 0 && (e.target.id === 'area' || document.body.classList.contains('panning')))) {
    $('#area').setPointerCapture(e.pointerId);
    startPan(e);
  }
});
$('#area').addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
// dipanggil saat kanvas dimuat
function bindCanvasPan(d) {
  bindKeys(d);
  d.addEventListener('wheel', e => {
    const r = frame.getBoundingClientRect(), z = scaleNow();
    onWheel(e, r.left + e.clientX * z, r.top + e.clientY * z);
  }, {passive: false});
  d.addEventListener('pointerdown', e => { if (e.button === 1) startPan(e); });
  d.addEventListener('mousedown', e => { if (e.button === 1) e.preventDefault(); });
  new MutationObserver(queueFit).observe(d.documentElement, {subtree: true, childList: true, attributes: true, characterData: true});
  d.addEventListener('load', queueFit, true);   // gambar selesai dimuat
  queueFit();
}
