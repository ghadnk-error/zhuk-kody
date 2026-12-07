/* КӘСІБИ ДАЙЫНДЫҚ — 1-сабақ. Дереккөз: Түркістан филиалының 2025 ж. нұсқаулығы. */
(() => {
'use strict';
const KEY='kuzetshi_professional_progress_v1';
const root=()=>document.getElementById('academy-app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lessons=[{
 id:'general-rules',title:'Жалпы ережелер',subtitle:'Нұсқаулықтың 1–19-тармақтары',
 source:'«Әскерилендірілген темір жол күзеті» ЖШС Түркістан филиалының 2025 жылғы қауіпсіздік және еңбекті қорғау жөніндегі нұсқаулығы.',
 intro:'Бұл сабақта нұсқаулықтың қолданылу аясы, қызметке кіріспес бұрынғы дайындық, нұсқамалар, кәсіби білім және күзетшінің жалпы міндеттері қамтылады.',
 cases:[
  {q:'Сізге станция паркінде күзет қызметін атқару тапсырылды. Қызметке кіріспес бұрын еңбекті қорғау бойынша қажетті нұсқамалардан өтпегеніңіз анықталды. Не істейсіз?',a:['Нұсқамасыз жұмысқа кірісемін, себебі тәжірибем бар','Алдымен тиісті кіріспе және алғашқы жұмыс орнындағы нұсқамадан өтемін','Нұсқаманы ауысым соңында өтемін'],c:1,why:'Нұсқаулықтың 4–5-тармақтары бойынша қызметке кіріспес бұрын кіріспе және алғашқы жұмыс орнындағы нұсқамадан өту керек. Өткені журналға тіркеледі.',ref:'4–5-тармақтар'},
  {q:'Тәжірибелі күзетшінің бақылауымен жұмыс үйрену-сынау мерзімі белгіленді. Бұл мерзім қанша?',a:['Бір апта','Бір ай','Үш ай'],c:1,why:'Нұсқаулықтың 6-тармағында тәжірибелі күзетшінің бақылауымен бір айлық үйрену-сынау мерзімі көрсетілген.',ref:'6-тармақ'},
  {q:'Кезекті қайталау нұсқамасының уақыты келді. «Мен бұл жұмысты бұрыннан істеймін» деп оны өткізіп жіберуге бола ма?',a:['Иә, тәжірибелі қызметкерге қажет емес','Жоқ, белгіленген тәртіппен қайталау нұсқамасынан өту қажет','Тек басшы еске салса ғана'],c:1,why:'Нұсқаулықтың 7-тармағы күзетшінің белгіленген тәртіпке сәйкес қайталау және мақсатты нұсқамалардан өтуін көздейді.',ref:'7-тармақ'},
  {q:'Қызметтік міндетті орындау кезінде қандай құжаттардың талаптарын білу қажет?',a:['Тек филиалдың ішкі кестесін','Теміржолды техникалық пайдалану, белгі беру, пойыздар жүрісі және электр қауіпсіздігі жөніндегі нұсқаулықтарды','Тек жеке еңбек шартын'],c:1,why:'Нұсқаулықтың 8-тармағында теміржолдағы негізгі техникалық және қауіпсіздік құжаттарын білу талап етіледі.',ref:'8-тармақ'},
  {q:'Қызмет барысында белгіленген қауіпсіздік талаптарының бұзылғанын байқадыңыз. Қалай әрекет ету керек?',a:['Ешкімге айтпай, өз бетімше елемеу','Қауіпсіздік талаптарын сақтап, тиісті басшыға белгіленген тәртіппен хабарлау','Ауысым біткенше күту'],c:1,why:'Нұсқаулықтың жалпы талаптары қызметтік тәртіп пен қауіпсіздік талаптарын орындауды міндеттейді. Нақты оқиғаға қатысты әрекет тиісті бөлімдегі тәртіппен орындалуы тиіс.',ref:'1–2, 14–19-тармақтар'}
 ],
 quiz:[
  {q:'Нұсқаулық қандай қызметкерлерге арналған?',a:['Станция парктерінде және ілеспе жүк күзету бойынша күзетшілерге','Тек машинистерге','Барлық жолаушыларға'],c:0,ref:'1–2-тармақтар'},
  {q:'Қызметке кіріспес бұрын қандай нұсқамалардан өту қажет?',a:['Тек ауызша ескертуден','Кіріспе және алғашқы жұмыс орнындағы нұсқамадан','Тек жылдық медициналық бақылаудан'],c:1,ref:'4-тармақ'},
  {q:'Нұсқамадан өткені қайда тіркеледі?',a:['Арнайы журналға','Жеке телефонға','Тек ауысым кестесіне'],c:0,ref:'5-тармақ'},
  {q:'Нұсқамадан өткені туралы жазбада қандай деректер болуы керек?',a:['Тек аты-жөні','Қолы, күні, айы және жылы','Тек табельдік нөмірі'],c:1,ref:'5-тармақ'},
  {q:'Үйрену-сынау мерзімі кімнің бақылауымен өтеді?',a:['Кез келген әріптестің','Тәжірибелі күзетшінің','Тек күзетілетін жүк иесінің'],c:1,ref:'6-тармақ'},
  {q:'Нұсқаулықта үйрену-сынау мерзімі қанша уақыт деп көрсетілген?',a:['Бір ай','Алты ай','Бір жыл'],c:0,ref:'6-тармақ'},
  {q:'Күзетші белгіленген тәртіппен қандай нұсқамалардан өтеді?',a:['Тек кіріспе нұсқамадан','Қайталау және мақсатты нұсқамалардан','Ешқандай нұсқамадан өтпейді'],c:1,ref:'7-тармақ'},
  {q:'Нұсқаулықта жыл сайын қандай бақылау көрсетілген?',a:['Медициналық бақылау','Тек дене дайындығы нормативі','Тек жазбаша емтихан'],c:0,ref:'7-тармақ'},
  {q:'Күзетші білуге тиіс құжаттардың қатарына қайсысы кіреді?',a:['Пойыздар жүрісі және маневрлік жұмыс жөніндегі нұсқаулық','Жолаушыларға арналған жарнама ережесі','Қала ішіндегі автобус кестесі'],c:0,ref:'8-тармақ'},
  {q:'Қызметтік қаруға қатысты қандай білім талап етіледі?',a:['Тек сыртқы түрін білу','Алу, есепке алу, сақтау, беру, қолдану және тасымалдау тәртібін білу','Онымен тексеру жүргізу'],c:1,ref:'8-тармақ'}
 ]
}];
let state={};
function read(){try{state=JSON.parse(localStorage.getItem(KEY)||'{}')}catch(_){state={}}}
function write(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(_){}}
function header(title,sub){return `<div class="ac-head"><button class="ac-back" id="pro-back">‹</button><div><b>${esc(title)}</b><small>${esc(sub||'')}</small></div></div>`}
function renderHome(){
 const done=state[lessons[0].id]||{},score=done.bestScore;
 root().innerHTML=`${header('Кәсіби дайындық','Тәжірибе және білімді тексеру')}
 <div class="ac-card"><h3>Кәсіби дайындық</h3><p class="ac-muted">Қызметтік білімді нақты жағдаяттар мен қысқа тест арқылы бекіт. Ұзақ мәтін оқудың қажеті жоқ.</p></div>
 <button class="ac-level-card" id="pro-lesson" style="width:100%;text-align:left"><span class="ac-level-badge">1</span><span><b>ЖАЛПЫ ЕРЕЖЕЛЕР</b><small>5 жағдаят · 10 тест сұрағы</small></span><span class="ac-level-arrow">›</span></button>
 <div class="ac-card" style="margin-top:12px"><h3>Меңгеру нәтижесі</h3><div class="ac-board-row"><b>Тәжірибе</b><span>${done.caseDone?'Аяқталды':'Басталмаған'}</span></div><div class="ac-board-row"><b>Тексеру</b><span>${score===undefined?'Әзірге нәтиже жоқ':`${score}/10`}</span></div><div class="ac-board-row"><b>Мәртебе</b><span>${done.passed?'Меңгерілді':'Жалғасуда'}</span></div></div>
 <div class="ac-foot">${esc(lessons[0].source)} Нәтиже осы құрылғыда сақталады.</div>`;
 root().querySelector('#pro-back').onclick=()=>{if(window.__academyInit)window.__academyInit()};
 root().querySelector('#pro-lesson').onclick=renderLesson;
}
function renderLesson(){
 const l=lessons[0],done=state[l.id]||{};
 root().innerHTML=`${header('Жалпы ережелер','1-сабақ')}<div class="ac-card"><h3>Мақсат</h3><p class="ac-muted">${esc(l.intro)}</p></div>
 <div class="ac-card"><h3>Тәжірибе</h3><p class="ac-muted">Қызметтік жағдайда дұрыс шешімді таңда. Әр жауаптан кейін түсіндірме мен нұсқаулық тармағы көрсетіледі.</p><button class="ac-submit" id="pro-cases">5 жағдаятты бастау</button><p class="ac-muted">${done.caseDone?'Тәжірибе орындалған. Қайта орындауға болады.':''}</p></div>
 <div class="ac-card"><h3>Тексеру</h3><p class="ac-muted">10 сұрақ. Нәтижең сақталып, меңгеру мәртебесі есептеледі.</p><button class="ac-submit" id="pro-quiz">Тестті бастау</button><p class="ac-muted">${done.bestScore===undefined?'Әзірге тапсырылмаған':`Үздік нәтиже: ${done.bestScore}/10 · ${done.passed?'Меңгерілді':'Қайталау қажет'}`}</p></div>
 <div class="ac-foot">${esc(l.source)}<br>Практикалық жағдайлар — нұсқаулық талаптарын түсінуге арналған оқу жаттығулары.</div>`;
 root().querySelector('#pro-back').onclick=renderHome;
 root().querySelector('#pro-cases').onclick=()=>runSet('case');
 root().querySelector('#pro-quiz').onclick=()=>runSet('quiz');
}
let session=null;
function runSet(type){
 const l=lessons[0],items=type==='case'?l.cases:l.quiz;
 session={type,items,index:0,correct:0,selected:null,locked:false};
 showItem();
}
function showItem(){
 const x=session, item=x.items[x.index],label=x.type==='case'?'Тәжірибе':'Тексеру';
 root().innerHTML=`${header(label,`${x.index+1}/${x.items.length}`)}<div class="ac-progress"><span style="width:${x.index/x.items.length*100}%"></span></div>
 <div class="ac-card"><div class="ac-question-count">${label} · ${x.index+1}</div><div class="ac-single-text">${esc(item.q)}</div></div>
 <div class="ac-answer-list">${item.a.map((a,i)=>`<button class="ac-answer" data-pro-choice="${i}">${esc(a)}</button>`).join('')}</div>
 <div class="ac-single-hint">Бір жауапты таңда.</div>`;
 root().querySelector('#pro-back').onclick=renderLesson;
 root().querySelectorAll('[data-pro-choice]').forEach(b=>b.onclick=()=>choose(+b.dataset.proChoice,b));
}
function choose(n,button){
 if(session.locked)return;session.locked=true;
 const x=session,item=x.items[x.index],ok=n===item.c;if(ok)x.correct++;
 root().querySelectorAll('[data-pro-choice]').forEach((b,i)=>{b.disabled=true;if(i===item.c)b.classList.add('answer-correct');else if(i===n)b.classList.add('answer-wrong')});
 const fb=document.createElement('div');fb.className=`ac-feedback ${ok?'is-ok':'is-bad'}`;
 fb.innerHTML=`<b>${ok?'Дұрыс шешім':'Бұл дұрыс жауап емес'}</b><span>${esc(item.why||'') }<br><b>Дереккөз: ${esc(item.ref)}</b></span>`;
 root().querySelector('.ac-answer-list').after(fb);
 const next=document.createElement('button');next.className='ac-submit';next.style.marginTop='12px';next.textContent=x.index===x.items.length-1?'Нәтижені көру':'Келесі тапсырма';root().querySelector('.ac-single-hint').replaceWith(next);
 next.onclick=()=>{x.index++;if(x.index<x.items.length){x.locked=false;showItem()}else result()};
}
function result(){
 const x=session,score=x.correct,total=x.items.length;
 if(x.type==='case'){state[lessons[0].id]={...(state[lessons[0].id]||{}),caseDone:true,caseScore:score};}
 else {const old=state[lessons[0].id]||{},best=Math.max(Number(old.bestScore??-1),score);state[lessons[0].id]={...old,bestScore:best,passed:best>=8};}
 write();
 root().innerHTML=`${header('Нәтиже',x.type==='case'?'Тәжірибе':'Тексеру')}<div class="ac-result"><div class="ac-score">${score}<small>/${total}</small></div><b>${Math.round(score/total*100)}% дұрыс жауап</b><p>${x.type==='quiz'?(score>=8?'Сабақ меңгерілді. Жарайсың!':'Меңгеру үшін кемінде 8 дұрыс жауап қажет. Қайталап көр.'):'Тәжірибе аяқталды. Түсіндірмелерді есте сақта.'}</p></div>
 <div class="ac-actions"><button class="ac-submit" id="pro-repeat">Қайта орындау</button><button class="ac-secondary" id="pro-lesson-home">Сабаққа оралу</button></div>`;
 root().querySelector('#pro-repeat').onclick=()=>runSet(x.type);
 root().querySelector('#pro-lesson-home').onclick=renderLesson;
}
window.__professionalInit=()=>{read();renderHome()};
})();
