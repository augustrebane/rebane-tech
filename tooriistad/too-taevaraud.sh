#!/bin/bash
# Toob Taevaraua uue versiooni mängu repost siia:  tooriistad/too-taevaraud.sh /tee/Gaming
# Kopeerib failid ja vahetab ainult konto laused, sest siin ei ole Claude'i kontot, vaid rebane.tech-i oma.
set -euo pipefail
siia="$(cd "$(dirname "$0")/.." && pwd)/taevaraud"; sealt="$1/demo"
[ -f "$sealt/js/f6-taevaraud.js" ] || { echo "Mängu ei leidnud: $sealt"; exit 1; }
rm -rf "$siia/rpg"; mkdir -p "$siia/js"; cp "$sealt/js/f6-taevaraud.js" "$siia/js/"; cp -r "$sealt/rpg" "$siia/rpg"; rm -rf "$siia/rpg/liides-naidis.js" "$siia/rpg/en/liides-naidis.js" "$siia/rpg/kunst/__pycache__"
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
P
echo "Toodud: $(git -C "$1" log -1 --format='%h %s')"
