// Photorealistic 3D Commercial Jet & Air Traffic Control Visual Manager
// Sculpted LatheGeometry fuselage, swept airfoil wings + winglets, turbofan engines, nav strobes & glowing radar

import * as THREE from 'three';

export function createStylizedJet(accentColor = '#4285F4', scale = 1) {
  const jet = new THREE.Group();

  // Aerodynamic LatheGeometry fuselage (smooth nose cone -> cabin -> tapered tail)
  const profile = [
    new THREE.Vector2(0.0, -2.05),
    new THREE.Vector2(0.18, -1.65),
    new THREE.Vector2(0.38, -0.85),
    new THREE.Vector2(0.42, 0.75),
    new THREE.Vector2(0.36, 1.38),
    new THREE.Vector2(0.2, 1.78),
    new THREE.Vector2(0.0, 2.02),
  ];
  const fuselageMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.16,
    metalness: 0.35,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const fuselage = new THREE.Mesh(new THREE.LatheGeometry(profile, 20), fuselageMat);
  fuselage.rotation.x = Math.PI / 2;
  fuselage.castShadow = true;
  jet.add(fuselage);

  // Airline livery accent stripe & cockpit glass wrap
  const stripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.428, 0.428, 1.85, 16, 1, true),
    new THREE.MeshPhysicalMaterial({ color: accentColor, roughness: 0.2, metalness: 0.4, clearcoat: 0.9 })
  );
  stripe.rotation.x = Math.PI / 2;
  stripe.position.z = -0.05;
  jet.add(stripe);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    new THREE.MeshPhysicalMaterial({ color: 0x020617, roughness: 0.05, metalness: 0.9, clearcoat: 1.0 })
  );
  visor.scale.set(0.95, 0.65, 1.35);
  visor.position.set(0, 0.14, 1.25);
  jet.add(visor);

  // Swept airfoil main wings + upturned winglets
  const wingMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.55,
    clearcoat: 0.85,
  });
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: accentColor,
    roughness: 0.22,
    metalness: 0.45,
    emissive: accentColor,
    emissiveIntensity: 0.35,
    clearcoat: 1.0,
  });

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.78), wingMat);
    wing.position.set(side * 1.15, -0.05, -0.05);
    wing.rotation.y = side * -0.26;
    wing.rotation.z = side * 0.06;
    wing.castShadow = true;
    jet.add(wing);

    // Upturned sharklet winglet
    const winglet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.36), accentMat);
    winglet.position.set(side * 2.18, 0.18, -0.34);
    winglet.rotation.z = side * -0.22;
    jet.add(winglet);

    // Navigation strobe (Red Port / Green Starboard)
    const navCol = side < 0 ? 0xef4444 : 0x22c55e;
    const navLight = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 8, 8),
      new THREE.MeshStandardMaterial({ color: navCol, emissive: navCol, emissiveIntensity: 3.0 })
    );
    navLight.position.set(side * 2.22, 0.42, -0.34);
    jet.add(navLight);

    // Underwing turbofan nacelle + glowing plasma/jet exhaust core
    const nacelle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.21, 0.78, 14),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.25, metalness: 0.85 })
    );
    nacelle.rotation.x = Math.PI / 2;
    nacelle.position.set(side * 0.92, -0.26, 0.08);
    jet.add(nacelle);

    const exhaust = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 2.6 })
    );
    exhaust.scale.set(1, 1, 1.8);
    exhaust.position.set(side * 0.92, -0.26, -0.34);
    jet.add(exhaust);
  });

  // Swept vertical tail fin & horizontal stabilizers
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.78), accentMat);
  tailFin.position.set(0, 0.58, -1.55);
  tailFin.rotation.x = -0.35;
  jet.add(tailFin);

  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.44), wingMat);
  hStab.position.set(0, 0.06, -1.58);
  jet.add(hStab);

  jet.scale.setScalar(scale);
  return jet;
}

export class AircraftATCManager {
  constructor(parentScene) {
    this.group = new THREE.Group();
    parentScene.add(this.group);

    this.flightMeshes = new Map();
    this.flightPaths = new Map();
    this.angles = new Map();

    // Glowing holographic ATC Radar sweep centered at Control Tower (-19.5, 0.2, 5.2)
    this.radarGroup = new THREE.Group();
    this.radarGroup.position.set(-19.5, 0.2, 5.2);
    this.radarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
    });
    const sweep = new THREE.Mesh(new THREE.CircleGeometry(23, 40, 0, Math.PI / 4), this.radarMat);
    sweep.rotation.x = -Math.PI / 2;
    this.radarGroup.add(sweep);

    [8, 15.5, 23].forEach((r) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.07, r + 0.07, 64),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      this.radarGroup.add(ring);
    });
    this.group.add(this.radarGroup);
  }

  syncFlights(flights, securityAlert) {
    const activeIds = new Set(flights.map((f) => f.id));

    for (const [id, mesh] of this.flightMeshes.entries()) {
      if (!activeIds.has(id)) {
        this.group.remove(mesh);
        this.flightMeshes.delete(id);
        const path = this.flightPaths.get(id);
        if (path) {
          this.group.remove(path);
          this.flightPaths.delete(id);
        }
      }
    }

    flights.forEach((f) => {
      if (!this.flightMeshes.has(f.id)) {
        const mesh = createStylizedJet(f.color, f.id === 'X-INJ99' ? 1.18 : 0.96);
        this.group.add(mesh);
        this.flightMeshes.set(f.id, mesh);
        this.angles.set(f.id, f.angle ?? Math.random() * Math.PI * 2);
      }

      const oldLine = this.flightPaths.get(f.id);
      if (oldLine) this.group.remove(oldLine);

      const lineColor =
        f.status === 'QUARANTINED'
          ? 0xff3b30
          : f.status === 'ROUTE_PENDING'
          ? 0xfacc15
          : f.status === 'CLEARED'
          ? 0x4ade80
          : 0x60a5fa;

      const pts = [];
      const segments = 64;
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const r = f.status === 'QUARANTINED' ? 28 : f.status === 'CLEARED' ? Math.max(8, f.radius * 0.55) : f.radius;
        const y = f.status === 'CLEARED' ? Math.max(2.6, f.altitude * 0.55) : f.altitude;
        pts.push(new THREE.Vector3(Math.cos(a) * r - 4, y, Math.sin(a) * r - 2));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: f.status === 'CRUISING' ? 0.3 : 0.9,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.group.add(line);
      this.flightPaths.set(f.id, line);
    });

    this.radarMat.color.setHex(securityAlert ? 0xef4444 : 0x38bdf8);
    this.radarMat.opacity = securityAlert ? 0.45 : 0.22;
  }

  update(flights, dt, visible, isEmergencyStopped) {
    this.group.visible = visible;
    if (!visible) return;

    this.radarGroup.rotation.y -= dt * (isEmergencyStopped ? 0.2 : 1.35);

    flights.forEach((f) => {
      const mesh = this.flightMeshes.get(f.id);
      if (!mesh) return;

      const prevA = this.angles.get(f.id) ?? 0;
      const speedFactor = isEmergencyStopped ? 0.08 : f.status === 'QUARANTINED' ? 0.55 : f.speed;
      const nextA = prevA + dt * speedFactor;
      this.angles.set(f.id, nextA);

      const r = f.status === 'QUARANTINED' ? 28 : f.status === 'CLEARED' ? Math.max(8, f.radius * 0.55) : f.radius;
      const y = f.status === 'CLEARED' ? Math.max(2.6, f.altitude * 0.55) : f.altitude;

      const x = Math.cos(nextA) * r - 4;
      const z = Math.sin(nextA) * r - 2;
      const aheadX = Math.cos(nextA + 0.08) * r - 4;
      const aheadZ = Math.sin(nextA + 0.08) * r - 2;

      mesh.position.set(x, y + Math.sin(nextA * 3) * 0.22, z);
      mesh.lookAt(aheadX, y, aheadZ);
      mesh.rotation.z = -0.24;
    });
  }
}
