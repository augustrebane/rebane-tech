#!/bin/bash
# Toob Taevaraua uue versiooni mängu repost siia:  tooriistad/too-taevaraud.sh /tee/Gaming
# Kopeerib failid ja vahetab ainult konto laused, sest siin ei ole Claude'i kontot, vaid rebane.tech-i oma.
set -euo pipefail
siia="$(cd "$(dirname "$0")/.." && pwd)/taevaraud"; sealt="$1/demo"
[ -f "$sealt/js/f6-taevaraud.js" ] || { echo "Mängu ei leidnud: $sealt"; exit 1; }
rm -rf "$siia/rpg"; mkdir -p "$siia/js"; cp "$sealt/js/f6-taevaraud.js" "$siia/js/"; cp -r "$sealt/rpg" "$siia/rpg"; rm -rf "$siia/rpg/liides-naidis.js" "$siia/rpg/kunst/__pycache__"
python3 - "$siia/rpg/liides-konto.js" <<'P'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
for a, b in [
    ('Salvestub sinu Claude’i kontole.', 'Salvestub sinu kontole.'),
    ('kus oled Claude’i sisse logitud', 'kus oled sisse logitud'),
    ('Kontole salvestamiseks pead olema Claude’i sisse logitud ja lehe omanik peab andma sulle kaasalööja õiguse (Contributor).', 'Kui logid sisse, leiad sama kangelase igast seadmest.'),
]:
    if s.count(a) != 1: sys.exit('Lauset ei ole või on mitu: ' + a)
    s = s.replace(a, b)
if 'Claude’i' in s: sys.exit('Failis liides-konto.js on uus lause Claude’i kohta')
open(p, 'w', encoding='utf-8').write(s)
P
echo "Toodud: $(git -C "$1" log -1 --format='%h %s')"
