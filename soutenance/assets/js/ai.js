// IA intégrée : recherche dans vos documents (hors ligne) + appel facultatif à un modèle (clé API stockée sur cet appareil).
import {state, save} from './store.js';
import {norm, h, modal, esc, toast, I} from './ui.js';

let KB = null, IDX = null;
const STOP = new Set('le la les un une des du de d l et ou a au aux en dans sur pour par avec sans ce cet cette ces qui que quoi dont est sont etre ete il elle ils elles on nous vous je tu me te se mon ma mes ton ta tes son sa ses leur leurs ne pas plus tres tout tous si mais donc car comme puis alors aussi y lui c s n m j qu quel quelle quels quelles votre vos notre nos'.split(' '));
const tok = s => norm(s).split(/[^a-z0-9.\/:-]+/).map(w => w.replace(/^[.\-:]+|[.\-:]+$/g, '')).filter(w => w && !STOP.has(w)).map(stem);
const stem = w => /\d/.test(w) ? w : w.length > 5 ? w.replace(/(ations|ation|ements|ement|ments|ment|euses|euse|eurs|eur|ives|ive|iques|ique|ees|ee|es|s|e)$/, '') : w.replace(/s$/, '');

export async function loadKB() {
  if (KB) return KB;
  KB = (await import('../data/kb.js')).default;
  const N = KB.length, df = new Map(); let total = 0;
  const docs = KB.map(c => { const t = tok(c.ref + ' ' + c.t); total += t.length; const tf = new Map(); t.forEach(w => tf.set(w, (tf.get(w) || 0) + 1)); tf.forEach((_, w) => df.set(w, (df.get(w) || 0) + 1)); return {tf, len: t.length}; });
  IDX = {N, df, docs, avg: total / N};
  return KB;
}

export async function search(q, k = 8, {srcBoost = true} = {}) {
  await loadKB();
  const qt = [...new Set(tok(q))]; if (!qt.length) return [];
  const {N, df, docs, avg} = IDX, k1 = 1.4, b = 0.72;
  const sc = docs.map((d, i) => {
    let s = 0;
    for (const w of qt) { const f = d.tf.get(w); if (!f) continue; const idf = Math.log(1 + (N - df.get(w) + .5) / (df.get(w) + .5)); s += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * d.len / avg)); }
    if (srcBoost && KB[i].src === 'Mémoire') s *= 1.25;
    return [s, i];
  }).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]);
  const out = [], seen = new Set();
  for (const [s, i] of sc) { const c = KB[i]; const key = c.t.slice(0, 80); if (seen.has(key)) continue; seen.add(key); out.push({...c, score: s}); if (out.length >= k) break; }
  return out;
}

export function highlight(text, q, max = 420) {
  const qt = new Set(norm(q).split(/[^a-z0-9.]+/).filter(w => w.length > 3 || /\d/.test(w)));
  let t = text;
  if (t.length > max) { const n = norm(t); let pos = 0; for (const w of qt) { const p = n.indexOf(w); if (p > -1) { pos = Math.max(0, p - 120); break; } } t = (pos ? '… ' : '') + t.slice(pos, pos + max) + (pos + max < text.length ? ' …' : ''); }
  return esc(t).split(/(\s+)/).map(w => qt.has(norm(w).replace(/[^a-z0-9.]/g, '')) ? `<mark>${w}</mark>` : w).join('');
}

export const hasKey = () => !!(state.settings.ai.key || '').trim();

const LEVEL = {
  simple: "Explique comme à quelqu'un qui ne connaît rien à l'informatique : phrases courtes, une image de la vie courante, aucun sigle sans explication.",
  tech: "Explique au niveau d'un technicien réseau : termes exacts, protocoles, ports, adresses, logique de configuration.",
  ing: "Explique au niveau ingénieur : chiffres exacts, preuves (figures, tableaux), limites, compromis et ce qu'il faudrait faire en production."
};

export function systemPrompt(level = 'tech', extra = '') {
  return `Tu es le tuteur personnel de Yacouba ARAMA pour la soutenance de son mémoire de Licence 3 Réseaux Informatiques (ISI Keur Massar), intitulé « Conception et sécurisation d'une infrastructure réseau d'entreprise », dirigé par M. Racine Oumar SALL, soutenance le 19 décembre 2026.
RÈGLES ABSOLUES :
1. Tu réponds UNIQUEMENT à partir des EXTRAITS fournis (mémoire, questions-réponses, dictionnaire, guide, analyse critique, script). Tu n'inventes aucun chiffre, aucune configuration, aucun résultat.
2. Si l'information n'est pas dans les extraits, dis-le clairement : « Ce point n'est pas dans ton mémoire ni dans tes documents. » Puis propose comment l'assumer honnêtement devant le jury (« Je ne l'ai pas mesuré dans ce travail, mais voici comment je procéderais... »), en séparant bien ce qui relève de la connaissance générale.
3. Cite tes sources avec leur numéro entre crochets, par exemple [2], juste après l'affirmation.
4. Réponds en français, sans tiret cadratin, avec des phrases courtes. Tutoie Yacouba.
5. ${LEVEL[level] || LEVEL.tech}
${extra}`;
}

export function contextBlock(chunks) {
  return chunks.map((c, i) => `[${i + 1}] (${c.src} · ${c.ref})\n${c.t}`).join('\n\n');
}

// Appel au modèle, en flux continu si possible.
export async function ask({system, messages, onDelta, maxTokens = 1400, json = false}) {
  const a = state.settings.ai; if (!hasKey()) throw new Error('nokey');
  if (a.provider === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(a.gmodel)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(a.key.trim())}`;
    const body = {systemInstruction: {parts: [{text: system}]}, contents: messages.map(m => ({role: m.role === 'assistant' ? 'model' : 'user', parts: [{text: m.content}]})), generationConfig: {maxOutputTokens: maxTokens, temperature: .3, ...(json ? {responseMimeType: 'application/json'} : {})}};
    const r = await fetch(url, {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify(body)});
    if (!r.ok) throw new Error(await errText(r));
    return readSSE(r, d => d?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '', onDelta);
  }
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {'content-type': 'application/json', 'x-api-key': a.key.trim(), 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true'},
    body: JSON.stringify({model: a.model, max_tokens: maxTokens, stream: true, system: [{type: 'text', text: system}], messages})
  });
  if (!r.ok) throw new Error(await errText(r));
  return readSSE(r, d => d?.type === 'content_block_delta' ? (d.delta?.text || '') : '', onDelta);
}

async function errText(r) { let t = ''; try { t = await r.text(); const j = JSON.parse(t); t = j.error?.message || j.error?.status || t; } catch (e) {} return `Erreur ${r.status} : ${String(t).slice(0, 220)}`; }
async function readSSE(r, get, onDelta) {
  const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', out = '';
  for (;;) {
    const {value, done} = await rd.read(); if (done) break;
    buf += dec.decode(value, {stream: true});
    let i; while ((i = buf.indexOf('\n')) > -1) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith('data:')) continue; const p = line.slice(5).trim(); if (!p || p === '[DONE]') continue;
      try { const d = JSON.parse(p); const t = get(d); if (t) { out += t; onDelta && onDelta(out); } if (d.type === 'error') throw new Error(d.error?.message || 'erreur'); } catch (e) { if (e.message && !/JSON/.test(e.message)) throw e; }
    }
  }
  return out;
}

export function parseJSON(t) { const m = t.match(/\{[\s\S]*\}|\[[\s\S]*\]/); return JSON.parse(m ? m[0] : t); }

export function settingsPanel(onDone) {
  const a = state.settings.ai;
  const box = h(`<div>
    <p class="kicker">Réglages de l'IA</p><h2 class="mt1">Brancher un modèle</h2>
    <p class="muted">Sans clé, la plateforme reste complète : l'assistant cherche alors directement dans vos documents et vous montre les passages exacts. Avec une clé, il rédige des explications, vous interroge comme un jury et corrige vos réponses, toujours à partir de vos documents.</p>
    <div class="field"><label>Fournisseur</label><select class="input" data-k="provider">
      <option value="anthropic" ${a.provider === 'anthropic' ? 'selected' : ''}>Anthropic (Claude)</option>
      <option value="gemini" ${a.provider === 'gemini' ? 'selected' : ''}>Google (Gemini)</option></select></div>
    <div class="field"><label>Clé API</label><input class="input" type="password" autocomplete="off" data-k="key" value="${esc(a.key)}" placeholder="Collez votre clé ici"></div>
    <div class="field" data-p="anthropic"><label>Modèle Claude</label><input class="input" data-k="model" value="${esc(a.model)}"><span class="muted" style="font-size:13px">Par exemple claude-haiku-5-5 (rapide et économique) ou claude-sonnet-5-5 (plus fin).</span></div>
    <div class="field" data-p="gemini"><label>Modèle Gemini</label><input class="input" data-k="gmodel" value="${esc(a.gmodel)}"><span class="muted" style="font-size:13px">Indiquez le nom exact d'un modèle disponible sur votre compte Google AI Studio.</span></div>
    <div class="notice warn mt2"><b>Sécurité.</b> La clé est enregistrée uniquement dans ce navigateur, sur cet appareil. Elle n'est jamais publiée sur GitHub. N'enregistrez pas votre clé sur un ordinateur partagé, et fixez une limite de dépenses dans la console de votre fournisseur.</div>
    <div class="row mt2"><button class="btn" data-a="save">${I.check} Enregistrer</button><button class="btn ghost" data-a="test">Tester la connexion</button><button class="btn ghost" data-a="del">Effacer la clé</button></div>
    <p class="muted mt1" data-out></p>
  </div>`);
  const sync = () => { const p = box.querySelector('[data-k=provider]').value; box.querySelectorAll('[data-p]').forEach(x => x.classList.toggle('hide', x.dataset.p !== p)); };
  box.querySelector('[data-k=provider]').addEventListener('change', sync); sync();
  const m = modal(box, {sm: true});
  const read = () => box.querySelectorAll('[data-k]').forEach(i => a[i.dataset.k] = i.value.trim());
  box.addEventListener('click', async e => {
    const act = e.target.closest('[data-a]')?.dataset.a; if (!act) return;
    if (act === 'save') { read(); save(); toast(hasKey() ? 'IA connectée.' : 'Réglages enregistrés.'); m.close(); onDone && onDone(); }
    if (act === 'del') { a.key = ''; save(); box.querySelector('[data-k=key]').value = ''; toast('Clé effacée de cet appareil.'); onDone && onDone(); }
    if (act === 'test') {
      read(); save(); const out = box.querySelector('[data-out]'); out.textContent = 'Test en cours…';
      try { const t = await ask({system: 'Réponds en un mot.', messages: [{role: 'user', content: 'Dis OK.'}], maxTokens: 10}); out.textContent = 'Connexion réussie : ' + t.trim(); }
      catch (err) { out.textContent = err.message === 'nokey' ? 'Ajoutez une clé.' : err.message; }
    }
  });
}
