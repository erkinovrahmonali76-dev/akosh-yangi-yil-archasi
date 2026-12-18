import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export class TreeScene {
  constructor(canvas) {
    this.canvas = canvas
    this.isMobile = window.innerWidth < 760
    this.reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    this.renderer.setClearColor(0x000000, 0)
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.12
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
    this.camera.position.set(0, 2.7, 10.6)
    this.clock = new THREE.Clock()
    this.elapsed = 0
    this.ready = false
    this.onReady = null
    this.width = 1; this.height = 1; this.pixelRatio = 1
    this.stageTarget = 0
    this.scaleCurrent = 0.42; this.scaleTarget = 0.42; this.scaleVel = 0
    this.lightStageCurrent = 0; this.lightStageTarget = 0
    this.lightBurst = 0; this.shake = 0
    this.waveActive = false; this.waveTime = 0
    this.starActive = false; this.starPop = 0.001; this.starTarget = 0; this.starVel = 0; this.starLightTarget = 0
    this.pointer = { x: 0, y: 0, targetX: 0, targetY: 0 }
    this.dragging = false; this.lastDragX = 0; this.dragOffset = 0
    this.ornaments = []; this.snowflakes = []; this.gifts = []; this.allDecor = []
    this.glowTexture = this.makeGlowTexture()
    this.flareTexture = this.makeStarFlareTexture()
    this.snowflakeTexture = this.makeSnowflakeTexture()
    this.setupEnvironment(); this.setupLights(); this.setupBase(); this.setupTree(); this.setupOrnaments(); this.setupLightsOnTree(); this.setupSnowflakes(); this.setupGifts(); this.setupStar(); this.setupDust(); this.setupInteraction()
    this.resizeObserver = new ResizeObserver(() => this.resize())
    this.resizeObserver.observe(canvas.parentElement || canvas)
    this.resize()
    this.animate = this.animate.bind(this)
    requestAnimationFrame(this.animate)
  }
  makeGlowTexture() { const c = document.createElement('canvas'); c.width=64; c.height=64; const ctx=c.getContext('2d'); const g=ctx.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,255,1)'); g.addColorStop(1,'rgba(255,255,255,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,64,64); return new THREE.CanvasTexture(c) }
  makeStarFlareTexture() { const c=document.createElement('canvas'); c.width=128; c.height=128; const ctx=c.getContext('2d'); const g=ctx.createRadialGradient(64,64,0,64,64,64); g.addColorStop(0,'rgba(255,248,220,1)'); g.addColorStop(1,'rgba(255,180,60,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,128,128); return new THREE.CanvasTexture(c) }
  makeSnowflakeTexture() { const c=document.createElement('canvas'); c.width=64; c.height=64; const ctx=c.getContext('2d'); ctx.fillStyle='rgba(225,245,255,0.9)'; ctx.beginPath(); ctx.arc(32,32,8,0,Math.PI*2); ctx.fill(); return new THREE.CanvasTexture(c) }
  setupEnvironment() { const pmrem=new THREE.PMREMGenerator(this.renderer); const room=new RoomEnvironment(); const env=pmrem.fromScene(room,0.04).texture; this.scene.environment=env; this.scene.environmentIntensity=0.58; room.dispose?.(); pmrem.dispose() }
  setupLights() { const hemi=new THREE.HemisphereLight(0x9ec5ff,0x0a0f2a,1.15); this.scene.add(hemi); const key=new THREE.DirectionalLight(0xfff4e0,2.05); key.position.set(5.5,9.5,7.5); this.scene.add(key); const blue=new THREE.PointLight(0x3b82f6,38,16,2); blue.position.set(-4.5,3.6,3.2); this.scene.add(blue); const violet=new THREE.PointLight(0xa855f7,32,16,2); violet.position.set(4.2,2.6,-2.4); this.scene.add(violet); this.correctLight=new THREE.PointLight(0x34d399,0,10,2); this.correctLight.position.set(0,2.6,3.2); this.scene.add(this.correctLight); this.wrongLight=new THREE.PointLight(0xff3355,0,10,2); this.wrongLight.position.set(0,2.6,3.2); this.scene.add(this.wrongLight) }
  setupBase() { const snow=new THREE.Mesh(new THREE.SphereGeometry(3.05,48,24), new THREE.MeshStandardMaterial({color:0xbfd4f0,roughness:0.88})); snow.scale.set(1,0.13,1); snow.position.y=-0.12; this.scene.add(snow); const podium=new THREE.Mesh(new THREE.CylinderGeometry(3.36,3.52,0.18,64), new THREE.MeshStandardMaterial({color:0x0a1230,metalness:0.72,roughness:0.24})); podium.position.y=-0.24; this.scene.add(podium) }
  setupTree() { this.treeGroup=new THREE.Group(); this.treeGroup.scale.setScalar(0.42); this.scene.add(this.treeGroup); const trunk=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.3,1.55,14), new THREE.MeshStandardMaterial({color:0x5a3a22})); trunk.position.y=0.78; this.treeGroup.add(trunk); const foliageMat=new THREE.MeshStandardMaterial({color:0x0f5a3a,roughness:0.8}); for(let i=0;i<9;i++){ const t=i/8; const r=2.02*Math.pow(1-t,0.88)+0.11; const h=1.55; const cone=new THREE.Mesh(new THREE.ConeGeometry(r,h,32), foliageMat); cone.position.y=0.82+t*(5.9-1.55-0.82); this.treeGroup.add(cone) } }
  setupOrnaments() { this.ornamentGroup=new THREE.Group(); this.treeGroup.add(this.ornamentGroup) }
  setupLightsOnTree() { this.lightsGroup=new THREE.Group(); this.treeGroup.add(this.lightsGroup) }
  setupSnowflakes() { this.snowflakeGroup=new THREE.Group(); this.treeGroup.add(this.snowflakeGroup) }
  setupGifts() { this.giftGroup=new THREE.Group(); this.scene.add(this.giftGroup) }
  setupStar() { this.starGroup=new THREE.Group(); this.starGroup.position.set(0,6.08,0); this.starGroup.visible=false; this.starGroup.scale.setScalar(0.001); this.treeGroup.add(this.starGroup); const starMat=new THREE.MeshStandardMaterial({color:0xffd166,emissive:0xffb703,emissiveIntensity:1.45}); this.starMesh=new THREE.Mesh(new THREE.SphereGeometry(0.4,16,12), starMat); this.starGroup.add(this.starMesh); this.starLight=new THREE.PointLight(0xffd166,0,14,2); this.starGroup.add(this.starLight) }
  setupDust() { const positions=new Float32Array(130*3); const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(positions,3)); this.dust=new THREE.Points(geo,new THREE.PointsMaterial({size:0.075,color:0x93c5fd,transparent:true,opacity:0.45})); this.scene.add(this.dust) }
  setupInteraction() { this.onPointerMove=(e)=>{ const r=this.canvas.getBoundingClientRect(); if(!r.width) return; this.pointer.targetX=((e.clientX-r.left)/r.width)*2-1; this.pointer.targetY=((e.clientY-r.top)/r.height)*2-1 }; this.onPointerDown=(e)=>{ this.dragging=true; this.lastDragX=e.clientX; this.canvas.style.cursor='grabbing' }; this.onPointerUp=()=>{ this.dragging=false; this.canvas.style.cursor='grab' }; this.canvas.addEventListener('pointerdown',this.onPointerDown); window.addEventListener('pointermove',this.onPointerMove,{passive:true}); window.addEventListener('pointerup',this.onPointerUp) }
  resize() { const p=this.canvas.parentElement; const w=p?p.clientWidth:this.canvas.clientWidth; const h=p?p.clientHeight:this.canvas.clientHeight; if(!w||!h) return; this.width=w; this.height=h; this.pixelRatio=Math.min(window.devicePixelRatio||1,2); this.renderer.setPixelRatio(this.pixelRatio); this.renderer.setSize(w,h,false); this.camera.aspect=w/h; this.camera.updateProjectionMatrix() }
  setStage(stage,{instant=false}={}) { const c=Math.min(20,Math.max(0,Math.round(stage))); this.stageTarget=c; this.scaleTarget=0.42+(1.0-0.42)*(c/20) }
  pulseCorrect() { this.lightBurst=1.0; this.correctLight.intensity=15 }
  pulseWrong() { this.shake=1; this.wrongLight.intensity=13 }
  finish({perfect=false}={}) { this.stageTarget=20; this.scaleTarget=1.0; this.starActive=true; this.starGroup.visible=true; this.starPop=0.001; this.starTarget=perfect?1.28:0.86; this.starLightTarget=perfect?28:13 }
  reset() { this.setStage(0,{instant:true}); this.dragOffset=0; this.pointer.targetX=0; this.pointer.targetY=0; this.pointer.x=0; this.pointer.y=0; this.dragging=false; this.canvas.style.cursor='grab' }
  updateDecor(dt,elapsed){}
  updateCamera(dt){ const lookY=0.15+3.1*this.scaleCurrent; const z=(9.6+2.1*this.scaleCurrent)*Math.max(1,0.92/(this.width/Math.max(1,this.height))); this.camera.position.x+=(this.pointer.x*0.55-this.camera.position.x)*0.3; this.camera.position.y+=(lookY+0.85+this.pointer.y*0.25-this.camera.position.y)*0.3; this.camera.position.z+=(z-this.camera.position.z)*0.3; this.camera.lookAt(0,lookY,0) }
  animate() { requestAnimationFrame(this.animate); const dt=Math.min(this.clock.getDelta(),0.05); this.elapsed+=dt; const elapsed=this.elapsed; const stiffness=72; const damping=13; this.scaleVel+=(this.scaleTarget-this.scaleCurrent)*stiffness*dt; this.scaleVel*=Math.exp(-damping*dt); this.scaleCurrent+=this.scaleVel*dt; if(Math.abs(this.scaleTarget-this.scaleCurrent)<0.0004&&Math.abs(this.scaleVel)<0.0004){this.scaleCurrent=this.scaleTarget;this.scaleVel=0} this.treeGroup.scale.setScalar(this.scaleCurrent); this.shake=Math.max(0,this.shake-dt*3.2); this.treeGroup.position.x=Math.sin(elapsed*48)*0.045*this.shake; this.pointer.x+=(this.pointer.targetX-this.pointer.x)*0.25; this.pointer.y+=(this.pointer.targetY-this.pointer.y)*0.25; if(!this.dragging){this.dragOffset+=(0-this.dragOffset)*0.3} this.treeGroup.rotation.y=Math.sin(elapsed*0.22)*0.28+this.pointer.x*0.22+this.dragOffset; if(this.starActive){ this.starVel+=(this.starTarget-this.starPop)*120*dt; this.starVel*=Math.exp(-11*dt); this.starPop+=this.starVel*dt; if(this.starPop<0.001)this.starPop=0.001; this.starGroup.scale.setScalar(this.starPop); this.starMesh.rotation.y=Math.sin(elapsed*0.9)*0.28; const ratio=Math.min(1,this.starPop/Math.max(0.001,this.starTarget)); this.starLight.intensity+=(this.starLightTarget-this.starLight.intensity)*0.3 } this.correctLight.intensity+=(0-this.correctLight.intensity)*0.3; this.wrongLight.intensity+=(0-this.wrongLight.intensity)*0.3; if(this.dust){this.dust.rotation.y=elapsed*0.015} this.updateCamera(dt); this.renderer.render(this.scene,this.camera); if(!this.ready){this.ready=true; this.onReady?.()} }
}
