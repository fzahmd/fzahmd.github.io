/* Membacakan artikel dengan suara bawaan perangkat */
import { el, tombol, simpan } from '../inti/dom.js';

// label natural/neural/online biasanya paling mendekati suara manusia
const nilai = v => /natural|neural|online/i.test(v.name) ? 2 : /google/i.test(v.name) ? 1 : 0;
const suaraIndonesia = () => (window.speechSynthesis?.getVoices() ?? [])
  .filter(v => /^(id|in)([-_]|$)/i.test(v.lang)).sort((a, b) => nilai(b) - nilai(a));

export const potong = teks => (teks.replace(/\p{Extended_Pictographic}/gu, '').replace(/\s+/g, ' ').match(/.+?(?:[.!?](?= |$)|$)/g) || [])
  .flatMap(k => k.match(/.{1,180}(?:[,;:](?= |$)|$)|.{1,180}(?: |$)|.{1,180}/g) || [])
  .map(k => k.trim()).filter(Boolean);

const pilih = (label, opsi, awal, ubah) => {
  const s = el('select', { onchange: () => ubah(s.value) }, ...opsi.map(([value, textContent]) => el('option', { value, textContent })));
  s.value = awal;
  return el('label', {}, label, s);
};

export function aturSuara() {
  const wadah = el('details', { className: 'lipatan' }, el('summary', { textContent: 'Pengaturan suara' }));
  const isiPilihan = () => {
    const daftar = suaraIndonesia();
    wadah.replaceChildren(wadah.firstChild,
      pilih('Kecepatan', [['0.85', 'Pelan'], ['1', 'Normal'], ['1.15', 'Cepat']], simpan.get('laju', '1'), v => simpan.set('laju', v)),
      ...(daftar.length > 1 ? [pilih('Suara', daftar.map(v => [v.name, v.name]), simpan.get('suara', daftar[0].name), v => simpan.set('suara', v))] : []));
  };
  isiPilihan();
  window.speechSynthesis?.addEventListener('voiceschanged', isiPilihan, { once: true });
  return wadah;
}

/* kalimat dibaca satu per satu: teks panjang sering terputus di sebagian browser */
export function pembaca(artikel) {
  const suara = window.speechSynthesis;
  const info = el('small', { role: 'status' });
  let giliran = 0, aktif = false;
  const tbl = tombol('Dengar', () => aktif ? henti() : putar());

  const tandai = e => {
    artikel.querySelector('.dibaca')?.classList.remove('dibaca');
    e?.classList.add('dibaca');
  };
  function henti(pesan = '') {
    giliran++;
    aktif = false;
    suara.cancel();
    tandai();
    tbl.textContent = 'Dengar';
    info.textContent = pesan;
  }
  function putar() {
    if (!suara || !window.SpeechSynthesisUtterance) { info.textContent = 'Browser ini belum mendukung suara.'; return; }
    const antrean = [...artikel.querySelectorAll('h1,h2,h3,p,li,blockquote')]
      .filter(e => !e.closest('.lipatan,.penulis,.interaksi'))
      .flatMap(e => potong(e.innerText).map(teks => ({ e, teks })));
    henti('Menyiapkan suara…');
    const ini = giliran, daftar = suaraIndonesia();
    const pilihan = daftar.find(v => v.name === simpan.get('suara', '')) ?? daftar[0];
    let terdengar = false;
    aktif = true;
    tbl.textContent = 'Berhenti';
    (function lanjut(i) {
      if (ini !== giliran || !artikel.isConnected) return;
      if (i >= antrean.length) { henti('Selesai dibacakan.'); return; }
      const u = new SpeechSynthesisUtterance(antrean[i].teks);
      u.lang = 'id-ID';
      u.rate = +simpan.get('laju', '1');
      if (pilihan) u.voice = pilihan;
      u.onstart = () => {
        if (ini !== giliran) return;
        terdengar = true;
        info.textContent = '';
        tandai(antrean[i].e);
      };
      u.onend = () => lanjut(i + 1);
      u.onerror = () => { if (ini === giliran) henti('Suara gagal diputar di perangkat ini.'); };
      suara.speak(u);
    })(0);
    setTimeout(() => { if (ini === giliran && !terdengar) henti('Suara tidak muncul. Cek volume dan fitur Text-to-speech di HP.'); }, 6000);
  }
  return [tbl, info];
}
