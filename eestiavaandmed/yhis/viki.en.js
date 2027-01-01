// Selle faili teeb tooriistad/inglise/tee.mjs; muuda eestikeelset faili ja sõnastikku.
// Vikipeedia lugu ja Wikimedia Commonsi pildid koos autori ja litsentsiga. Küsime neid alles siis, kui inimene koha või inimese avab.
const viki = async w => { const d = await hangi('https://et.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(w.replace(/ /g, '_')), 9000); return d.type === 'standard' && d.extract ? `<div class="lugu" lang="et"><p>${esc(d.extract)}</p></div><div class="kiibid"><button type="button" data-k="lugu">Read more</button></div><p class="mut">Text in Estonian: Wikipedia, <span>CC BY-SA 4.0</span></p>` : ''; };
/** Kogu artikli tekst samas paneelis, ilma viidete ja loenditeta lõpus. */
const LOPP = /^==\s*(viited|välislingid|vaata ka|kirjandus|galerii|allikad|pildid|märkused)\s*==/i;
async function koguLugu(b, w, kehtib) {
  if (!w) return; b.disabled = true; b.textContent = 'Loading …';
  try {
    const d = await hangi('https://et.wikipedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'extracts', explaintext: 1, exsectionformat: 'wiki', redirects: 1, titles: w }), 9000), R = (d.query?.pages?.[0]?.extract || '').split('\n').map(r => r.trim()).filter(Boolean); if (!kehtib()) return; if (!R.length) throw Error('lugu');
    let vahele = false; const H = []; for (const r of R) { if (/^==[^=]/.test(r)) vahele = LOPP.test(r); if (vahele) continue; const p = r.match(/^=+\s*(.*?)\s*=+$/); if (p) { if (/^<h3>/.test(H.at(-1) || '')) H.pop(); H.push(`<h3>${esc(p[1])}</h3>`); } else H.push(`<p>${esc(r)}</p>`); } if (/^<h3>/.test(H.at(-1) || '')) H.pop();
    document.querySelector('#viki .lugu').innerHTML = H.join(''); b.parentNode.remove();
  } catch { if (kehtib()) { b.disabled = false; b.textContent = 'Could not load, try again'; } }
}
const puhas = s => new DOMParser().parseFromString(s || '', 'text/html').body.textContent.replace(/\s+/g, ' ').trim();
/** Commonsi piltide andmed ühe päringuga: [{ url, suur, w, h, all }] samas järjekorras; mida ei leia, see on tühi. */
const fotod = async F => {
  const d = await hangi('https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', formatversion: 2, origin: '*', prop: 'imageinfo', iiprop: 'url|size|extmetadata', iiurlwidth: 960, iiextmetadatafilter: 'Artist|LicenseShortName', titles: F.map(f => 'File:' + f).join('|') }), 9000), N = Object.fromEntries((d.query?.normalized || []).map(n => [n.from, n.to]));
  return F.map(f => {
    const i = d.query?.pages?.find(p => p.title === (N['File:' + f] || 'File:' + f))?.imageinfo?.[0], e = i?.extmetadata; if (!i?.thumburl || !e?.LicenseShortName) return null;
    const a = puhas(e.Artist?.value).replace(/^(unknown( author| photographer)?|anonymous|teadmata)+$/i, 'author unknown').slice(0, 90), l = puhas(e.LicenseShortName.value).replace(/^Public domain$/i, 'public domain');
    return { url: i.thumburl, suur: i.width > 960 && /\/960px-/.test(i.thumburl) ? i.thumburl.replace('/960px-', i.width > 1920 ? '/1920px-' : i.width > 1280 ? '/1280px-' : '/960px-') : i.thumburl, w: +i.thumbwidth, h: +i.thumbheight, all: `Photo: ${esc(a ? `${a}, Wikimedia Commons` : 'Wikimedia Commons')}, ${esc(l)}` };
  });
};
/** Pilt otse Commonsist, tavaliselt väike; autori ja litsentsi näeb pilti avades. Laiuseks kõlbavad 330, 500, 960, 1280 ja 1920, aga mitte üle pildi enda laiuse. */
const pisipilt = (f, h, lai = 330) => { const n = encodeURIComponent(f.replace(/ /g, '_')); return `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h}/${n}/${/\.tiff?$/i.test(f) ? `lossy-page1-${lai}px-${n}.jpg` : `${lai}px-${n}`}`; };
/** Kui Commonsi andmeteenus ei vasta, näitame pilti ikka: siis on juures faili nimi, mille järgi autori leiab. [fail, silt, räsi] → sama kuju, mis annab `fotod`. */
const otsepilt = async ([f, , h]) => { const katse = lai => new Promise((ok, ei) => { const p = new Image(); p.onload = () => ok({ url: p.src, suur: p.src, w: p.naturalWidth, h: p.naturalHeight, all: `Photo: Wikimedia Commons, ${esc(f)}` }); p.onerror = ei; p.src = pisipilt(f, h, lai); }); return h ? katse(960).catch(() => katse(330)).catch(() => null) : null; };
