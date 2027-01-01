// skrip biasa (bukan modul) supaya tema terpasang sebelum halaman tergambar
try {
  const s = JSON.parse(localStorage.getItem('tema'));
  const t = sessionStorage.getItem('pratinjau') || (s && Date.now() < s.sampai && s.t);
  if (t) document.documentElement.dataset.t = t;
} catch { /* penyimpanan diblokir: tema dipasang oleh modul */ }
