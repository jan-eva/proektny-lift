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
  document.getElementById('expertGrid').innerHTML=experts.filter(e=>(e.name+' '+e.role+' '+e.skills.join(' ')).toLowerCase().includes(q)).map(e=>`<article class="card expert-card expert-summary"><div class="expert-head"><div class="expert-avatar">${e.initials}</div><h3>${escapeHtml(e.name)}</h3></div>${e.resumeAvailable?`<span class="tag profile-source">${escapeHtml(e.profileSource)}</span><p>${escapeHtml(e.role)}</p><div class="expert-tags">${e.skills.slice(0,4).map(s=>`<span class="tag">${escapeHtml(s)}</span>`).join('')}</div><p class="source-note">${e.portfolio.length} проектов и направлений опыта</p>`:'<p>Профессиональный опыт и компетенции пока не указаны.</p>'}<a class="btn btn-soft btn-small" href="proektny-lift.html#expert/${e.id}">Открыть профиль</a></article>`).join('');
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
  renderStats();renderMatches();renderMentorship();renderWallProfileSummary();
  document.getElementById('wallTitle').textContent=role==='customer'?'Стена обмена заказчика':'Моя Стена обмена';
  if(announce)toast(role==='customer'?'Режим заказчика':'Режим эксперта');
}
function renderWallProfileSummary(){
  const e=experts.find(e=>e.id==='expert-1');if(!e?.resumeAvailable)return;
  document.querySelector('#view-profile .profile h2').textContent=e.name;
  document.querySelector('#view-profile .profile p').textContent=e.role;
  document.querySelector('#view-profile .score-box').innerHTML=`<small>Источник сведений</small><strong>Из резюме</strong><small>${escapeHtml(e.profileSource)}</small>`;
  const rows=document.querySelectorAll('#view-profile .profile-card .info-row');
  rows[0].querySelector('small').textContent='Компетенции';rows[0].querySelector('strong').textContent=e.skills.join(' · ');
  rows[2].querySelector('small').textContent='Опыт и проекты';rows[2].querySelector('strong').textContent=`${e.portfolio.length} проектов и направлений по резюме 2024 года`;
}
function exchangeCard(x,kind){
  return `<article class="exchange-card ${kind}" onclick="openWall('${x.id}','${kind}')"><span class="tag">${kind==='ask'?'Запрос':kind==='give'?'Предложение':'Результат'} · демонстрация</span><h3>${escapeHtml(x.title)}</h3><p>${escapeHtml(x.text)}</p><div class="card-meta"><span class="mini-person"><span class="mini-avatar">${x.initials}</span>${escapeHtml(x.author)}</span></div></article>`;
}
