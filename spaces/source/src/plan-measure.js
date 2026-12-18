import {planSpans,spanLength} from './plan-spans.js';

const t=(zh,en)=>window.ArchiveLang?.t(zh,en)??zh;
const mm=n=>Math.round(n).toLocaleString('en-US')+' mm';

const style=`
#roomMap .mapMeasure{position:absolute;bottom:10%;left:max(17%,63px);height:max(28px,14%);padding:0 5px;cursor:pointer;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:4px;font-family:inherit;font-size:clamp(11px,3.45cqw,12px)}
@container(max-width:302px){#roomMap .mapMeasure{bottom:2%;left:3%}#roomMap .mapNames{bottom:calc(2% + 28px);min-height:23px}#roomMap .mapScale{display:none}}
#planMeasure{width:min(1100px,98vw,calc(149dvh - 180px));min-width:min(98vw,310px);max-width:98vw;max-height:98dvh;padding:clamp(10px,2vmin,22px);border:1px solid var(--line);background:var(--paper);color:var(--ink);overscroll-behavior:contain}
#planMeasure::backdrop{background:rgba(18,17,13,.56)}
#planMeasure .rulerBar{display:flex;align-items:center;gap:8px;font-size:14px}
#planMeasure select{flex:1;min-width:0}
#planMeasure :is(button,select){border:1px solid var(--line);padding:4px 10px;min-height:36px;border-radius:4px}
#planMeasure [aria-pressed=true]{background:var(--ink);color:var(--paper)}
#planMeasure .rulerClose{border:0;font:24px/1 Arial;min-width:36px}
#planMeasure canvas{display:block;width:100%;height:auto;cursor:crosshair;touch-action:manipulation;margin:8px 0}
#planMeasure output{display:block;text-align:center;font-size:clamp(15px,2.3vmin,20px);font-weight:500;font-variant-numeric:tabular-nums}
#planMeasure output span{display:inline-block;white-space:nowrap;margin:0 .42em;color:#983111}
#planMeasure output span+span{color:#05566b}
#planMeasure p{text-align:center;font-size:13px;color:var(--muted);margin-top:4px}
@media(max-height:510px) and (orientation:landscape){
 #planMeasure[open]{display:grid;width:min(98vw,calc(140dvh + 200px));grid-template-columns:minmax(0,1fr) min(31vw,220px);gap:8px 16px;align-items:center;grid-template-rows:auto 1fr auto auto 1fr}
 #planMeasure canvas{grid-area:1/1/-1/2;margin:auto}
 #planMeasure .rulerBar{flex-wrap:wrap;grid-row:1/3}
 #planMeasure select{flex-basis:100%}
 #planMeasure .rulerClose{margin-left:auto}
 #planMeasure p{font-size:12px}
}
`;

// Only the small trigger is present during a walk. Build the measuring
// surface on demand, sharing the already decoded top-down plate.
export function addMeasure({panel,base,plan,rooms,labels,margin,scale}) {
  const css=document.createElement('style'),open=document.createElement('input');
  css.textContent=style;open.type='button';open.className='mapMeasure';
  open.setAttribute('aria-haspopup','dialog');
  panel.append(css,open);
  let refresh;
  open.onclick=()=>{
    const dialog=document.createElement('dialog');
    dialog.id='planMeasure';
    dialog.setAttribute('aria-label',t('平面量尺','Floor plan measurements'));
    dialog.innerHTML=`<div class="rulerBar"><select></select><button type="button" aria-pressed="false"></button><button type="button" class="rulerClose">×</button></div>
      <canvas></canvas><output aria-live="polite"></output><p></p>`;
    const select=dialog.querySelector('select'),[toggle,close]=dialog.querySelectorAll('button');
    const canvas=dialog.querySelector('canvas'),ctx=canvas.getContext('2d');
    const result=dialog.querySelector('output'),note=dialog.querySelector('p');
    const spans=planSpans(plan),items=new Map();
    canvas.width=base.width*2;canvas.height=base.height*2;
    select.setAttribute('aria-label',t('选择房间或洞口','Choose room or opening'));
    toggle.textContent=t('两点测距','Two points');
    close.setAttribute('aria-label',t('关闭量尺','Close ruler'));
    const custom=new Option(t('图上选点','On plan'),'custom');
    custom.disabled=true;select.add(custom);
    function group(title){
      const list=document.createElement('optgroup');list.label=title;select.append(list);
      return (key,name,item)=>{list.append(new Option(name,key));items.set(key,item)};
    }
    const room=group(t('墙间距','Wall spans'));
    const names={};
    // Choose sections away from doorways and window returns. The map
    // label centres otherwise point through several adjoining spaces.
    const sections={3:[10100,8600],5:[20100,10770],6:[10100,11700]};
    for(const [id,x,z,zh,en] of rooms){
      names[id]=t(...(labels[id]||[zh,en]));
      room('r'+id,names[id],{point:sections[id]??[x*1000,z*1000]});
    }
    const doors=group(t('门洞','Door openings'));
    const bath=name=>name+t('卫浴',' bath');
    const doorNames={'867':t('走廊卫浴','Hall bath'),'90B':names[8],'935':bath(names[8]),'961':names[11],
      '998':names[10],'99E':bath(names[10]),A15:bath(names[5]),A47:bath(names[12]),A66:names[12],
      '21EC':names[6],'2215':names[5],'28D8':names[4],'2906':t('走廊','Hall')};
    for(const d of plan.doors)doors('d'+d.id,doorNames[d.id]+t('门',' door'),{line:d.span,size:d.opening});
    const windows=group(t('窗洞','Window openings'));
    let index=0;
    for(const w of plan.windows)if(!w.infilled)
      windows('w'+w.id,t('窗 ','Window ')+(++index)+' · '+mm(w.width),{line:w.centerline,size:w.width});
    let free=false,first,lines=[],marker,previous='r8';
    function paint(){
      const k=scale*2/1000,unit=canvas.width/(canvas.clientWidth||700);
      const project=(x,z)=>[(x+margin*1000)*k,(z+margin*1000)*k];
      ctx.drawImage(base,0,0,canvas.width,canvas.height);
      ctx.fillStyle='rgba(255,253,247,.23)';ctx.fillRect(0,0,canvas.width,canvas.height);
      function dot(x,z,color){
        ctx.beginPath();ctx.arc(...project(x,z),3.6*unit,0,2*Math.PI);
        ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='white';ctx.lineWidth=1.4*unit;ctx.stroke();
      }
      lines.forEach(([x,z,u,v],i)=>{
        const color=i?'#03617b':'#a33312';
        ctx.beginPath();ctx.moveTo(...project(x,z));ctx.lineTo(...project(u,v));
        ctx.strokeStyle='white';ctx.lineWidth=4*unit;ctx.stroke();
        ctx.strokeStyle=color;ctx.lineWidth=2.2*unit;ctx.stroke();
        dot(x,z,color);dot(u,v,color);
      });
      if(marker)dot(...marker,'#241c13');
    }
    function show({point,line,size}={}){
      marker=point;lines=[];
      if(line){
        lines=[line];
        result.textContent=t('图纸洞口宽　','Opening width   ')+mm(size);
        note.textContent=t('按洞口原标宽度显示，安装框扇后通行宽度会减小。','Nominal opening. Frames and leaves reduce clear width.');
      }else if(free){
        if(first&&point){
          lines=[[...first,...point]];marker=first=undefined;
          result.textContent=t('直线距离约 ','Distance ≈ ')+(spanLength(lines[0])/1000).toFixed(2)+' m';
        }else{
          first=point;
          result.textContent=first?t('请选择终点','Select the end point'):t('请选择起点','Select the start point');
        }
        note.textContent=t('点选两处估算平面距离。再点一次可重新测量。','Tap two points to estimate distance. Tap again to restart.');
      }else{
        lines=spans(...point)||[];
        result.textContent=lines.length?'':t('请点在墙内的空地上','Tap inside a room');
        lines.forEach((line,i)=>{
          const label=document.createElement('span');
          label.textContent=(i?'↕ ':'↔ ')+mm(spanLength(line));
          result.append(label);
        });
        note.textContent=t('点图查看横、纵间距。量至墙柱、窗台或门洞中线，开放区可跨房间，不扣家具。','Tap for spans to walls, columns, sills or thresholds. Lines can cross open rooms and ignore furniture.');
      }
      paint();
    }
    function preset(){
      previous=select.value;free=false;first=undefined;toggle.setAttribute('aria-pressed','false');
      show(items.get(select.value));
    }
    select.onchange=preset;
    toggle.onclick=()=>{
      if(free){select.value=previous;preset();return}
      free=true;select.value='custom';toggle.setAttribute('aria-pressed','true');show();
    };
    canvas.onclick=e=>{
      const box=canvas.getBoundingClientRect();
      const point=[(e.clientX-box.left)*base.width/box.width,(e.clientY-box.top)*base.height/box.height]
        .map(n=>(n/scale-margin)*1000);
      select.value='custom';show({point});
    };
    dialog.onkeydown=e=>e.stopPropagation();
    dialog.addEventListener('click',e=>{if(e.target===dialog){
      const b=dialog.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
    }});
    close.onclick=()=>dialog.close();
    const resize=new ResizeObserver(paint);
    resize.observe(canvas);
    dialog.onclose=()=>{resize.disconnect();refresh=undefined;dialog.remove()};
    document.getElementById('sheet').append(dialog);
    dialog.showModal();select.value='r8';preset();refresh=paint;
  };
  return {translate(){open.value=t('量尺','Measure')},redraw(){refresh?.()}};
}
