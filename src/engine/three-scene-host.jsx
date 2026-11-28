// Photorealistic Three.js WebGL2 Scene Host
// Uses ACESFilmicToneMapping, PMREM RoomEnvironment reflections, UnrealBloomPass postprocessing & dynamic weather lighting

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { WEATHER_MODES } from '../data/flight-demo-data';
import { buildSaigonWorld, syncWorldAtmosphere, updateSaigonWorld } from './saigon-world-builder';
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
    animRefs: null,
    scene: null,
    sunLight: null,
    ambientLight: null,
    rimLight: null,
    bloomPass: null,
    desiredCamPos: new THREE.Vector3(5, 14.5, 27),
    desiredLookAt: new THREE.Vector3(-1, 3.2, -3),
    shouldLerpCam: false,
  });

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

  useEffect(() => {
    const m = managersRef.current;
    if (activeTab === 'spatial') {
      m.desiredCamPos.set(11.5, 11.2, 14.5);
      m.desiredLookAt.set(0, 1.4, 0);
      m.shouldLerpCam = true;
    } else if (activeTab === 'atc') {
      m.desiredCamPos.set(-9, 24, 33);
      m.desiredLookAt.set(-8, 3, 0);
      m.shouldLerpCam = true;
    } else if (cameraTarget?.position && cameraTarget?.lookAt) {
      m.desiredCamPos.set(...cameraTarget.position);
      m.desiredLookAt.set(...cameraTarget.lookAt);
      m.shouldLerpCam = true;
    }
  }, [activeTab, cameraTarget]);

  // Sync dynamic weather lighting, fog, sun color, bloom intensity, and GLSL sky/water
  useEffect(() => {
    const m = managersRef.current;
    const w = WEATHER_MODES[weatherId] || WEATHER_MODES.sunset;
    if (!m.scene) return;
    m.scene.background = new THREE.Color(weatherId === 'night' ? 0x020617 : weatherId === 'sunset' ? 0x1e293b : w.sky);
    m.scene.fog = new THREE.FogExp2(
      weatherId === 'sunset' ? 0x432b36 : weatherId === 'night' ? 0x080f20 : w.fog,
      weatherId === 'storm' ? 0.011 : 0.0055
    );
    if (m.sunLight) {
      m.sunLight.intensity = weatherId === 'sunset' ? 2.2 : weatherId === 'day' ? 2.0 : 0.75;
      m.sunLight.color.setHex(weatherId === 'sunset' ? 0xffb870 : weatherId === 'night' ? 0x93c5fd : 0xfffaf0);
      m.sunLight.position.set(
        weatherId === 'sunset' ? 28 : 24,
        weatherId === 'sunset' ? 14 : 38,
        weatherId === 'sunset' ? -24 : 22
      );
    }
    if (m.ambientLight) {
      m.ambientLight.intensity = weatherId === 'night' ? 0.55 : weatherId === 'sunset' ? 0.85 : 1.05;
    }
    if (m.bloomPass) {
      m.bloomPass.strength = weatherId === 'night' ? 0.58 : weatherId === 'sunset' ? 0.42 : 0.3;
    }
    if (m.animRefs) {
      syncWorldAtmosphere(m.animRefs, weatherId);
    }
  }, [weatherId]);

  useEffect(() => {
    managersRef.current.atc?.syncFlights(atcFlights, securityAlert);
  }, [atcFlights, securityAlert]);

  useEffect(() => {
    managersRef.current.spatial?.setObjects(spatialObjects, spatialHighlightBugs);
  }, [spatialObjects, spatialHighlightBugs]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const initWeatherId = stateRef.current.weatherId || 'sunset';

    const camera = new THREE.PerspectiveCamera(46, container.clientWidth / container.clientHeight, 0.1, 320);
    camera.position.set(5, 14.5, 27);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // Bake realistic PMREM studio/sky environment map so glass & metallic PBR materials reflect crisply
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;

    // Post-processing pipeline with UnrealBloomPass for emissive lights, runway beacons & neon accents
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));
    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth, container.clientHeight),
      0.42,
      0.45,
      0.92
    );
    composer.addPass(bloomPass);
    composer.addPass(new OutputPass());

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.minDistance = 8;
    controls.maxDistance = 72;
    controls.target.set(-1, 3.2, -3);

    const stopLerp = () => {
      managersRef.current.shouldLerpCam = false;
    };
    controls.addEventListener('start', stopLerp);

    // Cinematic 3-point lighting
    const ambientLight = new THREE.HemisphereLight(0xc7d2fe, 0x1e293b, 0.85);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffb870, 2.2);
    sunLight.position.set(28, 14, -24);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.camera.left = -42;
    sunLight.shadow.camera.right = 42;
    sunLight.shadow.camera.top = 42;
    sunLight.shadow.camera.bottom = -42;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.75);
    rimLight.position.set(-22, 18, 24);
    scene.add(rimLight);

    // Build all photorealistic subsystems
    const { worldGroup, animRefs } = buildSaigonWorld();
    scene.add(worldGroup);
    syncWorldAtmosphere(animRefs, initWeatherId);

    const atc = new AircraftATCManager(scene);
    atc.syncFlights(stateRef.current.atcFlights, stateRef.current.securityAlert);

    const spatial = new SpatialStageManager(scene);
    const game = new FlightGameController(scene, onGameStatsChange);

    managersRef.current = {
      ...managersRef.current,
      atc,
      spatial,
      game,
      animRefs,
      scene,
      sunLight,
      ambientLight,
      rimLight,
      bloomPass,
    };

    if (gameControlRef) {
      gameControlRef.current = {
        resetGame: () => game.resetGame(),
        applyPatch: (patchId) => game.applyPatch(patchId),
        setKey: (dir, pressed) => game.setKey(dir, pressed),
        captureSnapshot: () => renderer.domElement.toDataURL('image/png'),
      };
    }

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

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 1;
      const h = container.clientHeight || 1;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const st = stateRef.current;
      const wCfg = WEATHER_MODES[st.weatherId] || WEATHER_MODES.sunset;

      const isSpatial = st.activeTab === 'spatial';
      const isGame = st.activeTab === 'game';

      worldGroup.visible = !isSpatial;
      controls.enabled = !isGame;

      // Studio dark slate background when inspecting Spatial Photo-to-3D turntable; restore weather fog otherwise
      if (isSpatial) {
        scene.background = new THREE.Color(0x0b1120);
        scene.fog = new THREE.FogExp2(0x0b1120, 0.012);
      } else {
        const fogHex = st.weatherId === 'sunset' ? 0x432b36 : st.weatherId === 'night' ? 0x080f20 : wCfg.fog;
        if (!scene.fog || scene.fog.color.getHex() !== fogHex) {
          scene.fog = new THREE.FogExp2(fogHex, st.weatherId === 'storm' ? 0.011 : 0.0055);
        }
      }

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
      composer.render();
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', stopLerp);
      controls.dispose();
      envRT.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [gameControlRef, onGameStatsChange]);

  return <div ref={mountRef} className="three-canvas-host" />;
}
