"""python3 tools/compare.py reference.jpg sheet/000000.jpeg [--box x,y,w,h] [--box2 x,y,w,h] [--at name:x,y:x2,y2 ...]
Same subject, same view: puts reference and model side by side at equal height with outlines on top of each other,
measures the proportions, and compares colours at named points (reference pixel : model pixel).
Without --box the subject is cut out from a plain background; on a busy photo give the box around the subject.
Writes compare.jpg and exits 1 when something is off."""
import sys,argparse,numpy as np
from PIL import Image,ImageOps
from scipy import ndimage as nd
P=argparse.ArgumentParser();P.add_argument('ref');P.add_argument('model');P.add_argument('--box');P.add_argument('--box2');P.add_argument('--at',nargs='*',default=[]);A=P.parse_args()
def cut(f,box):
    im=ImageOps.exif_transpose(Image.open(f)).convert('RGB');a=np.asarray(im,float)
    if box:x,y,w,h=map(int,box.split(','));a=a[y:y+h,x:x+w]
    else:
        a=a.copy()
        if f.replace('\\','/').startswith('sheet/') or '/sheet/' in f:a[:int(len(a)*.065)]=a[-3,3]  # the caption is not part of the model
    e=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]]);bg=np.median(e,0);plain=np.abs(e-bg).max(1).mean()<14
    if not plain:return im,Image.fromarray(a.astype('uint8')),None
    m=nd.binary_opening(np.abs(a-bg).max(2)>22,iterations=1);l,n=nd.label(m)
    if not n:sys.exit(f+': no subject found, give a box')
    m=nd.binary_fill_holes(l==1+np.argmax(nd.sum(m,l,range(1,n+1))));ys,xs=np.where(m);s=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];return im,Image.fromarray(a[s].astype('uint8')),m[s]
(i1,a,m1),(i2,b,m2)=cut(A.ref,A.box),cut(A.model,A.box2);H=900;fit=lambda im:im.resize((max(1,round(im.width*H/im.height)),H),1);a2,b2=fit(a),fit(b);bad=[]
r1,r2=a.width/a.height,b.width/b.height;d=100*(r2/r1-1);print(f'width / height: reference {r1:.3f}, model {r2:.3f} ({d:+.1f}%)');bad+=['overall proportion'] if abs(d)>4 else []
S=[a2,b2]
if m1 is not None and m2 is not None:
    M=[np.asarray(Image.fromarray(m).resize(x.size,0)) for m,x in((m1,a2),(m2,b2))];print('height   reference   model   (width of the outline, % of the height)')
    for k in range(5,100,10):
        w=[100*np.ptp(np.where(m[H*k//100])[0])/H if m[H*k//100].any() else 0 for m in M];off=abs(w[1]-w[0])>4;bad+=[f'width at {k}% from the top'] if off else [];print(f'{k:4d}%   {w[0]:8.1f} {w[1]:8.1f}{"   <-- look here" if off else ""}')
    W=max(m.shape[1] for m in M);o=np.full((H,W,3),255,'uint8')
    for m,c in zip(M,([220,40,30],[20,90,220])):
        x=(W-m.shape[1])//2;q=np.zeros((H,W),bool);q[:,x:x+m.shape[1]]=m;o[nd.binary_dilation(q,iterations=2)&~nd.binary_erosion(q,iterations=2)]=c
    S.append(Image.fromarray(o))
else:print('background is not plain: outlines not measured, compare by eye')
# colour difference: CIE76 in Lab. Under 6 is hard to see, over 15 is another colour
def lab(c):
    c=np.asarray(c,float)/255;c=np.where(c>.04045,((c+.055)/1.055)**2.4,c/12.92);x=c@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/[.9505,1,1.089];x=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.array([116*x[1]-16,500*(x[0]-x[1]),200*(x[1]-x[2])])
def px(im,p):x,y=map(int,p.split(','));return np.median(np.asarray(im)[max(0,y-4):y+5,max(0,x-4):x+5].reshape(-1,3),0)
for q in A.at:
    n,p1,p2=q.split(':');c=[px(i1,p1),px(i2,p2)];e=np.linalg.norm(lab(c[0])-lab(c[1]));off=e>15;bad+=['colour '+n] if off else [];print(f'{n}: reference #%02x%02x%02x, model #%02x%02x%02x, difference {e:.0f}'%(*c[0].astype(int),*c[1].astype(int))+('   <-- look here' if off else ''))
O=Image.new('RGB',(sum(x.width for x in S)+40*(len(S)-1),H),'white');x=0
for s in S:O.paste(s,(x,0));x+=s.width+40
O.save('compare.jpg',quality=92);print('compare.jpg: reference, model'+(', outlines (red = reference, blue = model)' if len(S)>2 else ''));print('OFF: '+', '.join(bad) if bad else 'within limits; now look at the picture yourself');sys.exit(bool(bad))
