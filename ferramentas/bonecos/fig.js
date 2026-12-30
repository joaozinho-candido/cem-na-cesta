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
// superfície da cabeça: direção (x,y,z) -> ponto
let SORRI=false;
function sup(x,y,z){
  let r=1;let X=x*.80,Y=y*1.0,Z=z*.90;
  const f=Math.max(0,z);
  const jaw=ss(.05,-.95,y);const cheio=1+.13*g(y,-.64,.22);X*=cheio*(1-.21*jaw);Z*=1+.08*g(y,-.70,.22);
  X*=1+.05*g(y,-.12,.18)*f;                          // maçãs
  Z*=1-.05*ss(.2,.95,y);
  if(z>0){
    const px=x*.8,py=y,bo=y-(SORRI?2.4:1.3)*px*px,lg=SORRI?1.35:1;
    Z+=.05*g(py,.24,.07)*g(px,0,.38)*f;              // sobrancelha
    Z-=.10*(g(px,.27,.12)+g(px,-.27,.12))*g(py,.08,.10)*f; // órbitas
    const nz=ss(.2,-.2,py)*.17+.05;                  // nariz
    Z+=nz*g(px,0,.055+.035*ss(.1,-.2,py))*ss(.26,.1,py)*ss(-.34,-.23,py)*f*1.25;
    Z+=.07*(g(px,.10,.045)+g(px,-.10,.045))*g(py,-.23,.045)*f;
    Z+=.075*g(px,0,.17)*g(py,-.47,.10)*f;            // boca
    Z+=.034*g(px,0,.115*lg)*g(bo,SORRI?-.415:-.425,.028)*f+.044*g(px,0,.10*lg)*g(bo,SORRI?-.555:-.522,.034)*f;
    Z-=SORRI?.035*ss(.17,.12,Math.abs(px))*g(bo,-.485,.035)*f:.045*g(px,0,.10)*g(bo,-.468,.012)*f;
    Z+=.08*g(px,0,.14)*g(py,-.76,.09)*f;             // queixo
  }
  return new T.Vector3(X*r,Y*r,Z*r);
}
const dir=(th,ph)=>[Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)];
function normal(x,y,z){const e=.02;const a=new T.Vector3(x,y,z).normalize();const u=new T.Vector3(0,1,0).cross(a).normalize();if(u.lengthSq()<.1)u.set(1,0,0);const v=a.clone().cross(u);const P=(k,l)=>{const d=a.clone().addScaledVector(u,k).addScaledVector(v,l).normalize();return sup(d.x,d.y,d.z)};return P(e,0).sub(P(-e,0)).cross(P(0,e).sub(P(0,-e))).normalize()}
// linha do cabelo e da barba, em direção normalizada
const couro=(x,y,z)=>{const testa=.50+.05*Math.cos(x*6)-.0*x;if(z>.45)return ss(testa-.03,testa+.03,y);const lat=z>.05?.12+ (z-.05)*.95:-.18+Math.max(0,z)*.5;const orelha=Math.abs(x)>.8&&z>-.1&&z<.25?.16:-1;return ss(Math.max(lat,orelha)-.04,Math.max(lat,orelha)+.04,y)};
const barbaM=(x,y,z,t)=>{const px=x*.8;const f=ss(.0,.2,z);
  if(t==='cavanhaque'){return f*Math.max(g(px,0,.135)*ss(-.60,-.66,y)*1.4,ss(.23,.19,Math.abs(px))*ss(.12,.17,Math.abs(px))*ss(-.30,-.36,y)*1.2,g(y,-.345,.04)*ss(.2,.14,Math.abs(px))*1.2)>.5?1:0}
  if(t==='bigode')return z>.3?ss(.24,.17,Math.abs(px))*g(y,-.35,.042)>.45?1:0:0;
  // cheia
  const topo=-.16-.26*g(px,0,.30)+ .34*ss(.5,.62,Math.abs(px));const boca=(px/(SORRI?.2:.17))**2+((y+.485)/.105)**2<1;const big=ss(.24,.17,Math.abs(px))*g(y,-.35,.045)>.4;
  return z>-.02&&((y<topo&&!boca)||big)?1:0};
const mat=(o)=>new T.MeshPhysicalMaterial({roughness:.55,envMapIntensity:.55,...o});
function malhaCabeca(ap){
  const [tom,corte,cor,barba]=ap;const N=300,M=260;const geo=new T.SphereGeometry(1,N,M);const p=geo.attributes.position;const col=new Float32Array(p.count*3);
  const base=PELE[tom],cab=new T.Color(CAB[cor]),labio=base.clone().lerp(new T.Color(tom>3?'#6b2b28':'#a83e3a'),tom?.5:.15),c=new T.Color();
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const v=sup(x,y,z);p.setXYZ(i,v.x,v.y,v.z);
    c.copy(base);const px=x*.8;
    if(z>0){ if(tom)c.lerp(new T.Color('#c0392b'),.07*(g(px,.33,.13)+g(px,-.33,.13))*g(y,-.2,.12)*(tom<4?1.6:.6));
      const bo=y-(SORRI?2.4:1.3)*px*px,lg=SORRI?1.45:1;const lb=Math.max(g(px,0,.105*lg)*g(bo,SORRI?-.412:-.425,.024),g(px,0,.10*lg)*g(bo,SORRI?-.562:-.52,.032));c.lerp(labio,Math.min(1,ss(.3,.55,lb)));
      if(SORRI){const dentro=ss(.172,.158,Math.abs(px))*ss(-.535,-.525,bo)*ss(-.435,-.445,bo);c.lerp(new T.Color('#2a0f0e'),dentro);const de=ss(.152,.142,Math.abs(px))*ss(-.518,-.508,bo)*ss(-.438,-.448,bo);c.lerp(new T.Color('#f3eee6').multiplyScalar(1-.22*ss(.75,1,Math.abs(Math.sin(px*62)))),de);}
      else c.multiplyScalar(1-.75*ss(.35,.75,g(px,0,.105)*g(bo,-.468,.0085)));
      const so=(Math.abs(px)>.12&&Math.abs(px)<.42)?g(y,.255-.10*Math.max(0,Math.abs(px)-.29)/.13*.8+.02*Math.sin((Math.abs(px)-.12)/.3*3.1),.034):0;
      c.lerp(cab,ss(.3,.5,so*(.85+.3*rnd()))*.96);}
    const n=.75+.5*rnd();const tr=(k)=>(rnd()+rnd()+rnd()-1.5)*k;
    if(corte!=='careca'){const k=couro(x,y,z);c.lerp(cab,k*(corte==='raspado'?.62*n:.95))}
    if(barba!=='-'){let k=0;const al=barba==='rala'?.15:.05;for(let j=0;j<6;j++)k+=barbaM(x+tr(al),y+tr(al),z,barba==='rala'||barba==='barbao'?'cheia':barba)/6;c.lerp(cab,k*(barba==='rala'?.36*n:.8))}
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}
  geo.setAttribute('color',new T.BufferAttribute(col,3));geo.computeVertexNormals();
  return new T.Mesh(geo,mat({vertexColors:true,roughness:.5,clearcoat:.06,clearcoatRoughness:.5}));
}
function espalhar(n,mask){const out=[];let t=0;while(out.length<n&&t++<n*40){const y=1-2*rnd(),a=rnd()*6.2832,s=Math.sqrt(1-y*y);const x=s*Math.sin(a),z=s*Math.cos(a);if(mask(x,y,z)>.5+.0*rnd())out.push([x,y,z])}return out}
function instancias(geo,m,lista){const im=new T.InstancedMesh(geo,m,lista.length);lista.forEach((q,i)=>im.setMatrixAt(i,q));im.castShadow=im.receiveShadow=true;return im}
const mtx=(pos,quat,s)=>new T.Matrix4().compose(pos,quat,s instanceof T.Vector3?s:new T.Vector3(s,s,s));
const paraY=(v)=>new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize());
function tubo(pts,r,m,seg=16){const c=new T.CatmullRomCurve3(pts);const x=new T.Mesh(new T.TubeGeometry(c,seg,r,8),m);x.castShadow=x.receiveShadow=true;return x}
function cabelo(ap,G){
  const [tom,corte,cor]=ap;if(corte==='careca'||corte==='raspado')return;const m=mat({color:CAB[cor],roughness:cor==='preto'?.62:.5,envMapIntensity:.7,sheen:.6,sheenRoughness:.5,sheenColor:new T.Color(CAB[cor]).lerp(new T.Color('#fff'),.18)});
  const bola=new T.IcosahedronGeometry(1,1);const L=[];
  const cachos=(n,alt,tam,mask=couro)=>{for(const d of espalhar(n,mask)){const nn=normal(...d);const p=sup(...d);const h=typeof alt==='function'?alt(...d):alt;const camadas=Math.max(1,Math.ceil(h/.07));for(let k=0;k<camadas;k++){const q=p.clone().addScaledVector(nn,(k+.4)/camadas*h);q.x+=(rnd()-.5)*.03;q.y+=(rnd()-.5)*.03;L.push(mtx(q,new T.Quaternion(),tam*(.75+.5*rnd())))}}};
  if(corte==='curto')cachos(5200,.035,.024);
  if(corte==='black')cachos(2600,(x,y,z)=>.05+.24*ss(.0,.8,y)+.06*ss(.3,-.5,z),.04);
  if(corte==='blackao')cachos(3000,(x,y,z)=>.16+.34*ss(-.2,.7,y),.05);
  if(corte==='coque'||corte==='trancas'){cachos(corte==='coque'?4500:2500,.02,.018)}
  if(L.length)G.add(instancias(bola,m,L));
  if(corte==='twists'||corte==='dreads'){
    for(const d of espalhar(corte==='twists'?420:330,couro)){const nn=normal(...d),p=sup(...d);const comp=corte==='twists'?.13+.09*rnd():(d[1]>.45&&d[2]>.2?.35:.55+.35*rnd());const pts=[p];let q=p.clone(),v=nn.clone();if(corte==='dreads'){v.multiplyScalar(.55);v.y-=d[1]>.6?.1:.55;v.x+=d[0]*.5;if(d[2]>.3)v.x+=Math.sign(d[0]||1)*.55;v.normalize()}const passos=corte==='twists'?4:9;for(let k=0;k<passos;k++){v.y-=corte==='twists'?.08:.55;v.x+=(rnd()-.5)*.35+0;v.z+=(rnd()-.5)*.3-(corte==='dreads'&&d[2]>.2?.10:0);v.normalize();q=q.clone().addScaledVector(v,comp/passos);const rr=Math.hypot(q.x/.90,q.y/1.05,q.z/.98);if(rr<1&&q.y>-.7)q.multiplyScalar(1/rr);pts.push(q)}G.add(tubo(pts,corte==='twists'?.038:.041,m,12))}}
  if(corte==='trancas'){for(let i=-5;i<=5;i++){const a=i/5*.68;const cont=[];for(let k=0;k<=46;k++){const u=k/46;const ph=T.MathUtils.lerp(1.02,-1.75,u);const x0=Math.sin(a)*(.55+.45*Math.cos(ph*.55));const y0=Math.cos(ph)*Math.cos(a*.6),z0=Math.sin(ph)*Math.cos(a*.5);const l=Math.hypot(x0,y0,z0);const d=[x0/l,y0/l,z0/l];if(couro(...d)<.5&&d[2]>0)continue;const p=sup(...d).addScaledVector(normal(...d),.025);cont.push(mtx(p,new T.Quaternion(),new T.Vector3(.047+.008*(k%2),.036,.047)))}G.add(instancias(new T.SphereGeometry(1,10,8),m,cont));
      const fim=[Math.sin(a)*.72,-.18,-.68];const q=[];for(let k=0;k<16;k++)q.push(mtx(new T.Vector3(fim[0]*(1.02+.012*k),-.12-.052*k,fim[2]*(1.0-.01*k)),new T.Quaternion(),new T.Vector3(.045,.036,.045)));G.add(instancias(new T.SphereGeometry(1,10,8),m,q))}
    for(const s of [-1,1])for(let j=0;j<2;j++){const q=[];for(let k=0;k<20;k++)q.push(mtx(new T.Vector3(s*(.80+.045*Math.sin(k/6)+j*.05),.12-.052*k,.0-.17*j),new T.Quaternion(),new T.Vector3(.046,.036,.046)));G.add(instancias(new T.SphereGeometry(1,10,8),m,q))}}
  // fios penteados
  const fios=(n,comp,pente,r=.011,mask=couro,cola=0)=>{const cone=new T.CylinderGeometry(.35,1,1,5,3);cone.translate(0,.5,0);const F=[];for(const d of espalhar(n,mask)){const nn=normal(...d);let q=sup(...d);let v=pente(...d,nn);const c=(typeof comp==='function'?comp(...d):comp)*(.8+.4*rnd());const K=c>.6?14:5;for(let k=0;k<K;k++){const w=pente(q.x,q.y,q.z,nn,k/K);v=v.clone().lerp(w,.4);const nq=new T.Vector3(q.x/.69,q.y,q.z/.85),dist=nq.length();if(cola&&dist<1.25&&q.y>-.15){nq.normalize();const dt=v.dot(nq);v.addScaledVector(nq,-dt+cola*(1.13-dist))}v.normalize();F.push(mtx(q,paraY(v),new T.Vector3(r*(1.25-k/K*.8),c/K*1.25,r*(1.25-k/K*.8))));q=q.clone().addScaledVector(v,c/K);const rr=Math.hypot(q.x/.83,q.y/1.03,q.z/.94);if(rr<1)q.multiplyScalar(1/rr)}}const mm=m.clone();mm.vertexColors=false;const im=instancias(cone,mm,F);const c0=new T.Color(CAB[cor]);let lum=1;for(let i=0;i<F.length;i++){if(i%5===0)lum=.72+.62*rnd();im.setColorAt(i,new T.Color(lum,lum,lum))}G.add(im)};
  if(corte==='topete')fios(11000,(x,y,z)=>y>.4?(z>.35?.34:.26):.11,(x,y,z,nn,k=0)=>y>.42||z>.5?new T.Vector3(.75+.12*Math.sin(x*13),z>.35?.62-1.0*k:.05,z>.35?-.10-.55*k:-.75).addScaledVector(nn,z>.35?.38-.3*k:.12):new T.Vector3(x*.35,-.75,-.75).addScaledVector(nn,.15),.012);
  if(corte==='ondas')fios(15000,(x,y,z)=>y>.3?.30:.20,(x,y,z,nn,k=0)=>new T.Vector3(x*.9+.8*Math.sin(y*19+x*7+k*7),(y>.5?.1:-.7)+.6*Math.cos(x*17+z*9+k*6),z*.7+.7*Math.sin(x*15+y*8+k*6)).addScaledVector(nn,.35),.013,couro,1.6);
  if(corte==='longo')fios(9000,(x,y,z)=>1.05+.6*y,(x,y,z,nn,k=0)=>y>.35?new T.Vector3((x>.10?1:-1)*.95,-.35,-.28):new T.Vector3((x>0?1:-1)*(y>-.2?.12:.02),-1,-.10),.013,couro,2.2);
  if(corte==='coque'){fios(6000,.22,(x,y,z,nn)=>new T.Vector3(-x*.6,.6,-.8).addScaledVector(nn,.03),.011);const F=[];const cone=new T.TorusGeometry(1,.16,6,20);for(let i=0;i<60;i++)F.push(mtx(new T.Vector3(0,1.08,-.18),new T.Quaternion().setFromEuler(new T.Euler(rnd()*6,rnd()*6,rnd()*6)),.19+.05*rnd()));G.add(instancias(cone,m,F))}
}
function pelosBarba(ap,G){const [tom,,cor,barba]=ap;if(barba==='-'||barba==='rala')return;const m=mat({color:CAB[cor],roughness:.7,envMapIntensity:.6});const L=[];const longo=barba==='barbao';
  const tipo=longo?'cheia':barba;for(const d of espalhar(longo?5200:barba==='cheia'?5200:2200,(x,y,z)=>barbaM(x+(rnd()-.5)*.05,y+(rnd()-.5)*.05,z,tipo))){const nn=normal(...d),p=sup(...d);const h=longo?(.06+.30*ss(-.35,-.85,d[1])):.028;const K=longo?5:1;for(let k=0;k<K;k++){const q=p.clone().addScaledVector(nn,(k+.4)/K*h*.6);q.y-=(k+.4)/K*h*.75;L.push(mtx(q,new T.Quaternion(),(longo?.032:.02)*(.7+.6*rnd())))}}
  G.add(instancias(new T.IcosahedronGeometry(1,1),m,L))}
export function cabeca(ap){sd=12345;SORRI=!!ap[5];const G=new T.Group();const [tom,corte,cor,barba,ac]=ap;const f=malhaCabeca(ap);f.castShadow=f.receiveShadow=true;G.add(f);const pele=mat({color:PELE[tom],roughness:.5});
  for(const s of [-1,1]){ // olhos
    const o=new T.Group();o.position.set(s*.262,.075,.645);o.scale.setScalar(1.12);const br=new T.Mesh(new T.SphereGeometry(.125,40,32),mat({color:tom?'#f4efe9':'#efe5d8',roughness:.18,clearcoat:1}));o.add(br);
    if(tom){const iris=new T.Mesh(new T.SphereGeometry(.127,40,20,0,6.2832,0,.50),mat({color:tom<3&&cor==='loiro'?'#4d7690':'#3a2012',roughness:.15,clearcoat:1}));iris.rotation.x=Math.PI/2;const pup=new T.Mesh(new T.SphereGeometry(.1285,30,16,0,6.2832,0,.25),mat({color:'#050303',roughness:.1,clearcoat:1}));pup.rotation.x=Math.PI/2;const gz=new T.Group();gz.add(iris,pup);gz.rotation.y=-.12;gz.rotation.x=.03;o.add(gz)}
    const pal=new T.Mesh(new T.SphereGeometry(.139,40,24,0,6.2832,0,1.17),pele);pal.rotation.x=.18;o.add(pal);const baixo=new T.Mesh(new T.SphereGeometry(.136,40,24,0,6.2832,2.12,1.02),pele);baixo.rotation.x=.05;o.add(baixo);
    const cil=new T.Mesh(new T.TorusGeometry(.128,.008,8,40,2.6),mat({color:'#120b08'}));cil.rotation.set(-1.18,0,.27);cil.position.y=.047;cil.rotation.x=-1.36;if(tom)o.add(cil);
    o.traverse(x=>{x.castShadow=x.receiveShadow=true});G.add(o);
    // orelha
    const or=new T.Group();or.position.set(s*.775,-.02,-.05);or.rotation.set(0,s*.45,s*-.10);const a=new T.Mesh(new T.TorusGeometry(.13,.042,14,36),pele);a.scale.set(.72,1.18,1);const b=new T.Mesh(new T.SphereGeometry(.13,24,18),pele);b.scale.set(.62,1.05,.3);b.position.z=-.02;const l=new T.Mesh(new T.SphereGeometry(.05,16,12),pele);l.position.set(-s*.01,-.17,0);or.add(a,b,l);or.rotation.y=s*.9;or.traverse(x=>{x.castShadow=x.receiveShadow=true});G.add(or)}
  cabelo(ap,G);pelosBarba(ap,G);
  if(/^#/.test(ac||'')){const pts=[];for(let k=0;k<=12;k++){const u=k/12*2-1;pts.push(new T.Vector2(1.055+.035*Math.sqrt(1-u*u*.98),u*.105))}const fx=new T.Mesh(new T.LatheGeometry(pts,80),mat({color:ac,roughness:.9,sheen:.8}));const alto=corte==='black'||corte==='blackao'||corte==='twists'?1.03:1;fx.scale.set(.775*alto,1,.865*alto);fx.position.set(0,.47,0);fx.rotation.x=-.13;fx.castShadow=fx.receiveShadow=true;G.add(fx)}
  if(ac==='oculos'){const m=mat({color:'#151515',roughness:.3});for(const s of [-1,1]){const a=new T.Mesh(new T.TorusGeometry(.2,.026,10,40),m);a.scale.y=.82;a.position.set(s*.262,.07,.85);G.add(a);const v=new T.Mesh(new T.CircleGeometry(.19,30),new T.MeshPhysicalMaterial({color:'#fff',transparent:true,opacity:.13,roughness:.05}));v.scale.y=.82;v.position.copy(a.position);G.add(v);G.add(tubo([new T.Vector3(s*.46,.09,.84),new T.Vector3(s*.74,.10,.5),new T.Vector3(s*.82,.09,0)],.024,m))}G.add(tubo([new T.Vector3(-.07,.09,.87),new T.Vector3(.07,.09,.87)],.026,m))}
  return G}
// corpo
const cap=(r1,r2,h,m)=>{const pts=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*r2,-h+Math.sin(a)*r2))}for(let i=1;i<8;i++){const u=i/8;pts.push(new T.Vector2(T.MathUtils.lerp(r2,r1,u)*(1+.10*Math.sin(u*3.14)),-h+h*u))}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new T.Vector2(Math.max(0,Math.cos(a)*r1),Math.sin(a)*r1))}const x=new T.Mesh(new T.LatheGeometry(pts,32),m);x.castShadow=x.receiveShadow=true;return x};
const POSES={parado:{be:[.05,-.16,.25],bd:[.05,.16,.25],pe:[0,-.05,0],pd:[0,.05,0]},corre1:{be:[.75,-.15,1.3],bd:[-.7,.15,1.2],pe:[-.75,0,.55],pd:[.55,0,1.15]},corre2:{be:[-.7,-.15,1.2],bd:[.75,.15,1.3],pe:[.55,0,1.15],pd:[-.75,0,.55]},chuta:{be:[-2.55,-.25,.55],bd:[-2.75,.14,.4],pe:[.12,-.06,.25],pd:[.05,.06,.3]},defende:{be:[-2.5,-.62,.2],bd:[-2.5,.62,.2],pe:[-.2,-.22,.3],pd:[-.2,.22,.3]}};
export function corpo(tom,pose){const R=new T.Group(),G=new T.Group();G.position.y=.50;R.add(G);const P={pele:mat({color:PELE[tom],roughness:.48}),camisa:mat({color:'#f2f2f2',roughness:.8,sheen:.4}),short:mat({color:'#f2f2f2',roughness:.8,sheen:.4}),gola:mat({color:'#f2f2f2',roughness:.8}),tenis:mat({color:'#f4f4f4',roughness:.4}),sola:mat({color:'#22201f',roughness:.6}),meia:mat({color:'#ffffff',roughness:.9})};const add=(o,p,pai=G)=>{o.userData.p=p;o.castShadow=o.receiveShadow=true;pai.add(o);return o};
  const q=POSES[pose];
  // tronco
  add(new T.Mesh(new T.CylinderGeometry(.205,.29,.46,28),P.pele),'pele').position.set(0,2.46,-.03);
  const lat=(l)=>new T.LatheGeometry(l.map(([r,y])=>new T.Vector2(r,y)),56);
  const suave=(l,n=40)=>new T.SplineCurve(l.map(([r,y])=>new T.Vector2(r,y))).getPoints(n).map(v=>[Math.max(.001,v.x),v.y]);
  const tr=add(new T.Mesh(lat(suave([[.44,1.24],[.425,1.45],[.49,1.75],[.60,2.03],[.585,2.20],[.42,2.35],[.25,2.42]])),P.camisa),'camisa');tr.scale.z=.60;P.camisa.side=T.DoubleSide;
  // vincos do tecido
  {const a=tr.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);const k=1+.018*Math.sin(x*17+y*9)*ss(2.1,1.4,y)+.012*Math.sin(z*23+y*14);a.setX(i,x*k);a.setZ(i,z*k)}tr.geometry.computeVertexNormals()}
  const go=add(new T.Mesh(new T.TorusGeometry(.262,.032,12,48),P.gola),'gola');go.rotation.x=Math.PI/2-.25;go.position.set(0,2.395,.012);go.scale.y=.78;
  const om=[];for(const s of [-1,1]){const o=add(new T.Mesh(new T.SphereGeometry(.225,30,24),P.pele),'pele');o.position.set(s*.60,2.10,0);o.scale.set(.92,1,.9);const t=add(new T.Mesh(new T.TorusGeometry(.215,.028,10,40),P.gola),'gola');t.position.set(s*.505,2.13,0);t.rotation.set(0,s*(Math.PI/2-.32),0);t.scale.set(.85,1.12,1)}
  const hp=add(new T.Mesh(lat(suave([[.44,1.40],[.465,1.25],[.485,1.08],[.40,.98],[.001,.96]])),P.short),'short');hp.scale.z=.68;
  for(const [k,s] of [['be',-1],['bd',1]]){const [rx,rz,cot]=q[k];const b=new T.Group();b.position.set(s*.635,2.08,0);b.rotation.set(rx,0,rz);G.add(b);add(cap(.185,.128,.56,P.pele),'pele',b);const an=new T.Group();an.position.y=-.57;an.rotation.x=-cot;b.add(an);add(cap(.138,.082,.50,P.pele),'pele',an);const mm=new T.Group();mm.position.y=-.60;mm.scale.setScalar(1.45);an.add(mm);const mao=add(new T.Mesh(new T.SphereGeometry(.105,24,18),P.pele),'pele',mm);mao.position.y=0;mao.scale.set(.62,1.05,.95);const dd=add(cap(.036,.03,.1,P.pele),'pele',mm);dd.position.set(0,.05,.085);dd.rotation.x=-.5;for(let f=0;f<4;f++){const e=add(cap(.03,.026,.11,P.pele),'pele',mm);e.position.set(0,-.065,-.062+f*.042);e.rotation.x=.15}}
  for(const [k,s] of [['pe',-1],['pd',1]]){const [rx,rz,joe]=q[k];const b=new T.Group();b.position.set(s*.225,1.12,0);b.rotation.set(rx,0,rz);G.add(b);const c=add(new T.Mesh(lat(suave([[.25,.0],[.27,-.25],[.325,-.62],[.33,-.67],[.30,-.67],[.23,-.25]])),P.short),'short',b);P.short.side=T.DoubleSide;c.scale.z=1.02;add(cap(.20,.135,.74,P.pele),'pele',b);const an=new T.Group();an.position.y=-.75;an.rotation.x=joe;b.add(an);add(cap(.15,.088,.62,P.pele),'pele',an);const m=add(new T.Mesh(new T.CylinderGeometry(.112,.098,.17,28),P.meia),'pele',an);m.position.y=-.52;const pe=new T.Group();pe.position.set(0,-.66,.0);pe.scale.setScalar(1.35);pe.rotation.x=-(rx+joe)*.55;an.add(pe);
      const t1=add(new T.Mesh(new T.SphereGeometry(.14,28,20),P.tenis),'pele',pe);t1.scale.set(.88,.95,.95);const t2=add(new T.Mesh(new T.SphereGeometry(.15,28,20),P.tenis),'pele',pe);t2.scale.set(.88,.62,1.35);t2.position.set(0,-.045,.15);const so=add(new T.Mesh(new T.CapsuleGeometry(.125,.24,8,24),P.sola),'pele',pe);so.rotation.x=Math.PI/2;so.scale.set(1.02,1.08,.30);so.position.set(0,-.115,.10);for(let f=0;f<3;f++){const l=add(new T.Mesh(new T.TorusGeometry(.07,.012,6,16,2.4),P.sola),'pele',pe);l.position.set(0,.02-.028*f,.12+.055*f);l.rotation.set(-1.0,0,.37)}}
  return R}
const cena=new T.Scene();cena.environment=env;const key=new T.DirectionalLight('#fff3e2',2.6);key.position.set(-3.5,7,7);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.012;Object.assign(key.shadow.camera,{left:-2.5,right:2.5,top:4.5,bottom:-1});cena.add(key,key.target);key.target.position.set(0,2,0);const rim=new T.DirectionalLight('#cfe0ff',2.2);rim.position.set(4,4,-5);cena.add(rim);
const giro=new T.Group();cena.add(giro);
const out=document.createElement('canvas');out.width=320;out.height=480;const cx=out.getContext('2d');cx.imageSmoothingQuality='high';
function foto(alto=480){out.height=alto;cx.imageSmoothingQuality='high';re.render(cena,cam);cx.clearRect(0,0,320,480);cx.drawImage(re.domElement,0,0,320,480);return out.toDataURL('image/webp',.86)}
function limpa(){giro.traverse(o=>{o.geometry?.dispose()});giro.clear()}
const ESC=.72,ALT=3.68,VIRA=.38;
export function fazCabeca(ap){limpa();const c=cabeca(ap);c.scale.setScalar(ESC);c.position.set(0,ALT,.04);giro.add(c);giro.rotation.y=VIRA;return foto(224)}
// camada: 'pele', 'camisa', 'short' ou 'gola'; o resto só tapa
export function fazCorpo(tom,pose,camada){limpa();const c=corpo(tom,pose);const furo=new T.MeshBasicMaterial({color:0,opacity:0,transparent:false,blending:T.NoBlending,side:T.DoubleSide});c.traverse(o=>{if(o.isMesh&&o.userData.p!==camada){o.material=furo;o.renderOrder=-1}});giro.add(c);giro.rotation.y=VIRA;return foto()}
window.fig={fazCabeca,fazCorpo,poses:Object.keys(POSES)};
