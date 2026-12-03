"""Procedural glTF 2.0 astronaut: rigid articulated parts, no external assets."""
import json, struct, math
from pathlib import Path
import numpy as np
import trimesh
from scipy.spatial.transform import Rotation

OUT=Path(__file__).resolve().parent
G={'asset':{'version':'2.0','generator':'Procedural cartoon astronaut'},'scene':0,'scenes':[{'name':'Astronaut','nodes':[0]}],'nodes':[],'meshes':[],'materials':[],'accessors':[],'bufferViews':[],'animations':[]}
B=bytearray()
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
white=mat('Porcelain spacesuit',[.94,.91,.99]); pale=mat('Lavender seam',[.49,.42,.63]); dark=mat('Deep violet gasket',[.105,.055,.19]); visor=mat('Plum visor',[.065,.024,.12],.24,.12); rim=mat('Helmet pearl rim',[.99,.96,1]); cyan=mat('Cyan indicator',[.10,.73,.90],.45,0,[.06,.33,.45]); blue=mat('Indigo panel',[.12,.21,.42]); gold=mat('Warm amber indicator',[1,.53,.09],.55,0,[.2,.06,.01]); shine=mat('Visor reflection',[.58,.41,.73],.65); soft=mat('Visor soft reflection',[.31,.19,.44]);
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

root=node('Astronaut_Root'); pelvis=node('Pelvis',root,(0,.55,0)); torso=node('Torso',pelvis,(0,.16,0)); head=node('Head',torso,(0,.70,0));
# Body and backpack
ell('Suit lower torso',pelvis,white,(0,.01,0),(.30,.23,.20)); box('Waist belt',pelvis,pale,(0,.09,0),(.59,.105,.39),.035)
box('Belt clasp',pelvis,blue,(0,.09,.215),(.13,.10,.055),.018); box('Belt clasp light',pelvis,cyan,(0,.09,.25),(.055,.045,.014),.005)
ell('Puffy suit torso',torso,white,(0,.25,0),(.34,.39,.23)); ell('Shoulder yoke',torso,pale,(0,.52,-.015),(.33,.14,.20)); ell('Upper suit',torso,white,(0,.44,.02),(.32,.20,.21));
box('Life support pack',torso,pale,(0,.27,-.29),(.49,.64,.27),.075); box('Backpack shell',torso,white,(0,.27,-.34),(.43,.55,.24),.065); box('Backpack vent',torso,blue,(0,.31,-.473),(.25,.18,.03),.015)
for x in [-.075,0,.075]: box('Vent light',torso,cyan,(x,.31,-.493),(.026,.10,.012),.005)
box('Chest console housing',torso,pale,(0,.30,.219),(.33,.24,.095),.035); box('Chest console',torso,white,(0,.30,.275),(.29,.20,.05),.024); box('Chest display',torso,blue,(-.041,.33,.308),(.127,.074,.018),.012); box('Chest display light',torso,cyan,(-.041,.33,.320),(.085,.036,.012),.006); ell('Amber button',torso,gold,(.075,.25,.313),(.035,.035,.014),1); ell('Blue button',torso,blue,(-.073,.25,.315),(.029,.029,.012),1)
# Helmet assembly: front +Z, reference dark plum oval visor and white rim
cyl('Neck seal',torso,dark,(0,.60,0),.23,.13); cyl('Neck collar',torso,white,(0,.66,0),.26,.10)
ell('Helmet shell',head,white,(0,.44,0),(.57,.56,.51),3)
ell('Helmet visor gasket',head,dark,(0,.44,.29),(.512,.477,.302),3)
ell('Helmet visor rim',head,rim,(0,.44,.325),(.49,.455,.28),3)
ell('Plum glass visor',head,visor,(0,.44,.405),(.462,.425,.265),3)
# stylized reflective decals, embedded slightly into curved visor
ell('Large visor glint',head,shine,(-.192,.691,.595),(.13,.047,.016),2,rot=(0,0,-23)); ell('Small visor glint',head,soft,(.265,.49,.625),(.045,.067,.012),2,rot=(0,0,-12)); ell('Tiny visor glint',head,shine,(.235,.38,.633),(.024,.029,.011),1)
for side in [-1,1]:
    x=side*.53; box('Helmet comms outer',head,pale,(x,.42,.0),(.19,.31,.26),.065); box('Helmet comms cap',head,white,(side*.60,.42,.0),(.11,.25,.20),.045); box('Helmet comms light',head,cyan,(side*.654,.42,.02),(.015,.08,.055),.006)
# arms and legs, all are independently articulated rigid parts
j={'root':root,'pelvis':pelvis,'torso':torso,'head':head}
for side,label in [(-1,'L'),(1,'R')]:
    a=node(label+'_Shoulder',torso,(side*.31,.43,0)); e=node(label+'_Elbow',a,(side*.045,-.27,0)); h=node(label+'_Wrist',e,(0,-.235,0)); j[label+'a']=a;j[label+'e']=e;j[label+'h']=h
    ell(label+' shoulder joint',a,pale,(0,0,0),(.151,.14,.14)); ell(label+' upper sleeve',a,white,(side*.035,-.12,0),(.137,.175,.137)); ell(label+' elbow seal',e,dark,(0,0,0),(.106,.096,.11)); ell(label+' forearm sleeve',e,white,(0,-.12,.012),(.126,.143,.13)); cyl(label+' glove cuff',e,pale,(0,-.22,0),.108,.075); ell(label+' mitten',h,white,(0,-.079,.018),(.115,.125,.105)); ell(label+' mitten thumb',h,white,(-side*.085,-.045,.062),(.055,.071,.064));
    hip=node(label+'_Hip',pelvis,(side*.155,-.03,0)); knee=node(label+'_Knee',hip,(0,-.25,0)); foot=node(label+'_Ankle',knee,(0,-.20,0)); j[label+'hip']=hip;j[label+'knee']=knee;j[label+'foot']=foot
    ell(label+' thigh',hip,white,(0,-.10,0),(.143,.172,.145)); ell(label+' knee seal',knee,pale,(0,0,0),(.12,.11,.13)); ell(label+' shin',knee,white,(0,-.10,0),(.128,.14,.125)); box(label+' boot',foot,white,(0,-.037,.053),(.27,.18,.36),.06); box(label+' boot sole',foot,dark,(0,-.118,.053),(.28,.06,.37),.02); box(label+' boot toe',foot,pale,(0,-.044,.185),(.24,.08,.10),.025)
# Floor at y=0 after root offset
base={k:(0,0,0) for k in j};base.update({'La':(0,0,-13),'Ra':(0,0,13),'Le':(-12,0,-4),'Re':(-12,0,4)})
def pose(**kwargs):
    p=base.copy();p.update(kwargs);return p
stand=pose(); seated=pose(Lhip=(-82,0,-5),Rhip=(-82,0,5),Lknee=(83,0,0),Rknee=(83,0,0),La=(-15,0,-12),Ra=(-15,0,12),Le=(-80,0,-8),Re=(-80,0,8),torso=(5,0,0));
def wave(p,ang):
    q=p.copy();q.update(La=(0,0,-135),Le=(-5,0,ang),Lh=(0,0,ang*.18),head=(0,0,-5));return q

def anim(name,frames):
    # frame=(seconds, pose, root y, root z), keys glTF XYZW quaternions
    a={'name':name,'samplers':[],'channels':[]}; times=np.array([f[0] for f in frames],dtype='<f4'); ta=acc(times,'SCALAR',bounds=True)
    def channel(nodeid,path,vals):
        out=acc(np.array(vals,dtype='<f4'),'VEC4' if path=='rotation' else 'VEC3'); a['samplers'].append({'input':ta,'output':out,'interpolation':'LINEAR'});a['channels'].append({'sampler':len(a['samplers'])-1,'target':{'node':nodeid,'path':path}})
    channel(root,'translation',[(0,f[2],f[3]) for f in frames]);
    for k,n in j.items():
        if k=='root': continue
        q=Rotation.from_euler('xyz',[f[1][k] for f in frames],degrees=True).as_quat()
        for i in range(1,len(q)):
            if np.dot(q[i],q[i-1])<0:q[i]*=-1
        channel(n,'rotation',q)
    G['animations'].append(a)
S=.08; SIT=-.16
anim('SitIdle',[(0,seated,SIT,0),(1.2,{**seated,'head':(2,3,-2),'torso':(3,0,0)},SIT,0),(2.4,seated,SIT,0)])
anim('SitWave',[(0,seated,SIT,0),(.38,wave(seated,-22),SIT,0),(.65,wave(seated,25),SIT,0),(.90,wave(seated,-25),SIT,0),(1.15,wave(seated,25),SIT,0),(1.4,wave(seated,-22),SIT,0),(1.8,seated,SIT,0)])
anim('TalkGesture',[(0,seated,SIT,0),(.5,{**seated,'Ra':(-35,0,40),'Re':(-85,0,10),'head':(-5,8,0)},SIT,0),(1,{**seated,'La':(-35,0,-35),'Le':(-70,0,-10),'head':(3,-8,0)},SIT,0),(1.5,seated,SIT,0)])
crouch=pose(Lhip=(-45,0,0),Rhip=(-45,0,0),Lknee=(70,0,0),Rknee=(70,0,0),torso=(15,0,0),La=(-30,0,-20),Ra=(-30,0,20))
anim('StandUp',[(0,seated,SIT,0),(.35,crouch,-.08,0),(.9,stand,S,0)])
anim('Idle',[(0,stand,S,0),(1.3,{**stand,'head':(0,4,2),'torso':(1,0,0)},S,0),(2.6,stand,S,0)])
anim('Wave',[(0,stand,S,0),(.35,wave(stand,-22),S,0),(.6,wave(stand,25),S,0),(.85,wave(stand,-25),S,0),(1.1,wave(stand,25),S,0),(1.35,wave(stand,-22),S,0),(1.7,stand,S,0)])
w1=pose(Lhip=(-28,0,0),Rhip=(26,0,0),Lknee=(12,0,0),Rknee=(18,0,0),La=(27,0,-12),Ra=(-27,0,12));w2=pose(Rhip=(-28,0,0),Lhip=(26,0,0),Rknee=(12,0,0),Lknee=(18,0,0),Ra=(27,0,12),La=(-27,0,-12)); mid=pose(Lknee=(10,0,0),Rknee=(10,0,0))
anim('Walk',[(0,w1,S,0),(.25,mid,S+.035,0),(.5,w2,S,0),(.75,mid,S+.035,0),(1,w1,S,0)])
jump=pose(Lhip=(-25,0,-10),Rhip=(-25,0,10),Lknee=(55,0,0),Rknee=(55,0,0),La=(0,0,-135),Ra=(0,0,135),Le=(0,0,-15),Re=(0,0,15))
anim('Jump',[(0,stand,S,0),(.25,crouch,-.06,0),(.55,jump,.60,0),(.78,jump,.47,0),(1.03,crouch,-.06,0),(1.35,stand,S,0)])
anim('BoardShip',[(0,stand,S,0),(.25,w1,S,0),(.55,w2,S+.10,0),(.85,jump,S+.34,0),(1.2,seated,S+.12,0)])
anim('PilotIdle',[(0,seated,SIT,0),(1,{**seated,'head':(1,5,0)},SIT,0),(2,seated,SIT,0)])
anim('ExitShip',[(0,seated,S+.12,0),(.45,jump,S+.34,0),(.85,crouch,-.06,0),(1.2,stand,S,0)])
anim('Celebrate',[(0,stand,S,0),(.3,jump,.15,0),(.65,jump,.55,0),(1,crouch,-.06,0),(1.3,stand,S,0)])
# default standing pose
G['nodes'][root]['translation']=[0,S,0]
for k,n in j.items():
    if k!='root': G['nodes'][n]['rotation']=Rotation.from_euler('xyz',stand[k],degrees=True).as_quat().tolist()
G['buffers']=[{'byteLength':len(B)}]; raw=json.dumps(G,separators=(',',':')).encode(); raw+=b' '*((-len(raw))%4); B.extend(b'\0'*((-len(B))%4));
with open(OUT/'astronaut.glb','wb') as f:
    f.write(struct.pack('<4sII',b'glTF',2,12+8+len(raw)+8+len(B)));f.write(struct.pack('<I4s',len(raw),b'JSON'));f.write(raw);f.write(struct.pack('<I4s',len(B),b'BIN\x00'));f.write(B)
print('GLB bytes:',(OUT/'astronaut.glb').stat().st_size,'triangles:',sum(G['accessors'][m['primitives'][0]['indices']]['count']//3 for m in G['meshes']),'animations:',[a['name'] for a in G['animations']])
