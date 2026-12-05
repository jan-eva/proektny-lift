/* Общие проекты для обзора, банка задач и рабочих представлений. */
let activeProjectId = tasks[0].id;
const projectStorageKey = 'projectLiftWorkspaceV2';
const workState = (() => { try { return JSON.parse(localStorage.getItem(projectStorageKey)) || {}; } catch (_) { return {}; } })();
const demoLabel = 'Демонстрационный сценарий';

function ratingHTML(value) {
  return value && value !== '—' ? `<span class="rating">${esc(value)}</span>` : '<span class="meta-value">Пока нет оценки</span>';
}

function taskCardHTML(task, compact=false) {
  return `<article class="card task-card" style="--task-accent:${task.accent}" data-task-id="${task.id}" data-search="${esc((task.title+' '+task.summary+' '+task.customer+' '+task.tags.join(' ')).toLowerCase())}" data-sector="${task.sector}" data-region="${task.regions.join(' ')}" data-status="${task.status.join(' ')}">
    <button class="task-open" data-open-task="${task.id}" aria-label="Открыть задачу: ${esc(task.title)}">Открыть</button>
    <div class="tag-row"><span class="tag">${esc(task.tags[0])}</span><span class="tag gray">${esc(task.regionLabel)}</span></div>
    <h3>${esc(task.title)}</h3><p>${esc(task.summary)}</p>
    <div class="task-meta"><div><span class="meta-label">Плановый срок</span><span class="meta-value">${esc(task.term)}</span></div><div><span class="meta-label">Предполагаемый заказчик</span><span class="meta-value">${esc(task.customer)}</span></div></div>
    <div class="task-reason">${task.variants.length ? 'Региональный и федеральный варианты в одной карточке' : (task.contentOrigin || 'Содержание из карточки проекта')}</div>
  </article>`;
}

function expertCardHTML(expert) {
  return `<article class="card directory-card"><div class="person-top"><div class="person-avatar">${esc(expert.initials)}</div><div><h3>${esc(expert.name)}</h3><p>Эксперт</p></div></div><p class="profile-pending">Профессиональный опыт и компетенции пока не указаны.</p><button class="btn btn-soft btn-small" data-expert-id="${expert.id}">Открыть профиль</button></article>`;
}

function renderExperts() {
  document.getElementById('expertDirectory').innerHTML = experts.map(expertCardHTML).join('');
}
function candidateCardHTML(expert) { return expertCardHTML(expert); }
function renderRolePrimary(role) {
  const host = document.getElementById('recommendedTasks');
  host.innerHTML = role === 'customer' ? experts.map(expertCardHTML).join('') : tasks.slice(0,4).map(t=>taskCardHTML(t,true)).join('');
}
function renderRoleSecondary(role) {
  document.getElementById('leaderGrid').innerHTML = role === 'customer' ? renderCustomerProjects() : experts.map(expertCardHTML).join('');
}

function projectCardHTML(t) {
  return `<article class="card project-summary-card"><div class="tag-row"><span class="tag green">В работе</span><span class="tag gray">Демонстрация</span><span class="tag">${esc(t.regionLabel)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.customer)}</p><p>${esc(t.term)}</p><button class="btn btn-blue btn-small" data-open-project="${t.id}">Открыть проект</button><button class="link-btn" data-open-task="${t.id}">Карточка задачи</button></article>`;
}
function projectsForExpert(expertId) {
  const expert=experts.find(e=>e.id===expertId);
  const ids=new Set(expert?.projectIds||[]);
  return tasks.filter(t=>ids.has(t.id)).slice(0,3);
}
function renderCustomerProjects() { return tasks.slice(0,4).map(projectCardHTML).join(''); }
function expertSidebarHTML() {
  const t=tasks[0];
  return `<div class="tag-row"><span class="tag green">В работе</span><span class="tag gray">Демонстрация</span><span class="tag">${esc(t.regionLabel)}</span></div><h3>${esc(t.title)}</h3><p>${esc(t.customer)}</p><div class="next-step"><small>Плановый результат</small><strong>Три продуктовые линейки и модель масштабирования</strong></div><button class="btn btn-blue" data-open-project="${t.id}" style="margin-top:16px">Открыть проект</button><p class="source-note">${esc(t.term)} с даты утверждения паспорта.</p>`;
}
function customerSidebarHTML() {
  return expertSidebarHTML() + '<button class="btn btn-soft" data-go="experts" style="margin-top:12px">Подобрать экспертов</button>';
}

function applyTaskFilters() {
  const q=document.getElementById('taskSearch').value.trim().toLowerCase();
  const sector=document.getElementById('sectorFilter').value;
  const region=document.getElementById('regionFilter').value;
  const status=document.getElementById('statusFilter').value;
  let count=0;
  document.querySelectorAll('#taskGrid [data-task-id]').forEach(card=>{
    const ok=(!q||card.dataset.search.includes(q))&&(sector==='all'||card.dataset.sector===sector)&&(region==='all'||card.dataset.region.split(' ').includes(region))&&(status==='all'||card.dataset.status.split(' ').includes(status));
    card.hidden=!ok;if(ok)count++;
  });
  document.getElementById('taskResultCount').textContent=`Найдено задач: ${count}`;
  document.getElementById('taskEmpty').hidden=count!==0;
}

function openTask(id) {
  const task=tasks.find(t=>t.id===id);if(!task)return;
  currentTask=task;
  document.getElementById('drawerTitle').textContent=task.title;
  document.getElementById('drawerSummary').textContent=task.summary;
  document.getElementById('drawerMeta').innerHTML=[['Уровень',task.regionLabel],['Плановый срок',task.term],['Источник',task.sourceFiles.length?task.sourceFiles.join('; '):task.source],['Статус',task.sourceStatus]].map(([k,v])=>`<div class="detail-box"><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('');
  const questionsHTML=qs=>qs.map(([q,a],i)=>`<article class="question"><b>${i+1}. ${esc(q)}</b><p>${esc(a)}</p></article>`).join('');
  document.getElementById('drawerQuestions').innerHTML=questionsHTML(task.questions)+task.variants.map(v=>`<details class="source-variant"><summary>${esc(v.label)}</summary>${questionsHTML(v.questions)}</details>`).join('')+`<button class="btn btn-blue" data-open-project="${task.id}">Перейти в рабочее пространство</button>`;
  const link=document.getElementById('drawerCustomer');link.textContent=task.customer;link.removeAttribute('href');
  document.getElementById('drawerCustomerRating').textContent='Не указана';
  document.getElementById('drawerProjectRating').textContent='Оценка после выполнения';
  configureTaskDrawerAction();
  const d=document.getElementById('taskDrawer');d.classList.add('open');d.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
  setTimeout(()=>document.getElementById('closeDrawer').focus(),100);
}

function projectStages(t) {
  if(t.id==='PL-YAR-001') return [[0,1.5],[1.5,5],[1.5,5],[5,6]];
  const m=t.months;return [[0,m*.25],[m*.25,m*.5],[m*.5,m*.85],[m*.85,m]];
}
function renderProjectWorkspace(id=activeProjectId) {
  const t=tasks.find(t=>t.id===id)||tasks[0];activeProjectId=t.id;
  const myProjects=currentRole==='customer'?tasks:projectsForExpert('expert-1');
  const select=document.getElementById('projectSelect');
  if(select){
    select.innerHTML=myProjects.map(p=>`<option value="${p.id}">${esc(p.title)}</option>`).join('');
    if(!myProjects.some(p=>p.id===t.id))select.insertAdjacentHTML('beforeend',`<optgroup label="Просмотр другого проекта"><option value="${t.id}">${esc(t.title)}</option></optgroup>`);
    select.value=t.id;
  }
  document.getElementById('projectCards').innerHTML=myProjects.map(projectCardHTML).join('');
  document.querySelector('#view-projects .project-header').innerHTML=`<div class="tag-row"><span class="tag green">В работе</span><span class="tag gray">${demoLabel}</span></div><h2>${esc(t.title)}</h2><p>Предполагаемый заказчик: ${esc(t.customer)}</p><p>Плановый срок: ${esc(t.term)}</p><button class="link-btn" data-open-task="${t.id}">Полная карточка задачи</button>`;
  const columns=[['plan','Запланировано'],['doing','В работе'],['review','На проверке'],['done','Готово']];
  const state=workState[t.id]||{};
  const work=t.phases.map((title,i)=>({id:`${t.id}-${i}`,title,column:state[i]||(['doing','plan','plan','plan'][i]),index:i}));
  document.getElementById('kanbanBoard').innerHTML=columns.map(([id,label])=>`<section class="kanban-column" data-column="${id}"><header class="kanban-head"><span>${label}</span><span class="kanban-count">${work.filter(w=>w.column===id).length}</span></header><div class="kanban-cards">${work.filter(w=>w.column===id).map(w=>`<article class="kanban-card" draggable="true" data-work-index="${w.index}"><span class="tag gray">Этап ${w.index+1}</span><h4>${esc(w.title)}</h4><footer><span>Демонстрация</span></footer><label class="sr-only" for="stage-${w.id}">Статус этапа ${w.index+1}</label><select class="field stage-status" id="stage-${w.id}" data-work-index="${w.index}">${columns.map(([val,l])=>`<option value="${val}" ${val===w.column?'selected':''}>${l}</option>`).join('')}</select></article>`).join('')}</div></section>`).join('');
  const month=t.months;
  const schedule=projectStages(t);
  const gantt=document.querySelector('#workspace-gantt .gantt');
  gantt.style.gridTemplateColumns=`260px repeat(${month},minmax(50px,1fr))`;
  gantt.setAttribute('aria-label',`План проекта по месяцам: ${t.title}`);
  gantt.innerHTML='<div class="g-head">Этап / месяц от старта</div>'+Array.from({length:month},(_,i)=>`<div class="g-head">${i+1}</div>`).join('')+t.phases.map((phase,i)=>`<div class="g-name">${esc(phase)}</div><div class="g-cell" style="grid-column:2 / ${month+2}"><span class="g-bar ${['blue','violet','coral','green'][i]}" style="left:${schedule[i][0]/month*100}%;width:${(schedule[i][1]-schedule[i][0])/month*100}%" title="${esc(phase)}: месяцы ${schedule[i][0]}–${schedule[i][1]}">Этап ${i+1}</span></div>`).join('');
  document.querySelector('#view-projects .side-panel').innerHTML=`<section class="card side-card"><h3>Команда проекта</h3>${experts.filter(e=>(e.projectIds||[]).includes(t.id)).map(e=>`<button class="workspace-person" data-expert-id="${e.id}"><span class="tiny-avatar">${e.initials}</span>${esc(e.name)}</button>`).join('')}<p class="source-note">Демонстрационный состав; участие не подтверждено.</p></section><section class="card side-card"><h3>Ожидаемый результат</h3><p>${esc(t.questions[2][1])}</p></section><section class="card side-card"><h3>Планирование</h3><p>Сроки из исходной карточки. Распределение этапов и статусы показаны для демонстрации рабочего пространства.</p></section>`;
  bindWorkspaceDrag();
}
function updateWorkStage(index,column) {
  if(!['plan','doing','review','done'].includes(column))return;
  workState[activeProjectId]||={};workState[activeProjectId][index]=column;
  try{localStorage.setItem(projectStorageKey,JSON.stringify(workState));}catch(_){}
  renderProjectWorkspace();
}
function bindWorkspaceDrag() {
  let index=null;
  document.querySelectorAll('#kanbanBoard .kanban-card').forEach(c=>c.addEventListener('dragstart',e=>{index=c.dataset.workIndex;e.dataTransfer.setData('text/plain',index);}));
  document.querySelectorAll('#kanbanBoard .kanban-column').forEach(c=>{
    c.addEventListener('dragover',e=>{e.preventDefault();c.classList.add('drag-over');});
    c.addEventListener('dragleave',()=>c.classList.remove('drag-over'));
    c.addEventListener('drop',e=>{e.preventDefault();const i=e.dataTransfer.getData('text/plain')||index;if(i!==null)updateWorkStage(i,c.dataset.column);});
  });
}
function openProject(id) {
  document.getElementById('expertPublicDialog')?.close();
  closeTask();renderProjectWorkspace(id);showView('projects');
  history.replaceState(null,'',`#project/${activeProjectId}`);
  document.getElementById('projectWorkspaceStart').scrollIntoView({block:'start',behavior:'smooth'});
}
function openExpertProfile(id) {
  const e=experts.find(e=>e.id===id);if(!e)return;
  let dialog=document.getElementById('expertPublicDialog');
  if(!dialog){dialog=document.createElement('dialog');dialog.id='expertPublicDialog';dialog.className='expert-public-dialog';document.body.appendChild(dialog);dialog.addEventListener('click',ev=>{if(ev.target===dialog)dialog.close();});}
  dialog.innerHTML=`<button class="btn btn-soft" style="float:right" onclick="this.closest('dialog').close()">Закрыть</button><div class="person-avatar">${e.initials}</div><h2>${esc(e.name)}</h2><p>Публичный профиль эксперта</p><h3>Практический опыт и проекты</h3><p>Пока не заполнены.</p><h3>Проекты в работе</h3><p class="source-note">Демонстрационный сценарий · не более трёх проектов</p>${projectsForExpert(e.id).map(p=>`<div class="portfolio-row"><span>${esc(p.title)}</span><button class="btn btn-soft btn-small" data-open-project="${p.id}">Открыть</button></div>`).join('')}<h3>Профессиональные компетенции</h3><p>Пока не указаны.</p><p class="source-note">Результаты аудита и индивидуальный план развития относятся к личной части профиля.</p>`;
  dialog.showModal();
}

delete roleViews.curator;
for(const [role,cfg] of Object.entries(roleViews)) {
  cfg.stats=[['Проектов в банке',String(tasks.length),'по предоставленным карточкам','var(--sky)',''],['В рабочем пространстве',String(role==='expert'?projectsForExpert('expert-1').length:tasks.length),'демонстрация хода работы','var(--blue)',''],['Экспертов',String(experts.length),'единый каталог','var(--violet)',''],['Материалов-источников',String(tasks.reduce((n,t)=>n+(t.sourceFiles.length||1),0)),'повторы объединены','var(--coral)','']];
  cfg.secondaryText=role==='expert'?'Профессиональный опыт и проекты заполняют сами участники.':'Демонстрация работы с задачами из предоставленных материалов.';
  if(role==='customer')cfg.primaryText='Выберите эксперта и откройте его публичный профиль.';
}
roleViews.expert.heroText='Выберите государственную задачу, покажите компетенции в работе и сформируйте проектный опыт. Практический трек может стать частью оценки кадрового резерва.';
roleViews.expert.nav.projects='Мои проекты';
roleViews.expert.primaryText='Проекты из предоставленных материалов. Сначала Ярославская область, затем Тульская область.';
roleViews.expert.secondaryTitle='Эксперты сообщества';

document.addEventListener('click',e=>{
  const project=e.target.closest('[data-open-project]');if(project){e.preventDefault();openProject(project.dataset.openProject);}
  const expert=e.target.closest('[data-expert-id]');if(expert){e.preventDefault();openExpertProfile(expert.dataset.expertId);}
});
document.addEventListener('change',e=>{
  if(e.target.matches('.stage-status'))updateWorkStage(e.target.dataset.workIndex,e.target.value);
  if(e.target.id==='projectSelect')openProject(e.target.value);
});
window.addEventListener('hashchange',()=>{
  if(location.hash.startsWith('#project/'))openProject(decodeURIComponent(location.hash.slice(9)));
  else if(location.hash.startsWith('#task/')){showView('tasks');openTask(decodeURIComponent(location.hash.slice(6)));}
  else if(location.hash.startsWith('#expert/')){showView('experts');openExpertProfile(location.hash.slice(8));}
  else if(views.includes(location.hash.slice(1)))showView(location.hash.slice(1));
});

renderProjectWorkspace();
