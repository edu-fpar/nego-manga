#!/usr/bin/env node
/*
 * Nego Manga — captures et visuels de communication, dans les trois langues :
 *   visuels/<langue>/captures/*.png   captures de l'application (README, articles, documentation)
 *   visuels/<langue>/{og,carre,portrait,story}.png   mises en scène par tools/visuels.html (réseaux, aperçus de lien)
 * Usage (depuis la racine) : node tools/screenshots.js [captures|compo]   ·   ONLY=visuels/en node tools/screenshots.js
 * Pilote Microsoft Edge (ou Chrome) sans fenêtre par son protocole de débogage : aucune dépendance.
 * Même outil que contract-lab (tools/screenshots.js), adapté au jeu.
 */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');

const root = path.join(__dirname, '..'), VIS = path.join(root, 'visuels');
const PORT = 8798, DEBUG = 9398;
const BROWSER = process.env.BROWSER || [
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(p => fs.existsSync(p));

const WIDE = { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false };
const DESK = { width: 1280, height: 860, deviceScaleFactor: 1, mobile: false };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, mobile: true };

// mise en scène dans le jeu : lancer des jetons, faire défiler jusqu'à la réaction
const PLAY = (moves, after) => `
  await until(() => window.App && document.querySelector('#strip .panel'));
  for (const id of ${JSON.stringify(moves)}) {
    if (App.state().game.status !== 'play') break;
    const w = document.querySelector('#hand [data-act=wait]');
    if (w) { w.click(); await wait(700); for (let k = 0; k < 80 && document.querySelector('#hand.locked'); k++) { scrollBy(0, 60); await wait(40); } await wait(300); continue; }
    if (App.state().game.used[id] && id === 'topic') continue;   // seul jeton à usage unique
    const t = document.querySelector('.tok[data-move=' + id + ']');
    if (!t) { const m = DATA_REG[id]; document.querySelector('.hand .tab[data-reg=' + m + ']').click(); await wait(80); }
    document.querySelector('.tok[data-move=' + id + ']').click(); await wait(60); document.querySelector('.launch').click(); await wait(700);
    for (let k = 0; k < 80 && document.querySelector('#hand.locked'); k++) { scrollBy(0, 60); await wait(40); }
    await wait(300);
  }
  ${after || ''}`;
const REG = { anger: 'emotion', calm: 'emotion', empathy: 'emotion', silence: 'emotion', humour: 'emotion', batna: 'power', deadline: 'power', ultimatum: 'power',
  ask: 'ask', anchor: 'ask', question: 'ask', who: 'frame', spokes: 'frame', agenda: 'frame', pause: 'frame', lower: 'offer', ifthen: 'offer', topic: 'offer', gift: 'offer' };
// faire défiler pour cadrer la case d'action du dernier tour en haut de l'écran
const FRAME_LAST_ACTION = `const a = [...document.querySelectorAll('#strip .k-action')].pop(); if (a) { scrollTo(0, a.getBoundingClientRect().top + scrollY - (innerWidth > 1000 ? 60 : 70)); } await wait(900);`;

const CAPTURES = [];
['fr', 'en', 'es'].forEach(lang => {
  const dir = path.join(VIS, lang, 'captures'), q = `?lang=${lang}`;
  CAPTURES.push(
    { file: path.join(dir, 'telephone-reaction.png'), size: PHONE, url: `index.html${q}&style=encre&scenario=angry-supplier#/play/scenario/5/tomas`,
      js: PLAY(['calm', 'anger'], FRAME_LAST_ACTION) },
    { file: path.join(dir, 'telephone-choc.png'), size: PHONE, url: `index.html${q}&style=webtoon#/play/angry/6/rahul`,
      js: PLAY(['anger'], FRAME_LAST_ACTION) },
    { file: path.join(dir, 'telephone-choix.png'), size: PHONE, url: `index.html${q}&style=webtoon&scenario=divided-partners#/choose/scenario`,
      js: `await until(() => document.querySelector('.card.scen')); document.querySelector('[data-who=amina]') && document.querySelector('[data-who=amina]').click(); await wait(300); scrollTo(0, 0);` },
    { file: path.join(dir, 'ordinateur-stream.png'), size: WIDE, url: `index.html${q}&style=webtoon&scenario=angry-supplier#/play/scenario/77/karim`,
      js: PLAY(['calm', 'who', 'ifthen'], FRAME_LAST_ACTION + ' await wait(1200);') },
    { file: path.join(dir, 'fin-bilan.png'), size: PHONE, url: `index.html${q}&style=encre&scenario=rushed-client#/play/scenario/5/sacha`,
      js: PLAY(['anchor', 'batna', 'deadline', 'ifthen', 'lower', 'ifthen', 'ask', 'gift', 'calm', 'agenda'], `const r = document.querySelector('.recap'); if (r) scrollTo(0, r.getBoundingClientRect().top + scrollY - 10); await wait(600);`) },
    { file: path.join(dir, 'planche.png'), size: DESK, url: `planche.html${q}&style=webtoon`,
      js: `await until(() => document.querySelector('.recipes')); const g = document.querySelectorAll('.recipes')[1]; scrollTo(0, g.getBoundingClientRect().top + scrollY - 70); await wait(500);` },
    { file: path.join(dir, 'lab.png'), size: DESK, url: `lab.html${q}`,
      js: `await until(() => document.querySelector('#lpreview .panel')); await wait(400);` },
    { file: path.join(dir, 'enseignant.png'), size: DESK, url: `teacher.html${q}`,
      js: `await until(() => document.querySelector('#md')); const md = await (await fetch('scenarios/${lang}/rushed-client.md')).text();
           document.querySelector('#md').value = md; document.querySelector('#b-check').click(); await until(() => document.querySelector('#result .verdict'));
           const b = document.querySelector('#checkbox'); scrollTo(0, b.getBoundingClientRect().top + scrollY - 90); await wait(400);` }
  );
});
const FORMATS = { og: { width: 1200, height: 630, img: 'telephone-reaction' }, carre: { width: 1080, height: 1080, img: 'telephone-choc' },
  portrait: { width: 1080, height: 1350, img: 'telephone-reaction' }, story: { width: 1080, height: 1920, img: 'telephone-choc' } };
const COMPOS = [];
['fr', 'en', 'es'].forEach(lang => Object.keys(FORMATS).forEach(fmt => {
  const F = FORMATS[fmt];
  COMPOS.push({ file: path.join(VIS, lang, fmt + '.png'), compose: true,
    url: `tools/visuels.html?lang=${lang}&fmt=${fmt}&img=../visuels/${lang}/captures/${F.img}.png&img2=../visuels/${lang}/captures/ordinateur-stream.png`,
    size: { width: F.width, height: F.height, deviceScaleFactor: 1, mobile: false } });
}));

const MODE = process.argv[2] || 'tout';
const TODO = { captures: CAPTURES, compo: COMPOS }[MODE] || CAPTURES.concat(COMPOS);
const rel = f => path.relative(root, f).split(path.sep).join('/');

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.md': 'text/markdown', '.png': 'image/png', '.json': 'application/json', '.ttf': 'font/ttf', '.txt': 'text/plain', '.svg': 'image/svg+xml' };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(root, p);
  if (!f.startsWith(root)) { r.writeHead(403); r.end(); return; }
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': (TYPES[path.extname(f)] || 'application/octet-stream') + (/^(text|application\/json)/.test(TYPES[path.extname(f)] || '') ? ';charset=utf-8' : '') }); r.end(d); });
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  if (!BROWSER) throw new Error('Navigateur introuvable : indiquez son chemin avec BROWSER=…');
  await new Promise(r => server.listen(PORT, '127.0.0.1', r));
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'nego-manga-shots-'));
  const browser = spawn(BROWSER, ['--headless=new', `--remote-debugging-port=${DEBUG}`, `--user-data-dir=${profile}`,
    '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' });
  try {
    let target;
    for (let i = 0; i < 60 && !target; i++) {
      await sleep(250);
      try { target = (await (await fetch(`http://127.0.0.1:${DEBUG}/json/list`)).json()).find(t => t.type === 'page'); } catch (e) { /* pas encore prêt */ }
    }
    if (!target) throw new Error('Le navigateur ne répond pas sur le port de débogage');
    const ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
    let id = 0; const pending = new Map();
    ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } };
    const send = (method, params) => new Promise((res, rej) => {
      const i = ++id; pending.set(i, m => m.error ? rej(new Error(method + ' : ' + m.error.message)) : res(m.result));
      ws.send(JSON.stringify({ id: i, method, params: params || {} }));
    });
    await send('Page.enable'); await send('Runtime.enable');
    // une page du site d'abord, pour vider son stockage (réglages, gabarits du lab) avant chaque capture
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/llms.txt` }); await sleep(400);
    for (const s of TODO.filter(x => !process.env.ONLY || rel(x.file).startsWith(process.env.ONLY))) {
      await send('Emulation.setDeviceMetricsOverride', s.size);
      await send('Emulation.setTouchEmulationEnabled', { enabled: !!s.size.mobile });
      await send('Runtime.evaluate', { expression: 'try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}' });
      await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/` + s.url });
      let r;
      if (s.compose) {
        await sleep(400);
        r = await send('Runtime.evaluate', { expression: `(async () => { for (let i = 0; i < 60 && !document.body.dataset.ready; i++) await new Promise(r => setTimeout(r, 100)); await document.fonts.ready; })()`, awaitPromise: true });
        await sleep(300);
      } else {
        await sleep(1200);
        const prelude = `const wait = ms => new Promise(r => setTimeout(r, ms));
          const until = async (f, n) => { for (let i = 0; i < (n || 80) && !f(); i++) await wait(100); };
          const DATA_REG = ${JSON.stringify(REG)};`;
        r = await send('Runtime.evaluate', { expression: `(async () => { ${prelude} ${s.js || ''} await document.fonts.ready; })()`, awaitPromise: true });
        await sleep(900);
      }
      if (r.exceptionDetails) throw new Error(rel(s.file) + ' : ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      fs.mkdirSync(path.dirname(s.file), { recursive: true });
      fs.writeFileSync(s.file, Buffer.from(shot.data, 'base64'));
      console.log('capturé  ' + rel(s.file) + `  (${Math.round(fs.statSync(s.file).size / 1024)} ko)`);
    }
    ws.close();
  } finally {
    browser.kill(); server.close(); await sleep(500);
    try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* profil encore verrouillé : sans gravité */ }
  }
}
main().catch(e => { console.error('Échec : ' + e.message); process.exit(1); });
