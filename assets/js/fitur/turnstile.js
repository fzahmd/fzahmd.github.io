/* Verifikasi anti-bot Cloudflare Turnstile. Token sekali pakai, diperiksa backend */
import { TURNSTILE_SITEKEY } from '../konfigurasi.js';
import { el } from '../inti/dom.js';

let skrip;

function muatSkrip() {
  skrip ??= new Promise((ok, batal) => {
    const s = el('script', {
      src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit',
      onload: () => ok(window.turnstile),
      onerror: () => { skrip = undefined; s.remove(); batal(new Error('Turnstile gagal dimuat')); }
    });
    document.head.append(s);
  });
  return skrip;
}

export async function mintaToken(wadah, aksi) {
  const turnstile = await muatSkrip();
  const kotak = el('div');
  wadah.replaceChildren(kotak);
  let id, waktu;
  try {
    return await new Promise((ok, batal) => {
      waktu = setTimeout(batal, 60000);
      id = turnstile.render(kotak, {
        sitekey: TURNSTILE_SITEKEY, action: aksi, appearance: 'interaction-only',
        callback: ok, 'error-callback': () => { batal(); return true; }
      });
    });
  } finally {
    clearTimeout(waktu);
    if (id !== undefined) turnstile.remove(id);
    kotak.remove();
  }
}
