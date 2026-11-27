// Main Three.js Scene Host Component
// Unifies Saigon 3D World, Air Traffic Control, Spatial Photo-to-3D Stage, and Flight T01 Mini-Game at 60fps

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { WEATHER_MODES } from '../data/flight-demo-data';
import { buildSaigonWorld, updateSaigonWorld } from './saigon-world-builder';
import { AircraftATCManager } from './aircraft-atc-manager';
import { SpatialStageManager } from './spatial-stage-manager';
import { FlightGameController } from './flight-game-controller';

export default function ThreeSceneHost({
  activeTab,
  weatherId,
  activeZoneId,
  cameraTarget,
  atcFlights,
  securityAlert,
  isEmergencyStopped,
  spatialObjects,
  spatialHighlightBugs,
  gameControlRef,
  onGameStatsChange,
}) {
  const mountRef = useRef(null);
  const stateRef = useRef({
    activeTab,
    weatherId,
    activeZoneId,
    cameraTarget,
    atcFlights,
    securityAlert,
    isEmergencyStopped,
  });

  const managersRef = useRef({
    atc: null,
    spatial: null,
    game: null,
    scene: null,
    sunLight: null,
    ambientLight: null,
    desiredCamPos: new THREE.Vector3(6, 17, 29),
    desiredLookAt: new THREE.Vector3(-2, 2, -2),
    shouldLerpCam: false,
  });

  // Keep latest props synced for the RAF loop
  useEffect(() => {
    stateRef.current = {
      activeTab,
      weatherId,
      activeZoneId,
      cameraTarget,
      atcFlights,
      securityAlert,
      isEmergencyStopped,
    };
  }, [activeTab, weatherId, activeZoneId, cameraTarget, atcFlights, securityAlert, isEmergencyStopped]);

  // Smooth camera transition when switching tab or clicking a zone
  useEffect(() => {
    const m = managersRef.current;
    if (activeTab === 'spatial') {
      m.desiredCamPos.set(11, 11.5, 14.5);
      m.desiredLookAt.set(0, 1.2, 0);
      m.shouldLerpCam = true;
    } else if (activeTab === 'atc') {
      m.desiredCamPos.set(-10, 25, 33);
      m.desiredLookAt.set(-8, 3, 0);
      m.shouldLerpCam = true;
    } else if (cameraTarget?.position && cameraTarget?.lookAt) {
      m.desiredCamPos.set(...cameraTarget.position);
      m.desiredLookAt.set(...cameraTarget.lookAt);
      m.shouldLerpCam = true;
    }
  }, [activeTab, cameraTarget]);

  // Sync weather colors & lights
  useEffect(() => {
    const m = managersRef.current;
    const w = WEATHER_MODES[weatherId] || WEATHER_MODES.day;
    if (!m.scene) return;
    m.scene.background = new THREE.Color(w.sky);
    m.scene.fog = new THREE.FogExp2(w.fog, weatherId === 'storm' ? 0.014 : 0.0085);
    if (m.sunLight) m.sunLight.intensity = w.sunIntensity;
    if (m.ambientLight) m.ambientLight.intensity = w.ambient;
  }, [weatherId]);

  // Sync ATC flights
  useEffect(() => {
    managersRef.current.atc?.syncFlights(atcFlights, securityAlert);
  }, [atcFlights, securityAlert]);

  // Sync Spatial objects
  useEffect(() => {
    managersRef.current.spatial?.setObjects(spatialObjects, spatialHighlightBugs);
  }, [spatialObjects, spatialHighlightBugs]);

  // Initialize Three.js WebGLRenderer once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const initWeather = WEATHER_MODES[stateRef.current.weatherId] || WEATHER_MODES.day;
    scene.background = new THREE.Color(initWeather.sky);
    scene.fog = new THREE.FogExp2(initWeather.fog, 0.0085);

    const camera = new THREE.PerspectiveCamera(48, container.clientWidth / container.clientHeight, 0.1, 260);
    camera.position.set(6, 17, 29);

    const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 8;
    controls.maxDistance = 68;
    controls.target.set(-2, 2, -2);

    // Stop auto-lerp if user manually drags camera
    const stopLerp = () => {
      managersRef.current.shouldLerpCam = false;
    };
    controls.addEventListener('start', stopLerp);

    // Lights
    const ambientLight = new THREE.HemisphereLight(0xffffff, 0x334155, initWeather.ambient);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, initWeather.sunIntensity);
    sunLight.position.set(24, 38, 22);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.left = -36;
    sunLight.shadow.camera.right = 36;
    sunLight.shadow.camera.top = 36;
    sunLight.shadow.camera.bottom = -36;
    scene.add(sunLight);

    // Build all subsystems
    const { worldGroup, animRefs } = buildSaigonWorld();
    scene.add(worldGroup);

    const atc = new AircraftATCManager(scene);
    atc.syncFlights(stateRef.current.atcFlights, stateRef.current.securityAlert);

    const spatial = new SpatialStageManager(scene);
    const game = new FlightGameController(scene, onGameStatsChange);

    managersRef.current = {
      ...managersRef.current,
      atc,
      spatial,
      game,
      scene,
      sunLight,
      ambientLight,
    };

    if (gameControlRef) {
      gameControlRef.current = {
        resetGame: () => game.resetGame(),
        applyPatch: (patchId) => game.applyPatch(patchId),
        setKey: (dir, pressed) => game.setKey(dir, pressed),
        captureSnapshot: () => renderer.domElement.toDataURL('image/png'),
      };
    }

    // Keyboard bindings for Flight T01 Mini-Game
    const keyMap = {
      ArrowLeft: 'left', KeyA: 'left',
      ArrowRight: 'right', KeyD: 'right',
      ArrowUp: 'up', KeyW: 'up',
      ArrowDown: 'down', KeyS: 'down',
    };
    const onKeyDown = (e) => {
      if (stateRef.current.activeTab !== 'game') return;
      const dir = keyMap[e.code];
      if (dir) {
        e.preventDefault();
        game.setKey(dir, true);
      }
    };
    const onKeyUp = (e) => {
      const dir = keyMap[e.code];
      if (dir) game.setKey(dir, false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // Resize handling
    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // Main animation loop
    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;
      const wCfg = WEATHER_MODES[st.weatherId] || WEATHER_MODES.day;

      const isSpatial = st.activeTab === 'spatial';
      const isGame = st.activeTab === 'game';

      worldGroup.visible = !isSpatial;
      controls.enabled = !isGame;

      if (!isSpatial) {
        updateSaigonWorld(animRefs, elapsed, dt, {
          weatherConfig: wCfg,
          activeZoneId: st.activeZoneId,
        });
      }

      atc.update(st.atcFlights, dt, !isSpatial && !isGame, st.isEmergencyStopped);
      spatial.update(dt, elapsed, isSpatial);
      game.update(dt, elapsed, isGame, camera);

      if (!isGame && managersRef.current.shouldLerpCam) {
        camera.position.lerp(managersRef.current.desiredCamPos, Math.min(1, dt * 4.5));
        controls.target.lerp(managersRef.current.desiredLookAt, Math.min(1, dt * 4.5));
        if (camera.position.distanceTo(managersRef.current.desiredCamPos) < 0.15) {
          managersRef.current.shouldLerpCam = false;
        }
      }

      if (!isGame) controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', stopLerp);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [gameControlRef, onGameStatsChange]);

  return <div ref={mountRef} className="three-canvas-host" />;
}
