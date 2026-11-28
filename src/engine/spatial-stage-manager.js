// Photorealistic 3D Spatial Photo-to-3D Stage Manager (Plan -> Act -> Observe -> Decide)
// Renders detailed architectural furniture (LED stage wall, tiered seating rows, glass podium, illuminated booths)

import * as THREE from 'three';
import { createDevFestScreenTexture } from './procedural-pbr-textures';

export class SpatialStageManager {
  constructor(parentScene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    parentScene.add(this.group);

    this.objectsGroup = new THREE.Group();
    this.group.add(this.objectsGroup);

    this.meshEntries = new Map();
    this.errorBoxes = [];
    this.screenTex = createDevFestScreenTexture();

    // Dark architectural studio turntable with reflective stone surface
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(19.5, 0.5, 17.5),
      new THREE.MeshPhysicalMaterial({
        color: 0x1e293b,
        roughness: 0.35,
        metalness: 0.25,
        clearcoat: 0.4,
      })
    );
    platform.position.y = -0.25;
    platform.receiveShadow = true;
    this.group.add(platform);

    // Glowing architectural cyan bezel around turntable
    const border = new THREE.Mesh(
      new THREE.BoxGeometry(20.0, 0.16, 18.0),
      new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x38bdf8, emissiveIntensity: 1.4 })
    );
    border.position.y = -0.44;
    this.group.add(border);

    const stageGrid = new THREE.GridHelper(18, 18, 0x38bdf8, 0x334155);
    stageGrid.position.y = 0.02;
    stageGrid.material.opacity = 0.45;
    stageGrid.material.transparent = true;
    this.group.add(stageGrid);
  }

  setObjects(objectList, highlightBugs = false) {
    this.errorBoxes.forEach((box) => this.objectsGroup.remove(box));
    this.errorBoxes = [];

    const incomingIds = new Set(objectList.map((o) => o.id));
    for (const [id, entry] of this.meshEntries.entries()) {
      if (!incomingIds.has(id)) {
        this.objectsGroup.remove(entry.mesh);
        this.meshEntries.delete(id);
      }
    }

    objectList.forEach((obj) => {
      let entry = this.meshEntries.get(obj.id);
      if (!entry) {
        const mesh = this.createDetailedArchitecturalMesh(obj);
        mesh.position.set(obj.x, obj.y + 2.5, obj.z);
        mesh.scale.set(0.05, 0.05, 0.05);
        this.objectsGroup.add(mesh);
        entry = { mesh, targetPos: new THREE.Vector3(obj.x, obj.y, obj.z), data: obj };
        this.meshEntries.set(obj.id, entry);
      } else {
        entry.targetPos.set(obj.x, obj.y, obj.z);
        entry.data = obj;
      }

      if (highlightBugs && obj.bug) {
        const wire = new THREE.Mesh(
          new THREE.BoxGeometry(obj.w + 0.3, obj.h + 0.3, obj.d + 0.3),
          new THREE.MeshStandardMaterial({
            color: 0xff3b30,
            emissive: 0xff3b30,
            emissiveIntensity: 2.2,
            wireframe: true,
          })
        );
        wire.position.set(obj.x, obj.y, obj.z);
        this.objectsGroup.add(wire);
        this.errorBoxes.push(wire);
      }
    });
  }

  createDetailedArchitecturalMesh(obj) {
    const grp = new THREE.Group();

    if (obj.type === 'screen') {
      // Metallic LED stage truss + crisp glowing DevFest SGU display
      const frame = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w, obj.h, obj.d),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.85 })
      );
      frame.castShadow = true;
      grp.add(frame);

      const display = new THREE.Mesh(
        new THREE.PlaneGeometry(obj.w - 0.25, obj.h - 0.25),
        new THREE.MeshStandardMaterial({
          map: this.screenTex,
          emissiveMap: this.screenTex,
          emissive: new THREE.Color(0xffffff),
          emissiveIntensity: 1.05,
        })
      );
      display.position.z = obj.d / 2 + 0.02;
      grp.add(display);
      return grp;
    }

    if (obj.type === 'stage') {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w, obj.h, obj.d),
        new THREE.MeshPhysicalMaterial({ color: obj.color || '#1e3a8a', roughness: 0.45, metalness: 0.2, clearcoat: 0.3 })
      );
      base.castShadow = true;
      base.receiveShadow = true;
      grp.add(base);

      // Front glowing architectural LED edge strip
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w + 0.04, 0.08, 0.08),
        new THREE.MeshStandardMaterial({ color: 0x60a5fa, emissive: 0x60a5fa, emissiveIntensity: 2.0 })
      );
      strip.position.set(0, obj.h / 2 - 0.06, obj.d / 2 + 0.02);
      grp.add(strip);
      return grp;
    }

    if (obj.type === 'seats') {
      // Multi-row detailed theater seating block instead of plain flat cube
      const rows = 4;
      const cols = 4;
      const cellW = (obj.w - 0.4) / cols;
      const cellD = (obj.d - 0.4) / rows;
      const seatMat = new THREE.MeshPhysicalMaterial({ color: obj.color || '#334155', roughness: 0.45, metalness: 0.25 });
      const cushionMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.65 });

      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w, 0.14, obj.d),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7 })
      );
      plinth.position.y = -obj.h / 2 + 0.07;
      grp.add(plinth);

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const sx = -obj.w / 2 + 0.2 + cellW * (c + 0.5);
          const sz = -obj.d / 2 + 0.2 + cellD * (r + 0.5);
          const chair = new THREE.Mesh(new THREE.BoxGeometry(cellW * 0.72, 0.34, cellD * 0.65), seatMat);
          chair.position.set(sx, -obj.h / 2 + 0.3, sz);
          chair.castShadow = true;
          grp.add(chair);

          const back = new THREE.Mesh(new THREE.BoxGeometry(cellW * 0.72, 0.46, 0.12), cushionMat);
          back.position.set(sx, -obj.h / 2 + 0.52, sz + cellD * 0.26);
          grp.add(back);
        }
      }
      return grp;
    }

    if (obj.type === 'podium') {
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w * 0.75, obj.h, obj.d * 0.75),
        new THREE.MeshPhysicalMaterial({
          color: obj.color || '#fbbc04',
          roughness: 0.18,
          metalness: 0.45,
          clearcoat: 1.0,
        })
      );
      body.castShadow = true;
      grp.add(body);
      const top = new THREE.Mesh(
        new THREE.BoxGeometry(obj.w, 0.1, obj.d),
        new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.1, metalness: 0.5, clearcoat: 1.0 })
      );
      top.position.y = obj.h / 2;
      grp.add(top);
      return grp;
    }

    if (obj.type === 'tree') {
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.16, 0.24, obj.h * 0.45, 10),
        new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85 })
      );
      trunk.position.y = -obj.h * 0.25;
      grp.add(trunk);
      const leaves = new THREE.Mesh(
        new THREE.IcosahedronGeometry(obj.w * 0.55, 1),
        new THREE.MeshStandardMaterial({ color: obj.color, roughness: 0.65 })
      );
      leaves.position.y = obj.h * 0.18;
      leaves.castShadow = true;
      grp.add(leaves);
      return grp;
    }

    // Default illuminated architectural booth / counter / tower
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(obj.w, obj.h, obj.d),
      new THREE.MeshPhysicalMaterial({
        color: obj.color || '#3b82f6',
        roughness: 0.28,
        metalness: 0.35,
        clearcoat: 0.65,
      })
    );
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    grp.add(mesh);

    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(obj.w + 0.06, 0.08, obj.d + 0.06),
      new THREE.MeshStandardMaterial({ color: obj.color || '#38bdf8', emissive: obj.color || '#38bdf8', emissiveIntensity: 1.4 })
    );
    rim.position.y = obj.h / 2 - 0.05;
    grp.add(rim);
    return grp;
  }

  update(dt, elapsed, visible) {
    this.group.visible = visible;
    if (!visible) return;

    for (const entry of this.meshEntries.values()) {
      entry.mesh.position.lerp(entry.targetPos, Math.min(1, dt * 6));
      entry.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 7));
    }

    this.errorBoxes.forEach((box) => {
      const s = 1 + Math.sin(elapsed * 8) * 0.045;
      box.scale.setScalar(s);
    });
  }
}
