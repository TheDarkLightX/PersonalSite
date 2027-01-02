"""Small reproducible illustration of fitting a learned function, not a general spectral-bias theorem."""
import numpy as np, json
from pathlib import Path
seed=2027
rng=np.random.default_rng(seed)
width=48
train_x=(np.arange(128)+.5)/128
eval_x=(np.arange(256)+.25)/256
def target(x):return np.sin(2*np.pi*x)+.35*np.sin(10*np.pi*x)
X=(2*train_x-1)[:,None]
Y=target(train_x)[:,None]
U=(2*eval_x-1)[:,None]
T=target(eval_x)
params=[rng.normal(0,np.sqrt(2/(1+width)),(1,width)),np.zeros(width),rng.normal(0,np.sqrt(1/width),(width,width)),np.zeros(width),rng.normal(0,np.sqrt(1/width),(width,1)),np.zeros(1)]
m=[np.zeros_like(v) for v in params];v=[np.zeros_like(a) for a in params]
def forward(x):
 W,b,V,c,Q,d=params
 A=np.tanh(x@W+b);B=np.tanh(A@V+c)
 return A,B,B@Q+d
def snapshot(step):
 y=forward(U)[2][:,0]
 C=2*np.fft.rfft(y)/len(y)
 C0=2*np.fft.rfft(T)/len(T)
 return {'step':step,'training_mse':float(np.mean((forward(X)[2]-Y)**2)),'grid_mse':float(np.mean((y-T)**2)),'amplitudes':[float(abs(C[k])) for k in (1,5)],'mode_errors':[float(abs(C[k]-C0[k])) for k in (1,5)],'curve':np.round(y,5).tolist()}
steps=[0,10,30,60,100,200,400,800,1600,3200]
rows=[snapshot(0)]
for t in range(1,steps[-1]+1):
 W,b,V,c,Q,d=params;A,B,out=forward(X)
 delta=2*(out-Y)/len(X)
 gQ=B.T@delta;gd=delta.sum(0)
 db=(delta@Q.T)*(1-B*B)
 gV=A.T@db;gc=db.sum(0)
 da=(db@V.T)*(1-A*A)
 gW=X.T@da;gb=da.sum(0)
 for j,g in enumerate([gW,gb,gV,gc,gQ,gd]):
  m[j]=.9*m[j]+.1*g;v[j]=.999*v[j]+.001*g*g
  params[j]-=.003*(m[j]/(1-.9**t))/(np.sqrt(v[j]/(1-.999**t))+1e-8)
 if t in steps:rows.append(snapshot(t))
data={'architecture':'1-48-48-1 tanh','seed':seed,'numpy':np.__version__,'train_count':len(X),'eval_count':len(U),'target_amplitudes':[1,.35],'eval_x':eval_x.tolist(),'target':np.round(T,5).tolist(),'train_x':train_x.tolist(),'train_y':np.round(Y[:,0],5).tolist(),'rows':rows}
Path(__file__).with_name('data.json').write_text(json.dumps(data,separators=(',',':')))
for r in rows:print(r['step'],round(r['training_mse'],6),round(r['grid_mse'],6),[round(x,3) for x in r['amplitudes']],[round(x,3) for x in r['mode_errors']])
