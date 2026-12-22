import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CircleGeometry, Color,
  DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshLambertMaterial,
  OrthographicCamera, PlaneGeometry, Scene, SRGBColorSpace, TorusGeometry, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { gsap } from 'gsap';

// A cutaway in metres, viewed from the open front (+Z). One draw call per rigid
// assembly for opaque parts, with baked vertex colours instead of material maps.
export function buildRoom(canvas: HTMLCanvasElement) {
  const renderer = new WebGLRenderer({canvas, alpha:true, antialias:true, powerPreference:'low-power'});
  const scene = new Scene();
  const camera = new OrthographicCamera(-1,1,1,-1,.1,60);
  const daylight = new DirectionalLight(0xfff4df, 2.05);
  daylight.position.set(5,7,4);
  scene.add(daylight, new HemisphereLight(0xfff9f6,0xdcbfa8,1.85));
  const solid = new MeshLambertMaterial({vertexColors:true});
  const batches = new Map<Group,BufferGeometry[]>();
  function part() {
    const node = new Group();
    scene.add(node);
    batches.set(node,[]);
    return node;
  }
  const floor=part(), left=part(), right=part(), back=part(), lid=part();
  const sofa=part(), bed=part(), desk=part();
  function add(group: Group, geometry: BufferGeometry, tint: string, x:number,y:number,z:number,
    pitch=0, yaw=0, roll=0) {
    const geo = geometry.index ? geometry.toNonIndexed() : geometry;
    if (geo!==geometry) geometry.dispose();
    const pos=geo.getAttribute('position');
    const rgb=new Color(tint);
    const colors=new Float32Array(pos.count*3);
    geo.rotateX(pitch).rotateY(yaw).rotateZ(roll).translate(x,y,z);
    for(let j=0;j<pos.count;j++){
      // Subtle bounce falloff at the base and in the far corners.
      const light = .76 + .18*Math.min(1,Math.max(0,pos.getY(j))) + .04*pos.getZ(j);
      colors[j*3]=rgb.r*light;
      colors[j*3+1]=rgb.g*light;
      colors[j*3+2]=rgb.b*light;
    }
    geo.setAttribute('color',new BufferAttribute(colors,3));
    geo.deleteAttribute('uv');
    batches.get(group)!.push(geo);
  }
  function box(group:Group, tint:string,x:number,y:number,z:number,w:number,h:number,d:number,
    radius=0, pitch=0,yaw=0,roll=0) {
    add(group,radius ? new RoundedBoxGeometry(w,h,d,2,radius) : new BoxGeometry(w,h,d),
      tint,x,y,z,pitch,yaw,roll);
  }
  const ivory='#fff6e6', linen='#e9d8c5', oak='#c29773', bronze='#97603b', dark='#503328', gold='#edc287';
  // Soft contact shadows and the grain of the oak share two small local textures.
  function texture(width:number,height:number) {
    const c=document.createElement('canvas');
    c.width=width; c.height=height;
    return c.getContext('2d')!;
  }
  const shadowCtx=texture(128,128);
  const gradient=shadowCtx.createRadialGradient(64,64,0,64,64,64);
  gradient.addColorStop(0,'#291507ca'); gradient.addColorStop(.5,'#321d0c70'); gradient.addColorStop(1,'#321d0c00');
  shadowCtx.fillStyle=gradient; shadowCtx.fillRect(0,0,128,128);
  const shadowMap=new CanvasTexture(shadowCtx.canvas);
  const shadowMat=new MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});
  function shade(parent:Group|Scene,x:number,y:number,z:number,w:number,d:number) {
    const mesh=new Mesh(new PlaneGeometry(w,d),shadowMat);
    mesh.rotation.x=-Math.PI/2; mesh.position.set(x,y,z); parent.add(mesh);
    return mesh;
  }
  const base=shade(scene,0,-.28,0,10,5);
  const grain=texture(1024,512);
  let seed=18;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  for(let j=0;j<32;j++){
    const x=j*32;
    grain.fillStyle=['#dabb97','#e8c9a7','#e2c09c','#e5c6a2'][j%4]; grain.fillRect(x,0,32,512);
    grain.fillStyle='#80563466'; grain.fillRect(x,0,1,512);grain.fillRect(x,rand()*512,32,1);
    for(let k=0;k<70;k++){
      grain.fillStyle=k%2?'#ffffff20':'#81502a16';
      grain.fillRect(x+rand()*32,rand()*600-100,rand()+.3,rand()*180);
    }
  }
  // Raking sunlight through three mullions. Bake it into the floor once.
  const sun=grain.createLinearGradient(450,0,1024,0);
  sun.addColorStop(0,'#fff7df00'); sun.addColorStop(1,'#fff6d6bb');
  grain.fillStyle=sun;
  for (let i=0;i<3;i++) {
    const y=12+i*135;
    grain.beginPath(); grain.moveTo(1024,y); grain.lineTo(1024,y+117);
    grain.lineTo(400,y+345); grain.lineTo(400,y+228); grain.fill();
  }
  const wood=new CanvasTexture(grain.canvas); wood.colorSpace=SRGBColorSpace;
  const planks=new Mesh(new PlaneGeometry(7.6,3.6),new MeshLambertMaterial({map:wood}));
  planks.rotation.x=-Math.PI/2; planks.position.y=.002; floor.add(planks);
  box(floor,oak,0,-.095,0,7.6,.19,3.6);
  box(floor,dark,0,-.204,0,7.49,.035,3.49);
  shade(floor,-2,.012,-.55,4.4,2.7); shade(floor,0,.014,-.68,1.8,1.9);
  shade(floor,2,.013,-.08,3.65,3.6);

  // Fluted stone feature wall with bronze reveals and a mirrored centre.
  box(back,'#b7a289',0,1.5,-1.73,7.6,3,.14);
  for(const sign of [-1,1]){
    for(let j=0;j<3;j++) box(back,j===1?'#e7d6c2':ivory,sign*(.84+j*.65),1.5,-1.625,.639,2.99,.09);
    box(back,'#cbb39d',sign*3.3,1.5,-1.63,.91,2.99,.09);
    for(let j=0;j<12;j++) box(back,linen,sign*(2.49+j*.032),1.5,-1.57,.021,3,.075);
    box(back,gold,sign*2.89,1.5,-1.55,.035,3,.032);
    box(back,bronze,sign*1.48,1.16,-1.56,1.95,.07,.05);
    box(back,bronze,sign*3.32,2.28,-1.56,.87,.035,.05);
    box(back,dark,sign*.38,1.5,-1.62,.25,3,.12);
    box(back,gold,sign*.51,1.5,-1.54,.02,3,.05);
    box(back,'#fff5bf',sign*1.86,2.91,-1.53,3.4,.045,.09);
  }
  box(back,'#eadacb',0,1.5,-1.59,.48,3,.15);
  const wash=texture(256,128);
  const glow=wash.createLinearGradient(0,0,0,128);
  glow.addColorStop(0,'#fff1bacc');glow.addColorStop(.31,'#ffe2a809');
  glow.addColorStop(.68,'#59321e16');glow.addColorStop(1,'#36140775');
  wash.fillStyle=glow; wash.fillRect(0,0,256,128);
  const washMap=new CanvasTexture(wash.canvas); washMap.colorSpace=SRGBColorSpace;
  const lightPanel=new Mesh(new PlaneGeometry(7.32,2.99),new MeshBasicMaterial({
    map:washMap,transparent:true,depthWrite:false
  }));
  lightPanel.position.set(0,1.5,-1.47);back.add(lightPanel);
  box(left,'#eddfcd',-3.73,1.5,0,.14,3,3.6);
  box(left,dark,-3.64,1.26,.28,.06,2.52,1.35);
  box(left,oak,-3.6,1.24,.28,.05,2.47,1.29);
  box(left,dark,-3.55,1.08,-.14,.07,.35,.08);
  box(left,gold,-3.48,1.07,-.03,.12,.033,.27);
  box(left,bronze,-3.62,.06,0,.07,.12,3.6);

  const glass=new Mesh(new BoxGeometry(.04,2.94,3.5),new MeshBasicMaterial({
    color:0x9dc9d0, transparent:true, opacity:.31, depthWrite:false
  }));
  glass.position.set(3.72,1.5,0);right.add(glass);
  for(const z of [-1.75,-.6,.6,1.75]) box(right,dark,3.72,1.5,z,.115,3,.055);
  for(const y of [.05,2.95]) box(right,bronze,3.72,y,0,.14,.1,3.6);
  for(let j=0;j<9;j++) box(right,j%2?linen:ivory,3.51+.045*(j%2),1.52,-1.49+j*.085,.14,2.89,.12,.055);
  // Suspended tray ceiling, with an inset luminous perimeter.
  box(lid,linen,0,3.09,0,7.6,.18,3.6);
  for(const z of [-1.54,1.54]) box(lid,bronze,0,3.188,z,7.1,.025,.055);
  for(const x of [-3.52,3.52]) box(lid,bronze,x,3.188,0,.055,.025,3.1);
  box(lid,'#fff8d0',0,3.02,1.802,7.45,.045,.01);
  box(lid,'#f9ecda',1.89,3.21,0,2.56,.075,1.87,.036);
  box(lid,gold,1.89,3.25,0,2.36,.03,1.67,.014);
  box(lid,ivory,1.89,3.27,0,2.22,.023,1.53);

  // Curved sectional sofa with individual seat pads, tufted backs and piping.
  box(sofa,dark,-2,.14,-.63,2.64,.18,1.1,.08);
  box(sofa,linen,-2,.29,-.63,2.94,.32,1.27,.15);
  for(let j=0;j<4;j++){
    const x=-3.095+j*.73;
    box(sofa,ivory,x,.54,-.58,.736,.36,1.25,.158);
    for(let k=0;k<2;k++) box(sofa,ivory,x,.83+k*.32,-1.075-k*.06,.745,.39,.43,.164,-.14);
    box(sofa,bronze,x,.39,.04,.026,.12,.028);
  }
  box(sofa,'#ac7053',-2.48,.97,-.72,.67,.64,.25,.118,-.25,.08,-.17);
  box(sofa,'#e1c3a9',-1.21,.91,-.79,.54,.51,.26,.1,-.24,-.16,.18);

  // Upholstered bed, inset platform, rug, pillows and draped cocoa throw.
  box(bed,'#dbc8b1',2,.047,0,3,.062,3.12,.03);
  box(bed,linen,2,.29,-.14,2.65,.41,2.72,.13);
  box(bed,ivory,2,.61,-.12,2.59,.33,2.65,.15);
  for(const sign of [-1,1]){
    box(bed,linen,2+sign*.64,1,-1.36,1.32,1.07,.29,.14,0,0,.05*sign);
    box(bed,ivory,2+sign*.56,.97,-.98,1.09,.52,.37,.16,-.37);
    box(bed,sign<0?'#a36549':'#b69b88',2+sign*.36,.92,-.64,.62,.45,.24,.1,-.22,0,.09*sign);
    box(bed,'#945839',2+sign*1.295,.58,.31,.081,.5,1.03,.038);
  }
  box(bed,'#995d40',2,.808,.31,2.66,.102,1.05,.05);
  box(bed,'#b07955',2,.863,-.12,2.64,.074,.21,.035);

  // Vanity and halo mirror.
  for(const x of [-.46,.46]) box(desk,bronze,x,.43,-1.1,.063,.86,.51);
  box(desk,'#784833',0,.85,-1.11,1.12,.185,.62,.035);
  for(let j=0;j<20;j++) box(desk,oak,j*.055-.52,.86,-.795,.02,.145,.02);
  add(desk,new CircleGeometry(.33,40),'#aec4c8',0,1.39,-1.27);
  add(desk,new TorusGeometry(.34,.032,8,44),gold,0,1.39,-1.26);
  add(desk,new TorusGeometry(.31,.016,6,44),'#fffbc4',0,1.39,-1.23);
  box(desk,'#e8e7db',-.079,1.45,-1.25,.049,.39,.01,0,0,-.55);
  box(desk,'#e8e7db',-.015,1.45,-1.25,.014,.32,.01,0,0,-.55);
  for(let j=0;j<3;j++){
    const x=.25+j*.095;
    box(desk,j===1?dark:gold,x,1,-.96,.08,.13+j*.028,.08,.012);
    box(desk,bronze,x,1.09+j*.014,-.96,.04,.05,.04);
  }
  box(desk,bronze,0,1,-1.27,.045,.19,.04);
  for(const x of [-.27,.27]) for(const z of [-.56,-.09]) box(desk,dark,x,.26,z,.042,.52,.042);
  box(desk,ivory,0,.52,-.33,.69,.16,.58,.08);
  box(desk,linen,0,.79,-.03,.72,.44,.16,.08);
  for(const [group,geos] of batches){
    group.add(new Mesh(mergeGeometries(geos),solid));
    geos.forEach(g=>g.dispose());
  }
  batches.clear();

  const view={width:9,angle:.09,pitch:.177};
  const motion=gsap.timeline({paused:true,defaults:{ease:'power2.inOut'}})
    .to(view,{width:12.85,angle:.30,pitch:.283,duration:.75},0)
    .to(lid.position,{y:1.82,duration:.39},.10)
    .to(right.position,{x:1.56,duration:.38},.27)
    .to(left.position,{x:-1.56,duration:.38},.34)
    .to(back.position,{z:-.78,y:-.04,duration:.39},.41)
    .to(sofa.position,{x:-.26,y:.31,z:.52,duration:.35},.52)
    .to(desk.position,{y:.4,z:.45,duration:.34},.55)
    .to(bed.position,{x:.24,y:.26,z:.46,duration:.34},.59)
    .to(floor.position,{y:-1.15,duration:.33},.67);
  let last=-1;
  function draw(value:number, force=false) {
    if (!force && Math.abs(value-last)<.0001) return;
    last=value;
    motion.progress(value);
    base.position.y=floor.position.y-.28;
    const half=view.width/2;
    const height=half*canvas.height/canvas.width;
    camera.left=-half;camera.right=half;camera.top=height;camera.bottom=-height;
    camera.position.set(15*Math.sin(view.angle),1.68+15*Math.tan(view.pitch),15*Math.cos(view.angle));
    camera.lookAt(0,1.68,0);camera.updateProjectionMatrix();
    renderer.render(scene,camera);
    canvas.dataset.room=String(Math.round(value*100));
  }
  function resize(){
    const scale=Math.min(window.devicePixelRatio,1.75,1170/Math.max(1,canvas.clientWidth));
    renderer.setSize(Math.max(1,canvas.clientWidth*scale),Math.max(1,canvas.clientHeight*scale),false);
    draw(Math.max(0,last),true);
  }
  const observer=new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  return {draw,dispose(){
    observer.disconnect();
    motion.kill();
    scene.traverse(node=>{
      if(node instanceof Mesh) node.geometry.dispose();
    });
    solid.dispose();glass.material.dispose();shadowMat.dispose();planks.material.dispose();
    lightPanel.material.dispose();washMap.dispose();shadowMap.dispose();wood.dispose();renderer.dispose();
    delete canvas.dataset.room;
  }};
}
