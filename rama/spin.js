import {omega,period} from './mechanics.js?v=11';

// Either turn the closed ship against the stars, or hold an observer's
// gaze steady on the axis. All walking and collision work stays in the
// rotating frame. No transformation accumulates on the hull between views.
export function rotationControl(reduced,invalidate){
  const button=document.getElementById('spin');
  const label=button.querySelector('span');
  let angle=0,last=null,playing=false,view;
  function sync(){
    const {t}=ArchiveLang;
    label.textContent=(playing?t('暂停自转','Pause rotation'):t('观察自转','Watch rotation'))+
      '　·　'+period/60+t(' 分钟 / 圈',' min / turn');
    button.setAttribute('aria-pressed',String(playing));
  }
  function set(value){
    playing=value;last=null;sync();invalidate();
  }
  button.onclick=()=>set(!playing);
  document.addEventListener('visibilitychange',()=>{last=null;});
  window.addEventListener('archive-language',sync);
  reduced.addEventListener('change',()=>{if(reduced.matches)set(false);});
  return {
    select(mode,resizing){
      if(resizing&&view===mode)return;
      view=mode;
      button.hidden=view!=='exterior'&&view!=='axis';
      angle=0;
      set(view==='exterior'&&!reduced.matches);
    },
    frame(time){
      if(playing&&!document.hidden){
        if(last!==null)angle=(angle+omega*(time-last)/1000)%(2*Math.PI);
        last=time;
      }
      return angle;
    },
    get playing(){return playing;}
  };
}
