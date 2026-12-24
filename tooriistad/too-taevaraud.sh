#!/bin/bash
# Toob Taevaraua uue versiooni mängu repost siia:  tooriistad/too-taevaraud.sh /tee/Gaming
# Kopeerib failid ja vahetab ainult konto laused, sest siin ei ole Claude'i kontot, vaid rebane.tech-i oma.
set -euo pipefail
siia="$(cd "$(dirname "$0")/.." && pwd)/taevaraud"; sealt="$1/demo"
[ -f "$sealt/js/f6-taevaraud.js" ] || { echo "Mängu ei leidnud: $sealt"; exit 1; }
rm -rf "$siia/rpg"; mkdir -p "$siia/js"; cp "$sealt/js/f6-taevaraud.js" "$siia/js/"; cp -r "$sealt/rpg" "$siia/rpg"; rm -rf "$siia/rpg/liides-naidis.js" "$siia/rpg/en/liides-naidis.js" "$siia/rpg/kunst/__pycache__"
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
# Koos mängimine: siin on vaja kontot, omaniku luba ei ole
KOOS = [("'Logi sisse. Kui oled juba sees, küsi lehe omanikult õigust kaasa teha.'", "'Selleks on vaja kontot. Logi avalehel sisse või tee konto ja proovi uuesti.'")]
KOOS_EN = [("'Sign in. If you already are, ask the page owner for permission to take part.'", "'You need an account for this. Sign in or create one on the home screen, then try again.'")]
for p, paarid in [('/liides-konto.js', ET), ('/en/liides-konto.js', EN), ('/liides-koos.js', KOOS), ('/en/liides-koos.js', KOOS_EN)]:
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
P
echo "Toodud: $(git -C "$1" log -1 --format='%h %s')"
