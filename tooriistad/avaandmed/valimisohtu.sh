#!/usr/bin/env bash
# Valimisnädala kiire uuendus: iga mõne minuti järel küsib valimisteenistuselt osaluse ja loetud jaoskondade arvu ning paneb muutunud failid harule „avaandmed“.
# Kasutus: valimisohtu.sh <mitu minutit> [<vahe sekundites>]   keskkonnast: HOIDLA (giti aadress), PAIS (sisselogimise päis), PAEV (proovimiseks)
set -u
siin=$(cd "$(dirname "$0")" && pwd); vahe=${2:-180}; lopp=$(( $(date +%s) + ${1:-55} * 60 )); K=$(mktemp -d); trap 'rm -rf "$K"' EXIT
case "${PAEV:-$(TZ=Europe/Tallinn date +%F)}" in 2027-03-0[1-8]) ;; *) echo 'Valimisnädalat praegu ei ole.'; exit 0 ;; esac
P=(); [ -n "${PAIS:-}" ] && P=(-c "http.extraheader=$PAIS"); g() { git -C "$K" ${P[@]+"${P[@]}"} "$@"; }
g init -q; g config user.name 'github-actions[bot]'; g config user.email '41898282+github-actions[bot]@users.noreply.github.com'; g remote add origin "$HOIDLA"
while :; do
  if g fetch -q --depth 1 origin avaandmed && g checkout -q -f -B avaandmed FETCH_HEAD; then
    python3 -B -c 'import sys; sys.path.insert(0, sys.argv[1]); import valimine as V; V.koik(sys.argv[2], V.KIIRED)' "$siin" "$K" || echo 'Kõik arvud ei tulnud, küsin varsti uuesti.'
    g add -- '*.json'
    if g diff --cached --quiet; then echo "$(date -u +%T) muutusi ei ole"
    elif g commit -q -m "Valimiste seis $(date -u +'%F %H:%M')" && g push -q origin HEAD:avaandmed; then echo "$(date -u +%T) uued arvud on väljas"
    else echo "$(date -u +%T) haru muutus vahepeal, proovin järgmisel ringil"; fi      # avaandmed.yml kirjutab haru aeg-ajalt tervikuna üle
  else echo "$(date -u +%T) haru ei saanud kätte"; fi
  [ $(( $(date +%s) + vahe )) -lt "$lopp" ] || break
  sleep "$vahe"
done
