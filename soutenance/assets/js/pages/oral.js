import {VERSION} from '../version.js';
import {state, save} from '../store.js';
import {h, esc, toast, I, mmss} from '../ui.js';
import {listen, analyze, speak, stopSpeak, canListen, canSpeak, keywords, tokens, silentNote, micMode, MIC_MODES} from '../speech.js';
import {breathing} from '../timer.js';
import {coach, virelangues} from '../../data/coach.js';
import S9 from '../../data/script.js';
import S8 from '../../data/script_v8.js';
import {bank, alt, focus, rules, conv, liaisons} from '../../data/conseils.js';

let SCRIPT = S9, TOTAL = 0;
const pickVersion = () => { SCRIPT = state.settings.scriptV === 'v8' ? S8 : S9; TOTAL = SCRIPT.reduce((a, s) => a + s.dur, 0); };
pickVersion();
const img = n => `assets/img/slides/${String(n).padStart(2, '0')}.jpg?v=${VERSION}`;
const TABS = [['slides', 'Diapositive par diapositive'], ['run', 'Répétition complète'], ['coach', 'Coaching'], ['breath', 'Respiration'], ['warm', 'Échauffement vocal']];

export function render(root, _, params) {
  let tab = params.t || 'slides';
  const el = h(`<div class="fade">
    <section class="pagehead"><div class="wrap"><span class="kicker">08 · Oral et script</span><h1>Parler avec aisance.</h1>
      <p class="lead">Votre présentation de ${SCRIPT.length} diapositives (environ ${Math.round(TOTAL / 60)} minutes au débit posé de 130 mots par minute), avec le script exact, le minutage, l'enregistrement de votre voix et les mesures : débit, mots parasites, pauses, part du script réellement dite.</p>
      <div class="row mt2" data-ver><span class="muted" style="font-size:13px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">Version du script</span><button class="chip" data-v="v9">v10 · « nous » pour le travail (demandée par l'établissement)</button><button class="chip" data-v="v8">v8 · tout au « je »</button></div>
      <div class="chips mt2" data-tabs>${TABS.map(([k, t]) => `<button class="chip" data-t="${k}">${t}</button>`).join('')}</div></div></section>
    <div data-body></div></div>`);
  root.append(el);
  const body = el.querySelector('[data-body]'); let cl = null;
  const draw = () => {
    try { cl && cl(); } catch (e) {} cl = null; body.innerHTML = '';
    el.querySelectorAll('[data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
    cl = ({slides, run, coach: coachTab, breath, warm})[tab](body, params);
  };
  const syncV = () => el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === (state.settings.scriptV || 'v9')));
  syncV();
  el.querySelector('[data-ver]').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; state.settings.scriptV = b.dataset.v; save(); pickVersion(); syncV(); draw(); toast(b.dataset.v === 'v9' ? 'Script v10 : « nous » pour le travail.' : 'Script v8 : tout au « je ».'); });
  el.querySelector('[data-tabs]').addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (b) { tab = b.dataset.t; history.replaceState(null, '', '#/oral?t=' + tab); draw(); } });
  draw();
  return () => { try { cl && cl(); } catch (e) {} stopSpeak(); };
}

// ------------------------------------------------------------ diapositive par diapositive
function maskText(text, level) {
  if (!level) return esc(text);
  let i = 0;
  return text.split(/(\s+)/).map(w => {
    if (/^\s+$/.test(w) || !w) return w;
    const core = w.replace(/[«»"(),.;:!?]/g, '');
    const important = core.length > 3 || /\d/.test(core);
    i++;
    let hide = false;
    if (level === 1) hide = important && i % 3 === 0;
    if (level === 2) hide = important && i % 3 !== 1;
    if (level === 3) return `<span class="mask" title="${esc(w)}" data-w="${esc(w)}">${esc(w[0] || '')}${'·'.repeat(Math.max(0, Math.min(6, w.length - 1)))}</span>`;
    return hide ? `<span class="mask" data-w="${esc(w)}">${esc(w)}</span>` : esc(w);
  }).join('');
}

function slides(body, params) {
  let n = Math.min(SCRIPT.length, Math.max(1, +params.s || 1)), level = 0, S = null;
  const el = h(`<section class="sec"><div class="wrap">
    <div style="overflow-x:auto;padding-bottom:8px"><div class="row" style="flex-wrap:nowrap;gap:8px" data-strip>${SCRIPT.map(s => `<button data-n="${s.n}" style="border:2px solid transparent;padding:0;background:none;cursor:pointer;flex:0 0 auto;position:relative" title="${esc(s.t)}"><img src="${img(s.im || s.n)}" width="128" height="72" loading="lazy" alt="Diapositive ${s.n}" style="width:128px;height:72px;object-fit:cover"><span style="position:absolute;left:4px;top:4px;background:var(--fg);color:var(--bg);font-size:11px;font-weight:700;padding:1px 5px">${s.n}${(state.oral.slides[s.n]?.reps || 0) >= 2 ? ' ✓' : ''}</span></button>`).join('')}</div></div>
    <div class="stage mt2" data-stage></div></div></section>`);
  body.append(el);
  const stage = el.querySelector('[data-stage]');
  const draw = () => {
    const s = SCRIPT[n - 1]; const st = state.oral.slides[n] || {};
    el.querySelectorAll('[data-strip] button').forEach(b => b.style.borderColor = +b.dataset.n === n ? 'var(--orange)' : 'transparent');
    el.querySelector(`[data-strip] button[data-n="${n}"]`)?.scrollIntoView({block: 'nearest', inline: 'center'});
    const text = s.say.join('\n\n');
    stage.innerHTML = `<div>
        <img class="slide" src="${img(s.im || n)}" alt="Diapositive ${n} : ${esc(s.t)}">
        <div class="row sb mt1"><button class="btn ghost sm" data-a="prev" ${n === 1 ? 'disabled' : ''}>${I.back} Précédente</button><span class="muted">${esc(s.part)}</span><button class="btn ghost sm" data-a="next" ${n === SCRIPT.length ? 'disabled' : ''}>Suivante ${I.arrow}</button></div>
        ${s.shows ? `<p class="mt2"><b>À l'écran.</b> ${esc(s.shows)}</p>` : ''}
        ${s.ex ? `<div class="analog mt1"><b>Image concrète</b>${esc(s.ex)}</div>` : ''}
        ${s.tip ? `<p><b>Conseil.</b> ${esc(s.tip)}</p>` : ''}
        ${s.q ? `<p><b>Si on vous demande.</b> ${esc(s.q)}</p>` : ''}
        ${focus[s.n] ? `<div class="card mt1" style="border-left:4px solid var(--cobalt)"><span class="kicker">Phrase de secours</span><p class="mt1" style="color:var(--fg);font-weight:600">${esc(focus[s.n][0])}</p><p class="muted mb0" style="font-size:13px">Mot à appuyer : <b>${esc(focus[s.n][1])}</b>. En cas de trou de mémoire : cette phrase, la transition, puis clic.</p></div>` : ''}
        ${alt[s.n] ? `<p class="mt1"><b>Transition de rechange.</b> <i>${esc(alt[s.n])}</i></p>` : ''}
        ${(s.src || []).map(x => `<p class="muted" style="font-size:13px"><b>Source.</b> ${esc(x)}</p>`).join('')}
      </div>
      <div>
        <span class="kicker">Diapositive ${n} · ${esc(s.t)}</span>
        <div class="row sb mt1"><span class="tag">Cible : ${s.dur} s</span><span class="muted" style="font-size:13px">${st.reps ? `Répétée ${st.reps} fois${st.cov != null ? ` · meilleure couverture ${st.cov} %` : ''}` : 'Pas encore répétée'}</span></div>
        <div class="field mt2"><label>Masquer le texte pour mémoriser</label><div class="chips" data-lv>${['Texte complet', '1 mot sur 3', '2 mots sur 3', 'Initiales seules'].map((t, i) => `<button class="chip ${i === level ? 'on' : ''}" data-l="${i}">${t}</button>`).join('')}</div></div>
        <div class="say mt1" data-say>${s.say.map(p => `<p>${maskText(p, level)}</p>`).join('')}${s.tr ? `<p class="tr">${maskText(s.tr, level)}</p>` : ''}</div>
        <p class="muted" style="font-size:13px">${level ? 'Cliquez un mot masqué pour le révéler.' : ''}</p>
        <div class="row mt2">
          ${canSpeak ? `<button class="btn ghost sm" data-a="hear">${I.vol} Écouter le texte</button>` : ''}
          <button class="btn orange" data-a="rec">${I.mic} M'enregistrer</button>
        </div>
        <p class="muted mt1" style="font-size:13px">Micro : <b>${esc(MIC_MODES[micMode()])}</b> · <a href="#/progres">changer</a></p>
        <div class="mt2 hide" data-live><div class="meter"><i data-m style="width:0"></i></div><div class="row sb mt1"><b class="num" style="font-size:34px" data-c>0:00</b><span class="muted">cible ${s.dur} s</span></div><div class="card mt1" style="min-height:80px" data-tx><span class="muted">${canListen ? 'Parlez…' : 'Enregistrement en cours (la transcription automatique demande Chrome ou Edge).'}</span></div></div>
        <div data-res class="mt2"></div>
      </div>`;
  };
  draw();
  el.addEventListener('click', async e => {
    const nb = e.target.closest('[data-strip] [data-n]'); if (nb) { if (S) return toast('Arrêtez l\'enregistrement d\'abord.'); n = +nb.dataset.n; level = 0; draw(); return; }
    const lv = e.target.closest('[data-l]'); if (lv) { level = +lv.dataset.l; draw(); return; }
    const mk = e.target.closest('.mask'); if (mk) { mk.classList.add('rev'); mk.textContent = mk.dataset.w; return; }
    const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
    const s = SCRIPT[n - 1];
    if (a === 'prev' && n > 1 && !S) { n--; level = 0; draw(); }
    if (a === 'next' && n < SCRIPT.length && !S) { n++; level = 0; draw(); }
    if (a === 'hear') speak(s.say.join(' ') + (s.tr ? ' ' + s.tr : ''), {rate: 1});
    if (a === 'rec') {
      const btn = e.target.closest('[data-a]'); const live = stage.querySelector('[data-live]');
      if (!S) {
        stopSpeak(); live.classList.remove('hide'); stage.querySelector('[data-res]').innerHTML = '';
        btn.innerHTML = `${I.stop} Arrêter`; const t0 = Date.now();
        S = listen({onText: t => stage.querySelector('[data-tx]').textContent = t, onLevel: v => stage.querySelector('[data-m]').style.width = v * 100 + '%'});
        S.int = setInterval(() => { const c = stage.querySelector('[data-c]'); if (c) { const d = (Date.now() - t0) / 1000; c.textContent = mmss(d); c.style.color = d > s.dur * 1.15 ? 'var(--orange)' : ''; } }, 250);
      } else {
        clearInterval(S.int); const r = await S.stop(); S = null; btn.innerHTML = `${I.mic} Recommencer`; live.classList.add('hide');
        if (r.err === 'micro' && !r.text) { stage.querySelector('[data-res]').innerHTML = '<p class="notice warn">Micro inaccessible : autorisez-le dans le navigateur.</p>'; return; }
        const heard = canListen && !!r.text.trim();
        const ref = s.say.join(' ') + ' ' + (s.tr || ''); const m = analyze(r.text, r.dur, heard ? ref : ''); const jeRef = analyze(ref, 60).je;
        const st = state.oral.slides[n] = state.oral.slides[n] || {reps: 0}; st.reps++; st.dur = Math.round(r.dur); if (m.cov != null) st.cov = Math.max(st.cov || 0, m.cov); save();
        const diff = Math.round(r.dur - s.dur);
        stage.querySelector('[data-res]').innerHTML = `<div class="metrics">
          <div class="${Math.abs(diff) <= s.dur * .2 ? 'good' : 'warn'}"><b>${mmss(r.dur)}</b><span>${diff > 0 ? '+' + diff + ' s sur la cible' : diff < 0 ? diff + ' s sous la cible' : 'pile la cible'}</span></div>
          ${heard ? `<div class="${m.wpm >= 110 && m.wpm <= 150 ? 'good' : 'warn'}"><b>${m.wpm}</b><span>mots / min (cible 130)</span></div>
          <div class="${m.cov >= 75 ? 'good' : 'warn'}"><b>${m.cov ?? '–'}%</b><span>du script dit</span></div>
          <div class="${m.fill <= 1 ? 'good' : 'warn'}"><b>${m.fill}</b><span>mots parasites</span></div>
          <div class="${m.je > jeRef ? 'warn' : 'good'}"><b>${m.je}</b><span>« je / mon / ma » (script : ${jeRef})</span></div>` : ''}
          <div><b>${r.pauses}</b><span>pauses marquées</span></div></div>
          ${!heard ? `<p class="notice warn mt2">${esc(silentNote(r))}</p>` : ''}
          ${r.blob ? `<audio controls class="mt2" style="width:100%" src="${URL.createObjectURL(r.blob)}"></audio>` : ''}
          ${m.missing && m.missing.length ? `<div class="card mt2"><span class="kicker">Mots clés du script non prononcés</span><div class="chips mt1">${m.missing.slice(0, 24).map(w => `<span class="chip">${esc(w)}</span>`).join('')}</div></div>` : ''}
          ${m.fill ? `<p class="muted mt1">Mots parasites : ${Object.entries(m.fillers).map(([w, c]) => `« ${esc(w)} » × ${c}`).join(', ')}. Remplacez-les par une pause.</p>` : ''}
          <p class="muted mt1">${m.wpm > 150 ? 'Vous parlez vite : ralentissez et marquez une pause après chaque chiffre.' : m.wpm && m.wpm < 105 ? 'Débit lent : enchaînez davantage, surtout sur les transitions.' : ''}</p>`;
      }
    }
  });
  return () => { if (S) { clearInterval(S.int); S.stop(); } stopSpeak(); };
}

// ------------------------------------------------------------ répétition complète
function run(body) {
  const runs = state.oral.runs.slice(-5).reverse();
  const el = h(`<section class="sec"><div class="wrap" style="max-width:900px">
    <span class="kicker">Répétition générale</span><h2 class="mt1">Comme le jour J.</h2>
    <p class="lead">Plein écran, diapositive courante et suivante, chronomètre global et par diapositive, avance ou retard sur le minutage, points de contrôle aux diapositives 10, 22 et 30. Flèches du clavier ou Espace pour avancer.</p>
    <div class="row mt1"><label class="toggle"><input type="checkbox" data-notes checked> Afficher le script (décochez pour réciter de mémoire)</label></div>
    <div class="row"><label class="toggle"><input type="checkbox" data-rec ${canListen ? 'checked' : ''}> Enregistrer et analyser ma voix</label></div>
    <div class="row mt2"><button class="btn orange" data-go>${I.full} Lancer la répétition</button></div>
    ${runs.length ? `<hr class="hr"><span class="kicker">Mes répétitions</span><div class="tblwrap mt1"><table class="tbl"><thead><tr><th>Date</th><th>Durée</th><th>Débit</th><th>Mots parasites</th></tr></thead><tbody>${runs.map(r => `<tr><td>${new Date(r.at).toLocaleString('fr-FR', {dateStyle: 'short', timeStyle: 'short'})}</td><td class="num" style="font-size:20px">${mmss(r.total)}</td><td>${r.wpm || '–'} mots/min</td><td>${r.fill ?? '–'}</td></tr>`).join('')}</tbody></table></div>` : ''}
  </div></section>`);
  body.append(el);
  let ov = null, S = null, tm = null;
  const start = () => {
    const showNotes = el.querySelector('[data-notes]').checked, doRec = el.querySelector('[data-rec]').checked;
    let i = 0, t0 = Date.now(), ts = Date.now(); const per = [];
    const cum = k => SCRIPT.slice(0, k + 1).reduce((a, s) => a + s.dur, 0);
    ov = h(`<div class="rehearse"><div class="rtop"><div class="row"><span class="kicker" style="color:#fff">Répétition</span><b data-i></b></div>
      <div class="row"><span class="big" data-tot>0:00</span><span class="pace ok" data-pace>À l'heure</span></div><button class="btn ghost sm" data-x>Terminer</button></div>
      <div class="rmain"><div><img data-img alt=""><div class="row sb mt1"><span data-st class="num" style="font-size:28px"></span><span data-tgt style="color:#9A9AA2"></span></div><div class="meter mt1" style="background:#222"><i data-m style="width:0"></i></div></div>
      <div><p style="color:#9A9AA2;margin:0 0 6px">Suivante</p><img data-nx alt="" style="opacity:.7;max-width:320px"><div data-notes class="say mt2" style="font-size:17px;color:#e6e6ea"></div></div></div>
      <div class="rbot"><button class="btn ghost" data-p>${I.back} Précédente</button><button class="btn orange" data-n>Suivante ${I.arrow}</button></div></div>`);
    document.body.append(ov);
    const draw = () => {
      const s = SCRIPT[i]; ov.querySelector('[data-i]').textContent = `${i + 1} / ${SCRIPT.length} · ${s.t}`;
      ov.querySelector('[data-img]').src = img(s.im || s.n); const nx = SCRIPT[i + 1]; ov.querySelector('[data-nx]').src = nx ? img(nx.im || nx.n) : ''; ov.querySelector('[data-nx]').style.visibility = nx ? 'visible' : 'hidden';
      ov.querySelector('[data-tgt]').textContent = `cible ${s.dur} s` + ([10, 22, 30].includes(s.n) && SCRIPT === S8 || [10, 22, 31].includes(s.n) && SCRIPT !== S8 ? ` · point de contrôle : fin vers ${mmss(cum(i))}` : '');
      ov.querySelector('[data-notes]').innerHTML = showNotes ? s.say.map(p => `<p>${esc(p)}</p>`).join('') + (s.tr ? `<p class="tr">${esc(s.tr)}</p>` : '') : '';
    };
    const go = d => { const now = Date.now(); per[i] = (per[i] || 0) + (now - ts) / 1000; ts = now; i = Math.max(0, Math.min(29, i + d)); draw(); };
    tm = setInterval(() => {
      const tot = (Date.now() - t0) / 1000, sl = (Date.now() - ts) / 1000, s = SCRIPT[i];
      ov.querySelector('[data-tot]').textContent = mmss(tot); const st = ov.querySelector('[data-st]'); st.textContent = mmss(sl); st.style.color = sl > s.dur * 1.2 ? '#FF8A65' : '#F2F2EF';
      const expect = cum(i) - s.dur + Math.min(sl, s.dur); const delta = tot - expect; const p = ov.querySelector('[data-pace]');
      p.className = 'pace ' + (delta > 20 ? 'late' : delta < -20 ? 'ahead' : 'ok'); p.textContent = delta > 20 ? `Retard ${Math.round(delta)} s` : delta < -20 ? `Avance ${Math.round(-delta)} s` : 'À l\'heure';
    }, 250);
    const finish = async () => {
      clearInterval(tm); go(0); const total = (Date.now() - t0) / 1000; let m = {wpm: 0, fill: 0};
      if (S) { const r = await S.stop(); S = null; m = analyze(r.text, r.dur); }
      document.removeEventListener('keydown', key); ov.remove(); ov = null;
      state.oral.runs.push({at: Date.now(), total: Math.round(total), wpm: m.wpm, fill: m.fill, per: per.map(x => Math.round(x || 0))}); save();
      const rows = SCRIPT.map((s, k) => [s, Math.round(per[k] || 0)]);
      body.innerHTML = ''; body.append(h(`<section class="sec"><div class="wrap" style="max-width:900px"><span class="kicker">Bilan de la répétition</span><h1 class="display mt1" style="font-size:clamp(70px,12vw,140px)">${mmss(total)}</h1>
        <p class="lead">Cible : environ ${mmss(TOTAL)} pour 15 minutes accordées. ${total > 15 * 60 ? 'Au-delà de 15 minutes : appliquez les raccourcis du coaching « Si vous êtes en retard ».' : 'Dans le temps imparti.'}</p>
        ${m.wpm ? `<div class="metrics mt2"><div class="${m.wpm >= 110 && m.wpm <= 150 ? 'good' : 'warn'}"><b>${m.wpm}</b><span>mots / min</span></div><div class="${m.fill <= 8 ? 'good' : 'warn'}"><b>${m.fill}</b><span>mots parasites</span></div></div>` : ''}
        <div class="tblwrap mt2"><table class="tbl"><thead><tr><th>Diapositive</th><th>Cible</th><th>Réel</th></tr></thead><tbody>${rows.map(([s, d]) => `<tr><td>${s.n}. ${esc(s.t)}</td><td>${s.dur} s</td><td style="color:${d > s.dur * 1.3 ? 'var(--orange)' : d && d < s.dur * .6 ? 'var(--cobalt)' : 'inherit'};font-weight:600">${d} s</td></tr>`).join('')}</tbody></table></div>
        <div class="row mt2"><a class="btn" href="#/oral?t=run" onclick="setTimeout(()=>location.reload())">Nouvelle répétition</a><a class="btn ghost" href="#/oral?t=slides">Retravailler une diapositive</a></div></div></section>`));
    };
    const key = e => { if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); if (i === 29) finish(); else go(1); } if (['ArrowLeft', 'PageUp'].includes(e.key)) go(-1); if (e.key === 'Escape') finish(); };
    document.addEventListener('keydown', key);
    ov.addEventListener('click', e => { if (e.target.closest('[data-n]')) { if (i === 29) finish(); else go(1); } if (e.target.closest('[data-p]')) go(-1); if (e.target.closest('[data-x]')) finish(); });
    if (doRec) S = listen({onLevel: v => { const m = ov && ov.querySelector('[data-m]'); if (m) m.style.width = v * 100 + '%'; }});
    draw();
    try { ov.requestFullscreen && ov.requestFullscreen().catch(() => {}); } catch (e) {}
  };
  el.querySelector('[data-go]').onclick = start;
  return () => { clearInterval(tm); if (S) S.stop(); if (ov) ov.remove(); };
}

// ------------------------------------------------------------ coaching
function coachTab(body) {
  body.append(h(`<section class="sec alt"><div class="wrap">
    <div class="head"><div><span class="kicker">Exigence de l'établissement</span><h2 class="mt1">« Nous » ou « je ».</h2></div><p>« Nous » pour le travail réalisé avec votre encadreur : problématique, choix, configuration, essais, résultats. « Je » pour vous, l'orateur : votre nom, l'annonce du plan, la conclusion, les remerciements. Une seule personne par phrase.</p></div>
    <div class="grid g2">
      <div class="card"><span class="no">LES RÈGLES</span><ul class="keys mt1">${rules.map(([a, b]) => `<li><b>${esc(a)}.</b> <span style="font-weight:400">${esc(b)}</span></li>`).join('')}</ul></div>
      <div class="stack">
        <div class="card"><span class="no">CE QUI CHANGE DANS LE SCRIPT</span><div class="tblwrap mt1"><table class="tbl"><tbody>${conv.map(([a, b]) => `<tr><td style="color:var(--red);text-decoration:line-through;text-decoration-color:rgba(208,43,43,.4)">${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`).join('')}</tbody></table></div></div>
        <div class="card dark"><span class="no" style="color:var(--orange)">LIAISONS OBLIGATOIRES</span><ul class="keys mt1">${liaisons.map(x => `<li style="border-color:#2a2a30">${esc(x)}</li>`).join('')}</ul>${canSpeak ? `<button class="btn sm mt1" style="background:#fff;color:#111;border-color:#fff" data-sayl>${I.vol} Écouter</button>` : ''}</div>
      </div>
    </div>
  </div></section>`));
  body.append(h(`<section class="sec"><div class="wrap">
    <div class="head"><div><span class="kicker">Banque de transitions</span><h2 class="mt1">Enchaîner sans réciter.</h2></div><p>Pour varier une transition ou rattraper un enchaînement oublié : « nous » pour le travail, « je » ou une tournure neutre pour l'orateur. Gardez une seule version par diapositive le jour J.</p></div>
    <div class="grid g3">${bank.map(([t, items]) => `<div class="card"><h3 style="font-size:22px">${esc(t)}</h3><ul class="keys mt1">${items.map(x => `<li style="font-weight:400">${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>
    <div class="notice warn mt2"><b>À remplacer par une pause :</b> « euh », « donc » en début de phrase, « voilà », « du coup », « en fait », « bon ».</div>
  </div></section>`));
  body.querySelector('[data-sayl]')?.addEventListener('click', () => speak('Nous avons. Nous arrêtons D C 1. Nous en retenons trois. Nous y reviendrons. Nous assumons.'));
  body.append(h(`<section class="sec"><div class="wrap">
    <div class="head"><div><span class="kicker">Coaching</span><h2 class="mt1">Voix, ton, regard, réponses.</h2></div><p>Les règles marquées « Script v8 » ou « Guide de soutenance » viennent de vos documents ; les autres sont des pratiques reconnues de prise de parole.</p></div>
    <div class="grid g2">${coach.map((c, i) => `<div class="card ${i === 4 ? 'co' : ''}"><span class="no" ${i === 4 ? 'style="color:#fff"' : ''}>${String(i + 1).padStart(2, '0')} · ${esc(c.src)}</span><h3>${esc(c.t)}</h3><ul class="keys mt1">${c.pts.map(p => `<li style="${i === 4 ? 'border-color:rgba(255,255,255,.25)' : ''}">${esc(p)}</li>`).join('')}</ul></div>`).join('')}</div>
  </div></section>`));
}

// ------------------------------------------------------------ respiration
function breath(body) {
  const el = h(`<section class="sec"><div class="wrap" style="max-width:760px;text-align:center"><span class="kicker">Respiration</span><h2 class="mt1">Calmer le stress avant de parler.</h2>
    <p class="lead" style="margin:0 auto">Cohérence : 5 secondes d'inspiration, 5 d'expiration, pendant 3 minutes. Carrée : 4 temps pour inspirer, bloquer, expirer, bloquer. Respirez par le ventre, les épaules immobiles.</p>
    <div class="chips mt2" style="justify-content:center"><button class="chip on" data-m="coherence">Cohérence 5/5</button><button class="chip" data-m="carree">Carrée 4/4/4/4</button></div>
    <div data-slot></div><p class="num" style="font-size:34px" data-t>3:00</p></div></section>`);
  body.append(el);
  let B = null, left = 180, tm;
  const startB = m => { B && B.stop(); el.querySelector('[data-slot]').innerHTML = ''; B = breathing({mode: m}); el.querySelector('[data-slot]').append(B.el); left = 180; };
  startB('coherence');
  tm = setInterval(() => { left = Math.max(0, left - 1); el.querySelector('[data-t]').textContent = left ? mmss(left) : 'Terminé. Vous êtes prêt.'; }, 1000);
  el.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (b) { el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); startB(b.dataset.m); } });
  return () => { clearInterval(tm); B && B.stop(); };
}

// ------------------------------------------------------------ échauffement vocal
function warm(body) {
  const el = h(`<section class="sec"><div class="wrap" style="max-width:900px"><span class="kicker">Échauffement vocal</span><h2 class="mt1">Délier la langue.</h2>
    <p class="lead">Lisez chaque phrase lentement en articulant exagérément, puis de plus en plus vite. Les dernières reprennent les chiffres de votre mémoire, qu'il faut prononcer sans buter.</p>
    <div class="stack mt2">${virelangues.map((v, i) => `<div class="card row sb"><p style="font-size:19px;font-weight:600;margin:0;flex:1;min-width:240px">${esc(v)}</p><div class="row">${canSpeak ? `<button class="btn ghost xs" data-say="${i}" data-r="0.85">${I.vol} Lent</button><button class="btn ghost xs" data-say="${i}" data-r="1.3">${I.vol} Rapide</button>` : ''}${canListen ? `<button class="btn xs" data-rec="${i}">${I.mic} À moi</button>` : ''}</div><p class="muted mb0" style="width:100%;font-size:14px" data-o="${i}"></p></div>`).join('')}</div>
  </div></section>`);
  body.append(el); let S = null, cur = null;
  el.addEventListener('click', async e => {
    const s = e.target.closest('[data-say]'); if (s) speak(virelangues[+s.dataset.say], {rate: +s.dataset.r});
    const r = e.target.closest('[data-rec]');
    if (r) {
      const i = +r.dataset.rec, out = el.querySelector(`[data-o="${i}"]`);
      if (S && cur === i) { const res = await S.stop(); S = null; r.innerHTML = `${I.mic} À moi`; const ok = keywords(virelangues[i]); const said = new Set(tokens(res.text)); const pct = ok.length ? Math.round(ok.filter(w => said.has(w)).length / ok.length * 100) : 0; out.innerHTML = `Compris : « ${esc(res.text)} » · ${pct} % des mots reconnus · ${analyze(res.text, res.dur).wpm} mots/min`; }
      else if (!S) { cur = i; r.innerHTML = `${I.stop} Stop`; out.textContent = 'À vous…'; S = listen({onText: t => out.textContent = t, mode: 'transcribe'}); }
    }
  });
  return () => { if (S) S.stop(); stopSpeak(); };
}

