// Gera as estatuetas em 3D (three.js). Só é usado por gerar.js; o jogo usa as imagens prontas.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const LARG=400,ALT=600;
const re=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(LARG*2,ALT*2);re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=.86;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.setClearColor(0,0);
const pm=new T.PMREMGenerator(re);const env=pm.fromScene(new RoomEnvironment(),.04).texture;
const cam=new T.PerspectiveCamera(17.2,LARG/ALT,1,60);cam.position.set(0,2.45,17.2);cam.lookAt(0,2.33,0);
// ruído e sorteio repetível
let sd=1;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const g=(x,c,w)=>Math.exp(-((x-c)**2)/(2*w*w));const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const PELE=['#d9cbbb','#d99c79','#c4875f','#a26c4b','#7d4a2e','#54331f','#38221a'].map(c=>new T.Color(c));
const CAB={preto:'#0d0a09',castanho:'#43281a',loiro:'#c4954a',ruivo:'#8f4a24',grisalho:'#6d655f',platinado:'#d9cba6',mel:'#7a4c26',cru:'#cdbba8'};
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
  d=smin(d,ell(x,y,z,0,-.59,.22,.50*F.mand,.36*F.queixo,.50),.22);
  d=smin(d,bol(x,y,z,.45*F.mand,-.52,.07,.152-.05*F.fem),.28);
  d=smin(d,ell(x,y,z,0,-.60-.27*F.queixo,.56,.215*F.mand,.125,.16),.24);                       // queixo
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
// Penteado: o corte e os detalhes de cada pessoa. Vem escrito depois do corte em bonecos.js
// (d0 a d3: degradê nas laterais, e1/e2: entradas, bico, alto, cheio, baixo, fina, solta, presa, esq, ondas)
// e o que não estiver escrito é sorteado pelo nome, sempre igual.
let H={},corBarba='preto';
function penteado(ap){const [corte,...q]=ap[1].split(' '),tem=(x)=>q.includes(x);let k=(F.semente||7)%2147483647||7;const so=()=>{k=(k*16807)%2147483647;return k/2147483647};so();so();
  const r=[so(),so(),so(),so(),so(),so(),so()],livre=['blackao','ondas','longo','coque','trancas','dreads','careca'].includes(corte);
  const d=tem('d0')?0:tem('d1')?1:tem('d2')?2:tem('d3')?3:livre||F.fem?0:Math.floor(r[0]*3.2);
  H={corte,s:tem('esq')?-1:r[1]<.5?1:-1,degrade:d,linha:.475+.055*r[2]+(tem('testa')?.09:0),ent:tem('e2')?.20:tem('e1')?.10:(F.fem?0:.045*r[3]),bico:tem('bico')?.07:.02*r[4],
    vol:(tem('cheio')?1.35:tem('baixo')&&corte!=='coque'?.55:.75+.5*r[5]),alto:tem('alto'),fina:tem('fina')||(!tem('grossa')&&r[6]<.4),cauda:tem('solta')?1:tem('presa')?0:r[5]<.45?0:.3+.7*r[4],baixo:tem('baixo')||(corte==='coque'&&r[4]<.4),ondas:tem('ondas'),crespo:tem('crespo')}}
const limite=(x,y,z)=>{const a=Math.abs(x),testa=H.linha+H.ent*g(a,.42,.16)-H.bico*g(x,0,.09);if(z>.45)return testa;const lat=z>.05?.12+(z-.05)*(testa-.12)/.40:-.18+Math.max(0,z)*.5;return Math.max(lat,a>.8&&z>-.1&&z<.25?.16:-1)};
const couro=(x,y,z)=>{const l=limite(x,y,z);return ss(l-.022,l+.022,y)};
// quanto cabelo existe ali: 1 é cheio, perto de 0 é o degradê raspado
const cheio=(x,y,z)=>{const d=H.degrade;if(!d)return 1;const [a,b]=[[],[-.10,.46],[.16,.68],[.36,.82]][d];return Math.max(ss(a,b,y),ss(.42,.60,z)*ss(.30,.55,y)*ss(.66,.36,Math.abs(x)))};
const TIPO=(b)=>['rala','curta','barbao'].includes(b)?'cheia':b;
const barbaM=(dx,dy,dz,t)=>{if(dz<-.05)return 0;const k=Math.abs(dx)/Math.max(.2,dz),L=bocaL();
  // posição aproximada na face
  const X=dz>.35?Math.abs(dx/dz)*.86:.6,Y=dz>.35?dy/dz*.86:dy;
  const yc=curva(Math.min(X,L)),ri=F.expr==='sorri';const fora=(X/(L*1.02))**2+((Y-yc+.005)/(ri?.165:.128))**2>1;
  const bigode=X<L+.065&&Y<-.325-.55*X*X*(ri?.2:1)&&Y>yc+(ri?.125:.078)&&X>.008;
  const mosca=X<.055&&Y<yc-.12&&Y>yc-.24;
  if(t==='bigode')return bigode?1:0;
  if(t==='cavanhaque')return bigode||mosca||(X<.21&&Y<yc-.19&&Y>-1.20)||(fora&&Y<-.36&&((X/(L+.085))**2+((Y-yc+.10)/.40)**2<1))?1:0;
  const topo=dz>.35?-.52+.33*ss(.30,.70,X):-.16+.33*ss(.35,.08,dz);
  return bigode||(fora&&Y<topo&&(X>L+.02||Y<yc-.15||mosca))?1:0};
const mat=(o)=>new T.MeshPhysicalMaterial({roughness:.55,envMapIntensity:.55,...o});
function malhaCabeca(ap){
  const [tom,corte,cor,barba]=ap;const N=360,M=290;const pos=[],col=[],nor=[],idx=[];
  const base=PELE[tom],cab=new T.Color(CAB[cor]),cabB=new T.Color(CAB[corBarba]),labio=base.clone().lerp(new T.Color(tom>3?'#6d2f2a':'#b04a44'),tom?.5:.15),c=new T.Color(),sangue=new T.Color('#c23a24');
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
    if(H.corte!=='careca'){let k=0;for(let t=0;t<4;t++)k+=couro(x+tr(.018),y+tr(.018),z)/4;const de=cheio(x,y,z);c.lerp(cab,k*(H.corte==='raspado'?.25+.45*de:H.corte==='trancas'?.62:H.corte==='curto'?(.10+.72*de)*(.72+.28*ss(0,.16,y-limite(x,y,z))):.12+.80*de))}
    if(barba!=='-'){let k=0;const al=barba==='rala'?.12:barba==='curta'?.085:.06;for(let t=0;t<8;t++)k+=barbaM(x+tr(al),y+tr(al),z,TIPO(barba))/8;c.lerp(cabB,k*(barba==='rala'?.26+.14*rnd():barba==='curta'?.55+.22*rnd():.80+.14*rnd()))}
    {const v=ruido(p.x*9,p.y*9,p.z*9)-.5,po=ruido(p.x*70,p.y*70,p.z*70)-.5;c.multiplyScalar(1+(tom?.10:0)*v+.07*po+.03*(rnd()-.5));if(tom)c.r*=1+.05*(ruido(p.x*5+3,p.y*5,p.z*5)-.5)}
    col.push(c.r,c.g,c.b);if(i<N&&j<M){const a=j*(N+1)+i,b=a+N+1;idx.push(a,b,a+1,b,b+1,a+1)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.setIndex(idx);
  return new T.Mesh(geo,pelemat({vertexColors:true,color:'#ffffff'}));
}
// pele: brilho macio e um pouco de luz avermelhada atravessando
const pelemat=(o)=>mat({roughness:.66,sheen:.16,sheenRoughness:.5,sheenColor:new T.Color('#c8643c'),envMapIntensity:.50,side:T.DoubleSide,...o});
function grade(nu,nv,f,m){const pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){pos.push(...f(i/nu,j/nv));if(i<nu&&j<nv){const a=j*(nu+1)+i,b=a+nu+1;idx.push(a,b,a+1,b,b+1,a+1)}}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();const x=new T.Mesh(q,m);x.castShadow=x.receiveShadow=true;return x}
function espalhar(n,mask){const out=[];let t=0;while(out.length<n&&t++<n*40){const y=1-2*rnd(),a=rnd()*6.2832,s=Math.sqrt(1-y*y);const x=s*Math.sin(a),z=s*Math.cos(a);if(mask(x,y,z)>.5+.0*rnd())out.push([x,y,z])}return out}
function instancias(geo,m,lista){const im=new T.InstancedMesh(geo,m,lista.length);lista.forEach((q,i)=>im.setMatrixAt(i,q));im.castShadow=im.receiveShadow=true;return im}
const mtx=(pos,quat,s)=>new T.Matrix4().compose(pos,quat,s instanceof T.Vector3?s:new T.Vector3(s,s,s));
const paraY=(v)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
function tubo(pts,r,m,seg=16){const c=new T.CatmullRomCurve3(pts);const x=new T.Mesh(new T.TubeGeometry(c,seg,r,8),m);x.castShadow=x.receiveShadow=true;return x}
// ruído macio, para os volumes não ficarem lisos demais
const sorteio3=(a,b,c)=>{let h=Math.imul(a,374761393)^Math.imul(b,668265263)^Math.imul(c,1274126177);h=Math.imul(h^(h>>>13),1103515245);return ((h^(h>>>16))>>>0)/4294967296};
const ruido=(x,y,z)=>{const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-a),v=f(y-b),w=f(z-c),m=(p,q,t)=>p+(q-p)*t,n=(i,j,k)=>sorteio3(a+i,b+j,c+k);return m(m(m(n(0,0,0),n(1,0,0),u),m(n(0,1,0),n(1,1,0),u),v),m(m(n(0,0,1),n(1,0,1),u),m(n(0,1,1),n(1,1,1),u),v),w)};
// Volume contínuo sobre a pele: alt(d) diz a altura e fio(d,p) devolve de 0 a 1 o desenho dos fios.
function casca(G,cor,{alt,fio,pele,relevo=.012,desce=0,N=430,M=340}){const pos=[],col=[],idx=[],id=new Int32Array((N+1)*(M+1)).fill(-1),c=new T.Color(cor);
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const u=i/N*2*Math.PI-Math.PI,th=u-.40*Math.sin(u),ph=j/M*Math.PI,x=Math.sin(ph)*Math.sin(th),y=Math.cos(ph),z=Math.sin(ph)*Math.cos(th);const h=alt(x,y,z);if(h<=0)continue;
    const p=sup(x,y,z),n=nCampo(p,.05),f=fio([x,y,z],p),e=Math.min(1,h/.03);p.addScaledVector(n,h-.006+relevo*(f-.5)*e);p.y-=desce*Math.max(0,h-.05);id[j*(N+1)+i]=pos.length/3;pos.push(p.x,p.y,p.z);const l=.55+.80*f,b=.030*f*f;let R=c.r*l+b,V=c.g*l+b*.92,B=c.b*l+b*.85;if(pele){const t=.80*(1-ss(.002,pele[1],h))*(.5+f);R+=(pele[0].r-R)*t;V+=(pele[0].g-V)*t;B+=(pele[0].b-B)*t}col.push(R,V,B)}
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=id[j*(N+1)+i],b=id[(j+1)*(N+1)+i],d=id[j*(N+1)+i+1],e=id[(j+1)*(N+1)+i+1];if(a>=0&&b>=0&&d>=0)idx.push(a,b,d);if(b>=0&&e>=0&&d>=0)idx.push(b,e,d)}
  if(!idx.length)return;const g0=new T.BufferGeometry();g0.setAttribute('position',new T.Float32BufferAttribute(pos,3));g0.setAttribute('color',new T.Float32BufferAttribute(col,3));g0.setIndex(idx);g0.computeVertexNormals();
  const q=new T.Mesh(g0,mat({color:'#fff',vertexColors:true,roughness:.62,envMapIntensity:.55,sheen:.3,sheenRoughness:.5,sheenColor:c.clone().lerp(new T.Color('#fff'),.10),side:T.DoubleSide}));q.castShadow=q.receiveShadow=true;G.add(q)}
// fios ao longo de uma direção: a coordenada "atraves" muda rápido e a "longo" devagar
const riscos=(atraves,longo,k=1)=>.62*ruido(atraves*34*k,longo*3.2,1.7)+.38*ruido(atraves*78*k,longo*6,9.1);
const crespinho=(p,k=1)=>.55*ruido(p.x*38*k,p.y*38*k,p.z*38*k)+.45*ruido(p.x*80*k,p.y*80*k,p.z*80*k);
function cabelo(ap,G){
  const [tom,,cor,,ac]=ap,{corte,s}=H;if(corte==='careca')return;
  const base=new T.Color(CAB[cor]);
  const m=mat({color:base,roughness:.58,envMapIntensity:.6,sheen:.35,sheenRoughness:.45,sheenColor:base.clone().lerp(new T.Color('#fff'),.12)});
  const mv=m.clone();mv.vertexColors=true;mv.color.set('#fff');mv.side=T.DoubleSide;
  const faixa=/^#/.test(ac||'');
  // embaixo da faixa o cabelo fica amassado
  const aperta=(q)=>{if(!faixa)return q;const yb=.47+q.z*.13;if(Math.abs(q.y-yb)<.15){const e=Math.hypot(q.x/.752,q.z/.858);if(e>1)q.x/=e,q.z/=e}return q};
  const bolinhas=[],esfera=new T.IcosahedronGeometry(1,1);
  // cabelo crespo: camadas de bolinhas, mais baixas onde o degradê começa
  const crespo=(n,alt,tam,sobe)=>{for(const d of espalhar(n,couro)){const de=cheio(...d);if(de<.10)continue;const nn=normal(...d),p=sup(...d),h=alt(...d)*de,c=Math.max(1,Math.ceil(h/(tam*2.4)));for(let k=0;k<c;k++){const q=p.clone().addScaledVector(nn,(k+.4)/c*h);q.x+=(rnd()-.5)*tam;q.y+=(rnd()-.5)*tam+(sobe?sobe(...d,p)*(k+1)/c:0);bolinhas.push(mtx(aperta(q),new T.Quaternion(),tam*(.7+.6*rnd())*(.5+.5*de)))}}};
  // tubos afinando na ponta, todos numa malha só
  const pos=[],col=[],idx=[],LADOS=6;
  const fita=(P,raio,plano,lum)=>{const n=P.length-1,i0=pos.length/3,w=new T.Vector3(),b=new T.Vector3(),t=new T.Vector3();
    for(let k=0;k<=n;k++){t.copy(P[Math.min(n,k+1)]).sub(P[Math.max(0,k-1)]).normalize();b.set(P[k].x/.55,P[k].y/1.0,P[k].z/.72).normalize();w.crossVectors(b,t).normalize();b.crossVectors(t,w).normalize();const u=k/n,r=raio(u);
      for(let a=0;a<LADOS;a++){const g0=a/LADOS*6.2832,x=Math.cos(g0)*r,y=Math.sin(g0)*r*plano;pos.push(P[k].x+w.x*x+b.x*y,P[k].y+w.y*x+b.y*y,P[k].z+w.z*x+b.z*y);const l=lum*(.80+.35*u),br=.005*lum*lum;col.push(base.r*l+br,base.g*l+br*.92,base.b*l+br*.85);
        if(k<n){const A=i0+k*LADOS+a,B=i0+k*LADOS+(a+1)%LADOS;idx.push(A,B,A+LADOS,B,B+LADOS,A+LADOS)}}}};
  const mechas=(n,o)=>{const K=o.K||9;for(const d of espalhar(n,couro)){const de=cheio(...d);if(de<.15)continue;const nn=normal(...d);let q=sup(...d).addScaledVector(nn,-.012);const P=[q.clone()],L=o.comp(...d)*(.75+.5*rnd())*(.30+.70*de),alt=(o.alt?o.alt(...d):.03)*(.75+.5*rnd())*de,f=ruido(d[0]*2.5,d[1]*2.5+3,d[2]*2.5)*9,j=(ruido(d[0]*3+9,d[1]*3,d[2]*3+5)-.5)*(o.solto??.5)*1.6+(rnd()-.5)*.10,lum=.80+.40*rnd();
      for(let k=1;k<=K;k++){const u=k/K,v=o.dir(d,u,nn,q).normalize(),w=new T.Vector3().crossVectors(nn,v).normalize();v.addScaledVector(w,j+(o.onda||0)*Math.cos(f+u*(o.giro||7))).normalize();const solto=o.gruda===0||(o.cai&&q.y<.10);if(!solto){const nq=nCampo(q,.08),dt=v.dot(nq);v.addScaledVector(nq,-dt*(o.gruda||.85)).normalize()}q=q.clone().addScaledVector(v,L/K);
        const quer=.010+alt*Math.sin(Math.PI*Math.min(1,.15+u*.75)),dist=campo(q.x,q.y,q.z);if(q.y>-.9&&(dist<quer||(!solto&&dist<.5)))q.addScaledVector(nCampo(q,.05),(quer-dist)*(dist<quer?1:.6));P.push(aperta(q))}
      const r=o.r*(.7+.6*rnd())*(.55+.45*de);fita(P,u=>r*(u<.35?.65+u:1)*Math.sqrt(Math.max(.012,1-Math.max(0,u-.25)/.75*(o.ponta??1))),o.plano||.5,lum)}};
  const lados=(x,y,z,nn)=>new T.Vector3(x*.15,-.85,-.55).addScaledVector(nn,.10);
  const v3=(x,y,z)=>new T.Vector3(x,y,z),V=H.vol;
  const topo=(y,z)=>y>.47||(z>.45&&y>.3);
  const area=(x,y,z)=>{const l=limite(x,y,z);return ss(l-.01,l+.09,y)*Math.max(0,cheio(x,y,z)-.10)/.90};
  if(corte==='raspado')casca(G,base,{relevo:.004,alt:(x,y,z)=>area(x,y,z)*.013,fio:(d,p)=>crespinho(p,1.4)});
  if(corte==='curto'){const cr=tom>2||H.crespo;casca(G,base,{pele:[PELE[tom],cr?.034:.026],relevo:cr?.012:.020,alt:(x,y,z)=>(cr?area(x,y,z)*(.35+.65*ss(0,.22,y-limite(x,y,z))):area(x,y,z))*(cr?.026+.075*(V-.35)*ss(.30,.85,y):.030+.11*V*ss(.35,.80,y)),
    fio:([x,y,z],p)=>cr?crespinho(p):y>.55||z>.4?riscos(x+s*.35*z+.06*Math.sin(z*7),z):riscos(z+.25*y,y)})}
  if(corte==='black')crespo(9000,(x,y,z)=>H.alto?.07+.04*V+.05*ss(.3,.7,y):.05+.21*V*ss(-.05,.75,y)+.05*ss(.3,-.5,z),.026,H.alto?(x,y,z,p)=>ss(.30,.62,y)*Math.max(0,1.10+.16*V-p.y)*.85:0);
  if(corte==='blackao')crespo(3400,(x,y,z)=>.16+.34*V*ss(-.2,.7,y),.050);
  // cachos: molinhas soltas
  if(corte==='cachos'){crespo(9000,(x,y)=>.02+.05*ss(.2,.7,y),.022);
    for(const d of espalhar(520,couro)){const de=cheio(...d);if(de<.25)continue;const nn=normal(...d),e=nn.clone();e.y+=d[1]>.45?.15:-.55;if(d[2]>.35)e.z+=.35;e.x+=(rnd()-.5)*.5;e.normalize();const a=new T.Vector3().crossVectors(e,v3(.3,.8,.5)).normalize(),b=new T.Vector3().crossVectors(e,a),p=sup(...d),L=(.15+.17*V*ss(.0,.7,d[1]))*(.7+.6*rnd())*(.4+.6*de),R=.040+.018*rnd(),f=rnd()*6.28,P=[];
      for(let k=0;k<=15;k++){const u=k/15,an=f+u*9,q=p.clone().addScaledVector(e,u*L).addScaledVector(a,Math.cos(an)*R*Math.min(1,u*4)).addScaledVector(b,Math.sin(an)*R*Math.min(1,u*4));q.y-=u*u*L*.75;const dd=campo(q.x,q.y,q.z);if(dd<.015)q.addScaledVector(nn,.015-dd);P.push(aperta(q))}
      fita(P,u=>.029*Math.sqrt(1-u*u*.75),1,.80+.45*rnd())}}
  if(corte==='topete'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.03+.07*V*ss(.40,.80,y)*ss(-.6,.6,z)),fio:([x,y,z],p)=>riscos(x+.3*s*z,z)});mechas(900,{comp:(x,y,z)=>topo(y,z)?.42+.16*V*ss(.0,.6,z):.16,r:.050,plano:.40,alt:(x,y,z)=>topo(y,z)?.07+.17*V*ss(-.3,.6,z):.012,solto:.5,dir:([x,y,z],u,nn)=>!topo(y,z)?lados(x,y,z,nn):v3(s*(.35+.25*u)+x*.2,z>.3?.9-1.4*u:.1,-1)})}
  if(corte==='lado'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.03+.05*V*ss(.40,.80,y)),fio:([x,y,z],p)=>riscos(z+.2*x,x)});mechas(1000,{comp:(x,y,z)=>topo(y,z)?.44+.10*V:.16,r:.046,plano:.38,alt:(x,y,z)=>topo(y,z)?.055+.10*V*ss(.5,-.2,x*s):.012,solto:.4,dir:([x,y,z],u,nn)=>!topo(y,z)?lados(x,y,z,nn):x*s<.34?v3(-s*.9,.3-.4*u,-.35-.35*u):v3(s*.6,-.5,-.6)})}
  if(corte==='franja'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.03+.05*V*ss(.40,.80,y)),fio:([x,y,z],p)=>riscos(x+.2*s*z,z)});mechas(1000,{comp:(x,y,z)=>topo(y,z)?.34+.10*V:.14,r:.046,plano:.40,alt:(x,y,z)=>topo(y,z)?.05+.06*V:.012,solto:.5,onda:H.ondas?.55:0,dir:([x,y,z],u,nn)=>!topo(y,z)?lados(x,y,z,nn):v3(s*.30+x*.35,-.25*u,1)})}
  if(corte==='tras'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.03+.05*V*ss(.40,.80,y)),fio:([x,y,z],p)=>riscos(x,z)});mechas(1100,{K:11,comp:(x,y,z)=>topo(y,z)?.55+.10*V:.30,r:.044,plano:.38,alt:(x,y,z)=>topo(y,z)?.05+.11*V*ss(-.1,.6,z):.018,solto:.35,onda:H.ondas?.45:0,dir:([x,y,z],u,nn)=>topo(y,z)?v3(x*.35+s*.12,z>.3?.5-.8*u:0,-1):v3(x*.1,-.35,-.95)})}
  if(corte==='espetado'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.03+.05*V*ss(.40,.80,y)),fio:([x,y,z],p)=>riscos(x+.2*s*z,z)});mechas(620,{comp:(x,y,z)=>topo(y,z)?.20+.12*V:.12,r:.055,plano:.6,solto:.5,gruda:0,dir:([x,y,z],u,nn)=>topo(y,z)?v3(x*.5+s*.25*u,.8-.3*u,.35+.45*u).addScaledVector(nn,.5):lados(x,y,z,nn)})}
  if(corte==='ondas'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.05+.05*V*ss(.0,.80,y)),fio:([x,y,z],p)=>riscos(x+.2*s*z,z)});mechas(900,{K:13,comp:(x,y,z)=>topo(y,z)?.52+.12*V:.36+.10*V,r:.050,plano:.42,alt:(x,y,z)=>.06+.10*V*ss(0,.7,y),solto:.4,onda:.62,giro:8,dir:([x,y,z],u,nn,q)=>topo(y,z)?v3(x*1.2+s*.55,-.15-.4*u,z>.3?-.25:-.3):v3(x*.2,-.95,-.45)})}
  if(corte==='longo'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.04),fio:([x,y,z],p)=>riscos(z,x)});mechas(1300,{cai:1,K:18,comp:(x,y)=>1.15+.55*Math.max(0,y)+.15*V,r:.046,plano:.40,alt:(x,y)=>.05+.02*V,solto:.15,onda:.14,giro:9,ponta:.8,dir:([x,y,z],u,nn,q)=>q.y>.15?v3((x>.08*s?1:-1)*1.0,-.55,-.30):v3(Math.sign(q.x)*.05,-1,q.z>.2?-.35:-.02)})}
  if(corte==='coque'){casca(G,base,{relevo:.02,alt:(x,y,z)=>area(x,y,z)*(.022),fio:([x,y,z],p)=>riscos(Math.atan2(x,z)*.8,y)});mechas(1500,{K:10,comp:()=>.55,r:.034,plano:.35,alt:()=>.018,solto:.12,ponta:.3,dir:([x,y,z],u,nn,q)=>v3(-q.x*1.1,(H.baixo?.25:1.02)-q.y,-(H.baixo?.95:.42)-q.z)});
    const c=H.baixo?v3(0,.18,-1.06):v3(0,1.10,-.30);for(let i=0;i<46;i++){const e=new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6)),P=[];const R=.15+.05*rnd();for(let k=0;k<=12;k++){const a=k/12*4.6;P.push(v3(Math.cos(a)*R,Math.sin(a)*R,(rnd()-.5)*.012).applyQuaternion(e).add(c))}fita(P,()=>.030,.6,.75+.55*rnd())}
    for(let k=0;k<10;k++){const a=k/10*6.283;bolinhas.push(mtx(c.clone().lerp(v3(0,.5,-.2),.28).add(v3(Math.cos(a)*.11,0,Math.sin(a)*.11)),new T.Quaternion(),.035))}}
  // twists: rolinhos curtos; dreads: compridos, caindo para os lados
  if(corte==='twists'||corte==='dreads'){const tw=corte==='twists',R=tw?.040:.043;crespo(5000,()=>.015,.02);
    for(const d of espalhar(tw?400:330,couro)){const de=cheio(...d);if(de<(tw?.45:.2))continue;const nn=normal(...d),lum=.75+.5*rnd();let q=sup(...d),v=nn.clone();const P=[q.clone()],frente=d[2]>.25&&d[1]>.4;
      const L=tw?(.17+.15*V)*(.7+.6*rnd())*(.5+.5*de):(frente?.38:.55+.30*V)*(.8+.4*rnd());const K=tw?6:12;
      if(tw){v.y+=.25;v.x+=(rnd()-.5)*.7;v.z+=(rnd()-.5)*.6+(frente?.35:0);v.normalize()}else{const l=Math.sign(d[0]+.12*s*(rnd()-.3))||1;v.multiplyScalar(.7);v.x+=l*(frente?.95:.4);v.z-=frente?.15:0;v.normalize()}
      for(let k=1;k<=K;k++){v.y-=tw?.42*k/K+.10:.34;v.x+=(rnd()-.5)*.22;v.z+=(rnd()-.5)*.22;v.normalize();q=q.clone().addScaledVector(v,L/K);const dd=campo(q.x,q.y,q.z),quer=.045;if(dd<quer&&q.y>-.9)q.addScaledVector(nCampo(q,.03),quer-dd);P.push(aperta(q))}
      const fase=rnd()*6;fita(P,u=>R*(1+.14*Math.sin(fase+u*(tw?16:34)))*(u>.9?.75:1),1,lum)}}
  // tranças rente à cabeça, com o couro aparecendo entre elas
  if(corte==='trancas'){const F2=[],n=H.fina?7:5,larg=H.fina?.036:.046;
    for(let i=-n;i<=n;i++){const a=(i+(n%2?0:.5))/n*1.0;let ult=null;for(let k=0;k<=70;k++){const u=k/70,ph=T.MathUtils.lerp(1.10,-1.72,u);const lat=Math.sin(a)*(1-.35*ss(.45,1,u));const x0=lat*.98,y0=Math.cos(ph)*Math.sqrt(1-lat*lat*.9),z0=Math.sin(ph)*Math.sqrt(1-lat*lat*.9);const l=Math.hypot(x0,y0,z0),d=[x0/l,y0/l,z0/l];if(couro(...d)<.5)continue;const p=sup(...d).addScaledVector(normal(...d),.020);if(ult&&p.distanceTo(ult)<.040)continue;ult=p.clone();const lado=k%2?1:-1;p.x+=lado*larg*.28;F2.push(mtx(aperta(p),new T.Quaternion().setFromEuler(new T.Euler(0,0,lado*.5)),v3(larg,larg*.62,larg)))}
      const comp=H.cauda;if(comp>0&&ult){let q=ult.clone();const N=Math.round(4+comp*16);for(let k=1;k<=N;k++){q=q.clone().add(v3(Math.sin(a)*.012,-.050,k<3?-.035:.004));F2.push(mtx(q,new T.Quaternion().setFromEuler(new T.Euler(0,0,k%2?.5:-.5)),v3(larg*.95,larg*.66,larg*.95)))}}}
    G.add(instancias(new T.SphereGeometry(1,12,9),m,F2))}
  if(bolinhas.length)G.add(instancias(esfera,m,bolinhas));
  if(pos.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setAttribute('color',new T.Float32BufferAttribute(col,3));q.setIndex(idx);q.computeVertexNormals();const x=new T.Mesh(q,mv);x.castShadow=x.receiveShadow=true;G.add(x)}
}
function pelosBarba(ap,G){const [tom,,,barba]=ap,cor=corBarba;if(['-','rala','curta'].includes(barba))return;const longo=barba==='barbao',tipo=TIPO(barba),crespo=tom>3;
  // a borda é uma média da região em volta, para a barba nascer da pele aos poucos
  const V=[[0,0],[.05,0],[-.05,0],[0,.05],[0,-.05],[.035,.035],[-.035,.035],[.035,-.035],[-.035,-.035]];
  const borda=(x,y,z)=>{let k=0;for(const [a,b] of V)k+=barbaM(x+a,y+b,z,tipo);return k/9};
  casca(G,CAB[cor],{pele:[PELE[tom],longo?.04:.017],relevo:longo?.045:.012,desce:longo?.9:.35,alt:(x,y,z)=>{if(y>.15||z<-.1)return 0;const k=borda(x,y,z);if(k<=.06)return 0;const e=ss(.06,.85,k),q=ss(-.35,-.85,y);return e*(longo?.05+.42*q:tipo==='cheia'?.017+.045*q:.018+.024*q)},
    fio:([x,y,z],p)=>crespo?.6*crespinho(p,longo?.55:.9)+.4*riscos(Math.atan2(x,z)*.8+.05*Math.sin(y*14),y):riscos(Math.atan2(x,z)*.8+.05*Math.sin(y*11+x*5),y)})}
export function cabeca(ap,extra={}){{const [b,c]=String(ap[3]).split('/');ap=[...ap];ap[3]=b;corBarba=c||ap[2]}sd=12345;F={...PADRAO,...extra};penteado(ap);const G=new T.Group();const [tom,,cor,,ac]=ap,corte=H.corte;const f=malhaCabeca(ap);f.castShadow=f.receiveShadow=true;G.add(f);const pele=pelemat({color:PELE[tom]}),palp=pelemat({color:PELE[tom].clone().multiplyScalar(.86)});
  const ri=F.expr==='sorri',br=F.expr==='bravo';
  for(const s of [-1,1]){
    const R=.142*F.olho,o=new T.Group();o.position.set(s*OLHO[0],OLHO[1],OLHO[2]);G.add(o);
    const bola=new T.Mesh(new T.SphereGeometry(R,48,36),mat({color:tom?'#efe9e2':'#efe5d8',roughness:.12,clearcoat:1,clearcoatRoughness:.03}));o.add(bola);
    if(tom){const claro=F.iris||(tom<3&&cor==='loiro'?'#5b7f93':'#4a2815');const gz=new T.Group();const cal=(r,a,m)=>{const q=new T.Mesh(new T.SphereGeometry(r,44,20,0,6.2832,0,a),m);q.rotation.x=Math.PI/2;gz.add(q)};
      cal(R*1.006,.50,mat({color:'#160b06',roughness:.12,clearcoat:1}));cal(R*1.012,.43,mat({color:claro,roughness:.12,clearcoat:1}));cal(R*1.018,.21,mat({color:'#040202',roughness:.08,clearcoat:1}));gz.rotation.y=-.22;gz.rotation.x=.02;o.add(gz);
      const luz=new T.Mesh(new T.SphereGeometry(R*.085,14,10),new T.MeshBasicMaterial({color:'#ffffff'}));const a=new T.Vector3(-.40,.30,1).normalize().multiplyScalar(R*1.02);luz.position.copy(a);o.add(luz)}
    // pálpebras amendoadas; t vai de -1 (nariz) a 1 (orelha)
    const alto=(t)=>(br?.25:ri?.29:.34)*Math.pow(Math.max(0,1-Math.abs(t)**2.3),.75)+(br?.16*t:.05*t)+.02,baixo=(t)=>-(ri?.18:.27)*Math.pow(Math.max(0,1-Math.abs(t)**2.1),.8)+.05*t+.0;
    const lado=(cima)=>grade(60,22,(u,v)=>{const t=u*2-1,az=s*t*1.18;const b=cima?alto(t):baixo(t);const fim=cima?1.45:-1.30;let el,r;if(v<.10){el=b;r=R*(1.0+.115*v/.10)}else{const w=(v-.10)/.90;el=b+(fim-b)*w;r=R*(cima?1.115+.05*Math.sin(Math.min(1,w*3)*3.14):1.10-.24*w)}return [r*Math.cos(el)*Math.sin(az),r*Math.sin(el),r*Math.cos(el)*Math.cos(az)]},palp);
    const infra=lado(false);infra.material=pele;o.add(lado(true),infra);
    if(tom){const p=[];for(let k=0;k<=30;k++){const t=k/15-1,az=s*t*1.16,el=alto(t)-.01,r=R*1.115;p.push(new T.Vector3(r*Math.cos(el)*Math.sin(az),r*Math.sin(el),r*Math.cos(el)*Math.cos(az)))}o.add(tubo(p,R*(F.cilios?.075:.042),mat({color:'#130b08',roughness:.6}),60))}
    o.traverse(x=>{if(x.isMesh)x.castShadow=x.receiveShadow=true});
    // sobrancelha em fios
    const fio=new T.CylinderGeometry(.25,1,1,5,1);fio.translate(0,.5,0);const S=[];const n=Math.round(420*F.sob);for(let k=0;k<n;k++){const t=rnd();const esp=(.029*F.sob)*(1-.6*t)*(t<.10?.75:1);const x=.105+t*.37;const arco=.250+.052*Math.sin(Math.min(1,t*1.3)*Math.PI*.62)-.060*ss(.62,1,t)+(br?.17:F.ang)*(t-.42)+(ri?.03:0);const y=arco+(rnd()-.5)*2*esp;const p=sup(s*x,y,.80-.38*t*t);const nn=nCampo(p,.02);const v=new T.Vector3(s*(.9),.42-.85*t+(rnd()-.5)*.3,-.45*t).addScaledVector(nn,.22);S.push(mtx(p.addScaledVector(nn,.004),paraY(v),new T.Vector3(.0065,.065+.03*rnd(),.0065)))}
    const cs=new T.Color(CAB[corBarba]).lerp(new T.Color('#140c08'),cor==='loiro'?.45:.25);if(tom)G.add(instancias(fio,mat({color:cs,roughness:.65}),S));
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
  d=smin(d,cps(x,y,z,0,2.12,-.06,0,2.92,-.035,.200*f,.168*f),.13);return smax(d,-(cps(x,y,z,.03,2.30,.17,.25,2.33,.12,.012,.01)-.004),.05)}}
function cores(tom,time,fem,masc,costas){const [g1,g2,g3]=costas?[2.34,2.25,2.235]:[2.20,2.07,1.96]; // altura da gola
  const c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');const X=v=>1024+v*1500,Y=v=>2048-(v-1.0)*1180; // x em ±.68, y de 1.0 a 2.73
  const pele='#'+PELE[tom].getHexString();if(!masc){x.fillStyle=pele;x.fillRect(0,0,2048,2048)}const f=fem?.88:1;
  const forma=()=>{x.beginPath();x.moveTo(X(-.70),Y(.98));x.lineTo(X(-.70),Y(1.80));x.lineTo(X(-.475*f),Y(1.86));x.bezierCurveTo(X(-.395*f),Y(1.98),X(-.385*f),Y(2.15),X(-.385*f),Y(2.50));x.lineTo(X(-.262*f),Y(2.50));x.bezierCurveTo(X(-.25*f),Y(g1),X(-.12),Y(g2),X(0),Y(g3));x.bezierCurveTo(X(.12),Y(g2),X(.25*f),Y(g1),X(.262*f),Y(2.50));x.lineTo(X(.385*f),Y(2.50));x.bezierCurveTo(X(.385*f),Y(2.15),X(.395*f),Y(1.98),X(.475*f),Y(1.86));x.lineTo(X(.70),Y(1.80));x.lineTo(X(.70),Y(.98));x.closePath()};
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
  reto:{be:[[.46,2.02,-.01],[.46,1.51,-.01],[.46,1.0,-.01],[0,-1,0],[.6,0,-.8],.35,.8],bd:[[.46,2.02,-.01],[.46,1.51,-.01],[.46,1.0,-.01],[0,-1,0],[1,0,0],1.1,.15],pe:[[.17,.44,.01],[.17,-.26,.01],[.12,-.04,1]],pd:[[.17,.44,.01],[.17,-.26,.01],[.12,-.04,1]]},
  trofeu:{be:[[.55,2.26,.02],[.70,2.86,.10],[.42,3.50,.14],[-.12,.9,.05],[.9,.1,-.2],.3,.7],bd:[[.55,2.26,.02],[.70,2.86,.10],[.42,3.50,.14],[-.12,.9,.05],[.9,.1,-.2],.3,.7],pe:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]],pd:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]]},
  festa:{be:[[.57,2.24,.02],[.80,2.56,.10],[.70,3.06,.16],[-.02,.9,.15],[0,.1,-1],.3,1.3],bd:[[.57,2.24,.02],[.80,2.56,.10],[.70,3.06,.16],[-.02,.9,.15],[0,.1,-1],.3,1.3],pe:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]],pd:[[.26,.54,.10],[.32,-.16,.02],[.18,-.04,1]]},
  drible:{bola:1,be:[[.58,2.10,0],[.92,1.64,.08],[1.13,1.35,.44],[.25,-.10,.55],[0,1,.25],1,.55],bd:[[.58,2.10,0],[.88,1.62,-.06],[.74,1.33,.34],[-.25,-.35,.6],[.75,.45,.35],.4,.9],pe:[[.37,.56,.38],[.33,-.16,.10],[.30,-.04,1]],pd:[[.31,.46,.05],[.50,-.08,-.36],[.42,-.5,1]]},
  parado:{be:[[.58,2.08,.02],[.84,1.62,-.02],[.70,1.50,.46],[-.2,.12,.9],[.3,.9,.1],.8,.5],bd:[[.58,2.08,.02],[.84,1.62,-.02],[.70,1.50,.46],[-.2,.12,.9],[.3,.9,.1],.8,.5],pe:[[.33,.50,.26],[.36,-.16,.02],[.25,-.04,1]],pd:[[.33,.50,.26],[.36,-.16,.02],[.25,-.04,1]]},
  corre1:{be:[[.56,2.08,.08],[.72,1.68,.42],[.55,1.98,.78],[-.1,.7,.45],[.7,0,.5],.2,1.2],bd:[[.56,2.08,-.08],[.76,1.72,-.42],[.72,1.38,-.12],[-.1,-.4,.8],[.9,.1,0],.2,1.2],pe:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]],pd:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]]},
  corre2:{be:[[.56,2.08,-.08],[.76,1.72,-.42],[.72,1.38,-.12],[-.1,-.4,.8],[.9,.1,0],.2,1.2],bd:[[.56,2.08,.08],[.72,1.68,.42],[.55,1.98,.78],[-.1,.7,.45],[.7,0,.5],.2,1.2],pe:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]],pd:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]]},
  chuta:{be:[[.56,2.24,.04],[.72,2.66,.30],[.42,3.12,.56],[-.05,.9,.35],[.3,.2,-.9],.8,.3],bd:[[.56,2.24,.04],[.70,2.70,.26],[.30,3.30,.46],[-.08,.75,.75],[.1,.6,-.8],.7,.7],pe:[[.24,.48,.16],[.25,-.12,-.10],[.06,-.62,1]],pd:[[.24,.50,.12],[.25,-.10,-.18],[.06,-.62,1]]},
  dribla:{be:[[.58,2.10,.02],[.80,1.66,.22],[.60,1.44,.68],[0,-.25,.9],[0,1,.25],.9,.5],bd:[[.56,2.08,-.04],[.80,1.70,-.18],[.76,1.50,.24],[-.1,.1,.9],[.6,.7,0],.5,.8],pe:[[.33,.50,.30],[.36,-.16,.06],[.25,-.04,1]],pd:[[.33,.50,.20],[.38,-.14,-.14],[.25,-.04,1]]},
  dribla1:{be:[[.58,2.10,.02],[.80,1.66,.22],[.60,1.44,.68],[0,-.25,.9],[0,1,.25],.9,.5],bd:[[.56,2.08,-.04],[.80,1.70,-.18],[.76,1.50,.24],[-.1,.1,.9],[.6,.7,0],.5,.8],pe:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]],pd:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]]},
  dribla2:{be:[[.58,2.10,.02],[.80,1.66,.22],[.60,1.44,.68],[0,-.25,.9],[0,1,.25],.9,.5],bd:[[.56,2.08,-.04],[.80,1.70,-.18],[.76,1.50,.24],[-.1,.1,.9],[.6,.7,0],.5,.8],pe:[[.22,.92,.58],[.22,.26,.60],[0,.12,1]],pd:[[.24,.62,-.18],[.24,.22,-.82],[.05,-.9,-.30]]},
  bandeja:{be:[[.54,2.28,.06],[.62,2.76,.34],[.42,3.30,.62],[-.05,.9,.4],[.2,.5,-.8],.5,.5],bd:[[.56,2.10,.06],[.72,1.74,.40],[.50,2.06,.74],[-.1,.7,.5],[.7,0,.5],.3,1],pe:[[.22,.48,-.12],[.24,.02,-.56],[.04,-.8,.4]],pd:[[.22,.95,.62],[.22,.28,.58],[0,-.15,1]]},
  enterra:{be:[[.52,2.32,.02],[.66,2.88,.12],[.50,3.44,.40],[0,.6,.8],[0,.8,-.6],.6,.9],bd:[[.58,2.16,0],[.98,1.98,.10],[1.28,2.22,.30],[.5,.6,.3],[0,.6,-.8],.8,.4],pe:[[.32,.72,.44],[.30,.14,.04],[.05,-.8,.5]],pd:[[.36,.62,.08],[.36,.22,-.52],[.05,-.8,-.1]]},
  passa:{be:[[.54,2.12,.10],[.68,1.88,.50],[.30,2.02,.98],[-.05,.1,1],[.2,.9,-.1],.9,.1],bd:[[.54,2.12,.10],[.68,1.88,.50],[.30,2.02,.98],[-.05,.1,1],[.2,.9,-.1],.9,.1],pe:[[.28,.54,.42],[.30,-.14,.40],[.1,-.04,1]],pd:[[.28,.50,-.08],[.34,-.06,-.50],[.1,-.5,1]]},
  toco:{be:[[.54,2.32,.06],[.60,2.90,.24],[.46,3.48,.52],[0,.85,.5],[0,.4,-.9],1,.1],bd:[[.58,2.14,-.02],[.94,1.82,-.04],[1.14,1.52,.20],[.3,-.4,.7],[0,.8,.5],1,.2],pe:[[.28,.48,.20],[.30,-.06,-.14],[.1,-.75,.8]],pd:[[.32,.56,.02],[.36,.10,-.44],[.1,-.85,.4]]},
  comemora:{be:[[.57,2.22,.02],[.98,2.30,.04],[1.04,2.84,.16],[-.05,.9,.1],[0,.1,-1],0,1.3],bd:[[.57,2.12,0],[.94,1.76,.06],[.78,2.12,.44],[-.1,.9,.2],[.3,0,-1],0,1.3],pe:[[.40,.52,.28],[.48,-.16,.02],[.35,-.04,1]],pd:[[.40,.52,.20],[.48,-.16,-.06],[.35,-.04,1]]},
  defende:{be:[[.60,2.20,.02],[.98,2.42,.10],[1.10,2.96,.26],[.12,.95,.1],[0,.1,-1],1.1,.2],bd:[[.60,2.20,.02],[.98,2.36,.10],[1.12,2.88,.28],[.12,.95,.1],[0,.1,-1],1.1,.2],pe:[[.46,.52,.32],[.58,-.16,.02],[.4,-.04,1]],pd:[[.46,.52,.32],[.58,-.16,.02],[.4,-.04,1]]}};
export function atleta(tom,time,fem,pose,masc,costas){const G=new T.Group(),P=pelemat({color:PELE[tom]}),fi=fem?.84:1;const pano=mat({color:time[3],roughness:.82,side:T.DoubleSide});
  const f=tronco(fem),tx=cores(tom,time,fem,masc,costas),pos=[],uv=[],idx=[];const N=260,M=220,cy=1.88;
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const a=i/N*Math.PI*2-Math.PI,b=j/M*Math.PI;const x=Math.sin(b)*Math.sin(a),y=Math.cos(b),z=Math.sin(b)*Math.cos(a);let t=1.3;for(let k=0;k<60;k++){const h=f(x*t,cy+y*t,z*t);if(h<.0008)break;t-=h*.8}
    let X=x*t,Y=cy+y*t,Z=z*t;const ax=Math.abs(X)/(fem?.88:1);const roupa=ss(1.90,1.80,Y)+(Y>=1.80&&ax<.40&&ax>.25&&Y<2.45?1:0)+(Y>=1.80&&ax<=.25&&Y<(costas?2.235+ax*.3:1.97+ax*1.3)?1:0);if(roupa>0){const k=Math.min(1,roupa);const v=.014+.012*ss(1.8,1.3,Y)*(1+Math.sin(X*26+Y*15)+.7*Math.sin(X*11-Y*31+Z*9));X+=x*v*k;Z+=z*v*k}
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
const VIRADA={frente:.30,lado:.88},DE_COSTAS=2.62;
const DE_FRENTE=['drible','festa','trofeu'];
const POSICAO=[0,3.06,.13],TAM=.545;
function mirar(){cam.fov=14.6;cam.position.set(-.05,2.1,17.2);cam.lookAt(-.05,1.66,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();key.position.set(-3.5,6,6.5)}
function foto(alto=480,q=.86){out.height=alto;cx.imageSmoothingQuality='high';re.render(cena,cam);cx.clearRect(0,0,320,480);cx.drawImage(re.domElement,0,0,320,480);return out.toDataURL('image/webp',q)}
const porCabeca=(c)=>{c.scale.set(TAM*.96,TAM*1.04,TAM);c.position.set(...POSICAO);c.rotation.set(.03,-.10,.05)};
export function fazCabeca(ap,extra,vistas=['frente','lado']){limpa();mirar();const c=cabeca(ap,extra);porCabeca(c);giro.add(c);return Object.fromEntries(Object.entries(VIRADA).filter(([v])=>vistas.includes(v)).map(([v,a])=>{giro.rotation.y=a;return [v,foto(230)]}))}
export function fazCorpo(tom,fem,pose){limpa();mirar();const b=atleta(tom,['#fff','#fff','#fff','#fff'],fem,pose);
  const s=new T.Mesh(new T.SphereGeometry(.78,30,20),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));s.castShadow=true;s.scale.set(TAM*.95,TAM*1.15,TAM);s.position.set(...POSICAO);b.add(s);
  giro.add(b);giro.rotation.y=VIRADA[DE_FRENTE.includes(pose)?'frente':'lado'];return foto()}
function mascarar(b){
  b.traverse(o=>{if(!o.isMesh)return;const a=o.material,h=a.color.getHex(),puro=[0xff0000,0x00ff00,0x0000ff,0].includes(h);const n={transparent:true,blending:T.NoBlending,side:a.side,toneMapped:false};
    if(o.userData.po){const cor=o.geometry.attributes.color,k=[];for(let i=0;i<cor.count;i++)k.push(cor.getX(i),cor.getY(i),cor.getZ(i),cor.getX(i)>.5?0:1);for(let i=0;i<cor.count;i++)if(k[i*4+3]===0)k[i*4]=k[i*4+1]=k[i*4+2]=0;o.geometry.setAttribute('color',new T.Float32BufferAttribute(k,4));o.material=new T.MeshBasicMaterial({...n,vertexColors:true})}
    else if(a.map)o.material=new T.MeshBasicMaterial({...n,map:a.map});
    else if(puro&&!a.userData.nada)o.material=new T.MeshBasicMaterial({...n,color:a.color});
    else o.material=new T.MeshBasicMaterial({...n,color:0,opacity:0})})}
export function fazMascara(fem,pose){limpa();mirar();const b=atleta(0,['#f00','#0f0','#00f','#000'],fem,pose,true);const tm=re.toneMapping;re.toneMapping=T.NoToneMapping;mascarar(b);
  giro.add(b);giro.rotation.y=VIRADA[DE_FRENTE.includes(pose)?'frente':'lado'];const d=foto(480,1);re.toneMapping=tm;return d}
// ---- peças soltas para a animação esquelética ----
// Cada peça: quais partes do corpo, a vista, o ponto do corpo que fica no canto da célula e o tamanho dela.
// Medidas em unidades do corpo; a folha tem PONTOS por unidade. Quem lê isto no jogo é PECAS, em index.html.
const PONTOS=220;
const PECAS=[ // nome, vista, centro da peça no corpo, [esquerda, cima, largura, altura] em volta do centro, posição na folha
  ['tronco','lado',[0,1.8,0],[-.55,.95,1.1,1.82],[0,0]],
  ['troncoF','frente',[0,1.8,0],[-.72,.95,1.44,1.82],[242,0]],
  ['braco','lado',[-.46,2.17,-.01],[-.22,.2,.44,1.5],[560,0]],
  ['perna','lado',[-.17,1.17,.01],[-.24,.2,.48,1.76],[658,0]],
  ['calcao','lado',[-.17,1.17,.01],[-.36,.26,.72,1.1],[764,0]],
  ['quadril','lado',[0,1.13,0],[-.42,.3,.84,.6],[764,244]],
  ['quadrilF','frente',[0,1.13,0],[-.42,.3,.84,.6],[950,244]],
  ['mao','lado',[-.46,1.0,-.01],[-.25,.06,.5,.5],[924,0]],
  ['aberta','lado',[.46,1.0,-.01],[-.25,.06,.5,.5],[1036,0]],
  ['tenis','lado',[-.17,-.32,.01],[-.32,.32,.92,.56],[924,120]],
  ['tenisF','frente',[-.17,-.32,.01],[-.32,.32,.72,.56],[0,404]],
];
const FOLHA=[1160,532];
// De costas, a folha tem o mesmo desenho, com todas as peças vistas de trás.
export function fazPecas(tom,fem,masc,costas){
  const c=document.createElement('canvas');[c.width,c.height]=FOLHA;const x=c.getContext('2d');const tm=re.toneMapping;if(masc)re.toneMapping=T.NoToneMapping;
  limpa();mirar();const w=fem?.88:1;
  const b=masc?atleta(0,['#f00','#0f0','#00f','#000'],fem,'reto',true,costas):atleta(tom,['#fff','#fff','#fff','#fff'],fem,'reto',false,costas);if(masc)mascarar(b);
  const cima=b.userData.cima,[tr,...a]=cima.children,[,qd,...l]=b.children;
  // a munhequeira só existe no braço direito: vai para o esquerdo, que é o que aparece na folha
  const tira=a[14];tira.position.x=-.92*w;
  const partes={tronco:[tr],braco:[a[0],tira],mao:a.slice(1,7),aberta:a.slice(8,14),quadril:[qd],perna:[l[0],l[2]],calcao:[l[1]],tenis:[l[3]]};
  const tudo=[tr,...a,qd,...l];giro.add(b);
  const o=new T.OrthographicCamera(-1,1,1,-1,1,60);o.position.set(0,0,17);
  for(const [nome,vista,[px,py,pz],[ex,ci,la,al],[fx,fy]] of PECAS){
    const quais=partes[nome.replace('F','')];tudo.forEach(m=>{m.visible=quais.includes(m)});
    giro.rotation.y=costas?DE_COSTAS:VIRADA[vista];giro.updateMatrixWorld(true);const p=new T.Vector3(px*(nome.startsWith('tenis')||nome.startsWith('perna')||nome.startsWith('calcao')?1:w),py,pz).applyMatrix4(giro.matrixWorld);
    // a célula é desenhada no alto da tela de trabalho (800 x 1200), com o dobro dos pontos
    const L=800/(PONTOS*2),A=1200/(PONTOS*2);o.left=p.x+ex;o.right=o.left+L;o.top=p.y+ci;o.bottom=o.top-A;o.updateProjectionMatrix();
    re.render(cena,o);x.imageSmoothingQuality='high';const W=Math.round(la*PONTOS),H=Math.round(al*PONTOS);x.drawImage(re.domElement,0,0,W*2,H*2,fx,fy,W,H)}
  if(!masc)for(const k of [0,1]){ // a ponta do pescoço some aos poucos, atrás da cabeça
    const [,,,[,,la],[fx,fy]]=PECAS[k],g=x.createLinearGradient(0,fy,0,fy+.10*PONTOS);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.save();x.globalCompositeOperation='destination-out';x.fillStyle=g;x.fillRect(fx,fy,la*PONTOS,.10*PONTOS);x.restore()}
  if(!masc){ // o alto do braço fica redondo, para girar no ombro sem aparecer uma tampa
    const [,,,,[fx,fy]]=PECAS[2],W=.44*PONTOS,r=.165*PONTOS,cy=fy+.27*PONTOS,p=new Path2D();p.rect(fx,fy,W,cy-fy);p.ellipse(fx+W/2,cy,W/2+1,r,0,0,7);
    x.save();x.beginPath();x.rect(fx,fy,W,cy-fy);x.clip();x.globalCompositeOperation='destination-out';x.fill(p,'evenodd');x.restore()}
  re.toneMapping=tm;return c.toDataURL('image/webp',masc?1:.9)}
// Onde fica o peito na imagem: centro e os vetores "para o lado" e "para cima".
export function peito(vista){mirar();giro.rotation.y=VIRADA[vista];giro.updateMatrixWorld();const p=(x,y,z)=>{const v=new T.Vector3(x,y,z).applyMatrix4(giro.matrixWorld).project(cam);return [(v.x+1)*160,(1-v.y)*240]};return [p(0,1.62,.27),p(.2,1.62,.24),p(0,1.82,.27)]}
window.fig={fazPecas,PELE,fazCabeca,fazCorpo,fazMascara,peito,poses:Object.keys(POSES)};
