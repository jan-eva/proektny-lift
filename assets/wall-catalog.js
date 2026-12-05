function renderStats(){
  const stats=[['Запросов',wallData.asks.length],['Предложений',wallData.gives.length],['Проектов',projects.length],['Экспертов',experts.length]];
  const host=document.getElementById('statsGrid')||document.querySelector('.stats');
  if(host)host.innerHTML=stats.map(([label,n])=>`<article class="card stat"><small>${label}</small><strong>${n}</strong><span>Демонстрационный сценарий</span></article>`).join('');
}
function renderProjects(){
  document.getElementById('projectList').innerHTML=projects.map(p=>`<article class="card project-card"><div class="tag-row"><span class="tag green">В работе</span><span class="tag">Демонстрация</span></div><h3>${escapeHtml(p.title)}</h3><p>${escapeHtml(p.summary||p.desc||'')}</p><p>${escapeHtml(p.customer||'Предложение сообщества')}</p><p>Плановый срок: ${escapeHtml(p.term||'Не указан')}</p><button class="btn btn-primary btn-small" onclick="openProject('${p.id}')">Открыть проект</button></article>`).join('');
}
function openProject(id){
  if(ProjectLiftData.tasks.some(p=>p.id===id))location.href=`proektny-lift.html#project/${encodeURIComponent(id)}`;
  else {
    const p=projects.find(p=>p.id===id);if(!p)return;
    document.getElementById('drawerTitle').textContent=p.title;
    document.getElementById('drawerTag').textContent='Предложение сообщества';
    document.getElementById('drawerBody').innerHTML=`<p>${escapeHtml(p.desc||p.summary||'')}</p><p>Уточните паспорт задачи и план участия перед запуском.</p>`;
    document.getElementById('drawerBg').classList.add('open');
  }
}
function renderExperts(){
  const q=(document.getElementById('expertSearch')?.value||'').toLowerCase();
  document.getElementById('expertGrid').innerHTML=experts.filter(e=>e.name.toLowerCase().includes(q)).map(e=>`<article class="card expert-card"><div class="expert-head"><div class="expert-avatar">${e.initials}</div><h3>${escapeHtml(e.name)}</h3></div><p>Профессиональный опыт и компетенции пока не указаны.</p><a class="btn btn-soft btn-small" href="proektny-lift.html#expert/${e.id}">Открыть профиль</a></article>`).join('');
}
function renderRating(){
  document.getElementById('rankTable').innerHTML='<p class="source-note">Оценки появятся после выполнения проектов и подтверждения результатов.</p>'+experts.map(e=>`<div class="rank-row"><div>—</div><div class="rank-person"><div class="mini-avatar">${e.initials}</div><strong>${escapeHtml(e.name)}</strong></div><div>—</div><div>—</div><div>Пока нет оценки</div></div>`).join('');
}
function renderMatches(){
  const q=(document.getElementById('matchSearch').value||'').toLowerCase();
  const type=document.getElementById('matchType').value,status=document.getElementById('matchStatus').value;
  const list=matches.filter(m=>(!q||(m.title+' '+m.requester).toLowerCase().includes(q))&&(!type||m.type===type)&&(!status||m.status===status));
  document.getElementById('matchList').innerHTML=list.length?list.map(m=>`<article class="card match-card"><span class="tag">Демонстрация подбора</span><h3>${escapeHtml(m.title)}</h3><p>${escapeHtml(m.requester)}</p><a class="btn btn-soft" href="proektny-lift.html#task/${m.taskId}">Открыть задачу</a></article>`).join(''):'<p>По выбранным условиям совпадений нет.</p>';
  document.getElementById('operatorPanel').hidden=true;
}
function applySharedRole(sharedRole,announce){
  role=sharedRole==='customer'?'customer':'expert';
  renderStats();renderMatches();renderMentorship();
  document.getElementById('wallTitle').textContent=role==='customer'?'Стена обмена заказчика':'Моя Стена обмена';
  if(announce)toast(role==='customer'?'Режим заказчика':'Режим эксперта');
}
function exchangeCard(x,kind){
  return `<article class="exchange-card ${kind}" onclick="openWall('${x.id}','${kind}')"><span class="tag">${kind==='ask'?'Запрос':kind==='give'?'Предложение':'Результат'} · демонстрация</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.text)}</p><div class="card-meta"><span class="mini-person"><span class="mini-avatar">${x.initials}</span>${escapeHtml(x.author)}</span></div></article>`;
}
