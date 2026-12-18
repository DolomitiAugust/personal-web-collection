// Inlined into the public archive, the folder and the offline ZIP.
export function enableCatalog() {
  const lang=window.ArchiveLang;
  const url=href=>lang?lang.url(href):new URL(href,document.baseURI).href;
  const home=document.querySelector('.archive');
  const dialog=document.querySelector('#downloads');
  if(dialog){
    document.querySelector('.download-menu').addEventListener('click',()=>dialog.showModal());
    dialog.addEventListener('click',event=>{
      if(event.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
    });
  }

  function setup(project) {
    const id=project.dataset.project;
    const filters=project.querySelector('.filters');
    const toggle=project.querySelector('.filter-toggle');
    const material=filters.querySelector('[data-filter="material"]');
    const room=filters.querySelector('[data-filter="room"]');
    const times=filters.querySelectorAll('[data-time]');
    const compare=project.querySelector('.compare');
    const buttons=new Map([...project.querySelectorAll('.pick')].map(b=>[b.dataset.pick,b]));
    const cards=[...project.querySelectorAll('.version')].map(node=>{
      const pick=buttons.get(node.dataset.scene);
      return {
        node,pick,item:pick.closest('li'),image:node.querySelector('img'),
        rooms:JSON.parse(node.dataset.rooms), materials:JSON.parse(node.dataset.materials)
      };
    });
    let active,light;
    const showFilters=show=>{
      filters.hidden=!show;
      toggle.setAttribute('aria-expanded',String(show));
    };
    function save(){
      const next=new URL(location.href);
      if(home)next.hash=id;
      const write=(key,value)=>value ? next.searchParams.set(key,value) : next.searchParams.delete(key);
      write('style',active?.item.dataset.edition);
      write('material',material.value);
      write('room',room?.selectedIndex?room.value:'');
      write('time',light==='evening'?light:'');
      try{history.replaceState(history.state,'',next)}catch{ /* file URLs may forbid query changes */ }
    }
    function refresh(persist=false) {
      const en=lang?.current==='en';
      const matches=cards.filter(card=>{
        card.view=card.rooms.find(r=>r.id===room?.value);
        return (!material.value||card.materials.includes(material.value))&&(!room||card.view);
      });
      const canDim=matches.some(c=>c.view?.evening);
      if(!canDim)light='day';
      for(const button of times){
        button.disabled=button.dataset.time==='evening'&&!canDim;
        button.setAttribute('aria-pressed',String(button.dataset.time===light));
      }
      const available=matches.filter(card=>!room||card.view[light]);
      if(!available.includes(active))active=available[0];
      for(const card of cards){
        const {node,item,pick,image,view}=card;
        item.hidden=!available.includes(card);
        pick.setAttribute('aria-pressed',String(active===card));
        node.hidden=active!==card;
        if(item.hidden||node.hidden)continue;
        if(!view){
          image.src=node.dataset.root+node.dataset.cover;
          continue;
        }
        const file=view[light], src=node.dataset.root+file+node.dataset.revision;
        const name=node.querySelector('h3').textContent;
        const description=en?view.en:view.zh;
        const lighting=light==='evening'?(en?'Evening':'晚灯'):'';
        image.alt=[name,description,lighting].filter(Boolean).join(' · ');
        node.querySelector('.view-name').textContent=[description,lighting].filter(Boolean).join(' · ');
        if(image.getAttribute('src')!==src){
          // Show the selected style immediately on a slow connection.
          const frame=image.parentElement;
          frame.style.backgroundImage=view.id==='living'&&light==='day'?'url("'+pick.querySelector('img').src+'")':'';
          image.onload=image.onerror=()=>{frame.style.backgroundImage='';image.classList.remove('loading')};
          image.classList.add('loading');
          image.src=src;
        }
        const target=node.dataset.viewer+'#'+file.replace(/\.[^.]+$/,'');
        node.querySelector('.preview').href=node.querySelector('.album').href=url(target);
        node.querySelector('.open').href=url(target+'-3d');
      }
      if(compare&&room){
        const editions=new Set(cards.filter(c=>c.view?.[light]).map(c=>c.item.dataset.edition));
        compare.hidden=editions.size<2;
        const target=new URL(compare.href);
        target.searchParams.set('room',room.value);
        target.searchParams.set('time',light);
        target.searchParams.set('layout','grid');
        if(active)target.searchParams.set('edition',active.item.dataset.edition);
        compare.href=url(target);
      }
      project.querySelector('.workspace').hidden=!available.length;
      project.querySelector('.empty').hidden=!!available.length;
      toggle.classList.toggle('filtered',!!(room?.selectedIndex||material.value||light==='evening'));
      project.querySelector('output').textContent=available.length+(en?(available.length===1?' style':' styles'):' 套');
      if(persist)save();
    }

    for(const card of cards){
      card.pick.addEventListener('click',()=>{
        active=card;
        refresh(true);
        const image=card.node.querySelector('.preview');
        if(image.getBoundingClientRect().top<0)image.scrollIntoView({block:'start'});
      });
    }
    toggle.addEventListener('click',()=>showFilters(filters.hidden));
    filters.addEventListener('change',()=>refresh(true));
    for(const button of times)button.addEventListener('click',()=>{light=button.dataset.time;refresh(true)});
    for(const reset of project.querySelectorAll('.reset'))reset.addEventListener('click',()=>{
      material.selectedIndex=0;
      if(room)room.selectedIndex=0;
      light='day';
      refresh(true);
      toggle.focus();
    });
    window.addEventListener('archive-language',()=>{if(!project.hidden)refresh()});
    return {id,project,restore(params){
      for(const input of [room,material].filter(Boolean)){
        input.value=params.get(input.dataset.filter)||'';
        if(input.selectedIndex<0)input.selectedIndex=0;
      }
      const choice=params.get('style');
      active=cards.find(c=>c.item.dataset.edition===choice||c.item.dataset.theme===choice)||
        cards.find(c=>c.item.dataset.edition===cards.at(-1)?.item.dataset.edition);
      light=params.get('time')==='evening'?'evening':'day';
      refresh();
    }};
  }
  const projects=[...document.querySelectorAll('[data-project]')].map(setup);
  if(!projects.length)return;
  function route(focus=false){
    const params=new URLSearchParams(location.search);
    // Shared links from the old archive used only ?room=…&time=….
    const legacy=!location.hash&&['room','time','style','material'].some(k=>params.has(k));
    const id=legacy?'fourth-floor':location.hash.slice(1);
    const current=home?projects.find(p=>p.id===id):projects[0];
    if(home)home.hidden=!!current;
    for(const p of projects)p.project.hidden=p!==current;
    if(current)current.restore(params);
    if(focus){
      const destination=current?.project.querySelector('h2')||home?.querySelector('.entry');
      destination?.focus({preventScroll:true});
    }
    window.scrollTo(0,0);
  }
  route();
  if(home){
    // Preserve the browser Back button and don't load a second document.
    document.addEventListener('click',e=>{
      const a=e.target.closest('.archive a.entry, .brand, .back');
      if(!a||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      if(a.classList.contains('entry')&&!projects.some(p=>a.hash==='#'+p.id))return;
      const next=new URL(location.href);
      for(const key of ['room','style','material','time'])next.searchParams.delete(key);
      next.hash=a.hash;
      try{history.pushState(null,'',next)}catch{return}
      e.preventDefault();
      route(true);
    });
    window.addEventListener('popstate',()=>route(true));
    window.addEventListener('hashchange',()=>route());
  }
  window.addEventListener('pageshow',e=>{if(e.persisted)route()});
}
