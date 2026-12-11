import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { contactName, messages } from './language.js';
import { contacts } from './fingerings.js';

const linked = {
  footC: ['lowc'], footCs: ['lowc', 'csharp'], footEb: ['eb'],
  linkedG: ['l3'], linkedFs: ['r1', 'r2', 'r3'], linkedBb: ['l2', 'r1', 'thumbBb', 'leverBb'], linkedB: ['thumb', 'thumbBb']
};
const clamp = THREE.MathUtils.clamp;
const colours = { Left: '#ffbf78', Right: '#75e0bd' };
const keyColours = { Left: colours.Left, Right: '#51CBA6' };

export async function createViewer(getKeys, getLanguage) {
  const host = document.querySelector('#space');
  const overlay = document.querySelector('#leaders');
  const rear = document.querySelector('#rear');
  const thumbView = rear.closest('.inset');
  const ctx = overlay.getContext('2d');
  const labelFont = '12px ' + getComputedStyle(overlay).fontFamily;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.autoClear = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  host.append(renderer.domElement);
  const scene = new THREE.Scene();
  // Long studio softboxes give polished silver a dark edge and narrow reflections.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color(0x303a39);
  for (const [y,z,height,intensity] of [[3,2,1.3,4],[-3,1,.65,2.4],[1,-3,2.1,2.6],[0,3,.2,3.8]]) {
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(12,height),
      new THREE.MeshBasicMaterial({ color:new THREE.Color().setScalar(intensity),side:THREE.DoubleSide }));
    panel.position.set(0,y,z); panel.lookAt(0,0,0); studio.add(panel);
  }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(studio,.015).texture;
  pmrem.dispose();
  studio.children.forEach(panel => { panel.geometry.dispose(); panel.material.dispose(); });
  scene.add(new THREE.HemisphereLight(0xfff8e9, 0x7d9d97, .35));
  const gltf = await new GLTFLoader().loadAsync('./assets/concert-flute.glb');
  gltf.scene.traverse(mesh => {
    if (!mesh.isMesh) return;
    mesh.material.metalnessMap = null;
    mesh.material.roughnessMap = null;
    mesh.material.metalness = .94;
    mesh.material.roughness = .21;
  });
  scene.add(gltf.scene);
  const parts = {};
  const anchors = {};
  for (const id of [...Object.keys(contacts), ...Object.keys(linked)]) {
    const group = gltf.scene.getObjectByName(id);
    const surface = group.isMesh ? group : group.children.find(child => child.isMesh);
    const direction = ['thumb', 'thumbBb', 'footEb'].includes(id) ? 1 : -1;
    parts[id] = { group, surface, original: surface.material, direction, travel: 0, target: 0 };
    anchors[id] = new THREE.Vector3(...group.userData.contactCenter);
  }
  const highlights = Object.fromEntries(Object.entries(keyColours).map(([hand, color]) =>
    [hand, new THREE.MeshStandardMaterial({ color, metalness: .34, roughness: .26, emissive: color, emissiveIntensity: .21 })]));
  const camera = new THREE.OrthographicCamera();
  const rearCamera = new THREE.OrthographicCamera();
  let active;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let angle, yaw, zoom;
  let request = 0;
  let width = 0, height = 0, ratio = 1;
  function reset() { angle = .76; yaw = -.085; zoom = 1; invalidate(); }
  function invalidate() {
    if (!request) request = requestAnimationFrame(draw);
  }
  function setKeys(keys, animate = true) {
    active = new Set(keys);
    const now = performance.now();
    for (const [id, part] of Object.entries(parts)) {
      const touch = active.has(id);
      const target = touch || linked[id]?.some(key => active.has(key)) ? 1 : 0;
      if (target !== part.target) {
        part.from = part.travel;
        part.started = now;
        part.target = target;
      }
      if (!animate || reducedMotion.matches) part.travel = target;
      part.surface.material = touch ? highlights[contacts[id][0]] : part.original;
    }
    invalidate();
  }
  function moveKeys(now) {
    for (const part of Object.values(parts)) {
      if (part.travel !== part.target) {
        const progress = reducedMotion.matches ? 1 : clamp((now - part.started) / 120, 0, 1);
        part.travel = part.target + (part.from - part.target) * (1 - progress) ** 2;
        if (progress < 1) invalidate();
      }
      const offset = part.direction * part.travel;
      part.group.position.set(0, offset * .0016, offset * .0012);
    }
  }
  function aim(cam, target, roll, turn, span, aspect) {
    const direction = new THREE.Vector3(Math.sin(turn), Math.cos(turn)*Math.cos(roll), Math.cos(turn)*Math.sin(roll));
    cam.position.copy(target).addScaledVector(direction, 1);
    cam.up.set(0,-Math.sin(roll),Math.cos(roll));
    cam.lookAt(target);
    cam.left = -span / 2; cam.right = span / 2;
    cam.top = span / (2 * aspect); cam.bottom = -cam.top;
    cam.near = .1; cam.far = 2;
    cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }
  function labelPositions() {
    const items = [];
    const language = getLanguage();
    for (const id of active) {
      if (id === 'thumb' || id === 'thumbBb') continue;
      const point = anchors[id].clone().add(parts[id].group.position).project(camera);
      if (Math.abs(point.x) > .99 || Math.abs(point.y) > .93) continue;
      const [hand, finger, key] = contacts[id];
      const fingerLabel = contactName(finger, language, width < 500);
      const keyLabel = key && contactName(key, language).replace(/ (lever|key|roller)$/, '');
      const label = width >= 650 && keyLabel ? fingerLabel + ' · ' + keyLabel : fingerLabel;
      const x = (point.x + 1) * width / 2;
      const y = (1 - point.y) * height / 2;
      items.push({ x, y, label, hand, w: ctx.measureText(label).width });
    }
    // A separate row per hand keeps adjacent key leaders from crossing.
    for (const hand of ['Left','Right']) {
      const row = items.filter(item => item.hand === hand).sort((a,b) => a.x-b.x);
      if (!row.length) continue;
      const heading = hand === 'Left' ? messages[language].left : messages[language].right;
      const headingWidth = ctx.measureText(heading).width;
      let edge = 6 + headingWidth + 8;
      for (const item of row) {
        item.left = Math.max(edge, item.x - item.w/2);
        edge = item.left + item.w + 12;
      }
      edge = width - 6;
      for (const item of [...row].reverse()) {
        item.left = Math.min(item.left,edge-item.w);
        edge = item.left - 12;
      }
      const headingX = row[0].left - headingWidth - 8;
      let y = height * (hand === 'Left' ? .37 : .77);
      if (hand === 'Right' && y + 10 > thumbView.offsetTop) {
        const left = thumbView.offsetLeft;
        const right = left + thumbView.offsetWidth;
        if (headingX < right && row.at(-1).left + row.at(-1).w > left) {
          y = thumbView.offsetTop - 14;
        }
      }
      ctx.fillStyle = colours[hand];
      ctx.fillText(heading, headingX, y + 4);
      for (const item of row) {
        const endX = item.left + item.w / 2;
        ctx.strokeStyle = colours[hand];
        ctx.beginPath();
        ctx.moveTo(item.x, item.y);
        ctx.lineTo(endX, y + (hand === 'Left' ? 8 : -8));
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(item.x, item.y, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillText(item.label, item.left, y + 4);
      }
    }
  }
  function draw(now) {
    request = 0;
    const rect = host.getBoundingClientRect();
    const w = Math.round(rect.width), h = Math.round(rect.height);
    if (!w || !h) return;
    moveKeys(now);
    if (w!==width || h!==height || ratio!==Math.min(devicePixelRatio,2)) {
      width=w; height=h; ratio=Math.min(devicePixelRatio,2);
      renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
      overlay.width=w*ratio;overlay.height=h*ratio;
    }
    const mobile = w < 650;
    const span = (mobile ? .46 : .72) / zoom;
    const center = .29 + (mobile ? 0 : .044 / zoom);
    aim(camera,new THREE.Vector3(center,.014,0),angle,yaw,span,w/h);
    // Raise the head slightly so the player's left-to-right orientation reads clearly.
    camera.rotateZ(-.055);camera.updateMatrixWorld();
    renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.clear();
    renderer.render(scene,camera);
    const r = rear.getBoundingClientRect();
    aim(rearCamera,new THREE.Vector3(.423,.006,-.008),-2.25,0,.082,r.width/r.height);
    // Keep head-to-foot order consistent with the main view when looking underneath.
    const bottom = h-(r.bottom-rect.top);
    renderer.setScissorTest(true);renderer.setScissor(r.left-rect.left,bottom,r.width,r.height);
    renderer.setViewport(r.left-rect.left,bottom,r.width,r.height);
    renderer.clear();renderer.render(scene,rearCamera);renderer.setScissorTest(false);
    ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,w,h);
    ctx.font = labelFont;
    labelPositions();
    document.querySelector('#zoomin').disabled = zoom>=2;
    document.querySelector('#zoomout').disabled = zoom<=.8;
  }
  const changeZoom = factor => { zoom=clamp(zoom*factor,.8,2);invalidate(); };
  let drag;
  host.addEventListener('pointerdown', e => { drag={ id:e.pointerId,x:e.clientX,y:e.clientY };host.setPointerCapture(e.pointerId); });
  host.addEventListener('pointermove', e => {
    if (!drag || e.pointerId!==drag.id) return;
    yaw=clamp(yaw+(e.clientX-drag.x)*.007,-1.15,1.15);
    angle+=(e.clientY-drag.y)*.017;
    drag.x=e.clientX;drag.y=e.clientY;invalidate();
  });
  host.addEventListener('lostpointercapture',()=>{drag=null;});
  host.addEventListener('keydown',e=>{
    switch(e.key){
      case 'ArrowUp': angle-=.16;break; case 'ArrowDown':angle+=.16;break;
      case 'ArrowLeft':yaw=clamp(yaw-.1,-1.15,1.15);break;
      case 'ArrowRight':yaw=clamp(yaw+.1,-1.15,1.15);break;
      case '+':case '=':changeZoom(1.2);break; case '-':changeZoom(1/1.2);break;
      case 'Home':reset();break; default:return;
    }
    e.preventDefault();invalidate();
  });
  document.querySelector('#zoomin').onclick=()=>changeZoom(1.25);
  document.querySelector('#zoomout').onclick=()=>changeZoom(.8);
  document.querySelector('#reset').onclick=reset;
  new ResizeObserver(invalidate).observe(host);
  document.fonts.ready.then(invalidate);
  document.fonts.addEventListener('loadingdone', invalidate);
  reset();
  setKeys(getKeys(), false);
  return { setKeys };
}
