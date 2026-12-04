/* КҮЗЕТШІ АКАДЕМИЯСЫ — алғашқы нұсқа. Негізгі модульдерге тәуелсіз. */
(() => {
  'use strict';
  const DATA_URL = './kuzetshi_academy_question_bank_v1.json';
  const STORE_KEY = 'academy_best_v1';
  let bank = null;
  let loading = false;
  let activeTest = null;
  let lastResult = null;
  const root = () => document.getElementById('academy-app');
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const bestRead = () => { try { return JSON.parse(localStorage.getItem(STORE_KEY) || '{}'); } catch (_) { return {}; } };
  const bestWrite = (v) => { try { localStorage.setItem(STORE_KEY, JSON.stringify(v)); } catch (_) {} };
  const styleText = (s) => esc(s).replace(/\n/g, '<br>');

  async function loadBank() {
    if (bank) return bank;
    if (loading) return null;
    loading = true;
    try {
      const res = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const json = await res.json();
      if (!json.tests || json.tests.length !== 10) throw new Error('Тест базасының құрылымы қате');
      bank = json.tests;
      return bank;
    } catch (e) {
      console.error('Academy data load failed:', e);
      return null;
    } finally { loading = false; }
  }

  function renderHome() {
    const best = bestRead();
    root().innerHTML = `
      <div class="ac-hero">
        <div class="ac-mark">АКАДЕМИЯ</div>
        <h2>Күзетші академиясы</h2>
        <p>Біліміңді тексер. Қателеріңді анықта. Күн сайын жетіл.</p>
      </div>
      <div class="ac-card">
        <h3>Ресми емтихан тестілері</h3>
        <p class="ac-muted">10 бекітілген нұсқа. Сұрақтардың реті мен жауап нұсқалары бастапқы құжаттағыдай сақталған.</p>
        <div class="ac-tests">${Array.from({length:10},(_,i)=>{
          const n=i+1, b=best[n];
          return `<button type="button" class="ac-test" data-start="${n}"><span class="ac-num">${String(n).padStart(2,'0')}</span><span class="ac-test-info"><b>№ ${n}-тест</b><small>${b ? `Үздік нәтиже: ${b.score}/13` : 'Әзірге тапсырылмаған'}</small></span><span class="ac-arrow">›</span></button>`;
        }).join('')}</div>
      </div>
      <div class="ac-card ac-note"><b>Ескерту</b><p>14 және 15-сұрақтар — практикалық тапсырмалар. Олар жауап кілтінде берілмегендіктен, автоматты бағалауға кірмейді.</p></div>
      <div class="ac-foot">Нәтиже әзірге осы құрылғыда сақталады. Жеке кабинет пен ортақ рейтинг келесі кезеңде қосылады.</div>`;
    root().querySelectorAll('[data-start]').forEach(b => b.addEventListener('click', () => startTest(Number(b.dataset.start))));
  }

  function startTest(n) {
    const test = bank?.find(t => t.testNumber === n);
    if (!test) return;
    activeTest = test;
    lastResult = null;
    const mc = test.questions.filter(q => q.type === 'multiple_choice');
    const practical = test.questions.filter(q => q.type === 'practical');
    root().innerHTML = `
      <div class="ac-head"><button class="ac-back" type="button" data-home>‹</button><div><b>№ ${n}-тест</b><small>Ресми емтихан режимі · ${mc.length} сұрақ</small></div></div>
      <div class="ac-progress"><span id="ac-progress-bar"></span></div>
      <div class="ac-instruction">Әр сұраққа бір жауап таңдаңыз. Жауаптар бастапқы құжаттағы ретімен берілген.</div>
      <form id="ac-form">
        ${mc.map((q,i)=>`<article class="ac-question" data-q="${q.number}">
          <div class="ac-qtop"><span class="ac-qnum">${i+1}</span><span class="ac-qtext">${styleText(q.question)}</span></div>
          <div class="ac-options">${['А','Б','В','Г'].map(k=>`<label class="ac-option"><input type="radio" name="q${q.number}" value="${k}"><span class="ac-letter">${k}</span><span>${styleText(q.options[k] || '')}</span></label>`).join('')}</div>
        </article>`).join('')}
        ${practical.map(q=>`<article class="ac-question ac-practical"><div class="ac-qtop"><span class="ac-qnum">${q.number}</span><span class="ac-qtext">${styleText(q.question)}</span></div><span class="ac-practical-tag">Практикалық тапсырма · автоматты бағаланбайды</span></article>`).join('')}
        <button class="ac-submit" type="submit">Тестті аяқтау</button>
      </form>`;
    root().querySelector('[data-home]').addEventListener('click', renderHome);
    const form = root().querySelector('#ac-form');
    form.addEventListener('change', () => {
      const done = mc.filter(q => form.querySelector(`input[name="q${q.number}"]:checked`)).length;
      root().querySelector('#ac-progress-bar').style.width = `${done / mc.length * 100}%`;
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      const answers = {};
      mc.forEach(q => { answers[q.number] = form.querySelector(`input[name="q${q.number}"]:checked`)?.value || ''; });
      const missing = mc.filter(q => !answers[q.number]);
      if (missing.length) {
        const first = root().querySelector(`[data-q="${missing[0].number}"]`);
        first?.scrollIntoView({behavior:'smooth',block:'center'});
        first?.classList.add('ac-missing');
        alert(`Жауап берілмеген сұрақ саны: ${missing.length}. Барлық сұраққа жауап беріңіз.`);
        return;
      }
      const score = mc.filter(q => answers[q.number] === q.correctAnswer).length;
      const prev = bestRead();
      if (!prev[n] || score > prev[n].score) { prev[n] = {score, date:new Date().toISOString()}; bestWrite(prev); }
      lastResult = {n,answers,score,mc};
      renderResult();
    });
    root().scrollIntoView({behavior:'smooth',block:'start'});
  }

  function renderResult() {
    const r = lastResult;
    if (!r) return;
    const percent = Math.round(r.score / r.mc.length * 100);
    root().innerHTML = `
      <div class="ac-head"><button class="ac-back" type="button" data-home>‹</button><div><b>Нәтиже</b><small>№ ${r.n}-тест</small></div></div>
      <div class="ac-result"><div class="ac-score">${r.score}<small>/${r.mc.length}</small></div><b>${percent}% дұрыс жауап</b><p>${r.score===13?'Өте жақсы нәтиже!':r.score>=10?'Жақсы нәтиже. Тағы бір қайталап көр.':'Қателерді қарап, қайта дайындал.'}</p></div>
      <div class="ac-card"><h3>Жауаптарды талдау</h3>
      ${r.mc.map((q,i)=>{const chosen=r.answers[q.number], ok=chosen===q.correctAnswer;return `<div class="ac-review ${ok?'is-ok':'is-bad'}"><div class="ac-review-top"><b>${i+1}. ${styleText(q.question)}</b><span>${ok?'Дұрыс':'Қате'}</span></div><p>Сенің жауабың: <b>${chosen}</b></p><p>Дұрыс жауап: <b>${q.correctAnswer}</b></p></div>`}).join('')}
      </div>
      <div class="ac-actions"><button type="button" class="ac-submit" data-retry>Қайта тапсыру</button><button type="button" class="ac-secondary" data-home>Нұсқаларға оралу</button></div>`;
    root().querySelector('[data-retry]').addEventListener('click',()=>startTest(r.n));
    root().querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',renderHome));
  }

  window.__academyInit = async function() {
    if (!root()) return;
    if (!bank) {
      root().innerHTML='<div class="ac-loading">Тест базасы жүктелуде…</div>';
      const data=await loadBank();
      if (!data) { root().innerHTML='<div class="ac-card"><h3>Тест базасын жүктеу мүмкін болмады</h3><p class="ac-muted">Интернетті тексеріңіз немесе бетті қайта ашыңыз. Алғашқы жүктеуден кейін база офлайн қолжетімді болады.</p><button class="ac-submit" type="button" id="ac-reload">Қайталау</button></div>'; root().querySelector('#ac-reload')?.addEventListener('click',()=>{loading=false;window.__academyInit()}); return; }
    }
    if (!activeTest || lastResult) renderHome();
  };
})();
