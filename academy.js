/* КҮЗЕТШІ АКАДЕМИЯСЫ — v2: XP, деңгей, жетістіктер, жаттығу және қате сұрақтарды қайталау.
   Прогресс әзірге осы құрылғының localStorage жадында сақталады. */
(() => {
  'use strict';
  const DATA_URL = './kuzetshi_academy_question_bank_v1.json';
  const STORE_KEY = 'academy_progress_v2';
  const BEST_KEY = 'academy_best_v1';
  let bank = null, loading = false, lastResult = null;
  const root = () => document.getElementById('academy-app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const styleText = s => esc(s).replace(/\n/g, '<br>');
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
  const readProgress = () => { try { const p = JSON.parse(localStorage.getItem(STORE_KEY)||'{}'); return {xp:0, mastered:[], wrong:{}, completedTests:[], perfectTests:[], practiceSessions:0, streak:0, lastDay:'', achievements:[], ...p}; } catch (_) { return {xp:0,mastered:[],wrong:{},completedTests:[],perfectTests:[],practiceSessions:0,streak:0,lastDay:'',achievements:[]}; } };
  const writeProgress = p => { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (_) {} };
  const readBest = () => { try { return JSON.parse(localStorage.getItem(BEST_KEY)||'{}'); } catch (_) { return {}; } };
  const writeBest = p => { try { localStorage.setItem(BEST_KEY, JSON.stringify(p)); } catch (_) {} };
  const idOf = q => `${q.testNumber}-${q.number}`;
  const allMC = () => bank.flatMap(t => t.questions.filter(q => q.type === 'multiple_choice').map(q => ({...q,testNumber:t.testNumber})));
  const levels = [{xp:0,name:'Жаңадан бастаушы'},{xp:100,name:'Ізденуші'},{xp:250,name:'Талапкер'},{xp:450,name:'Білгір'},{xp:700,name:'Маман'},{xp:1000,name:'Үздік маман'},{xp:1400,name:'Ұстаз деңгейі'}];
  const levelInfo = xp => { let i=0; for(let n=0;n<levels.length;n++) if(xp>=levels[n].xp)i=n; const next=levels[i+1]; return {level:i+1,name:levels[i].name,current:levels[i].xp,next:next?.xp ?? levels[i].xp,progress:next?Math.min(100,Math.round((xp-levels[i].xp)/(next.xp-levels[i].xp)*100)):100,remaining:next?next.xp-xp:0}; };
  const achievements = [
    ['first','Алғашқы қадам','Бірінші тестті аяқта'],['perfect','Мінсіз нәтиже','13 сұрақтың бәріне дұрыс жауап бер'],['practice5','Тұрақты дайындық','5 жаттығу сессиясын аяқта'],['master10','Білім қоры','10 сұрақты меңгер'],['master50','Нағыз білгір','50 сұрақты меңгер'],['alltests','Он нұсқа','10 ресми тесттің бәрін тапсыр'],['streak3','Үш күн қатарынан','3 күн қатарынан дайындал']
  ];
  function updateAchievements(p) {
    const checks={first:p.completedTests.length>0,perfect:p.perfectTests.length>0,practice5:p.practiceSessions>=5,master10:p.mastered.length>=10,master50:p.mastered.length>=50,alltests:p.completedTests.length>=10,streak3:p.streak>=3};
    const fresh=achievements.filter(a=>checks[a[0]]&&!p.achievements.includes(a[0]));
    p.achievements=[...new Set([...p.achievements,...fresh.map(a=>a[0])])];
    return fresh;
  }
  function markStudyDay(p) {
    const now=today(); if(p.lastDay===now)return;
    const prev=new Date(); prev.setDate(prev.getDate()-1); const y=`${prev.getFullYear()}-${String(prev.getMonth()+1).padStart(2,'0')}-${String(prev.getDate()).padStart(2,'0')}`;
    p.streak=p.lastDay===y?p.streak+1:1; p.lastDay=now;
  }
  async function loadBank() {
    if(bank)return bank; if(loading)return null; loading=true;
    try { const res=await fetch(DATA_URL,{cache:'no-cache'}); if(!res.ok)throw new Error('HTTP '+res.status); const json=await res.json(); if(!json.tests||json.tests.length!==10)throw new Error('Тест базасының құрылымы қате'); bank=json.tests; return bank; }
    catch(e){console.error('Academy data load failed:',e);return null;} finally{loading=false;}
  }
  function header(title,sub='') { return `<div class="ac-head"><button class="ac-back" type="button" data-home>‹</button><div><b>${esc(title)}</b><small>${esc(sub)}</small></div></div>`; }
  function bindHome() { root().querySelectorAll('[data-home]').forEach(b=>b.addEventListener('click',renderHome)); }
  function renderHome() {
    const p=readProgress(), best=readBest(), lv=levelInfo(p.xp);
    root().innerHTML=`
      <div class="ac-hero"><div class="ac-mark">АКАДЕМИЯ · ДАМУ ЖОЛЫ</div><h2>Күзетші академиясы</h2><p>Біліміңді тексер. Қателеріңді түзет. Күн сайын жетіл.</p>
        <div class="ac-stats"><div><b>${p.xp}</b><small>XP ұпайы</small></div><div><b>${lv.level}</b><small>Деңгей</small></div><div><b>${p.streak}</b><small>Күндік қатар</small></div></div>
        <div class="ac-level-line"><div><b>${esc(lv.name)}</b><small>${lv.remaining?`${lv.remaining} XP келесі деңгейге дейін`:'Ең жоғары деңгей'}</small></div><span>${lv.progress}%</span></div><div class="ac-level-track"><i style="width:${lv.progress}%"></i></div>
      </div>
      <div class="ac-card"><h3>Дайындық режимдері</h3>
        <button type="button" class="ac-mode" id="ac-practice"><span class="ac-mode-icon">⚡</span><span><b>Жаттығу режимі</b><small>Кездейсоқ 10 сұрақ · XP жина</small></span><span>›</span></button>
        <button type="button" class="ac-mode" id="ac-review"><span class="ac-mode-icon">↻</span><span><b>Қате сұрақтарды қайталау</b><small>${Object.keys(p.wrong).length} сұрақ күтіп тұр</small></span><span>›</span></button>
      </div>
      <div class="ac-card"><h3>Ресми емтихан тестілері</h3><p class="ac-muted">10 бекітілген нұсқа. Сұрақтардың реті мен жауап нұсқалары бастапқы құжаттағыдай сақталған.</p><div class="ac-tests">${Array.from({length:10},(_,i)=>{const n=i+1,b=best[n];return `<button type="button" class="ac-test" data-start="${n}"><span class="ac-num">${String(n).padStart(2,'0')}</span><span class="ac-test-info"><b>№ ${n}-тест</b><small>${b?`Үздік нәтиже: ${b.score}/13`:'Әзірге тапсырылмаған'}</small></span><span class="ac-arrow">›</span></button>`}).join('')}</div></div>
      <div class="ac-card"><h3>Жетістіктер <small class="ac-count">${p.achievements.length}/${achievements.length}</small></h3><div class="ac-achievements">${achievements.map(a=>`<div class="ac-achievement ${p.achievements.includes(a[0])?'unlocked':''}"><span>${p.achievements.includes(a[0])?'🏅':'🔒'}</span><div><b>${a[1]}</b><small>${a[2]}</small></div></div>`).join('')}</div></div>
      <div class="ac-card ac-note"><b>Ескерту</b><p>14 және 15-сұрақтар — практикалық тапсырмалар. Жауап кілтінде болмағандықтан, автоматты бағаланбайды.</p></div>
      <div class="ac-foot">Прогресс әзірге осы құрылғыда сақталады. Ортақ рейтинг пен серверлік синхрондау кейін қосылады.</div>`;
    root().querySelectorAll('[data-start]').forEach(b=>b.addEventListener('click',()=>startOfficial(Number(b.dataset.start))));
    root().querySelector('#ac-practice').addEventListener('click',startPractice);
    root().querySelector('#ac-review').addEventListener('click',startReview);
  }
  function renderQuiz(title,sub,questions,mode) {
    const practical=mode==='official'?bank.find(t=>t.testNumber===Number(sub.match(/№ (\d+)/)?.[1]))?.questions.filter(q=>q.type==='practical')||[]:[];
    root().innerHTML=`${header(title,sub)}<div class="ac-progress"><span id="ac-progress-bar"></span></div><div class="ac-instruction">Әр сұраққа бір жауап таңдаңыз.</div><form id="ac-form">
      ${questions.map((q,i)=>`<article class="ac-question" data-q="${idOf(q)}"><div class="ac-qtop"><span class="ac-qnum">${i+1}</span><span class="ac-qtext">${styleText(q.question)}</span></div><div class="ac-options">${['А','Б','В','Г'].map(k=>`<label class="ac-option"><input type="radio" name="q${idOf(q)}" value="${k}"><span class="ac-letter">${k}</span><span>${styleText(q.options[k]||'')}</span></label>`).join('')}</div></article>`).join('')}
      ${practical.map(q=>`<article class="ac-question ac-practical"><div class="ac-qtop"><span class="ac-qnum">${q.number}</span><span class="ac-qtext">${styleText(q.question)}</span></div><span class="ac-practical-tag">Практикалық тапсырма · автоматты бағаланбайды</span></article>`).join('')}
      <button class="ac-submit" type="submit">${mode==='review'?'Қайталауды аяқтау':'Тапсырманы аяқтау'}</button></form>`;
    bindHome(); const form=root().querySelector('#ac-form');
    form.addEventListener('change',()=>{const done=questions.filter(q=>form.querySelector(`input[name="q${idOf(q)}"]:checked`)).length;root().querySelector('#ac-progress-bar').style.width=`${done/questions.length*100}%`;});
    form.addEventListener('submit',e=>{e.preventDefault();const answers={};questions.forEach(q=>answers[idOf(q)]=form.querySelector(`input[name="q${idOf(q)}"]:checked`)?.value||'');const missing=questions.filter(q=>!answers[idOf(q)]);if(missing.length){const el=root().querySelector(`[data-q="${idOf(missing[0])}"]`);el?.scrollIntoView({behavior:'smooth',block:'center'});el?.classList.add('ac-missing');alert(`Жауап берілмеген сұрақ саны: ${missing.length}. Барлық сұраққа жауап беріңіз.`);return;}finishQuiz({title,sub,questions,answers,mode});});
    root().scrollIntoView({behavior:'smooth',block:'start'});
  }
  function startOfficial(n) { const t=bank.find(x=>x.testNumber===n);if(!t)return;const qs=t.questions.filter(q=>q.type==='multiple_choice').map(q=>({...q,testNumber:n}));renderQuiz(`№ ${n}-тест`,`Ресми емтихан режимі · № ${n} · ${qs.length} сұрақ`,qs,'official'); }
  function sample(arr,n) { const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,n); }
  function startPractice() { const qs=sample(allMC(),10);renderQuiz('Жаттығу режимі','Кездейсоқ 10 сұрақ',qs,'practice'); }
  function startReview() { const p=readProgress(), ids=Object.keys(p.wrong);if(!ids.length){alert('Қайталауды қажет ететін қате сұрақ жоқ. Жарайсың!');return;}const lookup=new Map(allMC().map(q=>[idOf(q),q]));const qs=ids.map(id=>lookup.get(id)).filter(Boolean);renderQuiz('Қате сұрақтарды қайталау',`${qs.length} сұрақ`,qs,'review'); }
  function finishQuiz(r) {
    const p=readProgress(), prev=readBest(), score=r.questions.filter(q=>r.answers[idOf(q)]===q.correctAnswer).length;
    let earned=0, newlyMastered=0;
    r.questions.forEach(q=>{const id=idOf(q),ok=r.answers[id]===q.correctAnswer;if(ok){if(!p.mastered.includes(id)){p.mastered.push(id);earned+=10;newlyMastered++;}delete p.wrong[id];}else{p.wrong[id]={testNumber:q.testNumber,number:q.number,chosen:r.answers[id],lastSeen:new Date().toISOString()};}});
    if(r.mode==='official'){
      const n=Number(r.sub.match(/№ (\d+)/)?.[1]);if(!p.completedTests.includes(n))p.completedTests.push(n);if(score===r.questions.length&&!p.perfectTests.includes(n))p.perfectTests.push(n);
      if(!prev[n]||score>prev[n].score){prev[n]={score,date:new Date().toISOString()};writeBest(prev);}
    }
    if(r.mode==='practice')p.practiceSessions++;
    p.xp+=earned;
    markStudyDay(p);const fresh=updateAchievements(p);writeProgress(p);
    lastResult={...r,score,earned,newlyMastered,wrongCount:Object.keys(p.wrong).length,fresh};renderResult();
  }
  function renderResult() {
    const r=lastResult;if(!r)return;const pct=Math.round(r.score/r.questions.length*100);const lv=levelInfo(readProgress().xp);const rows=r.questions.map((q,i)=>{const ok=r.answers[idOf(q)]===q.correctAnswer;return `<div class="ac-review ${ok?'is-ok':'is-bad'}"><div class="ac-review-top"><b>${i+1}. ${styleText(q.question)}</b><span>${ok?'Дұрыс':'Қате'}</span></div><p>Сенің жауабың: <b>${r.answers[idOf(q)]}</b></p><p>Дұрыс жауап: <b>${q.correctAnswer}</b></p></div>`}).join('');
    root().innerHTML=`${header('Нәтиже',r.sub)}<div class="ac-result"><div class="ac-score">${r.score}<small>/${r.questions.length}</small></div><b>${pct}% дұрыс жауап</b><p>${r.score===r.questions.length?'Өте жақсы нәтиже!':r.score>=Math.ceil(r.questions.length*.75)?'Жақсы нәтиже. Осы қарқынды сақта!':'Қателерді қарап, қайта дайындал.'}</p><div class="ac-earned">+${r.earned} XP <small>жаңа меңгерілген сұрақтар үшін</small></div></div>
      <div class="ac-card"><h3>Жетістіктер</h3><p class="ac-muted">${r.newlyMastered} жаңа сұрақ меңгерілді · ${r.wrongCount} қате сұрақ қайталауды күтеді</p>${r.fresh.length?r.fresh.map(a=>`<div class="ac-new-badge">🏅 <b>${a[1]}</b> — ${a[2]}</div>`).join(''):'<p class="ac-muted">Бұл жолы жаңа марапат ашылған жоқ.</p>'}<p class="ac-muted">Қазіргі деңгей: ${lv.level} · ${esc(lv.name)}</p></div>
      <div class="ac-card"><h3>Жауаптарды талдау</h3>${rows}</div><div class="ac-actions"><button type="button" class="ac-submit" id="ac-again">${r.mode==='official'?'Қайта тапсыру':r.mode==='practice'?'Тағы жаттығу':'Қайталауды жалғастыру'}</button><button type="button" class="ac-secondary" data-home>Академияға оралу</button></div>`;
    root().querySelector('#ac-again').addEventListener('click',()=>{if(r.mode==='official')startOfficial(Number(r.sub.match(/№ (\d+)/)?.[1]));else if(r.mode==='practice')startPractice();else startReview();});bindHome();
  }
  window.__academyInit=async function(){if(!root())return;if(!bank){root().innerHTML='<div class="ac-loading">Тест базасы жүктелуде…</div>';const data=await loadBank();if(!data){root().innerHTML='<div class="ac-card"><h3>Тест базасын жүктеу мүмкін болмады</h3><p class="ac-muted">Интернетті тексеріңіз немесе бетті қайта ашыңыз.</p><button class="ac-submit" type="button" id="ac-reload">Қайталау</button></div>';root().querySelector('#ac-reload')?.addEventListener('click',()=>{loading=false;window.__academyInit();});return;}}renderHome();};
})();
