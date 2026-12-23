'use strict';
/* Taevaraud: mängu versioon. Näha avalehel, seadetes ja abiekraanil. Tõsta numbrit iga avaldamise eel; f6-versioon.js annab vea, kui kood on muutunud, aga number mitte.
   1.0 esimene avaldamine · 1.1 salvestus kontole · 1.2 sujuv vesi, uus kaart, selgem sepikoda, rida „Seljas", välimus esemete järgi · 1.3 Windowsi brauseri parandus ja abiekraan
   1.4 heli kohe mängu avamisel, koju teleportimine, versiooninumber */
(function (G) {
const R = G.RPG = G.RPG || {};
R.versioon = { nr: '1.4', aeg: '23.12.2026' };
R.versioon.tekst = 'Versioon ' + R.versioon.nr + ' (' + R.versioon.aeg + ')';
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
