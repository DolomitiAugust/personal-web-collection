"""Contact shading for the interactive copy. Run after model/build.mjs --web."""
from pathlib import Path
from io import BytesIO
import gzip
import json
import struct
import subprocess
import sys

import numpy as np
from PIL import Image, ImageFilter
from embreex.rtcore_scene import EmbreeScene
from embreex.mesh_construction import TriangleMesh

HERE=Path(__file__).resolve().parent
scene=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else HERE.parent
stream=BytesIO(subprocess.check_output(['node',str(HERE/'shade.mjs'),str(scene/'walk.glb')]))
info=json.loads(stream.readline())
points, normals, faces, surfaces=[],[],[],[]
offset=0
for part in info['parts']:
    size=part['vertices']
    transform=np.array(part['world']).reshape((4,4)).T
    xyz=np.frombuffer(stream.read(size*8),np.uint16).reshape(-1,4)[:,:3]
    norm=np.frombuffer(stream.read(size*8),np.int16).reshape(-1,4)[:,:3]
    indices=np.frombuffer(stream.read(part['indices']*2),np.uint16).reshape(-1,3).astype(np.int32)
    points.append((xyz @ transform[:3,:3].T+transform[:3,3]).astype(np.float32))
    n=norm@np.linalg.inv(transform[:3,:3])
    normals.append((n/np.maximum(1e-7,np.linalg.norm(n,axis=1,keepdims=True))).astype(np.float32))
    faces.append(indices+offset)
    if part['grid']:
        surfaces.append(faces[-1])
    offset+=size
xyz=np.concatenate(points)
normals=np.concatenate(normals)
s=EmbreeScene()
mesh=TriangleMesh(s,xyz,np.concatenate(faces))
rng=np.random.default_rng(4362)
def bake(points,n,steps):
    # Cosine-weighted stratified hemisphere with a different rotation per vertex.
    result=np.empty(len(points),np.float32)
    for start in range(0,len(points),96000):
        sl=slice(start,start+96000)
        z=n[sl]
        o=np.ascontiguousarray(points[sl]+.0022*z,dtype=np.float32)
        a=np.zeros_like(z)
        a[:,0]=1
        a[np.abs(z[:,0])>.75]=[0,1,0]
        x=np.cross(a,z)
        x/=np.maximum(1e-7,np.linalg.norm(x,axis=1,keepdims=True))
        y=np.cross(z,x)
        angle=rng.uniform(0,2*np.pi,(len(z),1)).astype(np.float32)
        c,d=np.cos(angle),np.sin(angle)
        x,y=c*x+d*y,c*y-d*x
        darkness=np.zeros(len(o),np.float32)
        for j in range(steps):
            theta=2.39996323*j
            a=(j+.5)/steps
            dirs=(np.sqrt(1-a)*z+np.sqrt(a)*(np.cos(theta)*x+np.sin(theta)*y)).astype(np.float32)
            dist=s.run(o,dirs,query='DISTANCE',dists=.72)
            darkness+=np.maximum(0,1-dist/.72)**1.55
        result[sl]=darkness/steps
    return result

v=bake(xyz,normals,32)
print('vertices',len(v),flush=True)
# Smooth adjacent samples without sharing values across hard seams.
tri=np.concatenate(faces)
for _ in range(2):
    a,b=tri.ravel(),np.roll(tri,1,axis=1).ravel()
    w=np.exp(-np.sum((xyz[a]-xyz[b])**2,axis=1)/.012)
    v=(v*1.25+np.bincount(a,v[b]*w,minlength=len(v)))/(1.25+np.bincount(a,w,minlength=len(v)))
# Use world-space texels across floors and rugs instead of interpolating
# their sparse corner vertices. Cast from just above the highest floor finish.
nx,nz=1680,1050
xx,zz=np.meshgrid((np.arange(nx)+.5)*22.4/nx,(np.arange(nz)+.5)*14/nz)
ground=np.stack([xx,np.full_like(xx,.07),zz],axis=2).reshape(-1,3).astype(np.float32)
floor_scene=EmbreeScene()
floor_mesh=TriangleMesh(floor_scene,xyz,np.concatenate(surfaces))
directions=np.zeros_like(ground);directions[:,1]=1
hit=floor_scene.run(ground,-directions,query='DISTANCE',dists=.12)
ground[:,1]-=hit
mask=hit<.1
values=np.zeros(len(hit),np.float32)
values[mask]=bake(ground[mask],directions[mask],32)
atlas=Image.fromarray(np.uint8(np.clip(255-295*values.reshape(nz,nx),35,255)))
atlas=atlas.filter(ImageFilter.GaussianBlur(1.02))
atlas.save(scene/'floor-shade.webp',quality=90,method=6)
pack=bytearray(struct.pack('<I',info['size']))
start=0
for part in info['parts']:
    k=part['mesh']
    stop=start+part['vertices']
    if k>=0 and not part['grid']:
        level=np.uint8(np.clip(255-192*v[start:stop],84,255))//4
        pack.extend(struct.pack('<II',k,len(level)))
        pack.extend(level.tobytes())
    start=stop
(scene/'shade.bin').write_bytes(gzip.compress(pack,compresslevel=7,mtime=0))
print('shaded',len(pack),mask.sum())
