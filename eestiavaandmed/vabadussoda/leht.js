// Vabadussõja mälestised kultuurimälestiste registrist (yhis/kohad.js teeb kaardi ja otsingu)
const LEHT = {
  ikoon: 'rist', varv: '#1f4e8c', nimetus: ['mälestuskoht', 'mälestuskohta'], raadius: 15, siia: ['vanad:1935', 'parand', 'moisad', 'vanapilt'], juhu: 'Juhuslik lugu',
  ryhmad: [['Lahingupaigad', 'Lahingupaik', '#b3261e'], ['Mälestusmärgid', 'Mälestusmärk', '#1f4e8c'], ['Hauad ja kalmistud', 'Haud või kalmistu', '#17181a']],
  algus: K => `Vabadussõda algas 28. novembril 1918. Lahingud lõppesid vaherahuga 3. jaanuaril 1920 ja sõda Tartu rahuga 2. veebruaril 1920. Kaardil on ${nf(K.length)} riigi kaitse all olevat mälestusmärki, lahingupaika ja hauda.`,
};
