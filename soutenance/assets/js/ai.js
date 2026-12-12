// IA intégrée, 100 % open source et sans clé :
//  - WebLLM (Apache-2.0) : un modèle Qwen tourne dans le navigateur grâce à WebGPU, hors ligne après le premier téléchargement ;
//  - Ollama (MIT) : un modèle tourne sur le PC et le site lui parle sur http://localhost:11434.
// Dans tous les cas, la recherche dans les documents (BM25) se fait localement et fournit les extraits au modèle.
import {state, save} from './store.js';
import {norm, h, modal, esc, toast, I} from './ui.js';

// ------------------------------------------------------------------ recherche dans les documents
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

// ------------------------------------------------------------------ modèles proposés
export const WEB_MODELS = [
  {id: 'Qwen2.5-1.5B-Instruct', t: 'Rapide', size: '≈ 1,6 Go', d: 'Le plus léger. Pour un PC modeste ou un téléphone récent. Réponses correctes et rapides.'},
  {id: 'Qwen2.5-3B-Instruct', t: 'Recommandé', size: '≈ 2,5 Go', d: 'Le meilleur équilibre pour votre PC : bon français, explications plus justes, vitesse acceptable.'},
  {id: 'Qwen3.5-2B', t: 'Récent', size: '≈ 2,2 Go', d: 'Génération Qwen la plus récente, en taille moyenne. Mode « réflexion » désactivé pour répondre directement.'},
  {id: 'Qwen3-4B', t: 'Précis', size: '≈ 3,4 Go', d: 'Le plus fin, mais plus lent et plus gourmand en mémoire. Pour un PC avec une carte graphique dédiée.'}
];
export const OLLAMA_MODELS = [
  {id: 'qwen2.5:3b', size: '≈ 1,9 Go', d: 'Recommandé pour votre PC (16 Go de RAM, peu d\'espace disque).'},
  {id: 'qwen3:4b', size: '≈ 2,5 Go', d: 'Plus fin, un peu plus lent.'},
  {id: 'qwen2.5:7b', size: '≈ 4,7 Go', d: 'Nettement meilleur, mais lent sans carte graphique et demande de l\'espace disque.'}
];
const A = () => state.settings.ai;
const ORIGIN = 'https://aramayac.github.io';

// L'IA est utilisable si un moteur est choisi et, pour WebLLM, si le modèle a été téléchargé une fois.
export const hasAI = () => A().engine === 'ollama' || (A().engine === 'webllm' && !!A().wready);
export const hasKey = hasAI; // compatibilité avec les anciens modules
export const engineLabel = () => A().engine === 'ollama' ? `Ollama · ${A().omodel}` : A().engine === 'webllm' ? `Navigateur · ${A().wmodel}` : 'Recherche seule';

// ------------------------------------------------------------------ WebGPU et WebLLM
let gpuInfo = null;
export async function gpuCheck() {
  if (gpuInfo) return gpuInfo;
  if (!('gpu' in navigator)) return gpuInfo = {ok: false, why: 'Ce navigateur ne propose pas WebGPU. Utilisez Chrome ou Edge à jour.'};
  try {
    const ad = await navigator.gpu.requestAdapter({powerPreference: 'high-performance'});
    if (!ad) return gpuInfo = {ok: false, why: 'WebGPU est présent mais aucune carte graphique compatible n\'a été trouvée.'};
    let name = ''; try { const inf = ad.info || (ad.requestAdapterInfo && await ad.requestAdapterInfo()); name = [inf?.vendor, inf?.architecture, inf?.description].filter(Boolean).join(' '); } catch (e) {}
    return gpuInfo = {ok: true, f16: ad.features.has('shader-f16'), name, maxBuf: ad.limits.maxBufferSize};
  } catch (e) { return gpuInfo = {ok: false, why: e.message}; }
}
const fullId = async base => { const g = await gpuCheck(); return `${base}-${g.f16 ? 'q4f16_1' : 'q4f32_1'}-MLC`; };

let LIB = null, ENGINE = null, ENGINE_ID = null, LOADING = null;
const lib = async () => LIB || (LIB = await import('../vendor/web-llm/index.js'));

// Barre de progression globale pendant le chargement du modèle.
let bar = null;
function progress(p, text) {
  if (!bar) { bar = h(`<div class="toast" style="min-width:min(520px,92vw)"><div class="row sb"><b data-t>Chargement du modèle</b><span data-p></span></div><div class="bar mt1"><i data-b style="width:0"></i></div><p class="muted mb0" style="font-size:12px;margin-top:6px" data-x></p></div>`); bar.style.animation = 'none'; document.body.append(bar); }
  bar.querySelector('[data-p]').textContent = Math.round(p * 100) + ' %';
  bar.querySelector('[data-b]').style.width = Math.round(p * 100) + '%';
  bar.querySelector('[data-x]').textContent = (text || '').replace(/\[[^\]]*\]\s*/, '').slice(0, 140);
}
const doneBar = () => { if (bar) { bar.remove(); bar = null; } };

export async function loadWeb(base = A().wmodel, onProg) {
  const g = await gpuCheck(); if (!g.ok) throw new Error(g.why);
  const id = await fullId(base);
  if (ENGINE && ENGINE_ID === id) return ENGINE;
  if (LOADING) return LOADING;
  LOADING = (async () => {
    const L = await lib();
    if (ENGINE) { try { await ENGINE.unload(); } catch (e) {} ENGINE = null; }
    const worker = new Worker(new URL('./llm-worker.js', import.meta.url), {type: 'module'});
    const eng = await L.CreateWebWorkerMLCEngine(worker, id, {initProgressCallback: r => { (onProg || progress)(r.progress || 0, r.text); }}, {context_window_size: 6144});
    ENGINE = eng; ENGINE_ID = id; return eng;
  })();
  try { return await LOADING; } finally { LOADING = null; if (!onProg) doneBar(); }
}
export async function webCached(base) { try { const L = await lib(); return await L.hasModelInCache(await fullId(base)); } catch (e) { return false; } }
export async function webDelete(base) { const L = await lib(); await L.deleteModelAllInfoInCache(await fullId(base)); if (A().wmodel === base) { A().wready = ''; save(); } }

// ------------------------------------------------------------------ prompts
const LEVEL = {
  simple: "Explique comme à quelqu'un qui ne connaît rien à l'informatique : phrases courtes, une image de la vie courante, aucun sigle sans explication.",
  tech: "Explique au niveau d'un technicien réseau : termes exacts, protocoles, ports, adresses, logique de configuration.",
  ing: "Explique au niveau ingénieur : chiffres exacts, preuves (figures, tableaux), limites, compromis et ce qu'il faudrait faire en production."
};
export function systemPrompt(level = 'tech', extra = '') {
  return `Tu es le tuteur de Yacouba ARAMA pour la soutenance de son mémoire de Licence 3 Réseaux Informatiques (ISI Keur Massar) : « Conception et sécurisation d'une infrastructure réseau d'entreprise », soutenance le 19 décembre 2026.
Règles :
1. Réponds UNIQUEMENT avec les informations des EXTRAITS fournis. N'invente aucun chiffre, aucune configuration, aucun résultat.
2. Si la réponse n'est pas dans les extraits, écris : « Ce point n'est pas dans ton mémoire ni dans tes documents. » Puis conseille de dire au jury : « Nous ne l'avons pas mesuré dans ce travail, mais voici comment nous procéderions. »
3. Après chaque information, indique sa source entre crochets, par exemple [2].
4. Réponds en français, tutoie Yacouba, phrases courtes, pas de tiret cadratin.
6. Dans les phrases que Yacouba doit dire au jury : « nous » pour le travail réalisé avec son encadreur (problématique, choix, configuration, essais, résultats, mémoire), avec les accords au singulier (« nous avons mesuré », « nous sommes convaincu ») ; « je » pour lui-même en tant qu'orateur (présentation personnelle, annonce du plan, reformulation d'une question, remerciements). Pas de « nous » partout.
5. ${LEVEL[level] || LEVEL.tech}
${extra}`;
}
export function contextBlock(chunks, max = 1100) {
  return chunks.map((c, i) => `[${i + 1}] (${c.src} · ${c.ref})\n${c.t.length > max ? c.t.slice(0, max) + ' …' : c.t}`).join('\n\n');
}
const strip = t => t.replace(/<think>[\s\S]*?(<\/think>|$)/g, '').replace(/^\s+/, '');

// ------------------------------------------------------------------ appel au modèle
export async function ask({system, messages, onDelta, maxTokens = 900, json = false}) {
  const a = A();
  if (a.engine === 'ollama') {
    let r;
    try {
      r = await fetch(a.ourl.replace(/\/$/, '') + '/api/chat', {method: 'POST', headers: {'content-type': 'application/json'},
        body: JSON.stringify({model: a.omodel, stream: true, think: false, ...(json ? {format: 'json'} : {}), options: {temperature: .3, num_ctx: 8192, num_predict: maxTokens}, messages: [{role: 'system', content: system}, ...messages]})});
    } catch (e) { throw new Error(`Ollama ne répond pas sur ${a.ourl}. Vérifiez qu'Ollama est lancé et que OLLAMA_ORIGINS autorise ${ORIGIN} (voir Réglages de l'IA).`); }
    if (!r.ok) { const t = await r.text().catch(() => ''); throw new Error(`Ollama : erreur ${r.status}. ${/not found/i.test(t) ? `Le modèle ${a.omodel} n'est pas installé : lancez « ollama pull ${a.omodel} ».` : t.slice(0, 200)}`); }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', out = '';
    for (;;) {
      const {value, done} = await rd.read(); if (done) break;
      buf += dec.decode(value, {stream: true}); let i;
      while ((i = buf.indexOf('\n')) > -1) { const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1); if (!line) continue; try { const d = JSON.parse(line); if (d.error) throw new Error(d.error); const t = d.message?.content || ''; if (t) { out += t; onDelta && onDelta(strip(out)); } } catch (e) { if (!/JSON/.test(e.message)) throw e; } }
    }
    return strip(out);
  }
  if (a.engine === 'webllm') {
    const eng = await loadWeb();
    const req = {messages: [{role: 'system', content: system}, ...messages], stream: true, temperature: .3, max_tokens: maxTokens, extra_body: {enable_thinking: false}};
    if (json) req.response_format = {type: 'json_object'};
    let out = '';
    const it = await eng.chat.completions.create(req);
    for await (const ch of it) { const t = ch.choices?.[0]?.delta?.content || ''; if (t) { out += t; onDelta && onDelta(strip(out)); } }
    return strip(out);
  }
  throw new Error('noai');
}

export function parseJSON(t) { const m = t.match(/\{[\s\S]*\}|\[[\s\S]*\]/); return JSON.parse(m ? m[0] : t); }

// ------------------------------------------------------------------ panneau de réglages
export function settingsPanel(onDone) {
  const a = A();
  const box = h(`<div>
    <p class="kicker">Réglages de l'IA</p><h2 class="mt1">Une IA libre, sans clé.</h2>
    <p class="muted">Tout est open source et gratuit. Le modèle lit les passages de vos documents trouvés par la recherche, puis rédige la réponse. Rien ne part vers un service payant.</p>
    <div class="chips mt2" data-eng>
      <button class="chip" data-e="webllm">${I.spark} Dans le navigateur</button>
      <button class="chip" data-e="ollama">Sur mon PC (Ollama)</button>
      <button class="chip" data-e="off">Recherche seule</button>
    </div>
    <div class="mt2" data-pane="webllm">
      <div class="notice" data-gpu>Vérification de la carte graphique…</div>
      <p class="mt2"><b>WebLLM</b> (licence Apache 2.0) fait tourner un modèle <b>Qwen</b> (licence Apache 2.0) directement dans Chrome ou Edge grâce à WebGPU. Le modèle est téléchargé une seule fois depuis Hugging Face, puis il fonctionne <b>hors connexion</b>.</p>
      <div class="stack mt1" data-models>${WEB_MODELS.map(m => `<label class="card" style="display:flex;gap:12px;align-items:flex-start;padding:14px;cursor:pointer"><input type="radio" name="wm" value="${m.id}" ${a.wmodel === m.id ? 'checked' : ''} style="margin-top:5px;accent-color:var(--orange)"><span style="flex:1"><b>${m.t}</b> · ${m.id} <span class="muted">${m.size}</span><br><span class="muted" style="font-size:14px">${m.d}</span><span class="tag mt1" data-c="${m.id}" style="display:none">Déjà téléchargé</span></span></label>`).join('')}</div>
      <div class="row mt2"><button class="btn orange" data-a="dl">${I.arrow} Télécharger et activer</button><button class="btn ghost sm" data-a="del">Supprimer ce modèle de l'appareil</button></div>
      <div class="mt1 hide" data-prog><div class="row sb"><b>Téléchargement</b><span data-pp>0 %</span></div><div class="bar mt1"><i data-pb style="width:0"></i></div><p class="muted" style="font-size:12px" data-px></p></div>
    </div>
    <div class="mt2 hide" data-pane="ollama">
      <p><b>Ollama</b> (licence MIT) fait tourner le modèle sur votre PC, sans carte graphique obligatoire. Le site lui parle directement, en local.</p>
      <ol style="padding-left:20px;line-height:1.7">
        <li>Installez Ollama depuis <a href="https://ollama.com/download" target="_blank" rel="noopener">ollama.com/download</a>.</li>
        <li>Dans PowerShell, autorisez le site, puis redémarrez Ollama :<br><code class="mono" style="background:var(--bg-2);padding:4px 8px;display:inline-block;margin-top:4px;word-break:break-all;white-space:normal">[Environment]::SetEnvironmentVariable("OLLAMA_ORIGINS","${ORIGIN}","User")</code></li>
        <li>Téléchargez le modèle :<br><code class="mono" style="background:var(--bg-2);padding:4px 8px;display:inline-block;margin-top:4px" data-pull>ollama pull ${esc(a.omodel)}</code></li>
        <li>Cliquez « Tester ». Si Chrome demande d'autoriser l'accès au réseau local, acceptez.</li>
      </ol>
      <div class="field"><label>Modèle</label><select class="input" data-k="omodel">${OLLAMA_MODELS.map(m => `<option value="${m.id}" ${a.omodel === m.id ? 'selected' : ''}>${m.id} · ${m.size} · ${m.d}</option>`).join('')}${OLLAMA_MODELS.some(m => m.id === a.omodel) ? '' : `<option selected>${esc(a.omodel)}</option>`}</select></div>
      <div class="field"><label>Adresse d'Ollama</label><input class="input" data-k="ourl" value="${esc(a.ourl)}"></div>
      <div class="row"><button class="btn orange" data-a="test">Tester et activer</button></div>
    </div>
    <div class="mt2 hide" data-pane="off"><p>L'assistant cherche dans vos documents et affiche les passages exacts, sans modèle de langage. Les QCM, cartes, jeux, jury et oral fonctionnent entièrement sans IA.</p><button class="btn" data-a="off">Utiliser la recherche seule</button></div>
    <p class="mt2" data-out></p>
  </div>`);
  const m = modal(box, {sm: true});
  let eng = a.engine === 'ollama' ? 'ollama' : 'webllm';
  const out = box.querySelector('[data-out]');
  const sync = () => { box.querySelectorAll('[data-e]').forEach(b => b.classList.toggle('on', b.dataset.e === eng)); box.querySelectorAll('[data-pane]').forEach(p => p.classList.toggle('hide', p.dataset.pane !== eng)); };
  sync();
  gpuCheck().then(g => {
    const n = box.querySelector('[data-gpu]');
    n.className = 'notice ' + (g.ok ? '' : 'warn');
    n.innerHTML = g.ok ? `<b>WebGPU disponible.</b> ${esc(g.name || 'Carte graphique détectée')}${g.f16 ? '' : ' (calcul en 32 bits : un peu plus lent)'}. Commencez par le modèle « Recommandé » ; s'il est trop lent, prenez « Rapide ».`
      : `<b>WebGPU indisponible ici.</b> ${esc(g.why)} Utilisez Chrome ou Edge à jour, ou choisissez « Sur mon PC (Ollama) ».`;
    if (!g.ok) box.querySelector('[data-a=dl]').disabled = true;
  });
  WEB_MODELS.forEach(mm => webCached(mm.id).then(c => { const t = box.querySelector(`[data-c="${mm.id}"]`); if (t && c) t.style.display = 'inline-block'; }));
  box.querySelector('[data-k=omodel]').addEventListener('change', e => box.querySelector('[data-pull]').textContent = 'ollama pull ' + e.target.value);
  box.addEventListener('click', async e => {
    const b = e.target.closest('[data-e]'); if (b) { eng = b.dataset.e; sync(); out.textContent = ''; }
    const act = e.target.closest('[data-a]')?.dataset.a; if (!act) return;
    const wm = box.querySelector('input[name=wm]:checked')?.value || WEB_MODELS[1].id;
    if (act === 'dl') {
      const p = box.querySelector('[data-prog]'); p.classList.remove('hide'); out.textContent = '';
      e.target.closest('button').disabled = true;
      try {
        await loadWeb(wm, (v, t) => { box.querySelector('[data-pp]').textContent = Math.round(v * 100) + ' %'; box.querySelector('[data-pb]').style.width = Math.round(v * 100) + '%'; box.querySelector('[data-px]').textContent = (t || '').slice(0, 160); });
        a.engine = 'webllm'; a.wmodel = wm; a.wready = wm; save();
        out.innerHTML = '<b class="c">Modèle prêt.</b> Il est enregistré dans ce navigateur et fonctionnera même sans connexion.';
        toast('IA activée dans le navigateur.'); onDone && onDone();
      } catch (err) { const msg = String(err && (err.message || err)); out.innerHTML = `<span class="o"><b>Échec du chargement.</b> ${/fetch|network|Failed|Load failed/i.test(msg) ? 'Téléchargement impossible : vérifiez la connexion Internet (le modèle vient de huggingface.co).' : esc(msg)}</span> Essayez le modèle « Rapide », fermez les autres onglets, ou passez par Ollama.`; }
      e.target.closest('button').disabled = false;
    }
    if (act === 'del') { await webDelete(wm); out.textContent = `Modèle ${wm} supprimé de cet appareil.`; box.querySelector(`[data-c="${wm}"]`).style.display = 'none'; onDone && onDone(); }
    if (act === 'test') {
      box.querySelectorAll('[data-k]').forEach(i => a[i.dataset.k] = i.value.trim()); const prev = a.engine; a.engine = 'ollama'; out.textContent = 'Test en cours (le premier chargement du modèle peut prendre une minute)…';
      try { const t = await ask({system: 'Réponds en un seul mot.', messages: [{role: 'user', content: 'Dis OK.'}], maxTokens: 8}); save(); out.innerHTML = `<b class="c">Connexion réussie.</b> Réponse : ${esc(t.trim())}`; toast('IA activée via Ollama.'); onDone && onDone(); }
      catch (err) { a.engine = prev; out.innerHTML = `<span class="o">${esc(err.message)}</span>`; }
    }
    if (act === 'off') { a.engine = 'off'; save(); toast('Mode recherche seule.'); m.close(); onDone && onDone(); }
  });
}
