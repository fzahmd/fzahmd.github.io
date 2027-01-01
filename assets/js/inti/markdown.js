/* Markdown ringkas. Semua teks di-escape; kode dan tautan dilindungi dari format lain. */
const aman = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function inline(sumber) {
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
  const pulih = s => s.replace(/\u0000(\d+)\u0000/g, (_, i) => pulih(simpanan[i]));
  return pulih(gaya(teks));
}

export function markdown(sumber) {
  return String(sumber).replace(/\r/g, '').split(/^```.*$/m).map((bagian, i) => {
    if (i % 2) return `<pre><code>${aman(bagian.trim())}</code></pre>`;
    return bagian.split(/\n{2,}/).map(blok => {
      blok = blok.trim();
      if (!blok) return '';
      const h = blok.match(/^(#{1,3}) (.*)$/);
      if (h) { const n = Math.max(2, h[1].length); return `<h${n}>${inline(h[2])}</h${n}>`; }
      const baris = blok.split('\n');
      const daftar = (tag, pola) => `<${tag}>${baris.map(b => `<li>${inline(b.replace(pola, ''))}</li>`).join('')}</${tag}>`;
      if (baris.every(b => b.startsWith('- '))) return daftar('ul', /^- /);
      if (baris.every(b => /^\d+\. /.test(b))) return daftar('ol', /^\d+\. /);
      if (baris.every(b => b.startsWith('>'))) return `<blockquote>${inline(baris.map(b => b.slice(1).trim()).join(' '))}</blockquote>`;
      return `<p>${baris.map(inline).join('<br>')}</p>`;
    }).join('');
  }).join('');
}
