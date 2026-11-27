// 3D Spatial Photo-to-3D Stage Manager (Plan -> Act -> Observe -> Decide)
// Builds procedural 3D architectural objects from JSON spatial coordinates and highlights bugs (floating / overlap)

import * as THREE from 'three';

export class SpatialStageManager {
  constructor(parentScene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    parentScene.add(this.group);

    this.objectsGroup = new THREE.Group();
    this.group.add(this.objectsGroup);

    this.meshEntries = new Map();
    this.errorBoxes = [];

    // Sleek elevated inspection turntable platform
    const platform = new THREE.Mesh(
      new THREE.BoxGeometry(19, 0.5, 17),
      new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65, metalness: 0.1 })
    );
    platform.position.y = -0.25;
    platform.receiveShadow = true;
    this.group.add(platform);

    const border = new THREE.Mesh(
      new THREE.BoxGeometry(19.4, 0.2, 17.4),
      new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x2563eb, emissiveIntensity: 0.35 })
    );
    border.position.y = -0.45;
    this.group.add(border);

    const stageGrid = new THREE.GridHelper(18, 18, 0x3b82f6, 0xcbd5e1);
    stageGrid.position.y = 0.02;
    this.group.add(stageGrid);
  }

  /**
   * Render or smoothly transition objects to new target coordinates from Spatial Agent / Critic Agent.
   */
  setObjects(objectList, highlightBugs = false) {
    // Clear error wireframes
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
        const mesh = this.createObjectMesh(obj);
        // Start slightly above ground for crisp pop-in animation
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
          new THREE.BoxGeometry(obj.w + 0.25, obj.h + 0.25, obj.d + 0.25),
          new THREE.MeshBasicMaterial({ color: 0xef4444, wireframe: true })
        );
        wire.position.set(obj.x, obj.y, obj.z);
        this.objectsGroup.add(wire);
        this.errorBoxes.push(wire);
      }
    });
  }

  createObjectMesh(obj) {
    if (obj.type === 'tree') {
      const grp = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.25, obj.h * 0.45, 8),
        new THREE.MeshStandardMaterial({ color: 0x78350f })
      );
      trunk.position.y = -obj.h * 0.25;
      grp.add(trunk);
      const leaves = new THREE.Mesh(
        new THREE.SphereGeometry(obj.w * 0.55, 12, 12),
        new THREE.MeshStandardMaterial({ color: obj.color, roughness: 0.7 })
      );
      leaves.position.y = obj.h * 0.15;
      leaves.castShadow = true;
      grp.add(leaves);
      return grp;
    }

    const mat = new THREE.MeshStandardMaterial({
      color: obj.color || '#3b82f6',
      roughness: obj.type === 'screen' ? 0.15 : 0.45,
      metalness: obj.type === 'screen' ? 0.5 : 0.15,
      emissive: obj.type === 'screen' ? obj.color : '#000000',
      emissiveIntensity: obj.type === 'screen' ? 0.45 : 0,
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(obj.w, obj.h, obj.d), mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  update(dt, elapsed, visible) {
    this.group.visible = visible;
    if (!visible) return;

    for (const entry of this.meshEntries.values()) {
      entry.mesh.position.lerp(entry.targetPos, Math.min(1, dt * 6));
      entry.mesh.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 7));
    }

    // Pulse red wireframe bug boxes so the audience spots floating/overlapping defects immediately
    this.errorBoxes.forEach((box) => {
      const s = 1 + Math.sin(elapsed * 8) * 0.04;
      box.scale.setScalar(s);
    });
  }
}
