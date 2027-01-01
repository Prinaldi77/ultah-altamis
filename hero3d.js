/* =========================================================
   Interactive 3D Roblox-Style Altamis Character (Three.js r187)
   Seamless transparent studio render directly on #F5F2ED paper
   ========================================================= */

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const canvas = document.getElementById("roblox-canvas");
const stageEl = document.getElementById("roblox-stage");

if (canvas && stageEl) {
  initHero3D();
}

function makeFaceTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");

  g.fillStyle = "#f4c29f";
  g.fillRect(0, 0, 512, 512);

  g.fillStyle = "rgba(229, 57, 53, 0.2)";
  g.beginPath();
  g.ellipse(138, 316, 40, 24, 0, 0, Math.PI * 2);
  g.ellipse(374, 316, 40, 24, 0, 0, Math.PI * 2);
  g.fill();

  g.strokeStyle = "#18181b";
  g.lineWidth = 18;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(148, 200);
  g.quadraticCurveTo(184, 178, 218, 198);
  g.moveTo(294, 198);
  g.quadraticCurveTo(328, 178, 364, 200);
  g.stroke();

  g.fillStyle = "#18181b";
  g.beginPath();
  g.ellipse(184, 255, 24, 30, 0, 0, Math.PI * 2);
  g.ellipse(328, 255, 24, 30, 0, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#ffffff";
  g.beginPath();
  g.arc(176, 242, 9, 0, Math.PI * 2);
  g.arc(320, 242, 9, 0, Math.PI * 2);
  g.fill();

  g.fillStyle = "#18181b";
  g.beginPath();
  g.arc(256, 326, 66, 0.08 * Math.PI, 0.92 * Math.PI);
  g.closePath();
  g.fill();

  g.fillStyle = "#ffffff";
  g.fillRect(202, 326, 108, 19);

  g.fillStyle = "#e53935";
  g.beginPath();
  g.ellipse(256, 376, 30, 15, 0, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeShirtTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");

  g.fillStyle = "#1d4ed8";
  g.fillRect(0, 0, 512, 185);

  g.fillStyle = "#f5f2ed";
  g.fillRect(0, 185, 512, 96);

  g.fillStyle = "#f5b800";
  g.fillRect(0, 281, 512, 231);

  g.fillStyle = "#1d4ed8";
  g.fillRect(0, 466, 512, 46);

  g.fillStyle = "#eae5dc";
  g.beginPath();
  g.moveTo(155, 0);
  g.lineTo(256, 78);
  g.lineTo(357, 0);
  g.closePath();
  g.fill();

  g.strokeStyle = "rgba(140, 95, 0, 0.35)";
  g.lineWidth = 8;
  g.beginPath();
  g.roundRect(104, 300, 304, 134, 24);
  g.stroke();

  g.fillStyle = "#f5b800";
  g.beginPath();
  g.arc(364, 122, 24, 0, Math.PI * 2);
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeHatTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d");

  const colors = ["#e53935", "#f5b800", "#1d4ed8", "#eae5dc"];
  const stripeW = 512 / colors.length;
  colors.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(i * stripeW, 0, stripeW + 2, 256);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function initHero3D() {
  const scene = new THREE.Scene();

  const width = Math.max(stageEl.clientWidth, 280);
  const height = Math.max(stageEl.clientHeight, 300);

  const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
  camera.position.set(1.0, 2.3, 8.7);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const hemi = new THREE.HemisphereLight(0xfffdf8, 0xd9d2c5, 1.35);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.85);
  keyLight.position.set(2.6, 9.2, 5.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.near = 1;
  keyLight.shadow.camera.far = 22;
  keyLight.shadow.camera.left = -4.8;
  keyLight.shadow.camera.right = 4.8;
  keyLight.shadow.camera.top = 5.5;
  keyLight.shadow.camera.bottom = -2.8;
  keyLight.shadow.bias = -0.0005;
  scene.add(keyLight);

  // Explicit pan-y so vertical mobile touch scrolling never gets trapped
  canvas.style.touchAction = "pan-y";

  const rimLight = new THREE.DirectionalLight(0xf5e8c7, 0.75);
  rimLight.position.set(-4, 4, -4);
  scene.add(rimLight);

  // Horizontal-only rotation group (keeps vertical mobile scroll native)
  const stagePivot = new THREE.Group();
  scene.add(stagePivot);

  camera.lookAt(0, 1.72, 0);

  // Materials tuned to the editorial palette
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c29f, roughness: 0.52 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.64 });
  const blueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.4 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.58 });
  const sandalMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.35 });
  const plinthMat = new THREE.MeshStandardMaterial({ color: 0xeae5dc, roughness: 0.72 });
  const studMat = new THREE.MeshStandardMaterial({ color: 0xd9d3c7, roughness: 0.62 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf5b800,
    roughness: 0.25,
    metalness: 0.32,
  });

  // Seamless shadow catcher on the warm paper background
  const shadowFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.ShadowMaterial({ opacity: 0.16 })
  );
  shadowFloor.rotation.x = -Math.PI / 2;
  shadowFloor.position.y = -0.34;
  shadowFloor.receiveShadow = true;
  scene.add(shadowFloor);

  // Subtle architectural toy plinth (blends with #F5F2ED paper)
  const baseGroup = new THREE.Group();
  stagePivot.add(baseGroup);

  const plate = new THREE.Mesh(
    new RoundedBoxGeometry(3.1, 0.28, 3.1, 3, 0.06),
    plinthMat
  );
  plate.position.y = -0.18;
  plate.castShadow = true;
  plate.receiveShadow = true;
  baseGroup.add(plate);

  const studGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.07, 16);
  for (let gx = 0; gx < 4; gx++) {
    for (let gz = 0; gz < 4; gz++) {
      const stud = new THREE.Mesh(studGeo, studMat);
      stud.position.set(-1.02 + gx * 0.68, -0.01, -1.02 + gz * 0.68);
      stud.receiveShadow = true;
      baseGroup.add(stud);
    }
  }

  // Minimal orbiting golden block-stars
  const starsGroup = new THREE.Group();
  stagePivot.add(starsGroup);
  const starGeo = new THREE.OctahedronGeometry(0.13, 0);
  const orbitStars = [];
  for (let i = 0; i < 3; i++) {
    const s = new THREE.Mesh(starGeo, goldMat);
    const angle = (i / 3) * Math.PI * 2;
    s.userData = { angle, radius: 1.95, yBase: 1.8 + (i % 2) * 0.65 };
    s.castShadow = true;
    starsGroup.add(s);
    orbitStars.push(s);
  }

  // ---------- 3D Roblox Altamis Character ----------
  const hero = new THREE.Group();
  hero.position.y = 0.03;
  stagePivot.add(hero);

  function createLeg(xOffset) {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.08, 0);

    const leg = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 0.96, 0.56, 3, 0.08),
      pantsMat
    );
    leg.position.y = -0.48;
    leg.castShadow = true;
    leg.receiveShadow = true;
    pivot.add(leg);

    const sandal = new THREE.Mesh(
      new RoundedBoxGeometry(0.58, 0.16, 0.7, 3, 0.05),
      sandalMat
    );
    sandal.position.set(0, -1.0, 0.08);
    sandal.castShadow = true;
    pivot.add(sandal);

    return pivot;
  }

  const leftLeg = createLeg(-0.34);
  const rightLeg = createLeg(0.34);
  hero.add(leftLeg, rightLeg);

  const shirtTex = makeShirtTexture();
  const shirtFrontMat = new THREE.MeshStandardMaterial({ map: shirtTex, roughness: 0.45 });
  const torsoMats = [
    blueMat,
    blueMat,
    blueMat,
    new THREE.MeshStandardMaterial({ color: 0xf5b800, roughness: 0.45 }),
    shirtFrontMat,
    shirtFrontMat,
  ];
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.26, 1.24, 0.66), torsoMats);
  torso.position.y = 1.7;
  torso.castShadow = true;
  torso.receiveShadow = true;
  hero.add(torso);

  function createArm(side) {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.92, 2.22, 0);

    const sleeve = new THREE.Mesh(
      new RoundedBoxGeometry(0.48, 0.88, 0.48, 3, 0.09),
      blueMat
    );
    sleeve.position.y = -0.34;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(
      new RoundedBoxGeometry(0.42, 0.3, 0.42, 3, 0.08),
      skinMat
    );
    hand.position.y = -0.84;
    hand.castShadow = true;
    pivot.add(hand);

    return pivot;
  }

  const leftArm = createArm(-1);
  const rightArm = createArm(1);
  hero.add(leftArm, rightArm);

  // 3 Glossy Floating Balloons anchored upright to left hand
  const handAnchor = new THREE.Object3D();
  handAnchor.position.set(0, -0.86, 0.1);
  leftArm.add(handAnchor);

  const balloonCluster = new THREE.Group();
  hero.add(balloonCluster);

  const stringMat = new THREE.MeshBasicMaterial({ color: 0x3f3f46 });
  const balloonSpecs = [
    { x: -0.34, y: 1.55, z: 0.08, color: 0xe53935 },
    { x: 0.06, y: 1.84, z: -0.08, color: 0xf5b800 },
    { x: 0.36, y: 1.48, z: 0.16, color: 0x1d4ed8 },
  ];
  const balloonMeshes = [];

  balloonSpecs.forEach((spec, idx) => {
    const bGeo = new THREE.SphereGeometry(0.3, 24, 24);
    bGeo.scale(1, 1.15, 1);
    const bMat = new THREE.MeshPhysicalMaterial({
      color: spec.color,
      roughness: 0.18,
      clearcoat: 0.8,
      clearcoatRoughness: 0.12,
    });
    const b = new THREE.Mesh(bGeo, bMat);
    b.position.set(spec.x, spec.y, spec.z);
    b.castShadow = true;
    b.userData = { baseY: spec.y, phase: idx * 1.7 };
    balloonCluster.add(b);
    balloonMeshes.push(b);

    const curve = new THREE.LineCurve3(
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(spec.x, spec.y - 0.28, spec.z)
    );
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(6));
    const line = new THREE.Line(lineGeo, stringMat);
    balloonCluster.add(line);
  });

  const headGroup = new THREE.Group();
  headGroup.position.y = 2.36;
  hero.add(headGroup);

  const faceTex = makeFaceTexture();
  const headMats = [
    skinMat,
    skinMat,
    hairMat,
    skinMat,
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.45 }),
    skinMat,
  ];
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.92, 0.94), headMats);
  head.position.y = 0.5;
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  const hairTop = new THREE.Mesh(
    new RoundedBoxGeometry(1.06, 0.24, 1.02, 3, 0.08),
    hairMat
  );
  hairTop.position.set(0, 0.92, -0.02);
  hairTop.castShadow = true;
  headGroup.add(hairTop);

  const hairBack = new THREE.Mesh(
    new RoundedBoxGeometry(1.02, 0.52, 0.22, 3, 0.06),
    hairMat
  );
  hairBack.position.set(0, 0.62, -0.44);
  headGroup.add(hairBack);

  const hatTex = makeHatTexture();
  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.35, 0.7, 24),
    new THREE.MeshStandardMaterial({ map: hatTex, roughness: 0.38 })
  );
  hat.position.set(0.18, 1.31, 0.02);
  hat.rotation.z = -0.18;
  hat.castShadow = true;
  headGroup.add(hat);

  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 16), goldMat);
  pom.position.set(0.24, 1.66, 0.02);
  headGroup.add(pom);

  let activeAction = "idle";
  let actionTime = 0;

  function triggerAction(name) {
    activeAction = name;
    actionTime = 0;
    if (typeof window.onHero3DAction === "function") {
      window.onHero3DAction(name);
    }
  }

  // Axis-locked horizontal pointer drag so mobile vertical scroll stays smooth
  let pointerActive = false;
  let pointerId = null;
  let dragAxis = null;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let targetRotY = -0.2;
  let currentRotY = -0.2;
  let autoSpinPausedUntil = 0;

  canvas.addEventListener("pointerdown", (e) => {
    pointerActive = true;
    pointerId = e.pointerId;
    dragAxis = null;
    downX = e.clientX;
    downY = e.clientY;
    lastX = e.clientX;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!pointerActive || e.pointerId !== pointerId) return;
    const dx = e.clientX - downX;
    const dy = e.clientY - downY;

    if (!dragAxis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      dragAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    }

    if (dragAxis === "x") {
      const stepX = e.clientX - lastX;
      targetRotY += stepX * 0.011;
      autoSpinPausedUntil = performance.now() + 2400;
    }
    lastX = e.clientX;
  });

  function endPointer(e) {
    if (!pointerActive || e.pointerId !== pointerId) return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist < 8) {
      triggerAction("jump");
    }
    pointerActive = false;
    pointerId = null;
    dragAxis = null;
  }

  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);
  canvas.addEventListener("pointerleave", endPointer);

  function resize() {
    const w = Math.max(stageEl.clientWidth, 260);
    const h = Math.max(stageEl.clientHeight, 260);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(stageEl);

  window.AltamisHero3D = { triggerAction, resize };

  const _handPos = new THREE.Vector3();
  const clock = new THREE.Clock();

  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    if (!pointerActive && performance.now() > autoSpinPausedUntil) {
      targetRotY += dt * 0.22;
    }
    currentRotY += (targetRotY - currentRotY) * Math.min(1, dt * 8);
    stagePivot.rotation.y = currentRotY;

    orbitStars.forEach((s) => {
      const a = s.userData.angle + t * 0.5;
      s.position.x = Math.cos(a) * s.userData.radius;
      s.position.z = Math.sin(a) * s.userData.radius;
      s.position.y = s.userData.yBase + Math.sin(t * 2.0 + s.userData.angle) * 0.14;
      s.rotation.y = t * 1.2;
      s.rotation.x = t * 0.7;
    });

    balloonMeshes.forEach((b) => {
      b.position.y = b.userData.baseY + Math.sin(t * 2.0 + b.userData.phase) * 0.06;
      b.rotation.z = Math.sin(t * 1.4 + b.userData.phase) * 0.05;
    });

    let heroY = 0.03 + Math.sin(t * 2.1) * 0.025;
    let heroRotY = 0;
    let leftArmX = -0.14 + Math.sin(t * 2.0) * 0.05;
    let leftArmZ = 0.12;
    let rightArmX = Math.sin(t * 2.0 + Math.PI) * 0.05;
    let rightArmZ = -0.1;
    let leftLegX = 0;
    let rightLegX = 0;
    let headZ = Math.sin(t * 1.3) * 0.035;
    let headX = 0;

    if (activeAction === "jump") {
      actionTime += dt;
      const p = Math.min(actionTime / 0.95, 1);
      const jumpArc = Math.sin(p * Math.PI);
      heroY = 0.03 + jumpArc * 1.48;
      heroRotY = p * Math.PI * 2;
      leftArmX = -2.4 * jumpArc;
      rightArmX = -2.4 * jumpArc;
      leftArmZ = 0.42 * jumpArc;
      rightArmZ = -0.42 * jumpArc;
      leftLegX = 0.42 * jumpArc;
      rightLegX = -0.32 * jumpArc;
      headX = -0.14 * jumpArc;
      if (p >= 1) activeAction = "idle";
    } else if (activeAction === "dance") {
      actionTime += dt;
      const w = actionTime * 11;
      heroY = 0.03 + Math.abs(Math.sin(w * 0.5)) * 0.34;
      heroRotY = Math.sin(w * 0.5) * 0.34;
      leftArmX = -1.6 + Math.sin(w) * 0.72;
      rightArmX = -1.6 - Math.sin(w) * 0.72;
      leftArmZ = 0.35;
      rightArmZ = -0.35;
      leftLegX = Math.sin(w * 0.5) * 0.36;
      rightLegX = -Math.sin(w * 0.5) * 0.36;
      headZ = Math.sin(w * 0.5) * 0.14;
      if (actionTime >= 2.6) activeAction = "idle";
    } else if (activeAction === "wave") {
      actionTime += dt;
      const w = actionTime * 12;
      rightArmX = -2.35;
      rightArmZ = -0.52 - Math.sin(w) * 0.36;
      headZ = -0.12 + Math.sin(w * 0.5) * 0.05;
      if (actionTime >= 2.0) activeAction = "idle";
    }

    hero.position.y = heroY;
    hero.rotation.y = heroRotY;
    leftArm.rotation.x = leftArmX;
    leftArm.rotation.z = leftArmZ;
    rightArm.rotation.x = rightArmX;
    rightArm.rotation.z = rightArmZ;
    leftLeg.rotation.x = leftLegX;
    rightLeg.rotation.x = rightLegX;
    headGroup.rotation.z = headZ;
    headGroup.rotation.x = headX;

    hero.updateMatrixWorld(true);
    handAnchor.getWorldPosition(_handPos);
    hero.worldToLocal(_handPos);
    balloonCluster.position.copy(_handPos);

    renderer.render(scene, camera);
  });
}
