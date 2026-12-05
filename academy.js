/* КҮЗЕТШІ АКАДЕМИЯСЫ — v3: ойын, деңгейлер және бір сұрақтан көрсету. */
(() => {
'use strict';
const DATA_URL='./kuzetshi_academy_question_bank_v1.json', PROGRESS_KEY='academy_progress_v3', SETS_KEY='academy_level_sets_v3';
const LEVEL_COUNT=13, QUESTIONS_PER_LEVEL=10, PASS=8;
let bank=null,loading=false,game=null,nextTimer=null;
const root=()=>document.getElementById('academy-app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/\n/g,'<br>');
const id=q=>`${q.testNumber}-${q.number}`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const base=()=>({xp:0,mastered:[],wrong:{},completedLevels:[],perfectLevels:[],unlockedLevel:1,streak:0,lastDay:'',achievements:[]});
function progress(){try{return {...base(),...JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}')};}catch(_){return base();}}
function save(p){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(p));}catch(_){}}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function allQuestions(){return bank.flatMap(t=>t.questions.filter(q=>q.type==='multiple_choice').map(q=>({...q,testNumber:t.testNumber})));}
const ranks=[['Жаңадан бастаушы',0],['Ізденуші',100],['Талапкер',250],['Білгір',450],['Маман',700],['Үздік маман',1000],['Ұстаз деңгейі',1400]];
function rank(xp){let i=0;for(let n=0;n<ranks.length;n++)if(xp>=ranks[n][1])i=n;const next=ranks[i+1];return {n:i+1,name:ranks[i][0],pct:next?Math.min(100,Math.round((xp-ranks[i][1])/(next[1]-ranks[i][1])*100)):100,left:next?next[1]-xp:0};}
const badges=[['first','Алғашқы қадам','Бірінші деңгейді аяқта'],['perfect','Мінсіз нәтиже','Деңгейді 10/10 аяқта'],['five','Табанды ойыншы','5 деңгейді аяқта'],['ten','Тәжірибелі күзетші','10 деңгейді аяқта'],['master10','Білім қоры','10 сұрақты меңгер'],['master50','Нағыз білгір','50 сұрақты меңгер'],['streak3','Үш күн қатарынан','3 күн қатарынан ойна']];
function award(p){const c={first:p.completedLevels.length>=1,perfect:p.perfectLevels.length>0,five:p.completedLevels.length>=5,ten:p.completedLevels.length>=10,master10:p.mastered.length>=10,master50:p.mastered.length>=50,streak3:p.streak>=3};const fresh=badges.filter(b=>c[b[0]]&&!p.achievements.includes(b[0]));p.achievements=[...new Set([...p.achievements,...fresh.map(b=>b[0])])];return fresh;}
function markDay(p){const d=new Date();d.setDate(d.getDate()-1);const yesterday=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;if(p.lastDay!==today()){p.streak=p.lastDay===yesterday?p.streak+1:1;p.lastDay=today();}}
async function load(){if(bank)return bank;if(loading)return null;loading=true;try{const r=await fetch(DATA_URL,{cache:'no-cache'});if(!r.ok)throw Error(r.status);const j=await r.json();if(!j.tests||j.tests.length!==10)throw Error('Қате тест базасы');bank=j.tests;return bank;}catch(e){console.error(e);return null;}finally{loading=false;}}
function levelSets(){let sets;try{sets=JSON.parse(localStorage.getItem(SETS_KEY)||'null');}catch(_){}if(!Array.isArray(sets)||sets.length!==LEVEL_COUNT||sets.some(a=>!Array.isArray(a)||a.length!==QUESTIONS_PER_LEVEL)){const qs=shuffle(allQuestions());sets=Array.from({length:LEVEL_COUNT},(_,i)=>qs.slice(i*QUESTIONS_PER_LEVEL,(i+1)*QUESTIONS_PER_LEVEL).map(id));localStorage.setItem(SETS_KEY,JSON.stringify(sets));}return sets;}
function header(title,sub){return `<div class="ac-head"><button class="ac-back" id="ac-back">‹</button><div><b>${esc(title)}</b><small>${esc(sub||'')}</small></div></div>`;}
function goHome(){if(nextTimer)clearTimeout(nextTimer);renderHome();}
function renderHome(){
 const p=progress(),r=rank(p.xp);
 root().innerHTML=`<div class="ac-hero"><div class="ac-mark">ОҚУ · ЖАТТЫҒУ · ДАМУ</div><h2>Күзетші академиясы</h2><p>Емтиханға дайындал. Кәсіби біліміңді жетілдір.</p><div class="ac-stats"><div><b>${p.xp}</b><small>XP ұпайы</small></div><div><b>${r.n}</b><small>Дәреже</small></div><div><b>${p.completedLevels.length}/13</b><small>Аяқталған деңгей</small></div></div><div class="ac-level-line"><b>${r.name}</b><span>${r.left?`${r.left} XP қалды`:'Ең жоғары дәреже'}</span></div><div class="ac-level-track"><i style="width:${r.pct}%"></i></div></div>
 <div class="ac-card ac-path-card"><button class="ac-path" id="ac-exam"><span class="ac-path-icon">📝</span><span><b>ЕМТИХАНҒА ДАЙЫНДЫҚ</b><small>Ресми тесттер · сынақ емтиханы · қателермен жұмыс</small></span><span>›</span></button></div>
 <div class="ac-card ac-path-card"><button class="ac-path" id="ac-pro"><span class="ac-path-icon">🛡️</span><span><b>КӘСІБИ ДАМУ</b><small>Қызметтік білім · жағдаяттар · тәжірибелік тапсырмалар</small></span><span>›</span></button></div>
 <div class="ac-card"><button class="ac-mode" id="ac-review"><span class="ac-mode-icon">↻</span><span><b>Қате сұрақтарды қайталау</b><small>${Object.keys(p.wrong).length} сұрақ қайталауды күтуде</small></span><span>›</span></button></div>
 <div class="ac-card"><h3>Жетістіктер <small class="ac-count">${p.achievements.length}/${badges.length}</small></h3><div class="ac-achievements">${badges.map(b=>`<div class="ac-achievement ${p.achievements.includes(b[0])?'unlocked':''}"><span>${p.achievements.includes(b[0])?'🏅':'🔒'}</span><div><b>${b[1]}</b><small>${b[2]}</small></div></div>`).join('')}</div></div>
 <div class="ac-foot">Жеке прогресс әзірге осы құрылғыда сақталады.</div>`;
 root().querySelector('#ac-exam').onclick=renderExamHome;root().querySelector('#ac-pro').onclick=renderProfessional;root().querySelector('#ac-review').onclick=startReview;
}
function renderExamHome(){
 root().innerHTML=`${header('Емтиханға дайындық','Ресми сұрақтар негізінде')}<div class="ac-card"><h3>Сынақ емтиханы</h3><p class="ac-muted">10 ресми нұсқаның біреуі кездейсоқ таңдалады. 13 тест сұрағына жауап бересің. Соңында нәтижең көрсетіледі.</p><button class="ac-submit" id="ac-exam-start">Сынақ емтиханын бастау</button></div><div class="ac-card"><h3>Ойын арқылы дайындалу</h3><p class="ac-muted">13 деңгей, әр деңгейде 10 сұрақ. Сұрақтар мен жауап нұсқалары араластырылады.</p><button class="ac-submit" id="ac-level-start">Деңгейлерге өту</button></div><div class="ac-foot">Ресми сұрақтардың мәтіні мен жауаптары бастапқы құжаттағыдай сақталады.</div>`;
 root().querySelector('#ac-back').onclick=goHome;root().querySelector('#ac-exam-start').onclick=startExam;root().querySelector('#ac-level-start').onclick=renderLevels;
}
function renderProfessional(){
 root().innerHTML=`${header('Кәсіби даму','Күнделікті қызметке қажетті білім')}<div class="ac-card"><h3>Оқу бағдарламасы әзірленуде</h3><p class="ac-muted">Бұл бөлімге қызметтік нұсқаулықтар мен ресми оқу материалдары негізінде тақырыптық сабақтар, жағдаяттық тапсырмалар және тәжірибелік жаттығулар енгізіледі.</p></div><div class="ac-card"><h3>Материалдардың қағидасы</h3><p class="ac-muted">Ресми дереккөзде жоқ талаптар мен дұрыс жауаптарды ойдан қоспаймыз. Әр сабақтың мазмұны бекітілген құжатқа сүйенеді.</p></div><div class="ac-foot">Келесі кезеңде осы бөлімнің оқу материалдарын толтырамыз.</div>`;
 root().querySelector('#ac-back').onclick=goHome;
}
function startExam(){
 const t=bank[Math.floor(Math.random()*bank.length)];const qs=t.questions.filter(q=>q.type==='multiple_choice').map(q=>({...q,testNumber:t.testNumber,shown:shuffle(Object.entries(q.options||{}).map(([key,text])=>({key,text})))}));
 game={mode:'exam',variant:t.testNumber,practical:t.questions.filter(q=>q.type==='practical'),qs,index:0,answers:{},earned:0};showQuestion();
}
function renderLevels(){
 const p=progress(),sets=levelSets(),unlocked=Math.max(1,p.unlockedLevel||1);
 root().innerHTML=`${header('Деңгейлер','Әр деңгейде 10 сұрақ')}<div class="ac-level-grid">${sets.map((_,i)=>{const n=i+1,open=n<=unlocked,done=p.completedLevels.includes(n);return `<button class="ac-level-card ${open?'':'locked'} ${done?'done':''}" data-level="${n}" ${open?'':'disabled'}><span class="ac-level-badge">${done?'✓':open?'▶':'🔒'}</span><span><b>${n}-ДЕҢГЕЙ</b><small>${done?'Аяқталды':open?'Ойнауға дайын':'Алдыңғы деңгейді аяқта'}</small></span><span class="ac-level-arrow">›</span></button>`;}).join('')}</div>`;
 root().querySelector('#ac-back').onclick=goHome;root().querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>startLevel(+b.dataset.level));
}
function startLevel(n){
 const p=progress();if(n>(p.unlockedLevel||1))return;
 const lookup=new Map(allQuestions().map(q=>[id(q),q]));
 const qs=shuffle(levelSets()[n-1].map(k=>lookup.get(k)).filter(Boolean)).map(q=>({...q,shown:shuffle(Object.entries(q.options||{}).map(([key,text])=>({key,text})))}));
 game={mode:'level',level:n,qs,index:0,answers:{},earned:0};markDay(p);save(p);showQuestion();
}
function showQuestion(){
 if(nextTimer)clearTimeout(nextTimer);
 const g=game,q=g.qs[g.index],total=g.qs.length;
 root().innerHTML=`${header(g.mode==='review'?'Қате сұрақтарды қайталау':g.mode==='exam'?`Сынақ емтиханы · ${g.variant}-нұсқа`:`${g.level}-деңгей`,`Сұрақ ${g.index+1} / ${total}`)}<div class="ac-progress"><span style="width:${g.index/total*100}%"></span></div><div class="ac-single-question"><div class="ac-question-count">${g.index+1} / ${total}</div><div class="ac-single-text">${fmt(q.question)}</div></div><div class="ac-answer-list">${q.shown.map(o=>`<button class="ac-answer" data-choice="${esc(o.key)}">${fmt(o.text)}</button>`).join('')}</div><div class="ac-single-hint">Бір жауапты таңда.</div>`;
 root().querySelector('#ac-back').onclick=goHome;root().querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>answer(b.dataset.choice,b));
 root().scrollIntoView({behavior:'smooth',block:'start'});
}
function answer(key,button){
 const g=game,q=g.qs[g.index],correct=key===q.correctAnswer;
 root().querySelectorAll('[data-choice]').forEach(b=>{b.disabled=true;if(b.dataset.choice===q.correctAnswer)b.classList.add('answer-correct');else if(b===button)b.classList.add('answer-wrong');});
 g.answers[id(q)]=key;const p=progress(),qid=id(q);
 if(correct){if(!p.mastered.includes(qid)){p.mastered.push(qid);p.xp+=10;g.earned+=10;}delete p.wrong[qid];}
 else p.wrong[qid]={testNumber:q.testNumber,number:q.number,chosen:key,at:new Date().toISOString()};
 save(p);
 const feedback=document.createElement('div');feedback.className=`ac-feedback ${correct?'is-ok':'is-bad'}`;feedback.innerHTML=correct?'<b>Дұрыс жауап!</b><span>Жарайсың!</span>':`<b>Дұрыс емес.</b><span>Дұрыс жауап: ${fmt(q.options[q.correctAnswer]||'')}</span>`;
 root().querySelector('.ac-answer-list').after(feedback);
 nextTimer=setTimeout(()=>{g.index++;if(g.index<g.qs.length)showQuestion();else if(g.mode==='review')reviewResult();else if(g.mode==='exam')examResult();else levelResult();},1250);
}
function examResult(){
 const g=game,score=g.qs.filter(q=>g.answers[id(q)]===q.correctAnswer).length;
 root().innerHTML=`${header('Емтихан нәтижесі',`${g.variant}-нұсқа`)}<div class="ac-result"><div class="ac-score">${score}<small>/${g.qs.length}</small></div><b>${Math.round(score/g.qs.length*100)}% дұрыс жауап</b><p>${score>=10?'Жақсы нәтиже!':'Қателерді қарап, қайта дайындал.'}</p></div><div class="ac-card"><h3>Практикалық тапсырмалар</h3><p class="ac-muted">Бұл тапсырмалар автоматты түрде бағаланбайды. Оларды нұсқаушының немесе жауапты маманның қатысуымен орындау қажет.</p>${g.practical.map((q,i)=>`<div class="ac-review"><b>${q.number}-тапсырма</b><p>${fmt(q.question)}</p></div>`).join('')}</div><div class="ac-actions"><button class="ac-submit" id="ac-exam-again">Тағы бір сынақ емтиханы</button><button class="ac-secondary" id="ac-exam-home">Емтихан бөліміне оралу</button></div>`;
 root().querySelector('#ac-exam-again').onclick=startExam;root().querySelector('#ac-exam-home').onclick=renderExamHome;
}
function levelResult(){
 const g=game,p=progress(),score=g.qs.filter(q=>g.answers[id(q)]===q.correctAnswer).length;
 if(score>=PASS){if(!p.completedLevels.includes(g.level))p.completedLevels.push(g.level);p.unlockedLevel=Math.max(p.unlockedLevel||1,Math.min(LEVEL_COUNT,g.level+1));}
 const fresh=[];if(score===10)p.perfectLevels=[...new Set([...(p.perfectLevels||[]),g.level])];
 const earned=award(p);save(p);game.result={score,earned,passed:score>=PASS,fresh};renderLevelResult();
}
function renderLevelResult(){
 const r=game.result,g=game;
 root().innerHTML=`${header('Деңгей нәтижесі',`${g.level}-деңгей`)}<div class="ac-result"><div class="ac-score">${r.score}<small>/10</small></div><b>${r.score*10}% дұрыс жауап</b><p>${r.passed?'Жарайсың! Келесі деңгей ашылды.':'Өту үшін кемінде 8 дұрыс жауап керек. Қайта байқап көр.'}</p><div class="ac-earned">+${g.earned} XP<small>жаңа меңгерілген сұрақтар үшін</small></div></div><div class="ac-card"><h3>Жаңа жетістіктер</h3>${r.fresh.length?r.fresh.map(b=>`<p>🏅 <b>${b[1]}</b> — ${b[2]}</p>`).join(''):'<p class="ac-muted">Бұл жолы жаңа жетістік жоқ.</p>'}</div><div class="ac-actions">${r.passed&&g.level<LEVEL_COUNT?'<button class="ac-submit" id="ac-next">Келесі деңгей</button>':''}<button class="ac-secondary" id="ac-retry">Осы деңгейді қайталау</button><button class="ac-secondary" id="ac-levels">Деңгейлерге оралу</button></div>`;
 root().querySelector('#ac-next')?.addEventListener('click',()=>startLevel(g.level+1));root().querySelector('#ac-retry').onclick=()=>startLevel(g.level);root().querySelector('#ac-levels').onclick=renderLevels;
}
function startReview(){
 const p=progress(),lookup=new Map(allQuestions().map(q=>[id(q),q])),qs=shuffle(Object.keys(p.wrong).map(k=>lookup.get(k)).filter(Boolean)).slice(0,10);
 if(!qs.length){alert('Қайталауды қажет ететін қате сұрақ жоқ.');return;}
 game={mode:'review',level:0,qs:qs.map(q=>({...q,shown:shuffle(Object.entries(q.options||{}).map(([key,text])=>({key,text})))})),index:0,answers:{},earned:0};showQuestion();
}
function reviewResult(){
 const g=game,score=g.qs.filter(q=>g.answers[id(q)]===q.correctAnswer).length;
 root().innerHTML=`${header('Қайталау нәтижесі',`${g.qs.length} сұрақ`)}<div class="ac-result"><div class="ac-score">${score}<small>/${g.qs.length}</small></div><b>Қайталау аяқталды</b><p>Қате сұрақтар қайта тексерілді.</p></div><div class="ac-actions"><button class="ac-submit" id="ac-again">Тағы қайталау</button><button class="ac-secondary" id="ac-home">Академияға оралу</button></div>`;
 root().querySelector('#ac-again').onclick=startReview;root().querySelector('#ac-home').onclick=goHome;
}
window.__academyInit=async()=>{if(!root())return;if(!bank){root().innerHTML='<div class="ac-loading">Академия жүктелуде…</div>';if(!await load()){root().innerHTML='<div class="ac-card"><h3>Тест базасын жүктеу мүмкін болмады</h3><p class="ac-muted">Интернетті тексеріп, қайта көріңіз.</p><button class="ac-submit" id="ac-reload">Қайталау</button></div>';root().querySelector('#ac-reload').onclick=()=>{loading=false;window.__academyInit();};return;}}renderHome();};
})();