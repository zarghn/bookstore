import * as THREE from "three";
import { gsap } from "gsap";
import type { Book } from "@/data/books";
import { backCanvas, coverCanvas, pagesCanvas, spineCanvas, toTexture, type FontSet } from "./canvasTextures";

export interface HeroHandle {
  setBook(b: Book): void;
  setLamp(on: boolean, animate?: boolean): void;
  setStill(still: boolean): void;
  dispose(): void;
}

interface Options {
  container: HTMLElement;
  book: Book;
  fonts: FontSet;
  lampOn: boolean;
  still: boolean;
}

export function createHeroScene({ container, book, fonts, lampOn, still }: Options): HeroHandle {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  // Match the original r128 lighting response (legacy light falloff).
  renderer.useLegacyLights = true;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0.55, 8.7);
  camera.lookAt(0, 0.1, 0);

  const amb = new THREE.AmbientLight("#b87d28", lampOn ? 0.34 : 0.05);
  const spot = new THREE.SpotLight("#ffae2b", lampOn ? 2.3 : 0, 18, 0.8, 0.9, 1.2);
  spot.position.set(-0.3, 2.9, 2.6);
  spot.target.position.set(0, -0.2, 0);
  const point = new THREE.PointLight("#ffa71a", lampOn ? 0.7 : 0, 9, 1.6);
  point.position.set(1.2, 1.4, 3);
  const rim = new THREE.DirectionalLight("#64789e", 0.55);
  rim.position.set(3, 1, -2);
  scene.add(amb, spot, spot.target, point, rim);

  // Pedestal and contact shadow
  const ped = new THREE.Mesh(
    new THREE.CylinderGeometry(1.45, 1.6, 0.14, 56),
    new THREE.MeshStandardMaterial({ color: "#2a130e", roughness: 0.55, metalness: 0.1 })
  );
  ped.position.y = -1.31;
  scene.add(ped);

  const shadowCanvas = makeShadowCanvas();
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 2.8),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -1.235;
  scene.add(shadow);

  // Pendant lamp
  const lamp = new THREE.Group();
  lamp.position.set(0, 2.15, 0);
  scene.add(lamp);
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 3, 8),
    new THREE.MeshStandardMaterial({ color: "#0d0808" })
  );
  cord.position.y = 1.7;
  lamp.add(cord);
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.62, 0.34, 40, 1, true),
    new THREE.MeshStandardMaterial({ color: "#100607", roughness: 0.4, metalness: 0.2, side: THREE.DoubleSide })
  );
  lamp.add(shade);
  const shadeMat = new THREE.MeshStandardMaterial({
    color: "#ffe49e",
    emissive: "#ffaa1d",
    emissiveIntensity: lampOn ? 1.7 : 0.02,
    side: THREE.DoubleSide,
  });
  const diffuser = new THREE.Mesh(new THREE.CircleGeometry(0.6, 40), shadeMat);
  diffuser.rotation.x = Math.PI / 2;
  diffuser.position.y = -0.17;
  lamp.add(diffuser);

  // Book: [+x pages, -x spine, +y pages, -y pages, +z cover, -z back]
  const pagesTex = toTexture(pagesCanvas());
  pagesTex.wrapS = pagesTex.wrapT = THREE.RepeatWrapping;
  const pageMat = new THREE.MeshStandardMaterial({ map: pagesTex, roughness: 0.85 });
  const frontMat = new THREE.MeshStandardMaterial({ roughness: 0.62, metalness: 0.04 });
  const spineMat = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.05 });
  const backMat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
  const bookMesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.25, 0.44), [
    pageMat, spineMat, pageMat, pageMat, frontMat, backMat,
  ]);
  const pivot = new THREE.Group();
  pivot.add(bookMesh);
  pivot.position.y = -0.12;
  scene.add(pivot);

  const N = 36;
  const dustPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 3.4;
    dustPos[i * 3 + 1] = -1 + Math.random() * 3;
    dustPos[i * 3 + 2] = (Math.random() - 0.2) * 1.6;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#ffbe4f",
    size: 0.035,
    transparent: true,
    opacity: lampOn ? 0.45 : 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(dustGeo, dustMat));

  let textures: THREE.Texture[] = [];
  const applyBook = (b: Book) => {
    textures.forEach((t) => t.dispose());
    const front = toTexture(coverCanvas(b, fonts, 600));
    const spine = toTexture(spineCanvas(b, fonts));
    const back = toTexture(backCanvas(b, fonts));
    frontMat.map = front;
    spineMat.map = spine;
    backMat.map = back;
    frontMat.color.set(0xffffff);
    backMat.color.set(0xffffff);
    frontMat.needsUpdate = spineMat.needsUpdate = backMat.needsUpdate = true;
    textures = [front, spine, back];
  };
  applyBook(book);

  // Sizing
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.9 ? 36 : 30;
    camera.updateProjectionMatrix();
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  // Drag to rotate with inertia; vertical swipes still scroll the page
  let rotY = -0.5;
  let vel = 0;
  let dragging = false;
  let lastX = 0;
  let stillMode = still;
  const onDown = (e: PointerEvent) => {
    dragging = true;
    lastX = e.clientX;
    vel = 0;
    container.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const d = e.clientX - lastX;
    lastX = e.clientX;
    rotY += d * 0.011;
    vel = d * 0.011;
  };
  const onUp = () => (dragging = false);
  container.addEventListener("pointerdown", onDown);
  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerup", onUp);
  container.addEventListener("pointercancel", onUp);

  // Render only while on screen and the tab is visible
  let visible = false;
  let raf = 0;
  const t0 = performance.now();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;
    const t = (performance.now() - t0) / 1000;

    if (!dragging) {
      rotY += vel;
      vel *= 0.94;
      if (Math.abs(vel) < 0.002) {
        const target = stillMode ? -0.5 : -0.5 + Math.sin(t * 0.45) * 0.38;
        rotY += (target - rotY) * 0.025;
      }
    }
    pivot.rotation.y = rotY;
    pivot.position.y = -0.12 + (stillMode ? 0 : Math.sin(t * 0.9) * 0.035);

    if (!stillMode) {
      const a = dustGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < a.count; i++) {
        let y = a.getY(i) + 0.0014;
        if (y > 2) y = -1;
        a.setY(i, y);
        a.setX(i, a.getX(i) + Math.sin(t * 0.6 + i) * 0.0007);
      }
      a.needsUpdate = true;
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);

  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.05 });
  io.observe(container);
  visible = true;

  return {
    setBook: applyBook,
    setLamp(on, animate = true) {
      const d = animate ? 0.6 : 0;
      gsap.to(spot, { intensity: on ? 2.3 : 0, duration: d });
      gsap.to(point, { intensity: on ? 0.7 : 0, duration: d });
      gsap.to(amb, { intensity: on ? 0.34 : 0.05, duration: d });
      gsap.to(shadeMat, { emissiveIntensity: on ? 1.7 : 0.02, duration: d });
      gsap.to(dustMat, { opacity: on ? 0.45 : 0, duration: d });
    },
    setStill(s) {
      stillMode = s;
    },
    dispose() {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerup", onUp);
      container.removeEventListener("pointercancel", onUp);
      gsap.killTweensOf([spot, point, amb, shadeMat, dustMat]);
      textures.forEach((t) => t.dispose());
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => {
          const map = (mat as THREE.MeshStandardMaterial).map;
          map?.dispose();
          mat.dispose();
        });
      });
      shadowTex.dispose();
      renderer.dispose();
      renderer.forceContextLoss(); // free the WebGL context now, not at GC time
      renderer.domElement.remove();
    },
  };
}

function makeShadowCanvas() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, "rgba(0,0,0,.75)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g;
  x.fillRect(0, 0, 128, 128);
  return c;
}
