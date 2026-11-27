// Procedural 3D Builder for Airport T01, Saigon Skyline & DevFest SGU Campus
// Matches the visual language of DevFest SGU 2026 Track 1 slides (Control Tower, Runway, Bitexco, Ben Thanh, Notre-Dame)

import * as THREE from 'three';
import { CAMPUS_ZONES } from '../data/flight-demo-data';

function createBox(w, h, d, color, opts = {}) {
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.55,
    metalness: opts.metalness ?? 0.15,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
  });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = opts.castShadow ?? true;
  mesh.receiveShadow = opts.receiveShadow ?? true;
  return mesh;
}

export function buildSaigonWorld() {
  const worldGroup = new THREE.Group();
  const animRefs = {
    radarDish: null,
    runwayLights: [],
    zoneBeacons: new Map(),
    clouds: [],
    river: null,
    rainPoints: null,
    fireworks: [],
    windowMeshes: [],
  };

  // Ground plane & subtle grid
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9, metalness: 0.05 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  const grid = new THREE.GridHelper(120, 48, 0x94a3b8, 0xcbd5e1);
  grid.position.y = 0.02;
  grid.material.opacity = 0.28;
  grid.material.transparent = true;
  worldGroup.add(grid);

  // Saigon River (animated shimmer strip along back-right)
  const riverGeo = new THREE.PlaneGeometry(140, 14, 32, 4);
  const riverMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.2,
    metalness: 0.65,
    emissive: 0x0284c7,
    emissiveIntensity: 0.18,
  });
  const river = new THREE.Mesh(riverGeo, riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.05, -24);
  worldGroup.add(river);
  animRefs.river = river;

  // --- 1. AIRPORT T01 (Runway + Terminal + Control Tower) ---
  const airport = new THREE.Group();
  const runway = createBox(26, 0.14, 4.4, 0x1e3a8a, { roughness: 0.75, castShadow: false });
  runway.position.set(-14, 0.07, 11);
  airport.add(runway);

  // Dashed white runway centerline & yellow edge beacons
  for (let i = -11; i <= 11; i += 2.2) {
    const stripe = createBox(1.2, 0.04, 0.22, 0xffffff, { castShadow: false, emissive: 0xffffff, emissiveIntensity: 0.3 });
    stripe.position.set(-14 + i, 0.16, 11);
    airport.add(stripe);

    [-2.05, 2.05].forEach((zOff) => {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.14, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xfacc15, emissiveIntensity: 1.2 })
      );
      bulb.position.set(-14 + i, 0.22, 11 + zOff);
      airport.add(bulb);
      animRefs.runwayLights.push(bulb);
    });
  }

  // Airport Terminal
  const terminal = createBox(11, 2.4, 3.8, 0x93c5fd, { roughness: 0.4, metalness: 0.2 });
  terminal.position.set(-11, 1.2, 5.2);
  airport.add(terminal);
  const terminalGlass = createBox(10.2, 1.1, 3.9, 0x2563eb, { roughness: 0.15, metalness: 0.8, emissive: 0x3b82f6, emissiveIntensity: 0.25 });
  terminalGlass.position.set(-11, 1.35, 5.2);
  airport.add(terminalGlass);
  animRefs.windowMeshes.push(terminalGlass);

  // Air Traffic Control Tower (iconic left tower on slide banner)
  const towerBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 1.05, 7.5, 12),
    new THREE.MeshStandardMaterial({ color: 0x60a5fa, roughness: 0.4 })
  );
  towerBase.position.set(-19, 3.75, 5.2);
  towerBase.castShadow = true;
  airport.add(towerBase);

  const towerCab = new THREE.Mesh(
    new THREE.CylinderGeometry(1.85, 1.15, 1.7, 12),
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.15, metalness: 0.7, emissive: 0x3b82f6, emissiveIntensity: 0.35 })
  );
  towerCab.position.set(-19, 8.2, 5.2);
  airport.add(towerCab);
  animRefs.windowMeshes.push(towerCab);

  const towerRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(2.0, 1.9, 0.35, 12),
    new THREE.MeshStandardMaterial({ color: 0xeff6ff, roughness: 0.4 })
  );
  towerRoof.position.set(-19, 9.2, 5.2);
  airport.add(towerRoof);

  // Rotating radar antenna on tower roof
  const radarGroup = new THREE.Group();
  radarGroup.position.set(-19, 9.8, 5.2);
  const mast = createBox(0.14, 1.1, 0.14, 0x475569);
  radarGroup.add(mast);
  const dish = createBox(1.8, 0.42, 0.16, 0xef4444, { emissive: 0xef4444, emissiveIntensity: 0.6 });
  dish.position.y = 0.45;
  radarGroup.add(dish);
  airport.add(radarGroup);
  animRefs.radarDish = radarGroup;
  worldGroup.add(airport);

  // --- 2. SAIGON SKYLINE LANDMARKS ---
  // Bitexco Financial Tower + Helipad
  const bitexcoGroup = new THREE.Group();
  bitexcoGroup.position.set(10, 0, -14);
  const bitexcoBody = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 2.2, 16, 10),
    new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.2, metalness: 0.65, emissive: 0x1d4ed8, emissiveIntensity: 0.25 })
  );
  bitexcoBody.position.y = 8;
  bitexcoBody.castShadow = true;
  bitexcoGroup.add(bitexcoBody);
  animRefs.windowMeshes.push(bitexcoBody);

  const helipad = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.3, 0.25, 16),
    new THREE.MeshStandardMaterial({ color: 0x93c5fd, emissive: 0x60a5fa, emissiveIntensity: 0.4 })
  );
  helipad.position.set(-2.0, 11.4, 0.5);
  bitexcoGroup.add(helipad);

  const spire = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 })
  );
  spire.position.y = 16.5;
  bitexcoGroup.add(spire);
  worldGroup.add(bitexcoGroup);

  // Ben Thanh Market (terracotta clocktower)
  const benThanh = new THREE.Group();
  benThanh.position.set(-6, 0, -13);
  const btMain = createBox(7.2, 2.2, 3.6, 0xfbbf24, { roughness: 0.6 });
  btMain.position.y = 1.1;
  benThanh.add(btMain);
  const btRoof = createBox(7.5, 0.5, 3.9, 0xd97706);
  btRoof.position.y = 2.45;
  benThanh.add(btRoof);
  const btClock = createBox(1.8, 3.8, 1.8, 0xf59e0b);
  btClock.position.set(0, 1.9, 1.3);
  benThanh.add(btClock);
  worldGroup.add(benThanh);

  // Notre-Dame Cathedral (warm brick twin spires)
  const cathedral = new THREE.Group();
  cathedral.position.set(-14, 0, -13);
  const cathBody = createBox(4.2, 3.2, 3.4, 0xc2410c, { roughness: 0.7 });
  cathBody.position.y = 1.6;
  cathedral.add(cathBody);
  [-1.3, 1.3].forEach((xOff) => {
    const tower = createBox(1.0, 5.2, 1.0, 0xb45309);
    tower.position.set(xOff, 2.6, 1.1);
    cathedral.add(tower);
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.2, 4),
      new THREE.MeshStandardMaterial({ color: 0x7c2d12 })
    );
    cone.position.set(xOff, 6.2, 1.1);
    cathedral.add(cone);
  });
  worldGroup.add(cathedral);

  // Supporting Saigon skyline buildings
  const skylineSpecs = [
    [16, 10, -14, 3.2, 10, 3.2, 0x3b82f6],
    [21, 7.5, -12, 2.8, 7.5, 2.8, 0x60a5fa],
    [25, 11.5, -15, 3.0, 11.5, 3.0, 0x2563eb],
    [4, 6.5, -16, 3.5, 6.5, 3.0, 0x93c5fd],
    [-21, 5.5, -14, 3.2, 5.5, 3.2, 0x93c5fd],
  ];
  skylineSpecs.forEach(([x, y, z, w, h, d, col]) => {
    const b = createBox(w, h, d, col, { roughness: 0.35, metalness: 0.35, emissive: col, emissiveIntensity: 0.12 });
    b.position.set(x, y / 2, z);
    worldGroup.add(b);
    animRefs.windowMeshes.push(b);
  });

  // --- 3. DEVFEST SGU CAMPUS ZONES & GLOWING BEACONS ---
  CAMPUS_ZONES.forEach((zone) => {
    const zGroup = new THREE.Group();
    zGroup.position.set(zone.position[0], 0, zone.position[2]);

    // Booth / Pavilion structure for campus event zones
    if (zone.id === 'devfest-main' || zone.id === 'ai-workshop' || zone.id === 'cloud-jam') {
      const pad = createBox(5.2, 0.3, 4.2, 0xf8fafc, { roughness: 0.6 });
      pad.position.y = 0.15;
      zGroup.add(pad);

      const pavilion = createBox(4.0, 2.1, 2.8, zone.color, {
        roughness: 0.3,
        metalness: 0.25,
        emissive: zone.color,
        emissiveIntensity: 0.2,
      });
      pavilion.position.y = 1.35;
      zGroup.add(pavilion);

      const roof = createBox(4.6, 0.25, 3.4, 0xffffff);
      roof.position.y = 2.55;
      zGroup.add(roof);
    }

    // Floating diamond beacon above every zone (interactive anchor)
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({
        color: zone.color,
        emissive: zone.color,
        emissiveIntensity: 0.85,
        roughness: 0.2,
      })
    );
    beacon.position.y = zone.id === 'bitexco-hub' ? 18.2 : zone.id === 'runway-t01' ? 11.4 : 4.5;
    zGroup.add(beacon);

    // Pulse ring on ground
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.6, 2.0, 28),
      new THREE.MeshBasicMaterial({ color: zone.color, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    zGroup.add(ring);

    animRefs.zoneBeacons.set(zone.id, { beacon, ring, baseY: beacon.position.y });
    worldGroup.add(zGroup);
  });

  // --- 4. TREES & CLOUDS ---
  const treeCoords = [
    [-22, 0, 1], [-16, 0, -4], [-5, 0, 3], [2, 0, 4], [10, 0, 8], [18, 0, 1], [19, 0, -6], [-1, 0, -10],
  ];
  treeCoords.forEach(([x, , z]) => {
    const foliage = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.8 })
    );
    foliage.position.set(x, 1.0, z);
    foliage.castShadow = true;
    worldGroup.add(foliage);
  });

  for (let i = 0; i < 8; i++) {
    const cloud = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, transparent: true, opacity: 0.88 });
    [[-1.1, 0, 0, 1.0], [0, 0.35, 0, 1.35], [1.2, 0.05, 0.2, 0.95]].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 10), mat);
      puff.position.set(cx, cy, cz);
      cloud.add(puff);
    });
    cloud.position.set(-34 + i * 10, 16 + (i % 3) * 2.5, -18 + (i % 4) * 9);
    worldGroup.add(cloud);
    animRefs.clouds.push(cloud);
  }

  // --- 5. RAIN SYSTEM (for Storm Mode) ---
  const rainCount = 900;
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 80;
    rainPositions[i * 3 + 1] = Math.random() * 28;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 80;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainPoints = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.22, transparent: true, opacity: 0.7 })
  );
  rainPoints.visible = false;
  worldGroup.add(rainPoints);
  animRefs.rainPoints = rainPoints;

  // --- 6. FIREWORKS BURSTS (for Night DevFest Mode) ---
  const fwColors = [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853];
  for (let b = 0; b < 4; b++) {
    const count = 48;
    const pos = new Float32Array(count * 3);
    const dirs = [];
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      dirs.push(new THREE.Vector3(Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta)));
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: fwColors[b], size: 0.42, transparent: true, opacity: 0.95 })
    );
    pts.position.set(-10 + b * 8.5, 16 + (b % 2) * 3.5, -14);
    pts.visible = false;
    worldGroup.add(pts);
    animRefs.fireworks.push({ pts, dirs, phase: b * 1.4 });
  }

  return { worldGroup, animRefs };
}

export function updateSaigonWorld(animRefs, elapsed, dt, { weatherConfig, activeZoneId }) {
  if (animRefs.radarDish) {
    animRefs.radarDish.rotation.y += dt * 1.8;
  }

  // Pulsing runway edge lights
  animRefs.runwayLights.forEach((bulb, idx) => {
    const wave = 0.6 + 0.9 * Math.max(0, Math.sin(elapsed * 4 - idx * 0.4));
    bulb.material.emissiveIntensity = wave;
  });

  // Floating zone beacons & highlight active zone
  animRefs.zoneBeacons.forEach((entry, id) => {
    const isActive = id === activeZoneId;
    entry.beacon.rotation.y = elapsed * (isActive ? 2.6 : 1.1);
    entry.beacon.position.y = entry.baseY + Math.sin(elapsed * 2.5) * 0.35;
    const scale = isActive ? 1.45 : 1.0;
    entry.beacon.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.12);
    entry.ring.scale.setScalar(isActive ? 1.25 + Math.sin(elapsed * 6) * 0.18 : 1.0);
  });

  // Gentle cloud drift
  animRefs.clouds.forEach((cloud, idx) => {
    cloud.position.x += dt * (0.45 + (idx % 3) * 0.15);
    if (cloud.position.x > 46) cloud.position.x = -46;
  });

  // Rain update
  if (animRefs.rainPoints) {
    animRefs.rainPoints.visible = Boolean(weatherConfig?.rain);
    if (animRefs.rainPoints.visible) {
      const posAttr = animRefs.rainPoints.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - dt * 22;
        if (y < 0) y = 28;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  // Fireworks update in night mode
  const showFireworks = Boolean(weatherConfig?.fireworks);
  animRefs.fireworks.forEach((fw) => {
    fw.pts.visible = showFireworks;
    if (!showFireworks) return;
    const t = (elapsed * 0.85 + fw.phase) % 2.4;
    const radius = t < 1.6 ? t * 3.8 : 0.01;
    const posAttr = fw.pts.geometry.attributes.position;
    for (let i = 0; i < fw.dirs.length; i++) {
      const d = fw.dirs[i];
      posAttr.setXYZ(i, d.x * radius, d.y * radius - t * t * 0.55, d.z * radius);
    }
    posAttr.needsUpdate = true;
    fw.pts.material.opacity = Math.max(0, 1 - t / 1.7);
  });

  // Boost window glow in night/storm
  const glow = weatherConfig?.id === 'night' ? 0.65 : weatherConfig?.id === 'storm' ? 0.45 : 0.2;
  animRefs.windowMeshes.forEach((m) => {
    if (m.material?.emissiveIntensity !== undefined) {
      m.material.emissiveIntensity = glow;
    }
  });
}
