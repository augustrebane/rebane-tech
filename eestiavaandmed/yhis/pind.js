// Tuule, öökülma ja tähistaeva lehtede ühised joonistusvõtted: Eesti öine pind lõuendil ja sildid, mis üksteist ei kata. Vajab lava.js abisid (c, W, H, vaba, silt, laius)
/** Pilt ja selle nurgad on samad mis yhis/reljeef.js failis: lääs, lõuna, ida, põhi. Asukohad on kraadides. */
const PIND = { nurk: [21.3, 57.32, 28.62, 59.93], eesti: [21.72, 57.48, 28.25, 59.72], s: 1, x: 0, y: 0 };
const laiuseks = la => Math.log(Math.tan(Math.PI / 4 + la * Math.PI / 360)) * 180 / Math.PI;
/** Pikkus- ja laiuskraad lõuendi punktiks. */
const punktiks = (lo, la) => [PIND.x + lo * PIND.s, PIND.y - laiuseks(la) * PIND.s];
/** Laeb pildi; `valmis` kutsutakse, kui see on kohal. */
function laePind(valmis) { const p = new Image(); p.onload = () => { PIND.pilt = p; valmis(); }; p.src = '../yhis/reljeef-oo.webp'; }
/** Mahutab Eesti lõuendi vabasse ossa ja joonistab pinna. */
function joonistaPind() {
  const r = vaba(), [x0, a, x1, b] = PIND.eesti, y0 = laiuseks(a), y1 = laiuseks(b), s = PIND.s = Math.min(r.w / (x1 - x0), r.h / (y1 - y0)); PIND.x = r.x + r.w / 2 - (x0 + x1) / 2 * s; PIND.y = r.y + r.h / 2 + (y0 + y1) / 2 * s;
  c.fillStyle = '#0b0f2d'; c.fillRect(0, 0, W, H); if (!PIND.pilt) return; const [l, u, i, o] = PIND.nurk, [x, y] = punktiks(l, o), [p, q] = punktiks(i, u); c.drawImage(PIND.pilt, x, y, p - x, q - y);
}
/** Kust algab arvutis joonise nähtav osa; telefonis on see vasak serv. */
const vasakult = () => MOB() ? 0 : leht.getBoundingClientRect().right + 6;
let KATE = [];
/** Võtab joonisel koha kinni (x on keskkoht, y alumine serv); annab `false`, kui seal on juba midagi või koht on väljaspool. */
const mahub = (x, y, w, h) => { const b = [x - w / 2 - 3, y - h, x + w / 2 + 3, y + 4]; if (b[0] < vasakult() + 2 || b[2] > W - 2 || KATE.some(k => b[0] < k[2] && b[2] > k[0] && b[1] < k[3] && b[3] > k[1])) return false; KATE.push(b); return true; };
/** Silt ainult siis, kui see mahub. */
const pisisilt = (t, x, y, o = {}) => { if (!mahub(x, y, laius(t, o.k || 14, o.p || 700), o.k || 14)) return false; silt(t, x, y, o); return true; };
/** Mõõtejaamad kohakäändes. */
const KOHAS = { Harku: 'Harkus', Heltermaa: 'Heltermaal', 'Jõgeva': 'Jõgeval', 'Jõhvi': 'Jõhvis', Kihnu: 'Kihnus', Kunda: 'Kundas', Kuusiku: 'Kuusikul', 'Lääne-Nigula': 'Lääne-Nigulas', Narva: 'Narvas', Pakri: 'Pakril', 'Pärnu': 'Pärnus', Ristna: 'Ristnas', Roomassaare: 'Roomassaares', Ruhnu: 'Ruhnus', 'Sõrve': 'Sõrves', Tooma: 'Toomal', 'Tõravere': 'Tõraveres', 'Türi': 'Türil', Valga: 'Valgas', Viljandi: 'Viljandis', Vilsandi: 'Vilsandil', Virtsu: 'Virtsus', 'Väike-Maarja': 'Väike-Maarjas', 'Võru': 'Võrus', Tiirikoja: 'Tiirikojal',
  'Narva-Jõesuu': 'Narva-Jõesuus', Loksa: 'Loksal', Pirita: 'Pirital', Paldiski: 'Paldiskis', Dirhami: 'Dirhamis', Haapsalu: 'Haapsalus', 'Mõntu': 'Mõntus', 'Häädemeeste': 'Häädemeestel' }, kohas = n => KOHAS[n] || `${n} jaamas`;
