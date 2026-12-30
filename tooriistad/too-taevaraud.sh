#!/bin/bash
# Toob Taevaraua uue versiooni mängu repost siia:  tooriistad/too-taevaraud.sh /tee/Gaming
# Kopeerib failid ja vahetab ainult konto laused, sest siin ei ole Claude'i kontot, vaid rebane.tech-i oma.
set -euo pipefail
siia="$(cd "$(dirname "$0")/.." && pwd)/taevaraud"; sealt="$1/demo"
[ -f "$sealt/js/f6-taevaraud.js" ] || { echo "Mängu ei leidnud: $sealt"; exit 1; }
rm -rf "$siia/rpg"; mkdir -p "$siia/js"; cp "$sealt/js/f6-taevaraud.js" "$siia/js/"; cp -r "$sealt/rpg" "$siia/rpg"; rm -rf "$siia/rpg/liides-naidis.js" "$siia/rpg/en/liides-naidis.js" "$siia/rpg/kunst/__pycache__"
# Veebis on DEMO: uued mängijad saavad esimese saare, varasemad mängijad ka teise (peatükid 6–9) ja mandri alguse (10. peatükk). Hilisemate peatükkide faile siia ei panda.
grep -q 'RPG_VANAD' "$siia/js/f6-taevaraud.js" || { echo "See versioon ei erista varasemaid mängijaid"; exit 1; }
grep -q 'RPG_VANAD' "$siia/index.html" || { echo "Lehel index.html puudub window.RPG_VANAD (avaldamise hetk)"; exit 1; }
find "$siia/rpg" -maxdepth 2 \( -name 'lugu[5-9]*.js' -o -name 'maailm[5-9]*.js' \) -delete
cp "$1/rpg/koos/tuba-firebase.js" "$siia/konto/tuba.js"; cp "$1/rpg/koos/tuba-reeglid.json" "$siia/../firebase/database.rules.json"      # koos mängimise ühendus ja selle andmebaasi reeglid
python3 - "$siia/rpg" <<'P'
import sys
ET = [
    ('Salvestub sinu Claude’i kontole.', 'Salvestub sinu kontole.'),
    ('kus oled Claude’i sisse logitud', 'kus oled sisse logitud'),
    ('Kontole salvestamiseks pead olema Claude’i sisse logitud ja lehe omanik peab andma sulle kaasalööja õiguse (Contributor).', 'Kui logid sisse, leiad sama kangelase igast seadmest.'),
    ('Logi Claude’i sisse või laadi leht uuesti ja mängi edasi samas brauseris, siis jõuab seis jälle kontole.', 'Logi sisse ja mängi edasi samas brauseris, siis jõuab seis jälle kontole.'),
]
EN = [
    ('Saving to your Claude account.', 'Saving to your account.'),
    ('where you are signed in to Claude.', 'where you are signed in.'),
    ('To save to your account you must be signed in to Claude and the page owner must give you Contributor access.', 'Sign in to find the same hero on every device.'),
    ('Sign in to Claude or reload the page and keep playing in the same browser,', 'Sign in and keep playing in the same browser,'),
]
for p, paarid in [('/liides-konto.js', ET), ('/en/liides-konto.js', EN)]:
    s = open(sys.argv[1] + p, encoding='utf-8').read()
    for a, b in paarid:
        if s.count(a) != 1: sys.exit(p + ': lauset ei ole või on mitu: ' + a)
        s = s.replace(a, b)
    if 'Claude' in s: sys.exit('Failis ' + p + ' on uus lause Claude’i kohta')
    open(sys.argv[1] + p, 'w', encoding='utf-8').write(s)
# Mängu versioonides 1.6-1.9 on kotis pööratava kangelase alus sama nimega (.tr-alus) mis arvuti alumine riba ja rikub selle: joon üle riba, põike laengud ja uue asja märk ümmargused.
# Kui viga on mängus parandatud, ei leia see midagi ja ei muuda midagi.
import re
p = sys.argv[1] + '/liides.css.js'; s = open(p, encoding='utf-8').read(); alus = s.find('\n.tr-alus{position:absolute;')
if alus >= 0:
    s, n = re.subn(r'(?m)^\.tr-alus(?=(::after| i|( i::before))?\{(content:|position:absolute))', '.tr-lava .tr-alus', s)
    if n != 4: sys.exit('liides.css.js: aluse reegleid leiti %d, mitte 4' % n)
    open(p, 'w', encoding='utf-8').write(s)
# Suurel ekraanil on liides suurendatud, aga versioonis 1.46 arvestas DEMO akna pilt suurendamata akna kõrgust ja Tagasi nupp jäi ekraani alt välja.
v = '.tr-teeser{flex:none;width:min(100%,720px,calc((100vh - 370px)*1.778));min-width:min(100%,300px)}'
if v in s and '100cqh' not in s:
    s = s.replace(v, v + '\n.tr .tr-demokaart{container-type:size;justify-content:safe center;overflow-y:auto}\n@supports (width:1cqh){.tr:not(.madal) .tr-demokaart .tr-teeser{width:min(100%,720px,calc((100cqh - 264px - 120px*var(--ts,1))*1.778))}}')
    open(p, 'w', encoding='utf-8').write(s)
P
echo "Toodud: $(git -C "$1" log -1 --format='%h %s')"
