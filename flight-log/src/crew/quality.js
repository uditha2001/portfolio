const tiers=['low','medium','high'];
const limits={
  low:{dpr:1,edge:960},
  medium:{dpr:1.25,edge:1440},
  high:{dpr:1.5,edge:1920}
};

export function crewBufferSize(width,height,dpr,tier) {
  const limit=limits[tier]||limits.medium;
  const scale=Math.min(dpr||1,limit.dpr,limit.edge/Math.max(width,height));
  return [Math.max(1,Math.round(width*scale)),Math.max(1,Math.round(height*scale))];
}

// Samples are presented paint intervals at the stage's 30 Hz cadence and
// synchronous CPU submission time. The WebGL pipeline stays asynchronous.
export function createQualityController() {
  let ceiling=1,effective=1,warmup=1500,elapsed=0,work=0,samples=0,slow=0,healthy=0;
  function reset() {
    warmup=1500;elapsed=work=samples=slow=healthy=0;
  }
  return {
    get ceiling(){return tiers[ceiling];},
    get effective(){return tiers[effective];},
    reset,
    select(name) {
      const index=tiers.indexOf(name);
      ceiling=index<0?1:index;
      effective=ceiling;
      reset();
    },
    sample(interval,cpuTime) {
      if(interval<=0) return false;
      if(warmup>0) {warmup-=interval;return false;}
      elapsed+=interval;work+=cpuTime;samples++;
      if(elapsed<2000) return false;
      const mean=elapsed/samples,submission=work/samples;
      slow=mean>41.7||submission>24?slow+1:0;
      healthy=mean<=36.7&&submission<14?healthy+elapsed:0;
      elapsed=work=samples=0;
      if(slow>=3 && effective>0) --effective;
      else if(healthy>=15000 && effective<ceiling) ++effective;
      else return false;
      reset();
      return true;
    }
  };
}
