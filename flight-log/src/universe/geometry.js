import { matrix, multiply } from '../crew/math.js';

export function cameraTransform(eye,target,fov,aspect,shiftX=0,shiftY=0) {
  const z = unit(eye.map((v,i) => v-target[i]));
  const x = unit(cross(Math.abs(z[1]) > .9999 ? [0,0,1] : [0,1,0],z));
  const y = cross(z,x);
  const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const view = [x[0],y[0],z[0],0, x[1],y[1],z[1],0, x[2],y[2],z[2],0,
    -dot(x,eye),-dot(y,eye),-dot(z,eye),1];
  const f = 1/Math.tan(fov*Math.PI/360), near=.035, far=120;
  const projection = [f/aspect,0,0,0, 0,f,0,0, -shiftX,-shiftY,(far+near)/(near-far),-1, 0,0,2*far*near/(near-far),0];
  return {viewProjection:multiply(matrix(),projection,view), right:x, up:y};
}

export function cross(a,b) {
  return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
}
export function unit(v) {
  const inv=1/(Math.hypot(...v)||1);
  return v.map(x => x*inv);
}

export function sphereGeometry(columns,rows) {
  const positions=[], indices=[];
  for (let j=0; j<=rows; j++) {
    const phi = j*Math.PI/rows;
    for (let i=0; i<=columns; i++) {
      const a = i*2*Math.PI/columns;
      positions.push(Math.sin(phi)*Math.cos(a),Math.cos(phi),Math.sin(phi)*Math.sin(a));
      if (i<columns && j<rows) {
        const p=j*(columns+1)+i;
        indices.push(p,p+1,p+columns+1,p+1,p+columns+2,p+columns+1);
      }
    }
  }
  return {positions:new Float32Array(positions), indices:new Uint16Array(indices)};
}

export function scaledAt(p,r) {
  return new Float32Array([r,0,0,0, 0,r,0,0, 0,0,r,0, ...p,1]);
}

