from pathlib import Path
import math,struct,json
import numpy as np
from scipy.spatial.transform import Rotation,Slerp
from PIL import Image,ImageDraw,ImageFont
from numba import njit
@njit(cache=True)
def raster(tris,cols,canvas,zbuf):
 for i in range(len(tris)):
  a,b,c=tris[i]; den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);
  if abs(den)<1e-8: continue
  xmin=max(0,int(math.floor(min(a[0],b[0],c[0])))); xmax=min(canvas.shape[1]-1,int(math.ceil(max(a[0],b[0],c[0])))); ymin=max(0,int(math.floor(min(a[1],b[1],c[1])))); ymax=min(canvas.shape[0]-1,int(math.ceil(max(a[1],b[1],c[1]))));
  for y in range(ymin,ymax+1):
   for x in range(xmin,xmax+1):
    u=((b[1]-c[1])*(x+.5-c[0])+(c[0]-b[0])*(y+.5-c[1]))/den; v=((c[1]-a[1])*(x+.5-c[0])+(a[0]-c[0])*(y+.5-c[1]))/den; w=1-u-v
    if u>=-1e-6 and v>=-1e-6 and w>=-1e-6:
     z=u*a[2]+v*b[2]+w*c[2]
     if z>zbuf[y,x]:
      zbuf[y,x]=z;canvas[y,x]=cols[i]
 return canvas

P=Path(__file__).resolve().parent
W,H=600,400; scale=67
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17); bold=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',21)
def load(path):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);data=b[28+n:]
 def read(i):
  a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']];dt={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']];return np.frombuffer(data,dtype=dt,count=a['count']*c,offset=v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
 return g,read
ship=load(P/'starship.glb'); pilotpath=P.parent/'astronaut_asset/astronaut.glb';pilot=load(pilotpath) if pilotpath.exists() else None
light=np.array([-.4,.75,1]);light/=np.linalg.norm(light)
def render(title,clips,angle=45,show_pilot=False):
 camera=Rotation.from_euler('xy',[17,angle],degrees=True).as_matrix();polys=[];glass=[]
 def collect(model,actions,offset):
  g,read=model
  tf={i:{'translation':np.array(n.get('translation',[0.,0,0])),'rotation':np.array(n.get('rotation',[0.,0,0,1])),'scale':np.array(n.get('scale',[1.,1,1]))} for i,n in enumerate(g['nodes'])}
  for name,t in actions:
   a=next(x for x in g['animations'] if x['name']==name)
   for ch in a['channels']:
    s=a['samplers'][ch['sampler']];times=read(s['input']).ravel();vals=read(s['output']);target=ch['target'];path=target['path'];t0=np.clip(t,times[0],times[-1]);tf[target['node']][path]=Slerp(times,Rotation.from_quat(vals))(t0).as_quat() if path=='rotation' else np.array([np.interp(t0,times,vals[:,j]) for j in range(3)])
  def visit(i,R,T):
   nd=g['nodes'][i];tr=tf[i];T=T+R@tr['translation'];R=R@Rotation.from_quat(tr['rotation']).as_matrix()@np.diag(tr['scale']);
   if 'mesh' in nd and np.linalg.norm(R)>1e-7:
    for prim in g['meshes'][nd['mesh']]['primitives']:
     verts=read(prim['attributes']['POSITION']);faces=read(prim['indices']).reshape(-1,3);mat=g['materials'][prim['material']];rgb=np.array(mat['pbrMetallicRoughness']['baseColorFactor'][:3]);v=(verts@R.T+T)@camera.T;tri=v[faces];norm=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);norm/=np.maximum(np.linalg.norm(norm,axis=1,keepdims=True),1e-9);visible=norm[:,2]>0;tri=tri[visible];norm=norm[visible];pix=tri[:,:,:2]*[scale,-scale]+[W/2,H-85];intensity=.48+.52*np.maximum(norm@light,0);cols=np.clip((rgb[None,:]**(1/2.2))*intensity[:,None]*255,0,255).astype('uint8');out=(np.concatenate([pix,tri[:,:,2,None]],axis=2),cols)
     (glass if mat.get('alphaMode')=='BLEND' else polys).append(out)
   for c in nd.get('children',[]):visit(c,R,T)
  visit(0,np.eye(3),np.array(offset))
 collect(ship,clips,[0,0,0]);
 if show_pilot and pilot:collect(pilot,[('PilotIdle',.3)],[0,1.24,-.30])
 im=Image.new('RGB',(W,H),(16,12,35));d=ImageDraw.Draw(im);d.ellipse((115,H-79,480,H-60),fill=(31,27,59));
 z=np.full((H,W),-1e9);arr=raster(np.concatenate([p[0] for p in polys]),np.concatenate([p[1] for p in polys]),np.array(im),z)
 if glass:
  garr=arr.copy();gz=z.copy();raster(np.concatenate([p[0] for p in glass]),np.concatenate([p[1] for p in glass]),garr,gz);mask=gz>z+1e-6;arr[mask]=(.77*arr[mask]+.23*garr[mask]).astype('uint8')
 im=Image.fromarray(arr);d=ImageDraw.Draw(im);d.text((20,18),title,font=bold,fill=(238,230,255));return im
sheet=Image.new('RGB',(W*2,H*2));
for i,(title,clips,angle,p) in enumerate([('01  Landed / closed',[],45,False),('02  Cockpit open',[('OpenCockpit',.8)],45,False),('03  Pilot seated',[('Cruise',.2),('RetractGear',.75)],55,True),('04  Twin ion engines',[('Boost',.7),('RetractGear',.75)],140,True)]):sheet.paste(render(title,clips,angle,p),((i%2)*W,(i//2)*H))
sheet.save(P/'starship_preview.png')
frames=[]
for t in np.linspace(0,.8,8):frames.append(render('Cockpit opens',[('OpenCockpit',t)],45).resize((480,320)))
for t in np.linspace(0,.8,8):frames.append(render('Cockpit closes',[('CloseCockpit',t)],45,True).resize((480,320)))
for t in np.linspace(0,.8,8):frames.append(render('Engines start / gear retracts',[('EngineStart',t),('RetractGear',min(t,.75))],55,True).resize((480,320)))
for t in np.linspace(0,.6,8):frames.append(render('Cruise',[('Cruise',t),('RetractGear',.75)],55,True).resize((480,320)))
frames[0].save(P/'starship_animation.gif',save_all=True,append_images=frames[1:],duration=125,loop=0,optimize=True)
