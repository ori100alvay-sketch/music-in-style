import torch,types,inspect,textwrap,os,numpy as np,time
os.environ['TORCH_HOME']='th'
import demucs.htdemucs as H
from demucs.pretrained import get_model
m=get_model('htdemucs_6s').models[0].eval()
SEG=int(7.8*44100)
src=textwrap.dedent(inspect.getsource(H.HTDemucs.forward))
a=src.index("    length = mix.shape[-1]");b=src.index("    B, C, Fq, T = x.shape")
src="def core(self, mix, mag):\n    x = mag\n    length = training_length = mix.shape[-1]\n"+src[b:]
c=src.index("    # to cpu as mps");src=src[:c]+"    xt = xt.view(B, S, -1, length)\n    xt = xt * stdt[:, None] + meant[:, None]\n    return x, xt\n"
ns=dict(H.__dict__);exec(src,ns)
# deterministic positional shift; plain attention export
import random;random.seed(0)
for l in m.modules():
    if hasattr(l,'max_period') and hasattr(l,'sin_random_shift'):l.sin_random_shift=0
CH=int(os.environ.get('CH','336'))
def att(self,q,k,v,**kw):
    # the same attention, a few queries at a time: the full table of 2688 x 2688 x 8 is never in memory
    B,Tq,C=q.shape;Tk=k.shape[1];h=self.num_heads;d=C//h
    w=self.in_proj_weight;b=self.in_proj_bias;L=torch.nn.functional.linear
    Q=L(q,w[:C],b[:C]).reshape(1,Tq,h,d).transpose(1,2)*(d**-.5);K=L(k,w[C:2*C],b[C:2*C]).reshape(1,Tk,h,d).permute(0,2,3,1);V=L(v,w[2*C:],b[2*C:]).reshape(1,Tk,h,d).transpose(1,2)
    o=[torch.softmax(Q[:,:,i:i+CH]@K,-1)@V for i in range(0,Tq,CH)]
    return self.out_proj(torch.cat(o,2).transpose(1,2).reshape(1,Tq,C)),None
for l in m.modules():
    if isinstance(l,torch.nn.MultiheadAttention):l.forward=types.MethodType(att,l)
class W(torch.nn.Module):
    def __init__(s):super().__init__();s.m=m
    def forward(s,mix,mag):return ns['core'](s.m,mix,mag)
torch.backends.mha.set_fastpath_enabled(False)
x=torch.randn(1,2,SEG)*.1;z=m._spec(x);mag=m._magnitude(z)
w=W().eval()
with torch.no_grad():
    ref=get_model('htdemucs_6s').models[0].eval()
    for l in ref.modules():
        if hasattr(l,'max_period') and hasattr(l,'sin_random_shift'):l.sin_random_shift=0
    print('same as the original',float((ref(x)-m(x)).abs().max()))
    X,Xt=w(x,mag);full=m(x);re=m._ispec(m._mask(z,X),SEG)+Xt
    print('core==model',float((re-full).abs().max()),X.shape,Xt.shape)
    torch.onnx.export(w,(x,mag),'a6.onnx',input_names=['mix','mag'],output_names=['x','xt'],opset_version=17,do_constant_folding=True,dynamo=False)
import onnx
from onnx import numpy_helper as nh,TensorProto as TP,helper
o=onnx.load('a6.onnx');g=o.graph;pre=[]
for t in g.initializer:
    if t.data_type==TP.FLOAT and np.prod(t.dims)>512:
        v=nh.to_array(t).astype(np.float16);n=t.name;q=nh.from_array(v,n+'_h');t.CopyFrom(q);pre.append(helper.make_node('Cast',[n+'_h'],[n],to=TP.FLOAT))
nodes=list(g.node);del g.node[:];g.node.extend(pre+nodes)
onnx.save(o,'a6h.onnx');onnx.checker.check_model('a6h.onnx')
import onnxruntime as rt
s=rt.InferenceSession('a6h.onnx',providers=['CPUExecutionProvider']);t=time.time()
p,q=s.run(None,{'mix':x.numpy(),'mag':mag.numpy()});print('onnx diff',abs(p-X.numpy()).max(),abs(q-Xt.numpy()).max(),'scale',float(X.abs().max()),float(Xt.abs().max()),'sec',round(time.time()-t,1))
print(sorted({n.op_type for n in nodes}));print(os.path.getsize('a6h.onnx'))
