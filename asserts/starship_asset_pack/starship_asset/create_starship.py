"""Original low-poly starship glTF generator. Requires numpy, scipy, trimesh."""
import json, struct, math
from pathlib import Path
import numpy as np
import trimesh
from scipy.spatial.transform import Rotation
OUT=Path(__file__).resolve().parent
G={'asset':{'version':'2.0','generator':'Portfolio starship procedural model'},'scene':0,'scenes':[{'name':'Starship','nodes':[0]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],'animations':[]}; B=bytearray()
def acc(a,kind,target=None,bounds=False):
    a=np.ascontiguousarray(a); B.extend(b'\0'*((-len(B))%4)); offset=len(B); B.extend(a.tobytes()); v={'buffer':0,'byteOffset':offset,'byteLength':a.nbytes};
    if target: v['target']=target
    G['bufferViews'].append(v); k={'f':5126,'H':5123,'I':5125}[a.dtype.char]; d={'bufferView':len(G['bufferViews'])-1,'componentType':k,'count':len(a),'type':kind}
    if bounds:
        d['min']=np.atleast_1d(a.min(axis=0)).tolist(); d['max']=np.atleast_1d(a.max(axis=0)).tolist()
    G['accessors'].append(d); return len(G['accessors'])-1

def mat(name,c,rough=.8,metal=0,em=None):
    m={'name':name,'pbrMetallicRoughness':{'baseColorFactor':[*c,1],'metallicFactor':metal,'roughnessFactor':rough}}
    if em: m['emissiveFactor']=em
    G['materials'].append(m); return len(G['materials'])-1
def node(name,parent=None,t=(0,0,0),mesh=None):
    d={'name':name,'translation':list(t)}
    if mesh is not None: d['mesh']=mesh
    n=len(G['nodes']); G['nodes'].append(d)
    if parent is not None: G['nodes'][parent].setdefault('children',[]).append(n)
    return n

def shape(name,p,m,mesh,t=(0,0,0),rot=None):
    if rot is not None: mesh.apply_transform(trimesh.transformations.euler_matrix(*np.radians(rot)))
    pos=np.asarray(mesh.vertices,dtype='<f4'); norm=np.asarray(mesh.vertex_normals,dtype='<f4'); ind=np.asarray(mesh.faces.flatten(),dtype='<u2');
    prim={'attributes':{'POSITION':acc(pos,'VEC3',34962,True),'NORMAL':acc(norm,'VEC3',34962)},'indices':acc(ind,'SCALAR',34963),'material':m}
    G['meshes'].append({'name':name,'primitives':[prim]}); return node(name,p,t,len(G['meshes'])-1)

def ell(name,p,m,t,r,sub=2,rot=None):
    mesh=trimesh.creation.icosphere(subdivisions=sub); mesh.vertices*=np.array(r); return shape(name,p,m,mesh,t,rot)

def box(name,p,m,t,extent,bevel=.06,rot=None):
    # rounded cuboid: sample surface of cube then project corners onto rounding radius
    # convex hull of corner-centered sphere samples provides a light, beveled shape
    sphere=trimesh.creation.icosphere(subdivisions=1).vertices*bevel
    half=np.array(extent)/2-bevel
    corners=np.array([[x,y,z] for x in [-1,1] for y in [-1,1] for z in [-1,1]])*half
    mesh=trimesh.convex.convex_hull((corners[:,None,:]+sphere[None,:,:]).reshape(-1,3)); return shape(name,p,m,mesh,t,rot)

def cyl(name,p,m,t,r,h,rot=None,sections=16):
    mesh=trimesh.creation.cylinder(radius=r,height=h,sections=sections); mesh.apply_transform(trimesh.transformations.rotation_matrix(math.pi/2,[1,0,0])); return shape(name,p,m,mesh,t,rot)

white=mat('Porcelain hull',[.94,.91,.99]); pale=mat('Lavender panels',[.49,.42,.63]); dark=mat('Deep violet gasket',[.105,.055,.19]); blue=mat('Indigo panel',[.12,.21,.42]); cyan=mat('Cyan engine light',[.06,.70,.92],.4,0,[.04,.65,.9]); gold=mat('Amber navigation light',[1,.53,.09],.5,0,[.3,.09,.01]); inner=mat('Seat cushion',[.19,.11,.31]); flame=mat('Ion plume',[.04,.55,1],.5,0,[.04,.65,1]); core=mat('Ion core',[.65,1,1],.5,0,[.65,1,1]); glass=mat('Tinted cockpit glass',[.24,.13,.50],.25,.05); G['materials'][glass]['pbrMetallicRoughness']['baseColorFactor'][3]=.23;G['materials'][glass]['alphaMode']='BLEND';G['materials'][glass]['doubleSided']=True
root=node('Starship_Root'); body=node('Hull',root)
# y-up, +Z forward. Hull cross sections (z, half-width, center-y, half-height).
def hullmesh(sections,n=12):
 v=[]; f=[]
 for z,w,y,h in sections:
  for k in range(n):
   a=2*math.pi*k/n;v.append([w*math.cos(a),y+h*math.sin(a),z])
 for j in range(len(sections)-1):
  for k in range(n):
   a=j*n+k;b=j*n+(k+1)%n;c=b+n;d=a+n;f.extend([[a,b,c],[a,c,d]])
 for k in range(1,n-1):f.extend([[0,k+1,k],[(len(sections)-1)*n,(len(sections)-1)*n+k,(len(sections)-1)*n+k+1]])
 m=trimesh.Trimesh(vertices=v,faces=f,process=True);m.fix_normals();return m
shape('Main sculpted hull',body,white,hullmesh([(-2.42,.40,.95,.18),(-2.15,.96,1.0,.38),(-1.25,1.21,1.02,.43),(.35,1.12,.95,.40),(1.4,.83,.91,.32),(2.12,.48,.93,.22),(2.52,.06,.94,.06)]))
shape('Violet underside',body,dark,hullmesh([(-2.18,.67,.76,.12),(-1.3,1.0,.69,.22),(.4,.96,.65,.20),(1.6,.6,.76,.10),(2.35,.08,.91,.04)]))
# twin side pods, swept wings and tail fins
for s in [-1,1]:
 p=node(('L' if s<0 else 'R')+'_EnginePod',body,(s*1.06,1.0,-1.45))
 ell('Engine nacelle',p,pale,(0,0,0),(.52,.47,1.04),2)
 ell('White nacelle cap',p,white,(0,.09,.22),(.49,.42,.81),2)
 cyl('Engine outer collar',p,dark,(0,0,-.84),.43,.30,rot=(90,0,0),sections=20)
 cyl('Engine lavender rim',p,pale,(0,0,-1.01),.39,.10,rot=(90,0,0),sections=20)
 cyl('Engine cyan ring',p,cyan,(0,0,-1.075),.34,.045,rot=(90,0,0),sections=20)
 cyl('Engine throat',p,blue,(0,0,-1.105),.265,.045,rot=(90,0,0),sections=20)
 cyl('Engine core',p,core,(0,0,-1.14),.17,.04,rot=(90,0,0),sections=16)
 # convex prismatic swept fins
 def prism(name,matid,points,thick=.10):
  a=np.array(points); b=a.copy();a[:,1]+=thick/2;b[:,1]-=thick/2
  return shape(name,body,matid,trimesh.convex.convex_hull(np.vstack([a,b])))
 prism('Swept wing',white,[(s*.75,.78,.60),(s*2.05,.64,-.98),(s*1.98,.64,-1.75),(s*.86,.80,-1.43)],.12)
 prism('Lavender wing tip',pale,[(s*1.68,.70,-.64),(s*2.05,.70,-.98),(s*1.98,.70,-1.75),(s*1.62,.73,-1.42)],.035)
 prism('Raised tail fin',pale,[(s*.87,1.23,-1.0),(s*1.44,1.92,-1.82),(s*1.55,1.89,-2.2),(s*.94,1.25,-2.06)],.10)
 box('Cyan running light',body,cyan,(s*1.02,1.02,.65),(.07,.085,.40),.025)
 box('Amber nose light',body,gold,(s*.43,.98,1.96),(.14,.085,.19),.025)
# actual cabin: seat above hull, dash, backrest, two side rails
box('Seat pedestal',body,blue,(0,1.38,-.30),(.78,.28,.80),.08)
box('Pilot seat cushion',body,inner,(0,1.56,-.30),(.82,.16,.78),.065)
box('Pilot seat back',body,inner,(0,1.91,-.68),(.84,.72,.18),.065,rot=(-12,0,0))
box('Dashboard',body,dark,(0,1.52,1.04),(1.17,.24,.30),.08)
box('Dashboard screen',body,cyan,(0,1.66,1.02),(.51,.035,.17),.012)
for s in [-1,1]:box('Cockpit side rail',body,pale,(s*.87,1.39,.10),(.19,.22,1.88),.065)
# Animated rear-hinged canopy (semi-ellipsoid); dark rim plus cyan accent along opening.
hinge=node('Cockpit_Hinge',root,(0,1.40,-1.45));
# base is y=0, z spans 0..2.34; dome top reaches y=1.98
v=[];f=[]; rings=8; seg=24
for i in range(rings+1):
 a=(math.pi/2)*i/rings
 for k in range(seg):
  t=2*math.pi*k/seg;v.append([1.23*math.cos(a)*math.cos(t),2.50*math.sin(a),1.55+1.55*math.cos(a)*math.sin(t)])
for i in range(rings):
 for k in range(seg):
  a=i*seg+k;b=i*seg+(k+1)%seg;c=b+seg;d=a+seg;f.extend([[a,b,c],[a,c,d]])
m=trimesh.Trimesh(vertices=v,faces=f,process=True);m.fix_normals();shape('Transparent cockpit canopy',hinge,glass,m)
# elliptical tube along base and a front arch, using small connected cylinders

def tube(name,parent,material,pts,r=.045):
 # sweep polyline with circular cross sections; enough sides for low-poly curves
 p=np.asarray(pts); verts=[]; faces=[]; N=8
 for i,c in enumerate(p):
  t=p[min(i+1,len(p)-1)]-p[max(i-1,0)];t=t/np.linalg.norm(t);axis=np.array([0.,1.,0.])
  if abs(t@axis)>.9:axis=np.array([1.,0.,0.])
  u=np.cross(t,axis);u/=np.linalg.norm(u);w=np.cross(t,u)
  for k in range(N):verts.append(c+r*(u*math.cos(k*2*math.pi/N)+w*math.sin(k*2*math.pi/N)))
 for i in range(len(p)-1):
  for k in range(N):a=i*N+k;b=i*N+(k+1)%N;faces.extend([[a,b,b+N],[a,b+N,a+N]])
 m=trimesh.Trimesh(vertices=verts,faces=faces,process=True);m.fix_normals();return shape(name,parent,material,m)
a=np.linspace(0,2*math.pi,33);tube('Canopy lower gasket',hinge,dark,[(1.23*math.cos(t),0,1.55+1.55*math.sin(t)) for t in a],.07)
a=np.linspace(0,math.pi,17);tube('Cyan canopy arch',hinge,cyan,[(1.23*math.cos(t),2.50*math.sin(t),1.55) for t in a],.035)
# landing gear with rigid pivots, foot contact approximately y=0
gears=[]
for k,x,z in [('Left',-.91,-1.05),('Right',.91,-1.05),('Nose',0,1.45)]:
 g=node(k+'_GearPivot',root,(x,.66,z));gears.append(g)
 cyl('Landing strut',g,pale,(0,-.23,0),.08,.46,sections=12)
 cyl('Landing piston',g,dark,(0,-.44,0),.06,.20,sections=12)
 box('Landing foot',g,blue,(0,-.58,0),(.32,.13,.44),.045)
# separately scalable thruster plumes
engines=[]
for s in [-1,1]:
 e=node(('L' if s<0 else 'R')+'_ThrusterFX',root,(s*1.06,1.0,-2.61));engines.append(e)
 shape('Ion exhaust outer',e,flame,hullmesh([(-1.65,.025,0,.025),(-1.12,.12,0,.12),(-.42,.25,0,.25),(0,.30,0,.30)],12))
 shape('Ion exhaust inner',e,core,hullmesh([(-1.03,.015,0,.015),(-.45,.11,0,.11),(0,.18,0,.18)],12))
 G['nodes'][e]['scale']=[0,0,0]
# explicit anchors, empty nodes. pilot model root uses seated clip internal offset.
node('Pilot_Anchor',root,(0,1.24,-.30));node('Boarding_Anchor',root,(1.44,.02,.10));node('Cockpit_Entry',root,(.88,1.42,.12));node('Dialogue_Anchor',root,(.92,3.90,.38));node('Ground_Anchor',root,(0,0,0))
# animation clips intentionally isolate property groups so they can play together
q=lambda deg: Rotation.from_euler('x',deg,degrees=True).as_quat().tolist()
def animation(name,times,tracks):
 a={'name':name,'samplers':[],'channels':[]};ta=acc(np.array(times,dtype='<f4'),'SCALAR',bounds=True)
 for n,path,values in tracks:
  out=acc(np.array(values,dtype='<f4'),'VEC4' if path=='rotation' else 'VEC3');a['samplers'].append({'input':ta,'output':out,'interpolation':'LINEAR'});a['channels'].append({'sampler':len(a['samplers'])-1,'target':{'node':n,'path':path}})
 G['animations'].append(a)
# negative X rotation raises front edge? y'=-sin(theta)*z, yes
animation('OpenCockpit',[0,.35,.8],[(hinge,'rotation',[q(0),q(-25),q(-78)])]);animation('CloseCockpit',[0,.45,.8],[(hinge,'rotation',[q(-78),q(-25),q(0)])]);
for name,angles in [('RetractGear',[0,35,82]),('DeployGear',[82,35,0])]:animation(name,[0,.32,.75],[(g,'rotation',[q(x) for x in angles]) for g in gears])
for name,times,scales in [('EngineStart',[0,.35,.8],[(0,0,0),(.65,.65,.4),(1,1,1)]),('Cruise',[0,.2,.4,.6],[(1,1,1),(.92,.92,1.15),(1.04,1.04,.90),(1,1,1)]),('EngineStop',[0,.35,.7],[(1,1,1),(.5,.5,.4),(0,0,0)]),('Boost',[0,.25,.7,1.1],[(1,1,1),(1.15,1.15,1.8),(1.12,1.12,1.6),(1,1,1)])]:animation(name,times,[(e,'scale',scales) for e in engines])
G['buffers']=[{'byteLength':len(B)}]; raw=json.dumps(G,separators=(',',':')).encode();raw+=b' '*((-len(raw))%4); B.extend(b'\0'*((-len(B))%4))
with open(OUT/'starship.glb','wb') as f:f.write(struct.pack('<4sII',b'glTF',2,12+8+len(raw)+8+len(B)));f.write(struct.pack('<I4s',len(raw),b'JSON'));f.write(raw);f.write(struct.pack('<I4s',len(B),b'BIN\x00'));f.write(B)
print('bytes', (OUT/'starship.glb').stat().st_size,'triangles',sum(G['accessors'][m['primitives'][0]['indices']]['count']//3 for m in G['meshes']), 'clips',[a['name'] for a in G['animations']])
