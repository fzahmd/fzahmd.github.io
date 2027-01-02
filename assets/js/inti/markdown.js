/* Markdown ringkas. Semua teks di-escape; kode dan tautan dilindungi dari format lain. */
const aman = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(sumber, rujukan) {
  const simpanan = [];
  const titip = html => `\u0000${simpanan.push(html) - 1}\u0000`;
  const gaya = s => s
    .replace(/==([^=]+)==/g, '<mark>$1</mark>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
  const teks = aman(sumber.replace(/\u0000/g, ''))
    .replace(/`([^`]+)`/g, (_, k) => titip(`<code>${k}</code>`))
    .replace(/!\[([^\]]*)\]\(((?:https?:\/\/|assets\/)[^)\s]+)\)/g, (_, alt, src) => titip(`<img referrerpolicy="no-referrer" loading="lazy" src="${src}" alt="${alt}">`))
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, href) => titip(`<a href="${href}" target="_blank" rel="noopener">${gaya(t)}</a>`));
  // [^label] menjadi nomor catatan kaki; label tanpa penjelasan dibiarkan apa adanya
  const bercatatan = teks.replace(/\[\^([\w-]+)\]/g, (utuh, label) => {
    if (!rujukan?.isi.has(label)) return utuh;
    let n = rujukan.urut.indexOf(label) + 1;
    const pertama = !n;
    if (pertama) n = rujukan.urut.push(label);
    return titip(`<sup><a href="#catatan-${n}" data-ke="catatan-${n}"${pertama ? ` id="rujuk-${n}"` : ''}>[${n}]</a></sup>`);
  }).replace(/https?:\/\/(?:(?!&quot;|&gt;|&lt;)[^\s\u0000])+?(?=[.,;:!?)\]]*(?:\s|$|&quot;|&gt;|&lt;|\u0000))/g,
    url => titip(`<a href="${url}" target="_blank" rel="noopener">${url}</a>`));
  const pulih = s => s.replace(/\u0000(\d+)\u0000/g, (_, i) => pulih(simpanan[i]));
  return pulih(gaya(bercatatan));
}

export function markdown(sumber) {
  const rujukan = { isi: new Map(), urut: [] };
  const bagianTeks = String(sumber).replace(/\r/g, '').split(/^```.*$/m).map((bagian, i) => i % 2 ? bagian
    : bagian.replace(/^\[\^([\w-]+)\]:[ \t]*(.+)$/gm, (_, label, isi) => { rujukan.isi.set(label, isi); return ''; }));
  const tulis = s => inline(s, rujukan);
  const badan = bagianTeks.map((bagian, i) => {
    if (i % 2) return `<pre><code>${aman(bagian.trim())}</code></pre>`;
    return bagian.split(/\n{2,}/).map(blok => {
      blok = blok.trim();
      if (!blok) return '';
      const h = blok.match(/^(#{1,3}) (.*)$/);
      if (h) { const n = Math.max(2, h[1].length); return `<h${n}>${tulis(h[2])}</h${n}>`; }
      const baris = blok.split('\n');
      const daftar = (tag, pola) => `<${tag}>${baris.map(b => `<li>${tulis(b.replace(pola, ''))}</li>`).join('')}</${tag}>`;
      if (baris.every(b => b.startsWith('- '))) return daftar('ul', /^- /);
      if (baris.every(b => /^\d+\. /.test(b))) return daftar('ol', /^\d+\. /);
      if (baris.every(b => b.startsWith('>'))) {
        const kutip = baris.map(b => b.slice(1).trim());
        const sumberKutip = kutip.length > 1 && kutip.at(-1).startsWith('-- ') ? kutip.pop().slice(3) : '';
        return `<blockquote>${tulis(kutip.join(' '))}${sumberKutip ? `<cite>${tulis(sumberKutip)}</cite>` : ''}</blockquote>`;
      }
      return `<p>${baris.map(tulis).join('<br>')}</p>`;
    }).join('');
  }).join('');
  if (!rujukan.isi.size) return badan;
  const butir = [];
  // catatan boleh merujuk catatan lain, jadi daftar urut bisa bertambah selama dibaca
  for (let n = 0; n < rujukan.urut.length; n++) {
    butir.push(`<li id="catatan-${n + 1}">${tulis(rujukan.isi.get(rujukan.urut[n]))} <a href="#rujuk-${n + 1}" data-ke="rujuk-${n + 1}">Kembali</a></li>`);
  }
  return badan + (butir.length ? `<h2>Catatan kaki</h2><ol>${butir.join('')}</ol>` : '');
}
