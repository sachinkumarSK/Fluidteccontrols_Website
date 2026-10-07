import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** What a 3D model hands back to the stage: its root object and a per-frame update. */
export type BuiltModel = {
  object: THREE.Object3D;
  /** Called every frame with elapsed seconds; skipped when reduced motion is on. */
  update?: (elapsed: number) => void;
};

export type StageOptions = {
  cameraPosition?: [number, number, number];
  fov?: number;
  /** The model is scaled so its largest dimension is this many units. */
  fitSize?: number;
  /** Slowly orbit the camera around the model (default true). */
  autoRotate?: boolean;
  autoRotateSpeed?: number;
};

/**
 * Wraps `object` so it is centred on the origin and its largest dimension
 * is `size` units, whatever units the model was built in. The object itself
 * is left untouched, so its own animation can keep moving it.
 */
export function fitToSize(object: THREE.Object3D, size: number): THREE.Group {
  const box = new THREE.Box3().setFromObject(object);
  const dimensions = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());
  const centred = new THREE.Group();
  centred.add(object);
  centred.position.copy(centre).multiplyScalar(-1);
  const fitted = new THREE.Group();
  fitted.add(centred);
  fitted.scale.setScalar(size / Math.max(dimensions.x, dimensions.y, dimensions.z));
  return fitted;
}

/**
 * Sets up a transparent WebGL scene inside `container` and renders the model
 * built by `build`, sized to fit and standing on a soft contact shadow:
 * studio reflections (RoomEnvironment, generated locally, no downloads), a
 * white key light, an orange rim light and a blue fill.
 *
 * - Mouse and trackpad users can drag to rotate it. On touch screens the
 *   model turns on its own and the canvas never captures the swipe, so the
 *   page still scrolls.
 * - Rendering pauses while the canvas is off-screen.
 * - With reduced motion turned on, the model is drawn once and stays still.
 *
 * Throws if WebGL is unavailable. Returns a cleanup function.
 */
export function mountStage(container: HTMLElement, build: () => BuiltModel, options: StageOptions = {}): () => void {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fitSize = options.fitSize ?? 4.2;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.display = "block";
  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.opacity = "0";
  renderer.domElement.style.transition = "opacity 900ms ease";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const envMap = pmrem.fromScene(room, 0.04).texture;
  scene.environment = envMap;
  scene.environmentIntensity = 0.9;

  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(4, 6, 5);
  const rim = new THREE.PointLight(0xff7a1a, 90, 30, 2);
  rim.position.set(-5, 2.5, -4);
  const fill = new THREE.PointLight(0x3b82f6, 45, 30, 2);
  fill.position.set(-4, -2, 5);
  scene.add(key, rim, fill);

  const camera = new THREE.PerspectiveCamera(options.fov ?? 36, 1, 0.1, 100);
  camera.position.set(...(options.cameraPosition ?? [0, 1.3, 8.4]));
  camera.lookAt(0, 0, 0);

  const model = build();
  const fitted = fitToSize(model.object, fitSize);
  scene.add(fitted);
  const floorY = new THREE.Box3().setFromObject(fitted).min.y - 0.02;

  // Soft contact shadow: a radial gradient on a flat plane, far cheaper than real shadows.
  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = shadowCanvas.height = 128;
  const ctx = shadowCanvas.getContext("2d");
  if (ctx) {
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(0,0,0,0.55)");
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 128, 128);
  }
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(fitSize * 1.5, fitSize * 0.75),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = floorY;
  scene.add(shadow);

  let controls: OrbitControls | null = null;
  if (finePointer) {
    controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !reduceMotion && options.autoRotate !== false;
    controls.autoRotateSpeed = options.autoRotateSpeed ?? 0.8;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.55;
  }

  const render = () => renderer.render(scene, camera);

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = container;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    render();
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();

  const clock = new THREE.Clock();
  const touchSpin = !controls && !reduceMotion && options.autoRotate !== false;
  const frame = () => {
    const elapsed = clock.getElapsedTime();
    if (!reduceMotion) model.update?.(elapsed);
    if (touchSpin) fitted.rotation.y += 0.0035;
    controls?.update();
    render();
  };

  let running = false;
  const start = () => {
    if (running || reduceMotion) return;
    running = true;
    clock.start();
    renderer.setAnimationLoop(frame);
  };
  const stop = () => {
    running = false;
    renderer.setAnimationLoop(null);
  };

  // With reduced motion there is no loop, so redraw when the user drags.
  controls?.addEventListener("change", () => {
    if (!running) render();
  });

  const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()), {
    rootMargin: "100px",
  });
  visibility.observe(container);

  render();
  requestAnimationFrame(() => {
    renderer.domElement.style.opacity = "1";
  });

  return () => {
    stop();
    visibility.disconnect();
    resizeObserver.disconnect();
    controls?.dispose();
    scene.traverse((node) => {
      if (node instanceof THREE.Mesh) {
        node.geometry.dispose();
        const nodeMaterials = Array.isArray(node.material) ? node.material : [node.material];
        nodeMaterials.forEach((material) => {
          if ("map" in material && material.map instanceof THREE.Texture) material.map.dispose();
          material.dispose();
        });
      }
    });
    envMap.dispose();
    pmrem.dispose();
    room.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
