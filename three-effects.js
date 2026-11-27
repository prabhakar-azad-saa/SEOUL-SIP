/* ==========================================================================
   SEOUL SIP — Three.js WebGL Atmospheric Stage & 3D Signature Cup Studio
   1. #threeStage: Scroll-reactive aroma motes, fizz bubbles & golden rings
   2. #threeShowcase: Interactive 360° draggable 3D Seoul Sip Iced Drink Cup
      with live flavor morphing (Tiramisu Latte / Matcha Cloud / Gulabo Cooler)
   ========================================================================== */

(function () {
  'use strict';

  if (typeof window.THREE === 'undefined') return;
  const THREE = window.THREE;
  const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ========================================================================
     1. STORY STAGE AMBIENT WEBGL ATMOSPHERE (#threeStage)
     ======================================================================== */
  const stageCanvas = document.getElementById('threeStage');
  let storyP = 0;
  let pastStoryPx = 0;
  let mouseX = 0, mouseY = 0;

  if (stageCanvas && !REDUCED) {
    const renderer = new THREE.WebGLRenderer({
      canvas: stageCanvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 14;

    // Soft circular bokeh particle texture
    const spriteCv = document.createElement('canvas');
    spriteCv.width = 64;
    spriteCv.height = 64;
    const sctx = spriteCv.getContext('2d');
    const grad = sctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 250, 240, 1)');
    grad.addColorStop(0.45, 'rgba(255, 232, 200, 0.55)');
    grad.addColorStop(1, 'rgba(255, 232, 200, 0)');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 64, 64);
    const dotTex = new THREE.CanvasTexture(spriteCv);

    // 140 floating aroma / crema / fizz motes
    const count = 140;
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
      speeds[i] = 0.004 + Math.random() * 0.011;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const ptGeo = new THREE.BufferGeometry();
    ptGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const ptMat = new THREE.PointsMaterial({
      size: 0.42,
      map: dotTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: new THREE.Color('#c99252')
    });
    const particles = new THREE.Points(ptGeo, ptMat);
    scene.add(particles);

    // Subtle thin golden editorial orbital ring behind the craft stage
    const ringGeo = new THREE.TorusGeometry(4.4, 0.014, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x9e4527,
      transparent: true,
      opacity: 0.14
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    scene.add(ring);

    const ring2Geo = new THREE.TorusGeometry(5.8, 0.009, 12, 120);
    const ring2Mat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.16
    });
    const ring2 = new THREE.Mesh(ring2Geo, ring2Mat);
    scene.add(ring2);

    const cSky = new THREE.Color('#c48148');
    const cField = new THREE.Color('#fff4e2');
    const cProd = new THREE.Color('#b8743e');
    const tmpColor = new THREE.Color();

    window.addEventListener('pointermove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    function tickStage() {
      requestAnimationFrame(tickStage);
      if (pastStoryPx > window.innerHeight + 120) return;

      const t = clock.getElapsedTime();
      const posAttr = ptGeo.attributes.position;
      const fizzBoost = storyP >= 2 && storyP <= 5 ? 2.2 : 1.0;

      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i) + speeds[i] * fizzBoost;
        let x = posAttr.getX(i) + Math.sin(t * 0.6 + phases[i]) * 0.003;
        if (y > 7.5) y = -7.5;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;

      // Tint transitions matching Emberleaf color fields
      if (storyP < 2) {
        tmpColor.copy(cSky).lerp(cField, Math.max(0, storyP - 1));
      } else if (storyP < 5) {
        tmpColor.copy(cField).lerp(cProd, Math.max(0, storyP - 4));
      } else {
        tmpColor.copy(cProd);
      }
      ptMat.color.copy(tmpColor);

      // Gentle 3D parallax + scroll-linked orbit
      particles.rotation.y = mouseX * 0.14 + storyP * 0.12;
      particles.rotation.x = mouseY * 0.08;

      ring.rotation.x = 0.65 + storyP * 0.35 + mouseY * 0.18;
      ring.rotation.y = t * 0.12 + mouseX * 0.25;
      ring.material.opacity = storyP > 1.2 && storyP < 6.4 ? 0.18 : 0.06;

      ring2.rotation.x = -0.45 + storyP * 0.22;
      ring2.rotation.y = -t * 0.09 + mouseX * 0.15;
      ring2.material.opacity = storyP > 1.8 && storyP < 5.5 ? 0.22 : 0.05;

      renderer.render(scene, camera);
    }
    tickStage();
  }

  /* ========================================================================
     2. INTERACTIVE 3D SIGNATURE CUP STUDIO (#threeShowcase)
     ======================================================================== */
  const studioCanvas = document.getElementById('threeShowcase');
  const FLAVORS = {
    latte: {
      name: 'Iced Tiramisu Latte',
      price: '₹159',
      desc: 'Double Italian Elektra espresso poured over chilled milk, swirled with dark cocoa crema and crowned with velvety mascarpone cold foam.',
      bottomColor: 0xe6cdb2,
      midColor: 0x5c3018,
      foamColor: 0xfff8ee,
      beanColor: 0x3b1f12,
      glowColor: 0xc99252
    },
    matcha: {
      name: 'Coconut Matcha Cloud',
      price: '₹249',
      desc: 'Hand-whisked Japanese ceremonial emerald matcha layered over chilled tropical coconut water & thick whipped coconut cloud foam.',
      bottomColor: 0x3f6e27,
      midColor: 0x6ea043,
      foamColor: 0xfbf8f1,
      beanColor: 0x4b7731,
      glowColor: 0x7cb055
    },
    gulabo: {
      name: 'Gulabo Botanical Cooler',
      price: '₹149',
      desc: 'Fragrant damask rose, steeped crimson hibiscus, crisp sparkling fizz, fresh citrus wheel, and garden mint crafted ice-cold.',
      bottomColor: 0x8f142b,
      midColor: 0xd94b66,
      foamColor: 0xffd5de,
      beanColor: 0xb82848,
      glowColor: 0xe05e78
    }
  };

  if (studioCanvas) {
    const wrap = studioCanvas.parentElement;
    const renderer = new THREE.WebGLRenderer({
      canvas: studioCanvas,
      alpha: true,
      antialias: true
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0.65, 8.2);

    function resizeStudio() {
      const w = wrap.clientWidth || 480;
      const h = wrap.clientHeight || 500;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    resizeStudio();
    window.addEventListener('resize', resizeStudio);

    // Studio warm café lighting
    scene.add(new THREE.AmbientLight(0xfff5e8, 1.3));
    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd99252, 1.4);
    rimLight.position.set(-6, 3, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xfff8f0, 1.2, 20);
    fillLight.position.set(0, -3, 5);
    scene.add(fillLight);

    // Master Cup Group
    const cupGroup = new THREE.Group();
    cupGroup.position.y = -0.35;
    scene.add(cupGroup);

    // Travertine circular pedestal base
    const baseGeo = new THREE.CylinderGeometry(1.55, 1.68, 0.42, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0xe7d6c3,
      roughness: 0.78,
      metalness: 0.04
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -2.02;
    cupGroup.add(baseMesh);

    // Clear outer tapered cup body
    const outerCupGeo = new THREE.CylinderGeometry(1.16, 0.82, 3.1, 48, 1, true);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.26,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      side: THREE.DoubleSide
    });
    const outerCup = new THREE.Mesh(outerCupGeo, glassMat);
    outerCup.position.y = -0.22;
    cupGroup.add(outerCup);

    // Inner beverage lower layer
    const liqLowerGeo = new THREE.CylinderGeometry(1.01, 0.77, 1.75, 48);
    const liqLowerMat = new THREE.MeshStandardMaterial({
      color: FLAVORS.latte.bottomColor,
      roughness: 0.25,
      metalness: 0.05
    });
    const liqLower = new THREE.Mesh(liqLowerGeo, liqLowerMat);
    liqLower.position.y = -0.82;
    cupGroup.add(liqLower);

    // Inner beverage rich upper swirl layer
    const liqMidGeo = new THREE.CylinderGeometry(1.09, 1.0, 0.88, 48);
    const liqMidMat = new THREE.MeshStandardMaterial({
      color: FLAVORS.latte.midColor,
      roughness: 0.22,
      metalness: 0.06
    });
    const liqMid = new THREE.Mesh(liqMidGeo, liqMidMat);
    liqMid.position.y = 0.45;
    cupGroup.add(liqMid);

    // Whipped cold foam crown
    const foamGeo = new THREE.CylinderGeometry(1.12, 1.09, 0.42, 48);
    const foamMat = new THREE.MeshStandardMaterial({
      color: FLAVORS.latte.foamColor,
      roughness: 0.55,
      metalness: 0.02
    });
    const foamMesh = new THREE.Mesh(foamGeo, foamMat);
    foamMesh.position.y = 1.06;
    cupGroup.add(foamMesh);

    // Translucent floating ice cubes inside the upper rim
    const iceMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.52,
      roughness: 0.1,
      clearcoat: 1
    });
    for (let i = 0; i < 6; i++) {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), iceMat);
      const ang = (i / 6) * Math.PI * 2;
      cube.position.set(Math.cos(ang) * 0.48, 0.52 + (i % 2) * 0.24, Math.sin(ang) * 0.48);
      cube.rotation.set(i * 0.4, i * 0.7, i * 0.3);
      cupGroup.add(cube);
    }

    // Cup Rim Ring
    const rimGeo = new THREE.TorusGeometry(1.18, 0.045, 16, 64);
    const rimMesh = new THREE.Mesh(rimGeo, glassMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = 1.32;
    cupGroup.add(rimMesh);

    // Clear Dome Lid (Half-Sphere)
    const domeGeo = new THREE.SphereGeometry(1.16, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.48);
    const domeMesh = new THREE.Mesh(domeGeo, glassMat);
    domeMesh.position.y = 1.32;
    cupGroup.add(domeMesh);

    // Sleek Dark Espresso Straw
    const strawGeo = new THREE.CylinderGeometry(0.075, 0.075, 3.8, 20);
    const strawMat = new THREE.MeshStandardMaterial({
      color: 0x2b170e,
      roughness: 0.35,
      metalness: 0.12
    });
    const straw = new THREE.Mesh(strawGeo, strawMat);
    straw.position.set(0.14, 1.35, 0);
    straw.rotation.z = -0.14;
    cupGroup.add(straw);

    // Minimal SEOUL SIP Cup Band Emblem (Canvas Texture)
    const bandCv = document.createElement('canvas');
    bandCv.width = 512;
    bandCv.height = 128;
    const bctx = bandCv.getContext('2d');
    bctx.fillStyle = 'rgba(250, 243, 234, 0.92)';
    bctx.fillRect(0, 0, 512, 128);
    bctx.fillStyle = '#3b2216';
    bctx.font = '600 34px Georgia, serif';
    bctx.textAlign = 'center';
    bctx.fillText('SEOUL SIP', 256, 62);
    bctx.font = '600 14px sans-serif';
    bctx.fillStyle = '#8e4527';
    bctx.fillText('COFFEE  •  CRAFTED DRINKS', 256, 94);
    const bandTex = new THREE.CanvasTexture(bandCv);
    const bandGeo = new THREE.CylinderGeometry(1.06, 0.99, 0.72, 48, 1, true);
    const bandMat = new THREE.MeshStandardMaterial({
      map: bandTex,
      roughness: 0.65,
      transparent: true,
      opacity: 0.96
    });
    const bandMesh = new THREE.Mesh(bandGeo, bandMat);
    bandMesh.position.y = -0.12;
    cupGroup.add(bandMesh);

    // Orbiting 3D roasted coffee beans / botanical pearls
    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    const beanGeo = new THREE.SphereGeometry(0.14, 16, 12);
    beanGeo.scale(1.35, 0.85, 0.95);
    const beanMat = new THREE.MeshStandardMaterial({
      color: FLAVORS.latte.beanColor,
      roughness: 0.42,
      metalness: 0.08
    });

    const beans = [];
    for (let i = 0; i < 16; i++) {
      const m = new THREE.Mesh(beanGeo, beanMat);
      const ang = (i / 16) * Math.PI * 2;
      const rad = 2.0 + (i % 3) * 0.35;
      m.position.set(Math.cos(ang) * rad, (Math.random() - 0.5) * 3.0, Math.sin(ang) * rad);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      m.userData = { ang, rad, baseY: m.position.y, spd: 0.25 + (i % 4) * 0.08 };
      orbitGroup.add(m);
      beans.push(m);
    }

    // Golden halo ring around the cup
    const haloGeo = new THREE.TorusGeometry(2.15, 0.015, 16, 100);
    const haloMat = new THREE.MeshBasicMaterial({
      color: FLAVORS.latte.glowColor,
      transparent: true,
      opacity: 0.42
    });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = 1.25;
    halo.rotation.y = 0.22;
    scene.add(halo);

    // Target colors for smooth live flavor morphing
    const targetColors = {
      bottom: new THREE.Color(FLAVORS.latte.bottomColor),
      mid: new THREE.Color(FLAVORS.latte.midColor),
      foam: new THREE.Color(FLAVORS.latte.foamColor),
      bean: new THREE.Color(FLAVORS.latte.beanColor),
      glow: new THREE.Color(FLAVORS.latte.glowColor)
    };

    // Drag-to-rotate 360° interaction
    let dragging = false;
    let prevX = 0, prevY = 0;
    let rotY = 0.25, rotX = 0.08;
    let velY = 0, velX = 0;

    studioCanvas.addEventListener('pointerdown', (e) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
      studioCanvas.setPointerCapture(e.pointerId);
    });
    studioCanvas.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velY = dx * 0.008;
      velX = dy * 0.004;
      rotY += velY;
      rotX = Math.max(-0.35, Math.min(0.45, rotX + velX));
      prevX = e.clientX;
      prevY = e.clientY;
    });
    const endDrag = () => { dragging = false; };
    studioCanvas.addEventListener('pointerup', endDrag);
    studioCanvas.addEventListener('pointercancel', endDrag);

    // Flavor switcher buttons
    const notesTitle = document.getElementById('studioFlavorName');
    const notesPrice = document.getElementById('studioFlavorPrice');
    const notesDesc = document.getElementById('studioFlavorDesc');

    document.querySelectorAll('.flavor-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.flavor;
        const fl = FLAVORS[key];
        if (!fl) return;
        document.querySelectorAll('.flavor-btn').forEach((b) => b.classList.toggle('active', b === btn));
        targetColors.bottom.setHex(fl.bottomColor);
        targetColors.mid.setHex(fl.midColor);
        targetColors.foam.setHex(fl.foamColor);
        targetColors.bean.setHex(fl.beanColor);
        targetColors.glow.setHex(fl.glowColor);
        velY += 0.16; // playful spin impulse on flavor change
        if (notesTitle) notesTitle.textContent = fl.name;
        if (notesPrice) notesPrice.textContent = fl.price;
        if (notesDesc) notesDesc.textContent = fl.desc;
      });
    });

    const studioClock = new THREE.Clock();
    function tickStudio() {
      requestAnimationFrame(tickStudio);
      const t = studioClock.getElapsedTime();

      if (!dragging) {
        rotY += (REDUCED ? 0 : 0.0055) + velY;
        velY *= 0.93;
        rotX += (0.08 - rotX) * 0.03;
      }

      cupGroup.rotation.y = rotY;
      cupGroup.rotation.x = rotX;
      cupGroup.position.y = -0.35 + (REDUCED ? 0 : Math.sin(t * 1.4) * 0.09);

      // Smooth color morph
      liqLowerMat.color.lerp(targetColors.bottom, 0.08);
      liqMidMat.color.lerp(targetColors.mid, 0.08);
      foamMat.color.lerp(targetColors.foam, 0.08);
      beanMat.color.lerp(targetColors.bean, 0.08);
      haloMat.color.lerp(targetColors.glow, 0.08);

      // Orbiting beans
      beans.forEach((b, i) => {
        const a = b.userData.ang + (REDUCED ? 0 : t * b.userData.spd);
        b.position.x = Math.cos(a) * b.userData.rad;
        b.position.z = Math.sin(a) * b.userData.rad;
        b.position.y = b.userData.baseY + (REDUCED ? 0 : Math.sin(t * 1.2 + i) * 0.16);
        b.rotation.x += REDUCED ? 0 : 0.01;
        b.rotation.y += REDUCED ? 0 : 0.012;
      });
      halo.rotation.z = REDUCED ? 0 : t * 0.25;

      renderer.render(scene, camera);
    }
    tickStudio();
  }

  window.SEOUL_THREE = {
    setProgress(p, past) {
      storyP = p;
      pastStoryPx = past;
    }
  };
})();

