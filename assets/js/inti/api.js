import { API, API_KOMENTAR } from '../konfigurasi.js';

async function minta(url, data) {
  try {
    // text/plain menghindari preflight yang tidak didukung Apps Script
    const opsi = data ? { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(data) } : {};
    const r = await fetch(url, { ...opsi, signal: AbortSignal.timeout(15000) });
    return await r.json();
  } catch {
    return { ok: false, pesan: 'Gagal terhubung. Cek koneksi lalu coba lagi.' };
  }
}

export const kirimAdmin = data => minta(API, data);
export const komentarApi = (param, data) => minta(data || !param ? API_KOMENTAR : `${API_KOMENTAR}?${new URLSearchParams(param)}`, data);
