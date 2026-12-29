'use strict';
/* Ühised abid ja olek, mida kasutavad kõik halduse vaated. Iga vaade lisab end siia: VAATED.<nimi>() annab {pealkiri, jutt, html, arvud}, TEOD.<nimi>(nupp) teeb nupu töö. */
const $ = i => document.getElementById(i), S = window.TAGASISIDE_SEADED && { ...window.TOOLAUA_SEADED, ...window.TAGASISIDE_SEADED }, SDK = 'https://www.gstatic.com/firebasejs/13.5.1/firebase-', PAEV = 864e5;
const VAATED = {}, TEOD = {}, pildid = {};
let teated = [], uudised = [], autovead = {}, juht = {}, vaade = 'tana', A, D, auth, rtdb;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), mitu = (n, y, p) => `${n} ${n === 1 ? y : p}`;
const vanus = t => { const m = Math.max(0, (Date.now() - t) / 6e4); return m < 1 ? 'praegu' : m < 60 ? Math.floor(m) + ' min tagasi' : m < 1440 ? Math.floor(m / 60) + ' h tagasi' : mitu(Math.floor(m / 1440), 'päev', 'päeva') + ' tagasi'; };
const kpv = t => new Date(t).toLocaleString('et-EE', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }), paevake = t => new Date(t).toLocaleDateString('et-EE', { day: 'numeric', month: 'long' }), kell = t => new Date(t).toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' });
const LAHTI = ['uus', 'toos'];
const JOON = { tana: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', teated: '<path d="M4 5h16v11H9l-5 4z"/>', tervis: '<path d="M3 12h4l3-7 4 14 3-7h4"/>', seo: '<path d="M5 20v-7M12 20V5M19 20v-10"/>', juhtimine: '<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.500"/><circle cx="8" cy="17" r="2.500"/>', ok: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', hoia: '<path d="M12 6v7M12 17.500v.01"/>', rist: '<path d="M7 7l10 10M17 7 7 17"/>', nool: '<path d="m9 6 6 6-6 6"/>', varske: '<path d="M20 12a8 8 0 1 1-2.400-5.700M20 4v4.500h-4.500"/>', kiri: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/>', otsi: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.500-4.500"/>', teade: '<path d="M4 10v4h3l6 4V6l-6 4zM17 9a4 4 0 0 1 0 6"/>', inimene: '<circle cx="12" cy="8" r="4"/><path d="M4 20a8 8 0 0 1 16 0"/>' };
const ik = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${JOON[n]}</svg>`;
const tyhi = t => `<div class="kaart tyhi"><img src="/eestiavaandmed/yhis/rebane.webp" width="660" height="655" alt=""><p>${t}</p></div>`;

let ajasti; const teata = t => { $('teade').textContent = t; $('teade').hidden = false; clearTimeout(ajasti); ajasti = setTimeout(() => { $('teade').hidden = true; }, 3200); };
/** Uued väljad vajavad uusi andmebaasi reegleid; vanade reeglitega ütleb andmebaas „permission denied“. */
const viga = e => { console.warn(e); teata(/permission.denied/i.test(e?.code + ' ' + e?.message) ? 'Andmebaas ei lubanud. Kas uued reeglid on sees?' : 'Salvestada ei saanud. Proovi uuesti.'); };
const kopeeri = (s, jutt = 'Kopeeritud.') => navigator.clipboard.writeText(s).then(() => teata(jutt), () => teata('Brauser ei lubanud kopeerida.'));
const ava = h => { $('aken').innerHTML = h; $('aken').showModal(); }, sulge = () => $('aken').close(); $('aken').addEventListener('click', e => { if (e.target === $('aken') && !$('aken').querySelector('form') || e.target.closest('[data-sulge]')) sulge(); });
$('aken').addEventListener('input', () => { const h = $('aken').querySelector('.halb'); if (h) h.hidden = true; });
const kysi = (p, j, n, f) => { ava(`<h2>${p}</h2><p>${j}</p><div class="teod"><button type="button" class="nupp ohtlik" data-jah>${n}</button><button type="button" class="nupp" data-sulge>Loobu</button></div>`); $('aken').querySelector('[data-jah]').onclick = () => f().then(sulge, viga); };
