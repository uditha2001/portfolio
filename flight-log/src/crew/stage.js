import {createRenderer} from './renderer.js';

// Model readiness changes the visible actor, never the journey clock.
export async function loadActor(canvas,signal,onLost) {
  const reply=await fetch('./models/astronaut.glb',{signal});
  if(!reply.ok) throw new Error('Astronaut model unavailable');
  const bytes=await reply.arrayBuffer();
  signal.throwIfAborted();
  const renderer=createRenderer(canvas);
  let rig;
  try{rig=renderer.load(bytes);}catch(error){renderer.dispose();throw error;}
  let previous='',clipTime=0;
  function lost(event){event.preventDefault();onLost();}
  canvas.addEventListener('webglcontextlost',lost);
  return {
    resize:tier=>renderer.resize(tier),
    paint(state) {
      if(state.alpha<=.001) return;
      const key=state.clip+(state.reverse?' reverse':'');
      const changed=previous!==key||state.clipTime<clipTime;
      if(changed){
        rig.play(state.clip,{loop:['SitIdle','PilotIdle','Walk'].includes(state.clip),reverse:state.reverse,
          fade:previous && state.clipTime<.15?.12:0});
        previous=key;
      }
      rig.angle=state.angle;
      rig.update(changed?Math.max(0,state.clipTime):Math.max(0,state.clipTime-clipTime));
      clipTime=state.clipTime;
      renderer.draw();
    },
    dispose(){canvas.removeEventListener('webglcontextlost',lost);renderer.dispose();}
  };
}
