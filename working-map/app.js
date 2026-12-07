const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='taslife-course-workspace-v1',statuses=['Матеріали очікуються','Текст отримано','Сторінку створено','На перевірці','Погоджено'];
let state={statuses:{},checks:{},notes:'',entries:[]},storageOK=true;
try{const old=JSON.parse(localStorage.getItem(key));if(old&&Array.isArray(old.entries))state={...state,...old}}catch(e){storageOK=false}
function toast(s){$('#toast').textContent=s;$('#toast').classList.remove('hidden');setTimeout(()=>$('#toast').classList.add('hidden'),3500)}
function save(){try{localStorage.setItem(key,JSON.stringify(state));$('#saveStatus').textContent='Збережено в цьому браузері';storageOK=true}catch(e){storageOK=false;$('#saveStatus').textContent='Не вдалося зберегти. Експортуйте копію, перш ніж закрити сторінку.';toast('Сховище недоступне або заповнене. Збережіть експорт.')}}
function view(id){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===id));history.replaceState(null,'','#'+id);window.scrollTo(0,0)}

function lessonLink(topic) {
  return topic.url ? `<a class="btn" href="${esc(topic.url)}" target="_blank" rel="noopener">Відкрити тему</a>` : '';
}

function renderMap() {
  const map = sections.map(([roman, title], sectionIndex) => {
    const moduleTitle = sectionIndex === 0 ? 'Модуль 1' : sectionIndex === 4 ? 'Модуль 2' : '';
    const lessons = topics.filter(topic => topic.section === sectionIndex).map((topic, index) => {
      const defaultStatus = topic.url ? 'Сторінку створено' : statuses[0];
      const selectedStatus = state.statuses[topic.id] || defaultStatus;
      return `<div class="theme"><div><small>${esc(topic.id.toUpperCase())}</small><strong>Тема ${index + 1}. ${esc(topic.name)}</strong><div class="row">${lessonLink(topic)}</div></div>
        <select data-status="${esc(topic.id)}" aria-label="Статус теми ${esc(topic.name)}">${statuses.map(status => `<option${status === selectedStatus ? ' selected' : ''}>${status}</option>`).join('')}</select></div>`;
    }).join('');
    return `${moduleTitle ? `<h2>${moduleTitle}</h2>` : ''}<details class="section" open><summary><strong>Розділ ${esc(roman)}. ${esc(title)}</strong></summary>${lessons}</details>`;
  });
  $('#courseMap').innerHTML = map.join('');
  $('#approved').textContent = topics.filter(topic => state.statuses[topic.id] === 'Погоджено').length + ' / ' + topics.length;
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-view]');
  if (button) view(button.dataset.view);
});

const orderedTopics = [...topics].sort((left, right) =>
  left.section - right.section ||
  Number(left.id.match(/-t(\d+)$/)[1]) - Number(right.id.match(/-t(\d+)$/)[1])
);
$('#publishedLessons').innerHTML = orderedTopics.filter(topic => topic.url).map(topic =>
  `<article class="card"><span class="num">Модуль ${topic.section < 4 ? 'I' : 'II'} · Розділ ${esc(sections[topic.section][0])} · Тема ${esc(topic.id.match(/-t(\d+)$/)[1])}</span><h3>${esc(topic.name)}</h3>${lessonLink(topic)}</article>`
).join('');

$('#courseMap').addEventListener('change',e=>{if(e.target.dataset.status){state.statuses[e.target.dataset.status]=e.target.value;save();$('#approved').textContent=topics.filter(t=>state.statuses[t.id]==='Погоджено').length+' / 19'}});
$('#allSections').onclick=()=>{const all=[...document.querySelectorAll('.section')],open=!all.every(x=>x.open);all.forEach(x=>x.open=open);$('#allSections').textContent=open?'Згорнути всі розділи':'Розгорнути всі розділи'};

function download(name,content,type){const u=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),3000)}
const checks = ['Перевірити посилання на опубліковані уроки', 'Оновити статуси тем', 'Додати робочі нотатки'];
function renderChecks(){$('#checklist').innerHTML=checks.map((c,i)=>`<label><input type="checkbox" data-check="${i}" ${state.checks[i]?'checked':''}>${esc(c)}</label>`).join('')}
$('#checklist').onchange=e=>{state.checks[e.target.dataset.check]=e.target.checked;save()};$('#notes').value=state.notes;$('#notes').oninput=e=>{state.notes=e.target.value;save()};
$('#entryTopic').innerHTML='<option value="general">Загальне / весь курс</option>'+topics.map(t=>`<option value="${t.id}">${t.id.toUpperCase()} · ${esc(t.name)}</option>`).join('');let editing=null;
function showForm(id=null){editing=id;const en=state.entries.find(x=>x.id===id);$('#entryTitle').value=en?.title||'';$('#entryTopic').value=en?.topic||'general';$('#entryUrl').value=en?.url||'';$('#entryText').value=en?.text||'';$('#formTitle').textContent=en?'Редагувати матеріал':'Новий матеріал';$('#entryDialog').showModal()}
$('#addEntry').onclick=()=>showForm();$('#addTop').onclick=()=>showForm();$('#cancelEntry').onclick=()=>$('#entryDialog').close();
function safeUrl(u){try{const x=new URL(u);return ['http:','https:'].includes(x.protocol)?x.href:null}catch(e){return null}}
$('#entryForm').onsubmit=e=>{e.preventDefault();const url=$('#entryUrl').value.trim();if(url&&!safeUrl(url)){toast('Посилання має починатися з https:// або http://');return}const entry={id:editing||crypto.randomUUID(),title:$('#entryTitle').value.trim(),topic:$('#entryTopic').value,url,text:$('#entryText').value,updated:new Date().toISOString()};if(!entry.title)return;const idx=state.entries.findIndex(x=>x.id===editing);if(idx>=0)state.entries[idx]=entry;else state.entries.unshift(entry);save();renderEntries();$('#entryDialog').close();view('workspace');toast(storageOK?'Матеріал збережено':'Матеріал додано. Збережіть експорт.')};
function renderEntries(){const q=$('#entrySearch').value.toLocaleLowerCase(),list=state.entries.filter(e=>(e.title+' '+e.text+' '+e.url).toLocaleLowerCase().includes(q));$('#entryCount').textContent='· '+state.entries.length;$('#entries').innerHTML=list.length?list.map(e=>`<article class="entry"><span class="num">${esc(e.topic==='general'?'Загальне':e.topic.toUpperCase())}</span><h3>${esc(e.title)}</h3>${e.url&&safeUrl(e.url)?`<a href="${esc(safeUrl(e.url))}" target="_blank" rel="noopener">Відкрити матеріал ↗</a>`:''}<p>${esc(e.text)}</p><div class="row"><button class="btn" data-edit="${esc(e.id)}">Редагувати</button><button class="btn" data-delete="${esc(e.id)}">Видалити</button></div></article>`).join(''):'<div class="entry"><p>Матеріалів '+(q?'за цим запитом немає.':'ще немає. Додайте посилання, текст або робочу нотатку.')+'</p></div>'}
$('#entries').onclick=e=>{if(e.target.dataset.edit)showForm(e.target.dataset.edit);if(e.target.dataset.delete&&confirm('Видалити цей власний запис?')){state.entries=state.entries.filter(x=>x.id!==e.target.dataset.delete);save();renderEntries()}};$('#entrySearch').oninput=renderEntries;
$('#exportData').onclick=()=>download('TAS-life-робоча-мапа-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify({schema:1,exported:new Date().toISOString(),...state},null,2),'application/json');$('#importData').onclick=()=>$('#importFile').click();
$('#importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const x=JSON.parse(await f.text());if(x.schema!==1||!Array.isArray(x.entries)||typeof x.notes!=='string'||!x.statuses||typeof x.statuses!=='object'||!x.checks||typeof x.checks!=='object'||x.entries.some(e=>!e||typeof e.id!=='string'||typeof e.title!=='string'||typeof e.text!=='string'||typeof e.topic!=='string'||typeof e.url!=='string'||(e.url&&!safeUrl(e.url))))throw Error();if(!confirm('Замінити поточні власні записи, статуси й нотатки даними з копії?'))return;state={entries:x.entries,statuses:x.statuses,notes:x.notes,checks:x.checks};save();$('#notes').value=state.notes;renderMap();renderChecks();renderEntries();toast('Копію відновлено')}catch(err){toast('Не вдалося імпортувати. Оберіть резервну копію цього дашборду.')}finally{e.target.value=''}};
renderMap();renderChecks();renderEntries();if(['overview','map','library','analysis','workspace'].includes(location.hash.slice(1)))view(location.hash.slice(1));if(!storageOK){$('#saveStatus').textContent='Локальне сховище недоступне. Користуйтеся експортом.'}
