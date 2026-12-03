import { useEffect, useRef } from 'react';
import atlasUrl from './earth-surfaces.webp';

// Centers and radii in the 1728 × 1117 illustration coordinate system.
const globes = [
  { x: 872, y: 1304, radius: 653 },
  { x: 884, y: 1315, radius: 656 },
  { x: 872, y: 1304, radius: 653 },
  { x: 867, y: 1316, radius: 651 }
];
const textureWidth = 1024;
const bandHeight = 256;
const revolution = 95000;
let atlasPromise;

function loadSurfaces() {
  if (!atlasPromise) {
    const image = new Image();
    image.src = atlasUrl;
    atlasPromise = image.decode().then(() => {
      const surface = document.createElement('canvas');
      surface.width = image.width;
      surface.height = image.height;
      const ctx = surface.getContext('2d');
      ctx.drawImage(image, 0, 0);
      return new Uint32Array(ctx.getImageData(0, 0, image.width, image.height).data.buffer);
    }).catch(error => { atlasPromise = undefined; throw error; });
  }
  return atlasPromise;
}

// Project the globe once per size. Animation only advances the longitude lookup.
function projectCap(canvas, globe, band) {
  const width = canvas.width, height = canvas.height;
  const ctx = canvas.getContext('2d');
  const frame = ctx.createImageData(width, height);
  const pixels = new Uint32Array(frame.data.buffer);
  const longitude = new Uint16Array(pixels.length);
  const alpha = new Uint8Array(pixels.length);
  const rows = [];
  const capHeight = 1117 - (globe.y - globe.radius);
  for (let row = 0; row < height; row++) {
    const y = 1 - (row + 0.5) * capHeight / (height * globe.radius);
    const span = Math.sqrt(1 - y*y);
    const start = Math.max(0, Math.ceil((1-span)*width/2 - 0.5));
    const end = Math.min(width, Math.floor((1+span)*width/2 - 0.5) + 1);
    rows.push({
      start: row*width + start, end: row*width + end,
      source: (band*bandHeight + Math.min(bandHeight-1, Math.floor((row+0.5)*bandHeight/height))) * textureWidth
    });
    for (let col = start; col < end; col++) {
      const x = 2*(col+0.5)/width - 1;
      const i = row*width + col;
      longitude[i] = Math.round((0.5 + Math.asin(Math.max(-1,Math.min(1,x/span)))/(2*Math.PI))*textureWidth);
      // Feather into the original cyan atmosphere along the silhouette.
      const rim = (1 - Math.hypot(x,y)) * globe.radius;
      alpha[i] = 255 * Math.max(0,Math.min(1,(rim-4)/14));
    }
  }
  return (atlas, shift) => {
    for (const { start, end, source } of rows) {
      for (let i = start; i < end; i++) {
        const texel = atlas[source + ((longitude[i] + shift) & (textureWidth-1))];
        pixels[i] = (texel & 0xffffff) | (alpha[i] << 24);
      }
    }
    ctx.putImageData(frame,0,0);
  };
}

const stars = Array.from({length: 27}, (_,i) => ({
  left: ((i*37.17+3)%100)+'%',
  '--flight': (3.7+(i*1.31)%5)+'s',
  '--delay': -(i*2.63+1.3)+'s',
  '--trail': (6+(i*11)%24)+'px',
  '--drift': (-22-(i*13)%62)+'px',
  '--shine': 0.38+(i%5)*0.11
}));

export default function SpaceMotion({ index, active, running }) {
  const canvasRef = useRef(null);
  const elapsed = useRef(0);
  const globe = globes[index];
  const top = globe.y-globe.radius;
  useEffect(() => {
    if (!active || !running) return;
    const canvas = canvasRef.current;
    let stopped = false, raf, observer;
    loadSurfaces().then(atlas => {
      if (stopped) return;
      let paint, previous, lastPaint = -Infinity;
      const resize = () => {
        const bounds = canvas.getBoundingClientRect();
        const w = Math.max(1,Math.min(1024,Math.round(bounds.width * Math.min(devicePixelRatio,1.5))));
        const h = Math.max(1,Math.round(w*bounds.height/bounds.width));
        if (!paint || canvas.width!==w || canvas.height!==h) {
          canvas.width=w; canvas.height=h;
          paint = projectCap(canvas,globe,index);
          lastPaint = -Infinity;
        }
      };
      const tick = now => {
        if (previous !== undefined) elapsed.current += Math.min(now-previous,100);
        previous = now;
        if (now-lastPaint >= 1000/30-1) {
          paint(atlas,Math.floor((elapsed.current % revolution)*textureWidth/revolution));
          lastPaint = now;
        }
        raf=requestAnimationFrame(tick);
      };
      resize();
      observer = new ResizeObserver(resize);
      observer.observe(canvas);
      raf=requestAnimationFrame(tick);
    }).catch(() => { /* The illustrated landscape supplies a static globe. */ });
    return () => { stopped=true; cancelAnimationFrame(raf); observer?.disconnect(); };
  },[index,globe,active,running]);
  return <div className={'space-motion'+(active && running?' moving':'')} aria-hidden="true">
    <div className="falling-stars">{stars.map((style,i)=><i key={i} style={style}/>)}</div>
    <div className="earth-plane"><canvas ref={canvasRef} style={{
      left: (globe.x-globe.radius)/1728*100+'%', width: 2*globe.radius/1728*100+'%',
      top: top/1117*100+'%', height: (1117-top)/1117*100+'%'
    }}/></div>
  </div>;
}