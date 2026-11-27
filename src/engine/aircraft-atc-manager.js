// 3D Aircraft Fleet & Air Traffic Control Visual Manager
// Renders stylized Flight T01 jets, 3D orbital/approach splines, radar sweep, and red Prompt Injection alert aura

import * as THREE from 'three';

export function createStylizedJet(accentColor = '#4285F4', scale = 1) {
  const jet = new THREE.Group();

  // Fuselage (white sleek body matching slide banner airplane)
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 2.3, 8, 12),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.2 })
  );
  body.rotation.x = Math.PI / 2;
  body.castShadow = true;
  jet.add(body);

  // Cockpit visor
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 0.24, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.1, metalness: 0.9 })
  );
  visor.position.set(0, 0.22, 1.15);
  jet.add(visor);

  // Main swept wings
  const wingMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.35,
    metalness: 0.25,
    emissive: accentColor,
    emissiveIntensity: 0.25,
  });
  const wings = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.09, 0.85), wingMat);
  wings.position.set(0, -0.05, 0.05);
  wings.castShadow = true;
  jet.add(wings);

  // Tail fin
  const tailFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 0.72), wingMat);
  tailFin.position.set(0, 0.52, -1.25);
  tailFin.rotation.x = -0.25;
  jet.add(tailFin);

  // Horizontal stabilizers
  const hStab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.45), wingMat);
  hStab.position.set(0, 0.05, -1.32);
  jet.add(hStab);

  // Twin engine glow
  [-0.85, 0.85].forEach((xOff) => {
    const engine = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.18, 0.6, 8),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, emissive: accentColor, emissiveIntensity: 0.7 })
    );
    engine.rotation.x = Math.PI / 2;
    engine.position.set(xOff, -0.22, 0.1);
    jet.add(engine);
  });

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

    // Ground radar sweep centered at Control Tower (-19, 0.18, 5.2)
    this.radarGroup = new THREE.Group();
    this.radarGroup.position.set(-19, 0.18, 5.2);
    this.radarMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
    });
    const sweep = new THREE.Mesh(new THREE.CircleGeometry(22, 32, 0, Math.PI / 4), this.radarMat);
    sweep.rotation.x = -Math.PI / 2;
    this.radarGroup.add(sweep);

    [8, 15, 22].forEach((r) => {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(r - 0.08, r + 0.08, 48),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
      );
      ring.rotation.x = -Math.PI / 2;
      this.radarGroup.add(ring);
    });
    this.group.add(this.radarGroup);
  }

  syncFlights(flights, securityAlert) {
    const activeIds = new Set(flights.map((f) => f.id));

    // Remove departed/deleted flights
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

    // Add or update flights
    flights.forEach((f) => {
      if (!this.flightMeshes.has(f.id)) {
        const mesh = createStylizedJet(f.color, f.id === 'X-INJ99' ? 1.15 : 0.92);
        this.group.add(mesh);
        this.flightMeshes.set(f.id, mesh);
        this.angles.set(f.id, f.angle ?? Math.random() * Math.PI * 2);
      }

      // Rebuild visual spline line for status (ROUTE_PENDING = yellow, CLEARED = green, QUARANTINED = red)
      const oldLine = this.flightPaths.get(f.id);
      if (oldLine) this.group.remove(oldLine);

      const lineColor =
        f.status === 'QUARANTINED'
          ? 0xef4444
          : f.status === 'ROUTE_PENDING'
          ? 0xfacc15
          : f.status === 'CLEARED'
          ? 0x22c55e
          : 0x60a5fa;

      const pts = [];
      const segments = 48;
      for (let i = 0; i <= segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        const r = f.status === 'QUARANTINED' ? 28 : f.status === 'CLEARED' ? Math.max(8, f.radius * 0.55) : f.radius;
        const y = f.status === 'CLEARED' ? Math.max(2.2, f.altitude * 0.5) : f.altitude;
        pts.push(new THREE.Vector3(Math.cos(a) * r - 4, y, Math.sin(a) * r - 2));
      }
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: lineColor,
        transparent: true,
        opacity: f.status === 'CRUISING' ? 0.28 : 0.85,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      this.group.add(line);
      this.flightPaths.set(f.id, line);
    });

    // Tint radar red during active Prompt Injection alert
    this.radarMat.color.setHex(securityAlert ? 0xef4444 : 0x38bdf8);
    this.radarMat.opacity = securityAlert ? 0.42 : 0.2;
  }

  update(flights, dt, visible, isEmergencyStopped) {
    this.group.visible = visible;
    if (!visible) return;

    this.radarGroup.rotation.y -= dt * (isEmergencyStopped ? 0.2 : 1.3);

    flights.forEach((f) => {
      const mesh = this.flightMeshes.get(f.id);
      if (!mesh) return;

      const prevA = this.angles.get(f.id) ?? 0;
      const speedFactor = isEmergencyStopped ? 0.08 : f.status === 'QUARANTINED' ? 0.55 : f.speed;
      const nextA = prevA + dt * speedFactor;
      this.angles.set(f.id, nextA);

      const r = f.status === 'QUARANTINED' ? 28 : f.status === 'CLEARED' ? Math.max(8, f.radius * 0.55) : f.radius;
      const y = f.status === 'CLEARED' ? Math.max(2.2, f.altitude * 0.5) : f.altitude;

      const x = Math.cos(nextA) * r - 4;
      const z = Math.sin(nextA) * r - 2;
      const aheadX = Math.cos(nextA + 0.08) * r - 4;
      const aheadZ = Math.sin(nextA + 0.08) * r - 2;

      mesh.position.set(x, y + Math.sin(nextA * 3) * 0.25, z);
      mesh.lookAt(aheadX, y, aheadZ);
      mesh.rotation.z = -0.22; // Graceful bank angle
    });
  }
}
