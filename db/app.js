const main = document.querySelector('#main');
const STORAGE_KEY = 'db-study-v1';
const DB_WORKER_URL = new URL('./sw.js', document.baseURI).href;
const DAY = 86400000;
const lessonById = new Map(allLessons.map(item => [item.id, item]));
const questionById = new Map(allQuestions.map(item => [item.id, item]));
const caseById = new Map(allCases.map(item => [item.id,item]));
const groups = [...new Set(allLessons.map(item => item.group))];
const defaults = () => ({read:{},stats:{},marks:{},last:null,cases:{},drafts:{}});
const esc = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const byId = id => document.getElementById(id);
const option = (value, label = value) => `<option value="${esc(value)}">${esc(label)}</option>`;
const record = value => value && typeof value === 'object' && !Array.isArray(value);
const safeMap = (value, check) => {
  if (!record(value) || !Object.entries(value).every(([key, entry]) =>
    !['__proto__','constructor','prototype'].includes(key) && check(entry))) throw Error('不正な履歴形式');
  return Object.assign(Object.create(null), value);
};
function parseBackup(text) {
  const data = JSON.parse(text);
  if (!record(data) || (data.last != null && typeof data.last !== 'string')) throw Error('不正な形式');
  const bool = value => typeof value === 'boolean';
  return {
    ...data, last:data.last ?? null,
    read:safeMap(data.read, bool), marks:safeMap(data.marks, bool),
    stats:safeMap(data.stats, s => record(s) && Number.isSafeInteger(s.n) &&
      Number.isSafeInteger(s.ok) && s.n >= s.ok && s.ok >= 0 &&
      (s.last === undefined || bool(s.last)) &&
      (s.due === undefined || (Number.isFinite(s.due) && s.due >= 0))),
    cases:safeMap(data.cases ?? {}, bool),
    drafts:safeMap(data.drafts ?? {}, value => typeof value === 'string')
  };
}

let state = defaults();
let storageIssue = '';
try {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) state = parseBackup(raw);
} catch {
  storageIssue = '既存履歴の読込みに失敗しました。履歴の自動保存を停止しています。';
}
function persist(nextState = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return true;
  } catch {
    alert('履歴を保存できません。設定でバックアップを出力してください。');
    return false;
  }
}
function save() {
  if (!storageIssue) persist();
}

let sqlWorker;
let sqlTimer;
let sqlDraft = 'SELECT * FROM orders ORDER BY id;';
let quizScope = '';
let quizMode = 'all';
let quizGroup = '';
let currentQuestion = null;
let lessonQuery = '';
let examMinimum = '';
let workMinimum = '';
let studyStatus = '';
let waitingUpdate;
let activatingUpdate = false;
function go(view) {
  for (const button of document.querySelectorAll('nav button')) {
    if (button.dataset.view === view) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  ({home:renderHome,learn:renderLessons,quiz:renderQuiz,cases:renderCases,sql:renderSQL,settings:renderSettings})[view]();
  window.scrollTo(0,0);
}
document.querySelector('nav').addEventListener('click', event => {
  const view = event.target.dataset.view;
  if (!view) return;
  if (view === 'quiz') quizScope = '';
  go(view);
});
const accuracy = ids => ids.reduce((sum,id) => {
  const s = state.stats[id];
  if (s) {sum.n += s.n; sum.ok += s.ok;}
  return sum;
}, {n:0,ok:0});
const isDue = s => s && (!s.due || s.due <= Date.now());
const rate = s => s.n ? Math.round(s.ok / s.n * 100) + '%' : '未回答';
const groupForQuestion = q => lessonById.get(q.lessonId).group;

function renderHome() {
  const learned = allLessons.filter(l => state.read[l.id]).length;
  const total = accuracy(allQuestions.map(q => q.id));
  main.innerHTML = `<h1>今日の学習</h1>
    ${storageIssue ? `<p class="bad">${esc(storageIssue)}</p>` : ''}
    <section><p>教材 ${learned} / ${allLessons.length} 項目</p>
    <progress value="${learned}" max="${allLessons.length}" aria-label="教材の進捗"></progress>
    <p>確認問題 ${allQuestions.length} 問 · 正答率 ${rate(total)}</p>
    <p>実践・記述 ${allCases.length} 問 · 復習期限到来 ${allQuestions.filter(q=>isDue(state.stats[q.id])).length} 問</p>
    <button id="resume" class="primary wide">${lessonById.has(state.last) ? '続きから学習' : '教材を選ぶ'}</button>
    <button id="review" class="wide">復習期限が来た問題を解く</button></section>
    <div class="table-wrap"><table><caption>分野別進捗・苦手分野</caption><thead>
    <tr><th scope="col">分野</th><th scope="col">教材</th><th scope="col">正答率</th></tr></thead><tbody>
    ${groups.map(g=>{
      const titles = allLessons.filter(l=>l.group===g);
      const r = accuracy(allQuestions.filter(q=>groupForQuestion(q)===g).map(q=>q.id));
      return `<tr><th scope="row">${esc(g)}</th><td>${titles.filter(l=>state.read[l.id]).length}/${titles.length}</td>
        <td class="${r.n && r.ok/r.n<.7?'bad':''}">${rate(r)}${r.n ? `（${r.n}回）` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>`;
  byId('resume').onclick = () => lessonById.has(state.last) ? openLesson(state.last) : go('learn');
  byId('review').onclick = () => {quizScope=''; quizGroup=''; quizMode='due'; go('quiz'); nextQuiz();};
}
const {tree:lessonTree,paths:lessonPaths} = buildLessonTopics(allLessons);
const searchKey = value => value.normalize('NFKC').toLowerCase();
const lessonSearch = new Map(allLessons.map(l=>[l.id, searchKey(
  [l.id,l.title,l.goal,l.body,l.example,l.result,l.tip,...lessonPaths.get(l.id)].join(' ')
)]));
const pathLabel = id => lessonPaths.get(id).join(' › ');
let lessonPath = [];
let lessonFlat = false;

function renderLessons() {
  main.innerHTML = `<h1>教材一覧</h1>
    <div class="controls lesson-controls">
      <input type="search" id="search" placeholder="用語・本文を検索" aria-label="教材検索" value="${esc(lessonQuery)}">
      <select id="exam" aria-label="試験重要度">${option('','試験重要度：指定なし')}${[5,4,3,2,1].map(n=>option(n,n+'以上')).join('')}</select>
      <select id="work" aria-label="実務重要度">${option('','実務重要度：指定なし')}${[5,4,3,2,1].map(n=>option(n,n+'以上')).join('')}</select>
      <select id="studyStatus" aria-label="学習状態">${option('','すべての学習状態')}${option('unread','未学習')}${option('read','学習済み')}${option('marked','しおり付き')}</select>
    </div>
    <div id="breadcrumbs" class="lesson-path" role="navigation" aria-label="教材の階層"></div>
    <p id="count" aria-live="polite"></p>
    <div id="topics" class="topic-grid"></div>
    <button id="flatLessons" class="wide" hidden></button>
    <div id="items"></div><button id="more" class="wide" hidden>続きを表示</button>`;
  byId('exam').value=examMinimum;
  byId('work').value=workMinimum;
  byId('studyStatus').value=studyStatus;
  let limit = 36;
  const draw = () => {
    const term = searchKey(lessonQuery.trim());
    const node = lessonPath.reduce((current,label)=>current.children.get(label),lessonTree);
    const results = node.lessons.filter(l=>l.priority>=Number(examMinimum) && l.practical>=Number(workMinimum) &&
      (!studyStatus || (studyStatus==='marked' ? state.marks[l.id] : Boolean(state.read[l.id])===(studyStatus==='read'))) &&
      lessonSearch.get(l.id).includes(term));
    const displayList = term || lessonFlat || !node.children.size;
    const ids = new Set(results.map(l=>l.id));
    const path = [lessonTree.label,...lessonPath];
    byId('breadcrumbs').innerHTML=path.map((label,index)=>index===path.length-1 ?
      `<span aria-current="location">${esc(label)}</span>` :
      `<button type="button" data-level="${index}">${esc(label)}</button><span aria-hidden="true">›</span>`).join('');
    byId('count').textContent = results.length ? results.length+' 項目' : '該当する教材はありません。';
    byId('topics').innerHTML = displayList ? '' : [...node.children].map(([label,child])=>{
      const matching=child.lessons.filter(l=>ids.has(l.id));
      if(!matching.length)return '';
      const learned=matching.filter(l=>state.read[l.id]).length;
      return `<button type="button" class="topic-card" data-topic="${esc(label)}">
        <span>${esc(label)}</span><small>${matching.length} 項目 · 学習済 ${learned}</small></button>`;
    }).join('');
    const flat=byId('flatLessons');
    flat.hidden=!node.children.size || Boolean(term) || !results.length;
    flat.textContent=lessonFlat?'分類から選ぶ':'この範囲の教材を一覧で見る';
    byId('items').innerHTML = displayList ? results.slice(0,limit).map(l=>`<article>
      <small>${esc(pathLabel(l.id))} · 試験 ${l.priority}/5 · 実務 ${l.practical}/5
      ${state.read[l.id]?' · 学習済':''}${state.marks[l.id]?' · ★':''}</small>
      <h2>${esc(l.title)}</h2><button data-lesson="${l.id}" class="wide">読む</button></article>`).join('') : '';
    byId('more').hidden = !displayList || results.length<=limit;
  };
  const redraw=()=>{limit=36;draw();};
  byId('items').onclick=e=>{if(e.target.dataset.lesson) openLesson(e.target.dataset.lesson);};
  byId('topics').onclick=e=>{
    const button=e.target.closest('[data-topic]');
    if(!button)return;
    lessonPath.push(button.dataset.topic);
    redraw();
    byId('breadcrumbs').querySelector('[aria-current]').setAttribute('tabindex','-1');
    byId('breadcrumbs').querySelector('[aria-current]').focus();
  };
  byId('breadcrumbs').onclick=e=>{
    if(e.target.dataset.level===undefined)return;
    lessonPath=lessonPath.slice(0,Number(e.target.dataset.level));
    lessonFlat=false;
    redraw();
    byId('breadcrumbs').querySelector('[aria-current]').setAttribute('tabindex','-1');
    byId('breadcrumbs').querySelector('[aria-current]').focus();
  };
  byId('flatLessons').onclick=()=>{lessonFlat=!lessonFlat;redraw();};
  byId('search').oninput=e=>{lessonQuery=e.target.value;redraw();};
  byId('exam').onchange=e=>{examMinimum=e.target.value;redraw();};
  byId('work').onchange=e=>{workMinimum=e.target.value;redraw();};
  byId('studyStatus').onchange=e=>{studyStatus=e.target.value;redraw();};
  byId('more').onclick=()=>{limit+=36;draw();};
  draw();
}
function openLesson(id, scroll = true) {
  const l=lessonById.get(id);
  if (!l) return;
  state.last=id;
  save();
  const linked=allQuestions.filter(q=>q.lessonId===id);
  const category=lessonPaths.get(id);
  const chapter=lessonTree.children.get(category[0]).children.get(category[1]);
  const next=chapter.lessons.slice(chapter.lessons.indexOf(l)+1).find(item=>!state.read[item.id]);
  main.innerHTML=`<div class="controls"><button id="back">教材一覧へ</button><button id="lessonCategory">この小分類を開く</button></div><article>
    <small>${esc(pathLabel(id))} · ${esc(l.id)}</small><h1>${esc(l.title)}</h1>
    <p>試験重要度 ${l.priority}/5 · 実務重要度 ${l.practical}/5</p>
    ${l.goal ? `<h2>学習目標</h2><p>${esc(l.goal)}</p>` : ''}
    <h2>仕組み</h2><p>${esc(l.body)}</p><h2>具体例</h2><pre>${esc(l.example)}</pre>
    ${l.result ? `<h2>実行結果・読み方</h2><p>${esc(l.result)}</p>` : '' }
    <aside><h2>実務上の補足</h2><p>${esc(l.tip)}</p></aside>
    <p><a href="${esc(references[l.source])}" target="_blank" rel="noopener noreferrer">公式資料を開く</a> <small>オンライン</small></p>
    ${l.syllabus ? `<p class="muted">IPAの関連範囲 ${esc(l.syllabus)}</p>` : ''}
    <button id="mark">${state.marks[id]?'★ 登録済':'☆ ブックマーク'}</button>
    <button id="done" class="primary wide">${state.read[id]?'学習済 ✓':'学習済にする'}</button>
    ${linked.length ? `<button id="practice" class="wide">関連する確認問題（${linked.length}問）</button>`:''}${next ? `<button id="nextLesson" class="wide">次の未学習教材へ · ${esc(next.title)}</button>` : ''}</article>`;
  byId('back').onclick=()=>go('learn');
  byId('lessonCategory').onclick=()=>{lessonPath=[...category];lessonFlat=false;lessonQuery='';go('learn');};
  if (next) byId('nextLesson').onclick=()=>openLesson(next.id);
  byId('mark').onclick=()=>{state.marks[id]=!state.marks[id];openLesson(id,false);};
  byId('done').onclick=()=>{state.read[id]=true;openLesson(id,false);};
  if (linked.length) byId('practice').onclick=()=>{
    quizScope=id;quizGroup='';quizMode='all';go('quiz');
    showQuiz(linked.find(q=>!state.stats[q.id]) ?? linked[0]);
  };
  if (scroll) window.scrollTo(0,0);
}

function renderQuiz() {
  main.innerHTML=`<h1>確認問題</h1><section>
    ${quizScope ? `<p>関連教材：${esc(lessonById.get(quizScope).title)}</p><button id="clearScope">全教材の出題範囲に戻す</button>` :
    `<select id="quizGroup" aria-label="問題分野">${option('','全分野')}${groups.map(g=>option(g)).join('')}</select>`}
    <select id="mode" aria-label="出題条件">
    ${Object.entries({all:'全問題',high:'試験重要度4以上',wrong:'直近で間違えた問題',new:'未回答',
      mark:'ブックマーク',weak:'正答率70%未満',due:'復習期限到来'}).map(([v,label])=>option(v,label)).join('')}
    </select><button id="start" class="wide primary">出題する</button></section><div id="question"></div>`;
  if (quizScope) byId('clearScope').onclick=()=>{quizScope='';renderQuiz();};
  else {
    byId('quizGroup').value=quizGroup;
    byId('quizGroup').onchange=e=>quizGroup=e.target.value;
  }
  byId('mode').value=quizMode;
  byId('mode').onchange=e=>quizMode=e.target.value;
  byId('start').onclick=nextQuiz;
}
function nextQuiz() {
  let pool=allQuestions.filter(q=>{
    const l=lessonById.get(q.lessonId);
    if (quizScope && q.lessonId!==quizScope || quizGroup && l.group!==quizGroup) return false;
    const s=state.stats[q.id];
    return {all:true,high:l.priority>=4,wrong:s?.last===false,new:!s,mark:state.marks[l.id],
      weak:s?.n>0 && s.ok/s.n<.7,due:isDue(s)}[quizMode];
  });
  if (pool.length>1) pool=pool.filter(q=>q.id!==currentQuestion);
  if (pool.length) showQuiz(pool[Math.floor(Math.random()*pool.length)]);
  else byId('question').textContent='対象の問題はありません。';
}
function showQuiz(q) {
  currentQuestion=q.id;
  const l=lessonById.get(q.lessonId);
  const choices=q.choices.map((label,index)=>({label,index}));
  for (let i=choices.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [choices[i],choices[j]]=[choices[j],choices[i]];
  }
  const area=byId('question');
  area.innerHTML=`<article><small>${esc(l.group)} · ${esc(q.type)}</small><h2>${esc(q.text)}</h2>
    ${choices.map(c=>`<button class="wide" data-answer="${c.index}">${esc(c.label)}</button>`).join('')}
    <div id="feedback" aria-live="polite"></div></article>`;
  area.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>{
    area.querySelectorAll('[data-answer]').forEach(b=>b.disabled=true);
    const ok=Number(button.dataset.answer)===q.correct;
    const s=state.stats[q.id] ?? {n:0,ok:0};
    s.n++;s.ok+=Number(ok);s.last=ok;s.due=Date.now()+(ok?3:1)*DAY;
    state.stats[q.id]=s;
    save();
    byId('feedback').innerHTML=`<h3 class="${ok?'good':'bad'}">${ok?'正解':'不正解'}</h3>
      <p>正解：${esc(q.choices[q.correct])}</p>
      ${q.reasons ? `<ul>${q.choices.map((c,i)=>`<li><strong>${i===q.correct?'正解':'誤答'} · ${esc(c)}</strong><br>${esc(q.reasons[i])}</li>`).join('')}</ul>` :
        `<p>${esc(l.body)}</p><pre>${esc(l.example)}</pre>`}
      <button id="quizLesson">関連教材</button><button id="next" class="wide primary">次の問題</button>`;
    byId('quizLesson').onclick=()=>openLesson(l.id);
    byId('next').onclick=nextQuiz;
  });
}

const readingDiagram = [{from:'会員',left:'0..1',right:'0..*',to:'来店'}];
const modelDiagram = [
  {from:'注文',left:'1',right:'0..1',to:'店舗受取'},
  {from:'注文',left:'1',right:'0..1',to:'配送'},
  {from:'店舗',left:'0..1',right:'0..*',to:'店舗受取'}
];
function drawER(edges) {
  return `<svg class="er" viewBox="0 0 360 ${edges.length*62}" role="img" aria-label="${esc(edges.map(e=>
    e.from+' '+e.left+' 対 '+e.right+' '+e.to).join('、'))}">
    ${edges.map(({from,to,left,right},i)=>{
      const y=i*62;
      return `<g transform="translate(0 ${y})">
        <path d="M110 39 H250" stroke="#36576b" stroke-width="2"/>
        <rect x="8" y="22" width="102" height="32" rx="6" fill="#fff" stroke="#36576b"/>
        <rect x="250" y="22" width="102" height="32" rx="6" fill="#fff" stroke="#36576b"/>
        <g fill="#152c42" text-anchor="middle" font-size="12">
          <text x="59" y="43">${esc(from)}</text><text x="301" y="43">${esc(to)}</text>
          <text x="133" y="33">${esc(left)}</text><text x="228" y="33">${esc(right)}</text>
        </g></g>`;
    }).join('')}</svg>`;
}
let caseFilter='';
let caseStatus='';
function renderCases() {
  main.innerHTML=`<h1>実践・記述演習</h1>
    <div class="controls"><select id="caseGroup" aria-label="演習の種類">${option('','全形式')}
    ${[...new Set(allCases.map(c=>c.group))].map(g=>option(g)).join('')}</select>
    <select id="caseStatus" aria-label="演習の復習状態">${option('','全状態')}${option('review','要復習')}${option('new','未採点')}</select></div><div id="caseList"></div>`;
  byId('caseGroup').value=caseFilter;
  byId('caseStatus').value=caseStatus;
  const draw=()=>{
    const pool=allCases.filter(c=>(!caseFilter||c.group===caseFilter)&&
      (!caseStatus||(caseStatus==='review'?state.cases[c.id]===false:state.cases[c.id]===undefined)));
    byId('caseList').innerHTML=pool.map(c=>`<article><small>${esc(c.group)} · ${caseLabel(c.id)}</small>
      <h2>${esc(c.title)}</h2><button data-case="${esc(c.id)}" class="wide">演習を開く</button></article>`).join('') ||
      '<p>対象の演習はありません。</p>';
  };
  byId('caseList').onclick=e=>{if(e.target.dataset.case)openCase(e.target.dataset.case);};
  byId('caseGroup').onchange=e=>{caseFilter=e.target.value;draw();};
  byId('caseStatus').onchange=e=>{caseStatus=e.target.value;draw();};
  draw();
}
function caseLabel(id) {
  return state.cases[id]===true?'理解済':state.cases[id]===false?'要復習':'未採点';
}
function openCase(id) {
  const c=caseById.get(id);
  const design=c.group==='ER図設計';
  main.innerHTML=`<button id="back">演習一覧に戻る</button><article>
    <small>${esc(c.group)} · <span id="caseState">${caseLabel(id)}</span></small><h1>${esc(c.title)}</h1>
    <p>${esc(c.context)}</p><pre>${esc(c.prompt)}</pre>
    ${c.group==='ER図読取り'?drawER(readingDiagram):''}
    ${design?`<p>関係を一行ずつ「左エンティティ / 左の多重度 / 右の多重度 / 右エンティティ」の順に記入してください。多重度は 1・0..1・0..*・1..* を使用します。</p>
    <label for="erInput">ER図の関係</label><textarea id="erInput" placeholder="左エンティティ / 1 / 0..* / 右エンティティ"></textarea>
    <button id="previewER">ER図を描画</button><div id="erPreview" aria-live="polite"></div>`:''}
    <label for="answerText">自分の解答</label><textarea id="answerText"></textarea>
    <button id="saveDraft">下書きを保存</button><p id="draftStatus" aria-live="polite"></p>
    <details><summary>模範解答と自己採点</summary><pre>${esc(c.answer)}</pre>
    ${design?drawER(modelDiagram):''}<h2>採点基準・解説</h2><p>${esc(c.rubric)}</p>
    ${c.alternative?`<h2>別解</h2><p>${esc(c.alternative)}</p>`:''}
    <button id="caseYes">理解できた</button> <button id="caseNo">要復習</button></details></article>`;
  byId('back').onclick=()=>go('cases');
  byId('answerText').value=state.drafts[id]??'';
  if(design){
    byId('erInput').value=state.drafts[id+'-er']??'';
    byId('previewER').onclick=()=>{
      const edges=byId('erInput').value.trim().split('\n').map(line=>line.split('/').map(v=>v.trim()));
      const multiplicity=/^(1|0\.\.1|0\.\.\*|1\.\.\*)$/;
      byId('erPreview').innerHTML=edges.length<=12 && edges.every(([a,b,c,d,...rest])=>
        a && d && a.length<=16 && d.length<=16 && !rest.length &&
        multiplicity.test(b) && multiplicity.test(c)) ?
        drawER(edges.map(([from,left,right,to])=>({from,left,right,to}))) :
        '<p class="bad">関係を1〜12行、各エンティティ名を1〜16文字で記入し、多重度と区切りを確認してください。</p>';
    };
  }
  const draft=()=>{
    state.drafts[id]=byId('answerText').value;
    if(design) state.drafts[id+'-er']=byId('erInput').value;
  };
  byId('saveDraft').onclick=()=>{
    draft();
    byId('draftStatus').textContent=!storageIssue && persist() ? '下書きを保存しました。' : '下書きを端末へ保存できませんでした。';
  };
  const grade=ok=>{draft();state.cases[id]=ok;save();byId('caseState').textContent=caseLabel(id);};
  byId('caseYes').onclick=()=>grade(true);
  byId('caseNo').onclick=()=>grade(false);
  window.scrollTo(0,0);
}

const sqlExamples=[
  ...v18SqlExamples,
  ...commuteExamples,
  ['注文一覧','SELECT * FROM orders ORDER BY id;'],
  ['顧客別の確定注文数',"SELECT c.id, c.name, COUNT(o.id) AS paid\nFROM customer c LEFT JOIN orders o\n  ON o.customer_id=c.id AND o.status='paid'\nGROUP BY c.id,c.name ORDER BY c.id;"],
  ['支払のない注文','SELECT o.id FROM orders o\nWHERE NOT EXISTS (SELECT 1 FROM payment p WHERE p.order_id=o.id)\nORDER BY o.id;'],
  ['売上と支払の照合','WITH sales AS (SELECT order_id, SUM(qty*unit_price) total FROM line GROUP BY order_id),\npaid AS (SELECT order_id, SUM(amount) total FROM payment GROUP BY order_id)\nSELECT o.id, COALESCE(s.total,0) AS sales, COALESCE(p.total,0) AS paid\nFROM orders o LEFT JOIN sales s ON s.order_id=o.id\nLEFT JOIN paid p ON p.order_id=o.id ORDER BY o.id;'],
  ['SAVEPOINT','BEGIN; SAVEPOINT demo; UPDATE line SET qty=4 WHERE order_id=11 AND line_no=1;\nROLLBACK TO demo; COMMIT;\nSELECT qty FROM line WHERE order_id=11 AND line_no=1;'],
  ['索引の実行計画','CREATE INDEX IF NOT EXISTS ix_orders_date ON orders(ordered_on);\nEXPLAIN QUERY PLAN SELECT * FROM orders WHERE ordered_on >= \'2026-12-02\';']
];
function renderSQL() {
  main.innerHTML=`<h1>SQL実習</h1><p>SQLiteで実行します。計算結果、型、日付、権限などにPostgreSQL 16との仕様差があります。変更はこの画面を表示しているページのメモリに保持されます。</p>
    <details><summary>練習用テーブルと方言差</summary>
    <p>PDFの受注モデルを使うときは、サンプルの「PDFの受注モデルを準備」を選び、実行してください。commute_で始まる一時表を追加します。名前が同じ一時表の既存行は上書きしません。最初からやり直すには練習用DBを初期化してから準備します。</p>
    <p>customer(id,name)、orders(id,customer_id,ordered_on,status)、line(order_id,line_no,sku,qty,unit_price)、payment(payment_id,order_id,amount)</p>
    <p>日付はISO形式のTEXT、金額は整数円です。SQLiteにはPostgreSQLのGRANT、行レベルセキュリティ、GROUPING SETS、通常の複数セッション分離レベルの演習に相当する機能がありません。SQLiteでは外部キー検査を有効にして開始します。</p></details>
    <section><label for="sqlExample">サンプル</label>
    <select id="sqlExample">${option('','選択してください')}${sqlExamples.map((entry,i)=>option(i,entry[0])).join('')}</select>
    <label class="wide" for="sqlInput">SQL文</label><textarea id="sqlInput" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
    <div class="controls"><button class="primary" id="sqlRun">実行</button><button id="sqlReset">練習用DBに戻す</button></div>
    </section><div id="sqlOutput" role="status"></div>`;
  byId('sqlInput').value=sqlDraft;
  byId('sqlInput').oninput=e=>sqlDraft=e.target.value;
  byId('sqlExample').onchange=event=>{
    if(event.target.value!=='') byId('sqlInput').value=sqlDraft=sqlExamples[Number(event.target.value)][1];
  };
  byId('sqlRun').onclick=()=>runSQL({action:'exec',sql:byId('sqlInput').value});
  byId('sqlReset').onclick=()=>runSQL({action:'reset'});
}
function runSQL(message) {
  const output=()=>byId('sqlOutput');
  if (sqlTimer || message.action==='exec' && !message.sql.trim()) return;
  if (location.protocol==='file:') {
    output().textContent='SQL実習はHTTPSで公開したアプリから開いてください。ZIP内のHTMLを直接開いた状態では起動できません。';
    return;
  }
  const finish=()=>{
    clearTimeout(sqlTimer);sqlTimer=null;
    if(byId('sqlRun')) byId('sqlRun').disabled=byId('sqlReset').disabled=false;
  };
  const failed=text=>{
    sqlWorker?.terminate();sqlWorker=null;finish();
    if(output()) output().textContent=text;
  };
  try {
    sqlWorker ??= new Worker(new URL('./sql-worker-v13.js', document.baseURI));
    sqlWorker.onmessage=({data})=>{
      if (data.engineReady) {
        clearTimeout(sqlTimer);
        if(output()) output().textContent='実行中…';
        sqlTimer=setTimeout(()=>failed('SQLの実行時間が上限に達しました。練習用DBは次の実行時に初期化されます。'),7000);
        return;
      }
      if (data.engineError) {
        failed('SQLエンジンの初期化に失敗しました：'+data.engineError);
        return;
      }
      finish();
      if(!output()) return;
      if(data.error || data.reset || !data.results.length){
        output().textContent=data.error ? 'SQLエラー：'+data.error+'。先行した文の変更は残る場合があります。' :
          data.reset ? '練習用データを初期化しました。' : '実行しました。表示する結果セットはありません。';
        return;
      }
      output().innerHTML=data.results.map(({columns,values,count},i)=>`<div class="table-wrap"><table>
        <caption>結果 ${i+1} · ${count}行${count>100?'（先頭100行を表示）':''}</caption>
        <thead><tr>${columns.map(c=>`<th scope="col">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody>${values.map(row=>`<tr>${row.map(cell=>`<td>${cell===null?'<em>NULL</em>':esc(cell)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`).join('')+(data.truncated?'<p>先頭12結果セットを表示しました。</p>':'');
    };
    sqlWorker.onerror=event=>{
      event.preventDefault();
      failed('SQL実行ファイルを読み込めません。オンラインで公開ページを開き直し、設定で更新状況を確認してください。対象ファイル：sql-worker-v13.js');
    };
    byId('sqlRun').disabled=byId('sqlReset').disabled=true;
    output().textContent='SQLエンジンを準備中…';
    sqlTimer=setTimeout(()=>failed('SQLエンジンの起動がタイムアウトしました。オンラインで公開ページを開き直して再実行してください。'),20000);
    sqlWorker.postMessage(message);
  } catch {
    failed('SQL実行環境を起動できません。HTTPSまたはローカルHTTPで開いてください。');
  }
}
function renderSettings() {
  main.innerHTML=`<h1>設定</h1><section><h2>オフラインと更新</h2><p id="offline"></p>
    <button id="applyUpdate" hidden>ダウンロード済みの更新を適用</button>
    <p class="muted">v0.18 DDL・関数強化版 · 重要度は教材上の学習優先度です。</p></section>
    <section><h2>学習履歴</h2><p>履歴は端末内に保存します。</p>
    <button id="export" class="wide">学習履歴を出力</button><p><label for="import">バックアップを読み込む（現在の履歴を置換）</label></p>
    <input type="file" id="import" accept="application/json,.json"></section>`;
  showOffline();
  byId('applyUpdate').onclick=()=>{
    if(waitingUpdate){activatingUpdate=true;waitingUpdate.postMessage('activate-update');}
  };
  byId('export').onclick=()=>{
    const anchor=document.createElement('a');
    anchor.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));
    anchor.download='db-study-backup.json';
    document.body.append(anchor);
    anchor.click();anchor.remove();
    setTimeout(()=>URL.revokeObjectURL(anchor.href),3000);
  };
  byId('import').onchange=async event=>{
    const file=event.target.files[0];
    if(!file)return;
    try{
      if(file.size>8*1024*1024)throw Error('バックアップが大きすぎます');
      const next=parseBackup(await file.text());
      if(confirm('現在の履歴を置換しますか？') && persist(next)){
        state=next;storageIssue='';go('home');
      }
    }catch{alert('無効なバックアップです。現在の履歴を保持しました。');}
    event.target.value='';
  };
}
function showOffline() {
  const status=byId('offline');
  if(!status)return;
  status.textContent=navigator.serviceWorker?.controller?.scriptURL===DB_WORKER_URL ?
    'オフライン用サービスワーカーが稼働中です。' :
    'オフライン準備中です。初回はオンラインでページを開いてください。';
  byId('applyUpdate').hidden=!waitingUpdate;
}

go('home');
if('serviceWorker' in navigator){
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(activatingUpdate && navigator.serviceWorker.controller?.scriptURL===DB_WORKER_URL) location.reload();
    else showOffline();
  });
  navigator.serviceWorker.register(DB_WORKER_URL).then(registration=>{
    const update=()=>{
      waitingUpdate=registration.waiting;
      showOffline();
    };
    update();
    registration.addEventListener('updatefound',()=>{
      registration.installing?.addEventListener('statechange',update);
    });
  }).catch(()=>{
    if(byId('offline')) byId('offline').textContent='オフライン準備に失敗しました。オンラインで再度開いてください。';
  });
}
