/* Estadio 3D inspirado en la arquitectura de un estadio cerrado de tres anillos con fachada de cojines ETFE:
   cuenco continuo de esquinas redondeadas, techo con apertura sobre el campo y focos integrados en el borde,
   asientos vacíos con mosaico PAKTUM, texturas procedurales y materiales PBR. Sin marcas de terceros. */
window.__arena=function(){
  var host=document.getElementById("stadium"), stage=document.getElementById("product"), tilt=document.getElementById("tilt"), skipBtn=document.getElementById("skip");
  function ready(){stage.classList.add("ready");}
  if(!host) return;
  function noGL(){host.classList.add("nogl");stage.classList.add("nogl");ready();}
  if(!window.THREE){noGL();return;}
  var renderer;
  try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"});}catch(e){noGL();return;}
  if(!renderer.getContext()){noGL();return;}
  /* sin GPU (render por software: SwiftShader, llvmpipe) el estadio 3D se come la CPU: mejor la versión estática */
  try{var gl=renderer.getContext(),dbg=gl.getExtension("WEBGL_debug_renderer_info"),gpu=dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):"";if(/swiftshader|llvmpipe|software|basic render/i.test(gpu)){renderer.dispose();noGL();return;}}catch(e){}
  var mobile=window.matchMedia("(max-width:760px)").matches;
  var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var SHADOWS=!mobile;
  var DPR=Math.min(window.devicePixelRatio||1,mobile?1.25:1.5); renderer.setPixelRatio(DPR);
  renderer.outputEncoding=THREE.sRGBEncoding;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=SHADOWS;
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate=false; renderer.shadowMap.needsUpdate=true; /* escena estática: la sombra se calcula una vez */
  host.appendChild(renderer.domElement);

  var css=function(v){return getComputedStyle(document.documentElement).getPropertyValue(v).trim();};
  var accent=css("--accent-fill")||"#FFD23F";
  var maxAniso=renderer.capabilities.getMaxAnisotropy();
  var Y=new THREE.Vector3(0,1,0);
  function lin(h){return new THREE.Color(h).convertSRGBToLinear();}
  var MARK=new Path2D("M157.94,140.91l-5.47-1.18V11.92c0-6.51-5.22-11.79-11.7-11.91,0,0,.02,0,.03,0-.04,0-.1,0-.18,0-.02,0-.05,0-.07,0H16.15C7.23,0,0,7.23,0,16.15h0c0,6.96,4.46,13.14,11.06,15.33l5.16,1.11v127.88c0,6.59,5.34,11.92,11.92,11.920h124.71c8.92,0,16.15-7.23,16.15-16.15h0c0-6.96-4.46-13.14-11.06-15.33ZM31.75,35.94l80,17.26s-1.97-39.74,16.96-39.74c5.74,0,11.83,6.61,11.83,17.19v102.82c0,1.9-1.75,3.31-3.61,2.91l-79.69-17.19s4.35,39.83-16.92,39.83c-5.83,0-12.18-6.53-12.18-17.28V38.85c0-1.9,1.75-3.31,3.61-2.91Z");

  /* ---------- texturas procedurales ---------- */
  function ctex(w,h,draw,o){
    o=o||{};
    var c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"),w,h);
    var t=new THREE.CanvasTexture(c); t.anisotropy=maxAniso;
    if(o.srgb!==false) t.encoding=THREE.sRGBEncoding;
    if(o.repeat){t.wrapS=t.wrapT=THREE.RepeatWrapping;}
    return t;
  }
  function grain(x,w,h,amt){var d=x.getImageData(0,0,w,h),p=d.data;for(var i=0;i<p.length;i+=4){var n=(Math.random()-.5)*amt;p[i]+=n;p[i+1]+=n*1.05;p[i+2]+=n*.9;}x.putImageData(d,0,0);}

  /* césped del campo con franjas de corte, grano, desgaste y líneas */
  var PW=mobile?1024:1536, PH=Math.round(PW*68/105), SX=PW/105;
  var pitchTex=ctex(PW,PH,function(x,w,h){
    for(var i=0;i<18;i++){x.fillStyle=i%2?"#16683A":"#1E8A55"; x.fillRect(Math.floor(i*w/18),0,Math.ceil(w/18)+1,h);}
    grain(x,w,h,22);
    for(var k=0;k<(mobile?6000:12000);k++){
      var gx=Math.random()*w, gy=Math.random()*h;
      x.strokeStyle=Math.random()<.5?"rgba(8,70,58,.22)":"rgba(111,214,154,.16)";
      x.lineWidth=1; x.beginPath(); x.moveTo(gx,gy); x.lineTo(gx+(Math.random()-.5)*3,gy-2-Math.random()*3); x.stroke();
    }
    function wear(cx,cy,rx,ry,c){var g=x.createRadialGradient(cx,cy,0,cx,cy,rx); g.addColorStop(0,c); g.addColorStop(1,"rgba(10,6,18,0)"); x.save(); x.translate(cx,cy); x.scale(1,ry/rx); x.translate(-cx,-cy); x.fillStyle=g; x.beginPath(); x.arc(cx,cy,rx,0,Math.PI*2); x.fill(); x.restore();}
    wear(3*SX,34*SX,9*SX,7*SX,"rgba(122,79,15,.32)"); wear(102*SX,34*SX,9*SX,7*SX,"rgba(122,79,15,.32)");
    wear(52.5*SX,34*SX,12*SX,9*SX,"rgba(94,68,3,.18)");
    x.save(); x.globalAlpha=.1; x.fillStyle="#fff"; var sc=(15*SX)/173; x.translate(52.5*SX-169*sc/2,34*SX-173*sc/2); x.scale(sc,sc); x.fill(MARK); x.restore();
    var L=function(m){return m*SX;};
    x.strokeStyle="rgba(244,242,238,.9)"; x.lineWidth=Math.max(2,0.12*SX); x.lineJoin="round";
    x.strokeRect(L(.06),L(.06),w-L(.12),h-L(.12));
    x.beginPath(); x.moveTo(L(52.5),0); x.lineTo(L(52.5),h); x.stroke();
    x.beginPath(); x.arc(L(52.5),L(34),L(9.15),0,Math.PI*2); x.stroke();
    [[0,1],[105,-1]].forEach(function(g){
      var gx=L(g[0]), s=g[1];
      x.strokeRect(Math.min(gx,gx+s*L(16.5)),L(34-20.16),L(16.5),L(40.32));
      x.strokeRect(Math.min(gx,gx+s*L(5.5)),L(34-9.16),L(5.5),L(18.32));
      var px=gx+s*L(11); x.beginPath(); x.arc(px,L(34),L(9.15),s>0?-0.927:Math.PI-0.927,s>0?0.927:Math.PI+0.927); x.stroke();
      x.fillStyle="rgba(244,242,238,.9)"; x.beginPath(); x.arc(px,L(34),L(.16),0,Math.PI*2); x.fill();
    });
    x.fillStyle="rgba(244,242,238,.9)"; x.beginPath(); x.arc(L(52.5),L(34),L(.2),0,Math.PI*2); x.fill();
    [[0,0,0],[105,0,Math.PI/2],[105,68,Math.PI],[0,68,-Math.PI/2]].forEach(function(c){x.beginPath(); x.arc(L(c[0]),L(c[1]),L(1),c[2],c[2]+Math.PI/2); x.stroke();});
  });
  var surroundTex=ctex(512,512,function(x,w,h){x.fillStyle="#16683A";x.fillRect(0,0,w,h);for(var i=0;i<2;i++){x.fillStyle="rgba(255,255,255,.035)";x.fillRect(i*256,0,128,h);}grain(x,w,h,26);},{repeat:true});
  var concreteTex=ctex(512,512,function(x,w,h){
    x.fillStyle="#8A8398"; x.fillRect(0,0,w,h); grain(x,w,h,34);
    for(var i=0;i<60;i++){x.fillStyle="rgba(40,36,44,"+(Math.random()*.06)+")"; x.beginPath(); x.ellipse(Math.random()*w,Math.random()*h,10+Math.random()*60,4+Math.random()*20,Math.random()*3,0,Math.PI*2); x.fill();}
    x.fillStyle="rgba(10,6,18,.18)"; x.fillRect(0,0,w,3);
  },{repeat:true});
  var etfeDraw=function(emis){return function(x,w,h){
    x.fillStyle=emis?"#000":"#16101E"; x.fillRect(0,0,w,h);
    function dia(cx,cy){
      var g=x.createRadialGradient(cx-w*.08,cy-h*.12,4,cx,cy,w*.5);
      if(emis){g.addColorStop(0,"#ffffff");g.addColorStop(.55,"#B4ADBF");g.addColorStop(1,"#2A2233");}
      else{g.addColorStop(0,"#EEE9F4");g.addColorStop(.6,"#D6CDE2");g.addColorStop(1,"#8A8398");}
      x.fillStyle=g; x.beginPath(); x.moveTo(cx,cy-h/2+5); x.lineTo(cx+w/2-5,cy); x.lineTo(cx,cy+h/2-5); x.lineTo(cx-w/2+5,cy); x.closePath(); x.fill();
      if(!emis){x.strokeStyle="rgba(255,255,255,.35)"; x.lineWidth=2; x.beginPath(); x.moveTo(cx-w*.18,cy-h*.2); x.quadraticCurveTo(cx,cy-h*.32,cx+w*.16,cy-h*.18); x.stroke();}
    }
    dia(w/2,h/2); dia(0,0); dia(w,0); dia(0,h); dia(w,h);
  };};
  var etfeTex=ctex(256,256,etfeDraw(false),{repeat:true});
  var etfeEmis=ctex(256,256,etfeDraw(true),{repeat:true});
  var roofTex=ctex(512,512,function(x,w,h){
    x.fillStyle="#B9AFC6"; x.fillRect(0,0,w,h);
    for(var j=0;j<4;j++){var g=x.createLinearGradient(0,j*128,0,j*128+128); g.addColorStop(0,"#D6CDE2"); g.addColorStop(1,"#B4ADBF"); x.fillStyle=g; x.fillRect(0,j*128+3,w,122);}
    grain(x,w,h,14);
    x.fillStyle="#2A2233"; for(var i=0;i<4;i++) x.fillRect(i*128,0,10,h);
    x.strokeStyle="rgba(42,34,51,.55)"; x.lineWidth=2; for(i=0;i<4;i++){x.beginPath();x.moveTo(i*128+10,0);x.lineTo(i*128+128,h);x.moveTo(i*128+128,0);x.lineTo(i*128+10,h);x.stroke();}
  },{repeat:true});
  var roofTopTex=ctex(256,256,function(x,w,h){x.fillStyle="#D6CDE2";x.fillRect(0,0,w,h);grain(x,w,h,12);x.fillStyle="#8A8398";x.fillRect(0,0,w,4);x.fillRect(0,0,4,h);},{repeat:true});
  var glassDraw=function(emis){return function(x,w,h){
    x.fillStyle=emis?"#000":"#2A2233"; x.fillRect(0,0,w,h);
    if(!emis){var g=x.createLinearGradient(0,0,0,h); g.addColorStop(0,"rgba(185,175,198,.35)"); g.addColorStop(1,"rgba(10,6,18,0)"); x.fillStyle=g; x.fillRect(0,0,w,h);}
    for(var i=0;i<16;i++){ if(Math.random()<.7){x.fillStyle=emis?"rgba(255,214,160,"+(0.35+Math.random()*.5)+")":"rgba(245,196,107,.55)"; x.fillRect(i*32+3,14,26,h-28);} }
    x.fillStyle=emis?"#000":"#141414"; for(i=0;i<=16;i++) x.fillRect(i*32-2,0,4,h); x.fillRect(0,0,w,6); x.fillRect(0,h-6,w,6);
  };};
  var glassTex=ctex(512,128,glassDraw(false),{repeat:true});
  var glassEmis=ctex(512,128,glassDraw(true),{repeat:true});
  var netTex=ctex(128,128,function(x,w,h){x.clearRect(0,0,w,h);x.fillStyle="rgba(255,255,255,.012)";x.fillRect(0,0,w,h);x.strokeStyle="#fff";x.lineWidth=7;for(var i=0;i<=2;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke();}},{repeat:true});

  /* ---------- escena, cielo ---------- */
  var scene=new THREE.Scene();
  scene.background=ctex(4,512,function(x,w,h){var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,"#0A0612");g.addColorStop(.55,"#16101E");g.addColorStop(1,"#24054A");x.fillStyle=g;x.fillRect(0,0,w,h);});
  scene.fog=new THREE.Fog(0x0e0819,420,1500);
  var camera=new THREE.PerspectiveCamera(56,1,0.4,2600);
  (function(){
    var sp=[]; for(var i=0;i<1200;i++){var a=Math.random()*Math.PI*2,e=0.05+Math.random()*1.4,R=1400; sp.push(Math.cos(a)*Math.cos(e)*R,Math.sin(e)*R,Math.sin(a)*Math.cos(e)*R);}
    var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(sp,3));
    var p=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:1.4,sizeAttenuation:false,fog:false,transparent:true,opacity:.7})); p.frustumCulled=false; scene.add(p);
  })();

  /* ---------- luces ---------- */
  var hemi=new THREE.HemisphereLight(lin("#B9AFC6"),lin("#2A2233"),0.35); scene.add(hemi);
  var amb=new THREE.AmbientLight(lin("#716A80"),0.15); scene.add(amb);
  var keys=[];
  [[30,120,45,1],[-70,95,-40,0],[70,95,-40,0],[-70,95,45,0]].forEach(function(q){
    var l=new THREE.DirectionalLight(lin("#FDF0D5"),0.6); l.position.set(q[0],q[1],q[2]); scene.add(l); keys.push(l);
    if(q[3]&&SHADOWS){l.castShadow=true; var s=l.shadow; s.mapSize.set(2048,2048); s.camera.left=-110; s.camera.right=110; s.camera.top=110; s.camera.bottom=-110; s.camera.near=20; s.camera.far=320; s.bias=-0.0006; s.normalBias=0.04;}
  });

  /* ---------- planta: rectángulo de esquinas redondeadas ---------- */
  var LX=56, LZ=38, RC=10, CX=LX-RC, CZ=LZ-RC;
  var ringCache={};
  function ring(o,K){
    K=K||16; var key=o.toFixed(3)+"_"+K; if(ringCache[key]) return ringCache[key];
    var pts=[], cs=[[CX,CZ,0],[-CX,CZ,1],[-CX,-CZ,2],[CX,-CZ,3]];
    cs.forEach(function(c){for(var k=0;k<=K;k++){var a=(c[2]+k/K)*Math.PI/2, ca=Math.cos(a), sa=Math.sin(a); pts.push({x:c[0]+(RC+o)*ca,z:c[1]+(RC+o)*sa,nx:ca,nz:sa});}});
    var L=0; pts[0].s=0; for(var i=1;i<pts.length;i++){L+=Math.hypot(pts[i].x-pts[i-1].x,pts[i].z-pts[i-1].z); pts[i].s=L;}
    pts.total=L+Math.hypot(pts[0].x-pts[pts.length-1].x,pts[0].z-pts[pts.length-1].z);
    ringCache[key]=pts; return pts;
  }
  function Builder(){this.p=[];this.u=[];}
  Builder.prototype.strip=function(o1,y1,o2,y2,uScale,vScale,vOff){
    var A=ring(o1),B=ring(o2),n=A.length,P=this.p,U=this.u;
    var vA=vOff||0, vB=vA+Math.max(0.0001,Math.hypot(o2-o1,y2-y1))/vScale;
    for(var i=0;i<n;i++){
      var j=(i+1)%n, a0=A[i],a1=A[j],b0=B[i],b1=B[j];
      var ua0=a0.s/uScale, ua1=(j===0?A.total:a1.s)/uScale, ub0=b0.s/uScale, ub1=(j===0?B.total:b1.s)/uScale;
      P.push(a0.x,y1,a0.z, b0.x,y2,b0.z, b1.x,y2,b1.z,  a0.x,y1,a0.z, b1.x,y2,b1.z, a1.x,y1,a1.z);
      U.push(ua0,vA, ub0,vB, ub1,vB,  ua0,vA, ub1,vB, ua1,vA);
    }
    return this;
  };
  Builder.prototype.mesh=function(mat,cast,recv){
    var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(this.p,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(this.u,2)); g.computeVertexNormals();
    var m=new THREE.Mesh(g,mat); m.castShadow=!!cast&&SHADOWS; m.receiveShadow=!!recv&&SHADOWS; scene.add(m); return m;
  };
  function std(o){o.side=THREE.DoubleSide; return new THREE.MeshStandardMaterial(o);}

  /* ---------- suelo, explanada y campo ---------- */
  var plaza=new THREE.Mesh(new THREE.PlaneGeometry(3000,3000),new THREE.MeshStandardMaterial({color:lin("#16101E"),roughness:1}));
  plaza.rotation.x=-Math.PI/2; plaza.receiveShadow=SHADOWS; scene.add(plaza);
  var spill=new THREE.Mesh(new THREE.PlaneGeometry(420,420),new THREE.MeshBasicMaterial({map:ctex(256,256,function(x,w,h){var g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,"rgba(152,16,250,0)");g.addColorStop(.3,"rgba(152,16,250,0)");g.addColorStop(.34,"rgba(152,16,250,.85)");g.addColorStop(.55,"rgba(152,16,250,.3)");g.addColorStop(1,"rgba(152,16,250,0)");x.fillStyle=g;x.fillRect(0,0,w,h);}),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,opacity:.55}));
  spill.rotation.x=-Math.PI/2; spill.position.y=0.01; scene.add(spill);
  (function(){
    var sh=new THREE.Shape(), r=ring(2,16); sh.moveTo(r[0].x,-r[0].z); for(var i=1;i<r.length;i++) sh.lineTo(r[i].x,-r[i].z);
    var g=new THREE.ShapeGeometry(sh); var uv=g.attributes.uv; for(var k=0;k<uv.count;k++) uv.setXY(k,uv.getX(k)/9,uv.getY(k)/9);
    var m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:surroundTex,roughness:.95}));
    m.rotation.x=-Math.PI/2; m.position.y=0.02; m.receiveShadow=SHADOWS; scene.add(m);
    var p=new THREE.Mesh(new THREE.PlaneGeometry(105,68),new THREE.MeshStandardMaterial({map:pitchTex,roughness:.92}));
    p.rotation.x=-Math.PI/2; p.position.y=0.04; p.receiveShadow=SHADOWS; scene.add(p);
  })();

  /* ---------- cuenco de tres anillos ---------- */
  var concMat=std({map:concreteTex,roughness:.92,color:lin("#B4ADBF")});
  var wallMat=std({color:lin("#2A2233"),roughness:.75});
  var glassMat=std({map:glassTex,emissiveMap:glassEmis,emissive:lin("#FFFFFF"),emissiveIntensity:0,roughness:.12,metalness:.6});
  var roofMat=std({map:roofTex,emissiveMap:roofTex,emissive:lin("#2A2233"),roughness:.7,metalness:.1});
  var roofTopMat=std({map:etfeTex,emissiveMap:etfeEmis,emissive:lin("#C67BFF"),emissiveIntensity:.32,roughness:.25,metalness:.05,color:lin("#EEE9F4")});
  var facadeMat=std({map:etfeTex,emissiveMap:etfeEmis,emissive:lin("#9810FA"),emissiveIntensity:1.3,roughness:.3,metalness:0});
  var TIERS=[
    {id:"lower",o0:2,h0:1.2,rows:26,d:.8,rise:.42},
    {id:"middle",o0:23.6,h0:17.0,rows:14,d:.8,rise:.5},
    {id:"upper",o0:35.2,h0:27.0,rows:28,d:.78,rise:.58}
  ];
  var tb=new Builder();
  TIERS.forEach(function(t){
    for(var i=0;i<t.rows;i++){var o=t.o0+i*t.d, h=t.h0+(i+1)*t.rise; tb.strip(o,h-t.rise,o,h,4,4,h/4); tb.strip(o,h,o+t.d,h,4,4);}
  });
  tb.strip(22.8,12.12,23.2,12.12,4,4).strip(23.2,17.0,23.6,17.0,4,4).strip(34.8,24,35.2,24,4,4).strip(35.2,27,35.2,27,4,4);
  tb.mesh(concMat,true,true);
  new Builder().strip(2,0,2,1.2,4,4).strip(35.2,24,35.2,25.3,4,4).strip(35.2,26.7,35.2,27,4,4).strip(57.04,43.24,57.04,48,4,4).strip(-1,46,-1,47.2,6,2).mesh(wallMat,true,true);
  new Builder().strip(23.2,12.12,23.2,15.4,34,3.28).mesh(glassMat,false,true);
  new Builder().strip(57.04,48,-1,46,9,9).mesh(roofMat,true,true);
  new Builder().strip(-1,47.2,50,50.5,9,5.5).mesh(roofTopMat,true,false);
  var FAC=[[50,50.5],[58,49.6],[62.5,46],[66.2,38],[68,27],[67.6,16],[64.6,6],[60,0]];
  var fb=new Builder(), vacc=0;
  for(var fi=0;fi<FAC.length-1;fi++){var a=FAC[fi],b=FAC[fi+1]; fb.strip(a[0],a[1],b[0],b[1],8,5,vacc); vacc+=Math.hypot(b[0]-a[0],b[1]-a[1])/5;}
  fb.mesh(facadeMat,false,true);

  /* ---------- LED: vallas, cinta del anillo medio y anillo superior ---------- */
  var ADS=[
    {bg:"#9810FA",fg:"#FFFFFF",t:"Paktum",mark:true},
    {bg:"ACC",fg:"#141414",t:"MUSTER ENERGIE AG"},
    {bg:"#FFFFFF",fg:"#9810FA",t:"Bäckerei Beispiel"},
    {bg:"#141414",fg:"ACC",t:"GARAGE MUSTER AG"},
    {bg:"#9810FA",fg:"ACC",t:"Book a demo →"},
    {bg:"ACC",fg:"#141414",t:STAGE.tagline}
  ];
  var ledCanvas=document.createElement("canvas"); ledCanvas.width=3072; ledCanvas.height=64;
  var texes=[];
  function drawAds(){
    var x=ledCanvas.getContext("2d"), W=ledCanvas.width, H=ledCanvas.height, aw=W/ADS.length;
    ADS.forEach(function(a,i){
      var bg=a.bg==="ACC"?accent:a.bg, fg=a.fg==="ACC"?accent:a.fg, x0=i*aw;
      x.fillStyle=bg; x.fillRect(x0,0,aw,H);
      x.fillStyle=fg; x.textAlign="center"; x.textBaseline="middle"; x.font="900 "+Math.round(H*0.52)+"px Figtree, Arial, sans-serif";
      var tx=x0+aw/2;
      if(a.mark){var s=(H*0.64)/173; x.save(); x.translate(x0+aw*0.2,H*0.18); x.scale(s,s); x.fill(MARK); x.restore(); tx=x0+aw*0.58;}
      x.fillText(a.t,tx,H*0.54,aw*0.8);
    });
    /* rejilla de píxeles LED */
    texes.forEach(function(t){t.needsUpdate=true;});
  }
  function ledTex(rep){var t=new THREE.CanvasTexture(ledCanvas); t.encoding=THREE.sRGBEncoding; t.wrapS=THREE.RepeatWrapping; t.anisotropy=maxAniso; t.repeat.set(rep,1); texes.push(t); return t;}
  drawAds();
  var ledMat=function(rep){return new THREE.MeshBasicMaterial({map:ledTex(rep),toneMapped:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});};
  var ribbon=new Builder().strip(23.2,15.4,23.2,17.0,1,1.6).mesh(ledMat(1/(ADS.length*11)));
  var ribbon2=new Builder().strip(35.2,25.3,35.2,26.7,1,1.4).mesh(ledMat(1/(ADS.length*9)));
  var housing=std({color:lin("#16101E"),roughness:.6,metalness:.3});
  function ledBoard(len,h,pos,rotY){
    var g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(len,h),ledMat(len/(7.2*ADS.length))));
    var box=new THREE.Mesh(new THREE.BoxGeometry(len+0.2,h+0.2,0.35),housing); box.position.z=-0.3; box.castShadow=SHADOWS; g.add(box);
    g.position.copy(pos); g.rotation.y=rotY; scene.add(g);
  }
  ledBoard(96,0.95,new THREE.Vector3(0,0.55,-37),0);
  ledBoard(96,0.95,new THREE.Vector3(0,0.55,37),Math.PI);
  ledBoard(60,0.95,new THREE.Vector3(-55.2,0.55,0),Math.PI/2);
  ledBoard(60,0.95,new THREE.Vector3(55.2,0.55,0),-Math.PI/2);

  /* ---------- asientos vacíos (instanciados) con mosaico PAKTUM ---------- */
  function aisle(x,z,o){
    if(Math.abs(x)<=CX) return ((Math.abs(x)+7)%14)<0.7;
    if(Math.abs(z)<=CZ) return ((Math.abs(z)+7)%14)<0.7;
    var a=Math.atan2(Math.abs(z)-CZ,Math.abs(x)-CX), step=Math.PI/6, m=a%step; m=Math.min(m,step-m);
    return m*(RC+o)<0.35;
  }
  function walk(o,sp,start,cb){
    var R=ring(o,24), n=R.length, next=start;
    for(var i=0;i<n;i++){
      var a=R[i], b=R[(i+1)%n], s0=a.s, l=Math.hypot(b.x-a.x,b.z-a.z);
      while(next<=s0+l){var t=l>0?(next-s0)/l:0, nx=a.nx+(b.nx-a.nx)*t, nz=a.nz+(b.nz-a.nz)*t, nl=Math.hypot(nx,nz)||1; cb(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,nx/nl,nz/nl); next+=sp;}
    }
  }
  var ROW_ME=18, seatsArr=[], mosaicIdx=[];
  TIERS.forEach(function(t){
    for(var r=0;r<t.rows;r++){
      var o=t.o0+r*t.d+t.d*0.52, h=t.h0+(r+1)*t.rise;
      walk(o,0.5,0.25,function(x,z,nx,nz){
        if(aisle(x,z,o)) return;
        if(t.id==="lower"&&r===ROW_ME&&z>0&&Math.abs(x)<0.3) return;
        var s={x:x,y:h,z:z,rot:Math.atan2(-nx,-nz),tier:t.id};
        if(t.id==="upper"&&z<0&&Math.abs(x)<CX){s.mu=(x+CX)/(2*CX); s.mr=r; mosaicIdx.push(seatsArr.length);}
        seatsArr.push(s);
      });
    }
  });
  function mergeGeo(list){
    var pos=[],nor=[]; list.forEach(function(g){g=g.index?g.toNonIndexed():g; Array.prototype.push.apply(pos,g.attributes.position.array); Array.prototype.push.apply(nor,g.attributes.normal.array);});
    var m=new THREE.BufferGeometry(); m.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); m.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); return m;
  }
  /* LOD: anillo bajo (cerca de la cámara) con asientos en volumen; anillos medio y alto con dos planos */
  function mergeIdx(list){
    var pos=[],nor=[],idx=[],off=0;
    list.forEach(function(g){var a=g.attributes; Array.prototype.push.apply(pos,a.position.array); Array.prototype.push.apply(nor,a.normal.array); var ix=g.index.array; for(var k=0;k<ix.length;k++) idx.push(ix[k]+off); off+=a.position.count;});
    var m=new THREE.BufferGeometry(); m.setAttribute("position",new THREE.Float32BufferAttribute(pos,3)); m.setAttribute("normal",new THREE.Float32BufferAttribute(nor,3)); m.setIndex(idx); return m;
  }
  var pan=new THREE.PlaneGeometry(0.46,0.4); pan.rotateX(-Math.PI/2); pan.translate(0,0.42,0.02);
  var bk=new THREE.PlaneGeometry(0.46,0.42); bk.rotateX(-0.12); bk.translate(0,0.66,-0.2);
  var farGeo=mergeIdx([pan,bk]), nearGeo=farGeo;
  if(!mobile){
    var pan2=new THREE.BoxGeometry(0.46,0.05,0.4); pan2.translate(0,0.42,0.02);
    var bk2=new THREE.BoxGeometry(0.46,0.42,0.05); bk2.rotateX(-0.12); bk2.translate(0,0.66,-0.2);
    nearGeo=mergeIdx([pan2,bk2]);
  }
  var Q=new THREE.Quaternion(), S1=new THREE.Vector3(1,1,1), M=new THREE.Matrix4(), V=new THREE.Vector3(), col=new THREE.Color();
  var seatPal=["#3D0A7A","#5A0CAD","#3D0A7A","#3D0A7A","#5A0CAD"].map(lin);
  var nNear=0,nFar=0; seatsArr.forEach(function(s){s.far=s.tier!=="lower"; s.li=s.far?nFar++:nNear++;});
  function seatMesh(geo,n,dbl){var m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.04,side:dbl?THREE.DoubleSide:THREE.FrontSide}),n); m.receiveShadow=SHADOWS; m.frustumCulled=false; scene.add(m); return m;}
  var nearSeats=seatMesh(nearGeo,nNear,mobile), farSeats=seatMesh(farGeo,nFar,true);
  seatsArr.forEach(function(s){
    var m=s.far?farSeats:nearSeats;
    Q.setFromAxisAngle(Y,s.rot); V.set(s.x,s.y,s.z); M.compose(V,Q,S1); m.setMatrixAt(s.li,M);
    m.setColorAt(s.li,seatPal[(Math.random()*seatPal.length)|0]);
  });
  var MOS_ROWS=TIERS[2].rows, MOS_COLS=Math.round(2*CX/0.5);
  function buildMosaic(){
    var c=document.createElement("canvas"); c.width=MOS_COLS; c.height=MOS_ROWS; var x=c.getContext("2d");
    x.fillStyle="#000"; x.fillRect(0,0,c.width,c.height);
    x.fillStyle="#fff"; var fs=Math.round(MOS_ROWS*0.78); x.font="900 "+fs+"px Figtree, Arial, sans-serif"; x.textBaseline="middle"; x.textAlign="left";
    var tw=x.measureText("PAKTUM").width, ms=(MOS_ROWS*0.62)/173, mw=169*ms, gap=fs*0.32, total=mw+gap+tw, x0=(c.width-total)/2;
    x.save(); x.translate(x0,(c.height-173*ms)/2); x.scale(ms,ms); x.fill(MARK); x.restore();
    x.fillText("PAKTUM",x0+mw+gap,c.height/2+1);
    var d=x.getImageData(0,0,c.width,c.height).data, A=lin(accent);
    mosaicIdx.forEach(function(i){
      var s=seatsArr[i], cx=Math.min(c.width-1,Math.floor(s.mu*c.width)), cy=MOS_ROWS-1-s.mr;
      farSeats.setColorAt(s.li,d[(cy*c.width+cx)*4]>110?A:seatPal[i%seatPal.length]);
    });
    farSeats.instanceColor.needsUpdate=true;
  }
  buildMosaic();

  /* ---------- porterías con red y banderines ---------- */
  var postMat=new THREE.MeshStandardMaterial({color:lin("#F4F2EE"),roughness:.35,metalness:.2});
  var netMat=new THREE.MeshStandardMaterial({map:netTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.9,color:lin("#FFFFFF"),emissive:lin("#FFFFFF"),emissiveIntensity:.38});
  var nets={};
  function netPlane(w,h,rx,ry,pos){var t=netTex.clone(); t.needsUpdate=true; t.repeat.set(w/0.3,h/0.3); var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),netMat.clone()); m.material.map=t; m.rotation.set(rx,ry,0); m.position.copy(pos); scene.add(m); return m;}
  [-1,1].forEach(function(s){
    var gx=s*52.5, cyl=function(len,pos,rot){var m=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,len,12),postMat); m.position.copy(pos); if(rot) m.rotation.set(rot[0],rot[1],rot[2]); m.castShadow=SHADOWS; scene.add(m);};
    cyl(2.44,new THREE.Vector3(gx,1.22,-3.66)); cyl(2.44,new THREE.Vector3(gx,1.22,3.66));
    cyl(7.44,new THREE.Vector3(gx,2.44,0),[Math.PI/2,0,0]);
    nets[s]=[netPlane(7.32,2.44,0,Math.PI/2,new THREE.Vector3(gx+s*2,1.22,0))];
    nets[s].push(netPlane(2,2.44,0,0,new THREE.Vector3(gx+s*1,1.22,-3.66)),netPlane(2,2.44,0,0,new THREE.Vector3(gx+s*1,1.22,3.66)),
      netPlane(2,7.32,-Math.PI/2,0,new THREE.Vector3(gx+s*1,2.44,0)));
    /* bastidor trasero */
    var bar=function(len,x,y,z,rot){var m=new THREE.Mesh(new THREE.CylinderGeometry(0.03,0.03,len,8),postMat); m.position.set(x,y,z); if(rot) m.rotation.set(rot[0],rot[1],rot[2]); scene.add(m);};
    [-3.66,3.66].forEach(function(z){bar(2.44,gx+s*2,1.22,z); bar(2,gx+s,2.44,z,[0,0,Math.PI/2]); bar(2,gx+s,.06,z,[0,0,Math.PI/2]);});
    bar(7.32,gx+s*2,2.44,0,[Math.PI/2,0,0]); bar(7.32,gx+s*2,.06,0,[Math.PI/2,0,0]);
  });
  var flagMat=new THREE.MeshStandardMaterial({color:lin(accent),side:THREE.DoubleSide,roughness:.7});
  var flags=[];
  [[-52.5,-34],[52.5,-34],[-52.5,34],[52.5,34]].forEach(function(f){
    var p=new THREE.Mesh(new THREE.CylinderGeometry(0.025,0.025,1.5,6),postMat); p.position.set(f[0],0.75,f[1]); scene.add(p);
    var fl=new THREE.Mesh(new THREE.PlaneGeometry(0.45,0.32),flagMat); fl.position.set(f[0]+0.22,1.33,f[1]); scene.add(fl); flags.push(fl);
  });

  /* ---------- focos en el borde del techo ---------- */
  var glowTex=ctex(128,128,function(x,w,h){var g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,"rgba(244,242,238,1)");g.addColorStop(.25,"rgba(253,240,213,.5)");g.addColorStop(1,"rgba(255,244,204,0)");x.fillStyle=g;x.fillRect(0,0,w,h);});
  var fix=[]; walk(-0.6,3.4,1.7,function(x,z,nx,nz){fix.push({x:x,z:z,nx:nx,nz:nz});});
  var NF=fix.length, fixMesh=new THREE.InstancedMesh(new THREE.BoxGeometry(1.7,0.55,0.5),new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false}),NF);
  var gpos=new Float32Array(NF*3), gcol=new Float32Array(NF*3);
  var OFF=new THREE.Color(0x1b1820), ON=new THREE.Color(0xfff6e4);
  fix.forEach(function(f,i){
    Q.setFromAxisAngle(Y,Math.atan2(-f.nx,-f.nz)); V.set(f.x,45.75,f.z); M.compose(V,Q,S1); fixMesh.setMatrixAt(i,M); fixMesh.setColorAt(i,OFF);
    gpos[i*3]=f.x-f.nx*0.4; gpos[i*3+1]=45.4; gpos[i*3+2]=f.z-f.nz*0.4;
  });
  fixMesh.frustumCulled=false; scene.add(fixMesh);
  var gGeo=new THREE.BufferGeometry(); gGeo.setAttribute("position",new THREE.BufferAttribute(gpos,3)); gGeo.setAttribute("color",new THREE.BufferAttribute(gcol,3));
  var glow=new THREE.Points(gGeo,new THREE.PointsMaterial({map:glowTex,size:mobile?9:11,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));
  glow.frustumCulled=false; scene.add(glow);
  var lightsOn=-1;
  function setLights(f){
    var n=Math.round(f*NF); if(n===lightsOn) return; lightsOn=n;
    for(var i=0;i<NF;i++){var on=((i*37)%NF)<n; fixMesh.setColorAt(i,on?ON:OFF); var v=on?1:0; gcol[i*3]=v; gcol[i*3+1]=v*.97; gcol[i*3+2]=v*.9;}
    fixMesh.instanceColor.needsUpdate=true; gGeo.attributes.color.needsUpdate=true;
    var k=0.1+0.9*(n/NF);
    keys.forEach(function(l){l.intensity=0.3*k;}); hemi.intensity=0.05+0.13*k; amb.intensity=0.04+0.05*k;
    glassMat.emissiveIntensity=0.25+0.75*k; roofMat.emissiveIntensity=0.3+0.7*k;
  }
  /* farolas de la explanada */
  (function(){var p=[]; walk(92,14,0,function(x,z){p.push(x,3.5,z);}); var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
    var m=new THREE.Points(g,new THREE.PointsMaterial({map:glowTex,size:7,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:0xffd9a8,toneMapped:false})); m.frustumCulled=false; scene.add(m);})();

  /* ---------- videomarcadores colgados del techo ---------- */
  function screen(w,h,pos,rotY,draw){
    var c=document.createElement("canvas"); c.width=1024; c.height=Math.round(1024*h/w);
    var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=maxAniso;
    var g=new THREE.Group();
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,toneMapped:false})));
    var box=new THREE.Mesh(new THREE.BoxGeometry(w+0.8,h+0.8,1.2),housing); box.position.z=-0.62; g.add(box);
    [-w*0.35,w*0.35].forEach(function(lx){var cab=new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,46-(pos.y+h/2),6),housing); cab.position.set(lx,h/2+(46-(pos.y+h/2))/2,-0.6); g.add(cab);});
    g.position.copy(pos); g.rotation.y=rotY; scene.add(g);
    var s={redraw:function(){var x=c.getContext("2d"); draw(x,c.width,c.height);  t.needsUpdate=true;}};
    s.redraw(); return s;
  }
  /* el partido (site/js/match.js) empieza cuando el marcador llega a cero */
  var WAIT=3.5*60000, COUNT=10, kickoff=Date.now()+WAIT, match=null, board=null, matchAsked=false, matchDone=false;
  function mmss(ms){ms=Math.max(0,ms);var m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60;return (m<10?"0":"")+m+":"+(s<10?"0":"")+s;}
  var scoreScr=screen(26,10.5,new THREE.Vector3(-74,32,0),Math.PI/2,function(x,W,H){
    if(board) return board(x,W,H);
    x.fillStyle="#0A0612"; x.fillRect(0,0,W,H);
    x.fillStyle="#9810FA"; x.fillRect(0,0,W,H*0.16);
    x.fillStyle="#fff"; x.font="700 34px Figtree, sans-serif"; x.textAlign="center"; x.textBaseline="middle"; 
    x.font="900 86px Figtree, Arial, sans-serif"; x.fillText("PAKTUM",W*0.24,H*0.47); x.fillText("EXCEL",W*0.76,H*0.47);
    x.fillStyle=accent; x.font="900 60px Figtree, Arial, sans-serif"; x.fillText("vs",W*0.5,H*0.47);
    x.fillStyle="#B9AFC6"; x.font="600 30px Figtree, sans-serif"; if(!matchDone) x.fillText(STAGE.kickoff,W*0.5,H*0.74);
    x.fillStyle="#fff"; x.font="700 58px Figtree, sans-serif"; x.fillText(matchDone?"4 : 0":mmss(kickoff-Date.now()),W*0.5,H*0.88);
  });
  var rolloImg=new Image();
  var rolloScr=screen(26,10.5,new THREE.Vector3(74,32,0),-Math.PI/2,function(x,W,H){
    if(board) return board(x,W,H,true);
    x.fillStyle="#9810FA"; x.fillRect(0,0,W,H);
    x.fillStyle="#790ED8"; for(var i=-H;i<W;i+=70){x.beginPath();x.moveTo(i,0);x.lineTo(i+35,0);x.lineTo(i+35+H,H);x.lineTo(i+H,H);x.fill();}
    if(rolloImg.complete&&rolloImg.naturalWidth) x.drawImage(rolloImg,W*0.03,H*0.04,H*0.92,H*0.92);
    x.textAlign="left"; x.textBaseline="middle"; x.fillStyle="#fff"; x.font="900 96px Figtree, Arial, sans-serif"; x.fillText("LET'S GO,",H*1.02,H*0.36);
    x.fillStyle=accent; x.fillText("TEAM!",H*1.02,H*0.66);
  });
  rolloImg.onload=function(){rolloScr.redraw();}; rolloImg.src="/site/rollo/welcome.webp";

  /* ---------- cámara: vuelo de aproximación y asiento ---------- */
  var tL=TIERS[0], oMe=tL.o0+ROW_ME*tL.d+tL.d*0.52, hMe=tL.h0+(ROW_ME+1)*tL.rise;
  var SEAT=new THREE.Vector3(0,hMe+1.18,CZ+RC+oMe+0.05);
  var BASE_FOV=56, INTRO=3.6, introT=0, landed=false;
  var BASE_PITCH=-0.15, MAX_YAW=0.85, yaw=0,tYaw=0,pitchA=BASE_PITCH,tPitch=BASE_PITCH,lean=0,tLean=0,lastMove=-1e9,dragging=false,dragX=0,dragY=0;
  var scrollP=0, flash=0;
  var phiS=Math.atan2(SEAT.z,SEAT.x), cps=[];
  [[250,175],[205,150],[160,128],[115,106],[66,86],[22,62]].forEach(function(q,k){var ph=phiS-1.5*Math.PI+k*0.3*Math.PI; cps.push(new THREE.Vector3(Math.cos(ph)*q[0],q[1],Math.sin(ph)*q[0]));});
  cps.push(new THREE.Vector3(SEAT.x,38,SEAT.z-23), new THREE.Vector3(SEAT.x,SEAT.y+3.4,SEAT.z-7), SEAT.clone());
  var path=new THREE.CatmullRomCurve3(cps,false,"centripetal");
  var CENTER=new THREE.Vector3(0,4,0), seatLook=new THREE.Vector3(), tmpL=new THREE.Vector3();
  function smooth(a,b,x){x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);}
  function seatLookAt(out,yv,pv,px,py,pz){var cp=Math.cos(pv); return out.set(px-Math.sin(yv)*cp*10,py+Math.sin(pv)*10,pz-Math.cos(yv)*cp*10);}
  function introPose(u){
    u=u>0?Math.min(1,u):0; /* nunca fuera de [0,1]: getPointAt con NaN rompe la curva */
    var e=0.5-0.5*Math.cos(Math.PI*Math.pow(u,0.85));
    camera.position.copy(path.getPointAt(Math.min(1,e)));
    seatLookAt(seatLook,0,BASE_PITCH,SEAT.x,SEAT.y,SEAT.z);
    tmpL.copy(CENTER).lerp(seatLook,smooth(0.74,1,u)); camera.lookAt(tmpL);
    camera.fov=42+(BASE_FOV-42)*smooth(0.2,1,u); camera.updateProjectionMatrix();
    setLights(Math.floor(smooth(0.3,0.86,u)*12)/12);
  }
  function land(){ stage.classList.add("landed");
    if(landed) return;
    landed=true; introT=INTRO; setLights(1); flash=reduce?0:1;
    camera.position.copy(SEAT); seatLookAt(tmpL,0,BASE_PITCH,SEAT.x,SEAT.y,SEAT.z); camera.lookAt(tmpL);
    ready();
  }
  setLights(0.0);
  if(reduce) land();
  if(skipBtn) skipBtn.addEventListener("click",land);
  stage.addEventListener("pointerdown",function(e){if(!landed&&e.target!==skipBtn) land();});
  window.addEventListener("wheel",function(){if(!landed) land();},{passive:true});
  window.addEventListener("keydown",function(){if(!landed) land();});

  window.addEventListener("pointermove",function(e){
    if(e.pointerType!=="mouse") return;
    var r=host.getBoundingClientRect(); if(e.clientY<r.top||e.clientY>r.bottom) return;
    var nx=(e.clientX-r.left)/r.width*2-1, ny=(e.clientY-r.top)/r.height*2-1;
    tYaw=-nx*MAX_YAW; tLean=nx*0.5; tPitch=BASE_PITCH-ny*0.1; lastMove=performance.now();
    if(tilt&&!reduce){tilt.style.setProperty("--ry",(nx*7).toFixed(2)+"deg"); tilt.style.setProperty("--rx",(-ny*5).toFixed(2)+"deg");}
  },{passive:true});
  host.addEventListener("pointerdown",function(e){if(e.pointerType!=="mouse"){dragging=true;dragX=e.clientX;dragY=e.clientY;}});
  window.addEventListener("pointermove",function(e){
    if(!dragging) return;
    tYaw=Math.max(-MAX_YAW,Math.min(MAX_YAW,tYaw+(e.clientX-dragX)*0.005));
    tPitch=Math.max(BASE_PITCH-0.2,Math.min(BASE_PITCH+0.25,tPitch+(e.clientY-dragY)*0.002));
    dragX=e.clientX; dragY=e.clientY; lastMove=performance.now();
  },{passive:true});
  window.addEventListener("pointerup",function(){dragging=false;});
  window.addEventListener("pointercancel",function(){dragging=false;});
  function onScroll(){
    var h=stage.offsetHeight||1, top=stage.getBoundingClientRect().top;
    scrollP=Math.min(1,Math.max(0,-top/h));
    if(tilt){tilt.style.setProperty("--sy",(-scrollP*160).toFixed(1)+"px"); tilt.style.setProperty("--so",Math.max(0,1-scrollP*1.5).toFixed(3));}
    if(!landed&&scrollP>0.02) land();
  }
  window.addEventListener("scroll",onScroll,{passive:true});
  function resize(){
    var w=host.clientWidth,h=host.clientHeight; if(!w||!h) return;
    renderer.setSize(w,h,false); camera.aspect=w/h; BASE_FOV=w/h<1?74:56;
    if(landed) camera.fov=BASE_FOV; camera.updateProjectionMatrix();
  }
  if(window.ResizeObserver) new ResizeObserver(resize).observe(host); else window.addEventListener("resize",resize);
  resize();

  function refreshText(){drawAds(); buildMosaic(); scoreScr.redraw(); rolloScr.redraw();}
  window.addEventListener("paktum-accent",function(){accent=css("--accent-fill")||accent; flagMat.color.copy(lin(accent)); refreshText();});
  if(document.fonts&&document.fonts.ready) document.fonts.ready.then(refreshText);

  /* ---------- sorpresa: Paktum contra Excel ---------- */
  function loadMatch(cb){
    if(window.__arenaMatch){if(cb) cb(); return;}
    if(matchAsked&&!cb) return; matchAsked=true;
    var s=document.createElement("script"); s.src="/site/js/match.js"; if(cb) s.onload=cb; document.body.appendChild(s);
  }
  /* el partido se prepara poco a poco, un trozo por imagen, mientras el estadio sigue girando */
  var prep=null, opts=null, prepOk=false, soon=0;
  function prepare(){
    if(match||!window.__arenaMatch||!landed) return;
    if(!prep){
      opts={scene:scene,camera:camera,stage:stage,host:host,mobile:mobile,lin:lin,accent:accent,MARK:MARK,seat:SEAT,baseFov:function(){return BASE_FOV;},pitch:BASE_PITCH,
        seats:seatsArr,nets:nets,ctex:ctex,setLights:setLights,flash:function(){flash=1;},
        board:function(f){board=f; scoreScr.redraw(); rolloScr.redraw();},
        done:function(){match=null; matchDone=true; board=null; setLights(1); scoreScr.redraw(); rolloScr.redraw(); yaw=tYaw=0; pitchA=tPitch=BASE_PITCH;}};
      prep=window.__arenaMatch(opts);
    }
    var t0=performance.now(); do{prepOk=prep.next().value==="listo";}while(!prepOk&&soon&&performance.now()-t0<6);
  }
  function startMatch(wait){
    if(match||!prepOk||!landed) return;
    opts.wait=wait; opts.yaw=yaw; soon=0; match=prep.next().value; prep=null; prepOk=false; host.__match=match;
  }
  /* solo empieza si la persona está mirando el estadio y no usa el buscador; si no, el reloj espera en 00:10 */
  function watching(){return landed&&scrollP<0.25&&!document.hidden&&!stage.classList.contains("asked")&&!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest("#ask"));}
  /* con ahorro de datos, poca memoria o un equipo que ya va justo, el partido no empieza solo */
  var net=navigator.connection||{}, weak=!!net.saveData||/2g/.test(net.effectiveType||"")||(navigator.deviceMemory||8)<=2;
  function tick(){
    if((soon||matchAsked&&!matchDone&&!weak)&&!prepOk) prepare();
    if(soon&&prepOk){startMatch(soon); return;}
    if(match||matchDone||reduce||weak) return;
    var left=(kickoff-Date.now())/1000;
    if(left<40) loadMatch();
    if(left<=COUNT){ if(watching()&&prepOk) startMatch(COUNT); else kickoff=Date.now()+COUNT*1000; }
  }
  /* atajo: cinco clics seguidos en el estadio */
  var taps=[];
  stage.addEventListener("click",function(e){
    if(reduce||match||e.target.closest("a,button,input,form,.ask-answer")) return;
    var n=performance.now(); taps=taps.filter(function(q){return n-q<2500;}); taps.push(n);
    if(taps.length>=5){taps=[]; soon=3; loadMatch(function(){});}
  });

  var last=performance.now(), t=0, running=true, secT=0, qN=0, qAcc=0, mN=0, mAcc=0, mQ=0, mSkip=1;
  function frame(now){
    if(!running) return;
    var raw=Math.min(.25,(now-last)/1000), dt=Math.min(0.05,raw); last=now; t+=dt;
    if(!landed){introT+=dt; var u=Math.min(1,introT/INTRO); introPose(u); if(u>=0.72) ready(); if(u>=1) land();}
    else if(match){match.step(dt);}
    else{
      tick();
      if(!reduce&&!dragging&&now-lastMove>4500){tYaw=Math.sin(t*0.14)*0.5; tLean=-tYaw*0.6; tPitch=BASE_PITCH+Math.sin(t*0.09)*0.03;}
      var k=Math.min(1,dt*3);
      yaw+=(tYaw-yaw)*k; pitchA+=(tPitch-pitchA)*k; lean+=(tLean-lean)*k;
      var cx=SEAT.x+lean*0.35, cy=SEAT.y+scrollP*6+Math.sin(t*1.3)*0.012, cz=SEAT.z;
      camera.position.set(cx,cy,cz);
      seatLookAt(tmpL,yaw,pitchA-scrollP*0.3,cx,cy,cz); camera.lookAt(tmpL);
      if(camera.fov!==BASE_FOV){camera.fov+=(BASE_FOV-camera.fov)*Math.min(1,dt*4); if(Math.abs(camera.fov-BASE_FOV)<0.02) camera.fov=BASE_FOV; camera.updateProjectionMatrix();}
    }
    flash=Math.max(0,flash-dt*0.9); renderer.toneMappingExposure=1.05+flash*flash*0.9;
    if(!reduce){
      for(var i=0;i<texes.length;i++) texes[i].offset.x+=dt*(i<2?0.004:0.03);
      facadeMat.emissiveIntensity=1.15+Math.sin(t*0.7)*0.25;
      flags.forEach(function(f,j){f.rotation.y=Math.sin(t*2.2+j)*0.35;});
      secT+=dt; if(secT>1){secT=0; if(!match) scoreScr.redraw();}
    }
    renderer.render(scene,camera); if(!host.__live){host.__live=1;host.classList.add("gl-on");}
    /* calidad adaptativa: si el equipo no llega a ~40 fps, baja la densidad de píxeles */
    if(qN<90){qN++; if(qN>30){qAcc+=dt; if(qN===90&&qAcc/60>0.025){weak=weak||qAcc/60>.045; if(DPR>1){DPR=1; renderer.setPixelRatio(1); resize();}}}}
    /* durante el partido: si baja de ~30 fps reduce la nitidez por pasos; si ni así llega a ~15 fps, termina */
    if(match){mN++; mAcc+=raw; if(mAcc>1.5){var av=mAcc/mN; mN=0; mAcc=0; if(mSkip>0) mSkip--; else if(av>.033&&mQ<2){mQ=DPR>1?mQ+1:2; renderer.setPixelRatio(mQ===1?1:.7); resize();} else if(av>.066){weak=true; match.stop();}}}
    else if(mQ||mN){mN=mAcc=0; mSkip=1; if(mQ){mQ=0; renderer.setPixelRatio(DPR); resize();}}
    requestAnimationFrame(frame);
  }
  if(window.IntersectionObserver){
    new IntersectionObserver(function(en){var vis=en[0].isIntersecting; if(vis&&!running){running=true;last=performance.now();requestAnimationFrame(frame);} running=vis;}).observe(host);
  }
  requestAnimationFrame(frame);
};
