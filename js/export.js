// Export HTML
function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
}
// tema awal website hasil export: light (bawaan), dark, atau system
function themeParts() {
  const theme = root.theme || 'light', toggle = !!root.themeToggle;
  const start = {light:'false', dark:'true', system:"matchMedia('(prefers-color-scheme: dark)').matches"}[theme] || 'false';
  const head = `<script>(function(){var s;${toggle ? "try{s=localStorage.getItem('tema')}catch(e){}" : ''}document.documentElement.classList.toggle('dark',s?s==='dark':${start})})()<\/script>\n<style>html.dark{color-scheme:dark}</style>`;
  const button = !toggle ? '' : `<button type="button" aria-label="Ganti tema" class="fixed right-4 bottom-4 z-50 grid size-10 cursor-pointer place-items-center rounded-full bg-slate-800 text-white shadow-lg dark:bg-white dark:text-slate-900" onclick="var d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('tema',d?'dark':'light')}catch(e){}"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 18V4a8 8 0 010 16z"/></svg></button>`;
  return {head, button};
}
function buildHTML(live) {
  const theme = themeParts();
  const body = html(root, false, live).replace(/<(\w+) +/g, '<$1 ').replace(/<(\w+) >/g, '<$1>').replace(/<\/body>$/, () => theme.button + '</body>');
  const css = cdnList('css').map(cdnTag).join('\n') + userCss(), js = cdnList('js').map(cdnTag).join('\n');
  const full = js ? body.replace(/<\/body>$/, () => js + '\n</body>') : body;
  return `<!DOCTYPE html>\n<html lang="id">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>Website Saya</title>\n<script src="${TW}"><\/script>\n<style>${fontFace(usedFonts())}</style>\n<style type="text/tailwindcss">@custom-variant dark (&:where(.dark, .dark *));${fontUtil(usedFonts())}</style>\n${theme.head}\n${css}\n</head>\n${full}\n</html>`;
}
function exportHTML() {
  download('website.html', buildHTML(false));
}
