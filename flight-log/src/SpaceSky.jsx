import {useEffect,useRef} from 'react';

const between=(min,max)=>min+Math.random()*(max-min);

// Only an appearance samples randomness or measures the sky. CSS owns its flight.
function scheduleSprite(element,area,meteor,compact){
  let timer;
  function schedule(){
    const delay=meteor?between(4800,14000):between(12000,26000);
    timer=setTimeout(appear,compact()?delay*1.5:delay);
  }
  function appear(){
    const width=area.clientWidth,height=area.clientHeight;
    if(document.hidden)return;
    if(!width||!height||(compact()&&area.querySelector('.passing'))){schedule();return;}
    const sign=Math.random()<.5?-1:1;
    const x=meteor?between(.14,.87)*width:sign>0?-30:width+30;
    const y=between(.10,.82)*height;
    const dx=sign*(meteor?width*between(.14,.33):width+60);
    const dy=height*between(meteor?-.20:-.14,meteor?.28:.14);
    const duration=meteor?between(.65,1.25):between(15,26);
    const heading=meteor?Math.atan2(dy,dx)*180/Math.PI:between(-38,38);
    const style=element.style;
    style.left=x+'px';style.top=y+'px';
    style.setProperty('--dx',dx+'px');style.setProperty('--dy',dy+'px');
    style.setProperty('--heading',heading+'deg');
    style.setProperty('--duration',duration+'s');
    style.width=(meteor?between(42,85):between(13,25))+'px';
    element.classList.add('passing');
  }
  function finish(){
    element.classList.remove('passing');
    schedule();
  }
  element.addEventListener('animationend',finish);
  schedule();
  return ()=>{
    clearTimeout(timer);
    element.removeEventListener('animationend',finish);
    element.classList.remove('passing');
  };
}

export function SpaceSky({suspended=false}){
  const pool=useRef(null);
  useEffect(()=>{
    if(suspended)return;
    const area=pool.current;
    const narrow=matchMedia('(max-width:700px)');
    const compact=()=>narrow.matches||navigator.connection?.saveData||navigator.hardwareConcurrency<=2||navigator.deviceMemory<=2;
    let stop=[];
    function sync(){
      for(const cancel of stop)cancel();
      stop=[];
      if(!document.hidden){
        stop=[scheduleSprite(area.children[0],area,true,compact),scheduleSprite(area.children[1],area,false,compact)];
      }
    }
    sync();
    document.addEventListener('visibilitychange',sync);
    return ()=>{
      document.removeEventListener('visibilitychange',sync);
      for(const cancel of stop)cancel();
    };
  },[suspended]);
  return <div className="space-sky" aria-hidden="true">
    <div className="sky-clouds"/><div className="sky-starfield"/>
    <div className="sky-pool" ref={pool}><i className="sky-meteor"/><i className="sky-asteroid"/></div>
  </div>;
}
