'use strict';
// Connecteur YouVersion Platform (API REST officielle) — versions de la Bible sous licence.
// La clé d'application reste dans data/state.json (jamais diffusée aux écrans, jamais envoyée à GitHub).
const fs = require('fs');
const path = require('path');

const API = process.env.YVP_API || 'https://api.youversion.com/v1';
const CACHE_DIR = path.join(__dirname, '..', 'data', 'yvp-cache');
// Durée de conservation des versets téléchargés. À vérifier avec la page « Caching responses » de la documentation YouVersion.
const CACHE_DAYS = 30;
const MAX_VERSES = 12;     // un passage projeté = 12 versets maximum

// Codes USFM, dans l'ordre des 66 livres de l'appli
const USFM = ('GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL ' +
  'MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV').split(' ');

const cfg = { key: '', enabled: [] };   // enabled : [{ id:'yvp-3034', num:3034, abbr, name, lang, notice }]
const mem = new Map();                   // 'num|book|chapter|verse' -> { t, ts }
const miss = new Map();                  // échecs récents (évite de marteler l'API)
let status = { state: 'idle', msg: '' };

const isRemote = id => /^yvp-\d+$/.test(id || '');
const numOf = id => +String(id).slice(4);

function configure(c) {
  if (typeof c.key === 'string') cfg.key = c.key.trim();
  if (Array.isArray(c.enabled)) {
    const old = new Map(cfg.enabled.map(b => [b.id, b]));
    cfg.enabled = c.enabled.filter(b => b && isRemote(b.id)).map(b => ({
      id: b.id, num: numOf(b.id), abbr: String(b.abbr || b.id).slice(0, 20), name: String(b.name || b.abbr || b.id).slice(0, 120),
      lang: String(b.lang || 'fr').slice(0, 8), notice: String(b.notice || (old.get(b.id) || {}).notice || '').slice(0, 1200)
    }));
  }
}
function publicCfg() {
  return { hasKey: !!cfg.key, enabled: cfg.enabled.map(b => ({ id: b.id, abbr: b.abbr, name: b.name })), status };
}
function savedCfg() { return { key: cfg.key, enabled: cfg.enabled }; }
function enabledList() {
  return cfg.enabled.map(b => ({ id: b.id, name: b.name, abbr: b.abbr, lang: b.lang === 'fra' ? 'fr' : b.lang, remote: true }));
}
function info(id) { return cfg.enabled.find(b => b.id === id) || null; }

async function call(pathAndQuery) {
  if (!cfg.key) throw new Error('Clé YouVersion manquante : colle-la dans Réglages › Bibles YouVersion');
  let r;
  try {
    r = await fetch(API + pathAndQuery, { headers: { 'X-YVP-App-Key': cfg.key, 'Accept': 'application/json' }, signal: AbortSignal.timeout(10000) });
  } catch (e) {
    status = { state: 'offline', msg: 'YouVersion injoignable (' + (e.cause && e.cause.code || e.name) + ')' };
    throw new Error(status.msg + ' — les Bibles installées (LSG, KJV…) restent disponibles');
  }
  const body = await r.text();
  if (!r.ok) {
    let m = body.slice(0, 200);
    if (r.status === 401 || r.status === 403) m = 'clé refusée ou version non autorisée pour cette application';
    else if (r.status === 429) m = 'trop de requêtes, réessaie dans un instant';
    status = { state: 'error', msg: 'YouVersion : erreur ' + r.status + ' — ' + m };
    const e = new Error(status.msg); e.status = r.status; e.body = body; throw e;
  }
  status = { state: 'ok', msg: '' };
  try { return JSON.parse(body); } catch { throw new Error('Réponse YouVersion illisible'); }
}

const pick = (o, ...ks) => { for (const k of ks) if (o && o[k] != null && o[k] !== '') return o[k]; return ''; };

function normBible(b) {
  const id = pick(b, 'id', 'bible_id', 'version_id');
  return {
    num: +id, id: 'yvp-' + id,
    abbr: String(pick(b, 'abbreviation', 'abbreviation_local', 'abbr', 'local_abbreviation') || id),
    name: String(pick(b, 'title', 'local_title', 'name', 'localized_title') || id),
    lang: String(pick(b, 'language_tag', 'language', 'language_code') || ''),
    notice: String(pick(b, 'copyright', 'copyright_statement', 'copyright_short', 'info') || '')
  };
}

// Versions disponibles pour une langue. On essaie « fra » (ISO 639-3) puis « fr ».
async function listBibles(lang = 'fra') {
  const out = new Map(), raw = [];
  const langs = lang === 'fra' ? ['fra', 'fr'] : [lang];
  for (const all of [false, true]) {
    let done = false;
    for (const lg of langs) {
      if (done) break;
      try {
        let tok = '';
        for (let page = 0; page < 8; page++) {
          const q = '/bibles?language_ranges[]=' + encodeURIComponent(lg) + (all ? '&all_available=true' : '') + (tok ? '&page_token=' + encodeURIComponent(tok) : '');
          const j = await call(q);
          const arr = Array.isArray(j) ? j : (j.data || j.bibles || j.items || []);
          if (page === 0 && raw.length < 2) raw.push(JSON.stringify(arr[0] || j).slice(0, 700));
          arr.forEach(b => { const n = normBible(b); if (n.num) out.set(n.id, n); });
          tok = j.next_page_token || '';
          if (!tok) break;
        }
        done = true;
      } catch (e) {
        if (e.status === 422 || e.status === 400) continue;     // mauvais code de langue : on essaie l'autre
        if (!all) throw e;                                       // all_available est un plus : on garde ce qu'on a
        done = true;
      }
    }
  }
  return { bibles: [...out.values()].sort((a, b) => a.name.localeCompare(b.name)), sample: raw[0] || '' };
}

// ---------- Versets ----------
function diskFile(num) { return path.join(CACHE_DIR, num + '.json'); }
const disk = new Map();
function diskGet(num) {
  if (disk.has(num)) return disk.get(num);
  let d = {};
  try { d = JSON.parse(fs.readFileSync(diskFile(num), 'utf8')); } catch {}
  disk.set(num, d);
  return d;
}
let flushT = null;
function diskSet(num, k, v) {
  diskGet(num)[k] = v;
  clearTimeout(flushT);
  flushT = setTimeout(() => {
    try { fs.mkdirSync(CACHE_DIR, { recursive: true }); for (const [n, d] of disk) fs.writeFileSync(diskFile(n), JSON.stringify(d)); } catch {}
  }, 1500);
}
const fresh = e => e && e.t && Date.now() - e.ts < CACHE_DAYS * 864e5;

function cached(num, book, chapter, verse) {
  const k = book + '.' + chapter + '.' + verse;
  const m = mem.get(num + '|' + k);
  if (fresh(m)) return m.t;
  const d = diskGet(num)[k];
  if (fresh(d)) { mem.set(num + '|' + k, d); return d.t; }
  return null;
}

function cleanText(s) {
  return String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/[¶]/g, '')
    .replace(/^\s*\[?\d{1,3}\]?[.\s]+(?=\S)/, '').replace(/\s+/g, ' ').trim();
}

async function fetchVerse(num, book, chapter, verse) {
  const have = cached(num, book, chapter, verse);
  if (have) return have;
  const k = num + '|' + book + '.' + chapter + '.' + verse;
  if (miss.has(k) && Date.now() - miss.get(k) < 30000) return null;
  const usfm = USFM[book] + '.' + chapter + '.' + verse;
  let j;
  try { j = await call('/bibles/' + num + '/passages/' + usfm + '?format=text'); }
  catch (e) { if (e.status === 404) { miss.set(k, Date.now()); return null; } throw e; }
  const d = j && j.data ? j.data : j;
  const t = cleanText(pick(d, 'content', 'text', 'passage') || (d && d.passage && d.passage.content));
  if (!t) { miss.set(k, Date.now()); return null; }
  const e = { t, ts: Date.now() };
  mem.set(k, e);
  diskSet(num, book + '.' + chapter + '.' + verse, e);
  return t;
}

// Télécharge (ou lit du cache) les versets d'un passage pour les versions YouVersion demandées.
async function prefetch(ids, p) {
  const remote = (ids || []).filter(id => isRemote(id) && info(id));
  if (!remote.length || !p) return;
  const vs = [];
  for (let v = p.v1; v <= Math.min(p.v2, p.v1 + MAX_VERSES - 1); v++) vs.push(v);
  for (const id of remote) {
    const num = numOf(id);
    await Promise.all(vs.map(v => fetchVerse(num, p.book, p.chapter, v)));
  }
}

// Lecture synchrone (après prefetch), même forme que les Bibles locales.
function getPassage(id, p) {
  const b = info(id);
  if (!b || !p) return null;
  const texts = [];
  for (let v = p.v1; v <= Math.min(p.v2, p.v1 + MAX_VERSES - 1); v++) {
    const t = cached(b.num, p.book, p.chapter, v);
    if (t) texts.push({ v, text: t });
  }
  return texts.length ? { id: b.id, abbr: b.abbr, name: b.name, lang: b.lang === 'fra' ? 'fr' : b.lang, notice: b.notice, texts } : null;
}

// Test d'une version : renvoie la réponse brute (tronquée) et le texte extrait, pour diagnostiquer.
async function test(id) {
  const num = numOf(id);
  const j = await call('/bibles/' + num + '/passages/JHN.3.16?format=text');
  const d = j && j.data ? j.data : j;
  return { raw: JSON.stringify(j).slice(0, 600), text: cleanText(pick(d, 'content', 'text', 'passage')) };
}

module.exports = { isRemote, configure, publicCfg, savedCfg, enabledList, info, listBibles, prefetch, getPassage, test, cleanText };
