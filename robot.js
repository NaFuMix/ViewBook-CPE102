(() => {
 const T=THREE, canvas=document.querySelector('#bot'), reset=document.querySelector('#spin');
 const scene=new T.Scene(), camera=new T.OrthographicCamera(-4,4,4,-4,.1,50);
 const robot=new T.Group();scene.add(robot);
 const V=(...a)=>new T.Vector3(...a);
 const material=(color,metalness=.28,roughness=.31)=>new T.MeshStandardMaterial({color:new T.Color(color).convertSRGBToLinear(),metalness,roughness});
 const sage=material(0x9ab582,.04,.62),cream=material(0xffdfb5,.02,.56);
 const peach=material(0xf3a17e,.08,.48), charcoal=material(0x262523,.14,.46);
 const rubber=material(0x515843,.02,.78),steel=material(0xb9b2a6,.62,.30);
 function mesh(geometry,finish,position,parent=robot){
   const obj=new T.Mesh(geometry,finish);obj.position.copy(position);parent.add(obj);return obj;
 }
 function ellipsoid(p,x,y,z,finish,parent=robot){
   const obj=mesh(new T.SphereGeometry(1,48,32),finish,p,parent);obj.scale.set(x,y,z);return obj;
 }
 function rod(a,b,r,finish,parent=robot){
   const axis=b.clone().sub(a);
   const obj=mesh(new T.CylinderGeometry(r,r,axis.length(),40),finish,a.clone().lerp(b,.5),parent);
   obj.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());return obj;
 }
 function tube(points,r,finish,parent=robot){
   return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),24,r,16,false),finish,V(0,0,0),parent);
 }
 function panel(w,h,r,depth,finish,parent,p){
   const s=new T.Shape(),x=-w/2,y=-h/2;
   s.moveTo(x+r,y);s.lineTo(-x-r,y);s.quadraticCurveTo(-x,y,-x,y+r);
   s.lineTo(-x,-y-r);s.quadraticCurveTo(-x,-y,-x-r,-y);s.lineTo(x+r,-y);
   s.quadraticCurveTo(x,-y,x,-y-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
   const g=new T.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelThickness:.034,bevelSize:.034,bevelSegments:4,curveSegments:12});
   g.translate(0,0,-depth/2);return mesh(g,finish,p,parent);
 }
 function screw(p,parent=robot){
   ellipsoid(p,.045,.045,.018,steel,parent);
   for(const a of [0,Math.PI/2]){
     const cut=mesh(new T.BoxGeometry(.050,.009,.006),charcoal,p.clone().add(V(0,0,.017)),parent);
     cut.rotation.z=a+.35;
   }
 }
 // โดมและจุดสีครีมใช้ผิวโค้งเดียวกัน เพื่อให้ลายแนบสนิทเมื่อหมุนหุ่น
 const shellCenter=.01,rx=1.67,ry=1.13,rz=1.53;
 function domePoint(lat,lon,lift=0){
   return V((rx+lift)*Math.cos(lat)*Math.sin(lon),shellCenter+(ry+lift)*Math.sin(lat),(rz+lift)*Math.cos(lat)*Math.cos(lon));
 }
 ellipsoid(V(0,-.15,0),1.64,.75,1.50,sage);
 ellipsoid(V(0,-.32,0),1.52,.59,1.46,cream);
 const dome=mesh(new T.SphereGeometry(1,96,56,0,Math.PI*2,0,Math.PI/2+.055),sage,V(0,shellCenter,0));
 dome.scale.set(rx,ry,rz);
 function skinPatch(lat,lon,a,b,finish,rect=false){
   const pos=[],idx=[];
   for(let row=0;row<=8;row++)for(let j=0;j<=64;j++){
     const t=2*Math.PI*j/64,k=row/8;
     const u=Math.cos(t),v=Math.sin(t);
     const point=domePoint(lat+b*k*(rect?Math.sign(v)*Math.pow(Math.abs(v),.34):v),lon+a*k*(rect?Math.sign(u)*Math.pow(Math.abs(u),.34):u),.005);
     pos.push(...point.toArray());
     if(row&&j){const i=row*65+j;idx.push(i-66,i-65,i,i-66,i,i-1)}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
   finish.side=T.DoubleSide;mesh(g,finish,V(0,0,0));
 }
 for(const [lat,lon] of [[.65,0],[.44,-.76],[.44,.76],[.68,-1.55],[.68,1.55],[.7,2.38],[.7,-2.38],[.48,3.14]])
   skinPatch(lat,lon,.2/Math.cos(lat),.163,cream);
 for(let i=-3;i<=3;i++)skinPatch(1.19,-.02+i*.195,.042,.112,charcoal,true);
 // รอยต่อฝาบนและหัวสกรูวางตามแนวผิวกระดอง
 const rim=[];
 for(let i=0;i<=96;i++)rim.push(domePoint(.18,2*Math.PI*i/96,.002));
 tube(rim,.009,rubber);
 for(const lon of [-2.65,-1.45,-.72,.72,1.45,2.65]){
   const mount=new T.Group(),pt=domePoint(.24,lon,.006);
   mount.position.copy(pt);
   const n=V(pt.x/(rx*rx),(pt.y-shellCenter)/(ry*ry),pt.z/(rz*rz)).normalize();
   mount.quaternion.setFromUnitVectors(V(0,0,1),n);robot.add(mount);screw(V(0,0,0),mount);
 }
 // ผิวพลาสติกด้านมีแนวชั้นพิมพ์บาง ๆ ที่ตอบสนองต่อแสง
 const grain=document.createElement('canvas');grain.width=grain.height=128;
 const brush=grain.getContext('2d');brush.fillStyle='#999';brush.fillRect(0,0,128,128);
 for(let y=0;y<128;y+=4){brush.fillStyle='#747474';brush.fillRect(0,y,128,1)}
 const bump=new T.CanvasTexture(grain);bump.wrapS=bump.wrapT=T.RepeatWrapping;bump.repeat.set(2,4);
 sage.bumpMap=bump;sage.bumpScale=.009;cream.bumpMap=bump;cream.bumpScale=.005;
 const face=new T.Group();robot.add(face);face.position.set(0,-.13,1.47);face.rotation.x=-.16;
 panel(2.07,1.16,.39,.24,cream,face,V(0,0,0));
 // วาดกราฟิกจอแยกจากวัสดุขอบตา เพื่อคงขอบเงาและพิกเซลคมชัด
 const screen=document.createElement('canvas');screen.width=screen.height=256;
 const ink=screen.getContext('2d'),gloss=ink.createRadialGradient(83,50,0,130,134,135);
 gloss.addColorStop(0,'#363633');gloss.addColorStop(.45,'#181a19');gloss.addColorStop(.84,'#090c0c');gloss.addColorStop(1,'#222421');
 ink.fillStyle=gloss;ink.fillRect(0,0,256,256);
 ink.strokeStyle='#00ecf4';ink.lineWidth=14;ink.shadowColor='#00d9e4';ink.shadowBlur=12;ink.beginPath();ink.arc(128,167,45,Math.PI,2*Math.PI);ink.stroke();ink.shadowBlur=0;
 function star(x,y,r){ink.fillStyle='#faf6e9';ink.beginPath();for(let i=0;i<8;i++){const a=Math.PI*i/4,k=i%2?r*.29:r;ink.lineTo(x+k*Math.sin(a),y-k*Math.cos(a))}ink.fill()}
 star(82,62,18);star(107,46,8);star(63,80,7);
 ink.strokeStyle='rgba(255,255,245,.20)';ink.lineWidth=3;ink.beginPath();ink.arc(128,127,107,3.80,4.6);ink.stroke();
 const tex=new T.CanvasTexture(screen);tex.encoding=T.sRGBEncoding;
 const display=new T.MeshBasicMaterial({map:tex});
 for(const sign of [-1,1]){
   ellipsoid(V(sign*.51,.045,.125),.455,.455,.147,charcoal,face);
   mesh(new T.CircleGeometry(.385,80),display,V(sign*.51,.045,.279),face);
   for(let i=0;i<3;i++)ellipsoid(V(sign*(.59+i*.068),-.377+(i===1?-.041:0),.163),.028,.032,.014,peach,face);
   ellipsoid(V(sign*.32,-.45,.168),.103,.105,.072,cream,face);
   screw(V(sign*.83,-.415,.149),face);screw(V(sign*.72,.493,.149),face);
 }
 tube([V(-.101,-.30,.168),V(-.053,-.35,.175),V(.052,-.35,.175),V(.104,-.30,.168)],.014,charcoal,face);
 const label=document.createElement('canvas');label.width=256;label.height=64;
 const pen=label.getContext('2d');pen.font='bold 48px Arial';pen.textAlign='center';pen.fillStyle='#393631';pen.fillText('PAWBO',128,49);
 mesh(new T.PlaneGeometry(.44,.11),new T.MeshBasicMaterial({map:new T.CanvasTexture(label),transparent:true}),V(0,-.507,.162),face);
 // เซอร์โวสี่ตัว ฝาครอบสีเขียว ข้อต่อสีพีช และปลายเท้าโค้งมน
 for(const side of [-1,1])for(const end of [-1,1]){
   const leg=new T.Group();robot.add(leg);leg.position.set(side*1.36,-.31,end*.86);
   leg.rotation.y=-side*end*.42;
   panel(.56,.44,.045,.45,charcoal,leg,V(side*.17,0,0));
   for(const x of [-.048,.393])for(const y of [-.157,.157])screw(V(side*x,y,.242),leg);
   const hood=new T.Shape();
   hood.moveTo(-.30,-.025);hood.quadraticCurveTo(.04,.39,.40,.035);
   hood.lineTo(.40,-.05);hood.quadraticCurveTo(.05,.24,-.30,-.105);hood.closePath();
   const cover=mesh(new T.ExtrudeGeometry(hood,{depth:.47,bevelEnabled:true,bevelSize:.024,bevelThickness:.024,bevelSegments:3}),sage,V(side*.22,.22,-.235),leg);
   cover.scale.x=side;
   for(const [j,col] of [0xb95732,0xe3ac4b,0x463931].entries()){
     tube([V(-side*.16,.03,-.04+j*.038),V(side*.03,.23,-.04+j*.038),V(side*.41,.23,-.04+j*.038)],.018,material(col,.04,.55),leg);
   }
   const joint=V(side*.57,.045,.0);
   rod(joint.clone().add(V(0,0,-.21)),joint.clone().add(V(0,0,.21)),.166,peach,leg);
   screw(joint.clone().add(V(0,0,.218)),leg);
   const pts=[V(side*.57,.04,.0),V(side*.75,-.08,end*.045),V(side*.91,-.36,end*.10),V(side*.97,-.68,end*.13)];
   tube(pts,.143,cream,leg);
   ellipsoid(V(side*.97,-.68,end*.13),.157,.151,.158,sage,leg);
 }
 const pad=document.createElement('canvas');pad.width=pad.height=128;
 const ctx=pad.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'rgba(0,0,0,.72)');grad.addColorStop(.55,'rgba(0,0,0,.44)');grad.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(pad),transparent:true,depthWrite:false});
 const floor=mesh(new T.PlaneGeometry(6.9,5.5),shadow,V(0,-1.14,0));floor.rotation.x=-Math.PI/2;
 scene.add(new T.HemisphereLight(0xf8fffc,0x948776,.55));
 for(const [p,c,intensity] of [[[-3,6,5],0xfff3e1,.80],[[4,4,-3],0xe1f2ff,.36],[[1,1,5],0xffe8d8,.18]]){
   const light=new T.DirectionalLight(c,intensity);light.position.set(...p);scene.add(light);
 }
 let renderer;
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}
 catch{reset.hidden=true;document.querySelector('#hint').textContent='อุปกรณ์นี้เปิดโมเดล WebGL ไม่ได้';return}
 renderer.outputEncoding=T.sRGBEncoding;renderer.setPixelRatio(Math.min(devicePixelRatio,2));
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w || !h)return; renderer.setSize(w,h,false);
  const half=Math.max(1.88,2.83*h/w);
  camera.left=-(camera.right=half*w/h);camera.bottom=-(camera.top=half);camera.updateProjectionMatrix();
 }
 resize();new ResizeObserver(resize).observe(canvas);
 let yaw=-.16,drag=null;
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(drag!==null){yaw+=(e.clientX-drag)*.012;drag=e.clientX}};
 canvas.onlostpointercapture=()=>drag=null;
 reset.onclick=()=>yaw=-.16; canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();yaw+=e.key==='ArrowRight'?.15:-.15}};
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function draw(ms){
  requestAnimationFrame(draw);
  if(canvas.closest('section').hidden)return;
  let t=reduced.matches?0:ms*.001,p=reduced.matches?0:scrollY/innerHeight;
  robot.rotation.y=yaw+p*3.5+(drag===null?.025*Math.sin(t*.5):0);
  camera.position.set(0,4.4+p*3,10);camera.lookAt(0,-.08,0);
  renderer.render(scene,camera);
 }
 requestAnimationFrame(draw);
})();
