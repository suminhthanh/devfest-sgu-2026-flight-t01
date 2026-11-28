// Photorealistic Procedural 3D Builder for Airport T01, Saigon Skyline & DevFest SGU Campus
// Features sculpted Bitexco Lotus Tower, PBR glass curtain walls, textured runway, GLSL sky dome & Saigon river

import * as THREE from 'three';
import { CAMPUS_ZONES } from '../data/flight-demo-data';
import {
  createBenThanhClockTexture,
  createBrickFacadeTexture,
  createDevFestScreenTexture,
  createGlassFacadeTextures,
  createHelipadTexture,
  createRunwayAsphaltTexture,
  createSaigonRiverMaterial,
  createSkyDomeMaterial,
  createUrbanGroundTexture,
} from './procedural-pbr-textures';

function makePhysicalBox(w, h, d, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export function buildSaigonWorld() {
  const worldGroup = new THREE.Group();
  const animRefs = {
    radarDish: null,
    secondaryRadar: null,
    runwayLights: [],
    zoneBeacons: new Map(),
    clouds: [],
    riverMat: null,
    skyMat: null,
    rainPoints: null,
    fireworks: [],
    glassMaterials: [],
    strobeLights: [],
  };

  // --- 0. ATMOSPHERIC SKY DOME ---
  const skyMat = createSkyDomeMaterial();
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(155, 32, 20), skyMat);
  worldGroup.add(skyDome);
  animRefs.skyMat = skyMat;

  // --- 1. TEXTURED URBAN GROUND & SAIGON RIVER SHADER ---
  const groundTex = createUrbanGroundTexture();
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(170, 170),
    new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.82, metalness: 0.08 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  worldGroup.add(ground);

  // Landscaped riverside concrete embankment
  const embankment = makePhysicalBox(
    150,
    0.45,
    1.4,
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75, metalness: 0.1 })
  );
  embankment.position.set(0, 0.22, -17.6);
  worldGroup.add(embankment);

  // Animated Fresnel Saigon River
  const riverMat = createSaigonRiverMaterial();
  const river = new THREE.Mesh(new THREE.PlaneGeometry(170, 22, 64, 16), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(0, 0.06, -28.5);
  worldGroup.add(river);
  animRefs.riverMat = riverMat;

  // --- 2. AIRPORT T01 (Textured Asphalt Runway, Curved Glass Terminal, Fluted ATC Tower) ---
  const airport = new THREE.Group();

  // Concrete airport apron slab
  const apron = makePhysicalBox(
    34,
    0.1,
    17,
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85, metalness: 0.08 })
  );
  apron.position.set(-14, 0.05, 8.5);
  apron.castShadow = false;
  airport.add(apron);

  // Photorealistic asphalt runway with piano keys & 01 markings
  const runwayTex = createRunwayAsphaltTexture();
  const runwayMat = new THREE.MeshStandardMaterial({
    map: runwayTex,
    roughness: 0.55,
    metalness: 0.12,
  });
  const runway = new THREE.Mesh(new THREE.BoxGeometry(28, 0.16, 4.8), runwayMat);
  runway.position.set(-14, 0.1, 11.4);
  runway.receiveShadow = true;
  airport.add(runway);

  // High-intensity LED runway edge lights + approach green/red threshold bars
  for (let i = -12.5; i <= 12.5; i += 2.1) {
    [-2.3, 2.3].forEach((zOff) => {
      const col = i < -10.5 ? 0x22c55e : i > 10.5 ? 0xef4444 : 0xfef08a;
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 10),
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 2.2 })
      );
      bulb.position.set(-14 + i, 0.28, 11.4 + zOff);
      airport.add(bulb);
      animRefs.runwayLights.push(bulb);
    });
  }

  // Barrel-Vault Steel & Glass Terminal T01
  const termGlassTex = createGlassFacadeTextures('#38bdf8', 7);
  const termGlassMat = new THREE.MeshPhysicalMaterial({
    map: termGlassTex.map,
    emissiveMap: termGlassTex.emissiveMap,
    emissive: new THREE.Color(0xfff3d6),
    emissiveIntensity: 0.65,
    roughness: 0.12,
    metalness: 0.65,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  animRefs.glassMaterials.push(termGlassMat);

  const terminalCore = makePhysicalBox(12.2, 2.5, 4.2, termGlassMat);
  terminalCore.position.set(-10.8, 1.35, 5.2);
  airport.add(terminalCore);

  // Curved brushed-aluminum terminal canopy roof
  const roofCurve = new THREE.Mesh(
    new THREE.CylinderGeometry(2.4, 2.4, 13.0, 20, 1, false, 0, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 })
  );
  roofCurve.rotation.z = Math.PI / 2;
  roofCurve.scale.set(0.45, 1, 1);
  roofCurve.position.set(-10.8, 2.55, 5.2);
  roofCurve.castShadow = true;
  airport.add(roofCurve);

  // Twin glass jetway boarding bridges
  [-13.5, -8.0].forEach((xPos) => {
    const jetway = makePhysicalBox(
      1.1,
      0.95,
      2.6,
      new THREE.MeshPhysicalMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.6 })
    );
    jetway.position.set(xPos, 1.65, 8.2);
    airport.add(jetway);
  });

  // Sculpted Fluted Air Traffic Control Tower T01
  const towerConcreteMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.55, metalness: 0.15 });
  const towerShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.15, 7.6, 16), towerConcreteMat);
  towerShaft.position.set(-19.5, 3.85, 5.2);
  towerShaft.castShadow = true;
  airport.add(towerShaft);

  // Observation deck collar
  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 0.95, 0.75, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.5 })
  );
  collar.position.set(-19.5, 7.7, 5.2);
  airport.add(collar);

  // Angled panoramic tinted glass ATC Cab with warm glowing interior core
  const cabCore = new THREE.Mesh(
    new THREE.CylinderGeometry(1.25, 1.05, 1.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.1 })
  );
  cabCore.position.set(-19.5, 8.65, 5.2);
  airport.add(cabCore);

  const cabGlass = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 1.55, 1.55, 16),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      roughness: 0.05,
      metalness: 0.25,
      transmission: 0.55,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    })
  );
  cabGlass.position.set(-19.5, 8.68, 5.2);
  airport.add(cabGlass);

  const towerRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.05, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3, metalness: 0.5 })
  );
  towerRoof.position.set(-19.5, 9.55, 5.2);
  airport.add(towerRoof);

  // Rotating primary & secondary radar assembly + aviation red strobe
  const radarGroup = new THREE.Group();
  radarGroup.position.set(-19.5, 10.1, 5.2);
  radarGroup.add(makePhysicalBox(0.16, 1.1, 0.16, new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8 })));
  const dish = makePhysicalBox(
    2.2,
    0.48,
    0.18,
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xef4444, emissiveIntensity: 0.85, metalness: 0.7 })
  );
  dish.position.y = 0.45;
  radarGroup.add(dish);
  airport.add(radarGroup);
  animRefs.radarDish = radarGroup;

  const towerStrobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0xff2e2e, emissive: 0xff2e2e, emissiveIntensity: 2.5 })
  );
  towerStrobe.position.set(-19.5, 11.0, 5.2);
  airport.add(towerStrobe);
  animRefs.strobeLights.push(towerStrobe);

  worldGroup.add(airport);

  // --- 3. PHOTOREALISTIC SAIGON SKYLINE ---
  // Iconic Sculpted Bitexco Financial Tower (LatheGeometry lotus silhouette + PBR glass + cantilevered Helipad)
  const bitexcoGroup = new THREE.Group();
  bitexcoGroup.position.set(10, 0, -13.5);

  const bitexcoProfile = [
    new THREE.Vector2(2.35, 0),
    new THREE.Vector2(2.45, 3.5),
    new THREE.Vector2(2.25, 8.5),
    new THREE.Vector2(1.85, 13.5),
    new THREE.Vector2(1.25, 16.8),
    new THREE.Vector2(0.55, 18.2),
    new THREE.Vector2(0.0, 18.4),
  ];
  const bitexcoTex = createGlassFacadeTextures('#2563eb', 42);
  bitexcoTex.map.repeat.set(3, 2);
  bitexcoTex.emissiveMap.repeat.set(3, 2);
  const bitexcoMat = new THREE.MeshPhysicalMaterial({
    map: bitexcoTex.map,
    emissiveMap: bitexcoTex.emissiveMap,
    emissive: new THREE.Color(0xfff1d0),
    emissiveIntensity: 0.85,
    roughnessMap: bitexcoTex.roughnessMap,
    roughness: 0.14,
    metalness: 0.78,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  animRefs.glassMaterials.push(bitexcoMat);

  const bitexcoBody = new THREE.Mesh(new THREE.LatheGeometry(bitexcoProfile, 24), bitexcoMat);
  bitexcoBody.castShadow = true;
  bitexcoBody.receiveShadow = true;
  bitexcoGroup.add(bitexcoBody);

  // Cantilevered Floor-52 Helipad with 'H' deck + steel support truss
  const helipadTex = createHelipadTexture();
  const helipadDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.45, 0.24, 24),
    [
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 }),
      new THREE.MeshStandardMaterial({ map: helipadTex, roughness: 0.45, metalness: 0.35 }),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7 }),
    ]
  );
  helipadDeck.position.set(-2.55, 12.2, 0.35);
  bitexcoGroup.add(helipadDeck);

  const helipadStrut = makePhysicalBox(
    2.2,
    0.26,
    0.45,
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
  );
  helipadStrut.position.set(-1.35, 11.75, 0.2);
  helipadStrut.rotation.z = 0.25;
  bitexcoGroup.add(helipadStrut);

  const bitexcoBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 12),
    new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xff3b30, emissiveIntensity: 2.8 })
  );
  bitexcoBeacon.position.y = 18.65;
  bitexcoGroup.add(bitexcoBeacon);
  animRefs.strobeLights.push(bitexcoBeacon);
  worldGroup.add(bitexcoGroup);

  // Ben Thanh Market (Detailed terracotta roof + clocktower dial)
  const benThanh = new THREE.Group();
  benThanh.position.set(-6, 0, -12.8);
  const btWallMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.72 });
  const btRoofMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 });
  const btMain = makePhysicalBox(7.8, 2.3, 3.8, btWallMat);
  btMain.position.y = 1.15;
  benThanh.add(btMain);

  const btRoof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 1.35, 4), btRoofMat);
  btRoof.rotation.y = Math.PI / 4;
  btRoof.scale.set(1.05, 1, 0.56);
  btRoof.position.y = 2.9;
  benThanh.add(btRoof);

  const clockTex = createBenThanhClockTexture();
  const btClock = makePhysicalBox(
    1.95,
    4.1,
    1.95,
    [btWallMat, btWallMat, btRoofMat, btWallMat, new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.5 }), btWallMat]
  );
  btClock.position.set(0, 2.05, 1.45);
  benThanh.add(btClock);
  worldGroup.add(benThanh);

  // Notre-Dame Cathedral (Detailed Saigon red-brick masonry + twin bell spires)
  const cathedral = new THREE.Group();
  cathedral.position.set(-14.2, 0, -12.8);
  const brickMat = new THREE.MeshStandardMaterial({ map: createBrickFacadeTexture(), roughness: 0.78 });
  const cathBody = makePhysicalBox(4.4, 3.4, 3.8, brickMat);
  cathBody.position.y = 1.7;
  cathedral.add(cathBody);

  [-1.4, 1.4].forEach((xOff) => {
    const spireBase = makePhysicalBox(1.15, 5.5, 1.15, brickMat);
    spireBase.position.set(xOff, 2.75, 1.25);
    cathedral.add(spireBase);

    const spireRoof = new THREE.Mesh(
      new THREE.ConeGeometry(0.75, 2.6, 4),
      new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.45, metalness: 0.4 })
    );
    spireRoof.rotation.y = Math.PI / 4;
    spireRoof.position.set(xOff, 6.75, 1.25);
    cathedral.add(spireRoof);
  });
  worldGroup.add(cathedral);

  // Modern Saigon Glass Curtain-Wall Skyscrapers
  const skylineSpecs = [
    [16.5, 12.2, -13.5, 3.4, 12.2, 3.4, '#1e40af', 11],
    [21.8, 9.2, -11.8, 3.0, 9.2, 3.0, '#0284c7', 19],
    [26.2, 14.5, -14.2, 3.2, 14.5, 3.2, '#1d4ed8', 29],
    [3.8, 8.2, -14.6, 3.6, 8.2, 3.1, '#0369a1', 37],
    [-21.5, 7.6, -13.2, 3.3, 7.6, 3.3, '#1e3a8a', 53],
    [31.0, 10.4, -12.5, 3.0, 10.4, 3.0, '#0f766e', 61],
  ];
  skylineSpecs.forEach(([x, y, z, w, h, d, tint, seed]) => {
    const tex = createGlassFacadeTextures(tint, seed);
    const mat = new THREE.MeshPhysicalMaterial({
      map: tex.map,
      emissiveMap: tex.emissiveMap,
      emissive: new THREE.Color(0xfff0cc),
      emissiveIntensity: 0.78,
      roughnessMap: tex.roughnessMap,
      roughness: 0.16,
      metalness: 0.72,
      clearcoat: 0.9,
    });
    animRefs.glassMaterials.push(mat);
    const b = makePhysicalBox(w, h, d, mat);
    b.position.set(x, y / 2, z);
    worldGroup.add(b);

    // Rooftop crown ledge & aviation light
    const crown = makePhysicalBox(w + 0.18, 0.25, d + 0.18, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6 }));
    crown.position.set(x, y + 0.12, z);
    worldGroup.add(crown);
  });

  // --- 4. ARCHITECTURAL DEVFEST SGU PAVILIONS & HOLOGRAPHIC BEACONS ---
  const screenTex = createDevFestScreenTexture();
  CAMPUS_ZONES.forEach((zone) => {
    const zGroup = new THREE.Group();
    zGroup.position.set(zone.position[0], 0, zone.position[2]);

    if (zone.id === 'devfest-main' || zone.id === 'ai-workshop' || zone.id === 'cloud-jam') {
      const pad = makePhysicalBox(5.6, 0.24, 4.6, new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.5 }));
      pad.position.y = 0.12;
      zGroup.add(pad);

      // Glass exhibition hall with glowing LED accent trim
      const hall = makePhysicalBox(
        4.4,
        2.3,
        3.0,
        new THREE.MeshPhysicalMaterial({
          color: 0x0f172a,
          roughness: 0.12,
          metalness: 0.6,
          clearcoat: 1.0,
        })
      );
      hall.position.y = 1.38;
      zGroup.add(hall);

      // Glowing DevFest LED facade banner on front of pavilion
      const ledBanner = new THREE.Mesh(
        new THREE.PlaneGeometry(3.9, 1.75),
        new THREE.MeshStandardMaterial({
          map: screenTex,
          emissiveMap: screenTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 0.85,
          roughness: 0.2,
        })
      );
      ledBanner.position.set(0, 1.45, 1.53);
      zGroup.add(ledBanner);

      // Cantilevered architectural white roof with glowing color-coded LED rim
      const roof = makePhysicalBox(5.0, 0.22, 3.6, new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.35, roughness: 0.25 }));
      roof.position.y = 2.66;
      zGroup.add(roof);

      const neonTrim = makePhysicalBox(
        5.08,
        0.1,
        3.68,
        new THREE.MeshStandardMaterial({ color: zone.color, emissive: zone.color, emissiveIntensity: 2.0 })
      );
      neonTrim.position.y = 2.55;
      zGroup.add(neonTrim);
    }

    // Faceted glowing crystal beacon above each zone
    const beacon = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.72, 0),
      new THREE.MeshPhysicalMaterial({
        color: zone.color,
        emissive: zone.color,
        emissiveIntensity: 1.65,
        roughness: 0.1,
        metalness: 0.3,
        clearcoat: 1.0,
      })
    );
    beacon.position.y = zone.id === 'bitexco-hub' ? 20.0 : zone.id === 'runway-t01' ? 12.2 : 4.6;
    zGroup.add(beacon);

    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.1, 2.42, 36),
      new THREE.MeshBasicMaterial({ color: zone.color, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.09;
    zGroup.add(ring);

    animRefs.zoneBeacons.set(zone.id, { beacon, ring, baseY: beacon.position.y });
    worldGroup.add(zGroup);
  });

  // --- 5. LANDSCAPED BOULEVARD TREES & VOLUMETRIC CLOUDS ---
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.75 });
  [
    [-22, 1], [-16, -4], [-5, 3.4], [2.5, 4.2], [10.5, 8.2], [18.5, 1.5], [19.2, -5.8], [-1.2, -9.2], [4.5, -8.5],
  ].forEach(([x, z]) => {
    const tree = new THREE.Group();
    tree.position.set(x, 0, z);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 1.0, 8), trunkMat);
    trunk.position.y = 0.5;
    tree.add(trunk);
    const canopy1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.82, 1), leafMat);
    canopy1.position.y = 1.45;
    canopy1.castShadow = true;
    tree.add(canopy1);
    const canopy2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55, 1), leafMat);
    canopy2.position.set(0.35, 1.85, 0.15);
    tree.add(canopy2);
    worldGroup.add(tree);
  });

  for (let i = 0; i < 9; i++) {
    const cloud = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.72 });
    [[-1.6, 0, 0, 1.15], [0, 0.42, 0, 1.55], [1.6, 0.08, 0.25, 1.1], [0.6, 0.1, -0.6, 1.0]].forEach(([cx, cy, cz, r]) => {
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), mat);
      puff.position.set(cx, cy, cz);
      puff.scale.y = 0.62;
      cloud.add(puff);
    });
    cloud.position.set(-40 + i * 11, 20 + (i % 3) * 3.2, -22 + (i % 4) * 10);
    worldGroup.add(cloud);
    animRefs.clouds.push(cloud);
  }

  // --- 6. RAIN & FIREWORKS PARTICLES ---
  const rainCount = 1200;
  const rainPositions = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 90;
    rainPositions[i * 3 + 1] = Math.random() * 32;
    rainPositions[i * 3 + 2] = (Math.random() - 0.5) * 90;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPositions, 3));
  const rainPoints = new THREE.Points(
    rainGeo,
    new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.2, transparent: true, opacity: 0.65 })
  );
  rainPoints.visible = false;
  worldGroup.add(rainPoints);
  animRefs.rainPoints = rainPoints;

  const fwColors = [0x60a5fa, 0xf87171, 0xfde047, 0x4ade80];
  for (let b = 0; b < 4; b++) {
    const count = 64;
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
      new THREE.PointsMaterial({ color: fwColors[b], size: 0.5, transparent: true, opacity: 0.95 })
    );
    pts.position.set(-10 + b * 8.5, 19 + (b % 2) * 3.5, -15);
    pts.visible = false;
    worldGroup.add(pts);
    animRefs.fireworks.push({ pts, dirs, phase: b * 1.4 });
  }

  return { worldGroup, animRefs };
}

export function syncWorldAtmosphere(animRefs, weatherId) {
  const palettes = {
    day: {
      top: 0x1d4ed8,
      horizon: 0xdbeafe,
      sun: 0xffffff,
      sunDir: new THREE.Vector3(0.45, 0.58, -0.68),
      stars: 0.0,
      waterDeep: 0x0369a1,
      waterShallow: 0x38bdf8,
      waterReflect: 0xe0f2fe,
      windowGlow: 0.22,
    },
    sunset: {
      top: 0x1e3a8a,
      horizon: 0xfb923c,
      sun: 0xffedd5,
      sunDir: new THREE.Vector3(0.35, 0.16, -0.92),
      stars: 0.18,
      waterDeep: 0x0f2942,
      waterShallow: 0x1d4e78,
      waterReflect: 0xfdba74,
      windowGlow: 0.92,
    },
    night: {
      top: 0x020617,
      horizon: 0x1e293b,
      sun: 0x93c5fd,
      sunDir: new THREE.Vector3(-0.3, 0.32, -0.88),
      stars: 1.0,
      waterDeep: 0x020617,
      waterShallow: 0x0f172a,
      waterReflect: 0x60a5fa,
      windowGlow: 1.45,
    },
    storm: {
      top: 0x0f172a,
      horizon: 0x475569,
      sun: 0x94a3b8,
      sunDir: new THREE.Vector3(0.2, 0.4, -0.85),
      stars: 0.0,
      waterDeep: 0x0f172a,
      waterShallow: 0x334155,
      waterReflect: 0x94a3b8,
      windowGlow: 1.15,
    },
  };

  const p = palettes[weatherId] || palettes.sunset;
  if (animRefs.skyMat) {
    animRefs.skyMat.uniforms.uTopColor.value.setHex(p.top);
    animRefs.skyMat.uniforms.uHorizonColor.value.setHex(p.horizon);
    animRefs.skyMat.uniforms.uSunColor.value.setHex(p.sun);
    animRefs.skyMat.uniforms.uSunDir.value.copy(p.sunDir).normalize();
    animRefs.skyMat.uniforms.uStarIntensity.value = p.stars;
  }
  if (animRefs.riverMat) {
    animRefs.riverMat.uniforms.uDeepColor.value.setHex(p.waterDeep);
    animRefs.riverMat.uniforms.uShallowColor.value.setHex(p.waterShallow);
    animRefs.riverMat.uniforms.uReflectColor.value.setHex(p.waterReflect);
    animRefs.riverMat.uniforms.uSunDir.value.copy(p.sunDir).normalize();
  }
  animRefs.glassMaterials.forEach((m) => {
    m.emissiveIntensity = p.windowGlow;
  });
}

export function updateSaigonWorld(animRefs, elapsed, dt, { weatherConfig, activeZoneId }) {
  if (animRefs.radarDish) {
    animRefs.radarDish.rotation.y += dt * 1.9;
  }
  if (animRefs.riverMat) {
    animRefs.riverMat.uniforms.uTime.value = elapsed;
  }

  // Pulsing red aviation obstruction strobes
  animRefs.strobeLights.forEach((s, idx) => {
    s.material.emissiveIntensity = 1.2 + 2.4 * Math.pow(Math.max(0, Math.sin(elapsed * 3.6 + idx)), 4);
  });

  // Runway approach sequencing lights
  animRefs.runwayLights.forEach((bulb, idx) => {
    bulb.material.emissiveIntensity = 1.0 + 1.8 * Math.max(0, Math.sin(elapsed * 4.5 - idx * 0.35));
  });

  // Floating zone beacons
  animRefs.zoneBeacons.forEach((entry, id) => {
    const isActive = id === activeZoneId;
    entry.beacon.rotation.y = elapsed * (isActive ? 2.6 : 1.1);
    entry.beacon.position.y = entry.baseY + Math.sin(elapsed * 2.4) * 0.35;
    const scale = isActive ? 1.42 : 1.0;
    entry.beacon.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.12);
    entry.ring.scale.setScalar(isActive ? 1.2 + Math.sin(elapsed * 5.5) * 0.16 : 1.0);
  });

  animRefs.clouds.forEach((cloud, idx) => {
    cloud.position.x += dt * (0.35 + (idx % 3) * 0.14);
    if (cloud.position.x > 52) cloud.position.x = -52;
  });

  if (animRefs.rainPoints) {
    animRefs.rainPoints.visible = Boolean(weatherConfig?.rain);
    if (animRefs.rainPoints.visible) {
      const posAttr = animRefs.rainPoints.geometry.attributes.position;
      for (let i = 0; i < posAttr.count; i++) {
        let y = posAttr.getY(i) - dt * 26;
        if (y < 0) y = 32;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }
  }

  const showFireworks = Boolean(weatherConfig?.fireworks);
  animRefs.fireworks.forEach((fw) => {
    fw.pts.visible = showFireworks;
    if (!showFireworks) return;
    const t = (elapsed * 0.85 + fw.phase) % 2.4;
    const radius = t < 1.6 ? t * 4.4 : 0.01;
    const posAttr = fw.pts.geometry.attributes.position;
    for (let i = 0; i < fw.dirs.length; i++) {
      const d = fw.dirs[i];
      posAttr.setXYZ(i, d.x * radius, d.y * radius - t * t * 0.55, d.z * radius);
    }
    posAttr.needsUpdate = true;
    fw.pts.material.opacity = Math.max(0, 1 - t / 1.7);
  });
}
