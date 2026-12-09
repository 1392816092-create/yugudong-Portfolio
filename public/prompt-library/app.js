(() => {
  'use strict';
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const library = window.PROMPT_LIBRARY;
  if (!library || !Array.isArray(library.prompts)) {
    $('#prompt-grid').setAttribute('aria-busy', 'false');
    $('#result-help').textContent = '资料未能加载。请确认 index.html、library-data.js 和 app.js 保存在同一文件夹，再重新打开页面。';
    return;
  }
  const icons = {
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4 4"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    list: '<path d="M8 5h13M8 12h13M8 19h13"/><path d="M3 5h.1M3 12h.1M3 19h.1"/>',
    bookmark: '<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    archive: '<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v12h14V8M10 12h4"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1.7-3c-.8-1.2.1-3 1.6-3H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z"/><path d="M7.5 10h.1M10 6.5h.1M15 7h.1M17.5 10.5h.1"/>',
    camera: '<rect x="3" y="6" width="14" height="13" rx="2"/><path d="m17 10 4-3v11l-4-3M7 3h6"/>',
    pen: '<path d="m14 4 6 6M4 20l5-1L21 7l-4-4L5 15zM4 20l1-5"/>',
    motion: '<path d="m10 7 4-3 4 3M13 5l-3 7 4 3-2 6M10 12l-4 3-3-1M14 9l4 3h3"/><circle cx="15" cy="2.8" r="1.5"/>',
    cube: '<path d="m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9M7 5.8l9 5"/>',
    game: '<path d="M7 7h10a4 4 0 0 1 4 3l1 7a3 3 0 0 1-5 2l-3-3h-4l-3 3a3 3 0 0 1-5-2l1-7a4 4 0 0 1 4-3ZM6 10v5M3.5 12.5h5M17 11h.1M19 14h.1"/>',
    wave: '<path d="M3 10v4M7 6v12M12 3v18M17 7v10M21 10v4"/>',
    tag: '<path d="M3 3h8l10 10-8 8L3 11z"/><circle cx="7.5" cy="7.5" r="1"/>',
    'chevron-down': '<path d="m6 9 6 6 6-6"/>',
    'chevron-right': '<path d="m9 5 7 7-7 7"/>',
    'chevron-left': '<path d="m15 5-7 7 7 7"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.5"/><path d="m21 15-6-6L3 21"/>',
    file: '<path d="M14 3H5v18h14V8zM14 3v5h5M8 12h8M8 16h6"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    sparkles: '<path d="m12 3 2.4 6.6L21 12l-6.6 2.4L12 21l-2.4-6.6L3 12l6.6-2.4zM20 2v4M18 4h4"/>',
    check: '<path d="m5 12 4 4L20 5"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
    moon: '<path d="M20 15.5A9 9 0 0 1 8.5 4 9 9 0 1 0 20 15.5Z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
    arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>'
  };
  const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.file}</svg>`;
  const hydrateIcons = (parent = document) => $$('[data-icon]', parent).forEach(el => { el.innerHTML = svg(el.dataset.icon); });
  const escape = text => String(text ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const number = value => new Intl.NumberFormat('en-US').format(value);
  const normalize = text => String(text || '').normalize('NFKC').toLocaleLowerCase();
  const promptMap = new Map(library.prompts.map(item => [item.id, item]));
  const categoryMap = new Map(library.categories.map(item => [item.id, item]));
  const groupMap = new Map(library.groups.map(item => [item.id, item]));
  const domainMap = new Map(library.domains.map(item => [item.id, item]));
  const featured = new Map(library.featured.map((id, index) => [id, index]));
  const collator = new Intl.Collator('zh-CN', {numeric:true, sensitivity:'base'});
  const storage = {
    read(key, fallback) { try { const value=localStorage.getItem('prompt-atlas.'+key);return value===null?fallback:JSON.parse(value); } catch { return fallback; } },
    write(key, value) { try { localStorage.setItem('prompt-atlas.'+key,JSON.stringify(value));return true; } catch { return false; } }
  };
  let saved = storage.read('favorites', []);
  saved = Array.isArray(saved) ? [...new Set(saved.filter(id => promptMap.has(id)))] : [];
  const favorites = new Set(saved);
  let history = storage.read('history', []);
  history = Array.isArray(history) ? history.filter(item => item && promptMap.has(item.id)).slice(0,60) : [];
  const validTags = new Set(library.prompts.flatMap(item => item.tags));
  const state = {scope:'all',domain:'',group:'',category:'',tags:[],query:'',searchScope:'all',type:'all',sort:'featured',page:1,pageSize:24,view:storage.read('view','grid')==='list'?'list':'grid',moreTags:false,categoryQuery:''};
  const expandedDomains = new Set();
  const expandedGroups = new Set();
  let results = [], detailItem = null, bodyMode = 'preview', bodyVersion = 'complete', detailTrigger = null, toastTimer, searchTimer, treeTimer;
  let searchIndex = new Map(library.prompts.map(item => [item.id, normalize([item.title,item.summary,item.body,item.baseBody||'',...item.tags,categoryMap.get(item.category).original,categoryMap.get(item.category).label,groupMap.get(item.group).label,domainMap.get(item.domain).label].join(' '))]));
  function rebuildSearchIndex() {searchIndex = new Map(library.prompts.map(item => [item.id, normalize([item.title,item.summary,item.body,item.baseBody||'',...item.tags,categoryMap.get(item.category).original,categoryMap.get(item.category).label,groupMap.get(item.group).label,domainMap.get(item.domain).label].join(' '))]));}
  const originalOrder = new Map(library.prompts.map((item,index)=>[item.id,index]));

  function toast(message) { $('#toast-message').textContent=message;$('#toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').hidden=true,2600); }
  function syncTheme() { const dark=document.documentElement.dataset.theme==='dark';$('#theme-button').innerHTML=svg(dark?'sun':'moon');$('#theme-button').setAttribute('aria-label',dark?'切换为浅色主题':'切换为深色主题'); }
  function saveHistory(id) { history=[{id,at:Date.now()},...history.filter(item=>item.id!==id)].slice(0,60);storage.write('history',history);updateCounts(); }
  function updateCounts() {
    $('#all-count').textContent=number(library.count);$('#side-favorite-count').textContent=number(favorites.size);$('#header-favorite-count').textContent=number(favorites.size);$('#history-count').textContent=number(history.length);
    $$('[data-scope]').forEach(el=>{el.classList.toggle('active',el.dataset.scope===state.scope);el.setAttribute('aria-current',el.dataset.scope===state.scope?'page':'false');});
  }
  function route(includeDetail = true, push = false) {
    const params=new URLSearchParams();
    if(state.scope!=='all')params.set('scope',state.scope);
    for(const key of ['domain','group','category'])if(state[key])params.set(key,state[key]);
    if(state.query)params.set('q',state.query);
    if(state.tags.length)params.set('tags',state.tags.join(','));
    if(state.type!=='all')params.set('type',state.type);
    if(state.page>1)params.set('page',String(state.page));
    if(includeDetail&&detailItem)params.set('prompt',detailItem.id);
    const hash=params.size?'#'+params.toString():location.pathname.endsWith('index.html')?'#':'';
    try { window.history[push?'pushState':'replaceState'](null,'',hash||location.pathname+location.search); } catch { /* The page works in browsers with restricted file history. */ }
  }
  function readRoute() {
    const params=new URLSearchParams(location.hash.slice(1));
    state.scope=['all','favorites','history'].includes(params.get('scope'))?params.get('scope'):'all';
    state.domain=domainMap.has(params.get('domain'))?params.get('domain'):'';
    state.group=groupMap.has(params.get('group'))?params.get('group'):'';
    state.category=categoryMap.has(params.get('category'))?params.get('category'):'';
    if(state.category){const category=categoryMap.get(state.category);state.group=category.group;state.domain=category.domain;}
    if(state.group)state.domain=groupMap.get(state.group).domain;
    state.query=(params.get('q')||'').slice(0,500);state.tags=(params.get('tags')||'').split(',').filter(tag=>validTags.has(tag));
    state.type=['parameterized','direct'].includes(params.get('type'))?params.get('type'):'all';state.page=Math.max(1,Math.min(10000,Number(params.get('page'))||1));
    revealSelection();return params.get('prompt');
  }
  function revealSelection() { if(state.domain)expandedDomains.add(state.domain);if(state.group)expandedGroups.add(state.group); }
  function setScope(scope) {
    Object.assign(state,{scope,domain:'',group:'',category:'',tags:[],query:'',type:'all',page:1,sort:'featured'});
    $('#library-search').value='';render();closeSidebar();
  }
  function selectLevel(level,id) {
    if(level==='domain'){state.domain=id;state.group='';state.category='';}
    if(level==='group'){state.group=id;state.category='';state.domain=groupMap.get(id).domain;}
    if(level==='category'){const category=categoryMap.get(id);state.category=id;state.group=category.group;state.domain=category.domain;}
    state.page=1;state.tags=[];revealSelection();render();closeSidebar();
  }
  function resetFilters() { Object.assign(state,{domain:'',group:'',category:'',query:'',tags:[],type:'all',page:1});$('#library-search').value='';render(); }
  function syncSidebarAvailability() { const hidden=matchMedia('(max-width:760px)').matches&&!document.body.classList.contains('sidebar-open');$('#sidebar').inert=hidden;$('#sidebar').setAttribute('aria-hidden',String(hidden)); }
  function closeSidebar() { const restore=document.body.classList.contains('sidebar-open')&&$('#sidebar').contains(document.activeElement);document.body.classList.remove('sidebar-open');$('#sidebar-backdrop').hidden=true;$('#menu-button').setAttribute('aria-expanded','false');syncSidebarAvailability();if(restore)$('#menu-button').focus(); }

  function renderTree() {
    const query=normalize(state.categoryQuery), html=[];
    for(const domain of library.domains){
      const domainMatches=normalize(domain.label+' '+domain.english).includes(query);
      const domainGroups=library.groups.filter(group=>group.domain===domain.id).map(group=>({...group,categories:library.categories.filter(category=>category.group===group.id&&(domainMatches||normalize(group.label+' '+category.label+' '+category.original).includes(query)))})).filter(group=>group.categories.length);
      if(!domainGroups.length)continue;
      const open=!!query||expandedDomains.has(domain.id),selected=state.domain===domain.id&&!state.group;
      html.push(`<div class="tree-domain" style="--domain-color:${domain.color}"><div class="tree-row ${selected?'selected':''}"><button class="tree-toggle" data-toggle-domain="${domain.id}" aria-expanded="${open}" aria-label="${open?'收起':'展开'}${escape(domain.label)}">${svg('chevron-right')}</button><button class="tree-label" data-level="domain" data-id="${domain.id}">${svg(domain.icon)}<span>${escape(domain.label)}</span><b class="tree-count">${number(domain.count)}</b></button></div><div class="tree-domain-children" ${open?'':'hidden'}>`);
      for(const group of domainGroups){const groupOpen=!!query||expandedGroups.has(group.id);html.push(`<div class="tree-group"><div class="tree-row ${state.group===group.id&&!state.category?'selected':''}"><button class="tree-toggle" data-toggle-group="${group.id}" aria-expanded="${groupOpen}" aria-label="${groupOpen?'收起':'展开'}${escape(group.label)}">${svg('chevron-right')}</button><button class="tree-label" data-level="group" data-id="${group.id}"><span>${escape(group.label)}</span><b class="tree-count">${number(group.count)}</b></button></div><div class="tree-categories" ${groupOpen?'':'hidden'}>`);for(const category of group.categories)html.push(`<button class="tree-category ${state.category===category.id?'active':''}" data-level="category" data-id="${category.id}" title="原始分类：${escape(category.original)}" ${state.category===category.id?'aria-current="true"':''}><span>${escape(category.label)}</span><b class="tree-count">${number(category.count)}</b></button>`);html.push('</div></div>');}
      html.push('</div></div>');
    }
    $('#category-tree').innerHTML=html.join('')||'<p class="tree-no-match">未找到分类</p>';
  }
  function renderDomains() {
    $('#domain-tabs').innerHTML=`<button class="domain-tab ${state.domain?'':'active'}" data-domain="" aria-pressed="${!state.domain}">${svg('grid')}全部领域<small>${number(library.count)}</small></button>`+library.domains.map(domain=>`<button class="domain-tab ${state.domain===domain.id?'active':''}" data-domain="${domain.id}" aria-pressed="${state.domain===domain.id}">${svg(domain.icon)}${escape(domain.label)}<small>${number(domain.count)}</small></button>`).join('');
  }
  function baseFilter(item) {
    if(state.scope==='favorites'&&!favorites.has(item.id))return false;
    if(state.scope==='history'&&!history.some(entry=>entry.id===item.id))return false;
    if(state.domain&&item.domain!==state.domain)return false;
    if(state.group&&item.group!==state.group)return false;
    if(state.category&&item.category!==state.category)return false;
    if(state.type==='parameterized'&&!item.parameterized)return false;
    if(state.type==='direct'&&item.parameterized)return false;
    const words=normalize(state.query).trim().split(/\s+/).filter(Boolean);
    const text=state.searchScope==='title'?normalize(item.title):searchIndex.get(item.id);
    return words.every(word=>text.includes(word));
  }
  function renderTags(base) {
    const counts=new Map();for(const item of base)for(const tag of item.tags)if(state.tags.filter(selected=>selected!==tag).every(selected=>item.tags.includes(selected)))counts.set(tag,(counts.get(tag)||0)+1);
    const preferred=['分镜设计','角色设定','动作设计','光影','风格参考','音乐编配'];
    const order=[...counts].sort((a,b)=>{const x=preferred.indexOf(a[0]),y=preferred.indexOf(b[0]);return (x<0?99:x)-(y<0?99:y)||b[1]-a[1];});
    for(const tag of state.tags)if(!counts.has(tag))order.unshift([tag,0]);
    const shown=state.moreTags?order:[...order.filter(([tag])=>state.tags.includes(tag)),...order.filter(([tag])=>!state.tags.includes(tag))].slice(0,7);
    $('#tag-options').innerHTML=shown.map(([tag,count])=>`<button class="tag-chip ${state.tags.includes(tag)?'active':''}" data-tag="${escape(tag)}" aria-pressed="${state.tags.includes(tag)}">${escape(tag)}<span>${number(count)}</span></button>`).join('')||'<span class="tag-label">此范围暂无额外标签</span>';
    $('#more-tags').hidden=order.length<=7;$('#more-tags').setAttribute('aria-expanded',String(state.moreTags));$('#more-tags').innerHTML=(state.moreTags?'收起标签':'更多标签')+svg('chevron-down');$('.tag-filter-row').classList.toggle('expanded',state.moreTags);
  }
  function getResults(base) {
    const filtered=base.filter(item=>state.tags.every(tag=>item.tags.includes(tag)));
    const recent=new Map(history.map((entry,index)=>[entry.id,index]));
    filtered.sort((a,b)=>{
      if(state.sort==='title')return collator.compare(a.title,b.title);
      if(state.sort==='short')return a.body.length-b.body.length||collator.compare(a.title,b.title);
      if(state.sort==='long')return b.body.length-a.body.length||collator.compare(a.title,b.title);
      if(state.scope==='history')return recent.get(a.id)-recent.get(b.id);
      return (featured.get(a.id)??999)-(featured.get(b.id)??999)||originalOrder.get(a.id)-originalOrder.get(b.id);
    });return filtered;
  }
  function renderBreadcrumb() {
    const parts=[`<button data-breadcrumb="all">${state.scope==='favorites'?'我的收藏':state.scope==='history'?'最近浏览':'全部提示词'}</button>`];
    if(state.domain)parts.push(`<button data-level="domain" data-id="${state.domain}">${escape(domainMap.get(state.domain).label)}</button>`);
    if(state.group)parts.push(`<button data-level="group" data-id="${state.group}">${escape(groupMap.get(state.group).label)}</button>`);
    if(state.category)parts.push(`<span>${escape(categoryMap.get(state.category).label)}</span>`);
    $('#breadcrumb').innerHTML=parts.join('<span class="separator">/</span>');
  }
  function renderFilters() {
    const chips=[];
    if(state.query)chips.push(`<button class="active-filter" data-remove="query">搜索：${escape(state.query)} ${svg('close')}</button>`);
    for(const tag of state.tags)chips.push(`<button class="active-filter" data-tag="${escape(tag)}">${escape(tag)} ${svg('close')}</button>`);
    if(state.type!=='all')chips.push(`<button class="active-filter" data-remove="type">${state.type==='parameterized'?'可填写主体':'直接使用'} ${svg('close')}</button>`);
    $('#active-filters').hidden=!chips.length;$('#active-filters').innerHTML=chips.join('')+'<button class="reset-filters" data-reset-filters>清除全部筛选</button>';
  }
  function excerpt(item) {
    if(!state.query||state.searchScope==='title')return item.summary;
    const first=normalize(state.query).trim().split(/\s+/)[0];
    if(normalize(item.title+' '+item.summary).includes(first))return item.summary;
    const offset=normalize(item.body).indexOf(first);return offset>=0?(offset>18?'…':'')+item.body.slice(Math.max(0,offset-18),offset+115).replace(/\s+/g,' ')+(offset+115<item.body.length?'…':''):item.summary;
  }
  function renderCards() {
    const grid=$('#prompt-grid'),start=(state.page-1)*state.pageSize,items=results.slice(start,start+state.pageSize);
    grid.classList.toggle('list-view',state.view==='list');
    grid.innerHTML=items.map((item,index)=>{const category=categoryMap.get(item.category),domain=domainMap.get(item.domain),isSaved=favorites.has(item.id),isFeatured=featured.has(item.id);return `<article class="prompt-card" style="--domain-color:${domain.color}" data-prompt-card="${escape(item.id)}"><button class="card-open" data-open="${escape(item.id)}" aria-label="查看${escape(item.title)}"><div class="card-media">${item.image?`<img src="${escape(item.image)}" alt="${escape(item.title)}参考图" loading="lazy">`:svg(domain.icon)}<span class="media-index">${String(start+index+1).padStart(3,'0')} / ${escape(domain.english.toUpperCase())}</span>${item.image?'':'<span class="media-label">参考图待补充</span>'}</div><div class="card-content"><div class="card-category-line"><i class="category-dot"></i><span class="card-category">${escape(category.label)}</span><span class="template-badge">${item.parameterized?'可填主体':'直接使用'}</span></div><h3 class="card-title">${escape(item.title)}</h3><p class="card-summary">${escape(excerpt(item))}</p><div class="card-tags">${item.tags.slice(0,3).map(tag=>`<span class="card-tag">${escape(tag)}</span>`).join('')||`<span class="card-tag">${escape(groupMap.get(item.group).label)}</span>`}</div></div></button><button class="icon-button favorite-card ${isSaved?'is-saved':''}" data-favorite="${escape(item.id)}" aria-label="${isSaved?'取消收藏':'收藏'}${escape(item.title)}" aria-pressed="${isSaved}">${svg('bookmark')}</button><div class="card-footer"><span>${isFeatured?'精选模板':'中文原文'} · ${number(item.body.length)} 字符</span><button class="card-copy" data-copy="${escape(item.id)}" aria-label="复制${escape(item.title)}原文">${svg('copy')}复制提示词</button></div></article>`;}).join('');
    grid.setAttribute('aria-busy','false');
    $('#empty-state').hidden=results.length>0;$('#pagination-area').hidden=results.length===0;
    if(!results.length){const noFavorites=state.scope==='favorites'&&!favorites.size,noHistory=state.scope==='history'&&!history.length;$('#empty-title').textContent=noFavorites?'把常用的提示词，留在这里':noHistory?'从一条提示词开始探索':'没有找到对应的提示词';$('#empty-description').textContent=noFavorites?'点击卡片右上角的收藏图标，即可建立自己的常用库。':noHistory?'打开提示词详情后，最近浏览会自动记录在此。':'试试更短的关键词，或减少筛选条件。';$('#reset-empty').textContent=noFavorites||noHistory?'浏览全部提示词':'清除筛选';}
    $('#pagination-info').textContent=`显示 ${number(start+1)}–${number(Math.min(start+state.pageSize,results.length))} 条，共 ${number(results.length)} 条`;
  }
  function renderPagination() {
    const pages=Math.max(1,Math.ceil(results.length/state.pageSize));
    const visible=new Set([1,pages]);for(let page=Math.max(1,state.page-2);page<=Math.min(pages,state.page+2);page++)visible.add(page);
    const ordered=[...visible].sort((a,b)=>a-b);let previous=0;
    let html=`<button class="page-button" data-page="${state.page-1}" aria-label="上一页" ${state.page===1?'disabled':''}>${svg('chevron-left')}</button>`;
    for(const page of ordered){if(previous&&page-previous>1)html+='<span class="page-ellipsis">…</span>';html+=`<button class="page-button ${page===state.page?'active':''}" data-page="${page}" ${page===state.page?'aria-current="page"':''} aria-label="第 ${page} 页">${page}</button>`;previous=page;}
    html+=`<button class="page-button" data-page="${state.page+1}" aria-label="下一页" ${state.page===pages?'disabled':''}>${svg('chevron-right')}</button>`;$('#pagination').innerHTML=html;
  }
  function render(syncUrl=true) {
    const base=library.prompts.filter(baseFilter);results=getResults(base);state.page=Math.max(1,Math.min(state.page,Math.max(1,Math.ceil(results.length/state.pageSize))));
    updateCounts();renderTree();renderDomains();renderTags(base);renderBreadcrumb();renderFilters();renderCards();renderPagination();
    const title=state.category?categoryMap.get(state.category).label:state.group?groupMap.get(state.group).label:state.domain?domainMap.get(state.domain).label:state.scope==='favorites'?'我的收藏':state.scope==='history'?'最近浏览':'全部提示词';
    $('#results-title').textContent=title;$('#result-total').textContent=number(results.length);$('#clear-search').hidden=!state.query;$('.search-shortcut').hidden=!!state.query;
    $('#library-search').value=state.query;$('#template-type').value=state.type;$('#sort-order').value=state.sort;$('#page-size').value=String(state.pageSize);$('#search-scope').value=state.searchScope;
    $$('[data-view]').forEach(button=>{button.classList.toggle('active',button.dataset.view===state.view);button.setAttribute('aria-pressed',String(button.dataset.view===state.view));});
    $('#result-help').textContent=state.tags.length?'已选标签同时匹配；可点击标签取消。':state.query?`在${state.searchScope==='title'?'标题':'标题、正文与标签'}中搜索「${state.query}」` :state.scope==='history'?'按最近打开顺序显示，最多保留 60 条。':state.scope==='favorites'?'收藏仅保存在此浏览器，可导出为 Markdown 留存。':state.category?`保留原始分类「${categoryMap.get(state.category).original}」中的中文正文。`:'按领域、主题和分类逐级查找，或直接搜索正文。';
    $('#export-favorites').hidden=state.scope!=='favorites';$('#export-favorites').disabled=!favorites.size;
    $('#intro-title').innerHTML=state.scope==='favorites'?'我的常用提示词<span>。</span>':state.scope==='history'?'接着上次的灵感<span>。</span>':'创作提示词库<span>。</span>';
    $('#intro-description').textContent=state.scope==='favorites'?'把常用的方法整理成自己的创作工具箱。':state.scope==='history'?'最近打开的创作资料，都在这里。':'从风格到镜头，从故事到声音。让创作方法，随手可得。';
    if(syncUrl)route();
  }

  async function copyText(text) {
    try { if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);toast('提示词已复制');return true;} } catch { /* Fall back to a user-initiated document copy. */ }
    const active=document.activeElement,field=document.createElement('textarea');field.value=text;field.readOnly=true;field.style.cssText='position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';(detailDialog.open?detailDialog:document.body).append(field);field.select();let copied=false;try{copied=document.execCommand('copy');}catch{}field.remove();active?.focus?.();toast(copied?'提示词已复制':'浏览器未允许复制，请选中正文后复制。');return copied;
  }
  function toggleFavorite(id) {
    if(!promptMap.has(id))return;
    const added=!favorites.has(id);if(added)favorites.add(id);else favorites.delete(id);
    const persisted=storage.write('favorites',[...favorites]);
    updateCounts();if(state.scope==='favorites')render();else renderCards();
    if(detailItem?.id===id)updateDetailFavorite();
    toast(added?(persisted?'已加入我的收藏':'已暂存收藏，当前浏览器未允许持久保存'):'已取消收藏');
  }
  const detailDialog=$('#detail-dialog');
  function updateDetailFavorite() {const isSaved=favorites.has(detailItem.id);$('#detail-favorite').classList.toggle('is-saved',isSaved);$('#detail-favorite').setAttribute('aria-label',isSaved?'取消收藏此提示词':'收藏此提示词');$('#detail-favorite').setAttribute('aria-pressed',String(isSaved));}
  function currentBody() {const subject=$('#subject-input').value.trim(),body=detailItem&&(bodyVersion==='base'&&detailItem.baseBody?detailItem.baseBody:detailItem.body)||'';return bodyMode==='preview'&&subject?body.replaceAll('[Subject]',subject):body;}
  function renderBody() {const text=currentBody(),version=detailItem?.baseBody?(bodyVersion==='base'?detailItem.baseLabel||'基础版':detailItem.bodyLabel||'完整正文'):'中文原文';$('#prompt-body').textContent=text;$('#body-length').textContent=number(text.length)+' 字符';$('#body-status').textContent=version+(bodyMode==='preview'&&$('#subject-input').value.trim()?' · 已填写主体':'');if(detailItem)$('#source-version').textContent=bodyVersion==='base'||!detailItem.bodySourceRevision?detailItem.version:detailItem.bodySourceRevision+' · '+detailItem.bodySha256;$$('[data-body-mode]').forEach(button=>button.classList.toggle('active',button.dataset.bodyMode===bodyMode));$$('[data-body-version]').forEach(button=>{const active=button.dataset.bodyVersion===bodyVersion;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});}
  function openDetail(id, fromRoute=false) {
    const item=promptMap.get(id);if(!item)return;
    if(!detailDialog.open)detailTrigger=document.activeElement;
    detailItem=item;bodyMode='preview';bodyVersion='complete';const category=categoryMap.get(item.category),group=groupMap.get(item.group),domain=domainMap.get(item.domain);
    $('#detail-title').textContent=item.title;$('#detail-summary').textContent=item.summary;$('#detail-breadcrumb').textContent=`${domain.label} / ${group.label} / ${category.label}`;
    $('#detail-tags').innerHTML=`<span class="detail-tag">${item.parameterized?'可填写主体':'直接使用'}</span>`+item.tags.map(tag=>`<span class="detail-tag">${escape(tag)}</span>`).join('');
    $('#detail-media').classList.toggle('has-image',Boolean(item.image));
    $('#detail-media').innerHTML=item.image?`<a href="${escape(item.image)}" target="_blank" rel="noopener" aria-label="打开${escape(item.title)}完整参考图"><img src="${escape(item.image)}" alt="${escape(item.title)}参考图"><span class="image-open-label">查看完整图片 ↗</span></a>`:`${svg('image')}<span>参考图片待补充</span><small>IMAGE REFERENCE</small>`;
    $('#subject-section').hidden=!item.parameterized;$('#body-mode').hidden=!item.parameterized;$('#subject-input').value='';
    $('#prompt-version').hidden=!item.baseBody;$('#complete-version-label').textContent=item.bodyLabel||'完整正文';$('#base-version-label').textContent=item.baseLabel||'基础版';
    $('#source-category').textContent=category.original;$('#source-id').textContent=item.id;$('#source-version').textContent=item.version;$('#source-note').textContent=item.sourceNote||'MOKE 创作提示词库';$('#source-rights').textContent=item.usageRights||'以原始内容授权为准';
    let source='https://www.mokeaigc.ai/cinematique.html';try{const url=new URL(item.source);if(url.protocol==='https:')source=url.href;}catch{}$('#source-link').href=source;
    if(item.bodySourceRevision)$('#source-version').textContent=item.bodySourceRevision+' · '+item.bodySha256;
    const related=library.prompts.filter(other=>other.category===item.category&&other.id!==item.id);$('#related-count').textContent=number(related.length)+' 条同类';
    $('#related-prompts').innerHTML=related.slice(0,4).map((other,index)=>`<button class="related-prompt" data-related="${escape(other.id)}"><span>${String(index+1).padStart(2,'0')}</span><span>${escape(other.title)}</span>${svg('arrow')}</button>`).join('')||'<p class="tag-label">暂无其他同类提示词</p>';
    $('.source-details').open=false;updateDetailFavorite();renderBody();saveHistory(id);
    if(!detailDialog.open){detailDialog.showModal();document.body.style.overflow='hidden';}
    $('.detail-scroll').scrollTop=0;$('#detail-close').focus();if(!fromRoute)route(true,true);
  }
  function closeDetail() {if(detailDialog.open)detailDialog.close();}
  detailDialog.addEventListener('close',()=>{detailItem=null;document.body.style.overflow='';route(false);if(state.scope==='history')render();if(detailTrigger?.isConnected)detailTrigger.focus();else $('#library-search').focus();});
  detailDialog.addEventListener('click',event=>{if(event.target!==detailDialog)return;const rect=detailDialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)closeDetail();});
  function download(text,filename,mime='text/plain;charset=utf-8') {const url=URL.createObjectURL(new Blob([text],{type:mime})),anchor=document.createElement('a');anchor.href=url;anchor.download=filename;document.body.append(anchor);anchor.click();anchor.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);}
  function downloadCurrent() {if(!detailItem)return;const safeTitle=detailItem.title.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').slice(0,90),label=bodyVersion==='base'?detailItem.baseLabel||'基础版':detailItem.bodyLabel||'中文原文',version=bodyVersion==='base'?detailItem.version:detailItem.bodySourceRevision||detailItem.version;download(currentBody()+`\n\n来源：${detailItem.source}\n素材 ID：${detailItem.id}\n正文版本：${label}\n数据版本：${version}\n`,safeTitle+'.txt');toast('正文下载已开始');}
  function exportFavorites() {const items=library.prompts.filter(item=>favorites.has(item.id));if(!items.length)return;const text=['# 我的提示词收藏','',`共 ${items.length} 条。`,'',...items.flatMap(item=>[`## ${item.title}`,'',`分类：${categoryMap.get(item.category).original}`,'',item.body,'',`来源：${item.source}`,`素材 ID：${item.id}`,`正文版本：${item.bodyLabel||'中文原文'}`,`数据版本：${item.bodySourceRevision||item.version}`,'','---',''])].join('\n');download(text,'我的提示词收藏.md','text/markdown;charset=utf-8');toast('收藏导出已开始');}

  document.addEventListener('click',event=>{
    const button=event.target.closest('button');if(!button)return;
    if(button.hasAttribute('data-scope')){setScope(button.dataset.scope);return;}
    if(button.hasAttribute('data-level')){selectLevel(button.dataset.level,button.dataset.id);return;}
    if(button.hasAttribute('data-domain')){selectLevel('domain',button.dataset.domain);return;}
    if(button.hasAttribute('data-toggle-domain')){const id=button.dataset.toggleDomain;expandedDomains.has(id)?expandedDomains.delete(id):expandedDomains.add(id);renderTree();return;}
    if(button.hasAttribute('data-toggle-group')){const id=button.dataset.toggleGroup;expandedGroups.has(id)?expandedGroups.delete(id):expandedGroups.add(id);renderTree();return;}
    if(button.hasAttribute('data-breadcrumb')){resetFilters();return;}
    if(button.hasAttribute('data-tag')){const tag=button.dataset.tag;state.tags=state.tags.includes(tag)?state.tags.filter(x=>x!==tag):[...state.tags,tag];state.page=1;render();return;}
    if(button.hasAttribute('data-favorite')){toggleFavorite(button.dataset.favorite);return;}
    if(button.hasAttribute('data-open')){openDetail(button.dataset.open);return;}
    if(button.hasAttribute('data-copy')){copyText(promptMap.get(button.dataset.copy).body);return;}
    if(button.hasAttribute('data-related')){openDetail(button.dataset.related);return;}
    if(button.hasAttribute('data-body-mode')){bodyMode=button.dataset.bodyMode;renderBody();return;}
    if(button.hasAttribute('data-body-version')){bodyVersion=button.dataset.bodyVersion;renderBody();return;}
    if(button.hasAttribute('data-view')){state.view=button.dataset.view;storage.write('view',state.view);render();return;}
    if(button.hasAttribute('data-page')&&!button.disabled){state.page=Number(button.dataset.page);render();$('.results-section').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});return;}
    if(button.hasAttribute('data-remove')){if(button.dataset.remove==='query')state.query='';else state.type='all';state.page=1;render();return;}
    if(button.hasAttribute('data-reset-filters')){resetFilters();return;}
  });
  $('#brand-home').addEventListener('click',()=>{setScope('all');window.scrollTo({top:0,behavior:'smooth'});});
  $('#library-search').addEventListener('input',event=>{clearTimeout(searchTimer);const value=event.target.value;searchTimer=setTimeout(()=>{state.query=value;state.page=1;render();},170);});
  $('#search-form').addEventListener('submit',event=>{event.preventDefault();clearTimeout(searchTimer);state.query=$('#library-search').value;state.page=1;render();});
  $('#clear-search').addEventListener('click',()=>{clearTimeout(searchTimer);state.query='';state.page=1;render();$('#library-search').focus();});
  $('#category-search').addEventListener('input',event=>{clearTimeout(treeTimer);const value=event.target.value;treeTimer=setTimeout(()=>{state.categoryQuery=value;renderTree();},100);});
  $('#search-scope').addEventListener('change',event=>{state.searchScope=event.target.value;state.page=1;render();});
  $('#template-type').addEventListener('change',event=>{state.type=event.target.value;state.page=1;render();});
  $('#sort-order').addEventListener('change',event=>{state.sort=event.target.value;state.page=1;render();});
  $('#page-size').addEventListener('change',event=>{state.pageSize=Number(event.target.value);state.page=1;render();});
  $('#more-tags').addEventListener('click',()=>{state.moreTags=!state.moreTags;renderTags(library.prompts.filter(baseFilter));});
  $('#reset-empty').addEventListener('click',()=>{if((state.scope==='favorites'&&!favorites.size)||(state.scope==='history'&&!history.length))setScope('all');else resetFilters();});
  $('#theme-button').addEventListener('click',()=>{const next=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=next;try{localStorage.setItem('prompt-atlas.theme',next);}catch{}syncTheme();});
  $('#menu-button').addEventListener('click',()=>{const opened=document.body.classList.toggle('sidebar-open');$('#sidebar-backdrop').hidden=!opened;$('#menu-button').setAttribute('aria-expanded',String(opened));syncSidebarAvailability();});
  matchMedia('(max-width:760px)').addEventListener('change',event=>{if(!event.matches)closeSidebar();syncSidebarAvailability();});
  $('#sidebar-backdrop').addEventListener('click',closeSidebar);
  $('#detail-close').addEventListener('click',closeDetail);$('#detail-favorite').addEventListener('click',()=>detailItem&&toggleFavorite(detailItem.id));
  $('#subject-input').addEventListener('input',()=>{bodyMode='preview';renderBody();});
  $('#copy-prompt').addEventListener('click',()=>copyText(currentBody()));$('#download-prompt').addEventListener('click',downloadCurrent);$('#export-favorites').addEventListener('click',exportFavorites);
  $('#select-body').addEventListener('click',()=>{const range=document.createRange();range.selectNodeContents($('#prompt-body'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);});
  document.addEventListener('keydown',event=>{if(event.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(event.target.tagName)&&!event.target.isContentEditable&&!detailDialog.open){event.preventDefault();$('#library-search').focus();}if(event.key==='Escape')closeSidebar();});
  window.addEventListener('hashchange',()=>{const id=readRoute();render(false);if(id&&promptMap.has(id))openDetail(id,true);else if(detailDialog.open)closeDetail();});
  const initialPrompt=readRoute();hydrateIcons();syncTheme();syncSidebarAvailability();render(false);if(initialPrompt&&promptMap.has(initialPrompt))openDetail(initialPrompt,true);
  window.PROMPT_LIBRARY_APPLY_DETAILS = details => {
    if (!details || typeof details !== 'object') return;
    let changed = false;
    for (const id of Object.keys(details)) {
      const item = promptMap.get(id);
      if (!item) continue;
      Object.assign(item, details[id]);
      changed = true;
    }
    if (!changed) return;
    rebuildSearchIndex();
    render(false);
    if (detailItem) renderBody();
  };
  if (window.PROMPT_LIBRARY_DETAILS) window.PROMPT_LIBRARY_APPLY_DETAILS(window.PROMPT_LIBRARY_DETAILS);
  // Details arrive after the first paint so the index gets the whole pipe.
  const loadDetails = () => {
    if (window.PROMPT_LIBRARY_DETAILS) { window.PROMPT_LIBRARY_APPLY_DETAILS(window.PROMPT_LIBRARY_DETAILS); return; }
    const script = document.createElement('script');
    script.src = 'library-details.js';
    script.defer = true;
    script.onload = () => { if (window.PROMPT_LIBRARY_DETAILS) window.PROMPT_LIBRARY_APPLY_DETAILS(window.PROMPT_LIBRARY_DETAILS); };
    document.body.appendChild(script);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(loadDetails, { timeout: 1200 });
  else setTimeout(loadDetails, 400);
  window.PROMPT_ATLAS_READY = true;
})();
