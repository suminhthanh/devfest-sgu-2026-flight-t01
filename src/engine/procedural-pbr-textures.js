// Procedural High-Resolution PBR Texture & Custom GLSL Shader Factory
// Zero external asset downloads — 100% offline photorealistic textures for Three.js WebGL2

import * as THREE from 'three';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return { canvas: c, ctx: c.getContext('2d') };
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Glass curtain-wall skyscraper facade (albedo + emissive lit windows + roughness map)
 */
export function createGlassFacadeTextures(tintHex = '#1d4ed8', seed = 1) {
  const w = 512;
  const h = 512;
  const alb = makeCanvas(w, h);
  const em = makeCanvas(w, h);
  const rough = makeCanvas(w, h);

  // Base metallic glass
  alb.ctx.fillStyle = '#0f172a';
  alb.ctx.fillRect(0, 0, w, h);
  em.ctx.fillStyle = '#000000';
  em.ctx.fillRect(0, 0, w, h);
  rough.ctx.fillStyle = '#222222'; // Glossy glass
  rough.ctx.fillRect(0, 0, w, h);

  const cols = 12;
  const rows = 20;
  const cw = w / cols;
  const rh = h / rows;

  let rng = seed * 1337;
  const rand = () => {
    rng = (rng * 16807) % 2147483647;
    return (rng - 1) / 2147483646;
  };

  for (let r = 0; r < rows; r++) {
    // Structural spandrel floor band
    alb.ctx.fillStyle = '#1e293b';
    alb.ctx.fillRect(0, r * rh, w, rh * 0.28);
    rough.ctx.fillStyle = '#999999';
    rough.ctx.fillRect(0, r * rh, w, rh * 0.28);

    for (let c = 0; c < cols; c++) {
      const x = c * cw + 2;
      const y = r * rh + rh * 0.3;
      const pw = cw - 4;
      const ph = rh * 0.64;

      // Subtle glass variation
      const grad = alb.ctx.createLinearGradient(x, y, x, y + ph);
      grad.addColorStop(0, tintHex);
      grad.addColorStop(1, '#0b192c');
      alb.ctx.fillStyle = grad;
      alb.ctx.fillRect(x, y, pw, ph);

      // Randomized interior office lights for emissive glow
      const litChance = rand();
      if (litChance > 0.42) {
        const warm = rand() > 0.35;
        em.ctx.fillStyle = warm ? 'rgba(255, 224, 165, 0.92)' : 'rgba(147, 197, 253, 0.85)';
        em.ctx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
        alb.ctx.fillStyle = warm ? 'rgba(254, 240, 199, 0.35)' : 'rgba(186, 230, 253, 0.25)';
        alb.ctx.fillRect(x + 1, y + 1, pw - 2, ph - 2);
      }

      // Mullion vertical frame
      alb.ctx.fillStyle = '#334155';
      alb.ctx.fillRect(c * cw, r * rh, 2, rh);
      rough.ctx.fillStyle = '#aaaaaa';
      rough.ctx.fillRect(c * cw, r * rh, 2, rh);
    }
  }

  return {
    map: toTexture(alb.canvas, { srgb: true }),
    emissiveMap: toTexture(em.canvas, { srgb: true }),
    roughnessMap: toTexture(rough.canvas, { srgb: false }),
  };
}

/**
 * Weathered asphalt runway with piano-key threshold markings, '01' stencil, and tire skid marks
 */
export function createRunwayAsphaltTexture() {
  const { canvas, ctx } = makeCanvas(1024, 256);
  ctx.fillStyle = '#1b2230';
  ctx.fillRect(0, 0, 1024, 256);

  // Subtle asphalt grain noise
  for (let i = 0; i < 9000; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 256;
    const v = 22 + Math.floor(Math.random() * 24);
    ctx.fillStyle = `rgb(${v},${v + 4},${v + 12})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle dark rubber touchdown streaks
  const skid = ctx.createLinearGradient(180, 0, 440, 0);
  skid.addColorStop(0, 'rgba(5,8,15,0)');
  skid.addColorStop(0.5, 'rgba(5,8,15,0.58)');
  skid.addColorStop(1, 'rgba(5,8,15,0)');
  ctx.fillStyle = skid;
  ctx.fillRect(180, 68, 260, 120);

  // Yellow outer edge lines
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 14, 1024, 4);
  ctx.fillRect(0, 238, 1024, 4);

  // White edge shoulders
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 24, 1024, 5);
  ctx.fillRect(0, 227, 1024, 5);

  // Piano-key threshold bars on both ends
  for (let i = 0; i < 6; i++) {
    const y = 38 + i * 31;
    ctx.fillRect(26, y, 66, 16);
    ctx.fillRect(932, y, 66, 16);
  }

  // Runway number '01'
  ctx.save();
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 58px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.translate(148, 128);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('01', 0, 0);
  ctx.restore();

  // Dashed white centerline
  for (let x = 210; x < 840; x += 68) {
    ctx.fillRect(x, 124, 40, 8);
  }

  return toTexture(canvas, { srgb: true });
}

/**
 * Detailed urban ground & airport concrete apron texture
 */
export function createUrbanGroundTexture() {
  const { canvas, ctx } = makeCanvas(1024, 1024);
  ctx.fillStyle = '#2b3445';
  ctx.fillRect(0, 0, 1024, 1024);

  // Concrete & urban plaza blocks
  for (let y = 0; y < 1024; y += 64) {
    for (let x = 0; x < 1024; x += 64) {
      const shade = 44 + ((x * 7 + y * 13) % 14);
      ctx.fillStyle = `rgb(${shade}, ${shade + 8}, ${shade + 20})`;
      ctx.fillRect(x + 2, y + 2, 60, 60);
    }
  }

  // Boulevard avenues with subtle lane markings
  ctx.fillStyle = '#1e2636';
  ctx.fillRect(0, 480, 1024, 52);
  ctx.fillRect(490, 0, 52, 1024);

  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 2;
  ctx.setLineDash([16, 14]);
  ctx.beginPath();
  ctx.moveTo(0, 506);
  ctx.lineTo(1024, 506);
  ctx.moveTo(516, 0);
  ctx.lineTo(516, 1024);
  ctx.stroke();

  return toTexture(canvas, { repeatX: 3, repeatY: 3, srgb: true });
}

/**
 * Warm Saigon red-brick facade for Notre-Dame Cathedral
 */
export function createBrickFacadeTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#9a3412';
  ctx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 32; row++) {
    const y = row * 16;
    const offset = (row % 2) * 16;
    for (let col = -1; col < 17; col++) {
      const x = col * 32 + offset;
      const v = (row * 19 + col * 37) % 24;
      ctx.fillStyle = `rgb(${152 + v}, ${58 + Math.floor(v * 0.5)}, ${30 + Math.floor(v * 0.4)})`;
      ctx.fillRect(x + 1, y + 1, 30, 14);
    }
  }

  // Gothic arched doorway & rose window accent
  ctx.fillStyle = '#431407';
  ctx.beginPath();
  ctx.arc(256, 150, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 4;
  ctx.stroke();

  return toTexture(canvas, { srgb: true });
}

/**
 * Ben Thanh Market iconic ochre facade + clock face
 */
export function createBenThanhClockTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 256);

  // Cream stucco paneling
  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(16, 16, 224, 224);
  ctx.strokeStyle = '#b45309';
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 16, 224, 224);

  // Clock dial
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(128, 118, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 6;
  ctx.stroke();

  // Clock hands (10:10)
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 118);
  ctx.lineTo(100, 96);
  ctx.moveTo(128, 118);
  ctx.lineTo(162, 92);
  ctx.stroke();

  return toTexture(canvas, { srgb: true });
}

/**
 * Helipad H circle texture for Bitexco cantilevered deck
 */
export function createHelipadTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 96, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 118px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('H', 128, 134);
  return toTexture(canvas, { srgb: true });
}

/**
 * Crisp glowing DevFest SGU 2026 LED stage display texture (for Spatial Stage & Campus Pavilions)
 */
export function createDevFestScreenTexture() {
  const { canvas, ctx } = makeCanvas(1024, 512);
  const grad = ctx.createLinearGradient(0, 0, 1024, 512);
  grad.addColorStop(0, '#0b1120');
  grad.addColorStop(0.55, '#1d4ed8');
  grad.addColorStop(1, '#0f172a');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Google 4-color top bar
  ['#4285F4', '#EA4335', '#FBBC04', '#34A853'].forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(i * 256, 0, 256, 18);
  });

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 88px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('DEVFEST SGU 2026', 512, 235);

  ctx.fillStyle = '#93c5fd';
  ctx.font = 'bold 40px Arial';
  ctx.fillText('FLIGHT T01 · BUILD · SECURE · SCALE', 512, 315);

  ctx.fillStyle = '#fde047';
  ctx.font = '30px Arial';
  ctx.fillText('Gemini 4 · Antigravity 2.0 Swarm · WebMCP', 512, 385);

  return toTexture(canvas, { srgb: true });
}

/**
 * Industrial hazard stripe texture for Bug cubes & Prompt Injection Firewalls
 */
export function createHazardStripeTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#ef4444';
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 280, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  return toTexture(canvas, { srgb: true });
}

/**
 * Atmospheric Sky Dome GLSL Shader with Rayleigh-style vertical gradient, glowing sun disk, & night stars
 */
export function createSkyDomeMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTopColor: { value: new THREE.Color(0x1d4ed8) },
      uHorizonColor: { value: new THREE.Color(0xfdba74) },
      uSunColor: { value: new THREE.Color(0xfff7ed) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.24, -0.86).normalize() },
      uStarIntensity: { value: 0.0 },
    },
    vertexShader: `
      varying vec3 vWorldDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(position);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uSunDir;
      uniform float uStarIntensity;
      varying vec3 vWorldDir;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizonColor, uTopColor, pow(h, 0.52));

        // Glowing sun & atmospheric halo
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        col += uSunColor * pow(sunDot, 220.0) * 1.4;
        col += uHorizonColor * pow(sunDot, 12.0) * 0.38;

        // Subtle crisp starfield in night mode
        if (uStarIntensity > 0.01 && dir.y > 0.08) {
          float s = hash(floor(dir * 240.0));
          if (s > 0.9965) {
            col += vec3(1.0) * uStarIntensity * (0.6 + 0.4 * s);
          }
        }
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}

/**
 * Animated Fresnel Water Shader for the Saigon River
 */
export function createSaigonRiverMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(0x0c2d48) },
      uShallowColor: { value: new THREE.Color(0x1e6091) },
      uReflectColor: { value: new THREE.Color(0xfdba74) },
      uSunDir: { value: new THREE.Vector3(0.45, 0.24, -0.86).normalize() },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPos;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 pos = position;
        float wave = sin(pos.x * 0.35 + uTime * 1.8) * 0.06 + cos(pos.y * 0.6 + uTime * 1.3) * 0.05;
        pos.z += wave;
        vec4 wp = modelMatrix * vec4(pos, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uShallowColor;
      uniform vec3 uReflectColor;
      uniform vec3 uSunDir;
      varying vec3 vWorldPos;
      varying vec2 vUv;

      void main() {
        vec3 viewDir = normalize(cameraPosition - vWorldPos);
        // Animated micro-normal for crisp specular ripples
        float nx = sin(vWorldPos.x * 1.6 + uTime * 2.4) * 0.08 + cos(vWorldPos.z * 2.2 - uTime * 1.9) * 0.06;
        float nz = cos(vWorldPos.x * 1.2 - uTime * 2.1) * 0.08 + sin(vWorldPos.z * 2.5 + uTime * 1.5) * 0.06;
        vec3 normal = normalize(vec3(nx, 1.0, nz));

        float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.2);
        vec3 baseWater = mix(uDeepColor, uShallowColor, 0.4 + 0.3 * sin(vUv.x * 10.0 + uTime));
        vec3 col = mix(baseWater, uReflectColor, clamp(fresnel * 0.85, 0.0, 0.85));

        // Sun / city specular sparkle
        vec3 halfVec = normalize(normalize(uSunDir) + viewDir);
        float spec = pow(max(dot(normal, halfVec), 0.0), 96.0);
        col += uReflectColor * spec * 1.35;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
}
