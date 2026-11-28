// Playable Photorealistic 3D Mini-Game Controller: "Flight T01 — Dodge Bugs & Prompt Injections"
// Features crystal PBR Gemini Gems with bloom, hazard-striped Bug cubes, glowing corridor rings & energy shield

import * as THREE from 'three';
import { createStylizedJet } from './aircraft-atc-manager';
import { createHazardStripeTexture } from './procedural-pbr-textures';
import { playBugHit, playGemPickup, playShieldBlock } from '../services/sound-effects';

const GEM_COLORS = [0x4285f4, 0xea4335, 0xfbbc04, 0x34a853];

export class FlightGameController {
  constructor(parentScene, onStatsChange) {
    this.group = new THREE.Group();
    this.group.visible = false;
    parentScene.add(this.group);

    this.onStatsChange = onStatsChange;
    this.keys = { left: false, right: false, up: false, down: false };
    this.running = false;
    this.patches = { shield: false, turbo: false, bossWave: false };
    this.shieldCharges = 0;
    this.hazardTex = createHazardStripeTexture();

    this.stats = { score: 0, gems: 0, blocked: 0, hp: 3, gameOver: false };
    this.playerPos = new THREE.Vector3(0, 7.5, 16);

    // Sculpted Player Jet T01
    this.playerJet = createStylizedJet('#4285F4', 1.18);
    this.playerJet.rotation.y = Math.PI;
    this.playerJet.position.copy(this.playerPos);
    this.group.add(this.playerJet);

    // Translucent Hexagonal Least-Privilege Energy Shield
    this.shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.55, 2),
      new THREE.MeshStandardMaterial({
        color: 0x4ade80,
        emissive: 0x22c55e,
        emissiveIntensity: 1.6,
        transparent: true,
        opacity: 0.38,
        wireframe: true,
      })
    );
    this.shieldMesh.visible = false;
    this.playerJet.add(this.shieldMesh);

    // Glowing Holographic Flight Corridor Rings
    for (let i = 0; i < 6; i++) {
      const gate = new THREE.Mesh(
        new THREE.TorusGeometry(6.8, 0.09, 10, 40),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x38bdf8,
          emissiveIntensity: 1.4,
          transparent: true,
          opacity: 0.45,
        })
      );
      gate.position.set(0, 8, 12 - i * 16);
      this.group.add(gate);
    }

    this.entities = [];
    this.spawnTimer = 0;
  }

  setKey(dir, pressed) {
    this.keys[dir] = pressed;
  }

  resetGame() {
    this.clearEntities();
    this.playerPos.set(0, 7.5, 16);
    this.stats = { score: 0, gems: 0, blocked: 0, hp: 3, gameOver: false };
    this.shieldCharges = this.patches.shield ? 2 : 0;
    this.running = true;
    this.emitStats();
  }

  applyPatch(patchId) {
    if (patchId === 'shield') {
      this.patches.shield = true;
      this.shieldCharges = Math.max(this.shieldCharges, 2);
    } else if (patchId === 'turbo') {
      this.patches.turbo = true;
    } else if (patchId === 'boss-wave') {
      this.patches.bossWave = true;
      this.spawnBossFirewall();
    }
    this.emitStats();
  }

  clearEntities() {
    this.entities.forEach((e) => this.group.remove(e.mesh));
    this.entities = [];
  }

  spawnEntity() {
    const isGem = Math.random() < 0.56;
    const x = (Math.random() - 0.5) * 16;
    const y = 4.5 + Math.random() * 6.5;
    const z = -62;

    if (isGem) {
      const col = GEM_COLORS[Math.floor(Math.random() * GEM_COLORS.length)];
      const mesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.95, 0),
        new THREE.MeshPhysicalMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 1.75,
          roughness: 0.08,
          metalness: 0.25,
          clearcoat: 1.0,
        })
      );
      mesh.position.set(x, y, z);
      this.group.add(mesh);
      this.entities.push({ kind: 'gem', mesh, radius: 1.7 });
    } else {
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(1.9, 1.9, 1.9),
        new THREE.MeshPhysicalMaterial({
          map: this.hazardTex,
          emissive: new THREE.Color(0xdc2626),
          emissiveIntensity: 0.75,
          roughness: 0.25,
          metalness: 0.65,
          clearcoat: 0.8,
        })
      );
      mesh.position.set(x, y, z);
      this.group.add(mesh);
      this.entities.push({ kind: 'bug', mesh, radius: 1.9 });
    }
  }

  spawnBossFirewall() {
    const gapRight = Math.random() > 0.5;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 4.2, 1.2),
      new THREE.MeshPhysicalMaterial({
        map: this.hazardTex,
        emissive: new THREE.Color(0xef4444),
        emissiveIntensity: 1.5,
        roughness: 0.2,
        metalness: 0.5,
        transparent: true,
        opacity: 0.9,
      })
    );
    mesh.position.set(gapRight ? -4.2 : 4.2, 7.5, -66);
    this.group.add(mesh);
    this.entities.push({ kind: 'boss', mesh, halfW: 5.8, halfH: 2.2 });
  }

  emitStats() {
    if (this.onStatsChange) {
      this.onStatsChange({
        ...this.stats,
        shieldCharges: this.shieldCharges,
        patches: { ...this.patches },
      });
    }
  }

  update(dt, elapsed, visible, camera) {
    this.group.visible = visible;
    if (!visible) return;

    camera.position.lerp(new THREE.Vector3(this.playerPos.x * 0.55, this.playerPos.y + 3.2, 26.5), Math.min(1, dt * 6));
    camera.lookAt(this.playerPos.x * 0.4, this.playerPos.y, -12);

    this.shieldMesh.visible = this.shieldCharges > 0;
    if (this.shieldMesh.visible) {
      this.shieldMesh.rotation.y = elapsed * 2.2;
      this.shieldMesh.rotation.x = elapsed * 0.9;
    }

    if (!this.running || this.stats.gameOver) return;

    const moveSpeed = this.patches.turbo ? 17 : 12.5;
    let dx = 0;
    let dy = 0;
    if (this.keys.left) dx -= 1;
    if (this.keys.right) dx += 1;
    if (this.keys.up) dy += 1;
    if (this.keys.down) dy -= 1;

    this.playerPos.x = THREE.MathUtils.clamp(this.playerPos.x + dx * moveSpeed * dt, -9.5, 9.5);
    this.playerPos.y = THREE.MathUtils.clamp(this.playerPos.y + dy * moveSpeed * dt, 3.8, 12.2);

    this.playerJet.position.copy(this.playerPos);
    this.playerJet.rotation.z = THREE.MathUtils.lerp(this.playerJet.rotation.z, dx * 0.45, dt * 8);
    this.playerJet.rotation.x = THREE.MathUtils.lerp(this.playerJet.rotation.x, dy * 0.25, dt * 8);

    const worldSpeed = this.patches.turbo ? 38 : 25;
    this.spawnTimer += dt;
    if (this.spawnTimer > (this.patches.turbo ? 0.42 : 0.62)) {
      this.spawnTimer = 0;
      this.spawnEntity();
    }

    let statsChanged = false;
    for (let i = this.entities.length - 1; i >= 0; i--) {
      const e = this.entities[i];
      e.mesh.position.z += worldSpeed * dt;
      if (e.kind !== 'boss') {
        e.mesh.rotation.y += dt * 2.4;
        e.mesh.rotation.x += dt * 1.1;
      }

      let hit = false;
      if (e.kind === 'boss') {
        hit =
          Math.abs(e.mesh.position.z - this.playerPos.z) < 1.8 &&
          Math.abs(e.mesh.position.x - this.playerPos.x) < e.halfW &&
          Math.abs(e.mesh.position.y - this.playerPos.y) < e.halfH;
      } else {
        hit = e.mesh.position.distanceTo(this.playerPos) < e.radius + 1.1;
      }

      if (hit) {
        if (e.kind === 'gem') {
          this.stats.gems += 1;
          this.stats.score += this.patches.turbo ? 200 : 100;
          playGemPickup();
        } else if (this.shieldCharges > 0) {
          this.shieldCharges -= 1;
          this.stats.blocked += 1;
          this.stats.score += 150;
          playShieldBlock();
        } else {
          this.stats.hp = Math.max(0, this.stats.hp - 1);
          playBugHit();
          if (this.stats.hp <= 0) {
            this.stats.gameOver = true;
            this.running = false;
          }
        }
        this.group.remove(e.mesh);
        this.entities.splice(i, 1);
        statsChanged = true;
        continue;
      }

      if (e.mesh.position.z > 24) {
        if (e.kind === 'boss') {
          this.stats.score += 500;
          statsChanged = true;
        }
        this.group.remove(e.mesh);
        this.entities.splice(i, 1);
      }
    }

    if (statsChanged) this.emitStats();
  }
}
