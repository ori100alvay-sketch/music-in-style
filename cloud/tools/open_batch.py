# the batch size is left open, so the runtime cannot plan to keep big buffers from the encoder for the decoder
import onnx,sys,numpy as np
from onnx import numpy_helper as nh
m=onnx.load(sys.argv[1]);g=m.graph
for x in g.input:
    d=x.type.tensor_type.shape.dim[0];d.Clear()
for x in g.output:
    x.type.tensor_type.shape.dim[0].Clear()
C={n.output[0]:n for n in g.node if n.op_type=='Constant'};I={i.name:i for i in g.initializer};k=0;dy=0;new=[]
for n in g.node:
    if n.op_type!='Reshape':continue
    s=n.input[1];v=nh.to_array(C[s].attribute[0].t) if s in C else nh.to_array(I[s]) if s in I else None
    if v is None:dy+=1;continue
    v=v.copy()
    if (v==-1).any():
        if v[0]==-1:continue
        print('has -1',n.name,v);continue
    v[0]=-1;nm='dyn_%d'%k;k+=1;new.append(nh.from_array(v,nm));n.input[1]=nm
g.initializer.extend(new);del g.value_info[:];onnx.save(m,sys.argv[2]);print('changed',k,'computed shapes',dy)
