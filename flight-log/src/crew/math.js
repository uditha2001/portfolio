// Column-major transforms, in the same Y-up coordinate system as the source GLBs.
export function matrix() {
  return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
}

export function compose(out, t, q, s) {
  const [x,y,z,w] = q;
  const xx=x*x, xy=x*y, xz=x*z, yy=y*y, yz=y*z, zz=z*z;
  out[0]=(1-2*(yy+zz))*s[0]; out[1]=2*(xy+w*z)*s[0]; out[2]=2*(xz-w*y)*s[0]; out[3]=0;
  out[4]=2*(xy-w*z)*s[1]; out[5]=(1-2*(xx+zz))*s[1]; out[6]=2*(yz+w*x)*s[1]; out[7]=0;
  out[8]=2*(xz+w*y)*s[2]; out[9]=2*(yz-w*x)*s[2]; out[10]=(1-2*(xx+yy))*s[2]; out[11]=0;
  out[12]=t[0];out[13]=t[1];out[14]=t[2];out[15]=1;
  return out;
}

export function multiply(out, a, b) {
  for (let i=0;i<16;i+=4) {
    const x=b[i], y=b[i+1], z=b[i+2], w=b[i+3];
    for (let j=0;j<4;j++) out[i+j]=a[j]*x+a[j+4]*y+a[j+8]*z+a[j+12]*w;
  }
  return out;
}

export function orientation(angle,bank) {
  const y=Math.sin(angle/2),w=Math.cos(angle/2), roll=Math.sin(bank/2), level=Math.cos(bank/2);
  return [-roll*y,level*y,roll*w,level*w];
}
export const mix = (a,b,t) => a+(b-a)*t;
export const ease = t => t*t*(3-2*t);
export const pointBetween = (a,b,t) => a.map((v,i)=>mix(v,b[i],t));

// glTF LINEAR rotation tracks interpolate on the shortest arc.
export function interpolate(out,a,b,t,rotation) {
  let first=1-t, second=t;
  if (rotation) {
    const dot=a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
    if (Math.abs(dot)<.9995) {
      const angle=Math.acos(Math.abs(dot)), scale=1/Math.sin(angle);
      first=Math.sin((1-t)*angle)*scale;
      second=Math.sin(t*angle)*scale;
    }
    if(dot<0) second=-second;
  }
  for(let i=0;i<out.length;i++) out[i]=first*a[i]+second*b[i];
  if(rotation) {
    const length=Math.sqrt(out[0]*out[0]+out[1]*out[1]+out[2]*out[2]+out[3]*out[3]);
    if(length>0) for(let i=0;i<4;i++) out[i]/=length;
  }
}
