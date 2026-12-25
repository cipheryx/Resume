// The city: a data centre at night. Ordinary racks fill the blocks; the
// towers along the avenue are the vulnerable products, each as tall as its CVSS score.
import * as THREE from "three";

export const COLORS = { night: 0x04080b, owned: 0x9fef00, critical: 0xff2d46, high: 0xff6b2c, medium: 0xffb02e };
export const TOWER_SPACING = 24;
const TOWER_WIDTH = 4;
const TOWER_OFFSET = 8;
const BLOCK = 6;
const AVENUE_HALF_WIDTH = 15;
const CITY_HALF_WIDTH = 84;

export const towerHeight = (score) => 1.5 + score * 1.25;
export const towerPosition = (index) =>
  new THREE.Vector3(index % 2 ? -TOWER_OFFSET : TOWER_OFFSET, 0, -index * TOWER_SPACING);

// Repeatable randomness, so the skyline is the same on every visit.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const rackVertex = /* glsl */ `
  attribute float seed;
  varying vec3 vLocal; varying vec3 vSize; varying vec3 vFace; varying float vSeed; varying float vDepth;
  void main() {
    mat4 model = modelMatrix;
    #ifdef USE_INSTANCING
      model = modelMatrix * instanceMatrix;
      vSeed = seed;
    #else
      vSeed = 3.7;
    #endif
    vSize = vec3(length(model[0].xyz), length(model[1].xyz), length(model[2].xyz));
    vLocal = position * vSize;
    vFace = abs(normal);
    vec4 view = viewMatrix * model * vec4(position, 1.0);
    vDepth = -view.z;
    gl_Position = projectionMatrix * view;
  }`;

const rackFragment = /* glsl */ `
  uniform float uTime; uniform float uHack; uniform float uTarget;
  uniform vec3 uTone; uniform vec3 uOwned; uniform vec3 uNight;
  varying vec3 vLocal; varying vec3 vSize; varying vec3 vFace; varying float vSeed; varying float vDepth;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(41.31, 289.17)) + vSeed * 17.0) * 43758.5453); }
  float line(float distance, float width) { float w = fwidth(distance); return 1.0 - smoothstep(width, width + w * 1.5, distance); }

  void main() {
    bool roof = vFace.y > 0.5;
    vec2 face = roof ? vLocal.xz : vec2(vFace.x > 0.5 ? vLocal.z : vLocal.x, vLocal.y);
    float faceWidth = vFace.x > 0.5 ? vSize.z : vSize.x;
    float side = faceWidth * 0.5 - abs(face.x);
    float end = roof ? vSize.z * 0.5 - abs(face.y) : min(vSize.y - vLocal.y, 99.0);
    float edge = max(line(side, 0.035), line(end, 0.035));

    // Rack units with a row of status lights.
    vec2 cell = vec2(face.x / 0.3, face.y / 0.46);
    vec2 id = floor(cell);
    vec2 f = fract(cell);
    float random = hash(id);
    float close = 1.0 - smoothstep(28.0, 85.0, vDepth);
    float bulb = smoothstep(0.1, 0.24, f.x) * smoothstep(0.9, 0.76, f.x) * smoothstep(0.32, 0.42, f.y) * smoothstep(0.7, 0.6, f.y);
    bulb = mix(0.16, bulb, close);
    float blink = 0.45 + 0.55 * step(0.35, fract(uTime * (0.15 + random * 0.9) + random * 9.0));
    float seam = mix(0.6, smoothstep(0.0, 0.12, f.y), close);
    float faceLight = vFace.x > 0.5 ? 1.0 : 0.62;

    vec3 steel = vec3(0.011, 0.024, 0.033) * faceLight * (0.45 + 0.55 * seam);
    vec3 color = steel;
    if (roof) {
      color = vec3(0.006, 0.013, 0.018) + vec3(0.07, 0.2, 0.25) * edge * 0.7;
    } else {
      vec3 idle = mix(vec3(0.2, 0.55, 0.7), vec3(0.75, 0.92, 1.0), random);
      color += idle * bulb * blink * step(0.8, random) * 0.85;
      color += vec3(0.07, 0.2, 0.25) * edge * 0.65;
    }

    if (uTarget > 0.5) {
      float front = uHack * (vSize.y + 1.2) - 0.6;
      float owned = roof ? step(vSize.y, front) : step(vLocal.y, front);
      vec3 tone = mix(uTone, uOwned, owned);
      float lit = roof ? 0.0 : step(mix(0.62, 0.28, owned), random);
      color = steel * 0.9 + tone * 0.028;
      color += tone * bulb * blink * lit * (0.75 + owned * 0.35);
      color += tone * edge * 1.25;
      float scan = roof ? 0.0 : exp(-abs(vLocal.y - front) * 5.0) * step(0.001, uHack) * step(uHack, 0.999);
      color += (uOwned * 0.8 + 0.5) * scan;
    }

    float haze = 1.0 - exp(-pow(vDepth * (uTarget > 0.5 ? 0.0048 : 0.0092), 1.6));
    gl_FragColor = vec4(mix(color, uNight, haze), 1.0);
    #include <colorspace_fragment>
  }`;

const rackMaterial = (shared, target) =>
  new THREE.ShaderMaterial({
    vertexShader: rackVertex,
    fragmentShader: rackFragment,
    uniforms: {
      uTime: shared.time,
      uHack: { value: 0 },
      uTarget: { value: target ? 1 : 0 },
      uTone: { value: new THREE.Color(target ? COLORS[target.severity] : 0xffffff) },
      uOwned: { value: new THREE.Color(COLORS.owned) },
      uNight: { value: new THREE.Color(COLORS.night) },
    },
  });

const unitBox = () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0);

function createBlocks(shared, depth) {
  const random = createRandom(20261225);
  const blocks = [];
  for (let z = 40; z > -depth - 90; z -= BLOCK) {
    for (let x = AVENUE_HALF_WIDTH; x < CITY_HALF_WIDTH; x += BLOCK) {
      [-1, 1].forEach((sign) => {
        if (random() < 0.12) return;
        const reach = (x - AVENUE_HALF_WIDTH) / CITY_HALF_WIDTH;
        const height = 1.2 + random() * 3.5 + reach * 11 * random() + (random() > 0.94 ? 7 : 0);
        blocks.push({ x: x * sign, z, height, width: 3 + random() * 1.7, depth: 3 + random() * 1.7, seed: random() * 60 });
      });
    }
  }
  const geometry = unitBox();
  geometry.setAttribute("seed", new THREE.InstancedBufferAttribute(new Float32Array(blocks.map((b) => b.seed)), 1));
  const mesh = new THREE.InstancedMesh(geometry, rackMaterial(shared, null), blocks.length);
  const matrix = new THREE.Matrix4();
  blocks.forEach((b, i) => {
    matrix.makeScale(b.width, b.height, b.depth).setPosition(b.x, 0, b.z);
    mesh.setMatrixAt(i, matrix);
  });
  mesh.frustumCulled = false;
  return mesh;
}

function createGround(shared, depth) {
  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: shared.time, uNight: { value: new THREE.Color(COLORS.night) } },
    vertexShader: /* glsl */ `
      varying vec2 vGround; varying float vDepth;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vGround = world.xz;
        vec4 view = viewMatrix * world;
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime; uniform vec3 uNight;
      varying vec2 vGround; varying float vDepth;
      float hash(float n) { return fract(sin(n * 91.17) * 43758.5453); }
      // One family of streets, with packets of light running along them.
      vec3 streets(float across, float along) {
        float lane = across / 3.0;
        float id = floor(lane + 0.5);
        float off = abs(lane - id);
        float w = fwidth(lane);
        float trace = (1.0 - smoothstep(0.012, 0.012 + w * 1.5, off)) * min(1.0, 0.05 / max(w, 0.001));
        float r = hash(id + 7.0);
        float run = fract(along * 0.02 * (r > 0.5 ? 1.0 : -1.0) + uTime * (0.05 + r * 0.14) + r * 5.0);
        float packet = smoothstep(0.86, 1.0, run) * step(0.3, r);
        return trace * (vec3(0.03, 0.1, 0.13) + packet * vec3(0.35, 0.95, 1.15));
      }
      void main() {
        vec3 color = vec3(0.004, 0.009, 0.013) + streets(vGround.x, vGround.y) + streets(vGround.y, vGround.x) * 0.7;
        float haze = 1.0 - exp(-pow(vDepth * 0.0105, 1.6));
        gl_FragColor = vec4(mix(color, uNight, haze), 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(420, depth + 420).rotateX(-Math.PI / 2), material);
  mesh.position.z = -depth / 2;
  return mesh;
}

const additive = (options) =>
  new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, ...options });

const uvVertex = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;

function createTower(cve, index, shared) {
  const height = towerHeight(cve.score);
  const tower = new THREE.Group();
  tower.position.copy(towerPosition(index));

  const body = new THREE.Mesh(unitBox(), rackMaterial(shared, cve));
  body.scale.set(TOWER_WIDTH, height, TOWER_WIDTH);

  const glow = { value: new THREE.Color(COLORS[cve.severity]) };
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.9, 1.3, 70, 20, 1, true).translate(0, 35, 0),
    additive({
      uniforms: { uGlow: glow, uTime: shared.time },
      // Fading towards the silhouette makes the cylinder read as light, not as a ribbon.
      vertexShader: /* glsl */ `
        varying vec2 vUv; varying vec3 vNormalView; varying vec3 vToEye;
        void main() {
          vUv = uv;
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          vNormalView = normalMatrix * normal;
          vToEye = -view.xyz;
          gl_Position = projectionMatrix * view;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uGlow; uniform float uTime;
        varying vec2 vUv; varying vec3 vNormalView; varying vec3 vToEye;
        void main() {
          float core = pow(abs(dot(normalize(vNormalView.xz), normalize(vToEye.xz))), 3.0);
          float pulse = 0.75 + 0.25 * sin(uTime * 2.2 - vUv.y * 24.0);
          gl_FragColor = vec4(uGlow, pow(1.0 - vUv.y, 2.6) * 0.5 * pulse * core);
          #include <colorspace_fragment>
        }`,
    }),
  );
  beam.position.y = height;

  const pool = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 26).rotateX(-Math.PI / 2),
    additive({
      uniforms: { uGlow: glow },
      vertexShader: uvVertex,
      fragmentShader: /* glsl */ `
        uniform vec3 uGlow; varying vec2 vUv;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          gl_FragColor = vec4(uGlow, pow(max(0.0, 1.0 - d), 2.4) * 0.5);
          #include <colorspace_fragment>
        }`,
    }),
  );
  pool.position.y = 0.04;
  tower.add(body, beam, pool);

  const tone = new THREE.Color(COLORS[cve.severity]);
  const owned = new THREE.Color(COLORS.owned);
  return {
    group: tower,
    height,
    setHack(amount) {
      body.material.uniforms.uHack.value = amount;
      glow.value.lerpColors(tone, owned, amount);
    },
  };
}

/** The attack path: one line of light that reaches a tower as it falls. */
function createPath(count, shared) {
  const points = [new THREE.Vector3(0, 0.12, 60)];
  for (let i = 0; i < count; i += 1) {
    const { x, z } = towerPosition(i);
    const near = x - Math.sign(x) * (TOWER_WIDTH / 2 + 0.6);
    points.push(new THREE.Vector3(near, 0.12, z + 2.4), new THREE.Vector3(near, 0.12, z - 5));
  }
  const path = new THREE.CurvePath();
  points.slice(1).forEach((point, i) => path.add(new THREE.LineCurve3(points[i], point)));
  const progress = { value: 0 };
  const mesh = new THREE.Mesh(
    new THREE.TubeGeometry(path, 900, 0.1, 6),
    new THREE.ShaderMaterial({
      uniforms: { uProgress: progress, uTime: shared.time, uOwned: { value: new THREE.Color(COLORS.owned) } },
      vertexShader: uvVertex,
      fragmentShader: /* glsl */ `
        uniform float uProgress; uniform float uTime; uniform vec3 uOwned; varying vec2 vUv;
        void main() {
          if (vUv.x > uProgress) discard;
          float head = exp((vUv.x - uProgress) * 420.0);
          float flow = smoothstep(0.7, 1.0, fract(vUv.x * 40.0 - uTime * 0.8));
          gl_FragColor = vec4(uOwned * (0.75 + flow * 0.6) + head, 1.0);
          #include <colorspace_fragment>
        }`,
    }),
  );
  // Where along the line (0..1) each tower's doorstep is.
  const lengths = path.getCurveLengths();
  const stops = Array.from({ length: count }, (_, i) => lengths[i * 2] / lengths[lengths.length - 1]);
  return { mesh, setProgress: (value) => { progress.value = value; }, stops };
}

export function createCity(cves) {
  const shared = { time: { value: 0 } };
  const depth = (cves.length - 1) * TOWER_SPACING;
  const city = new THREE.Group();
  const towers = cves.map((cve, i) => createTower(cve, i, shared));
  const path = createPath(cves.length, shared);
  city.add(createGround(shared, depth), createBlocks(shared, depth), path.mesh, ...towers.map((t) => t.group));
  return { group: city, towers, path, depth, setTime: (seconds) => { shared.time.value = seconds; } };
}
