import {chapters} from './chapters.js?v=12';
import {landmarks,labels} from './landmarks.js?v=12';

const $=id=>document.getElementById(id);
const cutaway={view:'section',labels:true};
const chapterOf=scene=>Number(scene.shot.slice(0,2));

export function sceneFrom(params){
  const shot=params.get('shot');
  if(shot)return chapters.find(s=>s.shot===shot);
  if(params.has('chapter'))return chapters.find(s=>chapterOf(s)===Number(params.get('chapter')));
  if(params.get('labels')==='1')return cutaway;
}

export function guide({model,choose,stop}){
  const {t}=ArchiveLang;
  const panel=$('guide'),button=$('guide-open'),folio=$('folio');
  const sites=landmarks(model),layer=$('markings');
  const pins=labels(sites,layer,site=>describe(site));
  const reader='https://dolomitiaugust.github.io/library/rama/01-rendezvous-with-rama/#';
  let current,reading=false;
  function expand(open){
    $('caption').setAttribute('aria-expanded',String(open));
    $('annotation').hidden=!open;
  }
  function tab(story){
    reading=story;
    $('structures').setAttribute('aria-pressed',String(!story));
    $('story').setAttribute('aria-pressed',String(story));
    $('sites').hidden=story;
    $('scenes').hidden=!story;
    if(!panel.hidden&&current){
      const active=$(story?'scenes':'destinations').querySelector('[aria-current=true]');
      if(active)active.scrollIntoView({block:'nearest'});
    }
  }
  function toggle(open){
    panel.hidden=!open;
    button.setAttribute('aria-expanded',String(open));
    if(open){
      stop();
      tab(reading);
      (reading?$('story'):$('structures')).focus({preventScroll:true});
    }
  }
  function close(){
    toggle(false);
    button.focus({preventScroll:true});
  }
  function enter(entry){
    toggle(false);
    choose(entry.view||'roam',false,entry);
    $('stage').focus({preventScroll:true});
  }
  const rows=new Map();
  function add(container,entry){
    const row=document.createElement('button');
    row.type='button';
    const code=document.createElement('small'),name=document.createElement('span');
    if(entry.id){
      row.dataset.site=entry.id;
      row.append(name,code);
    }else{
      row.dataset.shot=entry.shot;
      row.append(code,name);
    }
    row.onclick=()=>enter(entry);
    container.append(row);
    rows.set(entry,{row,code,name});
  }
  for(const entry of sites)add($('destinations'),entry);
  for(const entry of chapters)add($('scenes'),entry);
  function describe(entry){
    rows.get(current)?.row.removeAttribute('aria-current');
    current=entry;
    folio.hidden=!current;
    if(!entry)return;
    rows.get(entry).row.setAttribute('aria-current','true');
    const site=!!entry.id,index=chapters.indexOf(entry);
    $('subject').textContent=t(...entry.title);
    $('figure').textContent=site?'':t('第 '+chapterOf(entry)+' 章','Ch. '+chapterOf(entry));
    $('note').textContent=t(...entry.note);
    $('reader').href=reader+entry.shot;
    $('reader').title=t('分镜 ','Shot ')+entry.shot;
    const place=entry.map||(entry.view==='island'?'new-york':sites.find(s=>s.start===entry.start)?.map);
    $('sheet').hidden=!place;
    if(place)$('sheet').href=ArchiveLang.url('map.html?place='+place);
    $('earlier').hidden=$('later').hidden=site;
    $('earlier').disabled=index===0;
    $('later').disabled=index===chapters.length-1;
    $('visit').hidden=layer.hidden;
    expand(true);
  }
  function translate(){
    for(const [entry,{name,code}] of rows){
      name.textContent=t(...entry.title);
      code.textContent=entry.id?t('前往 →','Visit →'):entry.shot;
      if(!entry.id)code.setAttribute('aria-label',t('第 '+chapterOf(entry)+' 章','Chapter '+chapterOf(entry)));
    }
    if(current){
      const open=!$('annotation').hidden;
      describe(current);
      expand(open);
    }
    pins.translate();
  }
  function marks(active){
    layer.hidden=!active;
    $('annotate').setAttribute('aria-pressed',String(active));
  }
  function dismiss(){
    if(!current)return;
    const url=new URL(location.href);
    url.searchParams.delete('shot');
    if(location.href!==url.href)history.replaceState(history.state,'',url);
    describe();
  }
  function unmark(){
    if(layer.hidden)return;
    marks(false);
    describe();
    const url=new URL(location.href);
    url.searchParams.delete('labels');
    history.replaceState(history.state,'',url);
    $('stage').focus({preventScroll:true});
  }
  button.onclick=()=>toggle(panel.hidden);
  $('guide-close').onclick=close;
  $('story').onclick=()=>tab(true);
  $('structures').onclick=()=>tab(false);
  $('annotate').onclick=()=>{toggle(false);if(layer.hidden)enter(cutaway);else unmark();};
  $('unmark').onclick=unmark;
  $('caption').onclick=()=>expand($('annotation').hidden);
  $('dismiss').onclick=()=>{dismiss();$('stage').focus({preventScroll:true});};
  $('visit').onclick=()=>enter(current);
  $('earlier').onclick=()=>enter(chapters[chapters.indexOf(current)-1]);
  $('later').onclick=()=>enter(chapters[chapters.indexOf(current)+1]);
  document.addEventListener('pointerdown',e=>{
    if(!panel.hidden&&!panel.contains(e.target)&&!button.contains(e.target))toggle(false);
  });
  document.addEventListener('focusin',e=>{
    if(!panel.hidden&&!panel.contains(e.target)&&e.target!==button)toggle(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.pointerLockElement===null){
      if(!panel.hidden)close();
      else if(!$('light-panel').hidden)return;
      else if(current)$('dismiss').click();
      else if(!layer.hidden)unmark();
      else return;
      e.stopPropagation();
      e.preventDefault();
    }else if(!panel.hidden&&e.target.closest('#guide'))e.stopPropagation();
  });
  translate();
  window.addEventListener('archive-language',translate);
  return {
    draw:pins.draw,dismiss,
    hide(){toggle(false);button.hidden=true;},
    select(entry,url){
      const params=url.searchParams;
      params.delete('chapter');
      params.delete('shot');
      params.delete('labels');
      if(entry?.labels)params.set('labels','1');
      if(entry?.view&&entry.shot)params.set('shot',entry.shot);
      marks(!!entry?.labels);
      describe(entry?.shot?entry:null);
      if(entry)tab(!!entry.view&&!entry.labels);
    }
  };
}
