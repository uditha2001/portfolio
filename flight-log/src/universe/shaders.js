function modelVertex(suit){return `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uVP;
${suit ? `uniform mat4 uJoints[16];
attribute float aJoint;
attribute vec3 aColor,aEmission;
varying mediump vec4 vColor;
varying mediump vec3 vEmission;` : 'uniform mat4 uModel;'}
varying vec3 vWorld,vNormal,vLocal;
void main(){
  ${suit ? 'mat4 uModel=uJoints[int(aJoint)]; vColor=vec4(aColor,1.); vEmission=aEmission;' : ''}
  vec4 world=uModel*vec4(aPosition,1.);
  vWorld=world.xyz;
  vLocal=aPosition;
  vec3 a=uModel[0].xyz,b=uModel[1].xyz,c=uModel[2].xyz;
  vNormal=mat3(cross(b,c),cross(c,a),cross(a,b))*aNormal;
  gl_Position=uVP*world;
}`;}
export const vertex=modelVertex(false), suitVertex=modelVertex(true);

function materialFragment(suit){return `
precision mediump float;
uniform vec3 uEye;
${suit ? 'varying vec4 vColor; varying vec3 vEmission;' : 'uniform vec4 uColor; uniform vec3 uEmission;'}
varying vec3 vWorld,vNormal;
void main(){
  ${suit ? 'vec4 uColor=vColor; vec3 uEmission=vEmission;' : ''}
  vec3 n=normalize(vNormal),v=normalize(uEye-vWorld);
  vec3 key=normalize(vec3(-.65,.95,1.12));
  float light=max(0.,dot(n,key));
  float sky=max(n.y,0.);
  float rim=pow(1.-clamp(abs(dot(n,v)),0.,1.),3.);
  float gloss=pow(max(0.,dot(n,normalize(key+v))),22.);
  vec3 shade=vec3(.48,.55,.65)+vec3(.53,.51,.48)*light+.045*sky;
  vec3 base=uColor.rgb*shade;
  gl_FragColor=vec4(base+rim*vec3(.055,.14,.18)+gloss*.10+uEmission,uColor.a);
}`;}
export const actorFragment=materialFragment(false), suitFragment=materialFragment(true);

export const worldFragment = `
precision highp float;
uniform sampler2D uAtlas;
uniform vec3 uEye;
uniform float uStyle,uHighlight;
varying vec3 vNormal,vLocal,vWorld;
const vec3 teal=vec3(.16,.87,.92);
const float pi=3.14159265;
float graticule(float coord,float frequency,float width) {
  float line=abs(fract(coord*frequency+.5)-.5);
  return 1.-smoothstep(width,width+AA_LINE,line);
}
float relief(vec3 p){
  return sin(12.*p.y+3.7*sin(4.*p.x+7.*p.z))*.46+
    sin(26.*p.x+13.*p.y+5.*cos(p.z*13.))*.17+
    sin(45.*p.z-19.*p.x+7.*p.y)*.065;
}
void main(){
  vec3 n=normalize(vLocal),v=normalize(uEye-vWorld);
  float incidence=clamp(dot(n,v),0.,1.);
  float rim=1.-incidence;
  float light=clamp(dot(n,normalize(vec3(-.62,.85,.86))),0.,1.);
  vec2 uv=vec2(fract(atan(n.x,n.z)/(2.*pi)+.61),.5-asin(clamp(n.y,-1.,1.))/pi);
  float grid=max(graticule(uv.x,24.,.005)*(1.-abs(n.y)*.7),graticule(uv.y,12.,.006));
  vec3 color;
  float h=relief(n);
  if(uStyle < -1.5) {
    vec3 map=texture2D(uAtlas,uv).rgb;
    vec3 ocean=mix(vec3(.018,.085,.15),vec3(.035,.28,.37),light)+map.g*vec3(.02,.10,.14);
    float terrain=.50+.40*h+.13*sin(n.y*15.+sin(n.x*11.));
    vec3 land=mix(vec3(.055,.32,.38),vec3(.36,.76,.72),terrain);
    land*=.48+.56*light;
    float shelf=graticule(uv.x+sin(uv.y*46.)*.016,115.,.018);
    color=mix(ocean,land,map.r)+teal*map.b*.33;
    color+=teal*grid*(.10+.065*(1.-map.r))*(.42+.58*incidence);
    color+=teal*(.024*shelf)*map.g;
    color+=pow(rim,3.4)*vec3(.018,.27,.36)+pow(rim,13.)*vec3(.32,.65,.72);
  } else if (uStyle<-.5) {
    float bands=.5+.5*sin(n.y*34.+4.*sin(n.x*4.+n.z*3.));
    color=mix(vec3(.10,.72,.88),vec3(.84,1.,.95),.40+.40*light+.15*bands)+vec3(.15)*pow(rim,2.);
  } else {
    vec3 base;
    float markings=0.;
    if(uStyle<.5) {
      base=vec3(.10,.75,.80); markings=texture2D(uAtlas,uv+vec2(.08,0.)).r*.35+.07*h;
    } else if(uStyle<1.5) {
      base=vec3(.31,.50,.91); markings=.28*sin(n.y*34.+3.*sin(n.z*6.))+.07*h;
    } else if(uStyle<2.5) {
      base=vec3(.72,.51,.33); markings=.2*sin(n.y*25.+2.*sin(n.x*4.)+n.z*3.);
    } else if(uStyle<3.5) {
      base=vec3(.39,.78,.69); markings=.23*h+.14*grid;
    } else {
      base=vec3(.55,.48,.91); markings=.18*sin(n.y*16.+n.z*6.+2.*cos(n.x*6.));
    }
    color=base*(.26+.64*light+.42*markings)+teal*.13*grid;
    color+=vec3(.36,.73,.83)*pow(rim,3.)+uHighlight*vec3(.17,.24,.26);
  }
  gl_FragColor=vec4(color,1.);
}`;

export const plainVertex = `
attribute vec3 aPosition;
uniform mat4 uModel,uVP;
varying vec3 vLocal;
void main(){vLocal=aPosition;gl_Position=uVP*uModel*vec4(aPosition,1.);}
`;
export const plainFragment = `
precision mediump float;
uniform vec4 uColor;
uniform float uMode;
varying vec3 vLocal;
void main(){
  float alpha=uColor.a;
  if(uMode>.5 && uMode<1.5) {
    float r=length(vLocal.xy);
    alpha*=exp(-19.*max(r-.70,0.))*smoothstep(.62,.77,r)*(1.-smoothstep(.96,1.,r));
  }
  else if(uMode>1.5) alpha*=.90-.56*vLocal.y;
  gl_FragColor=vec4(uColor.rgb,alpha);
}`;

