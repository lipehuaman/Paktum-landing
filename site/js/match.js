/* Sorpresa del estadio: Paktum contra Excel, cuatro goles.
   Se carga solo cuando el marcador está a punto de llegar a cero (ver stadium.js).
   Los jugadores son mallas con esqueleto generadas aquí: no hay modelos ni archivos externos. */
/* se construye por partes: cada yield deja pasar una imagen del estadio */
window.__arenaMatch=function*(A){
  var scene=A.scene, cam=A.camera, lin=A.lin, mobile=A.mobile, stage=A.stage, PI=Math.PI;
  var lang=(document.documentElement.lang||"en").slice(0,2);
  var TX={
    de:{err:["0","0","#BEZUG!","#WERT!","Keine Rückmeldung"],frozen:"Excel reagiert nicht …",goal:"TOR!",rep:"Wiederholung",over:"GAME OVER, EXCEL!",min:"Min.",close:"Partie verlassen",
      h:"Du hast 3:30 Minuten gewartet.",p:"Ungefähr so lange, wie deine Sponsoring-Excel zum Öffnen braucht.",champ:"MEISTER",cta:"Demo buchen",href:"/book-a-demo",x:"Schliessen"},
    en:{err:["0","0","#REF!","#VALUE!","Not responding"],frozen:"Excel is not responding …",goal:"GOAL!",rep:"Replay",over:"GAME OVER, EXCEL!",min:"min",close:"Leave the match",
      h:"You waited 3:30 minutes.",p:"About as long as your sponsorship spreadsheet takes to open.",champ:"CHAMPIONS",cta:"Book a demo",href:"/en/book-a-demo",x:"Close"},
    es:{err:["0","0","#¡REF!","#¡VALOR!","No responde"],frozen:"Excel no responde …",goal:"¡GOL!",rep:"Repetición",over:"GAME OVER, EXCEL!",min:"min",close:"Salir del partido",
      h:"Has esperado 3:30 minutos.",p:"Más o menos lo que tarda en abrirse tu Excel de patrocinios.",champ:"CAMPEONES",cta:"Reserva una demo",href:"/es/book-a-demo",x:"Cerrar"}
  }[lang]||null; if(!TX) TX={err:["0","0","#REF!","#VALUE!","Not responding"],frozen:"Excel is not responding …",goal:"GOAL!",rep:"Replay",over:"GAME OVER, EXCEL!",min:"min",close:"Leave the match",h:"You waited 3:30 minutes.",p:"About as long as your sponsorship spreadsheet takes to open.",champ:"CHAMPIONS",cta:"Book a demo",href:"/en/book-a-demo",x:"Close"};

  var root=new THREE.Group(); root.visible=false; scene.add(root);
  var trash=[];
  function clamp(v,a,b){return v<a?a:v>b?b:v;}
  function mix(a,b,k){return a+(b-a)*k;}
  function sm(a,b,x){x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);}
  function angDiff(a,b){var d=(b-a)%(2*PI); return d>PI?d-2*PI:d<-PI?d+2*PI:d;}
  var seed=7; function rnd(){seed=(seed*16807)%2147483647; return seed/2147483647;}

  /* curva suave por puntos (sin rebotes): V en función de T */
  function curve(T,V,t){
    var n=T.length, i=0; if(t<=T[0]) return V[0]; if(t>=T[n-1]) return V[n-1]; while(t>T[i+1]) i++;
    function tan(k){if(!k||k===n-1) return 0; var a=(V[k]-V[k-1])/(T[k]-T[k-1]), b=(V[k+1]-V[k])/(T[k+1]-T[k]); return a*b<=0?0:2*a*b/(a+b);}
    var h=T[i+1]-T[i], u=(t-T[i])/h, u2=u*u, u3=u2*u; return (2*u3-3*u2+1)*V[i]+(u3-2*u2+u)*h*tan(i)+(3*u2-2*u3)*V[i+1]+(u3-u2)*h*tan(i+1);
  }
  function col(a,i){return a.map(function(q){return q[i];});}

  /* ================= CUERPO ================= */
  /* huesos: 0 cadera 1 columna 2 pecho 3 cuello 4 cabeza · 5-7 brazo izq · 8-10 brazo der · 11-13 pierna izq · 14-16 pierna der */
  var J=[[0,.95,0,-1],[0,1.06,0,0],[0,1.22,0,1],[0,1.47,0,2],[0,1.56,.01,3],
    [.18,1.41,0,2],[.19,1.095,0,5],[.195,.828,0,6],[-.18,1.41,0,2],[-.19,1.095,0,8],[-.195,.828,0,9],
    [.095,.92,0,0],[.095,.49,0,11],[.095,.07,0,12],[-.095,.92,0,0],[-.095,.49,0,14],[-.095,.07,0,15]];
  var SEG=mobile?9:14;
  /* atlas de cada jugador (unidades de 512): camiseta arriba; abajo cabeza, pantalón, media, piel, bota y un hueco liso.
     Los pliegues, los músculos y la cara van pintados en la textura, como en las consolas de hace veinte años */
  var RG={shirt:[0,0,512,256],head:[0,256,288,256],shorts:[288,256,64,128],shorts2:[352,256,64,128],sock:[416,256,96,128],leg:[288,384,64,128],arm:[352,384,32,128],sleeve:[384,384,64,64],boot:[448,384,64,64],flat:[384,448,128,64]};
  /* cráneo: redondo arriba y con volumen en la nuca, lo más ancho sobre los pómulos, y se afina hasta la barbilla */
  var HP=[[1.8,.003,-.006,-.014],[1.7975,.019,.02,-.042],[1.791,.034,.043,-.066],[1.778,.0505,.066,-.087],[1.757,.0645,.085,-.102],[1.727,.0735,.0965,-.111],[1.698,.076,.099,-.112],[1.67,.0745,.0975,-.105],[1.645,.0695,.0955,-.089],[1.622,.0625,.0945,-.066],[1.602,.0545,.095,-.042],[1.584,.0445,.0955,-.018],[1.57,.032,.0915,.004],[1.56,.0185,.081,.022],[1.554,.006,.064,.036]];
  var HS=[1.07,1.035,1.05], HU=HP.slice().reverse(), HTY=col(HU,0), HW=col(HU,1), HF=col(HU,2), HB=col(HU,3);
  /* más vértices y más textura en la cara que en la nuca */
  function headAng(t){var q=t*2-1; return PI*(.62*q+.38*q*q*q);}
  function g2(a,sa,b,sb){a/=sa; b/=sb; a=a*a+b*b; return a>9?0:Math.exp(-a);}
  var CX=[-1,-.35,.02,.2,.42,.75,1];
  function hairAt(o,a){var c=Math.cos(a), h=o.p&&o.p.hl; return h?curve(CX,h,c)+(o.p.hs||0)*Math.sin(a)*sm(.3,.8,c):hairLine(c);}
  function hairLine(c){return c>0?mix(1.668,1.745,sm(.1,.62,c))+.005*g2(c-.78,.1,0,1):mix(1.664,1.59,sm(0,.8,-c));}
  /* relieve de la cara: cuencas, nariz, pómulos, labios y barbilla */
  var F0={n:1,nw:1,b:1,c:1};
  /* nariz: b puente, t punta, p cuanto sobresale, s perfil (1 recto, mas alto respingon), hu caballete, y largo, wx aletas, wg relieve de aletas, o orificios */
  function noseZ(x,y,n){
    var X=Math.abs(x), yb=1.6375+n.y, yt=yb+.0135, t=clamp((y-yt)/(1.708-yt),0,1), h=y>yt?n.p*Math.pow(1-t,n.s)+n.hu*g2(t-.48,.22,0,1):n.p*sm(yb-.001,yt-.001,y), w=mix(n.b,n.t,sm(yt+.021,yt-.001,y));
    return h*Math.exp(-Math.pow(x/w,2))+n.wg*g2(X-n.wx*.82,.0048,y-yb-.0065,.0062);
  }
  function sculpt(x,y,f){
    f=f||F0;
    if(f.no) return noseZ(x,y,f.no)+sculpt(x,y,f.nf||(f.nf=Object.assign({},f,{no:null,n:0})));
    var X=Math.abs(x), nr=y>1.655?sm(1.7,1.655,y)*.0175+.003*sm(1.715,1.69,y):.0205*sm(1.6375,1.65,y);
    return nr*f.n*Math.exp(-Math.pow(x/(mix(.0085,.0155,sm(1.675,1.65,y))*f.nw),2))-.0075*f.b*g2(X-.03,.0145,y-1.686,.011)+.0032*f.b*f.b*g2(X-.026,.022,y-1.7045,.007)+.0035*f.c*g2(X-.045,.016,y-1.662,.012)
      +.0042*g2(x,.019,y-1.6215,.0042)+.0046*g2(x,.017,y-1.6115,.0044)-.0026*g2(x,.022,y-1.6172,.0018)-.003*g2(x,.018,y-1.6025,.0045)+.0045*g2(x,.018,y-1.577,.0095)-.0035*g2(X-.05,.014,y-1.625,.016);
  }
  /* w ancho, j mandíbula, ch barbilla, eh ojos, es separación, nl nariz larga, ml boca, lp labios */
  var OY=[1.556,1.568,1.585,1.617,1.648,1.69];
  function fhd(f,y){if(f.my&&y<1.617) return (curve(f.my[0],f.my[1],1.617)-1.617)*sm(1.5,1.617,y); return f.my?curve(f.my[0],f.my[1],y)-y:(f.fh||0)*sm(1.695,1.785,y);}
  var EPX=.0332, EU=.0686, OZ=[1.555,1.559,1.563,1.567,1.571,1.576,1.582,1.589,1.597,1.606,1.617,1.63,1.645,1.67,1.69];
  function fit(p){
    var f=p.f, t=f.t, h=p.p.hair||{}, no=Object.assign({},f.no), eF=t.el||(h.el?h.el[6]:p.p.hl[6]), bw=p.p.brow, tr=[-.05].concat(t.W.map(function(q){return q[0];})), tw=[t.W[0][1]].concat(t.W.map(function(q){return q[1];})).map(function(v,i,l){return v*mix(1.09,1,sm(.1,.75,(i?t.W[i-1][0]:0)/t.chin));});
    f.w=tw[0]*EPX/.0758; var tp=1.69+(h.ry||.128), nb=1.6375+no.y, y=function(r){return 1.6846-r*EU;};
    var dm=y(t.mouth)-y(t.chin); f.my=[[1.44,1.5,1.554,1.56,1.57,1.584,1.602,1.617,nb,1.6846,bw[3],eF,tp,tp+.05],[1.44,1.5+(y(t.chin)-1.554)*.6,y(t.chin)+.03*dm,y(t.chin),y(t.chin)+.11*dm,y(t.chin)+.3*dm,y(t.chin)+.62*dm,y(t.mouth),y(t.nose),1.6846,y(-t.brow),y(-t.hair),y(-t.top),y(-t.top)+.05]];
    f.o=OZ.map(function(v){var r=(1.6846-curve(f.my[0],f.my[1],v))/EU, w=r>=tr[tr.length-1]?.05:curve(tr,tw,Math.max(0,r)); return clamp(w*EPX/(curve(HTY,HW,v)*f.w),.7,3.4);}); f.oy=OZ;
    p.p.red=(p.p.red||.13)*.45; f.c*=.45; f.nl=f.ml=f.ch=f.eh=f.fh=f.lp=f.j=0; f.es=EPX-.0303*f.w; f.jk=1;
    var k=t.nw*1.1*EPX/f.w/(no.wx+.0028); no.p*=1.1; no.wx*=k; no.t*=k; no.wg*=Math.min(1.1,k); no.a=(no.a||1)*.68; f.no=no; p.p.lip[0]=t.lip*(t.lk||.86)*EPX/f.w; if(t.hw&&h.rx) h.rx=t.hw*1.12*EPX/f.w; return p;
  }
  function warp(f,x,y){
    var X=Math.abs(x), k=f.w*(1+f.j*sm(1.655,1.59,y)), e=y-1.685, m=y-1.617; if(f.o) k*=1+(curve(f.oy||OY,f.o,y)-1)*sm(.1,.72,X/curve(HTY,HW,y));
    return [x*k+(x<0?-1:1)*f.es*g2(X-.031,.016,e,.02), y+f.eh*e*g2(e,.013,0,1)+f.nl*g2(y-1.65,.015,0,1)+f.ml*g2(m,.016,0,1)+f.lp*m*g2(m,.0095,0,1)-f.ch*sm(1.612,1.56,y)+(f.my?curve(f.my[0],f.my[1],y)-y:fhd(f,y))];
  }
  function headZ(x,y,jw,f){var w=curve(HTY,HW,y)*jw, zf=curve(HTY,HF,y), zb=curve(HTY,HB,y), c=Math.sqrt(Math.max(0,1-x*x/(w*w))); return (zf+zb)/2+(zf-zb)/2*c+sculpt(x,y,f);}
  function makeBody(o){
    var P=[],U=[],C=[],SI=[],SW=[],IX=[],seams=[],hd=false,mouth=0,M1=[],M2=[],LD=[],LS=[];
    function loft(rings,color,opt){
      opt=opt||{}; var n=opt.seg||SEG, base=P.length/3; if(opt.shirt||opt.rg==="sleeve") LS.push([base,base+rings.length*(n+1)]); var al=0, tot=0, q0=RG[opt.rg||"flat"], lm=opt.lum||(opt.rg&&!opt.shirt&&opt.rg!=="head"&&opt.rg.indexOf("shorts")?1.3:1); rings.forEach(function(r,j){if(j){var p=rings[j-1]; tot+=Math.hypot(r.c[1]-p.c[1],r.c[2]-p.c[2],(r.r[0]-p.r[0])*.5);}});
      rings.forEach(function(r,rj){
        var c=r.col||color;
        if(rj){var rp=rings[rj-1]; al+=Math.hypot(r.c[1]-rp.c[1],r.c[2]-rp.c[2],(r.r[0]-rp.r[0])*.5);}
        for(var i=0;i<=n;i++){
          var a=opt.ang?opt.ang(i/n):i/n*2*PI-PI/2, x,y,z;
          if(opt.z){x=r.c[0]+Math.sin(a)*r.r[0]; y=r.c[1]+Math.cos(a)*r.r[1]; z=r.c[2];}
          else{x=r.c[0]+Math.sin(a)*r.r[0]; y=r.c[1]; z=r.c[2]+Math.cos(a)*r.r[1];}
          if(opt.tubo){var qt=opt.tubo(rj,a); x=qt[0];y=qt[1];z=qt[2];} if(opt.mod){var q=opt.mod(x,y,z,a); x=q[0];y=q[1];z=q[2];}
          var m1=opt.smile?opt.smile(x,y,z):null, m2=opt.fist?opt.fist(rj,a):null; M1.push(m1?m1[0]*HS[0]:0,m1?m1[1]*HS[1]:0,m1?m1[2]*HS[2]:0); M2.push(m2?m2[0]:0,m2?m2[1]:0,m2?m2[2]:0);
          var y9=y; if(hd){var wq=warp(o.f,x,y); x=wq[0]; y=wq[1]; x*=HS[0]; y=1.541+(y-1.56)*HS[1]; z*=HS[2];} P.push(x,y,z); C.push(c.r*lm,c.g*lm,c.b*lm);
          var tv=opt.shirt?1-(y9-.9)/.6:opt.rg==="head"?(1.803-(r.y||y9))/.255:opt.rg?al/(tot||1)*(opt.tk||1):.5; tv=clamp(tv,0,1); var ui=i/n; if(opt.shirt){var sa=Math.sin(a), pu=clamp(x/(1.17*bulk*(o.fem?.8:1)),-.24,.24), kp=(1-sm(.62,.98,Math.abs(sa)))*(1-sm(1.4,1.46,y9)); ui=mix(ui,Math.cos(a)>=0?.25+pu:.75-pu,kp);} U.push((q0[0]+1.5+(q0[2]-3)*(opt.rg||opt.shirt?ui:.5))/512,1-(q0[1]+1.5+(q0[3]-3)*tv)/512);
          var b=opt.wt?opt.wt(x,y,z,r.b):r.b; if(b.length>4){SI.push(b[0],b[2],b[4],0); SW.push(b[1],b[3],b[5],0);} else {SI.push(b[0],b.length>2?b[2]:0,0,0); SW.push(b.length>2?b[1]:1,b.length>2?b[3]:0,0,0);}
        }
      });
      for(var j=0;j<rings.length;j++){
        seams.push([base+j*(n+1),base+j*(n+1)+n]);
        if(j<rings.length-1) for(var k=0;k<n;k++){var p=base+j*(n+1)+k,q2=p+n+1; IX.push(p,q2,p+1,q2,q2+1,p+1);}
      }
    }
    /* estira el brazo dibujado hasta las medidas del esqueleto */
    function armY(y){return y>1.41?y:y>1.13?1.41-(1.41-y)*1.125:y>.87?1.095-(1.13-y)*1.027:.828-(.87-y)*1.16;}
    function A(x,y,z,a,b,w,col){var k=(o.slim||1)*(y>1.41?1:y>.9?1.02:1.04)*(o.fem?y>1.41?.92:.76:1); return {c:[x-(x>0?1:-1)*.005,armY(y),z],r:[a*k,b*k],b:w,col:col};}
    function R(x,y,z,a,b,w,col){if(o.fem&&!hd){if(y>1.515){a*=.84;b*=.84;} else if(!x&&y>.86&&y<1.48){var q=curve([.87,.96,1.05,1.13,1.23,1.33,1.45],[1.02,.95,.8,.74,.81,.9,.93],y); a*=q; b*=mix(1,q,.8);} else if(x&&y<.76&&y>.12){a*=.86;b*=.86;}} if(o.slim&&!hd&&x&&y<.76&&y>.12){a*=o.slim;b*=o.slim;} return {c:[x,y,z],r:[a,b],b:w,col:col};}
    var W=new THREE.Color(1,1,1), sk=lin(o.skin).multiplyScalar(o.p?.86:1), hair=lin(o.hair), sl=lin(o.sleeve), tr=lin(o.trim), sh=lin(o.shorts), so=lin(o.socks), st=lin(o.sockTrim), bo=lin(o.boots);
    var gk=o.gk, glove=lin(o.glove||"#F4F2EE"), armC=gk?sl:sk, handC=gk?glove:sk, bulk=o.bulk||1;
    function armW(X,y){return sm(-.05,.07,(X-.15)*.9+(1.42-y)*.5);}
    /* torso: hombros anchos, pecho y omóplatos, cintura más estrecha y espalda con su curva */
    loft([R(0,1.505,-.004,.07,.067,[2,1]),R(0,1.491,-.01,.096,.077,[2,1]),R(0,1.47,-.011,.137,.089,[2,1]),R(0,1.442,-.007,.168*bulk,.103,[2,1]),R(0,1.395,.001,.18*bulk,.116,[2,1]),
      R(0,1.32,.007,.183*bulk,.127*bulk,[2,.88,1,.12]),R(0,1.23,.007,.178*bulk,.126*bulk,[2,.6,1,.4]),R(0,1.13,.006,.171*bulk,.124*bulk,[1,.8,2,.2]),R(0,1.04,.004,.174*bulk,.13*bulk,[1,.5,0,.5]),
      R(0,.975,.001,.179*bulk,.142*bulk,[0,1]),R(0,.907,0,.184*bulk,.154*bulk,[0,1]),R(0,.901,0,.15,.1,[0,1])],W,{shirt:true,rg:"shirt",seg:SEG+8,wt:function(x,y,z,b){var k=.4*armW(Math.abs(x),y)*sm(1.2,1.38,y)*sm(.1,.175,Math.abs(x)); return b.length>2?[b[0],b[1]*(1-k),b[2],b[3]*(1-k),x>0?5:8,k]:[b[0],1-k,b[0],0,x>0?5:8,k];},mod:function(x,y,z,a){var c=Math.cos(a), X=Math.abs(x);
      if(o.fem&&c>0) z+=.017*sm(0,.3,c)*g2(X-.066,.05,y-1.315,.058);
      if(c>0) z+=c*(.013*g2(y-1.35,.075,0,1)-.006*g2(y-1.16,.07,0,1)); else z-=c*(-.012*g2(y-1.39,.08,0,1)+.013*g2(y-1.14,.085,0,1)-.013*g2(y-.93,.06,0,1));
      var cw=sm(0,.35,Math.abs(c)); if(c>0) z+=cw*.004*Math.exp(-Math.pow((X-.08)/.07,2)-Math.pow((y-1.35)/.05,2))-cw*.0012*Math.exp(-Math.pow(x/.03,2)-Math.pow((y-1.34)/.07,2));
      else z-=cw*.01*Math.exp(-Math.pow((X-.09)/.05,2)-Math.pow((y-1.36)/.06,2))-cw*.007*Math.exp(-Math.pow(x/.025,2)-Math.pow((y-1.2)/.16,2));
      /* tela suelta: bolsas en la cintura */
      var bg=sm(1.24,1.08,y)*sm(.86,.98,y)*.002; return [x+bg*Math.sin(y*46+a*3),y,z+bg*Math.sin(y*39+a*4+1)+.004*Math.sin((y-.95)*9)*(.7-.3*sm(-.6,.6,c))];}});
    /* pantalón */
    loft([R(0,1.09,.003,.135,.086,[1,.75,2,.25]),R(0,1.03,.002,.142,.092,[1,.5,0,.5]),R(0,.965,0,.148,.1,[0,1]),R(0,.9,0,.158,.114,[0,1]),R(0,.82,0,.13,.108,[0,1]),R(0,.775,0,.05,.06,[0,1])],W,{rg:"shorts2",tk:.6});
    [1,-1].forEach(function(s){
      var u=s>0?5:8, f=u+1, h=u+2, t=s>0?11:14, i=t+1, g=t+2;
      /* manga y brazo */
      /* hombro: esfera en la articulacion, llena la union cuando el brazo sube */
      (function(){var b=[], c=[.178,1.388,-.001], rr=(gk?.053:.052)*(o.fem?.93:1)*(o.slim?.97:1); for(var q=0;q<=8;q++){var t=q/8*PI, v=Math.max(.03,Math.sin(t))*rr; b.push(R(s*c[0],c[1]+Math.cos(t)*rr,c[2],v,v*1.12,[u,1]));} loft(b,sl,{rg:"sleeve",seg:mobile?8:14});
        /* relleno rigido dentro de la manga: evita que se afine al subir el brazo */
        var e=(o.fem?.93:gk?.86:.95), g=[[1.425,.02],[1.418,.042],[1.4,.055],[1.37,.06],[1.33,.055],[1.28,.046],[1.24,.036],[1.22,.02]]; loft(g.map(function(q){return A(s*(.18+.013*clamp((1.42-q[0])/.06,0,1)),q[0],0,q[1]*e,q[1]*1.17*e,[u,1]);}),sl,{rg:"sleeve",seg:mobile?8:14});})();
      if(gk) loft([A(s*.1,1.474,-.008,.014,.03,[2,1]),A(s*.117,1.465,-.007,.036,.056,[2,1]),A(s*.142,1.449,-.005,.054,.071,[2,1]),A(s*.17,1.42,-.002,.0635,.0785,[u,1]),A(s*.193,1.37,.001,.067,.08,[u,1]),A(s*.196,1.3,.001,.062,.073,[u,1]),A(s*.196,1.23,.002,.0585,.0675,[u,1]),A(s*.196,1.18,.001,.062,.068,[u,.94,f,.06]),A(s*.196,1.15,-.001,.059,.0645,[u,.75,f,.25]),A(s*.196,1.128,-.002,.0585,.0635,[u,.48,f,.52]),A(s*.197,1.1,-.001,.0615,.0645,[f,.8,u,.2]),A(s*.198,1.05,.002,.0595,.0615,[f,1]),A(s*.199,.985,.002,.052,.055,[f,1]),A(s*.2,.925,0,.045,.049,[f,1]),A(s*.2,.908,0,.0465,.0505,[f,1]),A(s*.2,.906,0,.0475,.0515,[f,1],tr),A(s*.2,.884,0,.0475,.0515,[f,.8,h,.2],tr),A(s*.2,.882,0,.03,.034,[f,.8,h,.2],tr)],sl,{rg:"sleeve",wt:function(x,y,z,b){if(y<1.17) return b; var X=Math.abs(x), k=armW(X,y)*(1-.94*Math.pow(clamp((.205-X)/.08,0,1),.7)*sm(1.16,1.34,y)); return [u,k,2,1-k];}});
      else {
      loft([A(s*.1,1.474,-.008,.014,.03,[2,1]),A(s*.117,1.465,-.007,.036,.056,[2,1]),A(s*.142,1.449,-.005,.054,.071,[2,1]),A(s*.17,1.42,-.002,.0635,.0785,[u,1]),A(s*.193,1.37,.001,.0685,.082,[u,1]),A(s*.197,1.3,.001,.066,.078,[u,1]),A(s*.199,1.213,0,.0715,.081,[u,1]),A(s*.199,1.21,0,.0725,.082,[u,1],tr),A(s*.199,1.194,0,.0735,.083,[u,1],tr),A(s*.198,1.192,0,.043,.047,[u,1],tr)],sl,{rg:"sleeve",wt:function(x,y){var X=Math.abs(x), k=armW(X,y)*(1-.94*Math.pow(clamp((.205-X)/.08,0,1),.7)*sm(1.16,1.34,y)); return [u,k,2,1-k];}});
      loft([A(s*.194,1.235,.005,.043,.051,[u,1]),A(s*.194,1.21,.006,.0455,.0535,[u,1]),A(s*.195,1.17,.002,.041,.047,[u,.93,f,.07]),A(s*.195,1.15,-.001,.0375,.0425,[u,.75,f,.25]),A(s*.195,1.128,-.003,.0365,.0415,[u,.48,f,.52]),A(s*.196,1.104,-.001,.042,.0445,[f,.8,u,.2]),A(s*.198,1.062,.003,.0465,.047,[f,1]),A(s*.198,1.0,.002,.0395,.041,[f,1]),A(s*.2,.92,0,.027,.0325,[f,1]),A(s*.2,.875,0,.0225,.0285,[f,.5,h,.5])],armC,{rg:"arm",wt:function(x,y,z,b){if(y<1.25) return b; var X=Math.abs(x), k=1-.94*Math.pow(clamp((.205-X)/.066,0,1),.7)*sm(1.16,1.34,y); return [u,k,2,1-k];}});
      }
      var gs=gk?1.45:1;
      /* mano: palma, cuatro dedos por falanges y pulgar; medidas desde la muñeca (u hacia la palma, v hacia los dedos, z hacia el pulgar) */
      (function(){
        var kh=o.fem?.84:gk?1.1:1, fr=gk?1.32:1, H=function(u,v,z){return [s*.195-s*u*kh,.828-v*kh,z*kh];};
        loft([[-.024,.0232,.0292,.65],[-.006,.0246,.0318,.3],[.018,.0236,.0385,0],[.048,.0226,.0432,0],[.07,.0195,.0425,0],[.083,.0125,.037,0],[.087,.003,.02,0]].map(function(q){var k=q[0]<0?(o.slim||1)*(o.fem?.76/.84:1):1; return {c:H(0,q[0],.003),r:[q[1]*kh*k*(gk?1.12:1),q[2]*kh*k*(gk?1.12:1)],b:q[3]?[h,1-q[3],f,q[3]]:[h,1]};}),handC,{});
        /* anillos perpendiculares al dedo: así no se aplasta al doblarse */
        function tubo(open,shut,rr,sg){var fr3=function(P9){return P9.map(function(c,j){var a=P9[Math.max(0,j-1)], b=P9[Math.min(P9.length-1,j+1)], t=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(), ez=new THREE.Vector3(0,0,1).addScaledVector(t,-t.z).normalize(), ex=ez.clone().cross(t); return [c,ex,ez];});}, O=fr3(open), S=fr3(shut), pt=function(Q,j,a){var q=Q[j], u=Math.sin(a)*rr[j]*kh, w=Math.cos(a)*rr[j]*kh; return [q[0][0]+q[1].x*u+q[2].x*w,q[0][1]+q[1].y*u+q[2].y*w,q[0][2]+q[1].z*u+q[2].z*w];};
          loft(open.map(function(c,j){return {c:c,r:[rr[j],rr[j]],b:[h,1]};}),handC,{seg:sg,tubo:function(j,a){return pt(O,j,a);},fist:function(j,a){var p=pt(O,j,a), q=pt(S,j,a); return [q[0]-p[0],q[1]-p[1],q[2]-p[2]];}});}
        [[-1.5,.8],[-.5,.97],[.5,1.04],[1.5,.95]].forEach(function(e,n){
          var z=.003+e[0]*.0205, ch=function(A9){var u=.001,v=.068,o9=[H(u,v,z)]; [.012,.036,.0245,.0165,.0055,.0012].forEach(function(l,j){var a=A9[j]*PI/180; if(j) l*=e[1]; u+=Math.sin(a)*l; v+=Math.cos(a)*l; o9.push(H(u,v,z));}); return o9;};
          tubo(ch([0,7+n,20+n*2,34,40,40]),ch([12,83,128,192,214,214]),[.0112,.0116,.0103,.0094,.0082,.0052,.0006].map(function(r){return r*fr;}),mobile?5:7);
        });
        tubo([H(.004,.012,.022),H(.009,.032,.038),H(.013,.052,.05),H(.015,.07,.0555),H(.016,.0765,.057),H(.016,.078,.0573)],[H(.004,.012,.022),H(.014,.03,.038),H(.03,.0405,.0505),H(.0495,.044,.049),H(.0565,.0455,.0475),H(.058,.046,.0473)],[.0135,.0135,.0112,.0098,.0058,.0006].map(function(r){return r*fr;}),mobile?5:7);
      })();
      /* pernera, pierna, media y bota */
      loft([R(s*.06,.975,0,.06,.07,[0,1]),R(s*.08,.93,-.003,.086,.11,[0,1]),R(s*.09,.86,-.003,.098,.122,[t,1]),R(s*.098,.77,.002,.102,.12,[t,1]),R(s*.104,.62,.006,.112,.129,[t,1]),R(s*.104,.617,.006,.113,.13,[t,1]),R(s*.104,.606,.006,.1135,.1305,[t,1]),R(s*.102,.604,.004,.06,.07,[t,1])],W,{rg:s>0?"shorts":"shorts2",wt:function(x,y,z){var k=sm(.965,.8,y+z*.25); return [t,k,0,1-k];}});
      loft([R(s*.099,.73,.006,.09,.104,[t,1]),R(s*.099,.65,.012,.086,.1,[t,1]),R(s*.097,.58,.012,.075,.087,[t,.95,i,.05]),R(s*.096,.54,.011,.064,.075,[t,.8,i,.2]),R(s*.095,.505,.014,.054,.064,[t,.52,i,.48]),R(s*.095,.478,.01,.0505,.059,[i,.76,t,.24]),R(s*.095,.452,.002,.0495,.0555,[i,.94,t,.06]),R(s*.095,.42,0,.05,.055,[i,1])],sk,{rg:"leg"});
      loft([R(s*.095,.446,0,.05,.055,[i,1],st),R(s*.095,.444,0,.0555,.061,[i,1],st),R(s*.0955,.408,-.004,.0575,.064,[i,1],st),R(s*.0955,.405,-.004,.0575,.064,[i,1]),R(s*.099,.35,-.02,.072,.083,[i,1]),R(s*.098,.28,-.018,.062,.0735,[i,1]),R(s*.096,.19,-.008,.043,.051,[i,1]),R(s*.095,.115,-.004,.033,.0405,[i,.7,g,.3]),R(s*.095,.07,-.004,.035,.043,[g,1])],so,{rg:"sock"});
      loft([R(s*.096,.05,-.08,.008,.012,[g,1]),R(s*.096,.052,-.07,.026,.034,[g,1]),R(s*.096,.06,-.035,.038,.056,[g,1]),R(s*.097,.057,.02,.041,.056,[g,1]),R(s*.099,.045,.075,.047,.044,[g,1]),R(s*.1,.036,.125,.0475,.034,[g,1]),R(s*.0985,.03,.165,.037,.027,[g,1]),R(s*.0965,.024,.187,.013,.012,[g,1]),R(s*.0965,.024,.192,.0005,.0005,[g,1])],bo,{z:true,seg:10,rg:"boot"});
    });
    /* cuello y cabeza */
    loft([R(0,1.625,-.012,.05,.054,[4,1]),R(0,1.565,-.012,.0525,.057,[4,.5,3,.5]),R(0,1.52,-.012,.06,.062,[3,1]),R(0,1.455,-.006,.09,.07,[2,1])],sk);
    hd=true;
    var hs=mobile?20:34, jw=o.jaw||1, YS=[1.8,1.7985,1.793,1.78,1.757,1.735,1.718], hq=mobile?.0095:.0056; for(var yy=1.71;yy>1.572;yy-=hq) YS.push(yy); YS.push(1.568,1.561,1.557,1.554);
    loft(YS.map(function(y){var w=curve(HTY,HW,y)*mix(1,jw,sm(1.66,1.63,y)), zf=curve(HTY,HF,y), zb=curve(HTY,HB,y); return R(0,y,(zf+zb)/2,w,(zf-zb)/2,[4,1]);}),W,{seg:hs,rg:"head",ang:headAng,mod:function(x,y,z,a){return [x,y,Math.cos(a)>0?z+sculpt(x,y,o.f)*sm(0,.25,Math.cos(a)):z];},
      smile:function(x,y,z){if(z<.02) return null; var X=Math.abs(x), sg=x<0?-1:1, q=g2(X-.044,.018,y-1.652,.016), k=(o.p?o.p.sm:1)*g2(X-.031,.0135,y-1.6185,.0125), m=(o.p?o.p.sm:1)*g2(x,.02,y-1.616,.007); return (o.f&&o.f.t?[sg*(.0012*q+.0014*k),.002*q+.0036*k-.0004*m,.0022*q-.0006*k]:[sg*(.003*q+.0026*k),.0042*q+.0046*k-.0008*m,.0048*q-.001*k]);}});
    /* pelo: casco que sigue la línea pintada en la textura */
    var vol=o.vol||1.05, CY=1.675;
    if(o.cut!=="bald"&&!o.p||o.cut==="wave"||o.cap) loft(HP.map(function(q){var r=R(0,CY+(q[0]-CY)*vol,(q[2]+q[3])/2,q[1]*vol,(q[2]-q[3])/2*vol,[4,1]); r.y=q[0]; return r;}),W,{seg:mobile?14:26,rg:"head",ang:headAng,mod:function(x,y,z,a){
      var c=Math.cos(a), line=hairAt(o,a)+.004; if(y<line){var k=.86; return [x*k,mix(CY,y,k),.012+(z-.012)*k];} var e=sm(line,line+.035,y), f=mix(1.012,vol,e)/vol; var fx=mix(1.012,1+(vol-1)*(o.cut==="curly"?1:.45),e)/vol; return [x*fx*(1+cl(a,y)),CY+(y-CY)*f*(1+cl(a,y)*.6)+(c>.2&&o.quiff?.016*c*e*sm(1.805,1.77,y):0)+hv(x,y,c,e,z)+(o.cut==="crest"?.008*e*g2(x,.026,0,1)*(c>-.8?1:0):0),.004+(z-.004)*f*(1+cl(a,y))];}});
    function hv(x,y,c,e,z){return 0;}
    function cl(a,y){return o.cut==="curly"?.035*Math.sin(a*9+y*160)*Math.sin(y*210+a*4):0;}
    if(o.cut==="long") loft([R(0,1.765,-.028,.05,.06,[4,1]),R(0,1.73,-.034,.08,.074,[4,1]),R(0,1.68,-.04,.0875,.07,[4,1]),R(0,1.62,-.05,.0865,.058,[4,1]),R(0,1.56,-.058,.08,.046,[4,.7,3,.3]),R(0,1.51,-.066,.062,.032,[4,.5,3,.5]),R(0,1.495,-.068,.03,.012,[4,.5,3,.5])],hair,{lum:2.3,seg:hs>20?18:12,mod:function(x,y,z,a){return [x*(1+.03*Math.sin(a*11)),y,z*(1+.05*Math.sin(a*13))];}});
    /* mechones: cintas curvas que nacen en el cuero cabelludo y siguen la dirección del peinado */
    function sweep(pts,r,flat,lum,wt){
      var n=mobile?4:6, m=pts.length, base=P.length/3, T=new THREE.Vector3(), N=new THREE.Vector3(), B=new THREE.Vector3(), O=new THREE.Vector3(0,1.67,-.01);
      for(var j=0;j<m;j++){
        T.subVectors(pts[Math.min(m-1,j+1)],pts[Math.max(0,j-1)]).normalize(); N.subVectors(pts[j],O); if(wt) N.y*=.1; N.addScaledVector(T,-N.dot(T)).normalize(); B.crossVectors(T,N);
        var u=j/(m-1), q=r*(wt?Math.pow(Math.sin(PI*(.12+.8*u)),.5):Math.pow(Math.sin(PI*(.16+.8*u)),.75));
        for(var i=0;i<=n;i++){var a=i/n*2*PI, x=pts[j].x+B.x*Math.cos(a)*q+N.x*Math.sin(a)*q*flat, y=pts[j].y+B.y*Math.cos(a)*q+N.y*Math.sin(a)*q*flat, z=pts[j].z+B.z*Math.cos(a)*q+N.z*Math.sin(a)*q*flat, l=lum*(.82+.3*Math.max(0,Math.sin(a)))*(i%2?1.08:.92);
          P.push(x*HS[0]*o.f.w,1.541+(y+fhd(o.f,y)-1.56)*HS[1],z*HS[2]); C.push(hair.r*l,hair.g*l,hair.b*l); M1.push(0,0,0); M2.push(0,0,0); U.push(448/512,1-480/512);
          var k=wt?sm(1.5,1.6,y):1, k2=wt?sm(1.42,1.52,y):1; SI.push(4,3,2,0); SW.push(k,(1-k)*k2,(1-k)*(1-k2),0);}
        if(j) for(i=0;i<n;i++){var p=base+(j-1)*(n+1)+i, q2=p+n+1; IX.push(p,p+1,q2,q2,p+1,q2+1);}
      }
    }
    var hr=0; function hn(){hr++; return hsh(hr*3.7+o.f.w*50)-.5;}
    /* d0 y d1: direcciones desde el centro de la cabeza; lift: altura a mitad de camino; tip: altura en la punta */
    function lock(d0,d1,lift,tip,r,o2){
      o2=o2||{}; var pts=[], m=(mobile?5:7)+(o2.m||0), a=new THREE.Vector3().fromArray(d0).normalize(), b=new THREE.Vector3().fromArray(d1).normalize(), sd=new THREE.Vector3().crossVectors(a,b).normalize(), ph=hn()*6;
      for(var j=0;j<m;j++){var u=j/(m-1), v=new THREE.Vector3().lerpVectors(a,b,u); if(o2.up) v.y+=o2.up*Math.sin(PI*u); v.normalize(); var h=(o2.b==null?.003:o2.b)+lift*Math.pow(Math.sin(PI*Math.min(1,u*.93+.07)),.8)+tip*u*u, w=(o2.w||0)*Math.sin(u*(o2.f||7)+ph);
        pts.push(new THREE.Vector3(v.x*(.0765+h)+sd.x*w,1.69+v.y*(.109+h)+sd.y*w,-.007+v.z*(.1035+h)+sd.z*w));}
      sweep(pts,r*(1+hn()*.35),o2.fl||.5,(o.p.lm||1.5)*(1+hn()*.5));
    }
    var hq2=mobile?.6:1, S9=o.cut, n9, z9, i9, s9;
    if(o.p&&o.p.hair&&o.p.str) o.p.str.forEach(function(q){lock(q[0],q[1],q[2]||.016,.004,q[3]||.0042,q[4]||{w:.002});});
    if(S9==="side"||S9==="wave"){
      var J9=o.p.part, wv=S9==="wave"; n9=Math.round((wv?17:19)*hq2);
      for(i9=0;i9<n9;i9++){z9=mix(.74,-.62,i9/(n9-1)); var fr=sm(.1,.7,z9), yy9=Math.sqrt(Math.max(.1,1-z9*z9));
        lock([J9+hn()*.1,yy9,z9],[-.9,.3+.22*fr+hn()*.12,z9*.85+(o.p.fwd||0)*fr],o.p.vol*(.55+.6*fr)*(1+hn()*.35),o.p.tip||0,.0165,{up:.12*fr,w:wv?.006:.0015,f:wv?8:4});
        lock([J9+.02,yy9,z9],[.95,.18+hn()*.12,z9*.8],o.p.vol*(wv?.75:.4)*(.6+.5*fr),0,.0145,{w:wv?.005:.001,f:8});}
      for(i9=0;i9<10*hq2;i9++) lock([J9-.12-i9*.075,.8-.02*i9,.68],[-.55-.04*i9+hn()*.1,.62-.015*i9,.62+(o.p.fwd||0)],o.p.vol*1.15,o.p.tip||0,.0125,{up:.2,w:wv?.006:.001,f:8});
      (o.p.str||[]).forEach(function(q){lock(q[0],q[1],.012,.002,.0045,{w:.002});});
    }
    if(S9==="curtain"){n9=Math.round(16*hq2); [1,-1].forEach(function(s){for(i9=0;i9<n9;i9++){z9=mix(.7,-.7,i9/(n9-1)); var fr=sm(0,.65,z9); lock([s*.03,Math.sqrt(1-z9*z9),z9],[s*.97,-.02-.1*fr+hn()*.12,z9*.75-.08*fr],.021*(.55+.55*fr)*(1+hn()*.2),.002,.0165,{up:.16*fr,w:.002,f:5});}
      for(i9=0;i9<5;i9++) lock([s*(.03+i9*.05),.79,.66],[s*(.8+i9*.03),.2-i9*.05,.56-i9*.05],.024,0,.011,{up:.22});});}
    if(S9==="slick"){n9=Math.round(21*hq2); for(i9=0;i9<n9;i9++){var x9=mix(-.82,.82,i9/(n9-1)); lock([x9*.82,.66-.12*x9*x9,.74-.3*x9*x9],[x9*1.05,.35,-.85],.0155*(1-.55*x9*x9)*(1+hn()*.3),0,.0145,{up:.5,w:.0015,f:6});}
      [1,-1].forEach(function(s){for(i9=0;i9<8*hq2;i9++) lock([s*.93,.42-i9*.05,.4-i9*.03],[s*.8,.1-i9*.08,-.65],.008,.001,.013);});}
    if(S9==="top"){n9=Math.round(125*hq2); for(i9=0;i9<n9;i9++){var u9=(i9+.5)/n9, th=i9*2.39996, sp=Math.sqrt(u9)*.86, dx=Math.sin(th)*sp, dz=Math.cos(th)*sp*.95-.04; lock([dx,Math.sqrt(Math.max(.12,1-dx*dx-dz*dz)),dz],[dx*1.15+hn()*.3,Math.sqrt(Math.max(.12,1-dx*dx-dz*dz))+.1,dz+.26+hn()*.2],.012,.021*(1-.45*u9)+.007*hn(),.0088,{w:.0065,f:9.5,b:.003,fl:.8,m:mobile?0:3});}}
    if(S9==="curls"){n9=Math.round(165*hq2); for(i9=0;i9<n9;i9++){var u9=(i9+.5)/n9, th=i9*2.39996, cy9=1-u9*.95, sr=Math.sqrt(1-cy9*cy9), dx=Math.sin(th)*sr, dz=Math.cos(th)*sr; if(dz>.4&&cy9<.64||cy9<.12) continue; lock([dx,cy9,dz],[dx+hn()*.55,cy9+hn()*.4-.05,dz+hn()*.55],.013,.013+.014*hn(),.0084,{w:.0088,f:10,b:.004,fl:.85,m:mobile?1:4});}}
    if(S9==="loose"){
      loft([R(0,1.795,-.03,.03,.04,[4,1]),R(0,1.775,-.026,.06,.07,[4,1]),R(0,1.73,-.034,.088,.08,[4,1]),R(0,1.67,-.042,.096,.074,[4,1]),R(0,1.6,-.054,.1,.058,[4,1]),R(0,1.53,-.07,.104,.044,[4,.5,3,.5]),R(0,1.45,-.092,.106,.034,[3,.4,2,.6]),R(0,1.36,-.108,.09,.026,[2,1]),R(0,1.3,-.108,.045,.012,[2,1])],hair,{lum:1.7,seg:18,mod:function(x,y,z,a){return [x*(1+.05*Math.sin(a*9+y*30)),y,z*(1+.05*Math.sin(a*13))];}});
      [1,-1].forEach(function(s){for(i9=0;i9<(mobile?6:11);i9++){var e9=i9/(mobile?5:10), q9=[[.004,1.803-.004*e9,.05-.09*e9],[.035,1.797-.004*e9,.062-.1*e9],[.06+.01*e9,1.766,.06-.095*e9],[.0795+.007*e9,1.715,.036-.075*e9],[.088+.006*e9,1.655,.02-.06*e9],[.092+.012*e9,1.59,.022-.05*e9],[.1+.016*e9,1.52,.045-.04*e9],[.104+.014*e9,1.44,.09-.055*e9],[.094+.02*e9,1.36,.118-.06*e9],[.086+.024*e9,1.295+.03*hn(),.124-.06*e9]];
        var cv9=new THREE.CatmullRomCurve3(q9.map(function(q,k){var w=k>4?.008*Math.sin(k*1.7+i9*.9):0; return new THREE.Vector3(s*(q[0]+w),q[1],q[2]+w*.6);})); sweep(cv9.getPoints(mobile?10:18),.0125,.55,(o.p.lm||1.5)*(1+hn()*.55),true);}});
    }
    if(o.cap){var cc=lin("#2C3048"); loft(HP.filter(function(q){return q[0]>1.72;}).map(function(q){var v=1.13; return R(0,1.675+(q[0]-1.675)*1.13,(q[2]+q[3])/2,q[1]*v,(q[2]-q[3])/2*v,[4,1]);}).concat([R(0,1.7185,-.006,.0835,.1125,[4,1]),R(0,1.718,-.007,.077,.1,[4,1])]),cc,{seg:hs,lum:1.5,mod:function(x,y,z){return [x,y+.019*sm(.02,.09,z)*Math.max(0,1-Math.pow(x/.08,2))*sm(1.752,1.722,y),z];}});
      loft([R(0,1.757,.07,.08,.008,[4,1]),R(0,1.7565,.1,.079,.005,[4,1]),R(0,1.7535,.13,.07,.0045,[4,1]),R(0,1.7495,.153,.05,.004,[4,1]),R(0,1.747,.164,.026,.003,[4,1]),R(0,1.7455,.168,.003,.001,[4,1])],cc,{z:true,seg:16,lum:1.5,mod:function(x,y,z){return [x,y-.005-5*x*x-.008*Math.pow(Math.abs(x)/.08,3),z];}});}
    if(o.band) loft([R(0,1.733,-.006,.078*vol,.1*vol,[4,1]),R(0,1.732,-.006,.0835*vol,.1085*vol,[4,1]),R(0,1.718,-.006,.0845*vol,.11*vol,[4,1]),R(0,1.717,-.006,.078*vol,.1*vol,[4,1])],lin(o.band),{seg:hs});
    if(o.tail) loft([R(0,1.735,-.1,.012,.012,[4,1]),R(0,1.72,-.125,.03,.026,[4,1]),R(0,1.66,-.142,.027,.024,[4,1]),R(0,1.58,-.135,.018,.016,[4,1]),R(0,1.54,-.128,.003,.003,[4,1])],hair,{seg:8});
    var lip=lin(o.skin).multiply(new THREE.Color(.62,.4,.4)), sk2=lin(o.skin).multiplyScalar(.82);
    var ei=o.f.t&&o.f.t.ear||0; if(o.cut!=="loose") [1,-1].forEach(function(s){loft([R(s*.0755,1.699,-.004,.002,.004,[4,1]),R(s*(.08-ei),1.689,-.006,.0075-ei*.4,.0165,[4,1],sk2),R(s*(.0785-ei),1.668,-.003,.006-ei*.3,.013,[4,1]),R(s*.0745,1.648,.002,.005,.007,[4,1],sk2),R(s*.073,1.643,.003,.002,.003,[4,1])],sk,{seg:mobile?6:9});});
    /* sonrisa: guardada dentro de la cabeza; solo sale al celebrar */
    (function(){
      mouth=P.length/3;
    })();

    [1,-1].forEach(function(s){
      var nx=8, lid=lin(o.skin).multiplyScalar(.86), lash=new THREE.Color(.022,.012,.01), rows=[[.0088,lid,.0006],[.005,lid,.0022],[.0005,lid,.0026],[-.0032,lid,.0022],[-.0034,lash,.0026],[-.0052,lash,.0018]], base=P.length/3;
      rows.forEach(function(w){for(var i=0;i<=nx;i++){var u=i/nx*2-1, x=s*.0303+.0165*u, y=1.6862+(w[0]>0?w[0]*(1-.75*u*u):w[0]*(1-.55*u*u)), wq=warp(o.f,x,y), z=headZ(x,y,jw,o.f)+w[2]*(1-.4*u*u)+.0012, x0=s*.02, y0=1.68, z0=.03;
        P.push(x0*HS[0],1.541+(y0-1.56)*HS[1],z0*HS[2]); LD.push([P.length-3,(wq[0]-x0)*HS[0],(wq[1]-y0)*HS[1],(z-z0)*HS[2]]); M1.push(0,0,0); M2.push(0,0,0); C.push(w[1].r,w[1].g,w[1].b); U.push(448/512,1-480/512); SI.push(4,0,0,0); SW.push(1,0,0,0);}});
      for(var j=0;j<rows.length-1;j++) for(var k=0;k<nx;k++){var p=base+j*(nx+1)+k,q=p+nx+1; IX.push(p,q,p+1,q,q+1,p+1);}
    });
    var M3=new Float32Array(P.length); LD.forEach(function(q){M3[q[0]]=q[1]; M3[q[0]+1]=q[2]; M3[q[0]+2]=q[3];});

    var g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));
    g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(SI,4)); g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(SW,4)); g.setIndex(IX);
    g.morphAttributes.position=[new THREE.Float32BufferAttribute(M1,3),new THREE.Float32BufferAttribute(M2,3),new THREE.BufferAttribute(M3,3)]; g.morphTargetsRelative=true;
    g.computeVertexNormals(); var N=g.attributes.normal;
    (function(){var S=[], i, j, out=[]; for(i=0;i<LS.length;i++) for(j=LS[i][0];j<LS[i][1];j++) if(P[j*3+1]>1.24&&P[j*3+1]<1.5&&Math.abs(P[j*3])>.05) S.push(j);
      S.forEach(function(p){var X=P[p*3],Y=P[p*3+1],Z=P[p*3+2],a=0,b=0,c=0; S.forEach(function(q){var dx=P[q*3]-X,dy=P[q*3+1]-Y,dz=P[q*3+2]-Z,d=dx*dx+dy*dy+dz*dz; if(d>.0049) return; var w=Math.exp(-d/.0011); if(N.getX(q)*N.getX(p)+N.getY(q)*N.getY(p)+N.getZ(q)*N.getZ(p)<-.1) return; a+=N.getX(q)*w; b+=N.getY(q)*w; c+=N.getZ(q)*w;});
        var k=sm(1.24,1.32,Y)*sm(.05,.09,Math.abs(X))*.9, l=Math.hypot(a,b,c)||1, nx=mix(N.getX(p),a/l,k), ny=mix(N.getY(p),b/l,k), nz=mix(N.getZ(p),c/l,k), m=Math.hypot(nx,ny,nz)||1; out.push(nx/m,ny/m,nz/m);});
      S.forEach(function(p,i){N.setXYZ(p,out[i*3],out[i*3+1],out[i*3+2]);});})();
    for(var mi=mouth;mi<N.count;mi++) N.setXYZ(mi,0,-.1,.99);
    seams.forEach(function(q){var x=N.getX(q[0])+N.getX(q[1]),y=N.getY(q[0])+N.getY(q[1]),z=N.getZ(q[0])+N.getZ(q[1]),l=Math.hypot(x,y,z)||1; N.setXYZ(q[0],x/l,y/l,z/l); N.setXYZ(q[1],x/l,y/l,z/l);});
    return g;
  }
  function cv(w,h,fn){var c=document.createElement("canvas"); c.width=w; c.height=h; fn(c.getContext("2d"),w,h); return c;}
  /* arrugas: crestas de tela iluminadas desde arriba. Cada una: u0,v0,u1,v1,ancho,fuerza */
  function relief(w,h,L,ao){return cv(w,h,function(x){
    var im=x.createImageData(w,h), D=im.data, ar=h/w*(w>h?1:1);
    for(var j=0;j<h;j++) for(var i=0;i<w;i++){
      var u=i/w, v=j/h, sd=0;
      for(var q=0;q<L.length;q++){var r=L[q], ex=r[2]-r[0], ey=(r[3]-r[1])*ar, px=u-r[0], py=(v-r[1])*ar; if(px>.6) px-=1; if(px<-.6) px+=1; var l=Math.sqrt(ex*ex+ey*ey), nx=-ey/l, ny=ex/l, t=(px*ex+py*ey)/(l*l), d=px*nx+py*ny+.012*Math.sin(t*3+q); if(t<-.15||t>1.15||d>r[4]*3||d<-r[4]*3) continue;
        d/=r[4]; if(ny>0||(ny===0&&nx>0)) d=d; else d=-d; sd+=-d*Math.exp(-d*d)*2.3*r[5]*Math.sin(PI*clamp((t+.15)/1.3,0,1));}
      sd-=ao?ao(u,v):0; var o=(j*w+i)*4, c=sd>0?255:0; D[o]=D[o+1]=c; D[o+2]=sd>0?255:18; D[o+3]=Math.min(150,Math.abs(sd)*(sd>0?105:235));
    }
    x.putImageData(im,0,0);});}
  var DET=null, jobs=[]; function* makeDet(){
    var q=mobile?.5:1, L=[[.03,.3,.17,.46,.022,.5],[.47,.3,.33,.46,.022,.5],[.02,.36,.12,.6,.02,.42],[.48,.36,.38,.6,.02,.42],[.53,.3,.67,.5,.024,.5],[.97,.3,.83,.5,.024,.5],[.52,.4,.62,.68,.02,.42],[.98,.4,.88,.68,.02,.42],
      [.05,.66,.21,.76,.02,.55],[.45,.64,.29,.77,.02,.55],[.09,.8,.27,.72,.018,.4],[.41,.83,.24,.8,.018,.4],[.55,.7,.72,.78,.022,.5],[.95,.68,.78,.8,.022,.5],[.6,.86,.76,.8,.018,.4],
      [.08,.84,.07,1,.018,.45],[.17,.87,.185,1,.016,.4],[.27,.85,.26,1,.018,.45],[.36,.88,.35,1,.016,.4],[.44,.85,.45,1,.018,.45],[.58,.85,.57,1,.018,.45],[.69,.87,.7,1,.018,.45],[.8,.86,.79,1,.018,.4],[.91,.85,.92,1,.018,.45],[.13,.1,.1,.3,.018,.3],[.37,.1,.4,.3,.018,.3],[.63,.1,.6,.32,.018,.3],[.87,.1,.9,.32,.018,.3]];
    function side(u){var d=Math.min(u,Math.abs(u-.5),1-u); return 1-sm(0,.1,d);}
    var o={shirt:relief(256*q,128*q,L,function(u,v){return .34*side(u)*sm(.22,.4,v)*(1-.4*v)+.16*g2(v-.47,.07,Math.min(Math.abs(u-.18),Math.abs(u-.32)),.07);}),
      shorts:(yield,relief(64*q,96*q,[[.1,.1,.3,.5,.05,.5],[.45,.15,.3,.6,.05,.5],[.15,.55,.12,1,.045,.5],[.3,.5,.33,1,.045,.45],[.45,.5,.47,1,.045,.5],[.62,.2,.7,1,.05,.5],[.85,.2,.82,1,.05,.5]],function(u,v){return .2*side(u)+.25*(1-sm(0,.25,v));})),
      sleeve:(yield,relief(32,32,[[.1,.3,.4,.7,.07,.5],[.6,.25,.9,.6,.07,.5],[.2,.75,.5,.9,.06,.4]],function(u,v){return .22*sm(.55,.95,v);})),
      sock:(yield,relief(48,64,[[0,.42,.5,.45,.03,.25],[.5,.8,1,.83,.03,.4],[0,.84,.5,.88,.03,.4],[.1,.25,.14,.7,.05,.3],[.4,.25,.36,.7,.05,.3]],function(u,v){return .16*side(u)+.2*sm(.7,1,v);})),
      /* rótula y cuádriceps hacia delante (u=.25); corva y gemelo detrás */
      leg:(yield,relief(32,64,[[.17,.1,.22,.55,.05,.45],[.33,.1,.28,.55,.05,.45],[.15,.66,.35,.66,.035,.5]],function(u,v){return .26*side(u)+.4*g2(u-.25,.1,v-.88,.05)+.22*g2(Math.abs(u-.25)-.12,.05,v-.77,.09)-.34*g2(u-.25,.07,v-.77,.055)+.35*g2(u-.75,.14,v-.76,.06)+.35*(1-sm(0,.42,v));})),
      arm:(yield,relief(32,64,[[.6,.45,.7,.8,.06,.4],[.3,.42,.25,.8,.06,.4]],function(u,v){return .2*side(u)+.4*(1-sm(.05,.24,v))+.3*g2(u-.75,.12,v-.36,.03)+.22*g2(u-.25,.14,v-.38,.03);}))};
    yield; o.weave=cv(256*q,128*q,function(x,w,h){for(var j=0;j<h;j++) for(var i=0;i<w;i++){var a=hsh(i*3.1+j*57.7); x.fillStyle=(i+j)%2?"rgba(0,0,0,"+(.03+a*.07)+")":"rgba(255,255,255,"+a*.05+")"; x.fillRect(i,j,1,1);}});
    /* cara y pelo, por capas: cada jugador las tiñe con su color */
    var w=288*q,h=256*q, N=["shade","light","lips","eyes","iris","brow","beard","hair","streak","bare","glow"], im={}, X=cv(1,1,function(){}).getContext("2d"); N.forEach(function(n){im[n]=X.createImageData(w,h);});
    function put(n,i,r,g,b,a){var d=im[n].data; i*=4; d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=clamp(a,0,1)*255;}
    var ns=[]; for(var i=0;i<w;i++) ns.push(hsh(i*1.7));
    for(var j=0;j<h;j++){if(j%16===0) yield; var y=1.803-.255*(j/q-1.5)/253, wy=curve(HTY,HW,clamp(y,1.5545,1.7995)); for(i=0;i<w;i++){
      var a=headAng(clamp((i/q-1.5)/285,0,1)), c=Math.cos(a), x=Math.sin(a)*wy, A1=Math.abs(x), p=j*w+i, nz=hsh(p*.37)-.5, k9=i+(5*Math.sin(j*.09+i*.05)+3*Math.sin(j*.23+i*.11))*q, st=(ns[((k9|0)+w)%w]*.5+ns[(((k9/3)|0)+w)%w]*.5-.5)*1.2+(hsh(((i/2)|0)*3.1+((j/7)|0)*17.7)-.5)*.5;
      var hl=hairLine(c)+.005*st+.002*nz, hm=sm(hl-.004,hl+.004,y); put("hair",p,0,0,0,hm); put("streak",p,st>0?255:0,st>0?240:0,st>0?220:0,hm*(Math.abs(st)*.3+(st<0?0:.25*g2(y-1.768,.013,a,1.2))));
      if(c<=0){put("shade",p,20,4,0,.3*sm(1.6,1.56,y)); put("bare",p,20,4,0,.3*sm(1.6,1.56,y)); put("beard",p,0,0,0,0); continue;}
      var nl=Math.abs((A1-.0175)-(1.647-y)*.42)/.0028;
      var sh=.6*g2(A1-.027,.0175,y-1.6945,.0075)+.26*g2(A1-.031,.0165,y-1.6735,.0055)+.36*g2(A1-.0125,.0055,y-1.688,.0105)+.3*g2(A1-.0135,.0042,y-1.657,.0105)+.75*g2(A1-.0062,.0036,y-1.6425,.0024)+.34*g2(x,.013,y-1.6385,.0032)+(y<1.648&&y>1.61?.11*Math.exp(-nl*nl):0)
        +.34*g2(x,.017,y-1.6035,.0042)+.2*sm(.04,.066,A1)*g2(y-1.628,.03,0,1)+.55*sm(1.59,1.558,y)+.34*sm(.048,.078,A1)+.16*g2(A1-.058,.012,y-1.7,.02)+.95*g2(y-1.6172,.0012,Math.max(0,A1-.02),.003)+.09*nz;
      put("shade",p,28,6,2,sh);
      put("bare",p,28,6,2,sh-.27*g2(A1-.027,.0175,y-1.6945,.0075)-.36*g2(A1-.0125,.0055,y-1.688,.0105)-.3*g2(A1-.0135,.0042,y-1.657,.0105)-.75*g2(A1-.0062,.0036,y-1.6425,.0024)-.34*g2(x,.013,y-1.6385,.0032)-(y<1.648&&y>1.61?.11*Math.exp(-nl*nl):0)-.95*g2(y-1.6172,.0012,Math.max(0,A1-.02),.003));
      put("glow",p,255,238,215,.2*g2(x,.034,y-1.724,.013)+.2*g2(A1-.045,.014,y-1.6645,.0085)+.18*g2(x,.013,y-1.579,.007));
      put("light",p,255,238,215,.2*g2(x,.034,y-1.724,.013)+.34*g2(x,.0042,y-1.67,.016)+.3*g2(x,.006,y-1.6545,.0055)+.2*g2(A1-.045,.014,y-1.6645,.0085)+.18*g2(x,.013,y-1.579,.007)+.2*g2(x,.012,y-1.6118,.0025));
      var tl=A1/.0255, lu=tl<1?1.6172+.0074*Math.pow(1-tl*tl,.7)-.0016*Math.exp(-Math.pow(x/.004,2)):0, ll=tl<1?1.6172-.0092*Math.sqrt(1-tl*tl):9; put("lips",p,0,0,0,tl<1?sm(ll-.001,ll+.0012,y)*(1-sm(lu-.001,lu+.0012,y))*.8:0);
      /* ojo: blanco, iris, pupila, brillo y pestañas */
      var ex=(A1-.0305)/.0142, ey=y-1.6848-.0012*ex, er=Math.hypot(A1-.0302,ey+.0002), up=.0055*Math.sqrt(Math.max(0,1-ex*ex)), lo=-.0046*Math.max(0,1-ex*ex), E=[222,214,206];
      if(Math.abs(ex)<1&&ey<up+.0022&&ey>lo-.0008){ if(ey>up-.0014) E=[24,14,12]; else if(ey<lo) E=[120,78,66]; else if(er<.0026) E=[8,6,8]; else if(er<.0058) E=[150,150,150]; else if(ey>up-.003) E=[160,150,146]; if(ey<up-.0014&&Math.hypot(x-(x>0?.0318:-.0288),ey-.0018)<.0013) E=[255,255,255]; put("eyes",p,E[0],E[1],E[2],1); put("iris",p,0,0,0,er>=.0026&&er<.0058&&ey<up-.0014&&ey>lo?1:0);} else put("eyes",p,0,0,0,0);
      var bt=(A1-.0125)/.04, by=1.7005+.0052*Math.sin(PI*clamp(bt*.72,0,1)), bw=.0036*(1-.55*bt); put("brow",p,0,0,0,bt>0&&bt<1?(1-sm(bw*.6,bw*1.25,Math.abs(y-by)))*(.8+.5*nz)*Math.min(1,bt*7)*Math.min(1,(1-bt)*5):0);
      var top=mix(1.6365,1.672,sm(.026,.07,A1)), bd=(1-sm(top-.006,top+.004,y))*sm(1.552,1.566,y+.01), mh=tl<1.12?g2(tl,1.1,y-1.6165,.0085):0; bd*=1-clamp(mh*1.35,0,1); if(A1<.012&&y>1.6335) bd*=.6; put("beard",p,0,0,0,bd*(.86+.6*nz));
    }}
    N.forEach(function(n){o[n]=cv(w,h,function(x){x.putImageData(im[n],0,0);});});
    return o;
  }
  /* las texturas se pintan de una en una durante la cuenta atrás, para no frenar la página */
  function work(all){do{var j=jobs.shift(); if(j) j();}while(all&&jobs.length);}
  /* caras y pelo del equipo: dos hojas de 3 x 3, 56 puntos entre pupilas, proyectadas de frente como en los juegos de PS2 */
  var PTX={on:{value:0},f:{value:null},h:{value:null}}; (function(){var n=0; ["faces","hair"].forEach(function(q,i){new THREE.TextureLoader().load("/site/match/"+q+".webp",function(t){if(i) t.magFilter=THREE.NearestFilter; PTX[i?"h":"f"].value=t; trash.push(t); if(++n===2) PTX.on.value=1;});});})();
  var TXG="uniform float uT;uniform vec2 uC;uniform float uK;uniform vec3 uB;uniform sampler2D uX;vec2 txq(vec3 p){return vec2(p.x/"+(.0664*HS[0]).toFixed(5)+",("+(1.541+(1.6846-1.56)*HS[1]).toFixed(5)+"-p.y)/"+(.0686*HS[1]).toFixed(5)+");}"+
    "vec4 txs(vec2 q){vec2 t=clamp(vec2((88.+q.x*56.)/176.,(108.+q.y*56.)/232.),.006,.994);t=(uC+t)/uK;vec4 c=texture2D(uX,vec2(t.x,1.-t.y));c.rgb=pow(c.rgb,vec3(2.2));return c;}\n";
  function txu(s,o,k){s.uniforms.uT=PTX.on; s.uniforms.uX=PTX[k]; s.uniforms.uC={value:new THREE.Vector2(o.tx%(k==="f"?5:3),Math.floor(o.tx/(k==="f"?5:3)))}; s.uniforms.uK={value:k==="f"?5:3}; s.uniforms.uB={value:lin(o.skin).multiplyScalar(.774)};}
  function skinTex(o){
    var X0,W0=mobile?256:o.big?1024:512, t=A.ctex(W0,W0,function(x){X0=x;}); jobs.push(function(){paint(X0); t.needsUpdate=true;}); return t;
    function paint(x){
      var w=512, H=256, back=w*.75, front=w*.25; x.setTransform(W0/512,0,0,W0/512,0,0);
      x.fillStyle=o.shirt; x.fillRect(0,0,w,H);
      if(o.kind==="pak"){
        x.fillStyle="#790ED8"; for(var i=-1;i<9;i++){x.beginPath(); x.moveTo(i*w/8,H); x.lineTo(i*w/8+w/16,H); x.lineTo(i*w/8+w/16+H*.5,0); x.lineTo(i*w/8+H*.5,0); x.fill();}
        x.fillStyle="#FFD23F"; x.fillRect(0,0,w,H*.05); x.fillRect(0,H*.965,w,H*.035);
        x.beginPath(); x.moveTo(front-26,0); x.lineTo(front,H*.13); x.lineTo(front+26,0); x.fill(); x.fillStyle=o.skin; x.beginPath(); x.moveTo(front-16,0); x.lineTo(front,H*.075); x.lineTo(front+16,0); x.fill();
        crest(x,front+36,H*.24,1);
        /* patrocinador: la palabra Paktum con su letra original, tomada del logotipo de la página */
        if(WORD.length){x.save(); x.translate(front-68,H*.375); x.scale(.21,.21); x.translate(-197,-12); x.fillStyle="#fff"; WORD.forEach(function(p){x.fill(p);}); x.restore();}
      } else if(o.kind==="gk"&&o.cap){
        crest(x,front+36,H*.24,1,"#17171B"); if(WORD.length){x.save(); x.translate(front-68,H*.375); x.scale(.21,.21); x.translate(-197,-12); x.fillStyle="#17171B"; WORD.forEach(function(p){x.fill(p);}); x.restore();}
        x.fillStyle="#17171B"; x.fillRect(0,0,w,H*.05); x.fillRect(0,H*.965,w,H*.035);
      } else if(o.kind==="xls"){
        x.strokeStyle="#5FAE84"; x.lineWidth=2; x.beginPath(); for(i=0;i<=16;i++){x.moveTo(i*w/16,0);x.lineTo(i*w/16,H);} for(i=0;i<=11;i++){x.moveTo(0,i*H/11);x.lineTo(w,i*H/11);} x.stroke();
        x.fillStyle="#17653B"; x.fillRect(0,0,w,H*.05); x.fillRect(0,H*.965,w,H*.035);
        x.beginPath(); x.moveTo(front-26,0); x.lineTo(front,H*.13); x.lineTo(front+26,0); x.fill(); x.fillStyle=o.skin; x.beginPath(); x.moveTo(front-16,0); x.lineTo(front,H*.075); x.lineTo(front+16,0); x.fill();
        x.textAlign="center"; x.textBaseline="middle"; x.font="900 "+Math.round(H*.135)+"px Figtree, Arial, sans-serif"; x.lineWidth=7; x.lineJoin="round"; x.strokeStyle="#F7FBF8"; x.strokeText("EXCEL",front,H*.45); x.fillStyle="#17653B"; x.fillText("EXCEL",front,H*.45); cell(x,front+36,H*.245);
      }
      x.textAlign="center"; x.textBaseline="middle"; x.font="900 "+Math.round(H*(o.num.length>2?.3:.44))+"px Figtree, Arial, sans-serif";
      x.lineWidth=9; x.lineJoin="round"; x.strokeStyle=o.kind==="xls"?"#fff":"rgba(0,0,0,.25)"; x.strokeText(o.num,back,H*.44); x.fillStyle=o.numC; x.fillText(o.num,back,H*.44);
      x.drawImage(DET.weave,0,0,512,256); x.globalAlpha=.5; x.drawImage(DET.shirt,0,0,512,256); x.globalAlpha=1;
      /* zonas en gris: el color lo pone cada vértice */
      x.fillStyle="#E3E3E3"; x.fillRect(288,256,224,256); ["sock","leg","arm","sleeve"].forEach(function(n){var r=RG[n]; x.drawImage(DET[n],r[0],r[1],r[2],r[3]);});
      [RG.shorts,RG.shorts2].forEach(function(r,i){x.fillStyle=o.shorts; x.fillRect(r[0],r[1],r[2],r[3]); if(!i&&o.num){x.save(); x.translate(r[0]+17,r[1]+76); x.scale(.62,1); x.font="900 "+(o.num.length>2?20:25)+"px Figtree, Arial, sans-serif"; x.fillStyle="#fff"; x.fillText(o.num,0,0); x.restore();}
        x.fillStyle=o.trim; x.fillRect(r[0],r[1]+108,r[2],4); x.drawImage(DET.shorts,r[0],r[1],r[2],r[3]); x.fillStyle="rgba(0,0,0,.6)"; x.fillRect(r[0],r[1]+114,r[2],14);});
      var r=RG.sock; x.fillStyle="rgba(0,0,0,.07)"; for(i=0;i<128;i+=4) x.fillRect(r[0],r[1]+i,r[2],1.4);
      /* bota: suela, cordones y franja clara */
      r=RG.boot; x.fillStyle="#2B2730"; x.fillRect(r[0]+37,r[1],22,64); x.fillStyle="rgba(255,255,255,.8)"; [2,29].forEach(function(u){x.save(); x.translate(r[0]+u,r[1]+26); x.transform(1,0,0,1,0,0); for(var e=0;e<3;e++) x.fillRect(-2,e*6,7,3); x.restore();}); x.fillStyle="rgba(20,10,20,.55)"; for(i=0;i<5;i++) x.fillRect(r[0]+12,r[1]+22+i*4,8,1.6);
      x.fillStyle="#fff"; r=RG.flat; x.fillRect(r[0],r[1],r[2],r[3]);
      /* cabeza */
      r=RG.head; x.fillStyle=o.skin; x.fillRect(r[0],r[1],r[2],r[3]); if(o.p) return portrait(x,o,r);
      function lay(n,c,al){var im=DET[n]; if(c) im=cv(im.width,im.height,function(y,w,h){y.drawImage(DET[n],0,0); y.globalCompositeOperation="source-in"; y.fillStyle=c; y.fillRect(0,0,w,h);}); x.globalAlpha=al==null?1:Math.min(1,al); x.drawImage(im,r[0],r[1],r[2],r[3]); x.globalAlpha=1;}
      /* zona de la barba: perilla o bigote */
      function part(a,b,fn){if(!a) return fn(); x.save(); x.beginPath(); x.rect(r[0]+144-a,r[1]+b[0],a*2,b[1]-b[0]); x.clip(); fn(); x.restore();}
      lay("lips","rgb("+lipC(o.skin)+")",o.f.lp>.1?.9:.65); lay("beard",o.hair,o.stub||0);
      if(o.beard) part(o.beard==="goatee"?31:o.beard==="tache"?30:0,o.beard==="tache"?[158,182]:[158,256],function(){lay("beard",o.hair,.88);});
      lay("shade",null,o.f.sh); if(o.f.sh>1) lay("shade",null,o.f.sh-1); lay("light"); lay("eyes"); lay("iris",o.eye,.72);
      if(o.brow>1){x.save(); x.translate(0,-1.6); lay("brow",o.hair,.8); x.restore();} lay("brow",o.hair,o.brow<1?.6:.95);
      if(o.cut!=="bald"){lay("hair",o.hair,o.cut==="buzz"?.72:1); lay("streak",null,o.cut==="buzz"?.4:1);} else lay("hair",o.hair,.16);
    }
  }
  /* retrato: ojos, cejas, boca, barba pelo a pelo, arrugas y lunares propios */
  var AT=[]; (function(){for(var i=0;i<=400;i++) AT.push(headAng(i/400));})();
  function rgba(h,k,al){var n=parseInt(h.slice(1),16), g=function(v){return clamp(v*k,0,255)|0;}; return "rgba("+g(n>>16)+","+g((n>>8)&255)+","+g(n&255)+","+al+")";}
  function portrait(x,o,r){
    var p=o.p, q=0; if(o.gen) x.globalAlpha=1; function rn(){q++; return hsh(q*1.37+o.f.w*91);}
    function tA(a){var lo=0,hi=400; while(hi-lo>1){var m=(lo+hi)>>1; if(AT[m]<a) lo=m; else hi=m;} return (lo+(a-AT[lo])/((AT[hi]-AT[lo])||1))/400;}
    function px(X,y){return r[0]+1.5+285*tA(Math.asin(clamp(X/curve(HTY,HW,clamp(y,1.5545,1.7995)),-1,1)));}
    function py(y){return r[1]+1.5+(1.803-y)/.255*253;}
    function line(a,w,c,close){x.beginPath(); a.forEach(function(v,i){var X=px(v[0],v[1]),Y=py(v[1]); if(i) x.lineTo(X,Y); else x.moveTo(X,Y);}); if(close){x.closePath(); x.fillStyle=c; x.fill();} else {x.lineWidth=w; x.strokeStyle=c; x.stroke();}}
    function soft(X,y,rx,ry,c,al){var g=x.createRadialGradient(0,0,0,0,0,1), a=px(X,y), b=py(y), W=Math.abs(px(X+rx,y)-px(X-rx,y))/2, H=ry/.255*253; g.addColorStop(0,rgba(c,1,al)); g.addColorStop(.5,rgba(c,1,al*.55)); g.addColorStop(1,rgba(c,1,0)); x.save(); x.translate(a,b); x.scale(W,H); x.fillStyle=g; x.fillRect(-1,-1,2,2); x.restore();}
    function arc(x0,y0,x1,y1,b,n){var a=[]; for(var i=0;i<=n;i++){var u=i/n; a.push([mix(x0,x1,u),mix(y0,y1,u)+b*Math.sin(PI*u)]);} return a;}
    x.save(); x.beginPath(); x.rect(r[0],r[1],r[2],r[3]); x.clip(); x.lineCap="round"; x.lineJoin="round";
    /* piel: poros, mejillas y sombras generales */
    for(var i=0;i<900;i++){x.fillStyle=rn()<.5?"rgba(80,30,15,.045)":"rgba(255,235,215,.06)"; x.fillRect(r[0]+rn()*288,r[1]+rn()*256,1.6,1.6);}
    [1,-1].forEach(function(s){soft(s*.042,1.648,.024,.02,"#C4553F",p.red||.13);}); soft(0,1.647,.014,.012,"#C4553F",(p.red||.13)*.9);
    x.globalAlpha=p.sh*(o.f.t?.34:.82); x.drawImage(DET.bare,r[0],r[1],r[2],r[3]); x.globalAlpha=1; x.globalAlpha=o.f.t?.4:.75; x.drawImage(DET.glow,r[0],r[1],r[2],r[3]); x.globalAlpha=1;
    var n=o.f.no, nb=1.6375+n.y, nd="#4A1E10";
    /* medidas de la foto: r alturas desde los ojos y x ancho, en distancias entre pupilas */
    var MY=o.f.my&&[o.f.my[1].slice(3),o.f.my[0].slice(3)], Yr=function(r){return curve(MY[0],MY[1],1.6846-r*EU);}, Xr=function(v){return v*.0664/o.f.w;};
    if(o.f.t){
      [1,-1].forEach(function(s){for(var j=0;j<9;j++){var u=j/8; soft(s*(mix(n.wx*.8,n.b*.95,sm(0,.6,u))+.0022),mix(nb+.012,1.695,u),.0052,.0062,nd,.15*n.k);}
        soft(s*(n.wx+.0014),nb+.0068,.003,.0062,nd,.3); soft(s*n.wx*.98,nb+.0012,.0035,.0026,nd,.3); soft(s*n.wx*.74,nb+.0085,.0036,.004,"#FFE9D8",.2);});
      soft(0,nb-.0012,n.wx*.85,.0032,nd,.2);
      [1,-1].forEach(function(s){for(var j=0;j<2;j++) soft(s*n.wx*.45,nb+.0022,.0044,.0019+n.o*.3,"#2A0E0A",.8);});
      soft(0,nb+.03,n.b*.5,.024,"#FFEEDD",.42); soft(0,nb+.0115,n.t*.42,.0055,"#FFF2E4",.42);
    } else { soft(0,nb-.0015,n.wx*.95,.0042,nd,.5*(n.a||1));
    [1,-1].forEach(function(s){
      soft(s*(n.b+.0045),1.689,.0062,.0115,nd,.34*n.k); soft(s*(n.b+.0048),nb+.027,.0052,.013,nd,.26*n.k); soft(s*(n.wx+.0022),nb+.0075,.0042,.0085,nd,.42*(n.a||1));
      line([[s*(n.wx-.0012),nb+.0135],[s*(n.wx+.0012),nb+.0095],[s*(n.wx+.0008),nb+.0045],[s*(n.wx-.0025),nb+.0022]],1.05,"rgba(70,24,14,"+.5*(n.a||1)+")");
      line(arc(s*n.wx*.3,nb+.0032,s*n.wx*.8,nb+.0034,n.o*.7,5),1.2+n.o*520,"rgba(38,10,8,.8)"); soft(s*n.wx*.55,nb+.0038,n.wx*.36,n.o*1.3+.0012,"#260A08",.55*(n.a||1));
      soft(s*n.wx*.74,nb+.0095,.0032,.0036,"#FFE9D8",.2);
    });
    soft(0,nb+.031,n.b*.55,.021,"#FFEEDD",.42); soft(n.cl?.0024:0,nb+.0135,n.t*.42,.0052,"#FFF2E4",.42); if(n.cl){soft(-.0024,nb+.0135,n.t*.3,.0045,"#FFF2E4",.25); soft(0,nb+.0105,.0011,.005,nd,.25);} if(n.hu>.001) soft(0,1.675,n.b*.6,.006,"#FFF2E4",.3);}
    /* pliegues de la sonrisa, patas de gallo y ojeras */
    [1,-1].forEach(function(s){
      if(p.fold){var fl=[[s*(n.wx+.001),1.645],[s*(n.wx*.5+p.lip[0]*.62),1.636],[s*p.lip[0]*1.16,1.6255],[s*p.lip[0]*1.2,1.616]]; if(o.f.t) [[7,.13],[4.5,.16],[2.2,.2]].forEach(function(w){line(fl,w[0],"rgba(90,35,20,"+p.fold*w[1]*1.6+")");}); else line([[s*.018,1.646],[s*.0255,1.636],[s*.031,1.624],[s*.032,1.612]],1.5,"rgba(90,35,20,"+p.fold+")");}
      if(p.crow) for(var k=0;k<3;k++) line([[s*.0465,1.685-k*.0032],[s*.054,1.6875-k*.0058]],.7,"rgba(90,35,20,"+p.crow+")");
      if(p.bag&&o.f.t) soft(s*.0315,1.6752,.013,.0035,"#7A4434",p.bag*.5); else if(p.bag) line(arc(s*.02,1.6775,s*.042,1.6785,-.0042,6),1.1,"rgba(95,45,35,"+p.bag+")");
    });
    /* ojos */
    var e=p.eye.slice(); e[0]*=1.05; e[1]*=1.13; e[2]*=1.08; if(o.f.t){e[0]*=.86; e[1]*=1.1; e[2]*=1.04;} [1,-1].forEach(function(s){
      var cx=.0303, U=[], L=[], C=[]; for(var i=0;i<=12;i++){var u=i/12*2-1, X=cx+u*e[0], t=e[3]*u, c=Math.sqrt(Math.max(0,1-u*u)), k=1-u*.12; U.push([s*X,1.6846+t+e[1]*Math.pow(c,.85)*k]); L.push([s*X,1.6846+t-e[2]*c]); C.push([s*(cx+u*e[0]*1.08),1.6846+t+e[1]*Math.pow(c,.7)*k+e[4]]);}
      line(U.concat(L.slice().reverse()),0,o.f.t?"#CDBFB4":"#E4DBD2",true);
      x.save(); x.beginPath(); U.concat(L.slice().reverse()).forEach(function(v,i){var a=px(v[0],v[1]),b=py(v[1]); if(i) x.lineTo(a,b); else x.moveTo(a,b);}); x.closePath(); x.clip();
      var ix=px(s*cx-.0002,1.685), iy=py(1.6848+e[5]), ir=.0057/.255*253*1.06*(p.ir||1)*(o.f.t?1.08:1); x.fillStyle=rgba(o.eye,.5,1); x.beginPath(); x.arc(ix,iy,ir,0,7); x.fill(); x.fillStyle=rgba(o.eye,1.12,1); x.beginPath(); x.arc(ix,iy+.3,ir*.8,0,7); x.fill(); x.fillStyle="#0B080A"; x.beginPath(); x.arc(ix,iy,ir*.44,0,7); x.fill();
      line(U,2.6,"rgba(40,20,15,.42)"); x.fillStyle="rgba(255,255,255,.95)"; x.fillRect(ix+.9,iy-2.6,1.7,1.7); x.restore();
      line(U,p.lash||1.15,"rgba(28,15,12,.92)"); line(L,.7,"rgba(110,60,48,"+(o.f.t?.4:.65)+")"); if(o.f.t){soft(s*(cx-e[0]*.8),1.6846-e[3]*.8,.003,.003,"#5A2A20",.4); soft(s*(cx+e[0]*.85),1.6846+e[3]*.8,.003,.003,"#5A2A20",.35);} line(C,.9,"rgba(85,38,26,"+(e[6]||.5)+")");
      if(p.lash>1.3) line([[s*(cx+e[0]*.85),1.6852+e[3]+.001],[s*(cx+e[0]*1.2),1.6884+e[3]]],1.1,"rgba(28,15,12,.9)");
    });
    /* cejas, pelo a pelo: x dentro y fuera, alturas dentro, arco y fuera, grosor, opacidad */
    var b=p.brow; [1,-1].forEach(function(s){
      if(o.f.t) for(var i=0;i<14;i++){var u=(i+.5)/14; soft(s*mix(b[0],b[1],u),u<.62?mix(b[2],b[3],sm(0,.62,u)):mix(b[3],b[4],sm(.62,1,u)),.0042,b[5]*(1-.6*sm(.45,1,u))*.66,o.bc||o.hair,.6*b[6]);} for(var i=0;i<(o.f.t?340:230);i++){var u=rn(), X=mix(b[0],b[1],u), pk=.62, yc=u<pk?mix(b[2],b[3],sm(0,pk,u)):mix(b[3],b[4],sm(pk,1,u)), th=b[5]*(u<.12?.65+u*2.9:1-.72*sm(.45,1,u)), v=rn()*2-1, Y=yc+v*th*.5, dy=mix(.0036,-.0009,sm(0,.55,u)), dx=mix(.0012,.0042,sm(0,.4,u));
        line([[s*X,Y],[s*(X+dx*(o.f.t?.8:1)),Y+dy*(v<0?1:.35)*(o.f.t?.6:1)]],o.f.t?.45:.62,rgba(o.bc||o.hair,.7+rn()*.6,b[6]*(.55+.45*rn())*(o.f.t?.62:1)));}
    });
    /* labios */
    var l=p.lip, H=l[5]||0, l2=l[2]+H, up=[], lo=[], mi=[]; for(i=0;i<=16;i++){var u=i/16*2-1, X=u*l[0], cn=l[3]*u*u, c=Math.sqrt(Math.max(0,1-u*u)); mi.push([X,1.6172+cn-(o.f.t?.0002:.0006)*Math.cos(u*9)*c]); up.push([X,1.6172+cn+l[1]*Math.pow(c,.8)*(1-.28*Math.exp(-Math.pow(u/.12,2)))]); lo.push([X,1.6172+cn-l[2]*Math.pow(c,1.1)]);}
    if(H){ /* sonrisa abierta: dientes de arriba, sombra en las comisuras y labio fino */
      var a1=[], a2=[], a3=[], a4=[]; for(i=0;i<=20;i++){u=i/20*2-1; X=u*l[0]; c=Math.sqrt(Math.max(0,1-u*u)); var yu=1.6176+l[3]*u*u-.0009*(1-u*u), hh=H*Math.pow(c,1.25); a1.push([X,yu+l[1]*Math.pow(c,.8)*(1-.25*Math.exp(-Math.pow(u/.12,2)))]); a2.push([X,yu]); a3.push([X,yu-hh]); a4.push([X,yu-hh-l[2]*Math.pow(c,1.1)]);}
      line(a2.concat(a3.slice().reverse()),0,"#5A2A26",true);
      var t1=a2.map(function(v){var u=v[0]/l[0]; return [v[0]*.93,v[1]];}), t2=a3.map(function(v,i){return [v[0]*.93,mix(a2[i][1],v[1],.86)];}); line(t1.concat(t2.slice().reverse()),0,"#E3D8CB",true);
      for(i=-5;i<=5;i++){X=i*.0042+(i<0?-.0002:.0002); u=X/l[0]; if(Math.abs(u)<.8) line([[X,1.6172+l[3]*u*u],[X,1.6172+l[3]*u*u-H*.8*(1-u*u)]],.5,"rgba(120,80,65,.28)");}
      [1,-1].forEach(function(s){soft(s*l[0]*.86,1.6172+l[3]*.72-H*.2,l[0]*.24,H*.8,"#3A1512",.62);}); line(a2,1.3,"rgba(80,35,30,.5)");
      line(a1.concat(a2.slice().reverse()),0,"rgba("+lipC(o.skin)+","+l[4]+")",true); line(a4.concat(a3.slice().reverse()),0,"rgba("+lipC(o.skin)+","+l[4]*.9+")",true); soft(0,1.6165-H-l[2]*.5,l[0]*.5,l[2]*.55,"#FFE2D2",.3);
    } else {
    line(up.concat(mi.slice().reverse()),0,"rgba("+lipC(o.skin)+","+l[4]+")",true); line(lo.concat(mi.slice().reverse()),0,"rgba("+lipC(o.skin)+","+l[4]*.82+")",true); line(mi,1.15,"rgba(70,20,18,.85)"); soft(0,1.6172-l[2]*.55,l[0]*.5,l[2]*.5,"#FFE2D2",.3);
    }
    [1,-1].forEach(function(s){soft(s*l[0]*1.03,1.6172+l[3],.004,.004,"#5A2015",.42);});
    /* barba: densidad por zonas (bigote, mosca, mentón, mandíbula, mejilla) */
    var d=p.beard; if(d){
      function dens(X,y){var A=Math.abs(X), v=0, W=curve(HTY,HW,y), dl=y-1.6172, mw=l[0];
        var mb=1.6172+(d.ml||0)+l[1]*.9+l[3]*Math.pow(A/mw,2)-(d.droop||0)*sm(.6,1.1,A/mw), mt=(d.mh||0)+mix(1.6365,1.6262,sm(.1,1.15,A/(mw*(d.mw||1)))); if(d.bd) {mb+=.0012; mt=mb+d.bd*(1-.45*sm(.35,1.15,A/(mw*(d.mw||1))));} if(A<mw*1.18*(d.mw||1)&&y>mb&&y<mt+.002) v=Math.max(v,d.mo*sm(mt+.0025,mt-.001,y)*sm(mw*1.18*(d.mw||1),mw*.95*(d.mw||1),A)*(A<.0022?.55:1));
        if(d.droop&&!d.bd&&A>mw*.98&&A<mw*1.32&&y<mb+.004&&y>1.585) v=Math.max(v,d.mo*.8*sm(mw*1.32,mw*1.18,A));
        if(y<1.6172-l2-.001&&y>1.59&&A<(d.sw||.0065)) v=Math.max(v,d.so*sm(d.sw||.0065,.002,A));
        var ce=1.592+(d.cy||0)-.5*Math.max(0,A-.012)*(d.cs||0); if(y<ce+.003&&A<d.cx) v=Math.max(v,d.ch*sm(ce+.003,ce-.003,y)*sm(d.cx,d.cx*.72,A));
        var ed=A/W, jl=mix(1.598,1.668,sm(.45,.97,ed)); if(y<jl+.004) v=Math.max(v,d.ja*sm(jl+.004,jl-.007,y)*sm(.3,.62,ed+(1.6-y)*6));
        var ck=mix(1.622,1.664,sm(.4,.95,ed)); if(y<ck+.006&&A>mw*.9) v=Math.max(v,d.ck*sm(ck+.006,ck-.008,y));
        if(ed>.93&&y<1.7) v=Math.max(v,d.sb||0);
        if(Math.abs(dl)<(dl>0?l[1]:l2)*1.05&&A<mw) v=0; return v;}
      var bc=o.bc||o.hair, N=mobile?6000:17000; for(i=0;i<N;i++){var Y=1.553+rn()*.15, W=curve(HTY,HW,Y), X=(rn()*2-1)*W*.995, v=dens(X,Y), k=rn(); if(v<=0) continue; if(k<v*.92){var sg=X<0?-1:1, m9=Y>1.621&&Math.abs(X)<l[0]*1.3, dx=(m9?d.bd?.0017:.0026:.0009)*sg*(.6+rn()), dy=(m9?d.bd?-.0013:-.0018:-.0034)*(.6+rn()*.8)*(v<.5?.6:1); line([[X,Y],[X+dx,Y+dy]],v<.5?.55:.7,rgba(bc,.62+rn()*.75,Math.min(.95,.34+v*.6)));}}
      for(i=0;i<900;i++){Y=1.555+rn()*.115; W=curve(HTY,HW,Y); X=(rn()*2-1)*W*.97; v=dens(X,Y); if(v>0) soft(X,Y,.0058,.0045,bc,v*.17);}
    }
    if(o.f.t&&d&&(d.m||d.s)){
      var bc=o.bc||o.hair, sx=mobile?.5:1, hair=function(X,Y,sg,v){line([[X,Y],[X+sg*.0011*(.4+rn()),Y-.0019*(.6+rn()*.6)]],.42,rgba(bc,.6+rn()*.8,v));};
      if(d.m){var m=d.m, at=function(u){return [Xr(m[0])*u,Yr(mix(m[1],m[3],Math.pow(u,1.7))),Yr(mix(m[2],m[4],Math.pow(u,1.9)))];};
        [1,-1].forEach(function(s){for(i=0;i<22;i++){var u=(i+.3)/21, q=at(Math.min(1,u)), h=q[1]-q[2]; for(var j=0;j<3;j++) soft(s*q[0],q[2]+h*(.22+.28*j),.0036,h*.3+.0006,bc,m[5]*.5*(1-.55*sm(.8,1,u))*(1-(m[6]||0)*g2(u,.13,0,1)));}
          for(i=0;i<520*sx;i++){u=Math.pow(rn(),.9); q=at(u); hair(s*q[0],mix(q[2]+.001,q[1],rn()),s,m[5]*.6*(1-(m[6]||0)*g2(u,.13,0,1)));}});}
      if(d.s){var z=d.s; for(i=0;i<12;i++){var u=i/11, w=Xr(z[2])*Math.pow(Math.sin(PI*mix(.2,.86,u)),.8); soft(0,Yr(mix(z[0],z[1],u)),w,.0026,bc,z[3]*.55);} for(i=0;i<260*sx;i++){u=rn(); w=Xr(z[2])*Math.pow(Math.sin(PI*mix(.2,.86,u)),.8); hair((rn()*2-1)*w,Yr(mix(z[0],z[1],u)),rn()<.5?-1:1,z[3]*.6);}}
    }
    (p.mole||[]).forEach(function(m){soft(m[0],m[1],m[2]||.0017,m[2]||.0017,"#4A2414",.95);});
    if(p.sd) [1,-1].forEach(function(s){for(i=0;i<16;i++){var yy=1.765-i*.0125, xi=curve([1.57,1.61,1.65,1.69,1.72,1.74,1.76],[.05,.062,.067,.062,.05,.036,.016],yy); soft(s*(xi+.004),yy,.017,.012,"#3A1A0E",p.sd);}});
    /* pelo pintado bajo los mechones y a los lados */
    for(i=0;i<576;i++){var a=headAng(i/575), st=hsh((i>>1)*3.3+7), y=hairAt(o,a)+(p.hair?.011*sm(p.pt||-.1,(p.pt||-.1)+.35,Math.cos(a)):0)+.007*(st-.5)*(Math.cos(a)>.1?1:.6), X=r[0]+i/2, Y0=py(y); x.fillStyle=rgba(o.hair,(p.hair?.5:.75)+.4*hsh(i*1.9),.96); x.fillRect(X,r[1],.8,Y0-r[1]-2.5); x.fillStyle=rgba(o.hair,.8,.5); x.fillRect(X,Y0-3,.8,3+4*st);}
    for(i=0;i<1100;i++){a=headAng(rn()); X=r[0]+rn()*288; var yy=1.8-rn()*.2; a=headAng((X-r[0])/288); if(yy<hairAt(o,a)+.004+(p.hair?.014*sm(-.1,.25,Math.cos(a)):0)) continue; Y0=py(yy); x.strokeStyle=rgba(o.hair,rn()<.5?.5:p.hair?1.15:1.55,.4); x.lineWidth=.7; x.beginPath(); x.moveTo(X,Y0); x.lineTo(X+(rn()-.5)*5,Y0+4+rn()*7); x.stroke();}
    if(p.fade) for(i=0;i<700;i++){X=r[0]+rn()*288; a=headAng((X-r[0])/288); if(Math.cos(a)>.25) continue; yy=1.6+rn()*.12; if(yy<hairAt(o,a)-.004) continue; x.fillStyle=rgba(o.skin,.95,p.fade*sm(1.735,1.66,yy)); x.fillRect(X,py(yy),3,3);}
    x.restore();
  }
  var WORD=[].slice.call(document.querySelectorAll("#wordmark path"),1).map(function(p){return new Path2D(p.getAttribute("d"));});
  /* escudo de Excel: una E cualquiera en un cuadro, como una celda; no es su logotipo */
  function cell(x,cx,cy){x.save(); x.translate(cx,cy); x.fillStyle="#17653B"; x.fillRect(-16,-16,32,32); x.strokeStyle="#fff"; x.lineWidth=1.6; x.strokeRect(-13,-13,26,26); x.fillStyle="#fff"; x.fillRect(-6,-9,4.6,18); [[-9,13],[-2.2,10.5],[4.6,13]].forEach(function(q){x.fillRect(-6,q[0],q[1],4.4);}); x.restore();}
  function crest(x,cx,cy,k,c){x.save(); x.translate(cx,cy); x.scale(.17*k,.17*k); x.translate(-84.5,-86); x.fillStyle=c||"#fff"; x.fill(A.MARK); x.restore();}
  function lipC(h){var n=parseInt(h.slice(1),16); return [(n>>16)*.82|0,((n>>8)&255)*.6|0,(n&255)*.62|0].join();}
  var SKINS=["#F0C6A4","#E2AE86","#C98F66","#9A6440","#6E432A","#EBBB95"], HAIRS=["#17120F","#241811","#33241A","#9A7A48","#120E10","#3F2C1E","#94713F","#6A4B2D","#513621"];

  /* ================= POSES ================= */
  /* canales de la pose */
  var RY=0,RP=1,RW=2,RR=3,SX=4,SY=5,SZ=6,HX=7,HY=8,TL=9,TLZ=10,KL=11,FL=12,TR=13,TRZ=14,KR=15,FR=16,AL=17,ALZ=18,EL=19,AR=20,ARZ=21,ER=22,G=23,QL=24,QR=25,NC=26;
  function k(o){return o;}
  var ACT={
    kick:{dur:.9,in:.12,out:.32,k:[[0,k({1:.12,13:0,15:.6,16:.1,9:.3,11:.45,4:.1,5:-.1,17:.3,18:1.05,19:.5,20:.3,21:.55,22:1.0})],[.13,k({1:.2,13:-.62,15:1.3,16:.7,9:.55,11:.6,4:.06,5:-.5,17:.6,18:1.3,19:.25,20:.3,21:.75,22:.95,7:.12})],[.26,k({1:.2,13:.6,15:.5,16:.75,9:.25,11:.62,4:.3,5:.1,17:.95,18:1.12,19:.3,20:-.45,21:.88,22:.65,7:.2})],[.4,k({1:-.1,13:1.5,15:.1,16:.6,9:-.12,11:.3,4:.1,5:.5,17:1.3,18:.85,19:.35,20:-.95,21:.98,22:.4,7:.1})],[.58,k({1:-.07,13:1.12,15:.6,16:.3,9:0,11:.35,4:.1,5:.3,17:1.0,18:.85,19:.6,20:-.7,21:.85,22:.55})],[.9,k({1:.05,13:.25,15:.6,16:0,9:.05,11:.3,4:.08,5:0,17:.1,18:.45,19:1.1,20:0,21:.45,22:1.1})]]},
    pass:{dur:.68,in:.17,out:.3,k:[[0,k({1:.06,13:0,15:.3,16:0,9:.15,11:.35,5:0,4:.1,17:.15,18:.7,19:.6,20:.1,21:.45,22:.85})],[.12,k({1:.1,13:-.5,15:1.05,14:.12,16:-.1,9:.3,11:.5,5:-.28,4:.1,17:.38,18:1.05,19:.4,20:.25,21:.6,22:.85,7:.12})],[.26,k({1:.08,13:.35,15:.25,14:.2,16:-.15,9:.12,11:.42,5:.1,4:.16,17:.65,18:.95,19:.4,20:-.35,21:.75,22:.6,7:.16})],[.4,k({1:-.04,13:.85,15:.12,14:.1,16:0,9:0,11:.28,5:.28,4:.06,17:.8,18:.8,19:.5,20:-.55,21:.75,22:.5})],[.68,k({1:.03,13:.2,15:.4,14:0,16:0,9:.05,11:.25,5:0,4:.08,17:.1,18:.4,19:.9,20:0,21:.4,22:.9})]]},
    head:{dur:1.05,k:[[0,k({0:0,4:.15,7:0,9:.2,11:.4,13:.2,15:.4,17:-.5,20:-.5,18:.3,21:.3,19:.8,22:.8})],[.14,k({0:-.02,4:.35,7:-.3,9:.8,11:1.25,13:.8,15:1.25,17:-.9,20:-.9,18:.4,21:.4,19:.9,22:.9})],[.33,k({0:.5,4:-.38,7:-.3,9:-.25,11:.8,13:-.1,15:1.0,17:1.0,20:1.0,18:.9,21:.9,19:1.1,22:1.1})],[.46,k({0:.62,4:.32,7:.3,9:.25,11:.75,13:.35,15:.8,17:-.4,20:-.4,18:.9,21:.9,19:1.3,22:1.3})],[.72,k({0:.02,4:.3,7:.1,9:.45,11:.8,13:.45,15:.8,17:.2,20:.2,18:.7,21:.7,19:.7,22:.7})],[1.05,k({0:0,4:.06,7:0,9:.1,11:.25,13:.1,15:.25,17:0,20:0,18:.2,21:.2,19:.5,22:.5})]]},
    /* palomita: impulso, cuerpo estirado en el aire con la mano de arriba al ángulo y caída */
    flyL:{dur:9,hold:1,in:.1,k:[[0,k({23:1,0:0,3:0,9:.5,11:.95,13:.5,15:.95,17:.5,20:.5,18:.45,21:.45,19:.8,22:.8})],[.16,k({23:1,0:-.05,3:-.3,9:.95,11:1.6,13:.75,15:1.3,17:.9,20:.9,18:.5,21:.3,19:.8,22:.8})],[.34,k({23:0,0:1.12,3:-.72,6:-.2,9:-.05,10:.15,11:.15,13:.45,15:1.0,17:2.5,20:2.7,18:.25,21:.1,19:.25,22:.12})],[.54,k({23:0,0:1.24,3:-1.08,6:-.24,9:-.12,10:.12,11:.12,13:.2,15:.7,17:2.75,20:3.05,18:.2,21:.02,19:.12,22:.03})],[.72,k({23:0,0:.95,3:-1.32,6:-.15,9:.05,11:.35,13:.1,15:.5,17:2.8,20:2.95,18:.15,21:.05,19:.12,22:.08})],[.96,k({23:0,0:.2,3:-1.53,6:0,9:.4,11:.95,13:.1,15:.45,17:2.7,20:2.4,18:.1,21:.1,19:.3,22:.5})],[1.7,k({23:0,0:.18,3:-1.5,6:0,9:.7,11:1.3,13:.3,15:.7,17:2.2,20:1.5,18:.1,21:.1,19:.6,22:1.0})]]},
    diveL:{dur:9,hold:1,k:[[0,k({23:1,0:0,3:0,9:.6,11:1.1,13:.6,15:1.1,17:.6,20:.6,18:.4,21:.4,19:.7,22:.7})],[.14,k({23:1,0:0,3:-.35,9:.9,11:1.5,13:.8,15:1.35,17:1.2,20:1.2,18:.4,21:.3,19:.6,22:.6})],[.42,k({23:0,0:1.0,3:-1.15,6:-.15,9:.2,11:.5,13:.1,15:.25,17:2.85,20:2.7,18:.15,21:.1,19:.1,22:.15})],[.72,k({23:0,0:.42,3:-1.55,6:-.1,9:.35,11:.9,13:.0,15:.35,17:2.9,20:2.6,18:.1,21:.1,19:.15,22:.3})],[.86,k({23:0,0:.19,3:-1.52,6:0,9:.5,11:1.1,13:.1,15:.5,17:2.7,20:2.2,18:.1,21:.1,19:.3,22:.6})],[1.6,k({23:0,0:.18,3:-1.5,6:0,9:.7,11:1.3,13:.3,15:.7,17:2.2,20:1.4,18:.1,21:.1,19:.6,22:1.0})]]},
    reach:{dur:1.5,in:.3,k:[[0,k({17:.4,20:.4,18:.3,21:.3,19:.6,22:.6,0:0})],[.22,k({17:2.5,20:2.4,18:.4,21:.35,19:.2,22:.2,0:.12,4:-.15,9:.1,11:.3})],[.55,k({17:2.6,20:2.3,18:.6,21:.35,19:.2,22:.3,0:0,4:-.1})],[1.5,k({17:.2,20:.2,18:.3,21:.3,19:.5,22:.5,0:0,4:.1})]]},
    knees:{dur:9,hold:1,in:.32,k:[[0,k({23:1,0:0})],[.32,k({23:0,0:.62,9:.45,11:1.7,12:1.1,13:.45,15:1.7,16:1.1,4:-.1,17:.6,20:.6,18:1.0,21:1.0,19:.5,22:.5,10:.1,14:.1})],[.56,k({23:0,0:.5,9:.25,11:1.78,12:1.5,13:.25,15:1.78,16:1.5,1:-.14,4:-.25,7:-.25,17:1.1,20:1.1,18:1.5,21:1.5,19:.3,22:.3,10:.13,14:.13})],[2.0,k({23:0,0:.5,9:.1,11:1.66,12:1.5,13:.1,15:1.66,16:1.5,1:-.1,4:-.22,7:-.3,17:2.4,20:2.4,18:.8,21:.8,19:.3,22:.3,10:.13,14:.13})]]},
    slide:{dur:2.3,in:.15,out:.7,k:[[0,k({23:1,0:0,1:0,9:.4,10:.05,11:.9,12:.05,13:.4,15:.9,24:0,25:0})],[.13,k({23:.52,0:.2,1:-.3,4:.2,7:.1,9:1.15,10:.25,11:1.95,12:.45,13:1.2,14:.06,15:1.55,16:.1,24:.3,17:-.25,20:0,18:.6,21:.65,19:.5,22:.6})],[.27,k({23:0,0:.4,1:-.7,4:.35,7:.2,9:.7,10:.45,11:1.5,12:.1,13:.65,14:.08,15:.4,16:.2,24:.75,17:-.5,20:-.2,18:.8,21:.9,19:.3,22:.4})],[.46,k({23:0,0:.17,1:-1.1,4:.5,7:.3,9:.42,10:.8,11:1.95,12:.7,13:.72,14:.16,15:.34,16:.3,24:1.3,17:-.75,20:.2,18:.75,21:1.0,19:.25,22:.4})],[1.3,k({23:0,0:.17,1:-1.05,4:.6,7:.35,9:.42,10:.8,11:1.95,12:.7,13:.74,14:.16,15:.4,16:.2,24:1.3,17:-.8,20:.1,18:.75,21:.8,19:.25,22:.6})],[2.3,k({23:0,0:.62,1:-.2,4:.5,7:0,9:1.0,10:.5,11:1.9,12:.3,13:.7,14:.26,15:1.4,16:.2,24:.45,17:-.2,20:.3,18:.5,21:.4,19:.3,22:.5})]]},
    cup:{dur:60,hop:1,k:[[0,k({4:.1,17:.6,20:.6,19:1.2,22:1.2})],[.3,k({4:-.05,7:-.12,17:2.4,20:2.4,19:.5,22:.5})],[60,k({4:-.05,7:-.12,17:2.4,20:2.4,19:.5,22:.5})]]},
    clap:{dur:60,k:[[0,k({17:2.2,20:2.2,18:.2,21:.2,19:.6,22:.6,4:-.04,7:-.14})],[60,k({17:2.2,20:2.2,18:.2,21:.2,19:.6,22:.6,4:-.04,7:-.14})]]},
    squat:{dur:60,k:[[0,k({1:.12,9:1.62,10:.2,11:2.15,12:-.62,13:1.5,14:.2,15:2.15,16:-.68,4:.2,7:-.3,17:.9,20:.9,18:.25,21:.25,19:.5,22:.5})],[60,k({1:.12,9:1.62,10:.2,11:2.15,12:-.62,13:1.5,14:.2,15:2.15,16:-.68,4:.2,7:-.3,17:.9,20:.9,18:.25,21:.25,19:.5,22:.5})]]},
    arms:{dur:60,hop:1,k:[[0,k({17:.5,20:.5})],[.35,k({17:2.65,20:2.65,18:.42,21:.42,19:.25,22:.25,4:-.06,7:-.15})],[60,k({17:2.65,20:2.65,18:.42,21:.42,19:.25,22:.25,4:-.06,7:-.15})]]},
    plane:{dur:60,k:[[0,k({17:0,20:0})],[.35,k({17:.15,20:.15,18:1.5,21:1.5,19:.08,22:.08,4:.12})],[60,k({17:.15,20:.15,18:1.5,21:1.5,19:.08,22:.08,4:.12})]]},
    fist:{dur:60,hop:1,k:[[0,k({20:.5})],[.3,k({20:2.95,21:.1,22:.15,17:-.3,19:1.6,18:.25,7:-.2})],[60,k({20:2.95,21:.1,22:.15,17:-.3,19:1.6,18:.25,7:-.2})]]},
    topo:{dur:60,k:[[0,k({4:.05})],[.5,k({4:-.1,7:-.06,10:.13,14:.13,17:.6,20:.6,18:.8,21:.8,19:1.6,22:1.6})],[60,k({4:-.1,7:-.06,10:.13,14:.13,17:.6,20:.6,18:.8,21:.8,19:1.6,22:1.6})]]},
    /* salto con el puño al cielo */
    pele:{dur:1.02,out:.2,k:[[0,k({0:0,4:.12,5:0,7:0,9:.35,11:.6,12:0,13:-.1,15:.6,16:0,17:-.3,18:.25,19:1.4,20:-.3,21:.25,22:1.5})],[.15,k({0:-.03,4:.24,5:-.25,7:-.1,9:.55,11:.95,12:-.3,13:.1,15:.9,16:.2,17:.3,18:.35,19:1.5,20:-.8,21:.3,22:1.7})],[.32,k({0:.3,4:-.04,5:.2,7:-.25,9:-.18,11:.18,12:.7,13:1.15,15:1.5,16:.3,17:-.5,18:.5,19:1.3,20:2.1,21:.15,22:.9})],[.47,k({0:.52,4:-.14,5:.28,7:-.3,9:-.1,11:.55,12:.7,13:1.35,15:1.65,16:.35,17:-.7,18:.6,19:1.2,20:3.0,21:.06,22:.08})],[.62,k({0:.36,4:-.1,5:.22,7:-.25,9:.1,11:.7,12:.5,13:1.0,15:1.25,16:.3,17:-.55,18:.55,19:1.2,20:3.0,21:.06,22:.1})],[.8,k({0:0,4:.14,5:0,7:-.05,9:.4,11:.6,12:0,13:.35,15:.6,16:.1,17:-.1,18:.4,19:1.2,20:2.0,21:.2,22:.6})],[1.02,k({0:0,4:.1,5:0,7:0,9:.2,11:.6,12:0,13:.2,15:.5,16:0,17:0,18:.25,19:1.4,20:.6,21:.25,22:1.4})]]},
    /* brazos abiertos para recibir al equipo, y abrazo (los brazos los coloca REACH) */
    /* puño que sube y baja mientras corre de espaldas a la cámara */
    pump:{dur:1.15,in:.2,out:.3,k:[[0,k({20:-.3,21:.3,22:1.5})],[.32,k({20:2.5,21:.45,22:.95,5:-.18})],[.5,k({20:2.75,21:.4,22:.55,5:-.22})],[.68,k({20:1.7,21:.4,22:1.7,5:-.05})],[.86,k({20:2.6,21:.42,22:.7,5:-.2})],[1.15,k({20:.4,21:.35,22:1.4,5:0})]]},
    /* corre con los brazos abiertos y bajos */
    wings:{dur:1.5,in:.3,out:.3,k:[[0,k({17:.05,20:.05,18:.6,21:.6,19:.8,22:.8})],[.35,k({17:.12,20:.12,18:1.22,21:1.22,19:.5,22:.5,4:.02,7:-.12})],[1.5,k({17:.12,20:.12,18:1.22,21:1.22,19:.5,22:.5,4:.02,7:-.12})]]},
    open:{dur:60,k:[[0,k({17:.2,20:.2,18:.4,21:.4,19:.6,22:.6})],[.4,k({17:.62,20:.62,18:1.38,21:1.38,19:.62,22:.62,4:-.07,7:-.1})],[60,k({17:.62,20:.62,18:1.38,21:1.38,19:.62,22:.62,4:-.07,7:-.1})]]},
    hug:{dur:60,k:[[0,k({4:.04,17:1.1,20:1.1,19:.5,22:.5})],[.3,k({4:.09,17:1.3,20:1.3,19:.5,22:.5})],[60,k({4:.09,17:1.3,20:1.3,19:.5,22:.5})]]},
    hugl:{dur:60,k:[[0,k({4:.04,17:1,20:1,19:.5,22:.5})],[.3,k({4:.1,17:1.1,20:1.1,19:.5,22:.5})],[60,k({4:.1,17:1.1,20:1.1,19:.5,22:.5})]]},
    sleep:{dur:60,k:[[0,k({4:.05})],[.6,k({4:.03,17:.6,20:.6,19:1.8,22:1.8})],[60,k({4:.03,17:.6,20:.6,19:1.8,22:1.8})]]},
    despair:{dur:60,k:[[0,k({17:.3,20:.3})],[.7,k({17:2.0,20:2.0,18:.55,21:.55,19:2.25,22:2.25,4:.14,7:.46})],[60,k({17:2.0,20:2.0,18:.55,21:.55,19:2.25,22:2.25,4:.14,7:.46})]]},
    shame:{dur:60,k:[[0,k({4:.05})],[.6,k({4:.16,7:.5,20:1,22:1.9})],[60,k({4:.16,7:.5,20:1,22:1.9})]]},
    cover:{dur:60,k:[[0,k({4:.05})],[.7,k({4:.2,7:.48,17:1,20:1,19:1.9,22:1.9})],[60,k({4:.2,7:.48,17:1,20:1,19:1.9,22:1.9})]]},
    /* cabizbajo al andar, y brazos abiertos de no entender nada */
    down:{dur:60,k:[[0,k({4:.06})],[.6,k({4:.2,7:.5})],[60,k({4:.2,7:.5})]]},
    huh:{dur:1.7,in:.3,out:.5,k:[[0,k({17:.1,20:.1,19:.5,22:.5})],[.4,k({4:.02,7:.05,17:.42,20:.42,18:.62,21:.62,19:.95,22:.95})],[.75,k({4:.1,7:.12,17:.34,20:.34,18:.5,21:.5,19:.8,22:.8})],[1.7,k({4:.16,7:.4,17:.05,20:.05,18:.25,21:.25,19:.4,22:.4})]]},
    hips:{dur:60,k:[[0,k({17:0,20:0})],[.6,k({17:-.45,20:-.45,18:.75,21:.75,19:1.25,22:1.25,4:.16,7:.55})],[60,k({17:-.45,20:-.45,18:.75,21:.75,19:1.25,22:1.25,4:.16,7:.55})]]}
  };
  ["dive","fly"].forEach(function(nm9){ACT[nm9+"R"]=(function(){var m={9:13,10:14,11:15,12:16,13:9,14:10,15:11,16:12,17:20,18:21,19:22,20:17,21:18,22:19,24:25,25:24};
    return {dur:9,hold:1,k:ACT[nm9+"L"].k.map(function(q){var o={}; Object.keys(q[1]).forEach(function(c){var v=q[1][c]; if(c==3||c==6) v=-v; o[m[c]||c]=v;}); return [q[0],o];})};})();});

  /* p: pose · w: entrada · r: corriendo · ph: zancada · h: compás de los saltos */
  var LIVE={
    clap:function(P,o,w){var q=Math.sin(o.t*1.6+o.cad*30); P[SY]+=.12*q*w; P[SZ]+=.03*q*w; P[SX]-=.02*w;},
    squat:function(P,o,w){var q=Math.sin(o.t*4.6+o.cad*40); P[SX]+=.05*q*w; P[SZ]+=.05*Math.sin(o.t*2.3+o.cad*20)*w; P[HX]-=.05*q*w;},
    cup:function(P,o,w){P[HX]+=.42*(o.nod||0)*w; P[SX]+=.06*(o.nod||0)*w;},
    arms:function(P,o,w,r,ph,h){var n=o.stag>0, a=Math.sin(h), b=Math.sin(h+(n?0:PI)), c=Math.cos(ph);
      P[AL]+=w*mix(.22*a-.1,-.75+.5*c,r); P[AR]+=w*mix(.22*b-.1,-.75-.5*c,r); P[ALZ]+=w*mix(.12-.12*a,.32,r); P[ARZ]+=w*mix(.12-.12*b,.32,r);
      P[EL]+=w*mix(.5-.45*a,.75-.3*c,r); P[ER]+=w*mix(.5-.45*b,.75+.3*c,r); P[SX]+=.05*a*w; P[SY]+=w*(n?.05:.16)*Math.sin(h*.5);},
    fist:function(P,o,w,r,ph,h){var a=Math.sin(h), c=Math.cos(ph); P[AR]+=w*mix(-.35+.3*a,-.7-.35*c,r); P[ARZ]+=w*(.22-.08*a); P[ER]+=w*mix(.75-.6*a,.95,r); P[AL]+=w*mix(.45-.25*a,.3+.5*c,r); P[ALZ]+=w*.28; P[EL]+=w*(-.35+.2*a); P[SY]+=w*(-.14+.1*a); P[SX]+=.05*a*w;},
    open:function(P,o,w,r,ph){var c=Math.cos(ph), q=Math.sin(o.t*3.1+o.cad*20); P[AL]+=w*mix(.07*q,.38*c,r); P[AR]+=w*mix(.07*q,-.38*c,r); P[ALZ]+=w*mix(.07*q,-.12+.16*c,r); P[ARZ]+=w*mix(.07*q,-.12-.16*c,r); P[EL]+=w*mix(-.1*q,.15-.25*c,r); P[ER]+=w*mix(-.1*q,.15+.25*c,r);},
    wings:function(P,o,w,r,ph){var c=Math.cos(ph); P[AL]+=w*.34*c; P[AR]-=w*.34*c; P[ALZ]+=w*.18*c; P[ARZ]-=w*.18*c; P[EL]-=w*.24*c; P[ER]+=w*.24*c; P[RR]+=.05*Math.sin(ph*.5)*w;},
    topo:function(P,o,w){var q=Math.sin(o.t*2.3); P[SY]+=.13*q*w; P[SZ]+=.05*q*w; P[SX]-=.03*w; P[HX]-=.05*w;},
    knees:function(P,o,w){var q=Math.sin(o.t*3.2); w*=sm(1.1,1.7,o.at); P[SX]+=.05*q*w; P[HX]-=.1*w; P[SY]+=.06*Math.sin(o.t*1.7)*w;},
    sleep:function(P,o,w){var q=Math.sin(o.t*1.9); P[SX]+=.03*q*w; P[SZ]-=(.07+.02*q)*w; P[HX]+=.06*w;},
    down:function(P,o,w){P[HY]+=0; P[SZ]+=.02*Math.sin(o.t*2.6)*w; P[AL]*=1-.45*w; P[AR]*=1-.45*w; P[EL]*=1-.35*w; P[ER]*=1-.35*w;},
    hug:function(P,o,w){P[SX]+=.035*Math.sin(now*6.2)*w; P[RR]+=.015*Math.sin(now*3.1)*w;},
    hugl:function(P,o,w){P[SX]+=.035*Math.sin(now*6.2+.6)*w; P[RR]+=.012*Math.sin(now*3.1+o.cad*30)*w;}
  };

  var HASH="float gh(float n){return fract(sin(n*12.9898+uS*78.233)*43758.5453);}\n";
  function Player(o){
    this.o=o; this.x=0; this.z=0; this.vx=0; this.vz=0; this.yaw=0; this.ph=rnd()*6; this.sp=0; this.act=null; this.at=0; this.P=new Float32Array(NC); this.t=rnd()*9; this.frozen=false; this.h=o.h||1; this.lean=0;
    this.ss=0; this.br=0; this.hx=0; this.ik=0; this.ikn="topo"; this.tilt=0; this.yv=0; this.accF=0; this.hd=0; this.hy=.92; this.low=.03+rnd()*.04; this.stag=rnd()<.5?1:-1; this.cad=.95+rnd()*.1; this.arm=.88+rnd()*.24; this.u={g:{value:0},s:{value:0},f:{value:0},l:{value:[0,1,2,3].map(function(){return new THREE.Vector3();})}}; this.joy=0; this.fist=0; this.joyT=0; this.so=null; this.sow=0; this.sg=0; this.hop=0; this.bal=0; this.rd=0; this.rw=0; this.pr=0; this.pw=0; this.fw=0; this.ft={x:0,y:.125,z:0}; this.dr=false; this.tw=null;
    var bones=J.map(function(){return new THREE.Bone();});
    J.forEach(function(j,i){var p=j[3]<0?[0,0,0]:J[j[3]]; bones[i].position.set(j[0]-p[0],j[1]-p[1],j[2]-p[2]); if(j[3]>=0) bones[j[3]].add(bones[i]);});
    var g=makeBody(o), tex=skinTex(o), m=new THREE.MeshLambertMaterial({map:tex,vertexColors:true,skinning:true,morphTargets:true});
    /* un poco de luz propia: los focos cenitales dejan las caras a oscuras */
    /* uF: congelado, sin color y con cuadrícula de hoja de cálculo · uG: tirón breve de la imagen */
    var U=this.u; m.extensions={derivatives:true}; m.onBeforeCompile=function(s){
      var tx=o.tx!=null; if(tx) txu(s,o,"f"); s.uniforms.uG=U.g; s.uniforms.uS=U.s; s.uniforms.uF=U.f; s.uniforms.uL=U.l;
      s.vertexShader=("varying vec3 vGp;varying vec3 vGn;uniform float uG;uniform float uS;uniform vec3 uL[4];"+HASH+
        "vec3 drape(vec3 p,vec3 a,vec3 b,vec3 hx,float w,float sd){vec3 ax=normalize(b-a);vec3 lx=normalize(hx-ax*dot(hx,ax));vec3 f=cross(ax,lx);vec3 q=p-a;float t=dot(q,ax);float s=dot(q,f);float l=dot(q,lx);"+
        "float need=.138*sqrt(max(0.,1.-l*l/.0146));float k=w*smoothstep(-.08,.03,t)*(1.-smoothstep(.24,.34,t));float n=sd>0.?max(s,need):min(s,-need);return p+f*(n-s)*k;}\n"+
        s.vertexShader).replace("#include <project_vertex>","if(uv.y>.5&&position.y<1.1){vec3 hx=normalize(uL[0]-uL[2]);float w=(1.-smoothstep(1.,1.1,position.y))*smoothstep(0.,.05,abs(position.z));transformed=drape(transformed,uL[0],uL[1],hx,w,position.z);transformed=drape(transformed,uL[2],uL[3],hx,w,position.z);}\n#include <project_vertex>\nvGp=position; vGn=abs(normal); if(uG>0.){float gb=floor(position.y*7.); mvPosition.x+=uG*step(.6,gh(gb+9.))*(gh(gb)-.5); gl_Position=projectionMatrix*mvPosition;}");
      s.fragmentShader=((tx?TXG:"")+"varying vec3 vGp;varying vec3 vGn;uniform float uF;float gl1(float q){q/=.062;float w=fwidth(q);return (1.-smoothstep(.02,.05+w,abs(fract(q)-.5)))*clamp(1.3-w*1.6,0.,1.);}\n"+s.fragmentShader).replace("#include <color_fragment>","#include <color_fragment>\n"+(tx?"if(uT>0.&&vUv.y<.5&&vUv.x<.5625&&vGp.y>1.5){vec3 tp=vGp;float bk=max(0.,-.012-vGp.z);tp.x+=(tp.x<0.?-1.:1.)*bk*3.;vec3 rt=txs(txq(tp)).rgb/vec3(.5604,.3392,.2508);diffuseColor.rgb=uB*rt;}":"")+
        "if(uF>0.){float gr=dot(diffuseColor.rgb,vec3(.3,.59,.11)); vec3 fc=vec3(.3+.62*(vUv.y>.5?pow(gr,1.7):pow(gr,.6))); float ln=vUv.y>.5?0.:max(gl1(vGp.y),max(gl1(vGp.x)*smoothstep(.45,.75,vGn.z),gl1(vGp.z)*smoothstep(.45,.75,vGn.x))); fc=mix(fc,vec3(.2,.3,.25),ln*.5); diffuseColor.rgb=mix(diffuseColor.rgb,fc,uF);}")
        .replace("#include <emissivemap_fragment>","#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(.1+uF*.16+TXE);".replace("TXE",tx?"(vUv.y<.5&&vUv.x<.5625?.04:0.)":"0."));};
    this.mesh=new THREE.SkinnedMesh(g,m); this.mesh.add(bones[0]); this.mesh.frustumCulled=false;
    this.mesh.updateMatrixWorld(true); this.mesh.bind(new THREE.Skeleton(bones)); this.b=bones; this.mat=m; m.color.setScalar(.9); m.customProgramCacheKey=function(){return o.tx!=null?'mtF':'mtB';};
    if(o.p&&o.p.hair) hairMesh(o,this.mesh);
    if(o.gl||o.cap) wear(o,bones[4]);
    this.mesh.scale.setScalar(this.h); if(o.fem){this.mesh.scale.x*=.92; this.mesh.scale.z*=.95; bones[4].scale.set(1/.92,1,1/.95);} this.nd=o.fem?.045:.016; this.sw=o.fem?.022:0; bones[4].scale.multiplyScalar(o.fem?1.07:1.06); bones[1].scale.setScalar(.935); this.mesh.scale.multiplyScalar(1.03); this.h*=1.03; bones[4].position.y-=this.nd; this.mesh.rotation.order="YXZ"; root.add(this.mesh); trash.push(g,tex,m);
  }
  /* pelo del equipo: volumen con la silueta de cada foto. rx, ry, zf, zb: hasta donde llega a los lados, arriba, delante y detras; n: cuadrado (3) o redondo (2);
     tf, ts: cuanto tarda en ganar altura desde el borde, delante y a los lados; el: donde acaba el pelo; st: direccion de las hebras */
  var NZ=[]; (function(){for(var i=0;i<512;i++) NZ.push(hsh(i*7.13+3));})();
  function vn(x){x+=4096; var i=Math.floor(x), q=x-i; q=q*q*(3-2*q); return NZ[i&511]*(1-q)+NZ[(i+1)&511]*q;}
  function vn2(x,y){y+=64; var j=Math.floor(y), q=y-j; q=q*q*(3-2*q); return vn(x+j*37.7)*(1-q)+vn(x+j*37.7+37.7)*q;}
  var FLOW={
    part:function(d,h){var q=d[0]-h.px; return q<0?[d[2]+h.sw*q,-q]:[d[2]*.9+.25*d[1]+5,q];},
    mid:function(d,h){var t=Math.abs(d[0]-h.px*d[2])*1.1+Math.max(0,.6-d[1])*.5; return [d[2]+.02*Math.sin(t*7+1)+(d[0]<0?7:0)+.12*t,t];},
    back:function(d,h){return [Math.atan2(d[0],d[1]+.25)*.9+(h.wv||0)*Math.sin(d[2]*7+d[0]*3),1-d[2]];}
  };
  function shell(h,o,a,v){
    var el=h.el?curve(CX,h.el,Math.cos(a)):hairAt(o,a)-.0045; if(h.je) el+=h.je*(vn(a*7+3)-.5)*sm(-.2,.5,Math.cos(a)); if(o.tx<9) el-=.012*sm(0,.4,Math.cos(a)); var tm=Math.acos(clamp((el-1.69)/.109,-.95,.95)), t=tm*v, S=Math.sin(t);
    return {d:[S*Math.sin(a),Math.cos(t),S*Math.cos(a)],e:tm-t};
  }
  function wave(d){return Math.sin(d[2]*17+d[1]*5+vn2(d[0]*8+3,d[2]*3+4)*9)*.7+(vn2(d[0]*13+5,d[2]*7+d[1]*4+9)-.5)*1.5;}
  function hairMesh(o,body){
    var h=o.p.hair, W=h.long?160:208, H=h.long?80:56, nA=mobile?30:h.long?26:72, nV=mobile?11:h.long?26:26, P=[], U=[], IX=[], SI=[], SW=[], X0, fw=o.f.w;
    function put(x,y,z,u,v){P.push(x*HS[0]*fw,1.541+(y+fhd(o.f,y)-1.56)*HS[1],z*HS[2]); U.push(u,1-v); var k=h.long?sm(1.5,1.6,y):1, k2=h.long?sm(1.42,1.52,y):1; SI.push(4,3,2,0); SW.push(k,(1-k)*k2,(1-k)*(1-k2),0);}
    function grid(b,c,r){for(var j=0;j<r;j++) for(var i=0;i<c;i++){var p=b+j*(c+1)+i, q=p+c+1; IX.push(p,q,p+1,q,q+1,p+1);}}
    var fl=FLOW[h.st];
    if(h.long){
      var T=h.long, YY=T.map(function(q){return -q[0];}), ox=T.map(function(q){return q[1];}), inn=T.map(function(q){return q[2];}), ze=T.map(function(q){return q[3];}), zb=T.map(function(q){return q[4];}), n=2.5;
      var arc=function(F,y){var A=curve(YY,ox,-y), B=curve(YY,inn,-y), z0=curve(YY,ze,-y), z1=curve(YY,zb,-y), a0=Math.asin(clamp(Math.pow(B/A,n/2),0,1)), a=mix(a0,PI,F), c=Math.cos(a), sn=Math.pow(Math.abs(Math.sin(a)),2/n), cz=(z1+.012)*.5+.02, cc=Math.pow(Math.abs(c),2/n), c0=Math.pow(Math.cos(a0),2/n), z=c>0?cz*.3+(z0-cz*.3)*cc/c0:cz*.3+(z1-cz*.3)*cc, wv=.0085*sm(1.72,1.58,y)*Math.sin(y*37+F*6)+.004*sm(1.72,1.64,y)*(vn(F*9+y*8)-.5)*2; return [A*sn+wv*(.35+sn),y,z+wv*.6*(c>0?1:-1)];};
      [1,-1].forEach(function(s){
        var b=P.length/3; for(var j=0;j<=nV;j++){var t=j/nV; for(var i=0;i<=nA;i++){
          var F=i/nA, ps=mix(.99,-1.45,F), p0=[0,1.7+.124*Math.cos(ps),-.007+.108*Math.sin(ps)], q;
          if(t<.34){var u=t/.34, e=arc(F,1.725), c1=[e[0]*mix(.5,.78,sm(0,.4,F)),p0[1]+mix(-.004,.009,sm(0,.3,F)),mix(p0[2],e[2],.4)], m=1-u; q=[0,1,2].map(function(k){return m*m*p0[k]+2*m*u*c1[k]+u*u*e[k];}); q[1]-=.004*(1-sm(0,.18,u));}
          else q=arc(F,mix(1.725,T[T.length-1][0]-.02*(vn(F*11+s*3)),(t-.34)/.66));
          if(i===0){q[2]-=.007; q[0]+=.002;} put(s*q[0],q[1],q[2],s>0?F*.5:.5+F*.5,t);
        }} var k0=IX.length; grid(b,nA,nV); if(s<0) for(var k=k0;k<IX.length;k+=3){var w=IX[k+1]; IX[k+1]=IX[k+2]; IX[k+2]=w;}
      });
    } else {
      for(var j=0;j<=nV;j++) for(var i=0;i<=nA;i++){
        var a=PI+i/nA*2*PI, v=j/nV, q=shell(h,o,a,v), d=q.d, c=Math.cos(a), r=Math.pow(Math.pow(Math.abs(d[0])/(h.rx/.0765),h.n)+Math.pow(Math.abs(d[1])/(h.ry/.109),h.n)+Math.pow(Math.abs(d[2])/((d[2]>0?h.zf:h.zb)/.1035),h.n),-1/h.n);
        var tp=c>.1?mix(h.ts,h.tf,sm(.25,.75,c)):mix(h.tb||2,h.ts,sm(-.55,.1,c)), g=Math.pow(sm(0,tp,q.e),c<-.1?1:.7), S=fl?fl(d,h):[0,0], ex=0, fr=sm(-.35,.45,d[2]);
        if(h.st==="part"){var qx=d[0]-h.px; ex=-h.gr*g2(qx,.075,0,1)*sm(-.5,.1,d[2])+(h.up||0)*g2(qx+.32,.3,0,1)*fr;}
        if(h.st==="mid"){var qx=d[0]-h.px*d[2]; ex=-h.gr*g2(qx,.1,0,1)*sm(-.6,0,d[2])+.007*g2(Math.abs(qx)-.4,.25,0,1)*fr+(h.wv||0)*Math.sin(S[1]*10-.8)*sm(.15,.5,S[1]);}
        if(h.st==="back") ex=(h.gw?h.gr*g2(Math.abs(d[0])-.3,h.gw,0,1)*sm(.05,.4,q.e):-h.gr*g2(d[0],.13,0,1))*fr+(h.wv?.004*Math.sin(d[2]*8+vn(S[0]*5)*4):0);
        if(h.wa) ex+=h.wa*wave(d)*sm(.03,.2,q.e); if(h.curl) ex=h.curl*(vn2(a*5.5+d[1]*2,q.e*7+2)-.5)*2+h.curl*.6*(vn2(a*12,q.e*15+9)-.5)*2; else ex+=(h.cl||.0035)*(vn(S[0]*(h.cf||9))-.45)*1.6+(h.cl||.0035)*.6*(vn(S[0]*23+4)-.5);
        r=mix(j===nV?.985:1.012,r,g)+ex*g/.1; put(d[0]*.0765*r,1.69+d[1]*.109*r,-.007+d[2]*.1035*r,i/nA,v);
      }
      grid(0,nA,nV);
    }
    var tx=A.ctex(W,H,function(x){X0=x;}); tx.magFilter=THREE.NearestFilter; jobs.push(function(){
      var im=X0.createImageData(W,H), D=im.data, n=parseInt(o.hair.slice(1),16), B=[n>>16,(n>>8)&255,n&255], lm=h.lm||1;
      for(var j=0;j<H;j++) for(var i=0;i<W;i++){
        var u=(i+.5)/W, v=(j+.5)/H, k, al=1, hi;
        if(h.long){var hf=u>=.5, F=(u*2)%1, z=F+.03*Math.sin(v*13+F*5)*sm(.25,.6,v)+(hf?9:0); k=.58+.62*vn(z*95)+.4*(vn(z*31)-.5)+.38*(vn(z*11)-.5); hi=.5*g2(v-.2-.03*vn(z*20),.075,0,1)+.22*g2(v-.62-.05*vn(z*14),.1,0,1); k*=mix(.55,1,sm(0,.05,v))*mix(.75,1,sm(0,.06,F)); al=v<.9+.12*vn(z*60)?1:0;}
        else{var a=PI+u*2*PI, q=shell(h,o,a,v), d=q.d, S=fl?fl(d,h):[0,0], c=d[2], jt=.004*vn2(a*30,v*40);
          if(h.curl){var w1=vn2(a*5.5+d[1]*2,q.e*7+2), w2=vn2(a*12,q.e*15+9), rg=Math.sin((w1*4+w2*2.6)*PI*1.7+vn2(a*30,q.e*24)*.8); k=.72+.42*rg+.7*(w1-.45)+.4*(w2-.5)+.2*(vn2(a*70,q.e*60)-.5); hi=.42*g2(rg-1,.35,0,1)*sm(.2,.8,d[1]);}
          else{var z=S[0]+jt+(h.wa?.05*Math.sin(q.e*24+vn(S[0]*7+2)*9)*sm(0,.12,q.e)*1.5:0); k=.66+.42*vn(z*72)+.26*(vn(z*29+3)-.5)+.3*(vn(z*(h.cf||9))-.45); hi=(h.sh||.35)*g2(d[1]-.8-.1*vn(z*18),.16,0,1)*(.4+.9*vn(z*40));
            if(h.st!=="back"){var qx=h.st==="mid"?d[0]-h.px*d[2]:d[0]-h.px; k*=1-.5*g2(qx,.035,0,1)*sm(-.4,.1,d[2]);}
            if(h.st==="mid") k*=1+.1*Math.sin(S[1]*10-.8); if(h.wa){var wq=wave(d); k*=1+.34*wq; hi+=.16*sm(.4,1,wq);}}
          k*=mix(h.ro||.62,1,sm(0,.22,q.e)); al=v<.955+(h.ed||.05)*vn(a*60)-(h.rg||0)*.5*vn(a*21)?1:0; if(h.curl&&w2<.36&&rg<-.5&&q.e>.03) al=0;}
        k=Math.max(.12,k)*lm; var p=(j*W+i)*4; D[p]=Math.min(255,B[0]*k+hi*150*(.35+B[0]/255)); D[p+1]=Math.min(255,B[1]*k+hi*135*(.35+B[1]/255)); D[p+2]=Math.min(255,B[2]*k+hi*115*(.35+B[2]/255)); D[p+3]=al*255;
      }
      X0.putImageData(im,0,0); tx.needsUpdate=true;
    });
    var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(U,2)); g.setAttribute("skinIndex",new THREE.Uint16BufferAttribute(SI,4)); g.setAttribute("skinWeight",new THREE.Float32BufferAttribute(SW,4)); g.setIndex(IX); g.computeVertexNormals();
    if(!h.long){var N=g.attributes.normal; for(var j=0;j<=nV;j++){var p=j*(nA+1), q=p+nA, v3=new THREE.Vector3(N.getX(p)+N.getX(q),N.getY(p)+N.getY(q),N.getZ(p)+N.getZ(q)).normalize(); if(!j) v3.set(0,1,0); for(var i=0;i<=nA;i+=j?nA:1) N.setXYZ(p+i,v3.x,v3.y,v3.z);}}
    var m=new THREE.MeshLambertMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:.12,alphaTest:.5,side:THREE.DoubleSide,skinning:true}), M=new THREE.SkinnedMesh(g,m); m.color.setScalar(.95);
    if(o.tx<9) m.onBeforeCompile=function(s){txu(s,o,"h"); s.vertexShader="varying vec3 vHp;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvHp=position;");
      s.fragmentShader=TXG+"varying vec3 vHp;\n"+s.fragmentShader.replace("#include <map_fragment>","#include <map_fragment>\nif(uT>0.){float tw=1.-smoothstep(.95,1.4,atan(abs(vHp.x),vHp.z+.012));vec2 hq=txq(vHp);tw*=1.-smoothstep(1.75,2.1,hq.y);if(tw>0.){vec4 h=txs(hq);if(tw>.35&&h.a<.5) discard;diffuseColor.rgb=mix(diffuseColor.rgb,h.rgb*1.85,tw);if(tw>.35) diffuseColor.a=1.;}}").replace("#include <emissivemap_fragment>","totalEmissiveRadiance*=diffuseColor.rgb;");}; M.frustumCulled=false; body.add(M); M.bind(body.skeleton,body.bindMatrix); trash.push(g,m,tx);
  }
  /* gafas y escudo de la gorra: piezas sueltas unidas a la cabeza */
  function wear(o,head){
    if(o.cap){var ct=new THREE.CanvasTexture(cv(96,96,function(x){x.scale(.113,.142); x.translate(-52,-102); x.fillStyle="#fff"; x.beginPath(); x.moveTo(60,235); x.quadraticCurveTo(70,130,180,125); x.quadraticCurveTo(470,85,770,140); x.quadraticCurveTo(870,165,875,270); x.lineTo(893,690); x.quadraticCurveTo(895,780,800,768); x.quadraticCurveTo(480,715,170,760); x.quadraticCurveTo(60,765,58,660); x.closePath(); x.moveTo(160,245); x.quadraticCurveTo(420,280,610,352); x.quadraticCurveTo(645,340,645,215); x.quadraticCurveTo(720,200,783,228); x.lineTo(792,625); x.quadraticCurveTo(560,535,335,522); x.quadraticCurveTo(305,540,300,665); x.quadraticCurveTo(225,695,155,680); x.closePath(); x.fill("evenodd");})), cg=new THREE.PlaneGeometry(1,1,10,10), cm=new THREE.MeshLambertMaterial({map:ct,transparent:true,emissive:0xffffff,emissiveMap:ct,emissiveIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}), l=new THREE.Mesh(cg,cm), cp=cg.attributes.position;
      for(var ci=0;ci<cp.count;ci++){var lx=cp.getX(ci)*.04, lq=1.7695+cp.getY(ci)*.031, lw=curve(HTY,HW,lq)*1.13, la=curve(HTY,HF,lq), lb=curve(HTY,HB,lq), lz=(la+lb)/2+(la-lb)/2*1.13*Math.sqrt(1-lx*lx/(lw*lw)); cp.setXYZ(ci,lx*HS[0]*o.f.w,1.541+(1.675+(lq-1.675)*1.13-1.56)*HS[1]-1.56,(lz+.0012)*HS[2]-.01);} cg.computeVertexNormals(); head.add(l); trash.push(ct,cg,cm);
      for(var bp=[],bi=0;bi<=24;bi++){var ba=(bi/24-.5)*PI, bx=.0795*Math.sin(ba), bz=.082+.086*Math.pow(Math.cos(ba),.75), by=curve([.07,.1,.13,.153,.164,.168],[1.757,1.7565,1.7535,1.7495,1.747,1.7455],bz)-.005-5*bx*bx-.008*Math.pow(Math.abs(bx)/.08,3); bp.push(new THREE.Vector3(bx*HS[0]*o.f.w,1.541+(by-1.56)*HS[1]-1.56,bz*HS[2]-.01));}
      var bg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bp),40,.0022,5,false), bm=new THREE.MeshLambertMaterial({color:lin("#4C5270")}); head.add(new THREE.Mesh(bg,bm)); trash.push(bg,bm); return;}
    var sq=o.gl==="square", rx=sq?.0295:.0258, ry=sq?.0225:.0236, th=sq?.0015:.00095, ex=(sq?.0352:.0338)*HS[0], ey=1.541+((sq?1.6815:1.6782)-1.56)*HS[1]-1.56, ez=(headZ(.03,1.69,1,o.f)+.0165)*HS[2]-.01, m=new THREE.MeshLambertMaterial({color:lin(sq?"#17131C":"#4A3E30")}); trash.push(m);
    function tube(p,closed,n){var g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p,closed),n,th,5,closed); head.add(new THREE.Mesh(g,m)); trash.push(g);}
    if(sq){
      var GU=.0664*HS[0], G0=1.541+(1.6846-1.56)*HS[1]-1.56, GP=function(q,s){var X=q[0]*GU; return new THREE.Vector3(s*X,G0-q[1]*EU*HS[1],ez+.001-Math.pow(X/.055,2)*.0085-q[1]*.006);};
      var GO=[[.19,-.17],[.3,-.235],[.6,-.25],[.88,-.235],[1.0,-.2],[1.0,-.08],[.965,.12],[.9,.27],[.76,.36],[.58,.38],[.42,.36],[.3,.27],[.235,.14],[.19,-.03]];
      [1,-1].forEach(function(s){
        tube(GO.map(function(q){return GP(q,s);}),true,mobile?34:60);
        th=.0021; tube([[.17,-.13],[.3,-.228],[.6,-.243],[.88,-.23],[1.04,-.2]].map(function(q){return GP(q,s);}),false,mobile?10:20); th=.0014;
        var v=GP([1.03,-.19],s); tube([v,new THREE.Vector3(s*.083*o.f.w,v.y-.001,ez-.045),new THREE.Vector3(s*.083*o.f.w,v.y-.004,-.002)],false,6);
      });
      th=.0015; var b1=GP([.18,-.13],-1), b2=GP([0,-.165],1), b3=GP([.18,-.13],1); b2.z+=.007; tube([b1,b2,b3],false,8); return;
    }
    [1,-1].forEach(function(s){
      for(var p=[],i=0;i<36;i++){var a=i/36*2*PI, c=Math.cos(a), q=Math.sin(a), e=sq?.6:1, X=Math.sign(c)*Math.pow(Math.abs(c),e)*rx, Y=Math.sign(q)*Math.pow(Math.abs(q),sq?(q>0?.42:.85):1)*ry; p.push(new THREE.Vector3(s*(ex+X),ey+Y*(1+(sq?.1*X/rx:0)),ez-Math.pow(Math.max(0,ex+X)/.055,2)*.0085+(ry-Y)*.1));}
      tube(p,true,mobile?26:44);
      tube([new THREE.Vector3(s*(ex+rx-.001),ey+.009,ez-.0125),new THREE.Vector3(s*.083*o.f.w,ey+.009,ez-.04),new THREE.Vector3(s*.083*o.f.w,ey+.006,-.002)],false,6);
    });
    tube([new THREE.Vector3(-(ex-rx),ey+.004,ez+(o.f.t?.004:0)),new THREE.Vector3(0,ey+.0085,ez+(o.f.t?.0125:.003)),new THREE.Vector3(ex-rx,ey+.004,ez+(o.f.t?.004:0))],false,6);
  }
  /* trayectoria del pie en un ciclo (caminar, trotar, esprintar): avance, altura y giro del pie.
     Se calcula una vez y se suaviza, para que el pie no cambie de velocidad de golpe al despegar o al pisar */
  var SO=.52, GN=120, GAIT=[[.62,.05,.075,.5,-.28,.35],[.4,.11,.29,.85,-.14,.3],[.27,.13,.49,1.05,-.08,.3]].map(function(c){
    var d=c[0], D=1-d, raw=[[],[],[]], out=[];
    for(var i=0;i<GN;i++){
      var uu=i/GN, e, x, y, p;
      if(uu<d){e=uu/d; x=.41*d-uu; y=sm(.5,1,e)*c[1]; p=sm(.45,1,e)*c[3]*.85+c[4]*.6*(1-sm(0,.25,e));}
      else{e=(uu-d)/D; var e2=e*e,e3=e2*e; x=-.59*d*(2*e3-3*e2+1)-c[5]*D*(e3-2*e2+e)+.41*d*(3*e2-2*e3)-.45*D*(e3-e2); y=c[1]*(1-sm(0,.6,e))+c[2]*Math.pow(Math.sin(PI*Math.pow(e,.8)),1.3); p=mix(c[3],c[4]*.6,sm(.05,.8,e))+c[4]*Math.sin(PI*e)*.6;}
      raw[0].push(x); raw[1].push(y); raw[2].push(p);
    }
    raw.forEach(function(a,k){var sg=k===0?2.2:3, R=9, o=[]; for(var i=0;i<GN;i++){var t=0,ws=0; for(var j=-R;j<=R;j++){var g=Math.exp(-j*j/(2*sg*sg)); t+=g*a[(i+j+GN)%GN]; ws+=g;} o.push(t/ws);} out.push(o);});
    return out;
  }), GB=[[0,0,0],[0,0,0],[0,0,0]];
  function gait(k,u){var x=(u-Math.floor(u))*GN, i=x|0, f=x-i, g=GAIT[k], o=GB[k], n=(i+1)%GN; i%=GN; for(var c=0;c<3;c++) o[c]=g[c][i]+(g[c][n]-g[c][i])*f; return o;}
  /* inercia del tronco y los brazos: cada parte llega con su propio retraso */
  var LAG=[[RP,15,.95],[RR,15,.95],[RW,20,.9],[SX,14,.9],[SY,18,.85],[SZ,13,.85],[HX,12,.95],[AL,20,.8],[AR,20,.8],[ALZ,15,.8],[ARZ,15,.8],[EL,18,.72],[ER,18,.72]];
  Player.prototype.soft=function(dt){
    var P=this.P,S=this.S,V=this.V; if(!S){S=this.S=new Float32Array(NC); V=this.V=new Float32Array(NC); dt=0;}
    LAG.forEach(function(l){var c=l[0]; if(!dt){S[c]=P[c]; V[c]=0; return;} for(var h=dt/2,i=0;i<2;i++){V[c]+=((P[c]-S[c])*l[1]*l[1]-2*l[2]*l[1]*V[c])*h; S[c]+=V[c]*h;} P[c]=S[c];});
  };
  /* Topo Gigio: manos abiertas detrás de las orejas, codos abiertos, palmas al frente */
  var qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),qc=new THREE.Quaternion(),qd=new THREE.Quaternion(),va=new THREE.Vector3(),vb=new THREE.Vector3(),vc=new THREE.Vector3(),vd=new THREE.Vector3(),mB=new THREE.Matrix4();
  var GRIP=[.0355,-.062,.003];
  var REACH={
    clap:function(s,o){var c=o.t*2.15+o.cad*9, a=.5-.5*Math.cos(2*PI*(c-Math.floor(c))); a=Math.pow(a,.7); return {w:[s*(.022+.13*a),1.8-.03*a,.2],p:[s,-.15,.12],y:[-s*.12*a,-1,-.12],x:[1,0,0],h:0,m:.75};},
    squat:function(s,o){if(o.fr===s) return {w:[s*.27,1.72+.06*Math.sin(o.t*4.6+o.cad*40),.2],p:[s,-.4,-.1],y:[-s*.1,-1,-.1],x:[1,0,0],h:0}; return {w:[s*.2,1.12,.44],p:[s,-.5,-.2],y:[s*.25,.35,-.9],x:[1,0,0],h:0};},
    /* muñeca, codo hacia, dedos (sentido contrario), cara interior de la mano, unido a la cabeza */
    hug:function(s){return {w:[s*.4,1.2,-.1],p:[s*.2,-1,-.45],y:[-s,.15,0],x:[0,0,-s],h:0,m:.7};},
    hugl:function(s,o){return o.hs===s?{w:[s*.4,1.45,-.1],p:[s*.2,-.8,-.6],y:[-s,.1,0],x:[0,0,-s],h:0,m:.7}:{w:[s*.1,1.3,.3],p:[s*.5,-1,-.1],y:[0,-1,-.1],x:[0,0,-s],h:0,m:.9};},
    shame:function(s){return s>0?null:{w:[-.085,1.572,.158],p:[-.65,-1,-.4],y:[-.55,-.8,.12],x:[.1,0,-1],h:1,e:.9};},
    cover:function(s){return {w:[s*.05,1.545,.158],p:[s*.6,-1,-.4],y:[s*.22,-1,.12],x:[0,0,s],h:1};},
    hips:function(s,o){return {w:[s*.232,1.045,-.01],p:[s,.05,-.75],y:[s*.4,.3,-.87],x:[1,.1,s*.4],h:0};},
    topo:function(s,o){var e=sm(.3,1,o.ik); return {w:[s*mix(.27,.186,e),mix(1.22,1.597,e),mix(.3,.004,e)],p:[s,mix(-1,-.8,e),mix(-.1,-.12,e)],y:[s*mix(.1,.42,e),-1,mix(-.3,.02,e)],x:[-.25*e,0,-s],h:1,m:.78};},
cup:function(s,o){var u=o.lift||0, v=o.free||0; return s===o.cs?{g:1,m:1.15,w:[s*.3,mix(1.09,1.84,u),mix(.3,.12,u)],p:[s*.8,-1,mix(-.3,.45,u)],y:[-s*.1,-1,mix(-.6,0,u)],x:[1,0,0],h:0}:{w:[s*mix(.27,.36,v),mix(.93,1.83,v),mix(.1,.1,v)],p:[s,mix(-.4,-.3,v),mix(-.8,.4,v)],y:[-s*.12,mix(1,-1,v)*(Math.abs(v-.5)<.05?.5:1),mix(-.2,0,v)],x:[mix(0,1,v),0,mix(1,0,v)],h:0};},
    knees:function(s){return {w:s>0?[-.015,1.262,.212]:[.02,1.232,.172],p:[s*.55,-.8,-.05],y:[s*.92,-.3,.22],x:[0,.1,s],h:0};},
    sleep:function(s){return {w:s>0?[.137,1.6,.09]:[.093,1.602,.09],p:s>0?[.45,-.8,.6]:[-.3,-1,.3],y:[-.04,-.62,.78],x:[1,0,.05],h:1};}
  };
  Player.prototype.reach=function(k){
    var self=this, b=this.b, iC=null; if(this.tw){this.mesh.updateMatrixWorld(true); iC=new THREE.Matrix4().copy(b[2].matrixWorld).invert();} var G=REACH[this.ikn], hq=b[3].quaternion.clone().multiply(b[4].quaternion); [1,-1].forEach(function(s){
      var o=G(s,self); if(!o) return; var A0=s>0?5:8, sh=vd.copy(b[A0].position), wr=va.set(o.w[0],o.w[1],o.w[2]), TW=self.tw&&!o.h&&self.tw[s>0?0:1]; if(TW){wr.copy(TW).applyMatrix4(iC); wr.y+=1.22;} if(o.h) wr.setX(wr.x*1.08).setY(wr.y-self.nd+(wr.y-1.56)*.09).sub(vb.set(0,1.5,0)).applyQuaternion(hq).add(vb); sh.y+=1.22; wr.sub(sh); if(wr.length()>.565) wr.setLength(.565); if(wr.length()<.172) wr.setLength(.172); var GX=null; if(TW&&o.g){var gy=new THREE.Vector3(s*-.766,-.643,0).transformDirection(iC), gx=new THREE.Vector3(0,0,-s).transformDirection(iC), gz=gx.clone().cross(gy); GX=[gy,gx]; wr.copy(TW).applyMatrix4(iC); wr.y+=1.22; wr.addScaledVector(gx,s*GRIP[0]).addScaledVector(gy,-GRIP[1]).addScaledVector(gz,-GRIP[2]).sub(sh);} var L1=.315, L2=.267, D=wr.length(), dir=vb.copy(wr).normalize(), x=(L1*L1-L2*L2+D*D)/(2*D), h=Math.sqrt(Math.max(0,L1*L1-x*x));
      var pole=vc.fromArray(o.p); var UP=TW&&self.upa?self.upa[s>0?0:1]:0; if(UP) pole.lerp(new THREE.Vector3(s*.9,-.5,-.05),UP); pole.addScaledVector(dir,-pole.dot(dir)).normalize(); var ub=dir.clone().multiplyScalar(x).addScaledVector(pole,h), fb=wr.clone().sub(ub).normalize(); ub.normalize();
      var u0=new THREE.Vector3(s*.01,-.28,0).normalize(), f0=new THREE.Vector3(s*.005,-.26,0).normalize();
      qa.setFromUnitVectors(u0,ub); qb.setFromUnitVectors(f0.clone().applyQuaternion(qa),fb).multiply(qa);
      /* mano: dedos hacia arriba y algo hacia dentro, palma al frente */
      var Y=new THREE.Vector3().fromArray(o.y).normalize(), X=new THREE.Vector3().fromArray(o.x); if(GX){Y.copy(GX[0]); X.copy(GX[1]);} if(o.h){Y.applyQuaternion(hq); X.applyQuaternion(hq);} X.addScaledVector(Y,-X.dot(Y)).normalize(); var Z=new THREE.Vector3().crossVectors(X,Y); mB.makeBasis(X,Y,Z); qc.setFromRotationMatrix(mB);
      var fd=Y.clone().negate(), bend=fd.angleTo(fb), mx=o.m||.5; if(bend>mx){Z.crossVectors(fd,fb).normalize(); qc.premultiply(qd.setFromAxisAngle(Z,bend-mx));}
      /* reparte el giro de la muñeca por el antebrazo */
      var rel=qb.clone().invert().multiply(qc), tw=2*Math.atan2(rel.x*f0.x+rel.y*f0.y+rel.z*f0.z,rel.w); if(tw>PI) tw-=2*PI; if(tw<-PI) tw+=2*PI; if(UP) tw*=1-UP; var TP=self.twp||(self.twp={}); if(k<.02||TP.n!==self.ikn){if(TP.n!==self.ikn){TP[1]=TP[-1]=null; TP.n=self.ikn;} else TP[s]=null;} if(TP[s]==null&&o.e!=null) TP[s]=o.e; if(TP[s]!=null){while(tw-TP[s]>PI) tw-=2*PI; while(tw-TP[s]<-PI) tw+=2*PI;} TP[s]=tw; qb.multiply(qd.setFromAxisAngle(f0,clamp(tw*(GX?.85:.6),-2,2)));
      b[A0].quaternion.slerp(qa,k); if(UP) qc.slerp(qb,sm(0,.5,UP)); b[A0+1].quaternion.slerp(qd.copy(qa).invert().multiply(qb),k); b[A0+2].quaternion.slerp(qd.copy(qb).invert().multiply(qc),k);
    });
  };
  /* nada atraviesa el césped: si una articulación queda por debajo, gira la anterior lo justo para subirla */
  var fa=new THREE.Vector3(),fb=new THREE.Vector3(),fx9=new THREE.Vector3(),fq=new THREE.Quaternion(),fp=new THREE.Quaternion();
  function lift(o,x,y,z,min){
    fa.set(x,y,z).applyMatrix4(o.matrixWorld); if(fa.y>=min) return; fb.setFromMatrixPosition(o.matrixWorld); fa.sub(fb); var L=fa.length(), an=Math.asin(clamp((min-fb.y)/L,-1,1))-Math.asin(clamp(fa.y/L,-1,1)); fx9.set(-fa.z,0,fa.x); if(fx9.lengthSq()<1e-6) return; fx9.normalize();
    fq.setFromAxisAngle(fx9,an); o.parent.getWorldQuaternion(fp); o.quaternion.premultiply(fp).premultiply(fq).premultiply(fp.invert()); o.updateMatrixWorld(true);
  }
  Player.prototype.floor=function(){
    var b=this.b; [[5,6,7],[8,9,10]].forEach(function(c){lift(b[c[0]],b[c[1]].position.x,b[c[1]].position.y,b[c[1]].position.z,.095); lift(b[c[1]],b[c[2]].position.x,b[c[2]].position.y,b[c[2]].position.z,.08); lift(b[c[2]],0,-.13,0,.065);});
    [[11,12,13],[14,15,16]].forEach(function(c){lift(b[c[0]],0,-.43,0,.1); lift(b[c[1]],0,-.42,0,.09); lift(b[c[2]],0,-.045,.17,.052); lift(b[c[2]],0,-.045,-.06,.045);});
  };
  Player.prototype.clear=function(){
    var self=this, b=this.b, iC=null, G9=[this]; if(C.hug&&(C.hug.indexOf(this)>=0||this===C.sc)) C.hug.concat(C.sc).forEach(function(q){if(q!==self&&Math.hypot(q.x-self.x,q.z-self.z)<1.2) G9.push(q);}); [[5,6,7,1],[8,9,10,-1]].forEach(function(c){for(var g9=0;g9<G9.length;g9++) for(var n=0;n<4;n++){ var O=G9[g9], me=O===self;
      iC=mB.copy(O.b[2].matrixWorld).invert(); fb.setFromMatrixPosition(b[c[0]].matrixWorld); var best=0, B9=null, N9=null;
      for(var k=0;k<4;k++){fa.setFromMatrixPosition(b[c[1]].matrixWorld); fx9.set(0,k===3?-.09:0,0).applyMatrix4(b[c[2]].matrixWorld); fa.lerp(fx9,k===0?.35:k===1?.7:1); fx9.copy(fa).applyMatrix4(iC); var y=fx9.y+1.22; if(y>(me?1.44:1.5)||y<.98) continue; var rx=.19, rz=.142, q=Math.hypot(fx9.x/rx,fx9.z/rz), d=(1-q)*rz; if(d>best){best=d; B9=fa.clone(); N9=new THREE.Vector3(fx9.x/(rx*rx),0,fx9.z/(rz*rz)).normalize(); if(me) N9.x+=c[3]*.4; else N9.y=.7; N9.transformDirection(O.b[2].matrixWorld);}}
      if(!best) break; B9.sub(fb); var L=B9.length(); fx9.crossVectors(B9,N9); if(fx9.lengthSq()<1e-8) break; fx9.normalize(); fq.setFromAxisAngle(fx9,Math.min(.5,best/L*1.15)); var o=b[c[0]]; o.parent.getWorldQuaternion(fp); o.quaternion.premultiply(fp).premultiply(fq).premultiply(fp.invert()); o.updateMatrixWorld(true);
    }});
  };
  /* ninguna pierna gira más rápido de lo que podría una real */
  Player.prototype.calm=function(dt){
    var b=this.b, q=this.lq, c=false; if(!q){this.lq=[11,12,14,15,5,6,8,9,7,10].map(function(i){return b[i].quaternion.clone();}); return;}
    [11,12,14,15,5,6,8,9,7,10].forEach(function(i,n){var a=q[n].angleTo(b[i].quaternion), m=Math.max((n<4?26:n>7?13:19)*dt,.02); if(dt&&a>m){b[i].quaternion.copy(fq.copy(q[n]).slerp(b[i].quaternion,m/a)); c=true;} q[n].copy(b[i].quaternion);}); if(c) this.mesh.updateMatrixWorld(true);
  };
  Player.prototype.do=function(n){this.gut=0; if(this.frozen) return; this.act=n; this.at=0;};
  Player.prototype.touch=function(k,wa){
    var P=this.P, sl9=.43*Math.cos(P[TL])*Math.cos(P[TLZ])+.42*Math.cos(P[TL]-P[KL]), sy=Math.sin(this.yaw), cy=Math.cos(this.yaw), dx=(this.ft.x-this.x)/this.h, dz=(this.ft.z-this.z)/this.h, lx=dx*cy-dz*sy, lz=dx*sy+dz*cy, a=P[RW], qx=lx*Math.cos(a)-lz*Math.sin(a), qz=lx*Math.sin(a)+lz*Math.cos(a);
    var tz=clamp(qz-.25,-.35,.62), ox=clamp(-(qx+.095-this.hx*(1-wa)),-.42,.42), hh=mix(this.hy,sl9+.1,wa)-.03+P[RY], ay=clamp(this.ft.y-.03,.09,.4), down=Math.hypot(hh-ay,ox), len=clamp(Math.hypot(tz,down),.36,.845);
    var kn=PI-Math.acos(clamp((.3613-len*len)/.3612,-1,1)), th=Math.atan2(tz,down)+Math.acos(clamp((.0085+len*len)/(.86*len),-1,1));
    P[TR]=mix(P[TR],th+P[RP],k); P[TRZ]=mix(P[TRZ],Math.atan2(ox,hh-ay),k); P[KR]=mix(P[KR],kn,k); P[FR]=mix(P[FR],clamp(.12+th-kn,-.7,1.1),k);
  };
  Player.prototype.pose=function(dt){
    var P=this.P, lf=this.sp, ls=this.ss, v=Math.hypot(lf,ls), t=this.t+=dt;
    var r=sm(1.8,3.7,v), w=clamp(v/.9,0,1); w=w*w*(3-2*w); var idle=1-w, TAU=2*PI, k2=sm(3.2,7.5,v);
    var f=mix(.6+.34*Math.min(v,2),1.46+.07*v,r)*this.cad*(1+.75*(v>.05?Math.abs(ls)/v:0)), d=mix(.62,mix(.4,.28,k2),r);
    if(v>.1) this.ph+=f*TAU*dt; var ph=this.ph, u=ph/TAU; u-=Math.floor(u);
    var dz=v>.05?lf/v:1, dx=v>.05?ls/v:0, st=v/f; this.br+=(clamp(-this.accF*.008,0,.05)*w-this.br)*Math.min(1,dt*7);
    /* la cadera pasa por encima del pie de apoyo; parado, reparte el peso de una pierna a otra */
    var hx=.024*w*mix(1,.45,r)*Math.cos(TAU*(u-d/2))+idle*.026*Math.sin(t*.55+this.cad*30);
    var hh=mix(.897,.878,r)-idle*.011*Math.sin(t*2.6)-idle*(this.low-.02)-this.br+Math.cos(2*TAU*(u-d/2))*mix(.013*w,-.034,r);
    /* bicicleta: el pie rodea el balón por delante mientras el cuerpo engaña hacia ese lado */
    var so=this.so, se=0, ss=0, sq=0; if(so){so.t+=dt; if(so.t>=so.n*SO) this.so=so=null; else{se=so.t/SO; ss=((se|0)+so.s)%2; se-=se|0; sq=sm(0,.34,se)*(1-sm(.66,1,se)); hh-=.045*Math.sin(PI*clamp(so.t/(so.n*SO),0,1));}}
    this.rd+=((this.act?0:this.rw)-this.rd)*Math.min(1,dt*6); var RD=this.rd*(1-sm(2.5,4.5,v)); hh-=.075*RD+.03*this.bal;
    this.hy=hh+.03; this.hx=hx; P[RY]=0; P[G]=1; P[QL]=P[QR]=0;
    P[RP]=r*(.1+.022*Math.max(0,v-3.5))+clamp(this.accF*.017,-.12,.18); P[RR]=clamp(this.lean,-.3,.3)+Math.cos(TAU*(u-d/2)+.5)*mix(.03*w,.05,r)+hx*idle*.9;
    P[RW]=-.17*Math.cos(ph)*mix(w*.55,1,r)*dz; P[SX]=mix(.07+idle*this.low*2,.085+.006*v,r)+idle*.014*Math.sin(t*2.1)-.03*Math.cos(2*TAU*(u-d/2)-.6)*r; P[SY]=.31*Math.cos(ph+.5)*mix(w*.42,1,r)*dz; P[SZ]=-P[RR]*.75;
    /* la cabeza sigue el balón y se mantiene estable */
    var want=this.lx==null||this.act==="shame"||this.act==="cover"?0:this.act==="down"?.34*Math.sin(t*5.2)*sm(.5,1,this.at)*(1-sm(1.5,2.2,this.at)):clamp(angDiff(this.yaw,Math.atan2(this.lx-this.x,this.lz-this.z)),-1.15,1.15)*mix(1,.65,r)+(this.act?0:.5*Math.sin(t*.8+this.cad*40)*sm(.72,.95,Math.sin(t*.43+this.cad*70))); this.hd+=(want-this.hd)*Math.min(1,dt*5);
    var bd=this.lx==null?9:Math.hypot(this.lx-this.x,this.lz-this.z), dn=bd<4&&!this.act?.34*(1-sm(1.2,4,bd))*(.55+.45*Math.sin(t*2.3)):0; P[HX]=-(P[RP]+P[SX]*.5)*.9+dn;
    for(var s=0;s<2;s++){
      var q=s?4:0, a=s?3:0, sd=s?-1:1, uu=u+(s?.5:0), g0=gait(0,uu,s), g1=gait(1,uu,s), g2=gait(2,uu,s);
      var al=st*mix(g0[0],mix(g1[0],g2[0],k2),r), ay=.07+w*mix(g0[1],mix(g1[1],g2[1],k2),r), fp=mix(g0[2],mix(g1[2],g2[2],k2),r)*w*(dz<0?-.4:1);
      var tz=al*dz+idle*(s?-.05:.07)*this.stag, ox=sd*al*dx+idle*(.055+this.low*.5)+.018+.105*RD-sd*hx; if(ox<-.018) ox=-.018-.03*(1-Math.exp((ox+.018)/.03));
      if(so&&ss===s){tz=mix(tz,.3+.27*Math.sin(PI*se),sq); ox=mix(ox,mix(-.2,.3,sm(.12,.85,se)),sq); ay=mix(ay,.12+.17*Math.sin(PI*se),sq); fp=mix(fp,.15,sq);}
      var dy=hh-ay, down=Math.hypot(dy,ox), len=Math.hypot(tz,down);
      /* la rodilla nunca se bloquea de golpe */
      if(len>.77) len=.77+.08*(1-Math.exp(-(len-.77)/.08)); len=Math.max(len,.36);
      var kn=PI-Math.acos(clamp((.3613-len*len)/.3612,-1,1)), th=Math.atan2(tz,down)+Math.acos(clamp((.0085+len*len)/(.86*len),-1,1));
      P[TL+q]=th+P[RP]; P[TLZ+q]=Math.atan2(ox,dy); P[KL+q]=kn; P[FL+q]=clamp(fp+th-kn,-.7,1.1);
      var c=Math.cos(ph+.45+(s?PI:0))*dz, sw=.85+.15*Math.sin(t*.7+s*2);
      P[AL+a]=(-c*(c>0?1.1:.9)*mix(.36*w,(.5+.032*v)*this.arm,r)-.06*r)*mix(sw,1,r)+idle*(.1+this.low*1.6+.03*Math.sin(t*1.1+s*2.2)); P[ALZ+a]=mix(.17,.36,r)+.12*c*r+idle*(-.045+this.low*2.2)+Math.abs(dx)*w*.22; P[EL+a]=mix(.36-.12*c*w,1.5-.26*c,r)+idle*(-.02+this.low*3);
    }
    if(RD>.01){P[RP]+=.16*RD; P[TL]+=.16*RD; P[TR]+=.16*RD; P[SX]+=.2*RD; P[HX]-=.2*RD; P[ALZ]+=.36*RD; P[ARZ]+=.36*RD; P[AL]+=.16*RD; P[AR]+=.16*RD; P[EL]+=.42*RD; P[ER]+=.42*RD; P[RW]+=.05*Math.sin(t*2.4)*RD;}
    this.sow+=((so?1:0)-this.sow)*Math.min(1,dt*7); if(so){var sg=(ss?1:-1)*Math.sin(PI*se); P[RR]+=.11*sg; P[SZ]+=.12*sg; P[SY]-=.28*sg; P[SX]+=.1; this.sg=sg;} else this.sg*=1-Math.min(1,dt*8);
    /* quien conduce el balón abre los brazos para equilibrarse */
    this.bal+=((this.dr?1:0)-this.bal)*Math.min(1,dt*4); this.pr+=(this.pw-this.pr)*Math.min(1,dt*9);
    if(this.bal>.01){var B=this.bal, tw=Math.sin(ph), mv9=sm(.8,3,v); P[ALZ]+=B*(.24+.12*tw*mv9); P[ARZ]+=B*(.24-.12*tw*mv9); P[AL]=P[AL]*(1-.12*B)+.05*B; P[AR]=P[AR]*(1-.12*B)+.05*B; P[EL]=mix(P[EL],1.12-.3*tw*mv9,B*.8); P[ER]=mix(P[ER],1.12+.3*tw*mv9,B*.8); var rp9=B*(.05+.13*mv9); P[RP]+=rp9; P[TL]+=rp9; P[TR]+=rp9; P[SX]+=.09*B; P[HX]-=.13*B*mv9; P[SY]*=1+.1*B; P[RR]+=.05*Math.sin(ph*.5)*B*mv9;}
    if(this.sow>.01){var S9=this.sow, g9=this.sg; P[AL]=mix(P[AL],.1+.62*g9,S9*.85); P[AR]=mix(P[AR],.1-.62*g9,S9*.85); P[ALZ]=mix(P[ALZ],.5+.14*Math.abs(g9)-.1*g9,S9*.85); P[ARZ]=mix(P[ARZ],.5+.14*Math.abs(g9)+.1*g9,S9*.85); P[EL]=mix(P[EL],1.05+.3*g9,S9*.85); P[ER]=mix(P[ER],1.05-.3*g9,S9*.85);}
    if(this.pr>.01){var W9=this.pr; P[AL]=mix(P[AL],.5,W9*.8); P[ALZ]=mix(P[ALZ],1.25,W9*.85); P[EL]=mix(P[EL],.3,W9*.85); P[ARZ]=mix(P[ARZ],.75,W9*.7); P[ER]=mix(P[ER],.9,W9*.6); P[RP]+=.07*W9; P[TL]+=.07*W9; P[TR]+=.07*W9;}
    var wa=0;
    if(this.act){
      var K=ACT[this.act], T=this.at+=dt;
      if(T>K.dur&&!K.hold){this.act=null;}
      else{
        var ks=K.k, n=0; while(n<ks.length-2&&T>ks[n+1][0]) n++;
        var W=clamp(Math.min(T/(K.in||.18),K.hold?1:(K.dur-T)/(K.out||.24)),0,1); W=W*W*(3-2*W); wa=(9 in ks[0][1]||9 in ks[n+1][1])?W:0;
        if(!K.ch){K.ch={}; K.T=col(ks,0); ks.forEach(function(q){for(var c in q[1]) K.ch[c]=1;});}
        for(var ch in K.ch){var bs=P[ch]; P[ch]=mix(bs,curve(K.T,ks.map(function(q){return ch in q[1]?q[1][ch]:bs;}),T),W);}
      }
    }
    if(this.act&&LIVE[this.act]) LIVE[this.act](P,this,sm(.1,.5,this.at),r,ph,2*PI*(t*1.75+this.cad*7));
    /* saltos de celebración: entran y salen poco a poco */
    this.hop+=((this.act&&ACT[this.act].hop&&v<1.6&&!this.calmH?1:0)-this.hop)*Math.min(1,dt*6);
    if(this.hop>.01){var H=this.hop, hp=(this.cap?celebr*1.75:t*1.75+this.cad*(this.syn?1.6:7))%1, up=Math.sin(PI*clamp((hp-.3)/.56,0,1)), u2=up*up, cr=Math.pow(Math.sin(PI*(hp<.34?.5+.5*sm(0,.34,hp):.5*sm(.76,1,hp))),2); P[RY]+=.26*up*H; wa=Math.max(wa,H); [TL,TR].forEach(function(c){P[c]=mix(P[c],.1+.42*cr+.3*u2,H); P[c+2]=mix(P[c+2],.15+.8*cr+.6*u2,H); P[c+3]=mix(P[c+3],-.32*cr+.55*u2,H);});}
    this.soft(dt); P[HY]=this.hd-P[RW]-P[SY]; if(this.fw>.01) this.touch(this.fw,wa);
    var b=this.b, dl=.43*Math.cos(P[TL])*Math.cos(P[TLZ])+.42*Math.cos(P[TL]-P[KL]), dr=.43*Math.cos(P[TR])*Math.cos(P[TRZ])+.42*Math.cos(P[TR]-P[KR]);
    b[0].position.y=mix(0,mix(this.hy,mix(Math.max(dl,dr),dl,this.fw)+.1,wa),P[G])+P[RY];
    b[0].position.x=this.hx*(1-wa); b[0].rotation.set(P[RP],P[RW],P[RR]);
    b[1].rotation.set(P[SX]*.45,P[SY]*.4,P[SZ]*.5); b[2].rotation.set(P[SX]*.55,P[SY]*.6,P[SZ]*.5);
    b[3].rotation.set((P[HX]-P[SX]*.5)*.4,P[HY]*.4,0); this.tilt+=((this.act==="sleep"?-.33:this.act==="hugl"?-.13*(this.hs||0):0)-this.tilt)*Math.min(1,dt*4); b[3].rotation.z=this.tilt*.35; b[4].rotation.set((P[HX]-P[SX]*.5)*.6,P[HY]*.6,this.tilt);
    for(var a5=0;a5<2;a5++){var A5=P[a5?AR:AL], Z5=P[a5?ARZ:ALZ], up5=sm(.7,2.7,Math.acos(clamp(Math.cos(A5)*Math.cos(Z5),-1,1))); b[a5?8:5].position.set((a5?-1:1)*(.18-this.sw-.018*up5),.19+.028*up5,.026*clamp(A5,-1,1)*(1-up5));}
    b[5].rotation.set(-P[AL],0,P[ALZ]);  b[8].rotation.set(-P[AR],0,-P[ARZ]); 
    /* antebrazos hacia dentro, muñecas sueltas y pies algo abiertos */
    var ci=(.1+.2*r)*(1-.7*this.bal), wr=.12*Math.sin(ph-.9)*r, to=mix(.05,.2,idle); b[6].rotation.order=b[9].rotation.order="YXZ"; b[6].rotation.set(-P[EL],-ci-.1*clamp(P[AL],-1,1)*r,0); b[9].rotation.set(-P[ER],ci+.1*clamp(P[AR],-1,1)*r,0);
    b[7].rotation.set(-.15-wr,0,-.1); b[10].rotation.set(-.15+wr,0,.1);
    b[11].rotation.set(-P[TL],to+P[QL],P[TLZ]); b[12].rotation.set(P[KL],0,0); b[13].rotation.set(P[FL],0,0); b[14].rotation.set(-P[TR],-to-P[QR],-P[TRZ]); b[15].rotation.set(P[KR],0,0); b[16].rotation.set(P[FR],0,0);
    var ik=REACH[this.act]&&(this.act!=="knees"||this.at>.35)?1:0; if(ik) this.ikn=this.act; this.ik=dt?this.ik+clamp(ik-this.ik,-dt*3,dt*2.1):ik; if(this.ik>0) this.reach(this.ikn==="topo"?sm(0,.38,this.ik):sm(0,1,this.ik));
    this.mesh.position.set(this.x,.045,this.z); this.mesh.rotation.y=this.yaw;
    /* caderas y rodillas para la caída de la camiseta; sonrisa y puño */
    this.mesh.updateMatrixWorld(true); if(wa>0||this.act||P[G]<1) this.floor(); var kb=this.b; if(kb[12].rotation.x<0||kb[15].rotation.x<0){kb[12].rotation.x=Math.max(0,kb[12].rotation.x); kb[15].rotation.x=Math.max(0,kb[15].rotation.x); this.mesh.updateMatrixWorld(true);} this.calm(dt);
    if(this.act==="slide"){var lo=0; [13,16].forEach(function(i){lo=Math.min(lo,fa.set(0,-.045,.17).applyMatrix4(kb[i].matrixWorld).y-.03,fa.set(0,-.045,-.06).applyMatrix4(kb[i].matrixWorld).y-.03);}); if(lo<0){this.mesh.position.y-=lo; this.mesh.updateMatrixWorld(true);}} if(!this.frozen&&(this.ik>0&&this.ik<1||C.hug&&C.goal!=null&&celebr<5.2&&(this===C.sc||C.hug.indexOf(this)>=0))) this.clear(); mB.copy(this.mesh.matrixWorld).invert(); var L=this.u.l.value; [11,12,14,15].forEach(function(n,i){L[i].setFromMatrixPosition(b[n].matrixWorld).applyMatrix4(mB);});
    var fi=this.act==="pele"||this.act==="pump"||this.act==="open"||this.act==="hug"||this.act==="fist"||this.act==="cross"||this.act==="squat"||this.act==="cup"?1:.45*r; this.joy+=((this.act==="sleep"?0:this.joyT)-this.joy)*Math.min(1,dt*5); this.fist+=(fi-this.fist)*Math.min(1,dt*9);
    this.mesh.morphTargetInfluences[0]=this.gut?-1.5:this.joy; this.mesh.morphTargetInfluences[1]=this.fist; var zz=this.act==="sleep"&&this.at>.45; this.lid=(this.lid||0)+((zz?1:0)-(this.lid||0))*Math.min(1,dt*7); var bk=(t*.27+this.cad*13)%1; this.mesh.morphTargetInfluences[2]=Math.max(this.lid,bk<.035?Math.sin(PI*bk/.035):0);
  };
  /* mueve hacia (x,z); by = llegar justo en ese tiempo */
  Player.prototype.go=function(x,z,dt,max,by,acc){
    var dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz)||1e-6, want=by!=null?Math.min(max,d/Math.max(by,.05)):Math.min(max,d*1.5);
    if(d<.12&&by==null) want=0;
    var wx=dx/d*want-this.vx, wz=dz/d*want-this.vz, l=Math.hypot(wx,wz), m=(acc||8)*dt; if(l>m){wx*=m/l;wz*=m/l;}
    this.vx+=wx; this.vz+=wz; this.x+=this.vx*dt; this.z+=this.vz*dt;
    this.ax=wx/dt; this.az=wz/dt;
  };
  Player.prototype.face=function(lx,lz,dt,force){
    var v=Math.hypot(this.vx,this.vz), want;
    if(v>3.1&&!force) want=Math.atan2(this.vx,this.vz); else want=Math.atan2(lx-this.x,lz-this.z);
    var df=angDiff(this.yaw,want); this.yv+=(df*95-18.5*this.yv)*dt; this.yv=clamp(this.yv,-9.5,9.5); this.yaw+=this.yv*dt;
    var fx=Math.sin(this.yaw), fz=Math.cos(this.yaw), kk=Math.min(1,dt*14); this.lx=ball.x; this.lz=ball.z;
    this.sp+=(this.vx*fx+this.vz*fz-this.sp)*kk; this.ss+=(this.vx*fz-this.vz*fx-this.ss)*kk;
    this.accF+=((this.ax||0)*fx+(this.az||0)*fz-this.accF)*Math.min(1,dt*6);
    var lat=(this.ax||0)*fz-(this.az||0)*fx; this.lean+=(clamp(-lat*.02,-.22,.22)*sm(2,5,v)-this.lean)*Math.min(1,dt*7);
  };

  /* ================= EQUIPOS ================= */
  var FP=[[-46,0],[-20,-24],[-25,-8],[-25,8],[-20,24],[-9,0],[1,-11],[1,11],[15,-23],[18,0],[15,23]];
  var FX=[[50,0],[26,-19],[28,-6.5],[28,6.5],[26,19],[15,-17],[13,-5.5],[13,5.5],[15,17],[0,-6],[-1,7]];
  var cells=["A1","B2","B4","C5","D3","E8","F7","G6","H9","J10","K11"], nums=["1","3","4","5","2","6","8","10","11","9","7"];
  /* once caras por equipo: proporciones, ojos, cejas, barba, peinado y tono de piel */
  var FACE=[
    /*  w   j    ch    eh   es     nl    ml   lp   n   nw   b   c   sh   piel pelo ojos ceja barba corte extra */
    [1.03,.05,.004,0,.001,.002,0,0,1.1,1.05,1.1,1,1.05,0,2,0,1,"","short"],
    [.95,-.1,.006,.12,-.001,.004,-.001,-.1,1.25,.85,1,1.3,.95,5,1,1,1,"","long"],
    [1.05,.12,.003,-.15,.002,-.002,.001,.45,.95,1.4,1.35,.9,1.15,4,0,0,2,"goatee","bald"],
    [.97,0,-.004,.2,.001,-.003,.001,0,.8,.95,.8,.9,.8,0,3,3,.8,"","quiff"],
    [1,.08,.008,-.1,0,.003,-.002,.1,1.15,1.1,1.2,1.1,1.1,1,0,0,2,"full","buzz"],
    [1.04,-.05,-.003,.05,.002,0,.002,.4,.9,1.35,1,1.2,.95,3,0,0,1,"","curly"],
    [.96,.04,.005,0,-.001,.001,0,.3,1.05,1.25,1.25,1.1,1.05,4,0,0,1.5,"","buzz"],
    [.98,.1,.009,-.2,0,.004,-.002,0,1.3,1,1.4,1,1.15,2,0,0,2,"tache","short"],
    [1,.02,.002,.1,.001,0,0,.1,1,1,1,1.1,.95,1,1,2,1,"","quiff"],
    [.94,-.08,.007,.05,-.002,.005,0,.05,1.3,.9,1.1,1.35,1.05,5,1,0,1,"goatee","long","#FFD23F"],
    [1.02,-.02,-.002,.15,.002,-.002,.001,.45,.9,1.4,.9,1,.9,4,0,0,.8,"","crest"]];
  /* portero + diez: mismas columnas que FACE y, al final, barba de días y accesorios */
  var SK=["#EFC2AE","#ECBCA6","#F1C8B6","#F1C5B5","#E0AE93","#E8B9A0","#E2B097","#E2AD92","#EDC0AE","#EEC1AD","#E6B39B","#EEC1AD","#F7C1A9","#855845","#F9C6B0","#BE8A72","#F7C1A9","#E6B39B","#855845","#EEC1AD","#D69E80","#F9C6B0","#D69E80"];
  /* w ancho · o contorno desde el mentón hasta el ojo · ch mentón más bajo · es ojos separados · nw nariz · mo boca al celebrar [ancho, alto, curva, dientes] */
  function me(i,h,cut,f,p,x){return (f.t?fit:function(q){return q;})({me:1,skin:SK[i],hair:h,cut:cut,f:Object.assign({w:1,j:0,ch:0,eh:0,es:0,nl:0,ml:0,lp:0,n:1,nw:1,b:1,c:1,sh:1},f),p:p,x:Object.assign({tx:i},x)});}
  var TEAM=[
    /* Lipe: gorra, cejas gruesas, bigote que cae y barba corta cerrada */
    me(4,"#231A16","short",{no:{b:.0094,t:.0162,p:.0218,s:1.06,hu:0,y:.0028,wx:.0188,wg:.003,o:.0009,k:.5,a:.5},w:1.05,t:{chin:1.789,mouth:0.947,nose:0.632,brow:0.3,hair:0.983,top:1.945,nw:0.7,lip:1,lk:.95,W:[[0,2.228],[0.614,2.14],[0.965,1.898],[1.316,1.784],[1.579,1.071],[1.702,0.56],[1.789,0.4]]},o:[1.16,1.18,1.16,1.12,1.05,1],ch:-.004,es:.0036,n:1.05,nw:1.18,b:1.1,ml:-.001},{hl:[1.6,1.612,1.655,1.7,1.735,1.75,1.752],sh:.6,eye:[.014,.0046,.0043,.0002,.0032,0],brow:[.011,.0575,1.7012,1.7052,1.6995,.0104,.95],sm:.2,lip:[.0292,.003,.0056,.0036,.7],beard:{mo:1,droop:.0075,mw:1.17,mh:.003,so:1,sw:.0105,ch:.95,cx:.045,cy:.002,cs:.25,ja:.62,ck:0,sb:.35},red:.16,fold:.34,bag:.25},{eye:"#3A2212",cap:1,glove:"#1B1B20",boots:"#17171B",bulk:1.03}),
    /* Elias: cara ancha, pelo ondulado con volumen, ojos que ríen y barba completa */
    me(8,"#61452F","vol",{no:{b:.0092,t:.0138,p:.0222,s:.95,hu:.0008,y:-.0024,wx:.0165,wg:.0046,o:.0024,k:1},w:1.075,t:{chin:1.696,mouth:0.946,nose:0.696,brow:0.214,hair:1.024,top:1.964,nw:0.66,lip:1,lk:.95,hw:2.75,W:[[0,2.196],[0.571,2.125],[0.929,2.012],[1.196,1.825],[1.464,1.281],[1.607,0.689],[1.696,0.4]]},o:[1.42,1.36,1.27,1.14,1.05,1],ch:-.003,es:.0022,n:1.1,nw:1.12,b:1.15,c:1.2,ml:.001},{hair:{st:"mid",px:.3,gr:.013,wv:.004,rx:.1005,ry:.136,zf:.122,zb:.118,n:2.4,tf:.16,ts:.2,cl:.0045,cf:7,lm:1.05,sh:.4,el:[1.6,1.612,1.66,1.712,1.735,1.752,1.757]},hl:[1.6,1.612,1.66,1.712,1.735,1.752,1.757],lm:1.35,part:.24,vol:.031,tip:.002,fwd:.05,sh:.85,eye:[.0128,.0034,.003,.0003,.003,-.0006],brow:[.0105,.047,1.6985,1.7,1.697,.0075,.8],sm:.2,lip:[.03,.0026,.0042,.0042,.6],beard:{mo:.8,mw:1.12,droop:.003,so:.45,ch:.8,cx:.05,cy:.004,ja:.9,ck:.6,sb:.5},fold:.42,crow:.5,bag:.45,mole:[[-.045,1.722]]},{eye:"#66808C",bc:"#6B4527",bulk:1.06}),
    0,
    /* Jonas: cara redonda, mofletes, rizos claros arriba y lados rapados, sin barba */
    me(3,"#6E5540","vol",{no:{b:.0088,t:.0146,p:.0182,s:1.5,hu:0,y:.0034,wx:.0182,wg:.0032,o:.0017,a:.65,k:.65},w:1.055,o:[1.14,1.16,1.14,1.08,1.03,1],t:{chin:1.786,mouth:1.0,nose:0.661,brow:0.214,hair:0.899,top:1.821,nw:0.64,lip:1,lk:.95,hw:2.51,W:[[0,2.196],[0.679,2.143],[1.036,1.932],[1.304,1.741],[1.571,1.131],[1.696,0.601],[1.786,0.4]]},ch:.003,es:.0026,n:2.25,wa:0.011,nw:.98,b:.85,c:.8,ml:-.0035},{hair:{st:"back",gr:0,wv:.006,rx:.091,ry:.1285,zf:0.109,zb:.108,n:2.9,tf:.18,ts:0.6,tb:.7,cl:0.0055,cf:8,je:0.02,ro:.88,ed:.02,el:[1.67,1.68,1.692,1.712,1.735,1.744,1.747],lm:1.1,sh:.3},hl:[1.63,1.645,1.69,1.72,1.733,1.743,1.746],lm:1.35,fade:.3,red:.17,sh:.62,eye:[.0136,.0038,.0032,.0006,.0028,0],brow:[.0125,.056,1.7068,1.7105,1.7035,.0064,.7],sm:.3,lip:[0.0295,0.0016,0.0032,0.0002,0.55],fold:.14,mole:[[-.006,1.598,.0013],[.013,1.604,.0012],[-.05,1.668,.0012]]},{eye:"#7890A0",bc:"#7A5A36",bulk:1.01}),
    /* Alexandre: rizos grandes y sueltos, cejas arqueadas, bigote fino, mosca y perilla */
    me(6,"#2E2621","vol",{no:{b:.0104,t:.016,p:.0232,s:.9,hu:.0012,y:-.0032,wx:.019,wg:.0046,o:.0012,k:1.1},w:.95,o:[1.08,1.1,1.1,1.07,1.02,1],t:{chin:1.712,mouth:0.881,nose:0.559,brow:0.288,hair:1.021,top:1.729,nw:0.69,lip:1,lk:.95,hw:2.83,W:[[0,2.068],[0.559,2.0],[0.898,1.804],[1.153,1.636],[1.407,1.19],[1.576,0.638],[1.712,0.4]]},ch:.002,es:.0047,n:1.05,nw:1.18,b:1,c:1.15,ml:.001},{hair:{curl:.0155,rx:.1005,ry:.134,zf:.124,zb:.127,n:2.3,tf:.2,ts:.26,je:.022,rg:.08,el:[1.62,1.64,1.675,1.7,1.7225,1.742,1.756],lm:1.5},hl:[1.6,1.612,1.655,1.695,1.724,1.747,1.762],lm:3.3,sh:.6,eye:[0.0146,0.0036,0.003,-0.0009,0.0036,0.0002],brow:[0.012,0.0575,1.7062,1.7105,1.699,0.0088,0.9],sm:0.35,lip:[0.033,0.0018,0.0044,0.0034,0.62],beard:{mo:0,so:0,m:[.55,.77,.92,.8,1.0,.32,.25],s:[1.2,1.5,.15,.85],ch:.9,cx:.027,cy:-.006,cs:1,ja:.02,ck:0,sb:.05},fold:.34,bag:.3},{eye:"#3A2212",bulk:0.95,slim:0.97}),
    /* Lucía: cara fina, ojos grandes con pestañas, cejas rectas, labios llenos y melena larga con raya al medio */
    me(5,"#3A2E27","lng",{no:{b:.0066,t:.0108,p:.0182,s:1.2,hu:0,y:-.0012,wx:.0126,wg:.0018,o:.0009,k:.3,a:.38},w:.955,o:[1.0,1.08,1.12,1.1,1.06,1],t:{chin:1.573,mouth:0.955,nose:0.7,brow:0.264,hair:1.070,top:1.791,nw:0.53,lip:1,lk:.95,el:1.768,W:[[0,1.964],[0.536,2.018],[0.809,1.873],[1.173,1.427],[1.355,0.987],[1.482,0.529],[1.573,0.4]]},ch:-.009,es:.0078,n:.88,nw:.84,b:.55,c:1.05,ml:-.007,nl:-.003},{hair:{w:512,long:[[1.725,0.106,0.052,0.086,-0.128],[1.7,0.122,0.057,0.08,-0.132],[1.665,0.132,0.0645,0.072,-0.136],[1.63,0.135,0.0705,0.063,-0.1365],[1.6,0.136,0.068,0.06,-0.1344],[1.57,0.137,0.062,0.058,-0.1323],[1.53,0.139,0.052,0.052,-0.1302],[1.49,0.14,0.052,0.066,-0.1323],[1.455,0.143,0.056,0.098,-0.1407]],lm:1.15},hl:[1.6,1.6,1.66,1.72,1.742,1.76,1.768],lm:2.1,red:.11,sh:.32,lash:1.25,ir:1.08,sd:.16,eye:[0.0148,0.0052,0.0042,0.0009,0.0028,0.0002],brow:[.0135,.052,1.703,1.7062,1.7035,.0062,.85],sm:0.2,lip:[0.0248,0.0052,0.0084,0.0008,0.8]},{eye:"#3E2414",h:.92,fem:1}),
    /* Robin: mandíbula cuadrada, cara lisa y pelo largo a los lados con raya al medio */
    me(2,"#5A473A","vol",{no:{b:.0108,t:.0162,p:.0204,s:1,hu:0,y:.0014,wx:.0195,wg:.003,o:.0013,a:.6,k:1.05,cl:1},w:1.02,o:[1.18,1.2,1.24,1.1,1.02,1],t:{chin:1.673,mouth:1.0,nose:0.691,brow:0.218,hair:0.952,top:1.800,nw:0.63,lip:1,lk:.95,hw:2.94,W:[[0,2.109],[0.636,2.036],[1.0,1.881],[1.273,1.799],[1.455,1.196],[1.6,0.569],[1.673,0.4]]},ch:-.001,es:.0027,n:1,nw:1.05,b:1.05,c:1.1},{hair:{st:"mid",px:-.1,gr:.0115,wv:.0034,rx:.1005,ry:.1275,zf:.122,zb:.118,n:2.6,tf:.15,ts:.17,cl:.0038,cf:7,el:[1.605,1.63,1.68,1.684,1.7,1.7475,1.752],tb:1.5,ed:.008,ro:.72,lm:1.08,sh:.42},hl:[1.605,1.615,1.665,1.69,1.71,1.747,1.75],lm:1.45,sh:.5,red:.2,eye:[.0142,.0054,.0044,-.0002,.0026,.0004],brow:[0.0105,0.054,1.7058,1.7072,1.702,0.0088,0.62],sm:0.2,lip:[0.028,0.0018,0.0044,0.0006,0.6],fold:.12,bag:.15,mole:[[.02,1.722,.0013],[.036,1.638,.0013]]},{eye:"#4E5E60",bulk:1.0}),
    /* Jens: gafas finas redondas, flequillo hacia un lado, sonrisa ancha y barba de días */
    me(1,"#54433A","vol",{no:{b:.0084,t:.0168,p:.021,s:1.3,hu:0,y:.0018,wx:.018,wg:.004,o:.0018,k:.8},w:1.035,o:[1.13,1.16,1.13,1.065,1.03,1],t:{chin:1.655,mouth:0.897,nose:0.569,brow:0.224,hair:1.073,top:1.759,nw:0.59,lip:1,lk:.95,hw:2.49,W:[[0,2.138],[0.586,2.0],[0.931,1.844],[1.276,1.657],[1.448,1.135],[1.569,0.605],[1.655,0.4]]},ch:-.006,es:.0042,n:1.05,nw:1.05,b:1.05,c:0.3,ml:.001},{hair:{st:"part",px:.5,sw:-.55,gr:.006,up:.007,rx:.0895,ry:.1245,zf:.118,zb:.116,n:2.35,tf:.22,ts:.36,cl:.003,cf:7,je:.012,rg:.05,lm:1.05,sh:.32},hl:[1.6,1.612,1.655,1.71,1.738,1.754,1.759],hs:.002,lm:1.4,part:.42,vol:.02,tip:.003,fwd:.12,str:[[[-.3,.76,.66],[-.62,.36,.76],.008,.0026],[[-.38,.72,.62],[-.7,.42,.62],.007,.003]],sh:.55,eye:[.0132,.0041,.0036,0,.003,0],brow:[.0125,.054,1.705,1.7085,1.702,.006,.8],sm:0.1,lip:[0.032,0.0019,0.004,0.0024,0.62,0.0068],beard:{mo:0,so:.1,m:[.6,.68,.84,.8,.95,.34,.3],ch:.24,cx:.05,cy:.002,ja:.26,ck:.12,sb:.2},fold:.42,crow:.3,bag:.3},{eye:"#6A6A4E",bc:"#6B4A2C",gl:"round",bulk:.9,slim:.94}),
    /* Maxim: cara alargada, pelo oscuro peinado hacia atrás, mirada seria, bigote fino y perilla */
    me(7,"#29221D","vol",{no:{b:.0082,t:.0142,p:.0238,s:.8,hu:.0024,y:-.0008,wx:.0168,wg:.0036,o:.0019,k:1.3,cl:1},w:.94,o:[1.24,1.24,1.25,1.1,1.03,1],t:{chin:1.763,mouth:0.991,nose:0.658,brow:0.237,hair:0.996,top:1.693,nw:0.63,lip:1,lk:.95,hw:2.73,W:[[0,2.158],[0.658,2.035],[1.009,1.876],[1.272,1.736],[1.535,1.136],[1.675,0.571],[1.763,0.4]]},ch:0,es:.0038,n:2.9,nw:1.05,b:1.3,c:0.1,ml:-.001},{hair:{st:"back",gr:.012,gw:.17,rx:.0985,ry:.1245,zf:.118,zb:.12,n:2.25,tf:.16,ts:.2,cl:.0034,cf:9,el:[1.6,1.63,1.688,1.702,1.73,1.753,1.76],lm:1.15,sh:.75},hl:[1.6,1.607,1.655,1.705,1.738,1.755,1.757],lm:2.1,sh:.75,eye:[.014,.0048,.0042,.0004,.0026,.0003],brow:[.0115,.054,1.7055,1.7082,1.7015,.0082,.95],sm:0.15,lip:[0.029,0.0024,0.0046,-0.0002,0.62],beard:{mo:0,so:0,m:[.49,.74,.88,.9,1.09,.36,.5],s:[1.2,1.4,.1,.12],ch:.95,cx:.031,cy:-.008,cs:.6,ja:.03,ck:0,sb:.05},fold:.2,bag:.35},{eye:"#40291A",bulk:0.97,slim:0.98}),
    /* Patrick: gafas negras grandes, pelo rubio oscuro con raya al lado, bigote claro y barba de días */
    me(0,"#7A6250","vol",{no:{b:.0078,t:.0148,p:.0228,s:1.02,hu:.0004,y:-.0018,wx:.018,wg:.0034,o:.0015,k:.85},w:.975,o:[1.4,1.38,1.3,1.14,1.05,1],t:{chin:1.745,mouth:0.927,nose:0.618,brow:0.236,hair:1.206,top:1.800,nw:0.65,lip:1,lk:.95,hw:2.57,W:[[0,2.164],[0.618,2.073],[0.982,1.979],[1.345,1.746],[1.527,1.251],[1.655,0.627],[1.745,0.4]]},ch:.006,es:.0047,n:1.05,nw:1.02,b:.95,c:1,ml:-.001},{hair:{st:"part",px:.56,sw:.32,gr:.011,up:.006,rx:.0935,ry:.128,zf:.1125,zb:.118,n:2.5,tf:.3,ts:.34,cl:.0026,cf:8,lm:1.08,sh:.34},hl:[1.6,1.612,1.655,1.7,1.732,1.756,1.764],hs:0.02,lm:1.3,part:.5,vol:.0165,tip:0,fwd:-.05,sh:.72,eye:[.0134,.0045,.0042,0,.0028,0],brow:[.013,.054,1.7035,1.7065,1.702,.0054,.6],sm:0.06,lip:[0.0275,0.0016,0.004,0.0016,0.6,0.0042],beard:{mo:0,so:0,m:[.56,.73,.91,.86,1.03,.58,.35],ch:.2,cx:.05,cy:.004,ja:.2,ck:.1,sb:0.12},fold:.36,bag:.25},{eye:"#66808C",bc:"#7E5E3E",gl:"square",bulk:1.05}),
    0];
  var GEN=[
    me(9,"#5A4330","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.717,mouth:0.984,nose:0.729,brow:0.212,hair:0.911,top:1.82,nw:0.642,lip:1,lk:.95,hw:2.5,W:[[0,2.179],[0.35,2.141],[0.6,2.082],[0.85,1.937],[1.1,1.778],[1.3,1.62],[1.5,1.115],[1.717,0.4]]},es:.003,n:1.02},{hair:{st:"part",px:-0.45,sw:.3,gr:.008,up:.006,rx:.0935,ry:.125,zf:.115,zb:.117,n:2.4,tf:.26,ts:.34,cl:.0028,cf:8,lm:1.1,sh:.34,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(10,"#2B211B","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0004,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.676,mouth:0.963,nose:0.613,brow:0.229,hair:0.901,top:1.772,nw:0.605,lip:1,lk:.95,hw:2.5,W:[[0,2.236],[0.35,2.178],[0.6,2.131],[0.85,1.996],[1.1,1.878],[1.3,1.639],[1.5,1.009],[1.676,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:.006,rx:.095,ry:.124,zf:.115,zb:.119,n:2.3,tf:.18,ts:.3,cl:.0034,cf:9,lm:1.15,sh:.5,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(11,"#6E5236","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0008,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.688,mouth:1.006,nose:0.684,brow:0.195,hair:0.825,top:1.774,nw:0.59,lip:1,lk:.95,hw:2.5,W:[[0,2.057],[0.35,2.015],[0.6,2.013],[0.85,1.944],[1.1,1.836],[1.3,1.616],[1.5,1.051],[1.688,0.4]]},es:.003,n:1.02},{hair:{st:"part",px:0.5,sw:.3,gr:.008,up:.006,rx:.0935,ry:.125,zf:.115,zb:.117,n:2.4,tf:.26,ts:.34,cl:.0028,cf:8,lm:1.1,sh:.34,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(12,"#4A3626","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0012000000000000001,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.695,mouth:0.972,nose:0.633,brow:0.237,hair:0.987,top:1.82,nw:0.657,lip:1,lk:.95,hw:2.5,W:[[0,2.232],[0.35,2.181],[0.6,2.127],[0.85,2.009],[1.1,1.865],[1.3,1.652],[1.5,1.092],[1.695,0.4]]},es:.003,n:1.02},{hair:{st:"mid",px:-0.12,gr:.01,wv:.0034,rx:.098,ry:.126,zf:.12,zb:.118,n:2.5,tf:.16,ts:.2,cl:.004,cf:7,lm:1.08,sh:.4,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(13,"#15110F","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.851,mouth:0.928,nose:0.618,brow:0.258,hair:0.851,top:1.62,nw:0.697,lip:1,lk:.95,hw:2.25,W:[[0,2.272],[0.35,2.219],[0.6,2.184],[0.85,2.058],[1.1,1.927],[1.3,1.817],[1.5,1.431],[1.851,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:0,rx:.0835,ry:.1135,zf:.1075,zb:.1125,n:2.1,tf:.5,ts:.7,cl:.0012,cf:20,lm:1.1,sh:.15,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(14,"#8A6B45","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0004,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.758,mouth:0.935,nose:0.655,brow:0.249,hair:0.952,top:1.82,nw:0.645,lip:1,lk:.95,hw:2.5,W:[[0,2.146],[0.35,2.105],[0.6,2.109],[0.85,2.058],[1.1,1.98],[1.3,1.862],[1.5,1.347],[1.758,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:.006,rx:.095,ry:.124,zf:.115,zb:.119,n:2.3,tf:.18,ts:.3,cl:.0034,cf:9,lm:1.15,sh:.5,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(15,"#1C1613","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0008,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.821,mouth:0.924,nose:0.562,brow:0.232,hair:0.864,top:1.74,nw:0.647,lip:1,lk:.95,hw:2.5,W:[[0,2.123],[0.35,2.081],[0.6,2.089],[0.85,2.039],[1.1,1.938],[1.3,1.778],[1.5,1.37],[1.821,0.4]]},es:.003,n:1.02},{hair:{curl:.011,rx:.096,ry:.127,zf:.117,zb:.121,n:2.3,tf:.2,ts:.3,je:.015,rg:.06,lm:1.5,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(16,"#4B3828","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0012000000000000001,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.676,mouth:0.962,nose:0.702,brow:0.212,hair:0.893,top:1.62,nw:0.671,lip:1,lk:.95,hw:2.25,W:[[0,2.15],[0.35,2.109],[0.6,2.123],[0.85,2.084],[1.1,1.972],[1.3,1.671],[1.5,1.094],[1.676,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:0,rx:.0835,ry:.1135,zf:.1075,zb:.1125,n:2.1,tf:.5,ts:.7,cl:.0012,cf:20,lm:1.1,sh:.15,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(17,"#2A201A","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.803,mouth:0.943,nose:0.615,brow:0.259,hair:0.947,top:1.82,nw:0.656,lip:1,lk:.95,hw:2.5,W:[[0,2.111],[0.35,2.073],[0.6,2.067],[0.85,1.986],[1.1,1.887],[1.3,1.808],[1.5,1.362],[1.803,0.4]]},es:.003,n:1.02},{hair:{st:"part",px:-0.12,sw:.3,gr:.008,up:.006,rx:.0935,ry:.125,zf:.115,zb:.117,n:2.4,tf:.26,ts:.34,cl:.0028,cf:8,lm:1.1,sh:.34,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(18,"#14100E","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0004,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.655,mouth:0.969,nose:0.593,brow:0.235,hair:0.987,top:1.732,nw:0.626,lip:1,lk:.95,hw:2.5,W:[[0,2.099],[0.35,2.045],[0.6,1.979],[0.85,1.829],[1.1,1.678],[1.3,1.397],[1.5,0.801],[1.655,0.4]]},es:.003,n:1.02},{hair:{curl:.011,rx:.096,ry:.127,zf:.117,zb:.121,n:2.3,tf:.2,ts:.3,je:.015,rg:.06,lm:1.5,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(19,"#7A5C3C","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0008,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.697,mouth:0.995,nose:0.647,brow:0.213,hair:0.845,top:1.82,nw:0.678,lip:1,lk:.95,hw:2.5,W:[[0,2.181],[0.35,2.142],[0.6,2.144],[0.85,2.076],[1.1,1.964],[1.3,1.705],[1.5,1.168],[1.697,0.4]]},es:.003,n:1.02},{hair:{st:"mid",px:-0.45,gr:.01,wv:.0034,rx:.098,ry:.126,zf:.12,zb:.118,n:2.5,tf:.16,ts:.2,cl:.004,cf:7,lm:1.08,sh:.4,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(20,"#231B16","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0012000000000000001,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.783,mouth:0.961,nose:0.632,brow:0.214,hair:0.972,top:1.79,nw:0.609,lip:1,lk:.95,hw:2.5,W:[[0,2.124],[0.35,2.076],[0.6,2.034],[0.85,1.913],[1.1,1.797],[1.3,1.721],[1.5,1.258],[1.783,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:.006,rx:.095,ry:.124,zf:.115,zb:.119,n:2.3,tf:.18,ts:.3,cl:.0034,cf:9,lm:1.15,sh:.5,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(21,"#7C6247","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.731,mouth:0.991,nose:0.64,brow:0.219,hair:0.895,top:1.62,nw:0.639,lip:1,lk:.95,hw:2.25,W:[[0,2.17],[0.35,2.124],[0.6,2.13],[0.85,2.088],[1.1,1.985],[1.3,1.763],[1.5,1.277],[1.731,0.4]]},es:.003,n:1.02},{hair:{st:"back",gr:0,rx:.0835,ry:.1135,zf:.1075,zb:.1125,n:2.1,tf:.5,ts:.7,cl:.0012,cf:20,lm:1.1,sh:.15,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"}),
    me(22,"#1E1815","vol",{no:{b:.0088,t:.0148,p:.021,s:1.05,hu:0.0004,y:.0005,wx:.0178,wg:.0034,o:.0015,k:.8,a:.6},w:1,o:[1,1,1,1,1,1],t:{chin:1.803,mouth:0.933,nose:0.633,brow:0.221,hair:0.914,top:1.82,nw:0.636,lip:1,lk:.95,hw:2.5,W:[[0,2.257],[0.35,2.211],[0.6,2.141],[0.85,1.971],[1.1,1.817],[1.3,1.72],[1.5,1.308],[1.803,0.4]]},es:.003,n:1.02},{hair:{st:"part",px:-0.12,sw:.3,gr:.008,up:.006,rx:.0935,ry:.125,zf:.115,zb:.117,n:2.4,tf:.26,ts:.34,cl:.0028,cf:8,lm:1.1,sh:.34,el:[1.6,1.612,1.66,1.71,1.735,1.75,1.756]},hl:[1.6,1.612,1.66,1.705,1.73,1.747,1.753],sh:.5,eye:[.013,.0045,.004,0,.003,0],brow:[.0125,.054,1.7045,1.7075,1.7015,.007,.8],sm:.1,lip:[.029,.002,.0042,0,.6]},{gen:1,eye:"#3A2212"})];
  var EYES=["#3A2212","#5B7F96","#4F6B3E","#6E8FA8"];
  function look(d,q){
    if(q.me){d.f=q.f; d.p=q.p; d.skin=q.skin; d.hair=q.hair; d.cut=q.cut; d.jaw=1; d.vol=1.03; d.quiff=d.tail=false; d.beard=""; d.stub=0; d.brow=1; return Object.assign(d,q.x);}
    d.f={w:q[0],j:q[1],ch:q[2],eh:q[3]*1.3,es:q[4],nl:q[5],ml:q[6],lp:q[7],n:q[8],nw:q[9],b:q[10],c:q[11],sh:q[12]};
    d.skin=SKINS[q[13]]; d.hair=HAIRS[q[14]]; d.eye=EYES[q[15]]; d.brow=q[16]; d.beard=q[17]; d.cut=q[18]; d.band=q[19]; d.quiff=d.cut==="quiff"; d.tail=false; d.jaw=1; d.vol={buzz:1.005,short:1.05,quiff:1.055,curly:1.14,crest:1.02,long:1.05,bald:1,side:1.06,wave:1.065,top:1.055,curtain:1.06,loose:1.05,curls:1.09}[d.cut]; if(q[20]!=null) d.stub=q[20]; if(q[21]) Object.assign(d,q[21]); return d;
  }
  function mk(kind,i){
    var pk=kind==="pak", gk=i===0, d={kind:gk?"gk":kind,gk:gk,big:pk&&i!==2&&i!==10,num:pk?nums[i]:cells[i],skin:SKINS[(rnd()*SKINS.length)|0],hair:HAIRS[(rnd()*HAIRS.length)|0],h:.97+rnd()*.07,bulk:.97+rnd()*.07,vol:[1.01,1.045,1.075,1.11][(rnd()*4)|0],quiff:rnd()<.5,jaw:.97+rnd()*.1,tail:rnd()<.14,beard:rnd()<.24,stub:[0,.12,.28,.4][(rnd()*4)|0]};
    /* Excel usa las mismas once en otro orden y con otro pelo, piel y barba */
    var q=pk?TEAM[i]||GEN[i===2?0:1]:GEN[i+2]; look(d,q);
    if(pk) return Object.assign(d,gk?{shirt:"#FFD23F",sleeve:"#FFD23F",trim:"#141414",shorts:"#141414",socks:"#FFD23F",sockTrim:"#141414",boots:d.boots||"#F4F2EE",numC:"#141414"}:{shirt:"#9810FA",sleeve:"#9810FA",trim:"#FFD23F",shorts:"#3D0A7A",socks:"#9810FA",sockTrim:"#FFD23F",boots:i%3?"#FFD23F":"#F4F2EE",numC:"#FFFFFF"});
    return Object.assign(d,gk?{shirt:"#8A8398",sleeve:"#8A8398",trim:"#2A2233",shorts:"#2A2233",socks:"#8A8398",sockTrim:"#2A2233",boots:"#141414",numC:"#fff"}:{shirt:"#F7FBF8",sleeve:"#F7FBF8",trim:"#17653B",shorts:"#17653B",socks:"#F7FBF8",sockTrim:"#17653B",boots:i%2?"#141414":"#2BB673",numC:"#17653B"});
  }
  var pak=[],xls=[],all;
  for(var i=0;i<11;i++){yield; pak.push(new Player(mk("pak",i)));} for(i=0;i<11;i++){yield; xls.push(new Player(mk("xls",i)));} yield;
  var ref=new Player(look({kind:"gk",num:"",skin:SKINS[1],hair:HAIRS[0],h:1,shirt:"#141414",sleeve:"#141414",trim:"#F4F2EE",shorts:"#141414",socks:"#141414",sockTrim:"#F4F2EE",boots:"#141414",numC:"#141414"},GEN[13]));
  all=pak.concat(xls,[ref]);

  /* balón: icosaedro subdividido con los doce parches oscuros */
  var bg=new THREE.IcosahedronGeometry(.125,mobile?3:5), bc=[], ico=new THREE.IcosahedronGeometry(1,0).attributes.position, vv=new THREE.Vector3(), vi=new THREE.Vector3(), cw=lin("#FFFFFF"), cd=lin("#1B1420");
  for(i=0;i<bg.attributes.position.count;i++){vv.fromBufferAttribute(bg.attributes.position,i).normalize(); var mx=0; for(var q=0;q<ico.count;q++){vi.fromBufferAttribute(ico,q).normalize(); mx=Math.max(mx,vv.dot(vi));} var cc=mx>.945?cd:cw; bc.push(cc.r,cc.g,cc.b);}
  bg.setAttribute("color",new THREE.Float32BufferAttribute(bc,3)); bg.computeVertexNormals();
  var bm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45,emissive:lin("#FFFFFF"),emissiveIntensity:.12}), ballM=new THREE.Mesh(bg,bm); root.add(ballM); trash.push(bg,bm);
  var ball={x:0,y:.125,z:0,vx:0,vy:0,vz:0,mode:"free",who:null};

  /* sombras de focos: cuatro alargadas y una de contacto por jugador */
  var shT=A.ctex(64,64,function(x,w,h){x.clearRect(0,0,w,h);var g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(0,0,0,1)");g.addColorStop(.5,"rgba(0,0,0,.6)");g.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=g;x.fillRect(0,0,w,h);});
  var shG=new THREE.PlaneGeometry(1,1); shG.rotateX(-PI/2);
  var shM=new THREE.MeshBasicMaterial({map:shT,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  var NS=all.length*5+1, shI=new THREE.InstancedMesh(shG,shM,NS); shI.frustumCulled=false; shI.renderOrder=2; root.add(shI); trash.push(shT,shG,shM);
  var mM=new THREE.Matrix4(), mQ=new THREE.Quaternion(), mP=new THREE.Vector3(), mS=new THREE.Vector3(), YA=new THREE.Vector3(0,1,0);
  function shadows(){
    var n=0; all.forEach(function(p){
      var lie=p.b[0].position.y<.4, bx=p.x, bz=p.z;
      mQ.setFromAxisAngle(YA,p.yaw); mP.set(bx,.062,bz); mS.set(lie?1.9:.75,1,lie?.8:.6); mM.compose(mP,mQ,mS); shI.setMatrixAt(n++,mM);
      for(var s=0;s<4;s++){
        var a=Math.atan2(bx-[62,-62,-62,62][s],bz-[44,44,-44,-44][s]), l=lie?.5:1.75; mQ.setFromAxisAngle(YA,a);
        mP.set(bx+Math.sin(a)*l*.42,.062,bz+Math.cos(a)*l*.42); mS.set(.42,1,l); mM.compose(mP,mQ,mS); shI.setMatrixAt(n++,mM);
      }
    });
    var h=1+ball.y*.35; mP.set(ball.x,.062,ball.z); mS.set(.34*h,1,.34*h); mQ.identity(); mM.compose(mP,mQ,mS); shI.setMatrixAt(n,mM); shI.instanceMatrix.needsUpdate=true;
  }

  /* césped oliva y con grano mientras dura el partido; al salir vuelve el del estadio */
  var turfU={value:0}; scene.traverse(function(q){var m=q.material; if(q.isMesh&&m&&m.map&&!m.transparent&&q.rotation.x<-1.5&&q.position.y>.01&&q.position.y<.05&&m.isMeshStandardMaterial){
    if(m.userData.turf){m.userData.turf.value=0; turfU=m.userData.turf; return;} m.userData.turf=turfU;
    m.onBeforeCompile=function(s){s.uniforms.uTurf=turfU; s.fragmentShader="uniform float uTurf;\n"+s.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n{vec3 tc=diffuseColor.rgb; float tg=clamp((tc.g-max(tc.r,tc.b))/max(tc.g,.01)*2.2,0.,1.); diffuseColor.rgb=mix(tc,tc.g*vec3(.60,.86,.17),tg*uTurf);}");}; m.needsUpdate=true;}});
  function turfTone(on){turfU.value=0;}
  var grT=A.ctex(256,256,function(x,w,h){x.clearRect(0,0,w,h); for(var i=0;i<(mobile?5000:11000);i++){var a=hsh(i*1.3),b=hsh(i*2.7+5),c=hsh(i*4.1+9); x.fillStyle=c>.5?"rgba(120,214,140,"+(c-.5)*.75+")":"rgba(2,16,8,"+c*1.1+")"; x.fillRect(a*w,b*h,1.4,1.5+c*3.5);}},{repeat:true}); grT.repeat.set(36,23);
  var grG=new THREE.PlaneGeometry(112,72), grM=new THREE.MeshBasicMaterial({map:grT,transparent:true,opacity:.3,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}), gr=new THREE.Mesh(grG,grM); gr.rotation.x=-PI/2; gr.position.y=.046; gr.renderOrder=1; gr.visible=false; root.add(gr); trash.push(grT,grG,grM);

  yield;
  /* ================= PÚBLICO ================= */
  var crowdU={t:{value:0},j:{value:0},e:{value:1}}, crowdLift=0, crowd;
  (function(){
    var parts=[], tor=new THREE.CylinderGeometry(.205,.15,.5,mobile?6:8,1,false).toNonIndexed(), neck=new THREE.CylinderGeometry(.06,.2,.09,mobile?6:8,1,true).toNonIndexed(), hd=new THREE.IcosahedronGeometry(.115,1), P=[],N=[],C=[], sk=new THREE.Color(1,1,1);
    tor.scale(1,1,.62); neck.scale(1,1,.62); tor.translate(0,.68,.02); neck.translate(0,.975,.02); hd.scale(.85,1.12,.95); hd.translate(0,1.14,.03); if(hd.index) hd=hd.toNonIndexed();
    var skin=lin("#E2AE86"); [[tor,sk],[neck,sk],[hd,skin]].forEach(function(q){var a=q[0].attributes; for(var i=0;i<a.position.count;i++){P.push(a.position.getX(i),a.position.getY(i),a.position.getZ(i));N.push(a.normal.getX(i),a.normal.getY(i),a.normal.getZ(i));C.push(q[1].r,q[1].g,q[1].b);} });
    var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3));
    var use=A.seats.filter(function(s){return s.tier!=="upper"&&Math.hypot(s.x-A.seat.x,s.z-A.seat.z)>4&&rnd()<(mobile?.16:.52);});
    var m=new THREE.MeshLambertMaterial({vertexColors:true});
    m.onBeforeCompile=function(s){s.uniforms.uT=crowdU.t; s.uniforms.uJ=crowdU.j; s.uniforms.uE=crowdU.e; s.vertexShader="attribute float gst;uniform float uE;uniform float uT;uniform float uJ;\n"+s.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nfloat cp=instanceMatrix[3].x*7.3+instanceMatrix[3].z*3.1; transformed.y+=(1.-gst)*uJ*.42*abs(sin(uT*(5.2+sin(cp)*.8)+cp)); transformed.x+=mix(1.,uE,gst)*.02*sin(uT*1.3+cp);").replace("#include <color_vertex>","#include <color_vertex>\nif(position.y>1.012){float ct=fract(sin(instanceMatrix[3].x*12.98+instanceMatrix[3].z*78.2)*43758.5); vColor=color*mix(.28,1.05,ct)*(position.y>1.17||position.z<-.02?vec3(.12,.09,.08):vec3(1.));}");};
    crowd=new THREE.InstancedMesh(g,m,use.length); crowd.frustumCulled=false;
    var home=["#9810FA","#9810FA","#790ED8","#FFD23F","#FFD23F","#F4F2EE","#5A0CAD"].map(lin), away=["#F7FBF8","#2BB673","#17653B"].map(lin);
    var gs=new Float32Array(use.length); g.setAttribute("gst",new THREE.InstancedBufferAttribute(gs,1));
    use.forEach(function(s,i){var guest=s.z<-30&&s.x>26; gs[i]=guest?1:0; mQ.setFromAxisAngle(YA,s.rot); mP.set(s.x,s.y,s.z); mS.setScalar(.92+rnd()*.16); mM.compose(mP,mQ,mS); crowd.setMatrixAt(i,mM); var pal=guest?away:home; crowd.setColorAt(i,pal[(rnd()*pal.length)|0]);});
    root.add(crowd); trash.push(g,m);
  })();

  /* ================= CONFETI ================= */
  var conf=null;
  function confetti(){
    var n=mobile?700:2200, g=new THREE.PlaneGeometry(.17,.28), m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}); conf=new THREE.InstancedMesh(g,m,n); conf.frustumCulled=false; conf.d=[]; conf.cx=30*C.d; conf.cz=8;
    var pal=["#FFD23F","#9810FA","#C67BFF","#F4F2EE","#FFD23F"].map(function(c){return lin(c);});
    for(var i=0;i<n;i++){conf.d.push({x:conf.cx+(Math.random()-.5)*44,y:5+Math.random()*30,z:conf.cz+(Math.random()-.5)*40,v:1.5+Math.random()*1.6,a:Math.random()*6,s:1+Math.random()*4,w:Math.random()*6}); conf.setColorAt(i,pal[i%pal.length]);}
    root.add(conf); trash.push(g,m);
  }
  /* copa dorada con base morada */
  var cup=null, PODIO=[[.52,0],[-.52,0],[1.5,-.3],[-1.5,-.3],[0,-.95],[-1.02,-1.15],[1.02,-1.15],[-2.5,-1.3],[2.05,-1.3],[-.52,-1.9],[.52,-1.9]], cq=new THREE.Quaternion(), cd=new THREE.Vector3(), ce=new THREE.Vector3(), cm4=new THREE.Matrix4(), CAP=[7,9], ca=new THREE.Vector3(), cb=new THREE.Vector3();
  function makeCup(){
    cup=new THREE.Group(); var L=function(a){return a.map(function(q){return new THREE.Vector2(q[0],q[1]);});}, seg=mobile?20:36;
    var gold=new THREE.MeshStandardMaterial({color:lin("#FFD54A"),roughness:.22,metalness:.2,emissive:lin("#E09A00"),emissiveIntensity:.42,side:THREE.DoubleSide}), base=new THREE.MeshStandardMaterial({color:lin("#5A0FA8"),roughness:.4});
    var g1=new THREE.LatheGeometry(L([[.001,-.02],[.05,-.018],[.032,.005],[.026,.04],[.036,.065],[.026,.085],[.045,.105],[.095,.14],[.128,.2],[.142,.28],[.146,.37],[.158,.4],[.16,.41],[.15,.412],[.136,.37],[.13,.28],[.11,.2],[.001,.15]]),seg);
    var g2=new THREE.CylinderGeometry(.075,.092,.085,seg), g3=new THREE.TorusGeometry(.085,.0125,8,seg,PI*1.12), g4=new THREE.CylinderGeometry(.094,.096,.014,seg);
    cup.add(new THREE.Mesh(g1,gold)); var m2=new THREE.Mesh(g2,base); m2.position.y=-.06; cup.add(m2); var m4=new THREE.Mesh(g4,gold); m4.position.y=-.105; cup.add(m4);
    [1,-1].forEach(function(s){var h=new THREE.Mesh(g3,gold); h.position.set(s*.128,.255,0); h.rotation.z=s>0?-PI*.56:PI*.44; cup.add(h);});
    root.add(cup); trash.push(gold,base,g1,g2,g3,g4);
  }
  function holdCup(){
    var l=pak[CAP[0]], r=pak[CAP[1]]; l.mesh.updateMatrixWorld(true); r.mesh.updateMatrixWorld(true); ca.set(-GRIP[0],GRIP[1],GRIP[2]).applyMatrix4(l.b[7].matrixWorld); cb.set(GRIP[0],GRIP[1],GRIP[2]).applyMatrix4(r.b[10].matrixWorld);
    cd.subVectors(cb,ca).normalize(); ce.set(0,1,0).addScaledVector(cd,-cd.y).normalize(); cup.position.addVectors(ca,cb).multiplyScalar(.5).addScaledVector(ce,-.2004); cm4.makeBasis(cd,ce,cd.clone().cross(ce)); cup.quaternion.setFromRotationMatrix(cm4);
  }
  /* entrega de la copa, en cinco tomas: aplauso a la grada, la copa de cerca, el alzado con humo, las caras y la foto con la pancarta */
  var W0=8, WT=[3,6.2,10.6,13.8], smoke=null, flagM=null, medals=[],
    F1=[[7,-.45,0],[9,.62,.2],[3,-2.5,-.2],[0,-1.5,.25],[5,1.65,-.1],[8,2.7,.15],[6,-2,-1.5],[1,-.95,-1.4],[4,.1,-1.5],[2,1.15,-1.5],[10,2.2,-1.6]],
    F2=[9,7,6,0,5,1,3,4,8,2,10].map(function(n,i){return [n,PODIO[i][0],PODIO[i][1]];}),
    F3=[[9,.52,-1],[7,-.52,-1],[0,-1.5,-1.05],[4,1.5,-1.05],[2,-2.5,-1.2],[10,2.5,-1.2],[3,-1.96,0],[6,-.98,.04],[5,0,0],[8,.98,.04],[1,1.96,0]];
  function place(L,walk){L.forEach(function(q){var p=pak[q[0]]; p.sx0=p.x=30*C.d+q[1]; p.sz0=12+q[2]; p.z=p.sz0-(walk||0); p.vx=p.vz=p.sp=p.ss=0; p.yaw=q[1]*-.07; p.yv=0; p.S=null; p.lq=null; p.so=null; p.joyT=1; p.hop=0; p.syn=1; p.calmH=true; p.cap=q[0]===CAP[0]?-1:q[0]===CAP[1]?1:0; p.cs=-p.cap; p.lift=p.free=0; p.nod=0; p.tw=null; p.hug=null;});}
  /* entra ya en la postura: el corte de cámara tapa el cambio */
  function pre(p,a){p.do(a); p.at=1; p.ik=1; p.ikn=a;}
  function podium(){
    C.cup=1; makeCup(); cup.visible=false; conf.cx=30*C.d; conf.cz=10; place(F1,1.5); pak.forEach(function(p){pre(p,"clap");}); makeMedals(); makeFlag(); makeSmoke();
  }
  function makeMedals(){
    var gold=new THREE.MeshLambertMaterial({color:lin("#FFD54A"),emissive:lin("#B87A00"),emissiveIntensity:.5}), dg=new THREE.CylinderGeometry(.036,.036,.009,mobile?10:18), mt=["#F4F2EE","#5A0FA8"].map(function(c){return new THREE.MeshLambertMaterial({color:lin(c),emissive:lin(c),emissiveIntensity:.15,side:THREE.DoubleSide});}); dg.rotateX(PI/2); trash.push(gold,dg,mt[0],mt[1]);
    pak.forEach(function(p,n){
      var bk=p.o.bulk||1, P=[], I=[], c=[[.072,1.503,.03],[.074,1.47,.085],[.066,1.42,.125],[.05,1.355,.156],[.03,1.285,.171],[.01,1.225,.175]];
      [1,-1].forEach(function(s){c.forEach(function(q,k){var b=P.length/3, z=q[2]*(.94+.06*bk)+(p.o.fem?.012:0)+.01; P.push(s*(q[0]+.011),q[1]-1.22,z-.002,s*(q[0]-.011),q[1]-1.22,z); if(k) I.push(b-2,b-1,b,b,b-1,b+1);});});
      var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setIndex(I); g.computeVertexNormals(); var r=new THREE.Mesh(g,mt[n?0:1]), d=new THREE.Mesh(dg,gold); d.position.set(0,1.2-1.22,.175*(.94+.06*bk)+(p.o.fem?.012:0)+.016); p.b[2].add(r); p.b[2].add(d); r.visible=d.visible=false; medals.push(r,d); trash.push(g);
    });
  }
  function makeFlag(){
    var w=5.5,h=.66,t=new THREE.CanvasTexture(cv(mobile?1024:2048,mobile?123:246,function(x,W,H){
      x.fillStyle="#9810FA"; x.fillRect(0,0,W,H); x.fillStyle="#FFD23F"; x.fillRect(0,0,W,H*.07); x.fillRect(0,H*.93,W,H*.07);
      var k=H*.52/173, f="900 "+Math.round(H*.56)+"px Figtree, Arial, sans-serif", a="PAKTUM ", b=TX.champ||"CHAMPIONS"; x.font=f; x.textBaseline="middle"; var wa=x.measureText(a).width, L=wa+x.measureText(b).width+173*k*1.25, x0=(W-L)/2;
      x.fillStyle="#fff"; x.save(); x.translate(x0,H*.24); x.scale(k,k); x.fill(A.MARK); x.restore(); x0+=173*k*1.25; x.fillText(a,x0,H*.53); x.fillStyle="#FFD23F"; x.fillText(b,x0+wa,H*.53);
    })); t.encoding=THREE.sRGBEncoding; t.anisotropy=4;
    var g=new THREE.PlaneGeometry(w,h,mobile?28:56,2), m=new THREE.MeshLambertMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.3,side:THREE.DoubleSide}); flagM=new THREE.Mesh(g,m); flagM.position.set(30*C.d,.44,12.62); flagM.rotation.x=-.2; flagM.visible=false; root.add(flagM); trash.push(g,m,t);
  }
  function stepFlag(){var a=flagM.geometry.attributes.position; for(var i=0;i<a.count;i++){var x=a.getX(i), lo=a.getY(i)<0?1:a.getY(i)>0?.35:.7; a.setZ(i,lo*(.022*Math.sin(x*3.1+celebr*3.2)+.014*Math.sin(x*6.7-celebr*4.4)));} a.needsUpdate=true; flagM.geometry.computeVertexNormals();}
  function makeSmoke(){
    var n=mobile?56:130, g=new THREE.BufferGeometry(), t=new THREE.CanvasTexture(cv(64,64,function(x){var r=x.createRadialGradient(32,32,2,32,32,31); r.addColorStop(0,"rgba(255,255,255,.9)"); r.addColorStop(.5,"rgba(255,255,255,.4)"); r.addColorStop(1,"rgba(255,255,255,0)"); x.fillStyle=r; x.fillRect(0,0,64,64);}));
    g.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(n*3),3)); g.setAttribute("color",new THREE.Float32BufferAttribute(new Float32Array(n*4),4));
    var m=new THREE.PointsMaterial({size:3,map:t,transparent:true,depthWrite:false,vertexColors:true,sizeAttenuation:true}); smoke=new THREE.Points(g,m); smoke.frustumCulled=false; smoke.visible=false; smoke.d=[]; for(var i=0;i<n;i++) smoke.d.push({t:-i/n*1.9,j:i%4,a:hsh(i+.3)-.5,b:hsh(i+7.7)-.5}); root.add(smoke); trash.push(g,m,t);
  }
  /* chorros de humo a los lados: suben rápido, se frenan y se deshacen */
  function stepSmoke(dt,on){
    var P=smoke.geometry.attributes.position, K=smoke.geometry.attributes.color; smoke.d.forEach(function(q,i){
      q.t+=dt; if(q.t>1.9) q.t=on?q.t-1.9:1.9; var u=clamp(q.t/1.9,0,1), e=1-Math.pow(1-u,2.4), jx=[-2.6,2.6,-4,4][q.j];
      P.setXYZ(i,30*C.d+jx+q.a*(.25+1.7*u)+(jx<0?-.4:.4)*u*u,.1+3.9*e+q.b*.5*u,12-3.2+q.b*(.2+1.2*u)); K.setXYZW(i,.95,.92,1,q.t<=0?0:.85*sm(0,.08,u)*(1-u));
    }); P.needsUpdate=K.needsUpdate=true;
  }
  /* cañones de confeti: parte de los papeles sale disparada desde los lados del equipo */
  function burst(){conf.d.forEach(function(c,i){if(((i/6)|0)%4) return; var s=i%2?1:-1; c.k=.5; c.x=30*C.d+s*(3+Math.random()*1.4); c.z=9.6+Math.random()*2.4; c.y=.4+Math.random()*1.2; c.v0=c.v0||c.v; c.v=-(3.5+Math.random()*8); c.vx=-s*Math.random()*3.6;});}
  function party(dt){
    if(!C.cup) podium(); var u=celebr-W0, X=30*C.d;
    if(u>WT[0]-.28&&!C.wa9){C.wa9=1; wipe();} if(u>WT[3]-.28&&!C.wb9){C.wb9=1; wipe();}
    if(u>WT[0]&&C.cup<2){C.cup=2; cup.visible=true; medals.forEach(function(m){m.visible=true;}); place(F2); pak.forEach(function(p){pre(p,p.cap?"cup":"clap");});}
    CAP.forEach(function(n){var p=pak[n]; p.lift=mix(.3,1,sm(6.9,7.65,u)); p.free=sm(7.55,8.15,u); p.nod=sm(3,3.3,u)*(1-sm(5,5.7,u))*.8;});
    if(u>7.45&&C.cup<3){C.cup=3; crowdLift=1; A.flash(); burst(); smoke.visible=true; pak.forEach(function(p,i){p.calmH=false; if(!p.cap) p.do(i%3===1?"fist":"arms");});}
    if(u>WT[3]&&C.cup<4){C.cup=4; crowdLift=1; place(F3); flagM.visible=true; F3.forEach(function(q,i){var p=pak[q[0]]; if(p.cap){pre(p,"cup"); p.lift=p.free=1; p.calmH=false;} else if(i<6){pre(p,"arms"); p.ik=0; p.calmH=false;} else {pre(p,"squat"); p.fr=i===6?-1:i===10?1:0;}});}
    if(C.cup!==C.cl9){C.cl9=C.cup; C.fr9=5; pak.forEach(function(p){p.mesh.position.x=p.x; p.mesh.position.z=p.z; p.mesh.rotation.y=p.yaw;});} if(C.fr9>0){C.fr9--; pak.forEach(function(p){p.lq=null;});}
    /* la copa la llevan siempre los dos: una mano en cada asa, a la misma altura y con el mismo salto */
    if(C.cup>1){var A1=pak[CAP[0]], B1=pak[CAP[1]], z1=C.cup===4?11:12, hq9=(celebr*1.75)%1, up9=Math.sin(PI*clamp((hq9-.3)/.56,0,1)), L9=A1.lift, y9=mix(1.27,1.77,L9)+.26*up9*up9*(A1.hop*A1.h+B1.hop*B1.h)/2;
      [A1,B1].forEach(function(p,i){if(!p.tw) p.tw=[null,null]; var n=i?1:0; if(!p.tw[n]) p.tw[n]=new THREE.Vector3(); p.tw[n].set(X+(i?.193:-.193),y9+.02,z1+mix(.26,.13,L9));});}
    if(smoke.visible) stepSmoke(dt,u<WT[3]+1); if(flagM.visible) stepFlag();
    pak.forEach(function(p){
      p.go(p.sx0,p.sz0,dt,C.cup<2?u<-.4?0:.55:1,null,6); var cl=C.cup;
      if(cl===4) p.face(p.x+(p.cap||0)*.6,p.z+9,dt,true); else if(p.cap&&cl>1) p.face(p.x+p.cap*.6,p.z+9,dt,true); else if(cl<2) p.face(p.x+(p.x-X)*.5,p.z+9,dt,true); else p.face(p.x+(X-p.x)*.35,p.z+3,dt,true);
      if(cl<2){p.lx=p.x+Math.sin(p.t*.7+p.cad*30)*5; p.lz=p.z+9;} else if(cl===2){p.lx=p.cap&&u>5.4&&u<6.6?X-p.cap*-.0-p.cap*.52:X; p.lz=p.cap?u>5.4&&u<6.6?12.1:12.35:12.6;} else {p.lx=cam.position.x; p.lz=cam.position.z;}
    });
  }
  function partyCam(dt){
    var u=celebr-W0, X=30*C.d, n=cam.aspect<1, k;
    if(u<WT[0]){k=u/WT[0]; shot("clap",[X-1.5+2.1*k,.95,12+(n?5.6:4.3),X-.75+1.1*k,1.42,12,n?44:38],dt,5,6); return;}
    if(u<WT[1]){k=sm(WT[0]+.7,WT[1]-.2,u); shot("cupc",[X+mix(-.6,.1,k),mix(1.38,1.45,k),12+mix(2.25,n?4:3.2,k),X,mix(1.38,1.5,k),12.15,n?mix(32,38,k):mix(28,33,k)],dt,5,6); return;}
    if(u<WT[2]){k=sm(WT[1],WT[2],u); shot("lift",[X+mix(.9,-.3,k),mix(.85,1.15,k),12+mix(n?8.4:5.6,n?7:4.4,k),X,mix(1.45,1.72,k),12,n?40:36],dt,5,6); return;}
    if(u<WT[3]){k=(u-WT[2])/(WT[3]-WT[2]); k=1-Math.pow(1-k,2); shot("pan",[X+mix(-1.9,.25,k),1.45,12+mix(n?3.8:3,n?4.6:3.5,k),X+mix(-1.25,0,k),mix(1.6,1.68,k),11.8,n?42:34],dt,8,8); return;}
    k=sm(WT[3]+.3,WT[3]+4.6,u); var a=.16*Math.sin((u-WT[3]-4.6)*.28)*sm(WT[3]+4,WT[3]+7,u), r=mix(n?8.8:3.4,n?10:6.5,k); shot("foto",[X+mix(n?-.9:-2,1.1,k)+a*6,mix(2.25,1.95,k),12+r,X+mix(n?0:-.75,.05,k),mix(1.0,1.12,k)-(card?n?.75:.62:0),12-.4,n?42:40],dt,4,5);
  }
  var eu=new THREE.Euler();
  function stepConfetti(dt){
    if(!conf) return; conf.d.forEach(function(c,i){
      if(c.y>.08){if(c.v0&&c.v<c.v0){c.v+=dt*(c.v<0?9:3); c.x+=(c.vx||0)*dt; c.vx*=1-dt*.9;} c.y-=c.v*dt; c.a+=c.s*dt; c.x+=Math.sin(c.a+c.w)*dt*1.1; c.z+=Math.cos(c.a*.8+c.w)*dt*.9;} else if(Math.random()<dt*.2){c.y=26; c.x=conf.cx+(Math.random()-.5)*44; c.z=conf.cz+(Math.random()-.5)*40;}
      var fl=c.y<=.08; eu.set(fl?-PI/2:c.a,c.w,fl?0:c.a*.7); mQ.setFromEuler(eu); mP.set(c.x,Math.max(c.y,.08),c.z); var dc=Math.hypot(c.x-cam.position.x,c.y-cam.position.y,c.z-cam.position.z); mS.setScalar((c.k||(C.cup?.62:1))*sm(.8,3.2,dc)); mM.compose(mP,mQ,mS); conf.setMatrixAt(i,mM);
    }); conf.instanceMatrix.needsUpdate=true;
  }

  /* ================= RED ================= */
  /* cada paño es una tela sujeta al marco: puntos con inercia unidos por hilos */
  var netT={}; [1,-1].forEach(function(s){
    netT[s]={t:9,pn:A.nets[s].map(function(m,k){
      var w=k?2:7.32, h=k===3?7.32:2.44, q=mobile?.36:.21, nx=Math.round(w/q), ny=Math.round(h/q), g=new THREE.PlaneGeometry(w,h,nx,ny); m.geometry.dispose(); m.geometry=g;
      var a=g.attributes.position.array, c=[];
      for(var y=0;y<=ny;y++) for(var x=0;x<=nx;x++){var n=y*(nx+1)+x; if(x<nx) c.push(n,n+1,w/nx*1.035); if(y<ny) c.push(n,n+nx+1,h/ny*1.035);}
      var pin=new Uint8Array((nx+1)*(ny+1)); for(n=0;n<pin.length;n++){x=n%(nx+1); y=(n/(nx+1))|0; pin[n]=!x||x===nx||!y||y===ny?1:0;}
      /* gravedad en los ejes del paño; un poco hacia fuera para que cuelgue siempre igual */
      return {g:g,a:a,o:new Float32Array(a),c:c,pin:pin,gy:k===3?0:-6,gz:k===3?-6:k===0?s:k===1?-1:1};})};
    for(var i=0;i<70;i++) clothStep(netT[s],s,false); netT[s].pn.forEach(function(p){p.o.set(p.a); p.g.computeVertexNormals(); p.g.attributes.position.needsUpdate=true;});
  });
  function clothStep(N,s,hit){
    var h2=1/3600; N.pn.forEach(function(p,k){
      var a=p.a,o=p.o,c=p.c,pin=p.pin,n,i,it;
      for(n=0;n<pin.length;n++){if(pin[n]) continue; i=n*3; for(var e=0;e<3;e++){var v=(a[i+e]-o[i+e])*.975; o[i+e]=a[i+e]; a[i+e]+=v+(e===1?p.gy:e===2?p.gz:0)*h2;}}
      for(it=0;it<(k?4:9);it++){
        for(i=0;i<c.length;i+=3){var u=c[i],w=c[i+1],U=u*3,W=w*3,dx=a[W]-a[U],dy=a[W+1]-a[U+1],dz=a[W+2]-a[U+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz); if(l<=c[i+2]) continue; var m1=pin[u]?0:1,m2=pin[w]?0:1; if(!(m1+m2)) continue; var f=(l-c[i+2])/l/(m1+m2)*.85; dx*=f;dy*=f;dz*=f; a[U]+=dx*m1;a[U+1]+=dy*m1;a[U+2]+=dz*m1;a[W]-=dx*m2;a[W+1]-=dy*m2;a[W+2]-=dz*m2;}
        /* el balón empuja la tela: ningún hilo queda por dentro de él */
        if(!k&&hit){var bx=-ball.z,by=ball.y-1.22,bz=(ball.x*s-54.5)*s; for(n=0;n<pin.length;n++){if(pin[n]) continue; i=n*3; var ex=a[i]-bx,ey=a[i+1]-by,q=ex*ex+ey*ey; if(q<.14){var z=bz*s-.06+Math.sqrt(.14-q)*.55; if(a[i+2]*s<z) a[i+2]=z*s;}}}
      }
    });
  }
  function stepNets(dt){[1,-1].forEach(function(s){
    var N=netT[s], near=ball.mode==="net"&&ball.x*s>54; if(near&&Math.abs(ball.vx)>.4) N.t=0; if(N.t>5) return; N.t+=dt; N.r=Math.min((N.r||0)+dt,.05); var did=false;
    while(N.r>=1/60-1e-6){N.r-=1/60; clothStep(N,s,near); did=true;}
    if(did) N.pn.forEach(function(p){p.g.attributes.position.needsUpdate=true; p.g.computeVertexNormals();});
  });}
  /* el golpe también sacude el techo y los lados */
  function shakeNets(s,v){netT[s].t=0; netT[s].pn.forEach(function(p,k){if(!k) return; for(var n=0;n<p.pin.length;n++) if(!p.pin[n]){var i=n*3; p.o[i+2]-=v*.0016*Math.sin(p.a[i]*2.4+p.a[i+1]*1.7+k);}});}

  /* ================= GUION ================= */
  /* espacio de ataque: Paktum siempre ataca hacia x = +52,5; d = -1 gira el campo */
  var PLAY=[
    {min:12,d:-1,start:[10,6,11],cel:"pele",cuts:[[0,"tv"],[6,"lat"]],s:[
      {k:"run",p:10,to:[13,9],t:1.5},{k:"pass",p:6,to:[17,-8],t:1.15},{k:"run",p:6,to:[22,-9],t:.95},{k:"pass",p:9,to:[31.5,-2],t:.85},{k:"pass",p:10,to:[28,8.5],t:.85,q:1},{k:"run",p:10,to:[31.5,9.5],t:.75},
      {k:"pass",p:7,to:[42,14],t:.95},{k:"run",p:7,to:[45.2,9],t:.85},{k:"shot",to:-2.75,y:.35,t:.5,gk:"dive",r:.62}]},
    {min:34,d:-1,start:[4,4,24],cel:"topo",cuts:[[0,"tv"],[2,"lat"],[4,"end"]],s:[
      {k:"run",p:4,to:[14,27],t:1.7},{k:"pass",p:7,to:[21,16],t:.95},{k:"pass",p:10,to:[33,28],t:1.2,q:1},{k:"run",p:10,to:[44,27.5],t:1.7},
      {k:"pass",p:9,to:[46.2,1.2],t:1.3,h:4.2,y:2.28,head:1},{k:"shot",to:2.7,y:1.75,t:.5,head:1,gk:"reach",r:.5}]},
    {min:61,d:1,start:[5,9,-3],cel:"knees",cuts:[[0,"tv"],[1,"lat"],[3,"back"]],s:[
      {k:"run",p:5,to:[15,-6],t:1.35},{k:"pass",p:8,to:[29,-23],t:1.3,h:1.6},{k:"run",p:8,to:[34,-15],t:1.5},{k:"pass",p:6,to:[26,-3],t:1.05},{k:"run",p:6,to:[28.6,-1.2],t:.95},
      {k:"shot",to:3.12,y:2.02,t:1.15,h:1.15,c:2.9,gk:"dive",fly:1,r:.56}]},
    {min:90,d:1,start:[9,8,2],cel:"sleep",freeze:1.9,cuts:[[0,"tv"],[1,"follow"],[5,"lat"],[6,"follow"]],s:[
      {k:"run",p:9,to:[14.5,0],t:1.45},{k:"run",p:9,to:[19.7,-2.2],t:1.6,so:2},{k:"run",p:9,to:[22.8,-4.7],t:.8},{k:"run",p:9,to:[26.3,-.1],t:1.25},{k:"run",p:9,to:[28.9,2.7],t:.8},
      {k:"run",p:9,to:[33.3,-.7],t:1.5,so:2},{k:"run",p:9,to:[36.2,-3.2],t:.8},{k:"run",p:9,to:[39.7,-1.6],t:1.15,so:1},{k:"run",p:9,to:[42.6,.4],t:.75},{k:"run",p:9,to:[47.5,-.5],t:1.75,so:3},{k:"run",p:9,to:[50,-2.6],t:.68},{k:"run",p:9,to:[53.6,-.9],t:.95,soft:1}]}
  ];
  var LAST=[[50,-.6],[22.4,-2.5],[29,.5],[35.9,-1.0],[42.4,-1.9],[17,4.5],[25.5,-8.5],[32.5,6.5],[39,4.8],[16,-6],[30,-7]];
  var ph=-1, C=null, T=0, score=0, mode="count", wait=10, n0=99, now=0, celebr=0, cutBoard=false, hudMin=0;

  function setPhase(n){
    ph=n; T=0; celebr=0; cutBoard=false; var pl=PLAY[n], d=pl.d; C={d:d,pl:pl,ev:[],i:-1,goal:null,wp:{},shot:false};
    var t=.9; pl.s.forEach(function(s){var e={s:s,a:t,b:t+s.t}; C.ev.push(e); t+=s.t; if(s.p!=null) (C.wp[s.p]=C.wp[s.p]||[]).push({x:s.to[0]*d,z:s.to[1]*d,b:e.b,a:e.a,run:s.k==="run",e:e});});
    C.end=t; ball.mode="carry"; C.by=pl.start[0];
    ball.x=pl.start[1]*d; ball.z=pl.start[2]*d; ball.y=.125; ball.vx=ball.vy=ball.vz=0;
    all.forEach(function(p){p.act=null; p.tw=null; p.S=null; p.lq=null; p.pw=0; p.pr=0; p.upa=null; p.hs=0; p.hop=0; p.fw=0; p.joyT=0; p.joy=0; p.so=null; p.ik=0; p.frozen=false; p.mat.color.setScalar(.9); p.mat.emissive.setRGB(0,0,0);});
    pak.forEach(function(p,i){var h=home(FP[i],.55,i===0); p.x=h[0]; p.z=h[1]; if(i===pl.start[0]){p.x=ball.x-d*.6;p.z=ball.z;} p.yaw=d*PI/2; p.vx=i===pl.start[0]?d*3:d*1.5; p.vz=0; p.sp=2;});
    xls.forEach(function(p,i){var h=home(FX[i],.6,i===0); p.x=h[0]; p.z=h[1]; p.yaw=-d*PI/2; p.yv=0; p.vx=p.vz=0; p.sp=p.ss=0; p.dive=null; if(pl.freeze){p.x=(LAST[i][0]+(i?4.5:0))*d; p.z=LAST[i][1]*d; if(i){p.vx=-d*2.4; p.sp=2.4;}}});
    ref.x=ball.x-d*9; ref.z=ball.z*.4+6; ref.vx=ref.vz=0;
    camS.init=false; hudMin=pl.min; hud();
  }
  function home(f,kx,gk){
    var d=C.d, bx=ball.x*d, bz=ball.z*d; if(gk) return [f[0]*d,f[1]*d];
    var x=f[0]+bx*kx; return [clamp(x,-46,44.5)*d,clamp(f[1]*.92+bz*.3,-31,31)*d];
  }
  function launch(tx,ty,tz,t,h,c){ball.mode="fly"; ball.f={x0:ball.x,y0:ball.y,z0:ball.z,x1:tx,y1:ty,z1:tz,t:0,d:t,h:h||0,c:c||0};}
  function kickBall(e){
    var s=e.s, d=C.d;
    if(s.k==="pass") launch(s.to[0]*d,s.y||.125,s.to[1]*d,s.t,s.h||.06,0);
    else if(s.k==="shot"){C.shot=true; launch(52.75*d,s.y,s.to*d,s.t,s.h||0,(s.c||0)*d);
      /* el defensa más cercano se tira al suelo y no llega */
      if(s.gk==="dive"){var bd=null,bb=7; xls.forEach(function(p,i){var q=Math.hypot(p.x-ball.x,p.z-ball.z); if(i&&q>1.2&&q<bb){bb=q;bd=p;}}); if(bd){var ex=ball.x+d*1.7-bd.x, ez=ball.z-bd.z, el0=Math.hypot(ex,ez)||1; bd.vx=ex/el0*6.2; bd.vz=ez/el0*6.2; bd.ty=Math.atan2(ex,ez); bd.do("slide");}}
      var gk=xls[0], tz=s.to*d;
      if(s.gk==="dive"){var lx=Math.cos(gk.yaw), lz=-Math.sin(gk.yaw), side=(tz-gk.z)*lz>0?1:-1; gk.dive={z:gk.z+(tz-gk.z)*s.r,delay:s.fly?s.t-.56:.05,side:side,fly:s.fly};}
      else if(s.gk==="reach") gk.do("reach");}
  }
  /* en el cuarto gol entra andando con el balón */
  function walkIn(){if(C.pl.freeze&&C.goal==null&&ball.x*C.d>52.7){ball.f={z0:ball.z,z1:ball.z-.2,d:1,y1:.2}; goalScored();}}
  function goalScored(){
    score++; C.goal=T; celebr=0; ball.mode="net"; var f=ball.f, s=C.d; ball.vx=s*(C.pl.s[C.pl.s.length-1].soft?2.2:15); ball.vy=.5; ball.vz=(f.z1-f.z0)/f.d*.25;
    crowdLift=1; hud(true); pak.forEach(function(p){p.joyT=1; p.so=null;});
    var sc=scorer(); C.sc=sc; pak.forEach(function(p){if(p!==sc&&p!==pak[0]) p.do(rnd()<.6?"arms":"fist");});
    xls.forEach(function(p,i){if(i&&p.act!=="slide") p.sad=["shame","despair","cover","hips"][(i+ph)%4];});
  }
  function pl0(){return C.pl.start[0];}
  function scorer(){for(var i=C.pl.s.length-2;i>=0;i--) if(C.pl.s[i].p!=null) return pak[C.pl.s[i].p];}

  function close3(){return C.shot&&C.pl.s[C.pl.s.length-1].fly&&(C.goal==null?ball.f.t>.6:celebr<1.1);}
  function sim(dt){
    if(close3()&&(C.goal==null||celebr<.25)) dt*=.55;
    T+=dt; var d=C.d, pl=C.pl, i,e, cur=null;
    /* eventos */
    for(i=0;i<C.ev.length;i++){e=C.ev[i];
      if(!e.k0&&e.s.k!=="run"){ /* gesto antes del contacto */
        var lead=e.s.head&&e.s.k==="shot"?.42:.26, who=i?C.ev[i-1].s.p:pl.start[0]; if(!(e.s.head&&e.s.k==="shot")&&T>=e.a-lead-.3) pak[who].pw=e.s.k==="shot"?1:.6; if(T>=e.a-lead){e.k0=1; pak[who].pw=0; pak[who].do(e.s.head&&e.s.k==="shot"?"head":e.s.k==="shot"&&!e.s.soft?"kick":"pass");}
      }
      if(e.s.so&&!e.s1&&T>=e.b-e.s.so*SO-.12){e.s1=1; pak[e.s.p].so={t:0,n:e.s.so,s:i%2};}
      if(!e.on&&T>=e.a){e.on=1; C.i=i; if(e.s.k==="run"){ball.mode="carry"; C.by=e.s.p;} else {C.by=null; kickBall(e);} }
    }
    if(pl.freeze&&!C.fz&&T>pl.freeze){C.fz=true; startFreeze(); crowdU.e.value=0; hud();}
    var by=C.by!=null?pak[C.by]:null;
    /* Paktum */
    pak.forEach(function(p,i){
      p.busy=false; if(C.goal!=null) return;
      var w=(C.wp[i]||[]).filter(function(q){return q.b>T-.02;})[0], h, dist;
      if(w){
        dist=Math.hypot(w.x-p.x,w.z-p.z); var left=w.b-T;
        var carrying=w.run&&T>=w.a, tx=w.x, tz=w.z; if(!w.run||!carrying){var gd=w.e.s.head?.15:.45; tx-=d*gd;}
        if(carrying||left<.25||dist/left>3||left<.9&&dist>.5||(left<2.2&&dist>3)){p.busy=left<1; p.go(tx,tz,dt,9.2,Math.max(carrying||w.e.s.head?left:left-.38,.06),carrying?26:15);
          var nx=C.ev[C.i+1]; if(carrying&&(p.act==="pass"||p.act==="kick")&&nx&&!nx.on){var gx9=(nx.s.k==="shot"?52.5:nx.s.to[0])*d-p.x, gz9=(nx.s.k==="shot"?nx.s.to:nx.s.to[1])*d-p.z, gl=Math.hypot(gx9,gz9)||1, vl=Math.hypot(p.vx,p.vz)||1; p.face(p.x+(gx9/gl*.62+p.vx/vl*.38)*5,p.z+(gz9/gl*.62+p.vz/vl*.38)*5,dt,true); return;}
          if(!carrying&&!w.e.s.head&&dist<2.2){var bx9=ball.x-p.x, bz9=ball.z-p.z, bl=Math.hypot(bx9,bz9)||1; p.face(p.x+(bx9/bl*.65+d*.35)*5,p.z+bz9/bl*.65*5,dt,true); return;}
          p.face(w.e.s.head?ball.x:tx+(carrying?p.vx:0),w.e.s.head?ball.z:tz+(carrying?p.vz:0),dt,w.e.s.head&&left<.45); return;}
      }
      if(pak[C.by]===p){p.go(p.x+d*2,p.z,dt,2.5,null,8); p.face(p.x+d*5,p.z,dt); return;}
      h=home(FP[i],.72,i===0); p.go(h[0]+Math.sin(T*.7+i*2)*1.6,h[1]+Math.cos(T*.6+i)*1.6,dt,i?6.2:2,null,6); p.face(ball.x,ball.z,dt);
      if(p.act==="kick"||p.act==="pass") p.yaw+=0;
    });
    if(C.goal==null){var en=C.ev[C.i], rx=en&&en.s.k==="pass"?en.s.p:-1; pak.forEach(function(p,i){p.rw=i===rx&&!en.s.head?1:i&&Math.hypot(p.x-ball.x,p.z-ball.z)<11?.35:0;});}
    /* Excel */
    var ord=xls.slice(1).map(function(p){return {p:p,d:Math.hypot(p.x-ball.x,p.z-ball.z)};}).sort(function(a,b){return a.d-b.d;});
    if(C.goal==null) xls.forEach(function(p,i){p.rw=!i?.85:p===ord[0].p||p===ord[1].p||p===ord[2].p?1:.25;}); else all.forEach(function(p){p.rw=0;});
    xls.forEach(function(p,i){
      if(p.frozen||C.goal!=null) return;
      if(i===0){
        if(p.dive){p.dive.delay-=dt; if(p.dive.delay<=0){if(!p.dive.on){p.dive.on=1; p.do((p.dive.fly?"fly":"dive")+(p.dive.side>0?"L":"R"));} var gz=p.dive.z-p.z; p.z+=clamp(gz*dt*5,-6*dt,6*dt); p.sp*=.9; p.ss*=.9;} return;}
        var a=Math.atan2(ball.z,52.5*d-ball.x), out=clamp((52.5-ball.x*d)*.09,1,4.5); p.go((52.5-out)*d,clamp(ball.z*.13,-2.4,2.4),dt,3.5,null,8); p.face(ball.x,ball.z,dt,true); return;
      }
      if(pl.freeze){p.go(LAST[i][0]*d,LAST[i][1]*d,dt,5,Math.max(pl.freeze-T,.1),12); p.face(ball.x,ball.z,dt,true); return;}
      var tx,tz,mv=6; if(ord[0].p===p&&C.i>=0){tx=ball.x+d*2.1; tz=ball.z*.96; mv=6.6;} else if(ord[1].p===p){tx=ball.x+d*5; tz=ball.z*.8; mv=6;} else {var h=home(FX[i],.62,false); tx=h[0]; tz=h[1];}
      if(p.act==="slide"){var q0=Math.exp(-dt*2.1); p.vx*=q0; p.vz*=q0; p.x+=p.vx*dt; p.z+=p.vz*dt; p.yaw+=angDiff(p.yaw,p.ty)*Math.min(1,dt*11); var q1=Math.exp(-dt*9); p.sp*=q1; p.ss*=q1; return;}
      p.go(tx,tz,dt,mv,null,6.5); p.face(ball.x,ball.z,dt);
    });
    ref.go(ball.x-d*10,ball.z*.5+(ball.z>0?-7:7),dt,5.5,null,5); ref.face(ball.x,ball.z,dt);
    /* después del gol */
    if(C.goal!=null){
      celebr+=dt; var sl=false, sc=C.sc, cz=31, cx=clamp(sc.x0==null?(sc.x0=sc.x):sc.x0,-43,43);
      if(ph===3){cx=30*d; cz=12;}
      if(ph===3){
        /* se frena dentro del arco, vuelve junto al portero congelado y lo manda a dormir; luego, con todo el equipo */
        if(celebr<.75) sc.go(53.75*d,sc.z,dt,2.6,null,9), sc.face(sc.x+d*5,sc.z,dt);
        else if(celebr<5.2){sc.go(50.7*d,1.0,dt,2.9,null,8); if(celebr>2.3) sc.face(cam.position.x,cam.position.z,dt,true); else sc.face(46*d,2,dt,true); sc.lx=cam.position.x; sc.lz=cam.position.z; if(celebr>2.2&&!C.cel){C.cel=1; sc.do("sleep");}}
        else if(celebr<6){if(C.cel===1){C.cel=2; sc.do("arms");} sc.go(cx,cz,dt,8.2,null,12); sc.face(cam.position.x,cam.position.z,dt);}
      } else if(pl.cel==="pele"){
        /* un salto con el puño arriba; luego se da la vuelta, abre los brazos y el equipo lo abraza */
        if(celebr>.22&&!C.wg){C.wg=1; sc.do("wings");} if(celebr>1.45&&!C.cel){C.cel=1; sc.do("pele");}
        if(celebr<2.5){sc.go(cx,cz,dt,celebr<.5?3:4.6,null,9); sc.face(cam.position.x,cam.position.z,dt);}
        else{
          if(!C.hug){
            C.hug=pak.filter(function(p,i){return i&&p!==sc;}).sort(function(a,b){return Math.hypot(a.x-sc.x,a.z-sc.z)-Math.hypot(b.x-sc.x,b.z-sc.z);}).slice(0,4);
            var mx=0,mz=0; C.hug.forEach(function(p){mx+=p.x/4; mz+=p.z/4;}); C.hy=Math.atan2(mx-sc.x,mz-sc.z); sc.do("open");
            /* los dos primeros a los lados, los otros dos por detrás: así se ven todas las caras */
            var h9=C.hug.sort(function(a,b){return a.h-b.h;}), an=function(p){return angDiff(C.hy,Math.atan2(p.x-sc.x,p.z-sc.z));}; if(an(h9[0])>an(h9[1])) h9.splice(0,2,h9[1],h9[0]); if(an(h9[2])>an(h9[3])) h9.splice(2,2,h9[3],h9[2]);
          }
          sc.go(sc.x,sc.z,dt,0,null,7); sc.face(sc.x+Math.sin(C.hy)*4,sc.z+Math.cos(C.hy)*4,dt,true); sc.lx=sc.x+Math.sin(C.hy)*6; sc.lz=sc.z+Math.cos(C.hy)*6;
          C.hug.forEach(function(p,i){var ho=C.hy+SLOT[i], q=Math.hypot(p.x-sc.x-Math.sin(ho)*HR[i],p.z-sc.z-Math.cos(ho)*HR[i]); if(q<.42&&p.act!=="hugl"){p.do("hugl"); p.w9=0;} if(p.act==="hugl"){p.w9=Math.min(1,(p.w9||0)+dt*2.2); if(sc.act==="open") sc.do("hug");} else if(i<2&&q<5&&p.act!=="open") p.do("open"); else if(i>1&&p.act) p.act=null;});
        }
      } else {
      if(celebr>.35&&(sc.act!==pl.cel)&&!C.cel){ if(pl.cel==="knees"&&!C.wg&&celebr>.7){C.wg=1; sc.do("wings");} if(pl.cel==="topo"&&!C.pp&&celebr>.95){C.pp=1; sc.do("pump");} if(celebr>(pl.cel==="knees"?2.05:pl.cel==="topo"?2.2:0)){C.cel=1; sc.do(pl.cel);} }
      sl=pl.cel==="knees"&&C.cel;
      if(sl){var f=Math.exp(-dt*1.7); sc.vx*=f; sc.vz*=f; sc.x+=sc.vx*dt; sc.z+=sc.vz*dt; var q2=Math.exp(-dt*8); sc.sp*=q2; sc.ss*=q2;} else if(pl.cel==="topo"&&celebr>1.9){sc.go(sc.x,sc.z,dt,0,null,7); sc.face(cam.position.x,cam.position.z,dt,true); sc.lx=cam.position.x+1.5*Math.sin(celebr*1.3); sc.lz=cam.position.z;}
      else {sc.go(cx,cz,dt,celebr<.5?3:6.4,null,9); sc.face(cam.position.x,cam.position.z,dt);}
      }
      if(ph===3&&celebr>6) party(dt); else pak.forEach(function(p,i){if(p===sc||!i) return; var hi=C.hug?C.hug.indexOf(p):-1;
        if(hi>=0){var ho=SLOT[hi], ha=angDiff(C.hy,Math.atan2(p.x-sc.x,p.z-sc.z)), hd=ho-ha, hs=clamp(hd,-.8,.8), ht=C.hy+ha+hs, hr=HR[hi]+.75*Math.min(1,Math.abs(hd)/.8), hq9=Math.hypot(p.x-sc.x,p.z-sc.z);
          if(hq9>3) {ht=C.hy+ho*.6; hr=1.3;} p.go(sc.x+Math.sin(ht)*hr,sc.z+Math.cos(ht)*hr,dt,p.act==="hugl"?1.5:hq9>3?7:3.6,.22,p.act==="hugl"?9:14); if(p.act==="hugl"){var fy=C.hy-(hi<2?SLOT[hi]>0?.3:-.3:0); p.face(p.x+Math.sin(fy)*4,p.z+Math.cos(fy)*4,dt,true);} else p.face(sc.x,sc.z,dt,hq9<2.5); p.lx=sc.x+Math.sin(C.hy)*(hi<2?3:6); p.lz=sc.z+Math.cos(C.hy)*(hi<2?3:6); return;}
        var a=i*2.4, rr=(C.hug?2.3:1.7)+(i%3)*.8; if(i<5&&ph<3){p.go(p.x+(sc.x-p.x)*.3,p.z+(sc.z-p.z)*.3,dt,3.6,null,5);} else {var gx=ph===3?cx:sc.x, gz=ph===3?cz:sc.z; p.go(gx+Math.cos(a)*rr,gz-1.2-Math.abs(Math.sin(a))*rr,dt,6.8,null,8);} if(ph===3&&celebr<5.2) p.face(cx,cz+8,dt); else p.face(sc.x,sc.z,dt);});
      if(!C.cup){pak[0].go(-30*d,0,dt,3,null,4); pak[0].face(ball.x,ball.z,dt);}
      xls.forEach(function(p,i){if(p.frozen||C.rv&&C.rv.indexOf(p)>=0) return; if(!i){p.vx=p.vz=0; p.sp=p.ss=0; return;} if(p.act==="slide"){p.sp*=.8; p.ss*=.8; p.vx*=.96; p.vz*=.96; p.x+=p.vx*dt; p.z+=p.vz*dt; return;} var near=Math.hypot(p.x-sc.x,p.z-sc.z)<9; var pv=Math.hypot(p.vx,p.vz); if((p.act==="hips"||p.act==="despair"||p.act==="shame"||p.act==="cover")&&pv>1.8){p.sad=p.act; p.act=null;} else if(p.sad&&!near&&!p.act&&pv<1.3){p.do(p.sad); p.sad=null;} p.go(p.x-d*(near?0:3),near?p.z-6:p.z*.97,dt,near?3.2:.9,null,5); p.face(p.x-d*(near?2:5),near?p.z-6:p.z,dt);});
    }
    /* separación */
    for(i=0;i<all.length;i++) for(var j=i+1;j<all.length;j++){var p1=all[i],p2=all[j],dx=p2.x-p1.x,dz=p2.z-p1.z,q=Math.hypot(dx,dz)||.01, sd=C.hug&&(p1===C.sc||C.hug.indexOf(p1)>=0)&&(p2===C.sc||C.hug.indexOf(p2)>=0)?.49:.85; if(q<sd){var m=(sd-q)*.5*Math.min(1,dt*10),f1=p1.frozen||p1.dive||p1.busy||p1===by?0:1,f2=p2.frozen||p2.dive||p2.busy||p2===by?0:1; p1.x-=dx/q*m*f1; p1.z-=dz/q*m*f1; p2.x+=dx/q*m*f2; p2.z+=dz/q*m*f2;}}
    if(C.hug) hold(); all.forEach(function(p){p.dr=p===by&&C.goal==null;}); feet(dt,by);
    all.forEach(function(p){if(!p.frozen) p.pose(dt);}); if(cup&&cup.visible) holdCup(); stepFreeze();
    stepBall(dt,by); walkIn();
  }
  /* abrazo: cada mano se apoya en el hombro o la espalda del compañero, no dentro de él */
  function onBody(q,a,y,o){var e=a-q.yaw, r=1/Math.sqrt(Math.pow(Math.sin(e)/.215,2)+Math.pow(Math.cos(e)/.15,2))+.03; return o.set(q.x+Math.sin(a)*r,(y+.045)*q.h,q.z+Math.cos(a)*r);}
  var SLOT=[-1.5,1.5,-2.56,2.56], HR=[.57,.57,.53,.53], vo=new THREE.Vector3();
  function hold(){
    var c=C.sc, H=C.hug; H.concat(c).forEach(function(p){if(!p.tw) p.tw=[new THREE.Vector3(),new THREE.Vector3()];});
    var hy=C.hy, W4=H.reduce(function(a,p){return Math.min(a,p.w9||0);},1); C.w4=mix(C.w4||0,W4,.06); var U4=sm(.15,.95,C.w4); H.forEach(function(p,i){
      var g=SLOT[i]>0?1:-1, bs=-g; p.hs=i<2?bs:0; if(!p.upa) p.upa=[0,0]; [1,-1].forEach(function(s,n){
        var o=p.tw[n], near=s===bs, w=p.w9||0, e=p.yaw+s*PI/2, b9=.05*Math.sin(celebr*6.4+i*1.7);
        /* a los lados: un brazo por los hombros del goleador y el otro arriba; detrás: una mano en su espalda y la otra arriba */
        if(near){p.upa[n]=0; if(i<2) onBody(c,hy+PI-g*.55,1.455,o); else onBody(c,hy+PI-g*.5,1.27,o);}
        else {var ou=mix(.2,.27,U4), of=mix(.27,.12,U4); p.upa[n]=sm(.25,.8,U4); o.set(p.x+Math.sin(e)*ou+Math.sin(p.yaw)*of,mix(1.15,1.93+b9,U4)*p.h,p.z+Math.cos(e)*ou+Math.cos(p.yaw)*of);}
      });
    });
    /* el goleador rodea a cada uno por la espalda según llega; antes espera con los brazos abiertos y algo atrás */
    [1,0].forEach(function(i,n){var p=H[i], s=n?-1:1, w=sm(0,1,p.w9||0), q=Math.hypot(p.x-c.x,p.z-c.z), e=c.yaw+s*mix(1.32,1.98,sm(2.2,.8,q)); onBody(p,hy+PI+s*.25,1.17,c.tw[n]); vo.set(c.x+Math.sin(e)*.6,mix(1.4,1.25,sm(2.2,.8,q)),c.z+Math.cos(e)*.6); c.tw[n].lerp(vo,1-w);});
  }
  /* cuándo va el pie al balón: al golpear, al controlar y en cada toque de la conducción */
  function beat(p){var u=p.ph/(2*PI)-.41; return u-Math.floor(u);}
  function feet(dt,by){
    pak.forEach(function(p,i){
      var w=0, k=30; if(C.goal==null){
        if((p.act==="kick"||p.act==="pass")&&p.at<.5){var at=p.at+dt; w=sm(.15,.25,at)*(1-sm(.255,.33,at)); if(at>.262) p.fw=Math.min(p.fw,w); k=0; if(ball.mode==="carry"||at<.25){p.ft.x=ball.x; p.ft.z=ball.z; p.ft.y=ball.y;}}
        else if(p===by&&!p.so){var q=beat(p), v=Math.hypot(p.vx,p.vz); w=sm(1,2.2,v)*(q>.5?sm(.84,.97,q):1-sm(.0,.08,q)); p.ft.x=ball.x; p.ft.z=ball.z; p.ft.y=ball.y; k=0;}
        else {var e=C.ev[C.i]; if(e&&e.s.k==="pass"&&e.s.p===i&&!e.s.head&&ball.mode==="fly"&&e.b-T<.3){w=sm(.3,.03,e.b-T); k=0; p.ft.x=e.s.to[0]*C.d; p.ft.z=e.s.to[1]*C.d; p.ft.y=.125;}}
      }
      if(k===0&&w>p.fw) p.fw=Math.min(w,p.fw+dt*13); else p.fw+=(w-p.fw)*Math.min(1,dt*13);
    });
  }
  var ax3=new THREE.Vector3(), rq=new THREE.Quaternion();
  function stepBall(dt,by){
    var ox=ball.x, oz=ball.z, d=C.d;
    if(ball.mode==="carry"&&by){
      var v=Math.hypot(by.vx,by.vz)||1, fx=v>.5?by.vx/v:Math.sin(by.yaw), fz=v>.5?by.vz/v:Math.cos(by.yaw), q=beat(by), hit=by.act==="kick"||by.act==="pass", A=by.so||hit?0:clamp(.105*v-.08,0,.62), a0=by.so?.6:hit?.42:.42+.035*Math.min(v,6);
      C.psh=(C.psh||0)+(A-(C.psh||0))*Math.min(1,dt*7); C.cw=C.cb===by?Math.min(1,(C.cw||0)+dt*3):0; C.cb=by;
      var a=a0+C.psh*Math.sin(PI*Math.pow(q,.62)), sd9=by.so?0:.1, kk=Math.min(1,dt*mix(9,26,C.cw));
      ball.x+=by.vx*dt; ball.z+=by.vz*dt; ball.x+=(by.x+fx*a-fz*sd9-ball.x)*kk; ball.z+=(by.z+fz*a+fx*sd9-ball.z)*kk; ball.y+=(.125-ball.y)*kk;
    } else if(ball.mode==="fly"){
      var f=ball.f; f.t+=dt; var u=Math.min(1,f.t/f.d), e=f.h>.5||C.shot?u:u*(1.34-.34*u), L=Math.hypot(f.x1-f.x0,f.z1-f.z0)||1, cv=f.c*4*u*(1-u);
      ball.x=mix(f.x0,f.x1,e)-(f.z1-f.z0)/L*cv; ball.z=mix(f.z0,f.z1,e)+(f.x1-f.x0)/L*cv; ball.y=Math.max(.125,mix(f.y0,f.y1,u)+4*f.h*u*(1-u));
      if(u>=1&&C.shot&&C.goal==null) goalScored();
    } else if(ball.mode==="net"){
      ball.vy-=9.8*dt; ball.x+=ball.vx*dt; ball.y+=ball.vy*dt; ball.z+=ball.vz*dt;
      /* la red frena el balón: cede, se tensa y lo devuelve casi sin fuerza */
      var dp=ball.x*d-54.36; if(dp>0){ if(!C.nh){C.nh=1; shakeNets(d,ball.vx*d);} var vd=ball.vx*d; vd+=(-120*dp-(vd>0?3:12)*vd)*dt; ball.vx=vd*d; var gr=Math.exp(-dt*5); ball.vz*=gr; ball.vy*=gr; }
      if(ball.y<.125){ball.y=.125; ball.vy*=-.45; ball.vx*=.8; ball.vz*=.8;} var g=Math.exp(-dt*.8); ball.vx*=g; ball.vz*=g; ball.z=clamp(ball.z,-3.4,3.4);
    }
    var mx=ball.x-ox, mz=ball.z-oz, l=Math.hypot(mx,mz); if(l>1e-5){ax3.set(mz/l,0,-mx/l); rq.setFromAxisAngle(ax3,Math.min(l/.125,.6)); ballM.quaternion.premultiply(rq);}
    ballM.position.set(ball.x,ball.y+.045,ball.z);
  }

  /* ================= EXCEL NO RESPONDE ================= */
  function hsh(n){n=Math.sin(n*127.1)*43758.5453; return n-Math.floor(n);}
  function startFreeze(){xls.forEach(function(p){p.frozen=true; p.vx=p.vz=0;});}
  /* se quedan clavados a media zancada; de vez en cuando la imagen da un tirón de pocos centímetros */
  function stepFreeze(){
    if(!C.fz) return; var t=T-C.pl.freeze;
    xls.forEach(function(p,i){
      p.u.f.value=sm(0,.35,t-i*.03);
      var b=Math.floor(now*.55+i*.37), f=now*.55+i*.37-b, a=.1+.7*hsh(b*3.3+i*17), on=f>a&&f<a+.07;
      p.u.g.value=on?.11:0; p.u.s.value=(Math.floor(now*16)+i*31)%97*.37;
    });
  }

  /* ================= CÁMARA ================= */
  var camS={init:false,x:0,y:0,z:0,lx:0,ly:0,lz:0,f:30,kind:""}, look=new THREE.Vector3();
  function shot(kind,o,dt,kp,kl){
    if(!camS.init||camS.kind!==kind){camS.init=true; camS.kind=kind; camS.x=o[0];camS.y=o[1];camS.z=o[2];camS.lx=o[3];camS.ly=o[4];camS.lz=o[5];camS.f=o[6];}
    var a=1-Math.exp(-dt*(kp||2.5)), b=1-Math.exp(-dt*(kl||4)); camS.x+=(o[0]-camS.x)*a; camS.y+=(o[1]-camS.y)*a; camS.z+=(o[2]-camS.z)*a; camS.lx+=(o[3]-camS.lx)*b; camS.ly+=(o[4]-camS.ly)*b; camS.lz+=(o[5]-camS.lz)*b; camS.f+=(o[6]-camS.f)*a;
    cam.position.set(camS.x,camS.y,camS.z); look.set(camS.lx,camS.ly,camS.lz); cam.lookAt(look);
    var f=cam.aspect<1?2*Math.atan(Math.tan(camS.f*PI/360)*Math.min(1.7,1.15/cam.aspect))*180/PI:camS.f; if(Math.abs(cam.fov-f)>.01){cam.fov=f; cam.updateProjectionMatrix();}
  }
  function curl(dt){var d=C.d, n=cam.aspect<1; shot("curl",[d*(n?40.5:42.6),1.9,1.1*d,d*52.5,1.42,1.75*d,n?46:37],dt,2,4);}
  /* reloj de cada celebración: hasta cuándo el festejo, el rival, la repetición y el marcador */
  var REEL={pele:[7.1,9.3,0,10.7],topo:[6.4,0,9.8,11.2],knees:[5.6,7.7,0,9.1]};
  function rival(dt){
    var d=C.d, v=C.rv; if(!v){ /* el corte de cámara tapa la recolocación */
      var fr=xls.filter(function(p,i){return i&&p.act!=="slide";}); v=C.rv=[fr[(ph*3+1)%fr.length],fr[(ph*3+4)%fr.length],fr[(ph*3+6)%fr.length]];
      [[27,-13,-1,.8],[29.3,-16.2,-1,.8],[25.2,-17.4,-1,.8]].forEach(function(q,i){var p=v[i]; p.x=q[0]*d; p.z=q[1]; p.rw9=q; p.yaw=q[2]*d*PI/2; p.yv=0; p.vx=q[2]*d*q[3]; p.vz=0; p.sp=q[3]; p.ss=0; p.S=null; p.lq=null; p.sad=null; p.hd=0; p.joy=0; p.do([ph?"despair":"hips","shame","down"][i]); p.at=1; if(REACH[p.act]){p.ik=1; p.ikn=p.act;} p.gut=1;});
      C.rt=celebr;
    }
    v.forEach(function(p,i){var q=p.rw9; p.go(p.x+q[2]*d*6,p.z+(i?0:.9),dt,q[3],null,4); p.face(p.x+q[2]*d*5,p.z+(i?0:1.6),dt); });
  }
  /* ---- repetición: se guarda el último tramo de la jugada, hueso a hueso ---- */
  var tape=[], TB=17, tq=new THREE.Quaternion(), tag=null;
  function record(){
    if(C.pl.cel!=="topo"||C.goal!=null&&celebr>1.1) return; var t=now, L=tape[tape.length-1]; if(L&&t-L.t<1/32) return; while(tape.length&&t-tape[0].t>3.6) tape.shift();
    var a=new Float32Array(all.length*(TB*4+13)), n=0; all.forEach(function(p){var m=p.mesh; a[n++]=m.position.x; a[n++]=m.position.y; a[n++]=m.position.z; a[n++]=m.rotation.y; for(var i=0;i<TB;i++){var q=p.b[i].quaternion; a[n++]=q.x;a[n++]=q.y;a[n++]=q.z;a[n++]=q.w;} [0,5,8].forEach(function(i){var o=p.b[i].position; a[n++]=o.x;a[n++]=o.y;a[n++]=o.z;});});
    tape.push({t:t,a:a,b:[ball.x,ball.y,ball.z,ball.vx],m:ball.mode});
  }
  function replay(dt){
    if(!C.rp){C.rp={t:0,a:tape[0].t+.55,bx:ball.x,by:ball.y,bz:ball.z}; tag.classList.add("on");}
    var R9=C.rp; R9.t+=dt; var e=tape[tape.length-1].t, t=Math.min(e-.01,R9.a+R9.t*.82), i=0; while(i<tape.length-2&&tape[i+1].t<=t) i++; var A9=tape[i], B9=tape[i+1], f=clamp((t-A9.t)/(B9.t-A9.t),0,1), n=0, a=A9.a, b=B9.a;
    all.forEach(function(p){var m=p.mesh; m.position.set(mix(a[n],b[n],f),mix(a[n+1],b[n+1],f),mix(a[n+2],b[n+2],f)); m.rotation.y=a[n+3]+angDiff(a[n+3],b[n+3])*f; n+=4;
      for(var i=0;i<TB;i++){p.b[i].quaternion.set(a[n],a[n+1],a[n+2],a[n+3]).slerp(tq.set(b[n],b[n+1],b[n+2],b[n+3]),f); n+=4;} [0,5,8].forEach(function(i){p.b[i].position.set(mix(a[n],b[n],f),mix(a[n+1],b[n+1],f),mix(a[n+2],b[n+2],f)); n+=3;});
      m.updateMatrixWorld(true); mB.copy(m.matrixWorld).invert(); var L=p.u.l.value; [11,12,14,15].forEach(function(k,j){L[j].setFromMatrixPosition(p.b[k].matrixWorld).applyMatrix4(mB);}); p.x=m.position.x; p.z=m.position.z;});
    var ox=ball.x; ball.x=mix(A9.b[0],B9.b[0],f); ball.y=mix(A9.b[1],B9.b[1],f); ball.z=mix(A9.b[2],B9.b[2],f); ball.vx=B9.b[3]; ballM.position.set(ball.x,ball.y+.045,ball.z); ballM.rotation.z-=(ball.x-ox)/.125*.5;
    var d=C.d, k=sm(.2,2.6,R9.t); shot("replay",[d*mix(40.5,42.2,k),mix(1.15,1.35,k),mix(-8.6,-6.8,k),mix(ball.x,d*47.6,.72),mix(Math.min(ball.y,2.4),1.5,.55),mix(ball.z,1.6,.7),cam.aspect<1?46:mix(37,31,k)],dt,3,5);
  }
  function direct(dt){
    var d=C.d, bx=ball.x, bz=ball.z, X=bx*d;
    if(C.goal!=null){
      var g=celebr, hold=ph===3?1.05:ph?1.25:.8;
      if(close3()){curl(dt); return;} if(ph<3&&g<=hold){var zs=ball.f.z1>0?1:-1; shot("net",[d*48.6,ball.f.y1<1?3.7:1.75,ball.f.z1-zs*4.6,d*54.1,.4+.3*ball.f.y1,ball.f.z1-zs*.7,cam.aspect<1?46:40],dt,2,3); return;}
      if(g>hold){
        if(ph===3&&g<5.1){var zi=sm(1.9,3.3,g), qz=C.sc; shot("sleep",[d*mix(46.1,47.5,zi),1.6,mix(2.1,2.5,zi),mix(d*50.6,qz.x+d*.1,zi),mix(1.3,1.4,zi),mix(.25,qz.z-.1,zi),(cam.aspect<1?40:34)-7*zi],dt,2.2,3); return;}
        if(ph===3&&g<8){shot("board",[d*26,15,12,d*74,31.4,0,cam.aspect<1?30:24],dt); return;}
        if(ph===3){partyCam(dt); return;}
        var RL=REEL[C.pl.cel];
        if(ph<3&&g>RL[0]){
          if(RL[1]&&g<RL[1]&&C.rv){var v0=C.rv[0], rk=sm(0,2.1,celebr-C.rt); shot("rival",[v0.x-d*mix(1.5,2.1,rk),1.5,v0.z+3.7,v0.x-d*.22,1.4,v0.z,cam.aspect<1?34:mix(27,24,rk)],dt,6,8); return;}
          shot("board",[d*26,15,12,d*74,31.4,0,cam.aspect<1?30:24],dt); if(!cutBoard){cutBoard=true; drawBoard(true);} return;}
        if(C.hug&&g>2.7){var hq=C.sc, sg=Math.sin(C.hy)>0?-1:1, zz9=sm(3.2,4.8,g), ca=C.hy+sg*mix(.5,.12,sm(3.4,7,g)); /* teleobjetivo de cintura para arriba, de cara al goleador */
          shot("hug",[hq.x+Math.sin(ca)*6.4,1.72,clamp(hq.z+Math.cos(ca)*6.4,-42,42),hq.x,mix(1.18,1.4,zz9),hq.z,cam.aspect<1?mix(36,30,zz9):mix(23,18.5,zz9)],dt,3.2,6); return;}
        if(C.pl.cel==="topo"&&g<2.15){var rq9=C.sc, rv=Math.hypot(rq9.vx,rq9.vz)||1, ux=rq9.vx/rv, uz=rq9.vz/rv; shot("chase",[rq9.x-ux*3.1+uz*.8,.95,rq9.z-uz*3.1-ux*.8,rq9.x+ux*1.2,1.5,rq9.z+uz*1.2,cam.aspect<1?46:40],dt,7,9); return;}
        /* cámara baja que corre delante del goleador; el topo y las rodillas, de cerca */
        var q=C.sc, sx=clamp(q.x,-46,46), n1=cam.aspect<1, tp=C.pl.cel==="topo", pj=C.pl.cel==="pele", kk9=C.pl.cel==="knees"&&C.cel?sm(0,1.1,q.at):0;
        if(tp){var tz9=sm(2.4,5.4,g); shot("close",[sx+d*.7,1.5,Math.min(q.z+4.6,42),q.x,mix(1.32,1.44,tz9),q.z,n1?mix(36,30,tz9):mix(31,22,tz9)],dt,1.8,7); return;}
        if(pj){shot("close",[sx+d*1.5,.8,Math.min(q.z+4.9,42),q.x,1.42,q.z,n1?46:38],dt,4.5,8); return;}
        shot("close",[sx+d*mix(1.7,1.2,kk9),mix(.75,.95,kk9),Math.min(q.z+mix(4.4,4.1,kk9),42),q.x,mix(1.25,.92,kk9),q.z,n1?44:mix(38,31,kk9)],dt,4.5,7); return;
      }
    }
    if(close3()){curl(dt); return;}
    var kd="tv"; C.pl.cuts.forEach(function(c){if(C.i>=c[0]) kd=c[1];});
    if(kd==="lat"){ /* a ras de césped, al lado de quien toca el balón */
      var ev=C.ev[C.i], who=ev?ev.s.p!=null?pak[ev.s.p]:C.by!=null?pak[C.by]:null:null, fw=sm(0,1,ev&&ev.s.k==="pass"?(T-ev.a)/(ev.b-ev.a):1), n2=cam.aspect<1; if(who){C.lt=who;} who=C.lt||pak[pl0()]; var tx=mix(bx,who.x,.45*fw+.1), tz=mix(bz,who.z,.45*fw+.1);
      shot("lat",[tx-d*1.6,.85,Math.min(tz+7.2,41.5),tx+d*.5,.95,tz,n2?44:C.shot?40:33],dt,3.4,6);}
    else if(kd==="tv") shot("tv",[bx*.8,11.5,44,bx+d*2.2,1,bz*.9-1,cam.aspect<1?24:mix(19,16,sm(18,46,X))],dt,2.4,4.2);
    else if(kd==="end") shot("end",[d*40,5.2,-d*21,bx*.35+d*31,1.6,bz*.55,38],dt,2,4);
    else if(kd==="back"){var sh=C.shot?1:0; shot("back",[sh?camS.x:bx-d*8.5,2.5,sh?camS.z:bz-d*3.2,sh?mix(bx,d*52,.4):d*46,sh?1.6:1.1,bz*.7,sh?32:40],dt,2.6,4);}
    else shot("follow",[bx-d*5,1.35,bz*.6+3.1,bx+d*2.6,1.05,bz,42],dt,2.8,4.5);
  }

  /* ================= MARCADORES ================= */
  var happy=new Image(); happy.src="/site/rollo/happy.webp";
  function drawBoard(final){
    A.board(function(x,W,H,right){
      x.textAlign="center"; x.textBaseline="middle"; var F=function(p){return "900 "+Math.round(p)+"px Figtree, Arial, sans-serif";};
      if(mode==="count"){x.fillStyle="#0A0612"; x.fillRect(0,0,W,H); x.fillStyle=A.accent; x.font=F(H*.86); x.fillText(String(Math.max(0,Math.min(n0,Math.ceil(wait-now)))),W/2,H*.54); return;}
      if(mode==="final"){
        x.fillStyle="#9810FA"; x.fillRect(0,0,W,H); if(happy.complete&&happy.naturalWidth) x.drawImage(happy,W*.02,H*.06,H*.88,H*.88);
        x.fillStyle="#fff"; x.font=F(84); x.fillText("GAME OVER,",W*.66,H*.33); x.fillStyle=A.accent; x.font=F(118); x.fillText("EXCEL!",W*.66,H*.65); return;}
      x.fillStyle="#0A0612"; x.fillRect(0,0,W,H); x.fillStyle="#9810FA"; x.fillRect(0,0,W/2,H*.3); x.fillStyle="#17653B"; x.fillRect(W/2,0,W/2,H*.3);
      x.fillStyle="#fff"; x.font=F(76); x.fillText("PAKTUM",W*.25,H*.165); x.fillText("EXCEL",W*.75,H*.165);
      x.fillStyle=A.accent; x.font=F(230); x.fillText(String(score),W*.25,H*.64);
      var e=TX.err[score], s=e.length>1?(e.length>8?92:118):230; x.fillStyle=e.length>1?"#FF6B6B":"#fff"; x.font=F(s); if(e.length>8&&e.indexOf(" ")>0){var w=e.split(" "); x.fillText(w[0],W*.75,H*.53); x.fillText(w.slice(1).join(" "),W*.75,H*.76);} else x.fillText(e,W*.75,H*.64,W*.47);
    });
  }

  /* ================= INTERFAZ ================= */
  /* triángulo del jugador activo, placa con dorsal y nombre, y radar, como en las consolas de 2006 */
  var NAMES=["Lipe","Elias","","Jonas","Alexandre","Lucía","Robin","Jens","Maxim","Patrick",""], NUM=[1,3,4,5,2,6,8,10,11,9,7], cur=null, plate=null, radar=null, rx=null, plT="", rT=0;
  function makePes(){
    var g=new THREE.ConeGeometry(.2,.34,4), m=new THREE.MeshBasicMaterial({color:0xFFD23F,toneMapped:false}); g.rotateX(PI); cur=new THREE.Mesh(g,m); cur.visible=false; root.add(cur); trash.push(g,m);
    plate=el("mt-pl"); plate.setAttribute("aria-hidden","true");
    if(!mobile){radar=el("mt-rd","","canvas"); radar.width=300; radar.height=196; radar.setAttribute("aria-hidden","true"); rx=radar.getContext("2d");}
  }
  function stepPes(dt){
    if(!cur) makePes(); var k=camS.kind, play9=C.goal==null&&mode==="play", live=play9&&(k==="tv"||k==="back"||k==="end"), i=null, bd9=1.25; pak.forEach(function(q,n){var d9=Math.hypot(q.x-ball.x,q.z-ball.z); if(n===C.by) d9-=.5; if(d9<bd9&&ball.y<2.1){bd9=d9; i=n;}}); if(i!=null&&i!==C.lastBy&&C.by!=null&&C.by!==i) i=C.by; var has=i!=null; if(has) C.lastBy=i; else i=C.lastBy;
    var p=i!=null?pak[i]:null; cur.visible=play9&&has; if(cur.visible){cur.scale.setScalar(clamp(cam.position.distanceTo(p.mesh.position)*cam.fov/760,.4,1.15));cur.position.set(p.x,2.18*p.h+.06*Math.sin(now*6),p.z); cur.rotation.y=now*2.6;}
    var RL=REEL[C.pl.cel], won=C.goal!=null&&ph<3&&celebr>2.3&&celebr<RL[0]-.3||ph===3&&C.goal!=null&&celebr>1.3&&celebr<4.8, j=won?pak.indexOf(C.sc):i, t=(live||won)&&j>=0&&j!=null?j+"|"+won:"";
    if(t!==plT){plT=t; if(t){plate.innerHTML="<b>"+NUM[j]+"</b><span></span>"+(won?"<i>"+C.pl.min+"’</i>":""); plate.children[1].textContent=NAMES[j]||"Paktum"; } plate.classList.toggle("on",!!t); plate.classList.toggle("g",won);}
    if(radar){radar.classList.toggle("on",live); if(live&&(rT-=dt)<=0){rT=.05; var W=300,H=196,f=function(x,z){return [W/2+x/52.5*(W/2-12),H/2+z/34*(H/2-12)];}; rx.clearRect(0,0,W,H); rx.strokeStyle="rgba(255,255,255,.55)"; rx.lineWidth=2; rx.strokeRect(12,12,W-24,H-24); rx.beginPath(); rx.moveTo(W/2,12); rx.lineTo(W/2,H-12); rx.stroke(); rx.beginPath(); rx.arc(W/2,H/2,24,0,7); rx.stroke(); rx.strokeRect(12,H/2-44,38,88); rx.strokeRect(W-50,H/2-44,38,88);
      [[xls,"#7FE0A8"],[pak,"#FFD23F"]].forEach(function(T9){T9[0].forEach(function(q,n){var a=f(q.x,q.z); rx.fillStyle=T9[1]; rx.beginPath(); rx.arc(a[0],a[1],T9[0]===pak&&n===i?8:6,0,7); rx.fill();});}); var b=f(ball.x,ball.z); rx.fillStyle="#fff"; rx.beginPath(); rx.arc(b[0],b[1],4.5,0,7); rx.fill();}}
  }
  /* texturas de una en una y, después, cada pieza se dibuja una vez bajo el césped: así la tarjeta gráfica ya la tiene lista */
  yield; DET=yield* makeDet(); while(jobs.length){yield; jobs.shift()();}
  root.position.y=-60; root.visible=true; var KID=root.children.slice(), VIS=KID.map(function(q){return q.visible;}); KID.forEach(function(q){q.visible=false;});
  for(i=0;i<KID.length;i++){KID[i].visible=true; yield; KID[i].visible=false;}
  root.visible=false; yield "listo";
  root.position.y=0; root.visible=true; KID.forEach(function(q,n){q.visible=VIS[n];}); root.updateMatrixWorld(true); wait=A.wait||10;

  var css=document.getElementById("match-css"); if(!css){css=document.createElement("style"); css.id="match-css"; css.textContent=
    ".stage .stage-copy,.stage .hint,.stage .scroll-cue{transition:opacity .5s}.stage.match .stage-copy,.stage.match .hint,.stage.match .scroll-cue,.stage.match .stage-scrim{opacity:0!important;visibility:hidden;animation:none!important}"+(mobile?"":".stage.match canvas{filter:none}")+".stage.match .stage-copy *{pointer-events:none!important}"+
    ".mt-hud{position:absolute;left:max(18px,calc(50% - 574px));top:18px;display:flex;align-items:stretch;font-weight:900;font-size:17px;line-height:1;color:#fff;border-radius:12px;overflow:hidden;box-shadow:0 6px 24px rgba(10,6,18,.45);opacity:0;transition:opacity .4s}.mt-hud.on{opacity:1}.mt-hud span{display:grid;place-items:center;padding:11px 13px}.mt-hud .p{background:#9810FA}.mt-hud .s{background:#0A0612;color:var(--accent-fill)}.mt-hud .x{background:#17653B}.mt-hud .m{background:#F4F2EE;color:#141414;font-weight:700}.mt-hud .e{color:#FF8A8A}"+
    ".mt-big{position:absolute;inset:auto 0 11%;text-align:center;font-weight:900;font-style:italic;letter-spacing:-.04em;font-size:clamp(56px,11vw,150px);line-height:1;color:var(--accent-fill);text-shadow:0 4px 0 #9A7400,0 10px 40px rgba(10,6,18,.7);opacity:0;transform:scale(.6);pointer-events:none}.mt-big.on{animation:mtb 1.9s cubic-bezier(.2,1.3,.3,1) both}@keyframes mtb{0%{opacity:0;transform:scale(.5)}14%{opacity:1;transform:scale(1)}80%{opacity:1;transform:scale(1.03)}100%{opacity:0;transform:scale(1.08)}}"+
    ".mt-fz{position:absolute;left:50%;top:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;background:#F4F2EE;color:#141414;font-weight:600;font-size:15px;padding:11px 16px;border-radius:10px;box-shadow:0 8px 30px rgba(10,6,18,.5);opacity:0;transition:opacity .3s}.mt-fz.on{opacity:1}.mt-fz i{width:16px;height:16px;border-radius:50%;border:3px solid #C9D9CF;border-top-color:#17653B;animation:mts .9s linear infinite}@keyframes mts{to{transform:rotate(1turn)}}"+
    ".mt-x{position:absolute;right:max(18px,calc(50% - 574px));top:16px;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.25);background:rgba(10,6,18,.6);color:#fff;display:grid;place-items:center;cursor:pointer;z-index:3}.mt-x:hover{background:rgba(10,6,18,.9)}.mt-x svg{width:20px;height:20px}"+
    ".mt-tag{position:absolute;left:max(18px,calc(50% - 574px));bottom:7%;display:flex;align-items:center;gap:9px;font-weight:900;font-size:17px;line-height:1;color:#fff;background:rgba(10,6,18,.72);padding:11px 14px;border-radius:10px;opacity:0;transition:opacity .2s}.mt-tag.on{opacity:1}.mt-tag i{width:11px;height:11px;border-radius:50%;background:var(--accent-fill);animation:mtr 1s steps(2) infinite}@keyframes mtr{50%{opacity:.2}}"+
    ".mt-wipe{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:2;visibility:hidden}.mt-wipe.on{visibility:visible}.mt-wipe b{position:absolute;top:-5%;bottom:-5%;left:-30%;width:160%;background:linear-gradient(90deg,#FFD230 0 3%,#9810FA 3% 97%,#FFD230 97%);transform:translateX(-115%) skewX(-16deg)}.mt-wipe.on b{animation:mtw .62s cubic-bezier(.45,.05,.55,.95) both}@keyframes mtw{to{transform:translateX(115%) skewX(-16deg)}}"+
    ".mt-pl{position:absolute;left:max(18px,calc(50% - 574px));bottom:calc(max(0px,100% - 100svh + 72px) + 18px);display:flex;align-items:stretch;font-weight:800;font-size:18px;line-height:1;color:#fff;background:rgba(10,6,18,.78);border-radius:10px;overflow:hidden;opacity:0;transition:opacity .2s;pointer-events:none}.mt-pl.on{opacity:1}.mt-pl b{background:var(--accent-fill);color:#141414;padding:11px 12px;min-width:20px;text-align:center}.mt-pl span{padding:11px 16px 11px 13px}.mt-pl i{font-style:normal;color:var(--accent-fill);padding:11px 14px 11px 0}.mt-pl.g{font-size:24px}.mt-rd{position:absolute;left:50%;bottom:calc(max(0px,100% - 100svh + 72px) + 18px);width:150px;height:98px;transform:translateX(-50%);background:rgba(10,6,18,.5);border-radius:8px;opacity:0;transition:opacity .2s;pointer-events:none}.mt-rd.on{opacity:1}"+
    ".mt-fade{position:absolute;inset:0;background:#07040D;opacity:0;transition:opacity 1.1s ease;pointer-events:none;z-index:4}.mt-fade.on{opacity:1}"+
    ".mt-card{position:absolute;left:50%;bottom:7%;transform:translate(-50%,24px);width:min(440px,calc(100% - 32px));box-sizing:border-box;background:#1D0F3A;border:1px solid rgba(198,123,255,.35);border-radius:22px;padding:24px 26px 26px;text-align:center;color:#F4F2EE;box-shadow:0 20px 60px rgba(10,6,18,.65);opacity:0;transition:opacity .5s,transform .5s cubic-bezier(.2,1.2,.3,1);z-index:3}.mt-card.on{opacity:1;transform:translate(-50%,0)}.mt-card b{padding:0 24px;display:block;font-size:25px;font-weight:900;letter-spacing:-.02em;line-height:1.1;margin-bottom:8px}.mt-card p{margin:0 auto 18px;font-size:16.5px;line-height:1.45;color:#CFC6DC;max-width:32ch}.mt-card .mt-c{position:absolute;right:8px;top:8px;width:44px;height:44px;border:0;background:none;color:#CFC6DC;cursor:pointer;display:grid;place-items:center}.mt-card .mt-c svg{width:18px;height:18px}"+
    "@media (max-width:760px){.mt-pl{left:14px;font-size:14px}.mt-pl.g{font-size:17px}.mt-hud{font-size:12.5px;top:14px;left:14px;max-width:calc(100% - 84px)}.mt-hud span{padding:10px 7px;white-space:nowrap}.mt-x{right:14px;top:10px}.mt-fz{top:66px;white-space:nowrap}}";
    document.head.appendChild(css);}
  var X='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  function el(c,h,t){var e=document.createElement(t||"div"); e.className=c; if(h) e.innerHTML=h; stage.appendChild(e); return e;}
  var hudE=el("mt-hud"), big=el("mt-big"), fz=el("mt-fz","<i></i><span></span>"), xb=el("mt-x",X,"button"), card=null;
  tag=el("mt-tag","<i></i><span></span>"); tag.lastChild.textContent=TX.rep; tag.setAttribute("aria-hidden","true"); var wp=el("mt-wipe","<b></b>"); wp.setAttribute("aria-hidden","true");
  function wipe(){wp.classList.remove("on"); void wp.offsetWidth; wp.classList.add("on"); setTimeout(function(){wp.classList.remove("on");},900);}
  hudE.setAttribute("aria-hidden","true"); big.setAttribute("aria-hidden","true"); fz.lastChild.textContent=TX.frozen; xb.type="button"; xb.setAttribute("aria-label",TX.close); xb.title=TX.close;
  function hud(goal){
    var e=TX.err[score]; hudE.innerHTML='<span class="p">PAKTUM</span><span class="s">'+score+'</span><span class="s'+(e.length>1?" e":"")+'">'+e+'</span><span class="x">EXCEL</span><span class="m">'+hudMin+"’</span>"; hudE.classList.add("on");
    fz.classList.toggle("on",!!(C&&C.fz&&C.goal==null));
    if(goal){big.textContent=TX.goal; big.classList.remove("on"); void big.offsetWidth; big.classList.add("on");}
  }
  function showCard(){
    card=el("mt-card",'<button class="mt-c" type="button">'+X+'</button><b></b><p></p><a class="btn btn-pri"></a>'); card.setAttribute("role","status");
    card.children[0].setAttribute("aria-label",TX.x); card.children[0].onclick=stop; card.children[1].textContent=TX.h; card.children[2].textContent=TX.p; card.children[3].textContent=TX.cta; card.children[3].href=TX.href;
    void card.offsetWidth; card.classList.add("on"); xb.style.display="none";
  }
  var fade=null, fadeT=0;
  function fadeOut(){fade=el("mt-fade"); void fade.offsetWidth; fade.classList.add("on"); fadeT=celebr+1.15;}
  function fadeIn(){var f=fade; stop(); f.classList.remove("on"); setTimeout(function(){f.remove();},1300);}
  function onKey(e){if(e.key==="Escape") stop();}
  xb.onclick=stop; window.addEventListener("keydown",onKey);

  var over=false;
  function stop(){
    if(over) return; over=true; window.removeEventListener("keydown",onKey);
    [hudE,big,fz,xb,card,tag,wp,plate,radar].forEach(function(e){if(e) e.remove();}); stage.classList.remove("match"); scene.remove(root); turfTone(false); trash.forEach(function(q){q.dispose();});
    all.forEach(function(p){p.mesh.skeleton.dispose();}); cam.fov=A.baseFov(); cam.updateProjectionMatrix(); A.done();
  }

  stage.classList.add("match"); C={d:-1,pl:PLAY[0],goal:null,wp:{},ev:[],i:-1};
  crowd.visible=false; all.forEach(function(p){p.mesh.visible=false;}); shI.visible=false; ballM.visible=false; drawBoard();
  var lastN=-1, y0=A.yaw||0, fast=cam.aspect<1&&wait<5; n0=Math.ceil(wait); if(fast) wait+=.7;
  function step(dt){
    if(over) return;
    now+=dt; crowdU.t.value+=dt;
    if(mode==="count"){
      work();
      var n=Math.min(Math.ceil(wait-now),n0); if(n!==lastN){lastN=n; drawBoard();}
      var e=sm(0,fast?1:Math.min(2.6,wait),now), yw=mix(y0,.93,e), pv=mix(A.pitch,.215,e), cp=Math.cos(pv); cam.position.copy(A.seat); look.set(A.seat.x-Math.sin(yw)*cp*10,A.seat.y+Math.sin(pv)*10,A.seat.z-Math.cos(yw)*cp*10); cam.lookAt(look);
      cam.fov=mix(A.baseFov(),cam.aspect<1?52:30,e); cam.updateProjectionMatrix(); A.setLights(Math.floor((1-.88*sm(0,2,now))*12)/12);
      if(now>=wait){work(true); mode="play"; crowd.visible=true; gr.visible=true; turfTone(true); all.forEach(function(p){p.mesh.visible=true;}); shI.visible=true; ballM.visible=true; A.setLights(1); A.flash(); crowdLift=.8; setPhase(0); drawBoard();}
      return;
    }
    if(C.goal!=null&&ph<3&&celebr<.6) dt*=.38;
    var RL=C.goal!=null&&ph<3?REEL[C.pl.cel]:null, rp=RL&&RL[2]&&celebr>RL[0]&&celebr<RL[2]&&tape.length>20;
    if(RL&&!C.wp9&&celebr>RL[0]-.28){C.wp9=1; wipe();} if(rp&&!C.wq9&&celebr>RL[2]-.28){C.wq9=1; wipe();}
    if(rp){celebr+=dt; replay(dt);}
    else {if(C.rp&&!C.rp.end){C.rp.end=1; tag.classList.remove("on"); all.forEach(function(p){p.lq=null; p.S=null;}); tape=[];} if(RL&&RL[1]&&celebr>RL[0]&&celebr<RL[1]) rival(dt); sim(dt); record(); direct(dt);}
    if(!rp){var low=mode==="play"&&(camS.kind==="lat"||camS.kind==="close"||camS.kind==="chase"), cx9=cam.position.x, cz9=cam.position.z; all.forEach(function(p){
      if(!low||p===C.lt||p===C.sc||p.dive){p.mesh.visible=true; return;} var ex=look.x-cx9, ez=look.z-cz9, L9=Math.hypot(ex,ez)||1, qx=p.x-cx9, qz=p.z-cz9, al=(qx*ex+qz*ez)/L9, sd=(qx*ez-qz*ex)/L9, w9=.62*al+.6; if(al>0&&al<Math.min(4.6,L9-.9)&&Math.abs(sd)<w9&&p!==pak[C.by]&&C.i>=0&&!(C.hug&&C.hug.indexOf(p)>=0)){var m9=(sd<0?-1:1)*5.5*dt*(1-al/5.2); p.x+=ez/L9*m9; p.z-=ex/L9*m9;}
      p.mesh.visible=Math.hypot(qx,qz)>1.5;});}
     shadows(); stepNets(dt); stepConfetti(dt); stepPes(dt);
    crowdLift=Math.max(mode==="final"?.75:.05,crowdLift-dt*.16); crowdU.j.value=crowdLift;
    if(C.goal!=null){
      if(ph<3&&celebr>REEL[C.pl.cel][3]) {pak.forEach(function(p){p.x0=null;}); xls[0].dive=null; setPhase(ph+1);}
      else if(ph===3&&mode==="play"&&celebr>1.2){mode="final"; confetti(); drawBoard(); xls.forEach(function(p){p.x0=null;});}
      else if(mode==="final"&&!card&&celebr>W0+WT[3]+4.6) showCard();
      if(card&&!fade&&celebr>W0+WT[3]+17&&!card.matches(":hover")&&!card.contains(document.activeElement)) fadeOut(); if(fade&&celebr>fadeT) fadeIn();
    }
  }
  return {step:step,stop:stop,info:function(){return {mode:mode,ph:ph,T:T,now:now,score:score,celebr:celebr,ball:[ball.x,ball.y,ball.z].map(function(v){return +v.toFixed(2);}),mode2:ball.mode};},_:{ref:ref,pak:pak,xls:xls,cam:cam,ball:ball,phase:function(){return C;}}};
};
