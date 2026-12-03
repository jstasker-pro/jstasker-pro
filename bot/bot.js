/* JS TASKER PRO - Telegram notifier + daily backup. Runs free on GitHub Actions.
   Usage: node bot/bot.js notify   |   node bot/bot.js backup
   Signs in with a READ-ONLY bot account (see firestore.rules BOT()). No secrets are stored in this file. */
'use strict';
const zlib = require('zlib');
const E = process.env;
const MODE = process.argv[2] || 'notify';
const KEY = E.FB_API_KEY;
const PROJECT = E.FB_PROJECT || 'js-tasker-pro-3b620';
const AUTH = E.AUTH_URL || 'https://identitytoolkit.googleapis.com';
const FS = E.FS_URL || 'https://firestore.googleapis.com';
const TG = E.TG_URL || 'https://api.telegram.org';
const DOCS = FS + '/v1/projects/' + PROJECT + '/databases/(default)/documents';

for (const k of ['FB_API_KEY', 'BOT_EMAIL', 'BOT_PASSWORD', 'TG_TOKEN', 'TG_CHAT']) {
  if (!E[k]) { console.error('Missing secret: ' + k); process.exit(1); }
}
const safe = s => String(s).split(KEY).join('***').split(E.TG_TOKEN).join('***').split(E.BOT_PASSWORD).join('***');
let TOKEN = '';
const H = () => ({ authorization: 'Bearer ' + TOKEN, 'content-type': 'application/json' });

async function j(url, opt) {
  const r = await fetch(url, opt);
  const t = await r.text();
  let d; try { d = JSON.parse(t); } catch (e) { d = t; }
  if (!r.ok) throw new Error(safe(r.status + ' ' + url.split('?')[0] + ' ' + (typeof d === 'string' ? d : JSON.stringify(d)).slice(0, 300)));
  return d;
}
const val = v => {
  if (v == null) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val);
  if ('mapValue' in v) { const o = {}; const f = v.mapValue.fields || {}; for (const k in f) o[k] = val(f[k]); return o; }
  return null;
};
const doc = d => { const o = { id: d.name.split('/').pop() }; const f = d.fields || {}; for (const k in f) o[k] = val(f[k]); return o; };

async function signIn() {
  const d = await j(AUTH + '/v1/accounts:signInWithPassword?key=' + KEY, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: E.BOT_EMAIL, password: E.BOT_PASSWORD, returnSecureToken: true })
  });
  TOKEN = d.idToken;
}
async function query(coll, field, op, value, limit) {
  const v = typeof value === 'number' ? { integerValue: String(value) } : { stringValue: value };
  const d = await j(DOCS + ':runQuery', {
    method: 'POST', headers: H(),
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: coll }], where: { fieldFilter: { field: { fieldPath: field }, op, value: v } }, limit: limit || 50 } })
  });
  return d.filter(x => x.document).map(x => doc(x.document));
}
async function listAll(coll, fields) {
  const out = []; let pt = '';
  do {
    let u = DOCS + '/' + coll + '?pageSize=300' + (pt ? '&pageToken=' + encodeURIComponent(pt) : '');
    (fields || []).forEach(f => { u += '&mask.fieldPaths=' + encodeURIComponent(f); });
    const d = await j(u, { headers: H() });
    (d.documents || []).forEach(x => out.push(doc(x)));
    pt = d.nextPageToken || '';
  } while (pt);
  return out;
}
async function getState() {
  try {
    const d = await j(DOCS + '/meta/bot', { headers: H() });
    const s = d.fields && d.fields.s && d.fields.s.stringValue;
    return s ? JSON.parse(s) : {};
  } catch (e) { if (/^404 /.test(e.message)) return {}; throw e; }
}
async function setState(s) {
  await j(DOCS + '/meta/bot', { method: 'PATCH', headers: H(), body: JSON.stringify({ fields: { s: { stringValue: JSON.stringify(s) } } }) });
}
async function say(text) {
  await j(TG + '/bot' + E.TG_TOKEN + '/sendMessage', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: E.TG_CHAT, text: String(text).slice(0, 3500), disable_web_page_preview: true })
  });
}
async function sendFile(name, buf, caption) {
  const fd = new FormData();
  fd.append('chat_id', E.TG_CHAT);
  fd.append('caption', String(caption).slice(0, 900));
  fd.append('document', new Blob([buf]), name);
  const r = await fetch(TG + '/bot' + E.TG_TOKEN + '/sendDocument', { method: 'POST', body: fd });
  if (!r.ok) throw new Error(safe('Telegram ' + r.status + ' ' + (await r.text()).slice(0, 200)));
}
const usd = n => '$' + (Math.round((+n || 0) * 10000) / 10000);

async function notify() {
  const st = await getState();
  const seen = st.seen || {};
  const next = {};
  const msgs = [];
  const add = (kind, key, text) => {
    (next[kind] = next[kind] || []).push(key);
    if (!(seen[kind] || []).includes(key)) msgs.push(text);
  };
  for (const d of await query('deposits', 'status', 'EQUAL', 'pending'))
    add('d', d.id, '💰 New deposit request\n' + usd(d.amt) + ' · ' + (d.method || '') + '\nUser: ' + (d.user || '') + ' (JS ID ' + (d.jsId || '-') + ')\nTrx: ' + (d.trx || ''));
  for (const w of await query('withdraws', 'status', 'EQUAL', 'pending'))
    add('w', w.id, '🏧 New withdraw request\n' + usd(w.amt) + ' (user gets ' + usd(w.net) + ') · ' + (w.method || '') + '\nAccount: ' + (w.acc || '') + '\nUser: ' + (w.user || '') + ' (JS ID ' + (w.jsId || '-') + ')');
  for (const t of await query('tasks', 'status', 'EQUAL', 'review'))
    add('t', t.id, '📝 Task waiting for approval\n' + (t.title || '') + '\n' + usd(t.price) + ' x ' + (t.workers || 0) + ' workers' + (t.user ? ' · by ' + t.user : ''));
  for (const t of await query('tasks', 'status', 'EQUAL', 'closing'))
    add('c', t.id, '🛑 Task close request\n' + (t.title || '') + '\nReason: ' + (t.creason || '-'));
  for (const s of await query('subs', 'ap', 'EQUAL', 'open'))
    add('a', s.id, '⚖️ New worker appeal\n' + (s.taskTitle || '') + '\n' + (s.apMsg || ''));
  for (const k of await query('tickets', 'at', 'GREATER_THAN_OR_EQUAL', Date.now() - 3 * 864e5, 100)) {
    const m = k.msgs || []; const last = m[m.length - 1];
    if (k.status === 'open' && last && last.by === 'user')
      add('k', k.id + ':' + m.length, '🎫 Support ticket\n' + (k.sub || '') + ' · ' + (k.user || '') + '\n' + String(last.t || '').slice(0, 300));
  }
  const MAX = 15;
  for (const m of msgs.slice(0, MAX)) await say(m);
  if (msgs.length > MAX) await say('… and ' + (msgs.length - MAX) + ' more new items. Open the admin panel.');
  if (JSON.stringify(next) !== JSON.stringify(seen)) await setState({ seen: next, at: Date.now() });
  console.log('notify done. new=' + msgs.length);
}

async function backup() {
  const cols = {
    users: null, tasks: null, deposits: null, withdraws: null, tickets: null, reflogs: null, alog: null,
    subs: ['uid', 'user', 'owner', 'taskId', 'taskTitle', 'price', 'status', 'reason', 'paid', 'at', 'dueAt', 'ap', 'apMsg'] /* screenshots are left out */
  };
  const data = {}; const counts = [];
  for (const c in cols) { data[c] = await listAll(c, cols[c]); counts.push(c + ' ' + data[c].length); }
  try { data.settings = doc(await j(DOCS + '/settings/app', { headers: H() })); } catch (e) { data.settings = null; }
  const date = new Date(Date.now() + 6 * 3600e3).toISOString().slice(0, 10);
  const caption = 'JS TASKER PRO backup ' + date + '\n' + counts.join(' · ') + '\nKeep this file private.';
  const gz = zlib.gzipSync(JSON.stringify({ project: PROJECT, at: Date.now(), data }));
  if (gz.length < 45e6) await sendFile('jstasker-backup-' + date + '.json.gz', gz, caption);
  else for (const c in data) await sendFile('jstasker-' + c + '-' + date + '.json.gz', zlib.gzipSync(JSON.stringify(data[c])), caption + '\n(part: ' + c + ')');
  console.log('backup done. ' + counts.join(', ') + ' size=' + gz.length);
}

(async () => {
  await signIn();
  if (MODE === 'backup') await backup(); else await notify();
})().catch(e => { console.error('FAILED: ' + safe(e.message || e)); process.exit(1); });
