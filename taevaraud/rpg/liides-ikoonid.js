'use strict';
/* Taevaraud, liides: ikoonid. Väikesed märgid nuppudele (SVG), esemete ja oskuste pildid.
   Esemepilt tuleb pakist `ikoonid*` (nimi: R.loot.ikoon(e)), oskusepilt pakist `oskusikoonid` (nimi: oskuse id); normaalkaardiga pilt valgustatakse siin.
   Kui pilti ei ole, joonistatakse lihtne siluett samast valgusest. */
(function (G) {
const R = G.RPG = G.RPG || {}, U = R.liides = R.liides || {};

/* ---------- Märgid 24 × 24. Algus „j" = joontega, muidu täidetud ---------- */
const IK = U.IK = {
  rist: 'jM6 6l12 12M18 6L6 18', pluss: 'jM12 5v14M5 12h14', miinus: 'jM5 12h14', linnuke: 'jM5 13l5 5L20 7', vasak: 'jM15 5l-7 7 7 7', parem: 'jM9 5l7 7-7 7', alla: 'jM5 9l7 7 7-7', veel: 'M4.500 9.300l2.700 2.700-2.700 2.700L1.800 12zM12 9.300l2.700 2.700-2.700 2.700L9.300 12zM19.500 9.300l2.700 2.700-2.700 2.700-2.700-2.700z',
  kott: 'M9 7c-1-2-2-3-3-4l3 1 1.500-1.500L12 4l1.500-1.500L15 4l3-1c-1 1-2 2-3 4zM8.500 8.200h7c3 2.300 5 5.600 5 8.800 0 3.300-2.700 4.500-8.500 4.500S3.500 20.300 3.500 17c0-3.200 2-6.500 5-8.800zM12 11l-2.600 3.200L12 17.400l2.600-3.200z',
  leht: 'M12 2.500c2.500 0 4.200 1.900 4.200 4.600 0 2.900-1.800 5.200-4.200 5.200S7.800 10 7.800 7.100c0-2.700 1.700-4.600 4.200-4.600zM3.500 21.500c0-5 2-7.200 5.200-8.300L12 16.400l3.300-3.200c3.200 1.100 5.200 3.300 5.200 8.300z',
  oskused: 'M12 1.500l1.700 5.300 4.900-2.700-2.700 4.900L21.200 12l-5.300 3 2.700 4.900-4.900-2.700L12 22.500l-1.700-5.300-4.900 2.700L8.100 15l-5.300-3 5.300-3-2.700-4.900 4.900 2.700z',
  kaart: 'M3 5.500l5.500-2v15L3 20.500zM10 3.500l4.500 2v15l-4.500-2zM16 5.500l5-2v15l-5 2z',
  raamat: 'M4 4.500C6.500 3 9.500 3 11.300 4.600v15.300C9.300 18.600 6.500 18.600 4 20zM20 4.500C17.500 3 14.500 3 12.700 4.600v15.300c2-1.300 4.800-1.300 7.300.1zM6 8.200c1.200-.4 2.200-.4 3.400 0V9.600c-1.200-.4-2.200-.4-3.400 0z',
  menyy: 'M13.600 2l.6 2.700 1.700.7 2.300-1.500 2.200 2.200-1.500 2.300.7 1.700 2.700.6v3.100l-2.700.6-.7 1.700 1.500 2.300-2.200 2.200-2.300-1.500-1.700.7-.6 2.700h-3.100l-.6-2.700-1.700-.7-2.300 1.500-2.200-2.200 1.500-2.300-.7-1.700-2.700-.6v-3.100l2.700-.6.7-1.700-1.500-2.300 2.200-2.200 2.300 1.500 1.700-.7.600-2.700zM12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  koju: 'M12 2.400L1.800 11.300l1.700 2L5.200 11.900V21.500h5.300V15.300h3v6.200h5.300v-9.600l1.700 1.400 1.700-2-3.400-3V4h-2.900v1.700z', nael: 'M6.200 2.500h11.600v3.200h-3.600v8.900L12 22l-2.200-7.400V5.700H6.200zM3.300 12.200l3.600-3.500v2.300h1.400v2.500H6.900v2.300zM20.700 12.200l-3.600-3.500v2.300h-1.400v2.500h1.400v2.300z',
  kasi: 'M8.200 12V5.200c0-1.800 2.300-1.800 2.300 0V10h.6V3.600c0-1.800 2.400-1.800 2.400 0V10h.6V4.600c0-1.700 2.300-1.700 2.300 0v6.200h.5V7.300c0-1.600 2.100-1.600 2.100 0V15c0 4.300-2.500 7-6.300 7-3.300 0-4.900-1.300-6.400-4.200L3.700 13c-.8-1.600 1.100-2.700 2.200-1.400z',
  koos: 'M8.200 3.200a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM16.600 5a2.900 2.900 0 1 1 0 5.800 2.900 2.900 0 0 1 0-5.800zM1.500 20.500c0-5.300 2.600-8.300 6.700-8.300s6.700 3 6.700 8.300zM16.600 12.600c3.600 0 5.900 2.700 5.900 7.200h-6c-.1-2.700-.9-5-2.300-6.600.7-.4 1.500-.6 2.400-.6z',
  jutt: 'M12 3c5.500 0 9.500 3.200 9.500 7.600S17.500 18 12 18c-.9 0-1.800-.1-2.700-.3L4.500 21l.9-5C3.700 14.700 2.500 12.800 2.500 10.600 2.500 6.200 6.500 3 12 3zM7.500 9.200v2.200h9V9.200z',
  kiri: 'M6 2.500h9l4 4v15H6zM8.500 9v1.600h7.500V9zM8.500 12.600v1.600h7.500v-1.600zM8.500 16.200v1.600h5v-1.600z',
  kirst: 'M4 10c0-4 2-6 8-6s8 2 8 6v1.500H14V10h-4v1.500H4zM4 13h6v2.500h4V13h6v7H4z', uks: 'M6 21.500V6.500C6 3.500 8.500 2 12 2s6 1.500 6 4.500v15zM14.500 12a1.300 1.300 0 1 0 .01 0z',
  poige: 'M2 9h9c2 0 2-2.800.2-2.800-.9 0-1.400.6-1.500 1.300H7.300C7.500 5.200 9 3.700 11.200 3.700c4.600 0 4.600 7.300-.2 7.300H2zM2 13h14.500c5.200 0 5 7.500.3 7.500-2.300 0-3.800-1.500-4-3.700h2.400c.1.800.700 1.300 1.500 1.300 1.900 0 2-2.900-.2-2.900H2zM14.500 9.500c.2-2.200 1.600-3.600 3.700-3.600 3.700 0 4 5.500.3 5.900h-3.700V10h3c1.200 0 1.300-1.900.2-1.900-.6 0-.9.400-1 .900z',
  elu: 'M9.500 2h5v2l-1 .7V8c3.300.8 5.500 3.500 5.500 6.900 0 4-3 7.100-7 7.100s-7-3.100-7-7.100C5 11.500 7.200 8.800 10.500 8V4.700l-1-.7zM12 11.300l-1.400 1.900c-1 1.500-1.600 2.500-1.600 3.500 0 1.700 1.300 3 3 3s3-1.300 3-3c0-1-.6-2-1.600-3.500z',
  vagi: 'M9.500 2h5v2l-1 .7V8c3.300.8 5.500 3.500 5.500 6.900 0 4-3 7.100-7 7.100s-7-3.100-7-7.100C5 11.500 7.200 8.800 10.500 8V4.700l-1-.7zM12 11l-1 2.800-2.800 1 2.800 1 1 2.800 1-2.800 2.800-1-2.800-1z',
  taaler: 'M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19zm0 2.200a7.300 7.300 0 1 1 0 14.600 7.300 7.300 0 0 1 0-14.600zM12 7l-1.200 3.300-3.300 1.200 3.300 1.200L12 16l1.200-3.300 3.300-1.200-3.300-1.200z',
  haamer: 'M4 4h11l3.500 3.500V10H15v-.5h-2V21.500h-3.500V9.500H6L4 8z', leek: 'M12 1.500c.8 3.500 5.800 6 5.800 12 0 4.500-2.600 8-5.800 8s-5.800-3-5.800-7c0-2.800 1.600-4.500 2.600-6.300.4 1.600 1 2.400 1.900 3 .3-3.500-.5-6.500 1.300-9.700z',
  vardad: 'jM4 20L17 7M20 20L7 7M17 7a1.600 1.600 0 1 0 2-2 1.600 1.600 0 1 0-2 2M7 7a1.600 1.600 0 1 1-2-2 1.600 1.600 0 1 1 2 2', auk: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4a5 5 0 1 1 0 10 5 5 0 0 1 0-10z', long: 'M12 3.500A8.500 8.500 0 1 0 17 19l4 2.500.8-1.600-3.300-2.200A8.500 8.500 0 0 0 12 3.500zM6.500 9.500c3-2.500 7.500-2.700 11-.5l-.6 1.400c-3-1.800-6.700-1.700-9.300.3zM5.200 13c3.800-2.500 9-2.500 13.200.2l-.7 1.300c-3.700-2.300-8.300-2.400-11.700-.1zM7.500 17c2.800-1.500 5.800-1.600 8.500-.3l-.8 1.300c-2.100-.9-4.500-.8-6.600.3z',
  kild: 'M12 1.500l4.500 6-1.500 6.500 3 3-6 5.500-6-5.500 2-4.500L6 8.500zM11.500 6L9 9.200l1.800 3.800-1.600 3.600 2.800 2.700 2-2.800-1.700-3.200 1.400-4z', hing: 'M12 2.500c4 0 6.500 3 6.500 7.500V21l-2.600-2-1.900 2-2-2-2 2-1.900-2-2.600 2V10C5.500 5.500 8 2.500 12 2.500zM9.500 8.500a1.300 1.600 0 1 0 .01 0zM14.500 8.500a1.300 1.600 0 1 0 .01 0z',
  raud: 'M6.500 7h11l3.500 9.500H3zM8.300 9.300L7 14.200h10l-1.300-4.900z', lukk: 'M7 10V7.500C7 4.500 9 2.500 12 2.500s5 2 5 5V10h2v11.500H5V10zm2.500 0h5V7.600C14.500 6 13.500 5 12 5S9.500 6 9.500 7.600zM12 13.500a1.500 1.500 0 0 0-.8 2.800V18.500h1.600v-2.200a1.500 1.500 0 0 0-.8-2.800z',
  eemal: 'M6 4.500h4v15H6zM14 4.500h4v15h-4z', katkes: 'jM2.500 9.500c5.500-5 13.500-5 19 0M6 13.300c3.500-3.200 8.500-3.200 12 0M9.600 17c1.400-1.200 3.400-1.200 4.800 0M4.500 3.500l15 17',
  silm: 'M12 5c5 0 8.500 3.500 10.500 7-2 3.500-5.500 7-10.500 7S3.500 15.500 1.500 12C3.500 8.500 7 5 12 5zm0 2.800a4.200 4.200 0 1 0 0 8.400 4.200 4.200 0 0 0 0-8.400zm0 2.200a2 2 0 1 1 0 4 2 2 0 0 1 0-4z', prygi: 'M9 2.500h6l1 2h4.500V7h-17V4.500H8zM5 8.500h14l-1.200 13H6.200z', korrasta: 'jM4 6h16M4 12h11M4 18h6M18 14v6M15 17.500l3 3 3-3',
  kolju: 'M12 2.500c5.300 0 9 3.600 9 8.300 0 3-1.500 5.200-3.800 6.500V21h-2.500v-2h-1.500v2h-2.400v-2H9.300v2H6.800v-3.700C4.500 16 3 13.800 3 10.800c0-4.700 3.700-8.300 9-8.300zM8.300 9.200a2.200 2.200 0 1 0 .01 0zM15.700 9.200a2.200 2.200 0 1 0 .01 0zM12 13.500l-1.300 2.500h2.600z',
  maja: 'M12 2.500L1.800 11.500h3V21h5v-6h4.400v6h5v-9.500h3z', lipp: 'M5 2.500h2v19H5zM8 3.500c3-1.500 5 1.500 11 0v9.500c-6 1.500-8-1.500-11 0z', kaal: 'M11 3h2v2.300l6.500 1.500L23 14.500c0 2-1.700 3-3.800 3s-3.800-1-3.800-3l2.700-6L13 7.300V19h4v2.500H7V19h4V7.300L5.900 8.500l2.700 6c0 2-1.700 3-3.800 3S1 16.500 1 14.500L4.500 6.800 11 5.300z',
  sein: 'M4 3h16v18H4zM6.500 6v4h4.700V6zM12.800 6v4h4.700V6zM6.500 12.500v5.800h4.700v-5.800zM12.800 12.500v5.800h4.700v-5.800z', ratas: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1.200 2.500a7.600 7.600 0 0 1 6.300 6.300h-4.200a3.500 3.500 0 0 0-2.100-2.100zm-2.400 0v4.200a3.500 3.500 0 0 0-2.100 2.100H4.500a7.600 7.600 0 0 1 6.300-6.300zM4.500 13.200h4.200a3.500 3.500 0 0 0 2.100 2.100v4.200a7.600 7.600 0 0 1-6.300-6.300zm8.700 6.300v-4.200a3.500 3.500 0 0 0 2.100-2.100h4.200a7.600 7.600 0 0 1-6.300 6.300z',
  kell: 'M12 2c1 0 1.600.7 1.600 1.600 3 .9 4.200 3.400 4.200 6.700 0 4 1 5.600 2.700 7.200H3.500c1.700-1.600 2.700-3.200 2.700-7.200 0-3.300 1.200-5.800 4.200-6.700C10.400 2.700 11 2 12 2zM9.500 19h5c0 1.700-1 2.800-2.500 2.800S9.500 20.700 9.500 19z', valju: 'M4 3h9v2.500H6.500v13H13V21H4zM15 7l6 5-6 5v-3.500H9v-3h6z', heli: 'M3 9h4l6-5v16l-6-5H3zM15.500 8c2.500 2 2.500 6 0 8zM18 5c5 3.500 5 10.500 0 14l-1.200-1.700c3.600-2.500 3.600-8 0-10.600z',
  st_uim: 'M12 3l1.500 4.300 4.500.1-3.600 2.800 1.300 4.300L12 12l-3.700 2.500 1.300-4.300L6 7.400l4.500-.1zM4.500 15l.8 2.200 2.400.1-1.900 1.500.700 2.200-2-1.300-2 1.300.7-2.200-1.900-1.500 2.400-.1zM19.500 15l.8 2.200 2.400.1-1.900 1.500.700 2.200-2-1.300-2 1.300.7-2.200-1.900-1.500 2.400-.1z', st_aegl: 'M6 2.500h12V5c0 3-2 5-4.500 7 2.500 2 4.500 4 4.500 7v2.500H6V19c0-3 2-5 4.500-7C8 10 6 8 6 5zM8.500 5c.2 1.600 1.500 3 3.500 4.500 2-1.500 3.300-2.900 3.500-4.500z',
  poora: 'jM3 11c0-3 4-5 9-5s9 2 9 5-4 5-9 5M14.500 12.800L11.300 16l3.200 3.200',
  st_jaat: 'jM12 2v20M3.500 7l17 10M20.500 7l-17 10M12 6l-2.500-2M12 6l2.500-2M12 18l-2.500 2M12 18l2.500 2', st_veri: 'M12 2c1.200 4 6.200 7.300 6.200 13 0 4-2.700 7-6.200 7s-6.200-3-6.200-7C5.800 9.300 10.800 6 12 2z', st_hirm: 'M12 2.500c5 0 8.500 4 8.500 9.500s-3.500 9.500-8.500 9.500S3.500 17.500 3.500 12 7 2.500 12 2.500zM8.500 8a1.700 2.200 0 1 0 .01 0zM15.500 8a1.700 2.200 0 1 0 .01 0zM12 14c-2 0-3 1.500-3 4h6c0-2.500-1-4-3-4z', st_nork: 'M5 2.500l6 6-1.200 3.200L3 5zM12.700 10.200l2.400 2.400-1.600 3.800-3.400-3.400zM15 15.500l1.800-1.800 1.500 1.500-1 1 3.700 3.700-1.600 1.600-3.700-3.700-1 1-1.500-1.500z', st_kinni: 'M8 3a5 5 0 0 1 4 8l1.500 1.500a5 5 0 1 1-1.800 1.800L10.200 12.800A5 5 0 1 1 8 3zm0 2.300a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400zM16 12.800a2.700 2.700 0 1 0 0 5.400 2.700 2.700 0 0 0 0-5.400z', st_puhver: 'M12 2.500l8 8h-4.500v10h-7v-10H4z', st_halb: 'M12 21.500l-8-8h4.500v-10h7v10H20z',
  /* relvad (ründenupp) */
  koot: 'M3.500 21L15 9.500l1.300 1.300L4.800 22.300zM15.700 6.700l2.500 2.500-1 1-2.500-2.500zM17 7.300l3.700-5.600 2.200 1.500-3.900 5.600z', vikat: 'M20.500 22L10.200 6.200l1.400-.9L22 21zM11.700 3.800C7.500 1.800 3 4.500 1.500 10.500c3-4.300 6.300-5 10-3.300l1.700-.5z', kirves: 'M4.300 21.500L14 9.200l1.800 1.400L6 23zM12.400 7.400c1-3.400 3.400-5.500 6.300-5.900 2.300 2.500 3.300 5.900 2.800 9.700-2.600-1.300-5-1.500-7.200-.4z', mook: 'M21.500 2.500l-1 4.500L10 17.500l-3.500-3.500L17 3.500zM5 13.500l5.500 5.500-1.300 1.300-1.900-1.900-3 3-1.700-1.700 3-3-1.900-1.900z', nuga: 'M21 3c.5 5-3 9.500-9 13l-3.500-3.500zM7.500 13.500l3 3-1 1-1-1-4 4L3 19l4-4-1-1z', sirp: 'M13 3c6 .5 9 4.500 8.500 9.500-.4 4-3.500 7-7.500 7.500l-.5-1.500c3-.8 5-3 5-6.200C18.500 8.500 16.500 5.500 13 3zM12.800 17.300l1.700 3-6.800 2.200-1-2z',
  vibu: 'M4.500 2.500c9-.5 17 7.500 17 17l-1.800.5C19 12 12 5 4 4.300zM4.300 4.500l1-.9 15 15-.9 1zM3 21l8.500-8.500 1 1L4 22zM13.500 8.500l2-.5.5-.5V9.500l-1.200 1.200z', amb: 'M3 9.500C7 4 14 2 20.500 3.500l-.3 1.700C14.500 4.200 8.500 6 4.700 10.500zM19 5l1.200 1.200L6.500 20l-2.700 1.500L3 20.700 4.500 18zM5.500 9.500l9 9-1 1-9-9z', pyss: 'M2 17.500L18.500 4l1 1.200L9 14.500l.8 1.500-2 1.500-1.300-1L3.500 21H1.800zM19.500 3.200l1.300-1 1 1.200-1.300 1z', sau: 'M4 21.500L14.500 9l1.500 1.200L5.500 22.700zM17.500 2a4.500 4.500 0 1 0 .01 0zM17.500 4a2.500 2.500 0 1 1-.01 0z', rusikas: 'M5 9.500c0-1.300 1-2 2.200-2V6.300C7.200 4.900 9.500 4.700 10 6c.5-1.500 3-1.500 3.200 0 .6-1.200 3-1 3 .6.700-.8 2.800-.5 2.800 1.200v5.700c0 3.500-2 5.500-3.500 6.500V22h-7v-2.500C6.500 18 5 15 5 12z'
};
U.svg = (n, kl) => { const p = IK[n] || IK.silm, j = p[0] === 'j'; return '<svg class="tr-i' + (j ? ' j' : '') + (kl ? ' ' + kl : '') + '" viewBox="0 0 24 24" aria-hidden="true"><path ' + (j ? '' : 'fill-rule="evenodd" ') + 'd="' + (j ? p.slice(1) : p) + '"/></svg>'; };
/* Keelte lipud keelevaliku nuppudele: Eesti ja Suurbritannia, sama mõõt (11 : 7) */
const LIPUD = { et: '<path fill="#0072ce" d="M0 0h66v14H0z"/><path fill="#0b0b0b" d="M0 14h66v14H0z"/><path fill="#fff" d="M0 28h66v14H0z"/>', en: '<path fill="#012169" d="M0 0h66v42H0z"/><path stroke="#fff" stroke-width="8.4" d="M0 0l66 42M66 0L0 42"/><path fill="#c8102e" d="M0 0l33 21v3.3L0 3.3zM66 42L33 21v-3.3l33 21zM0 42h5.200L33 24.300V21zM66 0h-5.200L33 17.700V21z"/><path stroke="#fff" stroke-width="14" d="M33 0v42M0 21h66"/><path stroke="#c8102e" stroke-width="8.4" d="M33 0v42M0 21h66"/>' };
U.lipp = k => { const d = document.createElement('div'); d.innerHTML = '<svg class="tr-lipp" viewBox="0 0 66 42" aria-hidden="true">' + (LIPUD[k] || '') + '</svg>'; return d.firstChild; };
U.ik = (n, kl) => { const d = document.createElement('div'); d.innerHTML = U.svg(n, kl); return d.firstChild; };
U.RELVAIK = { koot: 'koot', vikat: 'vikat', kirves: 'kirves', mook: 'mook', nuga: 'nuga', sirp: 'sirp', vibu: 'vibu', amb: 'amb', pyss: 'pyss', sau: 'sau', kasi: 'rusikas' };

/* ---------- Siluetid: [materjal, SVG tee, paksus]. Ruut 100 × 100 (kõrged esemed 100 × 150 või 50 × 150). ---------- */
const MAT = { raud: [122, 124, 132, .5], tume: [62, 62, 68, .42], puit: [116, 80, 50, .1], puit2: [82, 56, 36, .1], nahk: [104, 66, 40, .14], nahk2: [70, 46, 32, .14], linane: [176, 160, 130, .03], vatt: [92, 92, 94, .02], punane: [140, 46, 36, .04], sinine: [54, 78, 116, .04], hobe: [178, 180, 186, .7], vask: [176, 112, 62, .5], kuld: [206, 160, 70, .6], luu: [190, 178, 150, .12], leht: [204, 186, 146, .04], klaas: [150, 40, 32, .8], klaas2: [50, 84, 150, .8], valgus: [255, 190, 100, .1], must: [40, 36, 36, .1] };
const ring = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`, kast = (x, y, w, q) => `M${x} ${y}h${w}v${q}h${-w}z`;
const S = {
  koot: [100, 150, [['puit', 'M22 146L58 46l8 3-36 100z', 5], ['nahk', 'M58 48c-2-10 6-18 14-14l4 8-10 12z', 5], ['puit2', 'M72 36L84 4c10-2 14 6 12 12L82 44c-6 4-12-2-10-8z', 7], ['tume', 'M79 16l15 6-2 5-15-6zM74 30l12 5-2 5-12-5z', 7]]],
  vikat: [100, 150, [['puit', 'M44 148C52 110 62 60 84 22l6 3C70 66 60 112 51 149z', 5], ['puit2', 'M56 96l18 8-3 6-17-8zM66 66l18 8-3 6-17-8z', 5], ['raud', 'M92 26C70-2 26-2 4 38c26-22 52-22 82-6z', 4], ['tume', 'M80 16l14 8-4 10-13-5z', 6]]],
  kirves: [100, 150, [['puit', 'M40 148C44 100 46 60 50 14l10 1C58 62 56 104 51 149z', 6], ['raud', 'M46 18c-18 2-32 10-40 26 6 14 18 22 34 22 0-10 4-14 10-16l14-1V20z', 6], ['hobe', 'M6 44c6 14 18 22 34 22l1-7C28 58 18 52 12 40z', 4]]],
  mook: [50, 150, [['raud', 'M25 3l7 12v90H18V15z', 4], ['hobe', kast(23.5, 14, 3, 86), 2], ['tume', 'M6 103h38v8H6z', 7], ['nahk2', kast(20, 111, 10, 26), 6], ['vask', ring(25, 142, 7), 7]]],
  nuga: [50, 100, [['raud', 'M20 60C16 36 20 16 32 3c4 20 4 40 0 57z', 4], ['vask', kast(17, 59, 17, 5), 6], ['puit', 'M19 64h13l2 30c-6 5-12 5-16 0z', 7]]],
  sirp: [100, 100, [['raud', 'M58 72C82 60 86 28 56 10 20-2-2 30 12 56 10 26 36 12 54 24c18 14 14 34-2 44z', 4], ['puit', 'M50 66l12 8-12 24-11-6z', 7]]],
  vibu: [100, 150, [['puit', 'M30 4C78 26 84 122 30 146l-3-5C64 118 60 34 27 9z', 6], ['nahk', 'M62 62h9l1 28h-9z', 7], ['linane', 'M28 8h2v134h-2z', 1.5]]],
  amb: [100, 150, [['puit', 'M44 20h12l3 90-5 36H46l-5-36z', 7], ['raud', 'M4 52C16 22 84 22 96 52l-5 3C78 34 22 34 9 55z', 5], ['linane', 'M8 52l42 30 42-30 1 3-43 32L7 55z', 1.5], ['tume', 'M42 78h16v12H42z', 8], ['tume', 'M46 8h8v14h-8z', 5]]],
  pyss: [50, 150, [['tume', kast(21, 3, 8, 98), 5], ['puit', 'M19 40h12v66l5 34c-6 7-18 7-22 0l5-34z', 6], ['raud', 'M31 92l9 4-2 12-8-2z', 6], ['vask', 'M18 52h14v4H18zM18 76h14v4H18z', 6]]],
  sau: [50, 150, [['puit', 'M23 148c-2-30 4-60-2-96l7-2c6 38 2 66 3 98z', 6], ['puit2', 'M22 52C6 44 6 18 24 10c-6 14-4 22 4 26 6-6 6-14 2-24 16 8 18 32-2 42z', 6], ['klaas2', ring(25, 26, 7), 8]]],
  kilp: [100, 150, [['puit', 'M8 14c28-8 56-8 84 0v62c0 34-18 56-42 70C26 132 8 110 8 76z', 6], ['puit2', kast(33, 10, 2.5, 122) + kast(65, 10, 2.500, 122), 1], ['tume', 'M8 14c28-8 56-8 84 0v9c-28-8-56-8-84 0zM8 66h84v10H8z', 8], ['raud', ring(50, 71, 17), 11]]],
  raamat: [100, 100, [['nahk2', 'M14 10l66-4 8 80-68 8z', 8], ['leht', 'M20 88l66-7 2 6-66 8z', 4], ['vask', 'M14 10l13-1 1 13-13 1zM67 7l13-1 1 13-13 1zM74 74l13-1 1 13-13 1zM19 79l13-1 1 13-13 2z', 9], ['punane', 'M50 30l14 16-12 18-15-17z', 9]]],
  latern: [50, 100, [['tume', 'M12 34h26v50H12z', 6], ['valgus', kast(16, 40, 18, 38), 4], ['tume', kast(23.5, 38, 3, 42) + kast(14, 57, 22, 3), 7], ['tume', 'M8 34l10-14h14l10 14zM8 84h34v8H8z', 8], ['raud', 'M18 20a7 9 0 1 1 14 0h-4a3 5 0 1 0-6 0z', 5]]],
  pea: [100, 100, [['vatt', 'M12 66C10 26 28 10 50 10s40 16 38 56z', 12], ['punane', 'M8 62c28-8 56-8 84 0v20c-28-8-56-8-84 0z', 7], ['linane', 'M22 66l7-4 7 4-7 6zM44 64l7-4 7 4-7 6zM66 66l7-4 7 4-7 6z', 7.5]]],
  ryy: [100, 150, [['vatt', 'M30 8h40l24 16-6 44-14-4 6 78H20l6-78-14 4L6 24z', 9], ['linane', 'M40 8h20L50 34z', 5], ['punane', 'M48 34h4v106h-4zM20 134h60v8H20z', 9], ['hobe', ring(50, 40, 5), 11], ['nahk', 'M24 82h52v9H24z', 10]]],
  kindad: [100, 100, [['linane', 'M8 36c0-22 34-22 34 0l2 14c6-8 14-4 10 6L44 76v18H12V60z', 8], ['punane', 'M12 80h32v5H12zM12 88h32v5H12zM16 40l10-9 10 9-10 9z', 8.500], ['linane', 'M92 30c0-22-34-22-34 0v18l-6 8c-2 10 4 10 8 6v26h30V54z', 9], ['sinine', 'M60 74h30v5H60zM60 82h30v5H60zM65 36l10-9 10 9-10 9z', 9.5]]],
  saapad: [100, 100, [['nahk2', 'M8 8h28v54c14 4 22 12 22 24H8z', 9], ['tume', kast(6, 86, 54, 7), 6], ['nahk', 'M44 4h28v56c14 4 22 12 22 24H44z', 10], ['tume', kast(42, 84, 54, 7), 7], ['vask', 'M44 22h28v5H44z', 11]]],
  voo: [100, 50, [['punane', 'M2 12c32-6 64-6 96 0v26c-32-6-64-6-96 0z', 7], ['linane', 'M8 22l7-7 7 7-7 7zM26 21l7-7 7 7-7 7zM60 21l7-7 7 7-7 7zM78 22l7-7 7 7-7 7z', 7.500], ['raud', 'M40 8h20v34H40z', 10], ['nahk2', kast(45, 14, 10, 22), 6]]],
  solg: [100, 100, [['hobe', ring(50, 50, 42), 8], ['hobe', ring(50, 50, 28), 20], ['tume', 'M50 24l5 16 16-5-9 14 13 9-16 3-1 17-8-14-8 14-1-17-16-3 13-9-9-14 16 5z', 19], ['klaas', ring(50, 50, 9), 27]]],
  sormus: [100, 100, [['kuld', 'M50 20a34 34 0 1 0 .1 0zM50 33a21 21 0 1 1-.1 0z', 8], ['kuld', 'M32 10h36l6 18-24 14-24-14z', 11], ['klaas', 'M50 10l11 10-11 14-11-14z', 16]]],
  long: [100, 100, [['punane', ring(50, 50, 38), 26], ['linane', 'M16 38c20-14 48-14 68 0l-2 4c-20-12-44-12-64 0zM14 54c22-12 50-12 72 0l-2 4c-22-10-46-10-68 0z', 27], ['punane', 'M78 76c8 6 14 6 20 14l-4 4c-8-6-14-8-20-12z', 4]]],
  elu: [100, 100, [['klaas', 'M40 30c-18 6-24 20-24 34 0 18 14 30 34 30s34-12 34-30c0-14-6-28-24-34z', 20], ['hobe', 'M38 14h24v18H38z', 9], ['puit', 'M40 4h20v12H40z', 9]]],
  vagi: [100, 100, [['klaas2', 'M40 30c-18 6-24 20-24 34 0 18 14 30 34 30s34-12 34-30c0-14-6-28-24-34z', 20], ['hobe', 'M38 14h24v18H38z', 9], ['puit', 'M40 4h20v12H40z', 9]]],
  taaler: [100, 100, [['kuld', ring(38, 62, 28), 6], ['hobe', ring(62, 40, 28), 9], ['tume', 'M62 24l4 12 12 4-12 4-4 12-4-12-12-4 12-4z', 10]]],
  mark: [100, 100, [['puit', ring(50, 50, 40), 9], ['puit2', ring(50, 50, 33), 7]]],
  raud: [100, 100, [['raud', 'M20 34h44l22 36H34z', 10], ['tume', 'M14 58h44l10 28H4z', 10]]], hing: [100, 100, [['klaas2', 'M50 8c22 0 34 18 34 40v44l-12-10-10 10-12-10-12 10-10-10-12 10V48C16 26 28 8 50 8z', 14]]], taevas: [100, 100, [['must', 'M50 4l26 30-10 28 14 14-30 20-30-20 10-24L22 38z', 14]]],
  kott: [100, 100, [['nahk', 'M34 30c-24 16-32 60 16 64 48-4 40-48 16-64z', 18], ['nahk2', 'M32 10l10 8 8-8 8 8 10-8-4 22H36z', 10], ['linane', kast(32, 28, 36, 6), 11]]]
};
U.SILUETID = Object.keys(S);
/* siluett → { v, n (normaal lõuendina), w, h }; laius px */
const silud = {};
function siluett(liik, w) {
  const v = liik + w; if (silud[v]) return silud[v]; const s = S[liik] || S.kott, P = U.pildid, k = w / s[0], W = Math.round(w), H = Math.round(s[1] * k), n = W * H, Z = new Float32Array(n), C = new Float32Array(n * 4), Q = new Float32Array(n), r = P.juhus(R.rasi ? R.rasi(liik) % 9999 : 7), m = P.fbm(W, H, W / 3, W / 3, 5, r), g = P.fbm(W, H, W / 26, H / 3, 3, r), c = P.louend(W, H), x = c.getContext('2d', { willReadFrequently: true });
  for (const [mat, d, z] of s[2]) {
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, H); x.setTransform(k * .94, 0, 0, k * .94, W * .03, H * .03); x.fillStyle = '#fff'; x.fill(new Path2D(d), 'evenodd');
    const D = x.getImageData(0, 0, W, H).data, A = new Float32Array(n); for (let i = 0; i < n; i++) A[i] = D[i * 4 + 3] / 255; const b1 = P.hagu(A, W, H, Math.max(1, Math.round(k * 2.2))), b2 = P.hagu(b1, W, H, Math.max(1, Math.round(k * 5))), M = MAT[mat], pt = mat.slice(0, 4) === 'puit';
    for (let i = 0; i < n; i++) if (A[i] > .02) { const a = A[i], u = Math.max(0, b1[i] * 1.1 + b2[i] * .9 - 1) * z * k * 1.35 + z * k * .35, t = .72 + (m[i] - .5) * .75 + (pt ? (g[i] - .5) * .9 : (g[i] - .5) * .25), al = C[i * 4 + 3] / 255; Z[i] = Math.max(Z[i] * (1 - a), 0) + u * a; const kk = a + al * (1 - a); for (let q = 0; q < 3; q++) C[i * 4 + q] = (M[q] * t * a + C[i * 4 + q] * al * (1 - a)) / Math.max(.01, kk); C[i * 4 + 3] = kk * 255; Q[i] = M[3] * a + Q[i] * (1 - a); }
  }
  return (silud[v] = { Z, C, S: Q, w: W, h: H, mm: m });
}
/* pilt on kas siluett (Z) või kunstniku kaader (v + n). valgusta: suund [x, y, z], äärevalgus haruldusvärviga */
/* Ilma normaalkihita pilt (kunstniku ikoon on juba valgustatud): kuju arvutatakse serva ja heleduse järgi, et liikuv valgus ja äärevalgus toimiksid */
function lamedast(A, C, N, n) {
  const P = U.pildid, w = A.w, h = A.h, a = new Float32Array(n), v = new Float32Array(n); for (let i = 0; i < n; i++) { a[i] = C[i * 4 + 3] / 255; v[i] = a[i] * (C[i * 4] * .3 + C[i * 4 + 1] * .59 + C[i * 4 + 2] * .11) / 255; } const b = P.hagu(a, w, h, 4), l = P.hagu(v, w, h, 1), Z = new Float32Array(n); for (let i = 0; i < n; i++) Z[i] = b[i] * 9 + l[i] * 5;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const nx = ((x ? Z[i - 1] : 0) - (x < w - 1 ? Z[i + 1] : 0)) * .5, ny = ((y < h - 1 ? Z[i + w] : 0) - (y ? Z[i - w] : 0)) * .5, q = 1 / Math.sqrt(nx * nx + ny * ny + 1); N[i * 4] = nx * q; N[i * 4 + 1] = ny * q; N[i * 4 + 2] = q; } A.lame = 1;
}
/* taevaraua praod: kunstniku plaat või koodist tehtud; mask on eseme enda kuju */
let praodK = null; const praod = A => {
  if (A.praod) return A.praod; const P = U.pildid; let p = P.pakist('liidesepildid', 'praod'); if (!p) { if (!praodK) { const n = 192, r = P.juhus(31), k = P.rakud(n, n, 44, r), m = P.fbm(n, n, 60, 60, 3, r, .5), x = (praodK = P.louend(n, n)).getContext('2d'), im = x.createImageData(n, n); for (let i = 0; i < n * n; i++) { const t = Math.pow(1 - Math.min(1, k[i] * 6.5), 2) * Math.max(0, Math.min(1, (m[i] - .34) * 4.5)); im.data[i * 4] = 255; im.data[i * 4 + 1] = 70 + 150 * t; im.data[i * 4 + 2] = 20 + 80 * t * t; im.data[i * 4 + 3] = t * 255; } x.putImageData(im, 0, 0); } p = praodK; }
  const c = P.louend(A.w, A.h), x = c.getContext('2d'); for (let y = 0; y < A.h; y += p.height) for (let z = 0; z < A.w; z += p.width) x.drawImage(p, z, y); x.globalCompositeOperation = 'destination-in'; x.drawImage(A.k.v, 0, 0); return (A.praod = c);
};
function normaalid(A) {                                                  // { N: Float32Array (nx, ny, nz, läige), C } ühe korra
  if (A.N) return A; const n = A.w * A.h, N = new Float32Array(n * 4);
  if (A.Z) { const { Z, w, h } = A; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const l = x ? Z[i - 1] : Z[i], r = x < w - 1 ? Z[i + 1] : Z[i], u = y ? Z[i - w] : Z[i], d = y < h - 1 ? Z[i + w] : Z[i]; let nx = (l - r) * .62, ny = (d - u) * .62; const q = 1 / Math.sqrt(nx * nx + ny * ny + 1); N[i * 4] = nx * q; N[i * 4 + 1] = ny * q; N[i * 4 + 2] = q; N[i * 4 + 3] = A.S[i]; } }
  else { const k = A.k, C = k.v.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, A.w, A.h).data; A.C = C; if (k.n) { const D = k.n.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, A.w, A.h).data; for (let i = 0; i < n; i++) { const nx = D[i * 4] / 127.5 - 1, ny = D[i * 4 + 1] / 127.5 - 1; N[i * 4] = nx; N[i * 4 + 1] = ny; N[i * 4 + 2] = Math.sqrt(Math.max(.02, 1 - nx * nx - ny * ny)); N[i * 4 + 3] = D[i * 4 + 2] / 255; } A.on = 1; } else lamedast(A, C, N, n); if (k.k) A.K = k.k.getContext('2d').getImageData(0, 0, A.w, A.h).data; }
  A.N = N; return A;
}
const rgb = v => { v = String(v || '#ffffff').replace('#', ''); return [parseInt(v.slice(0, 2), 16), parseInt(v.slice(2, 4), 16), parseInt(v.slice(4, 6), 16)]; }; U.rgb = rgb;
/* Valgustab pildi lõuendile. o: { l: valguse suund, varv: äärevalguse värv, aar: tugevus, amb, dif, kuma: 0–1 (taevaraua praod) } */
U.valgustaEse = (A, c, o) => {
  normaalid(A); o = o || {}; const x = c.getContext('2d'), w = A.w, h = A.h; if (c.width !== w) c.width = w; if (c.height !== h) c.height = h; const im = x.createImageData(w, h), D = im.data, C = A.C, N = A.N, L = o.l || [-.5, .62, .6], ll = Math.hypot(L[0], L[1], L[2]) || 1, lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll, hl = Math.hypot(lx, ly, lz + 1), V = rgb(o.varv || '#000000'), aar = o.aar == null ? .5 : o.aar, lame = !!A.lame, amb = o.amb == null ? (lame ? 1 : .5) : o.amb, dif = o.dif == null ? (lame ? 0 : 1.05) : o.dif, kum = o.kuma || 0, mm = A.mm;
  const T3 = o.toon ? rgb(o.toon).map(q => q / 255) : null;                 // valguse värv (hämarus, tuli)
  for (let i = 0, j = 0; j < D.length; i++, j += 4) {
    const a = C[j + 3]; if (!a) continue; const nx = N[j], ny = N[j + 1], nz = N[j + 2], s = N[j + 3], q = Math.max(0, nx * lx + ny * ly + nz * lz), e = lame ? amb + dif * q * 1.15 : amb * (.7 + .3 * nz) + dif * q, b = s > .02 ? Math.pow(Math.max(0, (nx * lx + ny * ly + nz * (lz + 1)) / hl), 6 + s * 30) * s * 230 * Math.min(1, dif) : 0;
    const f = aar * Math.pow(1 - nz, 1.6) * Math.max(0, -ny * .75 + Math.abs(nx) * .35 + .15) * 1.7;             // alt tulev värviline äärevalgus
    let r = C[j] * e + b + V[0] * f, g = C[j + 1] * e + b * .97 + V[1] * f, u = C[j + 2] * e + b * .92 + V[2] * f;
    if (kum) { const t = mm ? Math.pow(Math.max(0, 1 - Math.abs(mm[i] - .5) * 26), 2) : A.K ? A.K[j] / 255 : 0; r += 255 * t * kum; g += 92 * t * kum; u += 30 * t * kum; }
    if (A.K) { const kk = o.kumaPakist == null ? 1 : o.kumaPakist; r += A.K[j] * kk; g += A.K[j + 1] * kk; u += A.K[j + 2] * kk; }
    if (T3) { r *= T3[0]; g *= T3[1]; u *= T3[2]; } D[j] = r; D[j + 1] = g; D[j + 2] = u; D[j + 3] = a;
  }
  x.putImageData(im, 0, 0); if (kum && A.lame && A.k) { x.save(); x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, kum); x.drawImage(praod(A), 0, 0); x.restore(); } return c;
};

/* ---------- Esemed ---------- */
const LIIK2 = { peakate: 'pea', keha: 'ryy', kasi: 'kindad', jalg: 'saapad', sorm: 'sormus', sorm1: 'sormus', sorm2: 'sormus' };
U.liik = e => { let l = null; if (e && R.loot && R.loot.liik) try { l = R.loot.liik(e); if (l && typeof l === 'object') l = l.id || l.liik; } catch (er) { l = null; } if (!l && e) { const b = R.loot && R.loot.baasid && R.loot.baasid[e.b]; l = e.liik || (b && b.liik) || String(e.b || '').replace(/\d+$/, ''); } return LIIK2[l] || l || 'kott'; };
const PAKINIMI = { elu: 'jook_elu', vagi: 'jook_vagi' };                  // kunstniku nimed (R.loot.muudikoonid)
const esepakk = n => { if (!R.pakid || !n) return null; n = PAKINIMI[n] || n; for (const id in R.pakid) if (id.indexOf('ikoonid') === 0) { const k = U.pildid.kaader(id, n); if (k) return k; } return null; };
const alused = {}, valmis = {};
/* pildi alus eseme jaoks (jagatud): kunstniku kaader või siluett */
U.eseAlus = e => { let n = null; if (typeof e === 'string') n = e; else if (R.loot && R.loot.ikoon) try { n = R.loot.ikoon(e); } catch (er) { n = null; } const kk = n || U.liik(e); if (alused[kk]) return alused[kk]; const k = esepakk(n); if (k) return (alused[kk] = { k, w: k.w, h: k.h }); const l = typeof e === 'string' ? (S[e] ? e : 'kott') : U.liik(e); return siluett(l, S[l] && S[l][0] === 50 ? 64 : 128); };
/* valmis pilt (ühine lõuend, ära muuda): esemele või nimele. Kasuta U.eseEl, kui vaja DOM-i. */
U.esePilt = (e, varv) => { let n = null; if (typeof e === 'string') n = e; else if (R.loot && R.loot.ikoon) try { n = R.loot.ikoon(e); } catch (er) { n = null; } const h = typeof e === 'object' && e ? e.h || 0 : 0, v = varv || (typeof e === 'object' && e ? U.varv(e) : '#8c7a58'), kk = (n || U.liik(e)) + '|' + v + '|' + (h === 5 ? 1 : 0); if (valmis[kk]) return valmis[kk]; return (valmis[kk] = U.valgustaEse(U.eseAlus(e), U.pildid.louend(4, 4), { varv: v, aar: h ? .75 : .3, kuma: h === 5 ? .8 : 0 })); };
U.koopia = c => { const q = U.pildid.louend(c.width, c.height); q.getContext('2d').drawImage(c, 0, 0); return q; };
U.eseEl = (e, varv) => U.koopia(U.esePilt(e, varv));
/* eseme suurus ruutudes */
U.suurus = e => { if (R.loot && R.loot.suurus) try { const s = R.loot.suurus(e); if (s && s[0]) return s; } catch (er) { /* alt */ } const l = U.liik(e), q = S[l]; return !q ? [1, 1] : q[0] === 50 ? [1, q[1] > 100 ? 3 : 2] : q[1] > 100 ? [2, 3] : q[1] < 100 ? [2, 1] : ['solg', 'sormus', 'long', 'mark', 'elu', 'vagi', 'taaler'].includes(l) ? [1, 1] : [2, 2]; };

/* ---------- Oskused: kunstniku pilt või haru värvi kiri ---------- */
const HARUV = { rehepeks: ['#e8c27a', '#5a3a1a'], kivimyyr: ['#c8ccd6', '#2c3038'], raev: ['#ff9a7a', '#5a1710'], vibu: ['#d8e09a', '#38401c'], pyynised: ['#e2b27c', '#40291a'], jalitus: ['#a9d3c0', '#1c3a34'], tulepikne: ['#ffc070', '#5e200c'], vesiudu: ['#a9dcff', '#143450'], hinged: ['#d9b8ff', '#33204e'] };
const oskp = {};
U.oskusPilt = id => {
  const v = id || '-'; if (oskp[v]) return oskp[v]; const P = U.pildid, q = R.oskused && R.oskused[id], n = (q && q.ikoon) || id, k = P.kaader('oskusikoonid', n) || (n !== id ? P.kaader('oskusikoonid', id) : null); if (k) return (oskp[v] = k.v);
  const c = P.louend(120, 120), x = c.getContext('2d'), V = HARUV[q && q.haru] || ['#d9c9a4', '#2a2018'], g = x.createRadialGradient(48, 40, 6, 60, 60, 74); g.addColorStop(0, V[1]); g.addColorStop(1, '#0d0907'); x.fillStyle = g; x.fillRect(0, 0, 120, 120);
  if (id) { let h = R.rasi ? R.rasi(id) : 5; const r = P.juhus(h % 99991), K = 6, s = 7, D = []; const m = P.motiiv, F = [m.taht(6), m.taht(4), m.romb(5, 2), m.romb(5, 3), m.rist(5), m.lill(5), (a, b) => (m.taht(8)(a, b) && Math.max(Math.abs(a), Math.abs(b)) < 7 ? 1 : 0)][h % 7], F2 = [m.romb(1), m.pluss(2), m.rist(2), m.romb(2, 2), m.rombt(1)][(h >>> 4) % 5], nur = (h >>> 7) % 3;
    for (let y = -K; y <= K; y++) for (let z = -K; z <= K; z++) { const a = Math.max(Math.abs(z), Math.abs(y)), b = Math.min(Math.abs(z), Math.abs(y)); let on = F(z, y) || F2(z, y) || (nur === 1 && a + b === 9) || (nur === 2 && a === 6 && b < 2); if (on) { x.globalAlpha = .8 + r() * .2; P.silmus(x, 60 + (z - .5) * s, 60 + (y - .5) * s, s - .6, V[0], 'ruut'); } } x.globalAlpha = 1; }
  return (oskp[v] = c);
};
U.oskusEl = id => U.koopia(U.oskusPilt(id));
/* uued pakid tulid: vanad pildid minema */
U.uuedPildid = id => { for (const o of [alused, valmis, id === 'oskusikoonid' ? oskp : {}]) for (const k in o) delete o[k]; };
if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
