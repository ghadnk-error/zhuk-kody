/* КҮЗЕТШІ АКАДЕМИЯСЫ — v3: ойын, деңгейлер және бір сұрақтан көрсету. */
(() => {
'use strict';
const DATA_URL='./kuzetshi_academy_question_bank_v1.json', PROGRESS_KEY='academy_progress_v4', SETS_KEY='academy_level_sets_v3', API='https://saghat-api.g-had-nk.workers.dev';
const LEVEL_COUNT=13, QUESTIONS_PER_LEVEL=10, PASS=8;
let bank=null,loading=false,game=null,nextTimer=null,profile=null,serverMastered=[],boardCache=null,onlineAuth=false;
const root=()=>document.getElementById('academy-app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>esc(s).replace(/\n/g,'<br>');
const id=q=>`${q.testNumber}-${q.number}`;
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
const base=()=>({xp:0,mastered:[],wrong:{},completedLevels:[],perfectLevels:[],unlockedLevel:1,streak:0,lastDay:'',achievements:[]});
function progress(){try{return {...base(),...JSON.parse(localStorage.getItem(PROGRESS_KEY)||'{}')};}catch(_){return base();}}
function token(){try{return localStorage.getItem('sg_tok')||''}catch(_){return ''}}
async function api(path,body){const t=token();if(!t)return {ok:false,status:401};try{const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:body?JSON.stringify(body):undefined,cache:'no-store'});return {ok:r.ok,status:r.status,data:await r.json().catch(()=>({}))};}catch(e){return {ok:false,status:0,data:{error:'net'}}}}
function save(p){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(p));}catch(_){};api('/api/academy/sync',{state:{wrong:p.wrong,completedLevels:p.completedLevels,perfectLevels:p.perfectLevels,unlockedLevel:p.unlockedLevel,streak:p.streak,lastDay:p.lastDay,achievements:p.achievements}}).catch(()=>{});}
function applyRemote(data){profile=data.profile||null;serverMastered=Array.isArray(data.mastered)?data.mastered:[];const local=progress();const st=data.state||{};const p={...base(),...local,...st,xp:Number(data.xp)||0,mastered:serverMastered};saveLocalOnly(p);return p;}
function saveLocalOnly(p){try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(p));}catch(_){}}
async function refreshState(){const r=await api('/api/academy/state');if(!r.ok)return r;applyRemote(r.data);return r;}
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
 const p=progress(),r=rank(p.xp),name=profile?.display_name||'Қатысушы',shift=profile?.shift||'—';
 root().innerHTML=`<div class="ac-hero"><div class="ac-hero-top"><div class="ac-hero-brand"><div class="ac-mark">КҮЗЕТШІЛЕРДІҢ БІЛІМ ЖӘНЕ ШЕБЕРЛІК АЛАҢЫ</div><h2>ДОДА</h2><p>${esc(name)} · ${shift}-ауысым</p></div><button class="ac-weekly-crest" id="ac-board" type="button" aria-label="Апталық нәтижені ашу"><span class="ac-weekly-logo"><svg viewBox="0 0 64 64" role="img" aria-label="Дода апталық кубогы"><path d="M16 9h32v15c0 13-7 21-16 21S16 37 16 24V9Z" fill="none" stroke="currentColor" stroke-width="3.5"/><path d="M16 15H7v7c0 9 5 14 13 15M48 15h9v7c0 9-5 14-13 15M32 45v8m-11 3h22" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/><path d="m32 16 3.1 6.2 6.9 1-5 4.8 1.2 6.8-6.2-3.2-6.2 3.2 1.2-6.8-5-4.8 6.9-1L32 16Z" fill="currentColor"/></svg></span><span class="ac-weekly-copy"><b>АПТАЛЫҚ ДОДА</b><small>Апталық нәтиже</small><em>Рейтингті көру <span>›</span></em></span></button></div><div class="ac-stats"><div><b>${p.xp}</b><small>XP ұпайы</small></div><div><b>${r.n}</b><small>Дәреже</small></div><div><b>${p.completedLevels.length}/13</b><small>Аяқталған деңгей</small></div></div><div class="ac-level-line"><b>${r.name}</b><span>${r.left?`${r.left} XP қалды`:'Ең жоғары дәреже'}</span></div><div class="ac-level-track"><i style="width:${r.pct}%"></i></div></div>
 <div class="ac-card ac-start-card"><button class="ac-play" id="ac-play"><span class="ac-play-icon">🏆</span><span><b>ДОДАҒА ҚАТЫСУ</b><small>Деңгейлер · сұрақтар · ұпайлар</small></span></button><button class="ac-secondary" id="ac-variant" style="width:100%;margin-top:9px">Нұсқалық раунд</button></div>
 <div class="ac-card ac-path-card"><button class="ac-path" id="ac-pro"><span class="ac-path-icon">🛡️</span><span><b>КӘСІБИ ДАЙЫНДЫҚ</b><small>Қызметтік білім · жағдаяттар · тәжірибелік тапсырмалар</small></span><span>›</span></button></div>
 <div class="ac-card"><button class="ac-mode" id="ac-review"><span class="ac-mode-icon">↻</span><span><b>Қате сұрақтарды қайталау</b><small>${Object.keys(p.wrong).length} сұрақ қайталауды күтуде</small></span><span>›</span></button><button class="ac-mode" id="ac-profile"><span class="ac-mode-icon">👤</span><span><b>Менің профилім</b><small>Аты және ауысым</small></span><span>›</span></button></div>
 <div class="ac-card"><h3>Жетістіктер <small class="ac-count">${p.achievements.length}/${badges.length}</small></h3><div class="ac-achievements">${badges.map(b=>`<div class="ac-achievement ${p.achievements.includes(b[0])?'unlocked':''}"><span>${p.achievements.includes(b[0])?'🏅':'🔒'}</span><div><b>${b[1]}</b><small>${b[2]}</small></div></div>`).join('')}</div></div>
 <div class="ac-foot">Прогресс табельдік нөміріңе байланып, серверде сақталады.</div>`;
 root().querySelector('#ac-play').onclick=renderLevels;root().querySelector('#ac-variant').onclick=renderExamHome;root().querySelector('#ac-pro').onclick=renderProfessional;root().querySelector('#ac-review').onclick=startReview;root().querySelector('#ac-board').onclick=renderBoard;root().querySelector('#ac-profile').onclick=renderProfile;
}
function renderProfile(){root().innerHTML=`${header('Менің профилім','Дода қатысушысы')}<div class="ac-card"><label class="ac-field-label">Атың немесе лақап атың<input id="ac-name" maxlength="32" value="${esc(profile?.display_name||'')}" placeholder="Мысалы: Нұржан"></label><label class="ac-field-label">Ауысымың<select id="ac-shift"><option value="">Ауысымды таңда</option>${[1,2,3,4].map(n=>`<option value="${n}" ${profile?.shift===n?'selected':''}>${n}-ауысым</option>`).join('')}</select></label><button class="ac-submit" id="ac-profile-save">Сақтау</button><p class="ac-muted" id="ac-profile-msg">Ашық рейтингте табельдік нөмір көрсетілмейді.</p></div>`;root().querySelector('#ac-back').onclick=renderHome;root().querySelector('#ac-profile-save').onclick=async()=>{const name=root().querySelector('#ac-name').value.trim(),shift=Number(root().querySelector('#ac-shift').value),msg=root().querySelector('#ac-profile-msg');msg.textContent='Сақталуда…';const r=await api('/api/academy/profile',{name,shift});if(r.ok){applyRemote(r.data);renderHome();}else msg.textContent=r.status===0?'Интернет байланысын тексеріңіз.':r.status===409?'Ауысым алғашқы таңдаудан кейін өзгертілмейді.':'Атыңызды және ауысымды дұрыс енгізіңіз.';};}
async function renderBoard(){root().innerHTML=`${header('Апталық дода','Дүйсенбі – жексенбі')}<div class="ac-loading">Нәтижелер жүктелуде…</div>`;root().querySelector('#ac-back').onclick=renderHome;const r=await api('/api/academy/leaderboard');if(!r.ok){root().innerHTML=`${header('Апталық дода','Нәтижелер')}<div class="ac-card">Рейтингті алу мүмкін болмады. Интернетті тексеріңіз.</div>`;root().querySelector('#ac-back').onclick=renderHome;return;}const d=r.data;const rawTeams=d.teams||[],teams=[1,2,3,4].map(shift=>rawTeams.find(x=>Number(x.shift)===shift)||{shift,players:0,total:0,average:0}).sort((a,b)=>Number(b.average)-Number(a.average)||Number(b.total)-Number(a.total));const people=d.people||[];root().innerHTML=`${header('Апталық дода',`Апта басталды: ${d.week}`)}<div class="ac-card"><h3>🏆 Аптаның үздік ауысымы</h3>${teams.length?teams.map((x,i)=>`<div class="ac-board-row"><b>${i+1}. ${x.shift}-ауысым</b><span>${x.average} орташа ұпай</span><small>${x.players} қатысушы · ${x.total} жалпы ұпай</small></div>`).join(''):'<p class="ac-muted">Әзірге апталық нәтиже жоқ.</p>'}</div><div class="ac-card"><h3>🥇 Аптаның үздік күзетшісі</h3>${people.length?people.slice(0,10).map((x,i)=>`<div class="ac-board-row"><b>${i+1}. ${esc(x.display_name)}</b><span>${x.points} ұпай</span><small>${x.shift}-ауысым</small></div>`).join(''):'<p class="ac-muted">Әзірге қатысушылар жоқ.</p>'}</div><div class="ac-foot">Ауысымдар қатысушылардың орташа апталық ұпайымен салыстырылады. Жеке табель нөмірі көрсетілмейді.</div>`;root().querySelector('#ac-back').onclick=renderHome;}
function renderExamHome(){
 root().innerHTML=`${header('Нұсқалық раунд','Ресми сұрақтар негізінде')}<div class="ac-card"><h3>Нұсқалық дода</h3><p class="ac-muted">10 ресми нұсқаның біреуі кездейсоқ таңдалады. 13 сұраққа жауап беріп, өз нәтижеңді көр.</p><button class="ac-submit" id="ac-exam-start">Раундты бастау</button></div><div class="ac-card"><h3>Деңгейлік дода</h3><p class="ac-muted">13 деңгей, әр деңгейде 10 сұрақ. Сұрақтар мен жауап нұсқалары араластырылады.</p><button class="ac-submit" id="ac-level-start">Деңгейлерге өту</button></div><div class="ac-foot">Ресми сұрақтардың мәтіні мен жауаптары бастапқы құжаттағыдай сақталған.</div>`;
 root().querySelector('#ac-back').onclick=goHome;root().querySelector('#ac-exam-start').onclick=startExam;root().querySelector('#ac-level-start').onclick=renderLevels;
}
function renderProfessional(){
 if(window.__professionalInit){window.__professionalInit();return;}
 root().innerHTML=`${header('Кәсіби дайындық','Тәжірибе және білімді тексеру')}<div class="ac-card">Кәсіби дайындық модулі жүктелмеді. Бетті жаңартып көріңіз.</div>`;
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
 root().innerHTML=`${header(g.mode==='review'?'Қате сұрақтарды қайталау':g.mode==='exam'?`Нұсқалық раунд · ${g.variant}-нұсқа`:`${g.level}-деңгей`,`Сұрақ ${g.index+1} / ${total}`)}<div class="ac-progress"><span style="width:${g.index/total*100}%"></span></div><div class="ac-single-question"><div class="ac-question-count">${g.index+1} / ${total}</div><div class="ac-single-text">${fmt(q.question)}</div></div><div class="ac-answer-list">${q.shown.map(o=>`<button class="ac-answer" data-choice="${esc(o.key)}">${fmt(o.text)}</button>`).join('')}</div><div class="ac-single-hint">Бір жауапты таңда.</div>`;
 root().querySelector('#ac-back').onclick=goHome;root().querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>answer(b.dataset.choice,b));
 root().scrollIntoView({behavior:'smooth',block:'start'});
}
async function answer(key,button){
 const g=game,q=g.qs[g.index];root().querySelectorAll('[data-choice]').forEach(b=>b.disabled=true);button.textContent=button.textContent+' · тексерілуде';
 const ar=await api('/api/academy/answer',{questionId:id(q),choice:key});
 if(!ar.ok){root().querySelector('.ac-single-hint').textContent=ar.status===0?'Байланыс жоқ. Жауабың тексерілмеді, интернетке қосылып қайтала.':'Сессия аяқталған. Сағат бөліміне қайта кір.';root().querySelectorAll('[data-choice]').forEach(b=>b.disabled=false);return;}
 const correct=!!ar.data.correct;g.answers[id(q)]=key;const p=progress(),qid=id(q);
 if(correct){if(ar.data.mastered){p.xp=Number(p.xp||0)+Number(ar.data.awarded||0);if(!p.mastered.includes(qid))p.mastered.push(qid);g.earned+=Number(ar.data.awarded||0);}delete p.wrong[qid];}
 else p.wrong[qid]={testNumber:q.testNumber,number:q.number,chosen:key,at:new Date().toISOString()};
 serverMastered=p.mastered;save(p);
 root().querySelectorAll('[data-choice]').forEach(b=>{if(b.dataset.choice===q.correctAnswer)b.classList.add('answer-correct');else if(b===button)b.classList.add('answer-wrong');});
 const feedback=document.createElement('div');feedback.className=`ac-feedback ${correct?'is-ok':'is-bad'}`;feedback.innerHTML=correct?`<b>Дұрыс жауап!</b><span>${ar.data.awarded?'+10 XP':''}${ar.data.weekly?' · апталық додаға +10 ұпай':''}${!ar.data.awarded&&!ar.data.weekly?' · бұл сұрақтан ұпай бұрын алынған':''}</span>`:`<b>Дұрыс емес.</b><span>Дұрыс жауап: ${fmt(q.options[q.correctAnswer]||'')}</span>`;
 root().querySelector('.ac-answer-list').after(feedback);
 nextTimer=setTimeout(()=>{g.index++;if(g.index<g.qs.length)showQuestion();else if(g.mode==='review')reviewResult();else if(g.mode==='exam')examResult();else levelResult();},1400);
}
function examResult(){
 const g=game,score=g.qs.filter(q=>g.answers[id(q)]===q.correctAnswer).length;
 root().innerHTML=`${header('Раунд нәтижесі',`${g.variant}-нұсқа`)}<div class="ac-result"><div class="ac-score">${score}<small>/${g.qs.length}</small></div><b>${Math.round(score/g.qs.length*100)}% дұрыс жауап</b><p>${score>=10?'Жақсы нәтиже!':'Қателерді қарап, қайта дайындал.'}</p></div><div class="ac-card"><h3>Практикалық тапсырмалар</h3><p class="ac-muted">Бұл тапсырмалар автоматты түрде бағаланбайды. Оларды нұсқаушының немесе жауапты маманның қатысуымен орындау қажет.</p>${g.practical.map((q,i)=>`<div class="ac-review"><b>${q.number}-тапсырма</b><p>${fmt(q.question)}</p></div>`).join('')}</div><div class="ac-actions"><button class="ac-submit" id="ac-exam-again">Тағы бір раунд</button><button class="ac-secondary" id="ac-exam-home">Додаға оралу</button></div>`;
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
window.__academyInit=async()=>{if(!root())return;root().innerHTML='<div class="ac-loading">Дода жүктелуде…</div>';if(window.__hoursAcademyAuth){onlineAuth=await window.__hoursAcademyAuth();}if(!onlineAuth){root().innerHTML='<div class="ac-card"><h3>Алдымен «Сағат» бөліміне кіріңіз</h3><p class="ac-muted">Додаға қатысу үшін табельдік нөміріңізбен және PIN арқылы «Сағат» бөліміне бір рет кіру қажет. Академияда PIN қайта сұралмайды.</p><button class="ac-submit" id="ac-to-hours">Сағат бөліміне өту</button></div>';root().querySelector('#ac-to-hours').onclick=()=>location.hash='hours';return;}const sr=await refreshState();if(!sr.ok){root().innerHTML='<div class="ac-card"><h3>Серверге қосылу мүмкін болмады</h3><p class="ac-muted">Додадағы прогресс серверде сақталуы үшін интернет байланысын тексеріңіз.</p><button class="ac-submit" id="ac-retry">Қайталау</button></div>';root().querySelector('#ac-retry').onclick=window.__academyInit;return;}if(!bank){if(!await load()){root().innerHTML='<div class="ac-card"><h3>Сұрақтар базасын жүктеу мүмкін болмады</h3><button class="ac-submit" id="ac-reload">Қайталау</button></div>';root().querySelector('#ac-reload').onclick=()=>{loading=false;window.__academyInit();};return;}}if(!profile){renderProfile();return;}renderHome();};
})();