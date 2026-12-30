// Gera as estatuetas em 3D (three.js). Só é usado por gerar.js; o jogo usa as imagens prontas.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const W=400,H=600;
const re=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(W*2,H*2);re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=.86;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.setClearColor(0,0);
const pm=new T.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new T.PerspectiveCamera(17.2,W/H,1,60);cam.position.set(0,2.45,17.2);cam.lookAt(0,2.33,0);
// ruído e sorteio repetível
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const g=(x,c,w)=>Math.exp(-((x-c)**2)/(2*w*w));const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const PELE=['#d9cbbb','#e2a582','#cb8a5e','#a86a42','#7d4a2e','#54331f','#38221a'].map(c=>new T.Color(c));
const CAB={preto:'#14100e',castanho:'#43281a',loiro:'#c4954a',ruivo:'#8f4a24',cru:'#cdbba8'};
// ---- rosto esculpido: campo de distância com uniões suaves ----
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};const smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,a,b,c,rx,ry,rz)=>{x-=a;y-=b;z-=c;const k0=Math.hypot(x/rx,y/ry,z/rz),k1=Math.hypot(x/rx/rx,y/ry/ry,z/rz/rz);return k1<1e-6?-Math.min(rx,ry,rz):k0*(k0-1)/k1};
const bol=(x,y,z,a,b,c,r)=>Math.hypot(x-a,y-b,z-c)-r;
const cps=(x,y,z,a,b,c,d,e,f,r1,r2)=>{const X=d-a,Y=e-b,Z=f-c;const h=Math.min(1,Math.max(0,((x-a)*X+(y-b)*Y+(z-c)*Z)/(X*X+Y*Y+Z*Z)));return Math.hypot(x-a-h*X,y-b-h*Y,z-c-h*Z)-(r1+(r2-r1)*h)};
const PADRAO={larg:1,mand:1,queixo:1,nw:1,nl:1,labio:1,olho:1,sob:1,ang:0,expr:'serio',ruga:.4,fem:0,bochecha:1,testa:1};
let F={...PADRAO};
const OLHO=[.272,.055,.632],BOCA=-.52;
const bocaL=()=>F.expr==='sorri'?.285:.215;
const curva=(x)=>BOCA+(F.expr==='sorri'?.95:F.expr==='bravo'?-.75:-.22)*x*x;
const zBoca=(x)=>.905-.95*x*x;
function campo(x0,y,z){const x=Math.abs(x0);
  let d=ell(x,y,z,0,.30,-.10,.735*(.5+.5*F.larg),.74*F.testa,.86);
  d=smin(d,ell(x,y,z,0,-.10,.14,.625*F.larg,.74,.645),.22);
  d=smin(d,ell(x,y,z,0,-.60,.24,.47*F.mand,.36*F.queixo,.50),.20);
  d=smin(d,bol(x,y,z,.43*F.mand,-.47,.05,.17-.04*F.fem),.26);
  d=smin(d,ell(x,y,z,0,-.60-.30*F.queixo,.60,.20*F.mand,.135,.17),.16);                       // queixo
  d=smin(d,ell(x,y,z,.40*F.larg,-.17,.50,.20*F.bochecha,.17*F.bochecha,.19),.18);             // maçã do rosto
  d=smin(d,cps(x,y,z,.06,.235,.775,.44,.25,.56,.072-.03*F.fem,.055-.02*F.fem),.13);                                // arcada
  d=smax(d,-ell(x,y,z,OLHO[0],OLHO[1]+.012,.90,.165,.112,.165),.12);                                 // órbita
  const ny=-.235*F.nl;
  d=smin(d,cps(x,y,z,0,.17,.755,0,ny+.03,.965,.058,.088),.10);
  d=smin(d,bol(x,y,z,0,ny,.985,.098*(.6+.4*F.nw)),.06);
  d=smin(d,ell(x,y,z,.105*F.nw,ny-.02,.885,.072*(.4+.6*F.nw),.068,.092),.06);
  d=smax(d,-ell(x,y,z,.062*F.nw,ny-.092,.945,.036*F.nw,.030,.045),.02);                       // narina
  d=smin(d,ell(x,y,z,0,-.50,.70,.27,.20,.185),.14);                                           // região da boca
  const L=bocaL(),u=Math.min(1,x/L),af=Math.sqrt(Math.max(0,1-u*u)),yc=curva(x),zc=zBoca(x),ri=F.expr==='sorri';
  const ab=ri?.052*af:0; // abertura
  const cup=1-.35*g(x,0,.035),fx=Math.max(0,x-L*.97);
  d=smin(d,Math.hypot(y-(yc+ab+.026*F.labio),z-zc+.012,fx)-(.012+.036*F.labio*af*cup),.035);
  d=smin(d,Math.hypot(y-(yc-ab-.034*F.labio),z-zc+.022,fx)-(.010+.048*F.labio*af),.04);
  if(ri)d=smax(d,-ell(x,y-yc,z,0,0,.92,L*.93,Math.max(.012,.060*af+.001),.13),.018);
  else d=smax(d,-(Math.hypot(y-yc,(z-zc-.045)*.8,fx)-.030*ss(1.0,.85,u)*1),.016);
  d=smax(d,-(Math.hypot(x-L*1.10,y-curva(L),z-zBoca(L)-.03)-.035),.05);                       // canto
  // sulco do nariz à boca
  const fu=ri?.034:.016+.014*F.ruga;d=smax(d,-(cps(x,y,z,.20*F.nw,-.27,.87,L+.10,-.50,.74,.012,.006)-fu*.5),.10);
  if(F.expr==='bravo')d=smax(d,-(cps(x,y,z,.035,.22,.885,.045,.33,.88,.006,.004)-.012),.05);
  return d}
let guarda=new Map();
function sup(x,y,z){const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let t=1.45;for(let i=0;i<60;i++){const d=campo(x*t,y*t,z*t);if(d<.0006)break;t-=d*.82}return new T.Vector3(x*t,y*t,z*t)}
const nCampo=(p,e=.006)=>new T.Vector3(campo(p.x+e,p.y,p.z)-campo(p.x-e,p.y,p.z),campo(p.x,p.y+e,p.z)-campo(p.x,p.y-e,p.z),campo(p.x,p.y,p.z+e)-campo(p.x,p.y,p.z-e)).normalize();
const normal=(x,y,z)=>nCampo(sup(x,y,z),.02);
// linha do cabelo e da barba, em direção normalizada
const couro=(x,y,z)=>{const testa=.50+.05*Math.cos(x*6)-.0*x;if(z>.45)return ss(testa-.03,testa+.03,y);const lat=z>.05?.12+ (z-.05)*.95:-.18+Math.max(0,z)*.5;const orelha=Math.abs(x)>.8&&z>-.1&&z<.25?.16:-1;return ss(Math.max(lat,orelha)-.04,Math.max(lat,orelha)+.04,y)};
const barbaM=(dx,dy,dz,t)=>{if(dz<-.05)return 0;const k=Math.abs(dx)/Math.max(.2,dz),L=bocaL();
  // posição aproximada na face
  const X=dz>.35?Math.abs(dx/dz)*.86:.6,Y=dz>.35?dy/dz*.86:dy;
  const yc=curva(Math.min(X,L)),ri=F.expr==='sorri';const fora=(X/(L*1.02))**2+((Y-yc+.005)/(ri?.165:.128))**2>1;
  const bigode=X<L+.05&&Y<-.33-.9*X*X*(ri?.2:1)&&Y>yc+(ri?.135:.092)&&X>.008;
  const mosca=X<.055&&Y<yc-.12&&Y>yc-.24;
  if(t==='bigode')return bigode?1:0;
  if(t==='cavanhaque')return bigode||mosca||(X<.24&&Y<yc-.20)||(X>L*.98&&X<L+.085&&Y<yc+.06&&Y>-.95)?1:0;
  const topo=dz>.35?-.47+.36*ss(.28,.66,X):-.11+.30*ss(.35,.08,dz);
  return bigode||(fora&&Y<topo&&(X>L+.02||Y<yc-.15||mosca))?1:0};
const mat=(o)=>new T.MeshPhysicalMaterial({roughness:.55,envMapIntensity:.55,...o});
function malhaCabeca(ap){
  const [tom,corte,cor,barba]=ap;const N=460,M=360;const pos=[],col=[],nor=[],idx=[];
  const base=PELE[tom],cab=new T.Color(CAB[cor]),labio=base.clone().lerp(new T.Color(tom>3?'#6d2f2a':'#b04a44'),tom?.5:.15),c=new T.Color(),sangue=new T.Color('#c23a24');
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
    const u=i/N*2*Math.PI-Math.PI,th=u-.55*Math.sin(u),v=j/M*Math.PI,ph=v+.16*Math.sin(2*v)*0;
    const x=Math.sin(ph)*Math.sin(th),y=Math.cos(ph),z=Math.sin(ph)*Math.cos(th);const p=sup(x,y,z);const n=nCampo(p);pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z);
    c.copy(base);const X=Math.abs(p.x),Y=p.y,frente=ss(.3,.55,p.z);
    if(tom){const q=tom<4?1:.55;c.lerp(sangue,q*frente*(.13*g(X,.40,.13)*g(Y,-.20,.13)+.12*g(X,0,.12)*g(Y,-.25,.08)+.05*g(X,0,.3)*g(Y,-.9,.12)))}
    c.multiplyScalar(1-.22*frente*g(X,OLHO[0],.17)*g(Y,.05,.12));
    // sombra dos cantos (oclusão tirada do próprio campo)
    let ao=1;for(const h of [.03,.09,.2])ao-=.30*Math.max(0,1-campo(p.x+n.x*h,p.y+n.y*h,p.z+n.z*h)/h);ao=Math.max(.25,ao);
    if(frente>0){const L=bocaL(),un=X/L,af=Math.sqrt(Math.max(0,1-un*un)),yc=curva(p.x),ri=F.expr==='sorri',ab=ri?.052*af:0;
      const cima=ab+.026*F.labio+(.024+.034*F.labio*af)*(1-.30*g(X,0,.03)),baixo=ab+.034*F.labio+(.012+.050*F.labio*af);
      const dy=Y-yc;const k=un<1.02?ss(cima*.98,cima*.80,dy)*ss(-baixo*.98,-baixo*.80,dy)*ss(1.02,.9,un):0;c.lerp(F.corLabio?new T.Color(F.corLabio):labio,k*frente*.9);
      if(!ri)c.multiplyScalar(1-.72*g(dy,0,.0085)*ss(1.10,.92,un)*frente);
      else{const dentro=ss(1.0,.55,(p.x/(L*.95))**2+(dy/Math.max(.01,.056*af))**2);c.lerp(new T.Color('#210a09'),dentro*frente)}
      const ny=-.235*F.nl;c.multiplyScalar(1-.8*g(X,.062*F.nw,.024)*g(Y,ny-.085,.018)*frente)}
    c.multiplyScalar(.45+.55*ao);
    const l=Math.hypot(x,y,z),tr=(k)=>(rnd()+rnd()+rnd()-1.5)*k;
    if(corte!=='careca'){let k=0;for(let t=0;t<4;t++)k+=couro(x+tr(.03),y+tr(.03),z)/4;c.lerp(cab,k*(corte==='raspado'?.70:.93))}
    if(barba!=='-'){let k=0;const al=barba==='rala'?.10:.045;for(let t=0;t<8;t++)k+=barbaM(x+tr(al),y+tr(al),z,barba==='rala'||barba==='barbao'?'cheia':barba)/8;c.lerp(cab,k*(barba==='rala'?.30+.12*rnd():.95))}
    c.multiplyScalar(.985+.03*rnd());
    col.push(c.r,c.g,c.b);if(i<N&&j<M){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
  return new T.Mesh(geo,pelemat({vertexColors:true,color:'#ffffff'}));
}
// pele: brilho macio e um pouco de luz avermelhada atravessando
const pelemat=(o)=>mat({roughness:.56,sheen:.22,sheenRoughness:.5,sheenColor:new T.Color('#c8643c'),clearcoat:.05,clearcoatRoughness:.5,envMapIntensity:.55,side:T.DoubleSide,...o});
function grade(nu,nv,f,m){const pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos.push(...f(i/nu,j/nv));if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,b,a+1,b,b+1,a+1)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();const x=new T.Mesh(q,m);x.castShadow=x.receiveShadow=true;return x}
function espalhar(n,mask){const out=[];let t=0;while(out.length<n&&t++<n*40){const y=1-2*rnd(),a=rnd()*6.2832,s=Math.sqrt(1-y*y);const x=s*Math.sin(a),z=s*Math.cos(a);if(mask(x,y,z)>.5+.0*rnd())out.push([x,y,z])}return out}
function instancias(geo,m,lista){const im=new T.InstancedMesh(geo,m,lista.length);lista.forEach((q,i)=>im.setMatrixAt(i,q));im.castShadow=im.receiveShadow=true;return im}
const mtx=(pos,quat,s)=>new T.Matrix4().compose(pos,quat,s instanceof T.Vector3?s:new T.Vector3(s,s,s));
const paraY=(v)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
function tubo(pts,r,m,seg=16){const c=new T.CatmullRomCurve3(pts);const x=new T.Mesh(new T.TubeGeometry(c,seg,r,8),m);x.castShadow=x.receiveShadow=true;return x}
function cabelo(ap,G){
  const [tom,corte,cor]=ap;if(corte==='careca'||corte==='raspado')return;const m=mat({color:CAB[cor],roughness:cor==='preto'?.62:.5,envMapIntensity:.7,sheen:.6,sheenRoughness:.5,sheenColor:new T.Color(CAB[cor]).lerp(new T.Color('#fff'),.18)});
  const bola=new T.IcosahedronGeometry(1,1);const L=[];
  const cachos=(n,alt,tam,mask=couro)=>{for(const d of espalhar(n,mask)){const nn=normal(...d);const p=sup(...d);const h=typeof alt==='function'?alt(...d):alt;const camadas=Math.max(1,Math.ceil(h/.07));for(let k=0;k<camadas;k++){const q=p.clone().addScaledVector(nn,(k+.4)/camadas*h);q.x+=(rnd()-.5)*.03;q.y+=(rnd()-.5)*.03;L.push(mtx(q,new T.Quaternion(),tam*(.75+.5*rnd())))}}};
  // fios penteados
  const fios=(n,comp,pente,r=.011,mask=couro,cola=0)=>{const cone=new T.CylinderGeometry(.35,1,1,5,3);cone.translate(0,.5,0);const F=[];for(const d of espalhar(n,mask)){const nn=normal(...d);let q=sup(...d);let v=pente(...d,nn);const c=(typeof comp==='function'?comp(...d):comp)*(.8+.4*rnd());const K=c>.6?14:5;for(let k=0;k<K;k++){const w=pente(q.x,q.y,q.z,nn,k/K);v=v.clone().lerp(w,.4);const nq=new T.Vector3(q.x/.69,q.y,q.z/.85),dist=nq.length();if(cola&&dist<1.25&&q.y>-.15){nq.normalize();const dt=v.dot(nq);v.addScaledVector(nq,-dt+cola*(1.13-dist))}v.normalize();F.push(mtx(q,paraY(v),new T.Vector3(r*(1.25-k/K*.8),c/K*1.25,r*(1.25-k/K*.8))));q=q.clone().addScaledVector(v,c/K);const rr=Math.hypot(q.x/.83,q.y/1.03,q.z/.94);if(rr<1)q.multiplyScalar(1/rr)}}const mm=m.clone();mm.vertexColors=false;const im=instancias(cone,mm,F);const c0=new T.Color(CAB[cor]);let lum=1;for(let i=0;i<F.length;i++){if(i%5===0)lum=.72+.62*rnd();im.setColorAt(i,new T.Color(lum,lum,lum))}G.add(im)};
  if(corte==='curto'){if(tom>2)cachos(30000,.022,.0100);else fios(16000,(x,y,z)=>.05+.13*ss(.25,.75,y),(x,y,z,nn)=>{const c=Math.max(ss(.3,.85,y),ss(.25,.6,z)*ss(.38,.5,y));return new T.Vector3(x*.4+.35*c+.25*Math.sin(x*21+z*13),-.9+1.0*c,-.45+.55*c+.25*Math.sin(x*17)).addScaledVector(nn,.22+.45*c)},.0095)}
  if(corte==='black')cachos(9000,(x,y,z)=>.04+.20*ss(.0,.8,y)+.05*ss(.3,-.5,z),.024);
  if(corte==='blackao')cachos(3000,(x,y,z)=>.16+.34*ss(-.2,.7,y),.05);
  if(corte==='coque'||corte==='trancas'){if(corte==='trancas')cachos(2500,.02,.018)}
  if(L.length)G.add(instancias(bola,m,L));
  if(corte==='twists'||corte==='dreads'){
    for(const d of espalhar(corte==='twists'?420:330,couro)){const nn=normal(...d),p=sup(...d);const comp=corte==='twists'?.13+.09*rnd():(d[1]>.45&&d[2]>.2?.35:.55+.35*rnd());const pts=[p];let q=p.clone(),v=nn.clone();if(corte==='dreads'){v.multiplyScalar(.55);v.y-=d[1]>.6?.1:.55;v.x+=d[0]*.5;if(d[2]>.3)v.x+=Math.sign(d[0]||1)*.55;v.normalize()}const passos=corte==='twists'?4:9;for(let k=0;k<passos;k++){v.y-=corte==='twists'?.08:.55;v.x+=(rnd()-.5)*.35+0;v.z+=(rnd()-.5)*.3-(corte==='dreads'&&d[2]>.2?.10:0);v.normalize();q=q.clone().addScaledVector(v,comp/passos);const rr=Math.hypot(q.x/.90,q.y/1.05,q.z/.98);if(rr<1&&q.y>-.7)q.multiplyScalar(1/rr);pts.push(q)}G.add(tubo(pts,corte==='twists'?.038:.041,m,12))}}
  if(corte==='trancas'){for(let i=-5;i<=5;i++){const a=i/5*.68;const cont=[];for(let k=0;k<=46;k++){const u=k/46;const ph=T.MathUtils.lerp(1.02,-1.75,u);const x0=Math.sin(a)*(.55+.45*Math.cos(ph*.55));const y0=Math.cos(ph)*Math.cos(a*.6),z0=Math.sin(ph)*Math.cos(a*.5);const l=Math.hypot(x0,y0,z0);const d=[x0/l,y0/l,z0/l];if(couro(...d)<.5&&d[2]>0)continue;const p=sup(...d).addScaledVector(normal(...d),.025);cont.push(mtx(p,new T.Quaternion(),new T.Vector3(.047+.008*(k%2),.036,.047)))}G.add(instancias(new T.SphereGeometry(1,10,8),m,cont));
      const fim=[Math.sin(a)*.72,-.18,-.68];const q=[];for(let k=0;k<16;k++)q.push(mtx(new T.Vector3(fim[0]*(1.02+.012*k),-.12-.052*k,fim[2]*(1.0-.01*k)),new T.Quaternion(),new T.Vector3(.045,.036,.045)));G.add(instancias(new T.SphereGeometry(1,10,8),m,q))}
    for(const s of [-1,1])for(let j=0;j<2;j++){const q=[];for(let k=0;k<20;k++)q.push(mtx(new T.Vector3(s*(.80+.045*Math.sin(k/6)+j*.05),.12-.052*k,.0-.17*j),new T.Quaternion(),new T.Vector3(.046,.036,.046)));G.add(instancias(new T.SphereGeometry(1,10,8),m,q))}}
  if(corte==='topete')fios(11000,(x,y,z)=>y>.4?(z>.35?.34:.26):.11,(x,y,z,nn,k=0)=>y>.42||z>.5?new T.Vector3(.75+.12*Math.sin(x*13),z>.35?.62-1.0*k:.05,z>.35?-.10-.55*k:-.75).addScaledVector(nn,z>.35?.38-.3*k:.12):new T.Vector3(x*.35,-.75,-.75).addScaledVector(nn,.15),.012);
  if(corte==='ondas')fios(15000,(x,y,z)=>y>.3?.30:.20,(x,y,z,nn,k=0)=>new T.Vector3(x*.9+.8*Math.sin(y*19+x*7+k*7),(y>.5?.1:-.7)+.6*Math.cos(x*17+z*9+k*6),z*.7+.7*Math.sin(x*15+y*8+k*6)).addScaledVector(nn,.35),.013,couro,1.6);
  if(corte==='longo')fios(9000,(x,y,z)=>1.05+.6*y,(x,y,z,nn,k=0)=>y>.35?new T.Vector3((x>.10?1:-1)*.95,-.35,-.28):new T.Vector3((x>0?1:-1)*(y>-.2?.12:.02),-1,-.10),.013,couro,2.2);
  if(corte==='coque'){fios(16000,.26,(x,y,z,nn)=>new T.Vector3(-x*1.1,1.02-y,-.18-z).normalize().addScaledVector(nn,.05),.0085,couro,.9);const F=[];const cone=new T.TorusGeometry(1,.16,6,20);for(let i=0;i<60;i++)F.push(mtx(new T.Vector3(0,1.08,-.18),new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6)),.19+.05*rnd()));G.add(instancias(cone,m,F))}
}
function pelosBarba(ap,G){const [tom,,cor,barba]=ap;if(barba==='-'||barba==='rala')return;const m=mat({color:CAB[cor],roughness:.75,envMapIntensity:.55,sheen:.4,sheenColor:new T.Color('#8a7060')});const L=[];const longo=barba==='barbao',tipo=longo?'cheia':barba,crespo=tom>3;
  const cone=new T.CylinderGeometry(.3,1,1,4,1);cone.translate(0,.5,0);
  for(const d of espalhar(longo?12000:tipo==='cheia'?32000:10000,(x,y,z)=>barbaM(x+(rnd()-.5)*.03,y+(rnd()-.5)*.03,z,tipo))){const p=sup(...d),nn=nCampo(p,.02);const cheio=ss(-.25,-.75,d[1]);const h=longo?.06+.32*ss(-.35,-.85,d[1]):.012+.018*cheio;
    if(crespo){const K=longo?6:2;for(let k=0;k<K;k++){const q=p.clone().addScaledVector(nn,(k+rnd()*.8)/K*h);if(longo)q.y-=(k+.4)/K*h*.6;L.push(mtx(q,new T.Quaternion(),(longo?.019:.0115)*(.7+.6*rnd())))}}
    else{const v=nn.clone().multiplyScalar(.55).add(new T.Vector3((rnd()-.5)*.5-d[0]*.2,-1,(rnd()-.5)*.4));L.push(mtx(p.clone().addScaledVector(nn,.002),paraY(v),new T.Vector3(.0075,h*1.7+.03,.0075)))}}
  G.add(instancias(crespo?new T.IcosahedronGeometry(1,0):cone,m,L))}
export function cabeca(ap,extra={}){sd=12345;F={...PADRAO,...extra};const G=new T.Group();const [tom,corte,cor,barba,ac]=ap;const f=malhaCabeca(ap);f.castShadow=f.receiveShadow=true;G.add(f);const pele=pelemat({color:PELE[tom]}),palp=pelemat({color:PELE[tom].clone().multiplyScalar(.86)});
  const ri=F.expr==='sorri',br=F.expr==='bravo';
  for(const s of [-1,1]){
    const R=.150*F.olho,o=new T.Group();o.position.set(s*OLHO[0],OLHO[1],OLHO[2]);G.add(o);
    const bola=new T.Mesh(new T.SphereGeometry(R,48,36),mat({color:tom?'#efe9e2':'#efe5d8',roughness:.12,clearcoat:1,clearcoatRoughness:.03}));o.add(bola);
    if(tom){const claro=F.iris||(tom<3&&cor==='loiro'?'#5b7f93':'#4a2815');const gz=new T.Group();const cal=(r,a,m)=>{const q=new T.Mesh(new T.SphereGeometry(r,44,20,0,6.2832,0,a),m);q.rotation.x=Math.PI/2;gz.add(q)};
      cal(R*1.006,.50,mat({color:'#160b06',roughness:.12,clearcoat:1}));cal(R*1.012,.43,mat({color:claro,roughness:.12,clearcoat:1}));cal(R*1.018,.21,mat({color:'#040202',roughness:.08,clearcoat:1}));gz.rotation.y=-.22;gz.rotation.x=.02;o.add(gz);
      const luz=new T.Mesh(new T.SphereGeometry(R*.085,14,10),new T.MeshBasicMaterial({color:'#ffffff'}));const a=new T.Vector3(-.40,.30,1).normalize().multiplyScalar(R*1.02);luz.position.copy(a);o.add(luz)}
    // pálpebras amendoadas; t vai de -1 (nariz) a 1 (orelha)
    const alto=(t)=>(br?.30:ri?.36:.42)*Math.pow(Math.max(0,1-Math.abs(t)**2.3),.75)+(br?.16*t:.05*t)+.02,baixo=(t)=>-(ri?.22:.34)*Math.pow(Math.max(0,1-Math.abs(t)**2.1),.8)+.05*t+.0;
    const lado=(cima)=>grade(60,22,(u,v)=>{const t=u*2-1,az=s*t*1.18;const b=cima?alto(t):baixo(t);const fim=cima?1.45:-1.30;let el,r;if(v<.10){el=b;r=R*(1.0+.115*v/.10)}else{const w=(v-.10)/.90;el=b+(fim-b)*w;r=R*(cima?1.115+.05*Math.sin(Math.min(1,w*3)*3.14):1.10-.24*w)}return [r*Math.cos(el)*Math.sin(az),r*Math.sin(el),r*Math.cos(el)*Math.cos(az)]},palp);
    const infra=lado(false);infra.material=pele;o.add(lado(true),infra);
    if(tom){const p=[];for(let k=0;k<=30;k++){const t=k/15-1,az=s*t*1.16,el=alto(t)-.01,r=R*1.115;p.push(new T.Vector3(r*Math.cos(el)*Math.sin(az),r*Math.sin(el),r*Math.cos(el)*Math.cos(az)))}o.add(tubo(p,R*(F.cilios?.075:.042),mat({color:'#130b08',roughness:.6}),60))}
    o.traverse(x=>{if(x.isMesh)x.castShadow=x.receiveShadow=true});
    // sobrancelha em fios
    const fio=new T.CylinderGeometry(.25,1,1,5,1);fio.translate(0,.5,0);const S=[];const n=Math.round(420*F.sob);for(let k=0;k<n;k++){const t=rnd();const esp=(.036*F.sob)*(1-.6*t)*(t<.10?.75:1);const x=.105+t*.37;const arco=.250+.052*Math.sin(Math.min(1,t*1.3)*Math.PI*.62)-.060*ss(.62,1,t)+(br?.17:F.ang)*(t-.42)+(ri?.03:0);const y=arco+(rnd()-.5)*2*esp;const p=sup(s*x,y,.80-.38*t*t);const nn=nCampo(p,.02);const v=new T.Vector3(s*(.9),.42-.85*t+(rnd()-.5)*.3,-.45*t).addScaledVector(nn,.22);S.push(mtx(p.addScaledVector(nn,.004),paraY(v),new T.Vector3(.0065,.065+.03*rnd(),.0065)))}
    const cs=new T.Color(CAB[cor]).lerp(new T.Color('#140c08'),cor==='loiro'?.45:.25);if(tom)G.add(instancias(fio,mat({color:cs,roughness:.65}),S));
    // orelha: contorno, dobra de fora, concha e lóbulo
    const or=grade(72,26,(u,v)=>{const a=u*Math.PI*2,egg=1+.16*Math.sin(a);const rx=.125*egg*(Math.sin(a)<0?1-.22*Math.abs(Math.sin(a)):1),ry=.215;const h=.055*g(v,.86,.10)*(Math.sin(a)<-.75?.6:1)+.030*g(v,.56,.09)*(Math.cos(a)<.35?1:0)-.045*g(v,.18,.22)-(v>.93?(v-.93)*1.1:0);return [v*rx*Math.cos(a),v*ry*Math.sin(a),h]},pele);
    const eg=new T.Group();eg.add(or);eg.scale.set(s*1.22,1.22,1.22);eg.position.set(s*(.715*(.5+.5*F.larg)+.05),-.03,-.02);eg.rotation.set(0,s*.95,s*-.08);G.add(eg);
    const tr=new T.Mesh(new T.SphereGeometry(.045,16,12),pele);tr.position.set(s*(.70*(.5+.5*F.larg)+.01),-.05,.09);tr.scale.set(.7,1.1,.9);G.add(tr)}
  if(ri){const L=bocaL();const d=grade(70,8,(u,v)=>{const x=(u*2-1)*L*.80;const dente=Math.abs(Math.sin((x/L)*Math.PI*4.5));return [x,curva(x)+.058-.082*v*(.35+.65*Math.sqrt(Math.max(0,1-(x/L)**2))),zBoca(x)-.040-.010*(1-Math.min(1,dente*4))]},mat({color:'#f6f1e8',roughness:.2,clearcoat:.8}));G.add(d)}
  cabelo(ap,G);pelosBarba(ap,G);
  if(/^#/.test(ac||'')){const pts=[];for(let k=0;k<=12;k++){const u=k/12*2-1;pts.push(new T.Vector2(1.055+.035*Math.sqrt(1-u*u*.98),u*.105))}const fx=new T.Mesh(new T.LatheGeometry(pts,80),mat({color:ac,roughness:.9,sheen:.8}));const alto=corte==='black'||corte==='blackao'||corte==='twists'?1.03:1;fx.scale.set(.752*alto,1,.858*alto);fx.position.set(0,.47,0);fx.rotation.x=-.13;fx.castShadow=fx.receiveShadow=true;G.add(fx)}
  if(ac==='oculos'){const m=mat({color:'#151515',roughness:.3});for(const s of [-1,1]){const a=new T.Mesh(new T.TorusGeometry(.2,.026,10,40),m);a.scale.y=.82;a.position.set(s*.262,.07,.85);G.add(a);const v=new T.Mesh(new T.CircleGeometry(.19,30),new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.13,roughness:.05}));v.scale.y=.82;v.position.copy(a.position);G.add(v);G.add(tubo([new T.Vector3(s*.46,.09,.84),new T.Vector3(s*.74,.10,.5),new T.Vector3(s*.82,.09,0)],.024,m))}G.add(tubo([new T.Vector3(-.07,.09,.87),new T.Vector3(.07,.09,.87)],.026,m))}
  return G}
// ---- cena ----
const cena=new T.Scene();cena.environment=env;const key=new T.DirectionalLight('#fff3e2',2.6);key.position.set(-3.5,7,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.012;Object.assign(key.shadow.camera,{left:-2.5,right:2.5,top:4.5,bottom:-1});cena.add(key,key.target);key.target.position.set(0,2,0);const rim=new T.DirectionalLight('#cfe0ff',2.2);rim.position.set(4,4,-5);cena.add(rim);
const giro=new T.Group();cena.add(giro);
const out=document.createElement('canvas');out.width=320;out.height=480;const cx=out.getContext('2d');cx.imageSmoothingQuality='high';
function limpa(){giro.traverse(o=>{o.geometry?.dispose()});giro.clear()}
// ---- corpo de atleta, driblando ----
function membro(pts,raio,m,n=80,k=30){const c=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'centripetal'),fr=c.computeFrenetFrames(n),P=[];for(let i=0;i<=n;i++)P.push(c.getPointAt(i/n));
  return grade(k,n,(u,v)=>{const i=Math.round(v*n),a=u*Math.PI*2,q=P[i].clone(),R=raio(v);q.addScaledVector(fr.normals[i],Math.cos(a)*R).addScaledVector(fr.binormals[i],Math.sin(a)*R);return [q.x,q.y,q.z]},m)}
const pontas=(r0,v)=>r0*(v<.08?Math.sqrt(Math.max(.0001,1-(1-v/.08)**2)):v>.88?Math.sqrt(Math.max(.0004,1-((v-.88)/.12)**2)):1);
function mao(G,m,p,d,n,abre=1,lado=1,cur=.25){ // p pulso, d direção dos dedos, n costas da mão
  d=new T.Vector3(...d).normalize();n=new T.Vector3(...n);n.addScaledVector(d,-n.dot(d)).normalize();const w=d.clone().cross(n).multiplyScalar(lado);p=new T.Vector3(...p);
  const at=(a,b,c)=>{const q=p.clone().addScaledVector(d,a).addScaledVector(w,b).addScaledVector(n,c);return [q.x,q.y,q.z]};
  const pal=new T.Mesh(new T.SphereGeometry(1,28,20),m);pal.matrixAutoUpdate=false;pal.matrix.makeBasis(w.clone().multiplyScalar(.092),d.clone().multiplyScalar(.125),n.clone().multiplyScalar(.048)).setPosition(...at(.10,0,0));pal.castShadow=pal.receiveShadow=true;G.add(pal);
  for(let f=0;f<4;f++){const b=(f-1.5)*.044,x=b*(1+abre*1.3),l=[.17,.195,.185,.145][f];G.add(membro([at(.15,b,.004),at(.15+l*.45,(b+x)/2,.012),at(.15+l*.8,x,-cur*.10),at(.15+l,x*1.05,-cur*.26)],v=>pontas(.0265-.005*v,v),m,24,14))}
  G.add(membro([at(.03,-.06,0),at(.09,-.125,-.01),at(.155,-.16-.02*abre,-.03),at(.19,-.165-.03*abre,-.05)],v=>pontas(.031-.006*v,v),m,24,14))}
function tronco(fem){const f=fem?.88:1;return (x0,y,z)=>{const x=Math.abs(x0);let d=ell(x,y,z,0,1.45,0,.335*f,.46,.235);d=smin(d,ell(x,y,z,0,1.92,-.01,.45*f,.36,.275),.16);
  d=smin(d,ell(x,y,z,.18,1.97,.17,.20,.155,fem?.15:.125),.10);d=smin(d,cps(x,y,z,.06,2.42,-.05,.42*f,2.20,-.03,.115,.115),.14);d=smin(d,bol(x,y,z,.52*f,2.13,-.01,fem?.135:.168),.12);
  d=smin(d,cps(x,y,z,0,2.15,-.03,0,2.70,.05,.150*f,.142*f),.10);return smax(d,-(cps(x,y,z,.03,2.30,.17,.25,2.33,.12,.012,.01)-.004),.05)}}
function cores(tom,time,fem,masc){const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');const X=v=>1024+v*1500,Y=v=>2048-(v-1.0)*1180; // x em ±.68, y de 1.0 a 2.73
  const pele='#'+PELE[tom].getHexString();if(!masc){x.fillStyle=pele;x.fillRect(0,0,2048,2048)}const f=fem?.88:1;
  const forma=()=>{x.beginPath();x.moveTo(X(-.70),Y(.98));x.lineTo(X(-.70),Y(1.80));x.lineTo(X(-.475*f),Y(1.86));x.bezierCurveTo(X(-.37*f),Y(1.98),X(-.35*f),Y(2.15),X(-.345*f),Y(2.50));x.lineTo(X(-.215*f),Y(2.50));x.bezierCurveTo(X(-.20*f),Y(2.25),X(-.10),Y(2.10),X(0),Y(1.97));x.bezierCurveTo(X(.10),Y(2.10),X(.20*f),Y(2.25),X(.215*f),Y(2.50));x.lineTo(X(.345*f),Y(2.50));x.bezierCurveTo(X(.35*f),Y(2.15),X(.37*f),Y(1.98),X(.475*f),Y(1.86));x.lineTo(X(.70),Y(1.80));x.lineTo(X(.70),Y(.98));x.closePath()};
  forma();x.save();x.clip();x.fillStyle=time[0];x.fillRect(0,0,2048,2048);
  // faixas laterais
  for(const s of [-1,1]){x.fillStyle=time[1];x.fillRect(X(s*.375*f)-(s<0?170:0),0,170,2048);x.fillStyle=time[2];x.fillRect(X(s*.375*f)-(s<0?0:14),0,14,2048)}
  x.lineJoin='round';forma();x.lineWidth=118;x.strokeStyle=time[1];x.stroke();forma();x.lineWidth=62;x.strokeStyle=time[2];x.stroke();forma();x.lineWidth=34;x.strokeStyle=time[1];x.stroke();x.restore();
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t}
function tenis(G,p,d,time){d=new T.Vector3(...d).normalize();const g=new T.Group();g.position.set(...p);g.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(new T.Vector3(),d.clone().negate(),new T.Vector3(0,1,0)));g.scale.setScalar(1.22);G.add(g);
  const A=mat({color:time[3],roughness:.38,clearcoat:.4}),B=mat({color:'#f6f3ee',roughness:.45}),C=mat({color:'#15110f',roughness:.55}),D=mat({color:time[1],roughness:.45});B.userData.nada=C.userData.nada=true;
  const F=(x,y,z)=>{let q=ell(x,y,z,0,.02,-.03,.088,.10,.13);q=smin(q,ell(x,y,z,0,-.035,.13,.088,.062,.155),.07);q=smin(q,cps(x,y,z,0,.02,-.03,0,.17,-.05,.088,.084),.05);return smax(q,-(y+.085),.02)};
  const N=110,M=90;const q=grade(N,M,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,x=Math.sin(b)*Math.sin(a),y=Math.cos(b),z=Math.sin(b)*Math.cos(a);let t=.6;const oz=.03;for(let i=0;i<40;i++){const h=F(x*t,y*t,z*t+oz);if(h<.001)break;t-=h*.8}return [x*t,y*t,z*t+oz]},A);g.add(q);
  // cores: bico e calcanhar
  const po=q.geometry.attributes.position,co=[];const a=A.color.clone(),b=B.color.clone(),c0=D.color.clone(),w=new T.Color();for(let i=0;i<po.count;i++){const x=po.getX(i),y=po.getY(i),z=po.getZ(i);w.copy(a);if(z>.185||y<-.050)w.copy(b);if(z<-.09&&y<.10)w.copy(c0);if(y>.155)w.copy(c0);co.push(w.r,w.g,w.b)}q.geometry.setAttribute('color',new T.Float32BufferAttribute(co,3));A.color.set('#fff');A.vertexColors=true;q.userData.po=1;
  const sola=new T.Mesh(new T.CapsuleGeometry(.092,.235,10,32),B);sola.rotation.x=Math.PI/2;sola.scale.set(1.04,1.04,.36);sola.position.set(0,-.090,.065);const s2=sola.clone();s2.material=C;s2.position.y=-.112;s2.scale.set(1.03,1.03,.22);g.add(sola,s2);
  for(let i=0;i<5;i++){const z=.155-.045*i,y=.022+.028*i;g.add(tubo([new T.Vector3(-.05,y-.012,z),new T.Vector3(0,y+.016,z+.006),new T.Vector3(.05,y-.012,z)],.0095,B,10))}
  g.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true})}
function bola(){const G=new T.Group();const m=mat({color:'#c4581f',roughness:.62});const e=new T.Mesh(new T.SphereGeometry(.25,64,48),m);G.add(e);const k=mat({color:'#1b100a',roughness:.7});const an=(rx,ry,R=.2505,z=0)=>{const t=new T.Mesh(new T.TorusGeometry(Math.sqrt(R*R-z*z),.0055,8,90),k);const g=new T.Group();t.position.z=z;g.add(t);g.rotation.set(rx,ry,0);G.add(g)};an(0,0);an(0,Math.PI/2);an(Math.PI/2,0,.2505,.13);an(Math.PI/2,0,.2505,-.13);G.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});return G}
// Cada braço: ombro, cotovelo, pulso, direção dos dedos, costas da mão, dedos abertos, dedos dobrados.
// Cada perna: joelho, tornozelo, ponta do pé. x cresce para fora do corpo.
const POSES={
  trofeu:{be:[[.55,2.26,.02],[.70,2.86,.10],[.42,3.50,.14],[-.12,.9,.05],[.9,.1,-.2],.3,.7],bd:[[.55,2.26,.02],[.70,2.86,.10],[.42,3.50,.14],[-.12,.9,.05],[.9,.1,-.2],.3,.7],pe:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]],pd:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]]},
  festa:{be:[[.57,2.24,.02],[.80,2.56,.10],[.70,3.06,.16],[-.02,.9,.15],[0,.1,-1],.3,1.3],bd:[[.57,2.24,.02],[.80,2.56,.10],[.70,3.06,.16],[-.02,.9,.15],[0,.1,-1],.3,1.3],pe:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]],pd:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]]},
  drible:{bola:1,be:[[.58,2.10,0],[.92,1.64,.08],[1.13,1.35,.44],[.25,-.10,.55],[0,1,.25],1,.55],bd:[[.58,2.10,0],[.88,1.62,-.06],[.74,1.33,.34],[-.25,-.35,.6],[.75,.45,.35],.4,.9],pe:[[.37,.56,.38],[.33,-.16,.10],[.30,-.04,1]],pd:[[.31,.46,.05],[.50,-.08,-.36],[.42,-.5,1]]},
  parado:{be:[[.58,2.08,.02],[.84,1.62,-.02],[.70,1.50,.46],[-.2,.12,.9],[.3,.9,.1],.8,.5],bd:[[.58,2.08,.02],[.84,1.62,-.02],[.70,1.50,.46],[-.2,.12,.9],[.3,.9,.1],.8,.5],pe:[[.33,.50,.26],[.36,-.16,.02],[.25,-.04,1]],pd:[[.33,.50,.26],[.36,-.16,.02],[.25,-.04,1]]},
  corre1:{be:[[.56,2.08,.08],[.72,1.68,.42],[.55,1.98,.78],[-.1,.7,.45],[.7,0,.5],.2,1.2],bd:[[.56,2.08,-.08],[.76,1.72,-.42],[.72,1.38,-.12],[-.1,-.4,.8],[.9,.1,0],.2,1.2],pe:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]],pd:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]]},
  corre2:{be:[[.56,2.08,-.08],[.76,1.72,-.42],[.72,1.38,-.12],[-.1,-.4,.8],[.9,.1,0],.2,1.2],bd:[[.56,2.08,.08],[.72,1.68,.42],[.55,1.98,.78],[-.1,.7,.45],[.7,0,.5],.2,1.2],pe:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]],pd:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]]},
  chuta:{be:[[.56,2.24,.04],[.72,2.66,.30],[.42,3.12,.56],[-.05,.9,.35],[.3,.2,-.9],.8,.3],bd:[[.56,2.24,.04],[.70,2.70,.26],[.30,3.30,.46],[-.08,.75,.75],[.1,.6,-.8],.7,.7],pe:[[.24,.48,.16],[.25,-.12,-.10],[.06,-.62,1]],pd:[[.24,.50,.12],[.25,-.10,-.18],[.06,-.62,1]]},
  defende:{be:[[.60,2.20,.02],[.98,2.42,.10],[1.10,2.96,.26],[.12,.95,.1],[0,.1,-1],1.1,.2],bd:[[.60,2.20,.02],[.98,2.36,.10],[1.12,2.88,.28],[.12,.95,.1],[0,.1,-1],1.1,.2],pe:[[.46,.52,.32],[.58,-.16,.02],[.4,-.04,1]],pd:[[.46,.52,.32],[.58,-.16,.02],[.4,-.04,1]]}};
export function atleta(tom,time,fem,pose,masc){const G=new T.Group(),P=pelemat({color:PELE[tom]}),fi=fem?.84:1;const pano=mat({color:time[3],roughness:.82,side:T.DoubleSide});
  const f=tronco(fem),tx=cores(tom,time,fem,masc),pos=[],uv=[],idx=[];const N=260,M=220,cy=1.88;
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2-Math.PI,b=j/M*Math.PI;const x=Math.sin(b)*Math.sin(a),y=Math.cos(b),z=Math.sin(b)*Math.cos(a);let t=1.0;for(let k=0;k<50;k++){const h=f(x*t,cy+y*t,z*t);if(h<.0008)break;t-=h*.8}
    let X=x*t,Y=cy+y*t,Z=z*t;const ax=Math.abs(X)/(fem?.88:1);const roupa=ss(1.90,1.80,Y)+(Y>=1.80&&ax<.38&&ax>.19+0?1:0)+(Y>1.8&&ax<=.2&&Y<1.97+ax*1.9?1:0);if(roupa>0){const k=Math.min(1,roupa);const v=.014+.012*ss(1.8,1.3,Y)*(1+Math.sin(X*26+Y*15)+.7*Math.sin(X*11-Y*31+Z*9));X+=x*v*k;Z+=z*v*k}
    pos.push(X,Y,Z);uv.push(.5+X*1500/2048,(Y-1.0)*1180/2048);if(i<N&&j<M){const p=j*(N+1)+i,q=p+N+1;idx.push(p,q,p+1,q,q+1,p+1)}}
  const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(pos,3));g0.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g0.setIndex(idx);g0.computeVertexNormals();const tr=new T.Mesh(g0,mat({map:tx,roughness:.62,side:T.DoubleSide}));tr.castShadow=tr.receiveShadow=true;const cima=new T.Group();cima.add(tr);
  // braços: ombro, bíceps, antebraço, pulso
  const rb=v=>fi*(v<.07?.165*Math.sqrt(Math.max(.0001,1-(1-v/.07)**2)):.165-.045*ss(.07,.22,v)+.022*g(v,.31,.075)-.030*ss(.36,.50,v)+.024*g(v,.62,.08)-.036*ss(.64,.97,v));
  const w=fem?.88:1,q=POSES[pose];
  for(const s of [-1,1]){const [om,co,pu,dd,nn,abre,cur]=s<0?q.be:q.bd,L=(p,x=w)=>[s*p[0]*x,p[1],p[2]];
    const a=[.46,2.17,-.01],m=(p,k,t)=>p.map((v,i)=>v+(k[i]-v)*t);
    const c=new T.CatmullRomCurve3([a,om,m(om,co,.55),co,m(co,pu,.5),pu].map(p=>new T.Vector3(...L(p))),false,'centripetal');
    cima.add(membro([a,om,m(om,co,.55),co,m(co,pu,.5),pu].map(p=>L(p)),rb,P));mao(cima,P,L(pu),[s*dd[0],dd[1],dd[2]],[s*nn[0],nn[1],nn[2]],abre,-s,cur);
    if(s>0)cima.add(membro([c.getPointAt(.84).toArray(),c.getPointAt(.89).toArray(),c.getPointAt(.95).toArray()],v=>.112*fi,mat({color:time[1],roughness:.9,side:T.DoubleSide}),12,30))}
  G.add(cima);
  if(q.bola){const bl=bola();bl.position.set(-1.22*w,1.02,.62);bl.rotation.set(.5,.4,.3);G.add(bl)}
  // quadril, calção e pernas
  const qd=new T.Mesh(new T.SphereGeometry(1,40,30),pano);qd.scale.set(.362*w,.26,.285);qd.position.set(0,1.13,0);qd.castShadow=qd.receiveShadow=true;G.add(qd);
  const pernas=[q.pe,q.pd].map((l,i)=>{const s=i?1:-1,[jo,to]=l,a=[.17,1.17,.01],m=(p,k,t)=>p.map((v,n)=>v+(k[n]-v)*t);return [a,m(a,jo,.5),jo,m(jo,to,.5),to].map(p=>[s*p[0],p[1],p[2]])});
  const pes=[q.pe,q.pd].map((l,i)=>{const s=i?1:-1,[jo,to,d]=l,u=new T.Vector3(to[0]-jo[0],to[1]-jo[1],to[2]-jo[2]).normalize();return [[s*(to[0]+u.x*.06),to[1]+u.y*.06,to[2]+u.z*.06],[s*d[0],d[1],d[2]]]});
  const rp=v=>fi*(.180-.056*ss(.15,.48,v)+.012*g(v,.50,.04)+.026*g(v,.66,.08)-.068*ss(.68,.97,v));
  const faixa=document.createElement('canvas');faixa.width=8;faixa.height=512;{const x=faixa.getContext('2d');x.fillStyle=time[3];x.fillRect(0,0,8,512);x.fillStyle=time[1];x.fillRect(0,0,8,70);x.fillStyle=time[2];x.fillRect(0,22,8,22)}const tf=new T.CanvasTexture(faixa);tf.colorSpace=T.SRGBColorSpace;
  pernas.forEach((p,i)=>{G.add(membro(p,rp,P));
    const c=new T.CatmullRomCurve3(p.map(q=>new T.Vector3(...q)),false,'centripetal');const pt=[];for(let k=0;k<=8;k++)pt.push(c.getPointAt(k/8*.47).toArray());const n=60,m=48;const sh=membro(pt,v=>fi*(.215+.052*ss(.0,1,v)),pano.clone(),n,m);
    const a=sh.geometry.attributes.position,u=[];for(let j=0;j<=n;j++)for(let k=0;k<=m;k++){const id=j*(m+1)+k,an=k/m*Math.PI*2,e=pt.length?1:1;const q=new T.Vector3().fromBufferAttribute(a,id),ce=c.getPointAt(j/n*.47);const o=.055*ss(.15,1,j/n)*Math.sin(an*5+j*.02+i*2)*.5;q.add(q.clone().sub(ce).multiplyScalar(o*3));a.setXYZ(id,q.x,q.y,q.z);u.push(k/m,j/n)}sh.geometry.setAttribute('uv',new T.Float32BufferAttribute(u,2));sh.geometry.computeVertexNormals();sh.material.color.set('#fff');sh.material.map=tf;G.add(sh);
    const fim=c.getPointAt(.86).toArray(),f2=c.getPointAt(1).toArray();G.add(membro([fim,f2],v=>.084*fi+.004,mat({color:'#f6f3ee',roughness:.9}),14,30));tenis(G,...pes[i],time)});
  G.userData.cima=cima;return G}

// ---- fotos ----
// O jogo pinta o uniforme: aqui ele sai branco, e a máscara diz qual cor vai em cada parte.
// Vermelho: camisa. Preto: calção e tênis. Verde: detalhe. Azul: filete. Transparente: não pinta.
const VIRADA={frente:.30,lado:.88};
const DE_FRENTE=['drible','festa','trofeu'];
const POSICAO=[0,3.06,.13],TAM=.545;
function mirar(){cam.fov=14.6;cam.position.set(-.05,2.1,17.2);cam.lookAt(-.05,1.66,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();key.position.set(-3.5,6,6.5)}
function foto(alto=480,q=.86){out.height=alto;cx.imageSmoothingQuality='high';re.render(cena,cam);cx.clearRect(0,0,320,480);cx.drawImage(re.domElement,0,0,320,480);return out.toDataURL('image/webp',q)}
const porCabeca=(c)=>{c.scale.set(TAM*.96,TAM*1.04,TAM);c.position.set(...POSICAO);c.rotation.set(.03,-.10,.05)};
export function fazCabeca(ap,extra){limpa();mirar();const c=cabeca(ap,extra);porCabeca(c);giro.add(c);return Object.fromEntries(Object.entries(VIRADA).map(([v,a])=>{giro.rotation.y=a;return [v,foto(230)]}))}
export function fazCorpo(tom,fem,pose){limpa();mirar();const b=atleta(tom,['#fff','#fff','#fff','#fff'],fem,pose);
  const s=new T.Mesh(new T.SphereGeometry(.78,30,20),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.castShadow=true;s.scale.set(TAM*.95,TAM*1.15,TAM);s.position.set(...POSICAO);b.add(s);
  giro.add(b);giro.rotation.y=VIRADA[DE_FRENTE.includes(pose)?'frente':'lado'];return foto()}
export function fazMascara(fem,pose){limpa();mirar();const b=atleta(0,['#f00','#0f0','#00f','#000'],fem,pose,true);const tm=re.toneMapping;re.toneMapping=T.NoToneMapping;
  b.traverse(o=>{if(!o.isMesh)return;const a=o.material,h=a.color.getHex(),puro=[0xff0000,0x00ff00,0x0000ff,0].includes(h);const n={transparent:true,blending:T.NoBlending,side:a.side,toneMapped:false};
    if(o.userData.po){const cor=o.geometry.attributes.color,k=[];for(let i=0;i<cor.count;i++)k.push(cor.getX(i),cor.getY(i),cor.getZ(i),cor.getX(i)>.5?0:1);for(let i=0;i<cor.count;i++)if(k[i*4+3]===0)k[i*4]=k[i*4+1]=k[i*4+2]=0;o.geometry.setAttribute('color',new T.Float32BufferAttribute(k,4));o.material=new T.MeshBasicMaterial({...n,vertexColors:true})}
    else if(a.map)o.material=new T.MeshBasicMaterial({...n,map:a.map});
    else if(puro&&!a.userData.nada)o.material=new T.MeshBasicMaterial({...n,color:a.color});
    else o.material=new T.MeshBasicMaterial({...n,color:0,opacity:0})});
  giro.add(b);giro.rotation.y=VIRADA[DE_FRENTE.includes(pose)?'frente':'lado'];const d=foto(480,1);re.toneMapping=tm;return d}
// Onde fica o peito na imagem: centro e os vetores "para o lado" e "para cima".
export function peito(vista){mirar();giro.rotation.y=VIRADA[vista];giro.updateMatrixWorld();const p=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyMatrix4(giro.matrixWorld).project(cam);return [(v.x+1)*160,(1-v.y)*240]};return [p(0,1.62,.27),p(.2,1.62,.24),p(0,1.82,.27)]}
window.fig={fazCabeca,fazCorpo,fazMascara,peito,poses:Object.keys(POSES)};
