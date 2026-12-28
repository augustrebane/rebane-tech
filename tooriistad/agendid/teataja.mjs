/* Agendi teataja: saadab omaniku töölauale (/projektid/) ainult agendi seisu. Käib Claude Code'i haagina, vt seaded.json samas kaustas.
   Kaasa läheb: vestluse nimi, repo nimi, käimasolev samm, sammude arv ja aeg. Käske, faile, vastuseid, linke ega sinu sõnumeid ei saadeta.
   Võti on ainult keskkonnamuutujas TOOLAUA_VOTI (lubab ainult kirjutada). Ilma selleta ei tee skript midagi. Viga ei sega agendi tööd kunagi. */
import { readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createHash } from 'node:crypto';
import { basename, join } from 'node:path';
import { execFileSync } from 'node:child_process';
const VOTI = process.env.TOOLAUA_VOTI, PROJEKT = process.env.TOOLAUA_PROJEKT || 'rebane-projektid', JUUR = process.env.TOOLAUA_JUUR || 'https://firestore.googleapis.com';
const puhas = (t, n) => String(t || '').replace(/https?:\/\/\S+|\S+@\S+|[\w+/=-]{24,}/g, '…').replace(/\s+/g, ' ').trim().slice(0, n);
const TOO = [[/^(Edit|Write|NotebookEdit)$/, 'Muudab faile'], [/^(Read|Grep|Glob)$/, 'Loeb faile'], [/^Web|web-fetch/, 'Otsib infot'], [/^(Agent|Task|Workflow)$/, 'Jagab tööd abilistele'], [/^Bash$/, 'Käivitab ja kontrollib']];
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
  if (!kohe && nyyd - m.saadetud < 20000) return writeFileSync(fail, JSON.stringify(m), { mode: 0o600 });
  m.saadetud = nyyd; writeFileSync(fail, JSON.stringify(m), { mode: 0o600 });
  const S = Object.values(m.sammud), samm = S.find(s => s.k); let repo = ''; try { repo = basename(execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: h.cwd, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(), '.git'); } catch { /* ei ole repo */ }
  const s = x => ({ stringValue: x }), i = x => ({ integerValue: String(x) }), nimi = `projects/${PROJEKT}/databases/(default)/documents/agendid/${id}`;
  const fields = { v: s(VOTI), nimi: s(m.nimi || ''), repo: s(puhas(repo, 60)), seis: s(seis), mida: s(puhas(samm?.n || m.mida, 140)), tehtud: i(S.filter(x => x.v).length), kokku: i(S.length), algus: { timestampValue: new Date(m.algus).toISOString() } };
  await fetch(`${JUUR}/v1/projects/${PROJEKT}/databases/(default)/documents:commit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000), body: JSON.stringify({ writes: [{ update: { name: nimi, fields }, updateTransforms: [{ fieldPath: 'aeg', setToServerValue: 'REQUEST_TIME' }] }] }) }).then(r => { if (process.env.TOOLAUA_PROOV) console.log(r.status); });
}
saada().catch(x => { if (process.env.TOOLAUA_PROOV) console.log(String(x)); }).finally(() => process.exit(0));
