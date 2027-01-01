/* Layanan Google tiruan untuk menjalankan backend/komentar.gs di Node */
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

export function muatBackend(konten = {}, statis = {}) {
  const jam = { t: Date.UTC(2026, 0, 1) };
  const sheets = {}, prop = { TURNSTILE_SECRET: 'rahasia' }, cache = new Map();
  const sheet = () => ({
    rows: [],
    setName(n) { sheets[n] = this; return this; },
    appendRow(r) { this.rows.push(r.map(v => typeof v === 'string' ? v.replace(/^'/, '') : v)); return this; },
    deleteRow(i) { this.rows.splice(i - 1, 1); },
    getDataRange() { return { getValues: () => this.rows }; }
  });
  const pertama = sheet();
  const ss = { getSheets: () => [pertama], insertSheet: n => (sheets[n] = sheet()), getId: () => 'id', getSheetByName: n => sheets[n] };
  class Tanggal extends Date {
    constructor(...a) { super(...(a.length ? a : [jam.t])); }
    static now() { return jam.t; }
  }
  const c = vm.createContext({
    console: { error() {} }, Date: Tanggal,
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => prop[k], setProperty: (k, v) => { prop[k] = v; } }) },
    SpreadsheetApp: { create: () => ss, openById: () => ss },
    CacheService: { getScriptCache: () => ({ get: k => cache.get(k)?.t > jam.t ? cache.get(k).v : null, put: (k, v, d) => cache.set(k, { v, t: jam.t + d * 1000 }), remove: k => cache.delete(k) }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    // token Turnstile tiruan berbentuk 'manusia:<aksi>'
    UrlFetchApp: { fetch: (url, opsi) => {
      const [siapa, action] = String(opsi?.payload?.response).split(':');
      const isi = url.includes('siteverify') ? { success: siapa === 'manusia', hostname: 'mihonk.github.io', action } : url.endsWith('konten.json') ? statis : konten;
      return { getResponseCode: () => 200, getContentText: () => JSON.stringify(isi) };
    } },
    ContentService: { MimeType: {}, createTextOutput: t => ({ setMimeType: () => t }) }
  });
  vm.runInContext(readFileSync(new URL('../backend/komentar.gs', import.meta.url), 'utf8'), c);
  c.siapkan();
  return {
    jam, sheets, c, konten,
    get: parameter => c.doGet({ parameter }),
    post: contents => c.doPost({ postData: { contents } })
  };
}
