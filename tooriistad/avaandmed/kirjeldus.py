"""Ingliskeelne lühikirjeldus eesti keelde, kui Vikiandmetes eestikeelset ei ole. Tundmatu sõna korral tuleb vastuseks None."""
import re

# Ametid ja nimetused
AMET = {
    'orientalist': 'orientalist', 'journalist': 'ajakirjanik', 'human rights activist': 'inimõiguslane', 'politician': 'poliitik', 'public figure': 'ühiskonnategelane',
    'documentary director': 'dokumentaalfilmide režissöör', 'military personnel': 'sõjaväelane', 'composer': 'helilooja', 'prime minister': 'peaminister',
    'choreographer': 'koreograaf', 'dancer': 'tantsija', 'poet': 'luuletaja', 'writer': 'kirjanik', 'musician': 'muusik', 'biologist': 'bioloog', 'conductor': 'dirigent',
    'ufologist': 'ufoloog', 'folklorist': 'folklorist', 'philologist': 'filoloog', 'basketball player': 'korvpallur', 'civil servant': 'riigiametnik',
    'legal historian': 'õigusajaloolane', 'chemist': 'keemik', 'philosopher': 'filosoof', 'physicist': 'füüsik', 'entrepreneur': 'ettevõtja', 'linguist': 'keeleteadlane',
    'professional gamer': 'elukutseline videomängija', 'diplomat': 'diplomaat', 'forester': 'metsamees', 'fashion model': 'modell', 'model': 'modell',
    'rally driver': 'rallisõitja', 'clergyman': 'vaimulik', 'missionary': 'misjonär', 'general': 'kindral', 'football player': 'jalgpallur',
    'astrophysicist': 'astrofüüsik', 'singer': 'laulja', 'songwriter': 'laulukirjutaja', 'ice hockey player': 'jäähokimängija', 'archaeologist': 'arheoloog',
    'painter': 'maalikunstnik', 'professional Dota 2 player': 'elukutseline Dota 2 mängija', 'literary critic': 'kirjanduskriitik', 'actress': 'näitleja',
    'violinist': 'viiuldaja', 'racing driver': 'autovõidusõitja', 'historian': 'ajaloolane', 'translator': 'tõlkija', 'music pedagogue': 'muusikapedagoog',
    'programmer': 'programmeerija', 'software developer': 'tarkvaraarendaja', 'biathlete': 'laskesuusataja', 'businessman': 'ettevõtja', 'Esperantist': 'esperantist',
    'theatre director': 'teatrilavastaja', 'banker': 'pankur', 'psychologist': 'psühholoog', 'theologian': 'teoloog', 'numismatist': 'numismaatik',
    'activist': 'aktivist', 'chess player': 'maletaja', 'poker player': 'pokkerimängija', 'priest': 'preester', 'aviator': 'lendur', 'artist': 'kunstnik',
    'screenwriter': 'stsenarist', 'road bicycle racer': 'maanteerattur', 'judge': 'kohtunik', 'university teacher': 'õppejõud', 'revolutionary': 'revolutsionäär',
    'film': None, 'teacher': 'õpetaja', 'sprinter': 'sprinter', 'film director': 'filmirežissöör', 'cinematographer': 'operaator', 'ambassador': 'suursaadik',
    'cleric': 'vaimulik', 'bishop': 'piiskop', 'lawyer': 'jurist', 'printmaker': 'graafik'}

# Terved kirjeldused
TERVE = {
    'Baltic German orientalist': 'baltisaksa orientalist',
    'Baltic German journalist, human rights activist and politician': 'baltisaksa ajakirjanik, inimõiguslane ja poliitik',
    'Estonian Ingrian public figure and journalist': 'ingerisoomlastest ühiskonnategelane ja ajakirjanik',
    'President of Austria since 2017': 'Austria president alates 2017. aastast', 'Estonian and Soviet politician': 'Eesti ja Nõukogude Liidu poliitik',
    'Finnish-Estonian ice hockey player': 'Soome ja Eesti jäähokimängija', 'Estonian-American actor': 'Eesti päritolu Ameerika näitleja',
    'Estonian folklorist, philologist, and First Lady of Estonia': 'folklorist, filoloog ja Eesti presidendi abikaasa',
    'Estonian Soviet politician': 'Nõukogude Eesti poliitik', 'Orthodox priest and martyr': 'õigeusu preester ja märter',
    'American actress of Estonian origin': 'Eesti päritolu Ameerika näitleja', 'Estonian model, Miss Universe 2012 contestant': 'modell, Miss Universum 2012 võistleja',
    'Baltic German painter and writer': 'baltisaksa maalikunstnik ja kirjanik', 'American entrepreneur and venture capitalist': 'Ameerika ettevõtja ja riskiinvestor',
    'Estonian-Canadian film maker, author, magazine editor and activist': 'Eesti-Kanada filmitegija, kirjanik, ajakirja toimetaja ja aktivist',
    'Finnish academic and writer': 'Soome teadlane ja kirjanik', 'actor, tap dancer residing in Estonia': 'näitleja ja stepptantsija, elab Eestis',
    'Russian military personnel': 'Vene sõjaväelane', 'Russian drama teacher': 'Vene teatripedagoog', 'Baltic German politician': 'baltisaksa poliitik',
    'American-Estonian neuroscientist': 'Ameerika ja Eesti neuroteadlane', 'Russian entrepreneur and politician': 'Vene ettevõtja ja poliitik',
    'Scottish-Estonian actor': 'Šoti ja Eesti näitleja', 'Estonian-Australian paleontologist and geologist': 'Eesti-Austraalia paleontoloog ja geoloog',
    'Estonian soldier allied with the Soviet Union': 'Nõukogude Liidu poolel võidelnud sõjaväelane',
    'Russian philologist and writer living in Tartu, Estonia': 'Vene filoloog ja kirjanik, elab Tartus', 'Russian-Estonian philosopher': 'Vene ja Eesti filosoof',
    'Estonian bishop and the first Orthodox saint of Estonian ethnicity': 'piiskop ja esimene eestlasest õigeusu pühak', 'Estonian-Swiss rapper': 'Eesti-Šveitsi räppar',
    'Baltic German military personnel': 'baltisaksa sõjaväelane', 'Estonian itinerant and thief': 'rändur ja varas',
    'Estonian film and theatre actor': 'filmi- ja teatrinäitleja', 'Estonian-German beauty pageant titleholder': 'Eesti-Saksa iludusvõistluse võitja',
    'Estonian NKVD officer': 'NKVD ohvitser', 'Russian-Estonian figure skater': 'Vene ja Eesti iluuisutaja', 'Estonian Buddhism monk': 'budistlik munk',
    'Orthodox clergyman working in Estonia': 'Eestis töötav õigeusu vaimulik', 'French Roman Catholic bishop': 'Prantsuse katoliku piiskop',
    'Russian linguist': 'Vene keeleteadlane', 'Estonian anti-communist': 'kommunismivastane võitleja',
    'Estonian-Russian pair skater': 'Eesti ja Vene paarissõitja iluuisutamises', 'Estonian orthodox clergyman': 'õigeusu vaimulik',
    'German archbishop, Servant of God': 'Saksa peapiiskop', 'Eastern Orthodox theologian': 'õigeusu teoloog',
    'Estonian translator, Esperantist': 'tõlkija ja esperantist', 'Estonian historian, numismatist': 'ajaloolane ja numismaatik'}


def eesti(e):
    if e in TERVE:
        return TERVE[e]
    if not e.startswith('Estonian '):
        return None
    o = ''
    for i, x in enumerate(re.split(r'( and |, )', e[9:])):
        if i % 2:
            o += ' ja ' if x == ' and ' else ', '
        elif x in AMET:
            o += AMET[x]
        else:
            return None
    return o
