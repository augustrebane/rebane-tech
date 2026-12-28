/* Agendi teataja: saadab omaniku töölauale (/projektid/) ainult agendi seisu. Käib Claude Code'i haagina, vt seaded.json samas kaustas.
   Kaasa läheb: vestluse nimi, repo nimi, käimasolev samm, sammude arv, aeg ning iga päeva tokenid ja arvestuslik hind. Käske, faile, vastuseid, linke ega sinu sõnumeid ei saadeta.
   Võti on ainult keskkonnamuutujas TOOLAUA_VOTI (lubab ainult kirjutada). Ilma selleta ei tee skript midagi. Viga ei sega agendi tööd kunagi. */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const VOTI = process.env.TOOLAUA_VOTI, PROJEKT = process.env.TOOLAUA_PROJEKT || 'rebane-projektid', JUUR = process.env.TOOLAUA_JUUR || 'https://firestore.googleapis.com';
const puhas = (t, n) => String(t || '').replace(/https?:\/\/\S+|\S+@\S+|[\w+/=-]{24,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, n);
const TOO = [[/^(Edit|Write|NotebookEdit)$/, 'Muudab faile'], [/^(Read|Grep|Glob)$/, 'Loeb faile'], [/^Web|web-fetch/, 'Otsib infot'], [/^(Agent|Task|Workflow)$/, 'Jagab tööd abilistele'], [/^Bash$/, 'Käivitab ja kontrollib']];
/* Hinnakiri $ / 1 mln tokenit: [mudel, sisend, vahemälust loetud]. Väljund on 5 × sisend, vahemällu kirjutamine 1,25 × (5 min) või 2 × (1 h). platform.claude.com/docs/en/about-claude/pricing, 28.12.2026 */
const HINNAD = [[/(fable|mythos)-5-2/, 8, .2], [/(fable|mythos)-5-1/, 10, .25], [/fable|mythos/, 10, 1], [/opus-5-[56]/, 4, .2], [/opus/, 5, .5], [/sonnet-5-[56]/, 2, .1], [/sonnet-5/, 2, .2], [/sonnet/, 3, .3], [/haiku-5/, .1, .01], [/haiku/, 1, .1]];
const paevEE = t => new Date(t).toLocaleDateString('sv-SE', { timeZone: 'Europe/Tallinn' });
/** Vestluse kulu päevade kaupa logist: {päev: [$, tokenid]}. Kui Claude on ise kogusumma kirja pannud, kehtib see ja juurde tulevad ainult uuemad sõnumid. */
export function kulu(logi) {
  const P = {}, nahtud = new Map(), lisa = (p, e, t) => { const r = P[p] ||= [0, 0]; r[0] += e; r[1] += t; }; let se = 0, st = 0, viimane = '';
  const loe = (fail, pea) => { for (const rida of readFileSync(fail, 'utf8').split('\n')) {
    if (!/"usage"|"cost-state"/.test(rida)) continue; let d; try { d = JSON.parse(rida); } catch { continue; }
    if (pea && d.type === 'cost-state' && viimane) { const t = Object.values(d.modelUsage || {}).reduce((s, x) => s + (x.inputTokens || 0) + (x.outputTokens || 0) + (x.cacheReadInputTokens || 0) + (x.cacheCreationInputTokens || 0), 0), de = Math.max(0, (d.totalCostUSD || 0) - se), dt = Math.max(0, t - st); lisa(viimane, de, dt); se += de; st += dt; continue; }
    const m = d.message, u = m?.usage; if (d.type !== 'assistant' || !u || !d.timestamp) continue;
    const c = u.cache_creation || {}, w1 = c.ephemeral_1h_input_tokens || 0, w5 = Math.max(0, (u.cache_creation_input_tokens || 0) - w1), i = u.input_tokens || 0, r = u.cache_read_input_tokens || 0, o = u.output_tokens || 0;
    let [, hi, hr] = HINNAD.find(([x]) => x.test(m.model || '')) || [0, 0, 0]; const k = (/haiku-5/.test(m.model) && i + r + w1 + w5 > 1e5 ? 5 : 1) * (u.speed === 'fast' ? 2 : 1); hi *= k; hr *= k;
    const e = (i * hi + r * hr + o * hi * 5 + w5 * hi * 1.25 + w1 * hi * 2) / 1e6, t = i + r + o + w1 + w5, [ve, vt] = nahtud.get(m.id) || [0, 0]; nahtud.set(m.id, [e, t]); viimane = paevEE(d.timestamp); lisa(viimane, e - ve, t - vt); se += e - ve; st += t - vt;
  } };
  const kaust = join(logi.replace(/\.jsonl$/, ''), 'subagents'); loe(logi, true); // abiliste kulu on Claude'i kogusummas sees; eraldi loeme selle ainult siis, kui kogusummat veel ei ole
  if (existsSync(kaust) && !/"type":\s*"cost-state"/.test(readFileSync(logi, 'utf8'))) for (const f of readdirSync(kaust)) if (f.endsWith('.jsonl')) loe(join(kaust, f), false);
  return P;
}
async function saada() {
  const h = JSON.parse(readFileSync(0, 'utf8')); if (!VOTI || !h.session_id) return;
  const id = createHash('sha256').update(h.session_id).digest('hex').slice(0, 24), fail = join(tmpdir(), `toolaud-${id}.json`), nyyd = Date.now();
  let m = { algus: nyyd, sammud: {}, saadetud: 0, mida: '' }; try { m = JSON.parse(readFileSync(fail, 'utf8')); } catch { /* esimene kord */ }
  const e = h.hook_event_name, t = h.tool_input || {}, abiline = !!h.agent_id; let seis = 'toos', kohe = true; if (h.session_title) m.nimi = puhas(h.session_title, 80);
  if (e === 'UserPromptSubmit') { if (Object.values(m.sammud).every(s => s.v)) m.sammud = {}; m.algus = nyyd; m.mida = 'Alustas tööd'; }
  else if (e === 'PostToolUse') {
    if (abiline) kohe = false;
    else if (h.tool_name === 'TodoWrite' && Array.isArray(t.todos)) m.sammud = Object.fromEntries(t.todos.map((s, i) => [i, { n: s.content, v: s.status === 'completed', k: s.status === 'in_progress' }]));
    else if (h.tool_name === 'TaskCreate') { const nr = String(h.tool_response?.task?.id ?? (JSON.stringify(h.tool_response || '').match(/#(\d+)/) || [])[1] ?? Object.keys(m.sammud).length + 1); m.sammud[nr] = { n: t.subject }; }
    else if (h.tool_name === 'TaskUpdate') { const s = m.sammud[t.taskId]; if (t.status === 'deleted') delete m.sammud[t.taskId]; else if (s) { if (t.subject) s.n = t.subject; if (t.status) { s.v = t.status === 'completed'; s.k = t.status === 'in_progress'; } } }
    else { kohe = false; m.mida = (TOO.find(([r]) => r.test(h.tool_name)) || [])[1] || 'Töötab'; }
  }
  else if (e === 'Notification') { if (h.notification_type !== 'permission_prompt') return; seis = 'ootab'; }
  else if (e === 'Stop') seis = /\?\s*$/.test(h.last_assistant_message || '') ? 'ootab' : 'valmis';
  else if (e === 'SessionEnd') seis = 'valmis'; else return;
  const loeKulu = (/^(Stop|SessionEnd)$/.test(e) || nyyd - (m.kulu || 0) > 3 * 6e4) && h.transcript_path && !abiline;
  if (!kohe && nyyd - m.saadetud < 20000) return writeFileSync(fail, JSON.stringify(m), { mode: 0o600 });
  m.saadetud = nyyd; if (loeKulu) m.kulu = nyyd; writeFileSync(fail, JSON.stringify(m), { mode: 0o600 });
  const S = Object.values(m.sammud), samm = S.find(s => s.k); let repo = ''; try { repo = basename(execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: h.cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), '.git'); } catch { /* ei ole repo */ }
  const s = x => ({ stringValue: x }), i = x => ({ integerValue: String(x) }), nimi = `projects/${PROJEKT}/databases/(default)/documents/agendid/${id}`;
  const fields = { v: s(VOTI), nimi: s(m.nimi || ''), repo: s(puhas(repo, 60)), seis: s(seis), mida: s(puhas(samm?.n || m.mida, 140)), tehtud: i(S.filter(x => x.v).length), kokku: i(S.length), algus: { timestampValue: new Date(m.algus).toISOString() } };
  const kirjuta = (nimi, fields) => fetch(`${JUUR}/v1/projects/${PROJEKT}/databases/(default)/documents:commit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000), body: JSON.stringify({ writes: [{ update: { name: nimi, fields }, updateTransforms: [{ fieldPath: 'aeg', setToServerValue: 'REQUEST_TIME' }] }] }) }).then(r => { if (process.env.TOOLAUA_PROOV) console.log(r.status); });
  await kirjuta(nimi, fields);
  if (loeKulu) { const P = Object.entries(kulu(h.transcript_path)).filter(([, [, t]]) => t > 0).sort(([a], [b]) => a < b ? -1 : 1); await Promise.all(P.map(([p, [d, t]], nr) => [p, d, t, nr]).slice(-3).map(([p, d, t, nr]) => kirjuta(nimi.replace('/agendid/', '/kulud/') + '_' + p, { v: s(VOTI), repo: fields.repo, paev: s(p), usd: { doubleValue: Math.round(d * 1e4) / 1e4 }, tok: i(t), esimene: { booleanValue: nr === 0 } }))); }
}
if (!process.env.TOOLAUA_TEEK) saada().catch(x => { if (process.env.TOOLAUA_PROOV) console.log(String(x)); }).finally(() => process.exit(0));
