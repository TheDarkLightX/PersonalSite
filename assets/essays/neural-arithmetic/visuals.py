"""Reproducible numerical and conceptual illustrations; Python + Matplotlib."""
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch, Rectangle
import numpy as np
ROOT=Path(__file__).resolve().parent
INK='#20364A'; BLUE='#356D9C'; RUST='#B0523F'; GOLD='#AD7B35'; PALE='#EAF0F5'; PAPER='#FBFAF6'; MUTED='#5B6F7D'
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'svg.fonttype':'none','axes.spines.top':False,'axes.spines.right':False,'axes.labelcolor':INK,'xtick.color':INK,'ytick.color':INK,'text.color':INK})
def save(fig,n):
 fig.savefig(ROOT/(n+'.svg'),bbox_inches='tight',facecolor=PAPER,pad_inches=.16)
 plt.close(fig)
def sensor():
 x=np.arange(4096);c=np.minimum(3200,np.maximum(0,x-400));v=((x>=400)&(x<=3600)).astype(int)
 R=lambda t:np.maximum(0,t)
 assert np.all(c==R(x-400)-R(x-3600)) and np.all(v==R(x-399)-R(x-400)-R(x-3600)+R(x-3601))
 fig,a=plt.subplots(2,1,sharex=True,figsize=(8.5,5.0),gridspec_kw={'height_ratios':[2,1],'hspace':.15})
 for ax in a:
  ax.set_facecolor(PAPER);ax.axvspan(400,3600,color=PALE);ax.set_xlim(0,4095);ax.axvline(400,color=RUST,ls=':');ax.axvline(3600,color=RUST,ls=':');ax.grid(axis='y',color='#DDDAD4',lw=.7)
 a[0].plot(x,c,lw=3,color=BLUE);a[0].set_ylim(-150,3500);a[0].set_yticks([0,1600,3200]);a[0].set_ylabel('Calibrated reading')
 a[0].annotate('Lower stop',xy=(400,0),xytext=(690,720),arrowprops={'arrowstyle':'->','color':INK},fontsize=10)
 a[0].annotate('Upper stop',xy=(3600,3200),xytext=(2600,2420),arrowprops={'arrowstyle':'->','color':INK},fontsize=10)
 a[1].step(x,v,where='post',color=RUST,lw=3);a[1].set_ylim(-.1,1.25);a[1].set_yticks([0,1],labels=['invalid','valid']);a[1].set_xlabel('Raw integer reading (12-bit)');a[1].set_xticks([0,400,2000,3600,4095]);a[1].set_ylabel('Flag')
 fig.suptitle('A calibrated value is not the same as a valid reading',x=.13,y=.99,ha='left',fontsize=14,fontweight='bold')
 fig.subplots_adjust(left=.15,right=.97,top=.88,bottom=.13)
 save(fig,'sensor-contract')
def box(ax,x,y,w,h,title,sub='',fill=PALE,stroke=BLUE):
 ax.add_patch(FancyBboxPatch((x,y),w,h,boxstyle='round,pad=.025,rounding_size=.09',fc=fill,ec=stroke,lw=1.35))
 ax.text(x+w/2,y+h*.63,title,ha='center',va='center',fontweight='bold',fontsize=11)
 if sub:ax.text(x+w/2,y+h*.23,sub,ha='center',va='center',fontsize=8.7,color=MUTED)
def arr(ax,x,y,X,Y,color=INK,dash=False):
 ax.add_patch(FancyArrowPatch((x,y),(X,Y),arrowstyle='-|>',mutation_scale=12,lw=1.6,color=color,linestyle='--' if dash else '-'))
def composition():
 fig,ax=plt.subplots(figsize=(8.5,4.55));ax.set(xlim=(0,10),ylim=(0,5));ax.axis('off')
 ax.text(.15,4.8,'Pure functions compose through their contracts',fontsize=15,fontweight='bold')
 box(ax,.2,3.02,2.0,1.22,'Input x','integer domain D')
 box(ax,2.85,3.02,2.1,1.22,'Module A','certified weights')
 box(ax,5.55,3.02,2.1,1.22,'Module B','certified weights')
 box(ax,8.25,3.02,1.52,1.22,'Output','B(A(x))')
 for p,q in [(2.2,2.85),(4.95,5.55),(7.65,8.25)]:arr(ax,p,3.63,q,3.63)
 ax.add_patch(FancyBboxPatch((2.69,2.7),5.1,1.78,boxstyle='round,pad=.04,rounding_size=.14',fill=False,ec=GOLD,lw=2,ls='--'))
 ax.text(5.22,2.48,'Functional core: deterministic, no external effects',ha='center',color=GOLD,fontweight='bold',fontsize=10)
 box(ax,2.98,.53,4.51,1.08,'Interface proof','A(D) is inside B’s required domain',fill='#F8E8DF',stroke=RUST)
 arr(ax,5.2,1.64,5.2,2.82,RUST,True)
 ax.text(.2,.15,'Sensor I/O and action decisions belong to the surrounding shell, outside this proof.',fontsize=9.7,color=MUTED)
 fig.subplots_adjust(left=.01,right=.99,top=.98,bottom=.02);save(fig,'functional-composition')
def image():
 fig,axs=plt.subplots(1,2,figsize=(8.5,4.15),gridspec_kw={'width_ratios':[1.15,1]})
 ax=axs[0];g=np.arange(5)
 xx,yy=np.meshgrid(g,g)
 ax.scatter(xx,yy,s=75,color='#D4D9DE',label='Range box: 25 pairs');ax.scatter(g,g,s=110,color=RUST,zorder=3,label='Reachable: 5 pairs')
 ax.plot(g,g,ls='--',lw=1.5,color=RUST);ax.set(xlim=(-.4,4.4),ylim=(-.4,4.4),xticks=g,yticks=g,xlabel='First output',ylabel='Second output',aspect='equal')
 ax.legend(loc='upper left',bbox_to_anchor=(0,-.2),frameon=False,fontsize=9)
 ax.set_title('A(x) = (x, x)',loc='left',fontweight='bold')
 ax=axs[1];ax.axis('off');ax.text(.03,.89,'Both outputs range\nfrom 0 to 4.',fontsize=15,fontweight='bold',va='top')
 ax.text(.03,.58,'But only the diagonal is\nactually reachable.',fontsize=13,color=RUST,va='top')
 ax.text(.03,.32,'A downstream proof over A(D)\ncan use that exact relationship.',fontsize=10.8,color=MUTED,va='top')
 fig.suptitle('Why reachable states matter',x=.12,ha='left',fontsize=15,fontweight='bold');fig.subplots_adjust(top=.83,bottom=.24,wspace=.22,left=.12,right=.98)
 save(fig,'reachable-image')
def budget():
 fig,ax=plt.subplots(figsize=(8.5,3.13))
 bits=np.array([12,24,48,96]);labels=['1 sensor','2 sensors','4 sensors','8 sensors']
 bars=ax.barh(np.arange(4),bits,color=[BLUE,BLUE,BLUE,RUST],height=.57)
 ax.set_yticks(np.arange(4),labels);ax.invert_yaxis();ax.set_xticks([0,12,24,48,72,96]);ax.set_xlim(0,113);ax.set_xlabel('Exponent of possible input tuples (log₂ count)')
 for i,(bit,b) in enumerate(zip(bits,bars)):ax.text(bit+1.5,b.get_y()+b.get_height()/2,f'2^{bit}',va='center',fontweight='bold',color=INK)
 ax.grid(axis='x',alpha=.18);ax.set_title('Every independent 12-bit sensor multiplies the input space by 4,096',loc='left',fontsize=12,fontweight='bold')
 fig.subplots_adjust(left=.17,bottom=.22,top=.83,right=.97);save(fig,'input-explosion')
def benchmark():
 # Published first-run paired medians; each comparison uses the same
 # per-specification denominator for CPU and serialized weight bytes.
 values=[[.6433,.8489],[.7882,.9300]]
 assert round((1-values[0][0])*100,1)==35.7
 assert round((1-values[0][1])*100,1)==15.1
 fig,ax=plt.subplots(figsize=(8.5,3.7));labels=['Binary (12/12 families)','Fastest binary/stride\n(11/12 families)']; y=np.arange(2)
 ax.barh(y-.13,[x[0] for x in values],height=.23,color=BLUE,label='End-to-end CPU');ax.barh(y+.13,[x[1] for x in values],height=.23,color=RUST,label='Weight bytes')
 ax.axvline(1,ls='--',lw=1.2,color=MUTED);ax.set(xlim=(0,1.06),yticks=y,yticklabels=labels,xlabel='Paired median ratio (smaller is better)')
 ax.invert_yaxis()
 for i,(t,b) in enumerate(values):
  ax.text(t-.025,i-.13,f'{t:.4f}',va='center',ha='right',fontsize=10,fontweight='bold',color='white')
  ax.text(b-.025,i+.13,f'{b:.4f}',va='center',ha='right',fontsize=10,fontweight='bold',color='white')
 ax.set_title('Fresh first-run benchmark: two comparators',loc='left',fontweight='bold',fontsize=13)
 ax.legend(loc='upper center',bbox_to_anchor=(.49,-.23),ncol=2,frameon=False);ax.grid(axis='x',alpha=.18)
 fig.subplots_adjust(left=.34,right=.97,top=.83,bottom=.3);save(fig,'benchmark-comparison')
sensor();composition();image();budget();benchmark()
