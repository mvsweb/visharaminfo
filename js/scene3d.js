import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

(() => {
  'use strict';

  const canvas = document.getElementById('vt-webgl-canvas');
  if (!canvas) return;

  const reducedMotion =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (err) {
    document.documentElement.classList.add('no-webgl');
    return;
  }

  const isMobile = () => window.innerWidth < 768;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    46,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0.2, 11);

  /* ===== Bright Studio Lighting for White Background ===== */
  const ambientLight = new THREE.AmbientLight(0xffffff, 1.45);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(5, 8, 7);
  scene.add(keyLight);

  const blueFill = new THREE.DirectionalLight(0x1a75ff, 0.75);
  blueFill.position.set(-6, 3, 4);
  scene.add(blueFill);

  /* ===== Crisp Cross-Platform 3D IT Icon Textures (No OS Emoji Drift) ===== */
  const iconSpecs = [
    { label: '</>', sub: 'CODE', bg: '#eff6ff', fg: '#003379', border: '#93c5fd', kind: 'text' },
    { label: 'SAP', sub: 'B1', bg: '#e0f2fe', fg: '#0369a1', border: '#7dd3fc', kind: 'text' },
    { label: 'CLOUD', sub: 'AZURE/AWS', bg: '#eef2ff', fg: '#1d4ed8', border: '#a5b4fc', kind: 'cloud' },
    { label: 'SQL', sub: 'HANA', bg: '#ecfeff', fg: '#0e7490', border: '#67e8f9', kind: 'db' },
    { label: 'VPN', sub: 'SSO', bg: '#f0f9ff', fg: '#003379', border: '#7dd3fc', kind: 'lock' },
    { label: '>_', sub: 'LINUX', bg: '#f8fafc', fg: '#0f172a', border: '#cbd5e1', kind: 'text' },
    { label: '{ }', sub: 'API', bg: '#f5f3ff', fg: '#4338ca', border: '#c4b5fd', kind: 'text' },
    { label: 'SEC', sub: 'FIREWALL', bg: '#ecfdf5', fg: '#047857', border: '#6ee7b7', kind: 'shield' },
    { label: 'OPS', sub: 'GRAFANA', bg: '#eff6ff', fg: '#0284c7', border: '#7dd3fc', kind: 'pulse' },
    { label: 'NET', sub: 'SD-WAN', bg: '#f0f9ff', fg: '#1e40af', border: '#93c5fd', kind: 'nodes' }
  ];

  const drawVectorGlyph = (ctx, spec, cx, cy) => {
    ctx.strokeStyle = spec.fg;
    ctx.fillStyle = spec.fg;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (spec.kind === 'cloud') {
      ctx.beginPath();
      ctx.arc(cx - 16, cy + 4, 14, Math.PI * 0.5, Math.PI * 1.5);
      ctx.arc(cx - 2, cy - 10, 17, Math.PI * 1.0, Math.PI * 1.95);
      ctx.arc(cx + 18, cy + 2, 14, Math.PI * 1.45, Math.PI * 0.5);
      ctx.closePath();
      ctx.stroke();
      return;
    }

    if (spec.kind === 'lock') {
      ctx.beginPath();
      ctx.roundRect(cx - 18, cy - 4, 36, 26, 6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy - 6, 11, Math.PI, 0);
      ctx.stroke();
      return;
    }

    if (spec.kind === 'shield') {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx + 20, cy - 14);
      ctx.quadraticCurveTo(cx + 20, cy + 8, cx, cy + 22);
      ctx.quadraticCurveTo(cx - 20, cy + 8, cx - 20, cy - 14);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 8, cy);
      ctx.lineTo(cx - 2, cy + 6);
      ctx.lineTo(cx + 9, cy - 6);
      ctx.stroke();
      return;
    }

    if (spec.kind === 'db') {
      ctx.beginPath();
      ctx.ellipse(cx, cy - 13, 20, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 20, cy - 13);
      ctx.lineTo(cx - 20, cy + 12);
      ctx.ellipse(cx, cy + 12, 20, 8, 0, Math.PI, 0, true);
      ctx.lineTo(cx + 20, cy - 13);
      ctx.stroke();
      return;
    }

    if (spec.kind === 'pulse') {
      ctx.beginPath();
      ctx.moveTo(cx - 24, cy + 2);
      ctx.lineTo(cx - 12, cy + 2);
      ctx.lineTo(cx - 5, cy - 15);
      ctx.lineTo(cx + 4, cy + 16);
      ctx.lineTo(cx + 12, cy - 4);
      ctx.lineTo(cx + 24, cy - 4);
      ctx.stroke();
      return;
    }

    if (spec.kind === 'nodes') {
      ctx.beginPath();
      ctx.moveTo(cx - 16, cy + 12);
      ctx.lineTo(cx, cy - 14);
      ctx.lineTo(cx + 16, cy + 12);
      ctx.lineTo(cx - 16, cy + 12);
      ctx.stroke();
      [[cx, cy - 14], [cx - 16, cy + 12], [cx + 16, cy + 12]].forEach(([px, py]) => {
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      });
      return;
    }

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 46px Inter, Segoe UI, Arial, sans-serif';
    ctx.fillText(spec.label, cx, cy);
  };

  const createIconTexture = (spec) => {
    const size = 192;
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');

    const pad = 12;
    const w = size - pad * 2;
    const r = 34;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 51, 121, 0.14)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = spec.bg;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w, w, r);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = spec.border;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(pad, pad, w, w, r);
    ctx.stroke();

    drawVectorGlyph(ctx, spec, size / 2, size / 2 - 14);

    ctx.fillStyle = '#475569';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 19px Inter, Segoe UI, Arial, sans-serif';
    ctx.fillText(spec.sub, size / 2, size / 2 + 46);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  };

  const iconTextures = iconSpecs.map(createIconTexture);

  /* ===== Falling 3D IT Icon Badges (Always Face-Forward with Gentle 3D Tilt) ===== */
  const fallingGroup = new THREE.Group();
  scene.add(fallingGroup);

  const badgeGeo = new THREE.BoxGeometry(0.64, 0.64, 0.08);
  const edgeMat = new THREE.MeshStandardMaterial({
    color: 0xeff6ff,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.1
  });

  const fallingItems = [];
  const itemCount = isMobile() ? 18 : 34;
  const spreadX = isMobile() ? 9.2 : 17.5;
  const heightSpan = 16;

  for (let i = 0; i < itemCount; i += 1) {
    const tex = iconTextures[i % iconTextures.length];
    const faceMat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.88
    });
    const materials = [edgeMat, edgeMat, edgeMat, edgeMat, faceMat, faceMat];
    const mesh = new THREE.Mesh(badgeGeo, materials);

    const scale = 0.5 + Math.random() * 0.42;
    mesh.scale.setScalar(scale);

    const x = (Math.random() - 0.5) * spreadX;
    const y = (Math.random() - 0.5) * heightSpan;
    const z = -1.6 - Math.random() * 6.2;

    mesh.position.set(x, y, z);

    fallingGroup.add(mesh);
    fallingItems.push({
      mesh,
      baseX: x,
      fallSpeed: 0.5 + Math.random() * 0.7,
      swayFreq: 0.55 + Math.random() * 0.85,
      swayAmp: 0.16 + Math.random() * 0.22,
      tiltFreq: 0.8 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2
    });
  }

  /* ===== Subtle Background 3D IT Hub (Soft Opacity so Text Never Competes) ===== */
  const accentNodesGroup = new THREE.Group();
  scene.add(accentNodesGroup);

  const nodeMatPrimary = new THREE.MeshPhysicalMaterial({
    color: 0x1a75ff,
    roughness: 0.2,
    metalness: 0.2,
    clearcoat: 0.85,
    transparent: true,
    opacity: 0.1
  });

  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x003379,
    wireframe: true,
    transparent: true,
    opacity: 0.06
  });

  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x1a75ff,
    transparent: true,
    opacity: 0.09
  });

  const serverCluster = new THREE.Mesh(new THREE.IcosahedronGeometry(1.65, 1), nodeMatPrimary);
  const serverCage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.95, 1), wireMat);
  const orbitRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.018, 12, 84), ringMat);
  orbitRing1.rotation.set(Math.PI * 0.36, Math.PI * 0.12, 0);
  const orbitRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.014, 12, 84), ringMat);
  orbitRing2.rotation.set(-Math.PI * 0.28, Math.PI * 0.38, 0.4);

  accentNodesGroup.add(serverCluster, serverCage, orbitRing1, orbitRing2);
  accentNodesGroup.position.set(isMobile() ? 0 : 3.2, 0.1, -4.2);

  /* ===== Tiny Floating 3D Geometric Tech Sparks ===== */
  const sparkCount = isMobile() ? 14 : 28;
  const sparkGeo = new THREE.OctahedronGeometry(0.1, 0);
  const sparkMat = new THREE.MeshStandardMaterial({
    color: 0x1a75ff,
    roughness: 0.25,
    metalness: 0.35,
    transparent: true,
    opacity: 0.24
  });
  const sparks = [];

  for (let i = 0; i < sparkCount; i += 1) {
    const s = new THREE.Mesh(sparkGeo, sparkMat);
    const x = (Math.random() - 0.5) * spreadX;
    const y = (Math.random() - 0.5) * heightSpan;
    const z = -1.4 - Math.random() * 5.2;
    s.position.set(x, y, z);
    scene.add(s);
    sparks.push({
      mesh: s,
      baseX: x,
      speed: 0.6 + Math.random() * 0.75,
      phase: Math.random() * Math.PI * 2
    });
  }

  /* ===== Interactive Color Accent Sync with Hero Tabs ===== */
  const accentPalette = [0x1a75ff, 0x0284c7, 0x4f46e5, 0x0f766e, 0x003379];
  const targetAccent = new THREE.Color(accentPalette[0]);

  window.addEventListener('vt:showcase-change', (event) => {
    const idx = Number(event.detail?.index || 0);
    targetAccent.setHex(accentPalette[idx] || accentPalette[0]);
  });

  /* ===== Pointer & Scroll Handling ===== */
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };
  let scrollNorm = 0;
  let smoothScroll = 0;

  const updateScroll = () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollNorm = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  };
  updateScroll();
  window.addEventListener('scroll', updateScroll, { passive: true });

  window.addEventListener(
    'pointermove',
    (event) => {
      if (isMobile()) return;
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(event.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  const handleResize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    updateScroll();
  };
  window.addEventListener('resize', handleResize);

  /* ===== Animation Loop ===== */
  const clock = new THREE.Clock();
  let rafId = null;
  let isHidden = false;

  document.addEventListener('visibilitychange', () => {
    isHidden = document.hidden;
    if (!isHidden && !reducedMotion && rafId === null) {
      clock.getDelta();
      animate();
    }
  });

  const renderFrame = (elapsed, delta) => {
    smoothScroll += (scrollNorm - smoothScroll) * Math.min(1, delta * 4.5);
    pointer.smoothX += (pointer.x - pointer.smoothX) * Math.min(1, delta * 4.0);
    pointer.smoothY += (pointer.y - pointer.smoothY) * Math.min(1, delta * 4.0);

    nodeMatPrimary.color.lerp(targetAccent, 0.06);
    ringMat.color.lerp(targetAccent, 0.06);
    sparkMat.color.lerp(targetAccent, 0.06);

    camera.position.x = pointer.smoothX * 0.4;
    camera.position.y = 0.2 + pointer.smoothY * 0.22;
    camera.lookAt(0, 0, -2.5);

    /* Gently falling 3D IT icon tiles — constrained 3D tilt so faces remain crisp */
    const halfH = heightSpan / 2;
    fallingItems.forEach((item) => {
      item.mesh.position.y -= item.fallSpeed * delta;
      if (item.mesh.position.y < -halfH) {
        item.mesh.position.y = halfH;
      }
      item.mesh.position.x =
        item.baseX + Math.sin(elapsed * item.swayFreq + item.phase) * item.swayAmp;
      item.mesh.rotation.x = Math.sin(elapsed * item.tiltFreq + item.phase) * 0.34;
      item.mesh.rotation.y = Math.cos(elapsed * item.tiltFreq * 0.85 + item.phase) * 0.44;
      item.mesh.rotation.z = Math.sin(elapsed * 0.5 + item.phase) * 0.16;
    });

    /* Falling tech sparks */
    sparks.forEach((sp) => {
      sp.mesh.position.y -= sp.speed * delta;
      if (sp.mesh.position.y < -halfH) {
        sp.mesh.position.y = halfH;
      }
      sp.mesh.position.x = sp.baseX + Math.cos(elapsed + sp.phase) * 0.14;
      sp.mesh.rotation.x = elapsed * 0.85 + sp.phase;
      sp.mesh.rotation.y = elapsed * 0.7 + sp.phase;
    });

    /* Background geometric IT hub */
    const mobile = isMobile();
    accentNodesGroup.position.x = mobile
      ? Math.sin(smoothScroll * Math.PI) * 0.7
      : 3.2 - Math.sin(smoothScroll * Math.PI * 1.4) * 4.2;
    accentNodesGroup.position.y = 0.15 - smoothScroll * 0.8;
    serverCluster.rotation.y = elapsed * 0.2 + smoothScroll * 2.4;
    serverCluster.rotation.x = elapsed * 0.14;
    serverCage.rotation.y = -elapsed * 0.16;
    orbitRing1.rotation.z = elapsed * 0.24;
    orbitRing2.rotation.y = -elapsed * 0.2;

    renderer.render(scene, camera);
  };

  function animate() {
    if (isHidden) {
      rafId = null;
      return;
    }
    rafId = window.requestAnimationFrame(animate);
    const delta = Math.min(0.05, clock.getDelta());
    const elapsed = clock.getElapsedTime();
    renderFrame(elapsed, delta);
  }

  if (reducedMotion) {
    renderFrame(0.5, 0.016);
  } else {
    animate();
  }
})();
