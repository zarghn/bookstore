import * as THREE from "three";
import { gsap } from "gsap";
import { BY_ID, type Book } from "@/data/books";
import shelfData from "@/data/shelf3d.json";
import { backCanvas, coverCanvas, spineCanvas, toTexture, type FontSet } from "./canvasTextures";

/* ------------------------------------------------------------------ types */

interface ShelfBookData {
  id: number;
  shelf: "top-left" | "mid-left" | "mid-right";
  height: number;
  thickness: number;
  depth: number;
  leanAngle: number;
}

export interface ShelfHandle {
  setLamp(on: boolean): void;
  dispose(): void;
}

export interface ShelfOptions {
  container: HTMLElement;
  tooltip: HTMLElement;
  fonts: FontSet;
  lampOn: boolean;
  onOpen(id: number): void;
  onTogglePull(): void;
}

interface BookEntry {
  id: number;
  group: THREE.Group;
  mesh: THREE.Mesh;
  base: { x: number; y: number; z: number; rz: number };
}

/* ------------------------------------------------------------ constants */

const CASE_POS = new THREE.Vector3(-0.35, -0.18, 0);
const CASE_SCALE = new THREE.Vector3(0.86, 0.9, 0.88);
const CASE_W = 6.3;
const CASE_H = 6.95;
const CASE_DEPTH = 1.85;
const TIER1_Y = 0.65;
const TIER2_Y = -1.62;
const TIER3_Y = -3.65;
const SURF1 = TIER1_Y + 0.08; // 0.73
const SURF2 = TIER2_Y + 0.08; // -1.54
const GAP = 0.011;
const DUST = 42;

/** Where each shelf row starts (x) and which surface it stands on. */
const ROWS: { shelf: ShelfBookData["shelf"]; startX: number; surfaceY: number }[] = [
  { shelf: "top-left", startX: -2.5, surfaceY: SURF1 },
  { shelf: "mid-left", startX: -2.9, surfaceY: SURF2 },
  { shelf: "mid-right", startX: 0.3, surfaceY: SURF2 },
];

const DATA = shelfData as ShelfBookData[];

/* ------------------------------------------------------------ factory */

/**
 * Builds the full 3D bookcase: warm lit room, walnut case with three tiers,
 * 36 interactive hardcovers, a pendant lamp with a pull cord, and dust motes.
 * Imperative port of the original shelf scene.
 */
export function createShelfScene(opts: ShelfOptions): ShelfHandle {
  const { container, tooltip, fonts } = opts;
  const entries: BookEntry[] = [];
  const pickable: THREE.Mesh[] = [];

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  // Match the original r128 lighting response (legacy light falloff).
  renderer.useLegacyLights = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.94;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#030101");
  scene.fog = new THREE.FogExp2("#040101", 0.018);

  const camera = new THREE.PerspectiveCamera(29, 1, 0.1, 100);

  /* ---------------------------------------------------------- lights */
  const ambient = new THREE.AmbientLight("#b87d28", opts.lampOn ? 0.09 : 0.012);
  const moon = new THREE.DirectionalLight("#64789e", 0.14);
  moon.position.set(-7.5, 2.6, 4.5);

  const lampSpot = new THREE.SpotLight("#ffae2b", opts.lampOn ? 1.58 : 0);
  lampSpot.position.set(-0.55, 3.32, 1.55);
  lampSpot.target.position.set(-0.35, -1.15, 0);
  lampSpot.angle = Math.PI / 2.2;
  lampSpot.penumbra = 0.94;
  lampSpot.decay = 1.48;
  lampSpot.distance = 17.5;
  lampSpot.castShadow = true;
  lampSpot.shadow.mapSize.set(1024, 1024);
  lampSpot.shadow.bias = -0.0003;
  scene.add(ambient, moon, lampSpot, lampSpot.target);

  const bulb = new THREE.PointLight("#ffa71a", opts.lampOn ? 0.52 : 0, 8.2, 1.65);
  bulb.position.set(-0.55, 2.82, 1.28);
  const bounce = new THREE.PointLight("#ff9e1c", opts.lampOn ? 0.38 : 0, 7.2, 1.7);
  bounce.position.set(-0.35, -1.35, 2.1);
  scene.add(bulb, bounce);

  /* ----------------------------------------------------------- room */
  const wallMat = new THREE.MeshStandardMaterial({ color: "#1a0a0b", roughness: 0.95 });
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 14), wallMat);
  wall.position.set(0, 1.5, -1.9);
  wall.receiveShadow = true;
  scene.add(wall);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(26, 12),
    new THREE.MeshStandardMaterial({ color: "#120706", roughness: 0.7, metalness: 0.05 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -4.75;
  floor.receiveShadow = true;
  scene.add(floor);

  const wainscot = new THREE.Mesh(
    new THREE.BoxGeometry(26, 3.1, 0.14),
    new THREE.MeshStandardMaterial({ color: "#241009", roughness: 0.6 })
  );
  wainscot.position.set(0, -3.2, -1.85);
  wainscot.receiveShadow = true;
  scene.add(wainscot);

  /* -------------------------------------------------------- bookcase */
  const walnut = new THREE.MeshStandardMaterial({ color: "#4a1c14", roughness: 0.5, metalness: 0.08 });
  const backWood = new THREE.MeshStandardMaterial({ color: "#1e0a08", roughness: 0.9 });
  const cream = new THREE.MeshStandardMaterial({ color: "#e8d9bd", roughness: 0.9 });

  const caseGroup = new THREE.Group();
  caseGroup.position.copy(CASE_POS);
  caseGroup.scale.copy(CASE_SCALE);
  scene.add(caseGroup);

  const addBox = (
    w: number, h: number, d: number, x: number, y: number, z: number,
    mat: THREE.Material, parent: THREE.Object3D = caseGroup
  ) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  addBox(CASE_W - 0.1, CASE_H, 0.12, 0, -0.5, -CASE_DEPTH / 2 + 0.06, backWood);
  addBox(0.22, CASE_H, CASE_DEPTH, -CASE_W / 2 + 0.11, -0.5, 0, walnut);
  addBox(0.22, CASE_H, CASE_DEPTH, CASE_W / 2 - 0.11, -0.5, 0, walnut);
  addBox(CASE_W + 0.14, 0.15, CASE_DEPTH + 0.14, 0, 2.95, 0, walnut); // crown base
  addBox(CASE_W + 0.28, 0.11, CASE_DEPTH + 0.24, 0, 3.12, 0, walnut); // crown mid
  addBox(CASE_W + 0.42, 0.09, CASE_DEPTH + 0.34, 0, 3.24, 0, walnut); // crown top
  addBox(CASE_W - 0.16, 0.16, CASE_DEPTH, 0, TIER1_Y, 0, walnut);
  addBox(CASE_W - 0.16, 0.16, CASE_DEPTH, 0, TIER2_Y, 0, walnut);
  addBox(CASE_W - 0.16, 0.16, CASE_DEPTH, 0, TIER3_Y, 0, walnut);
  addBox(CASE_W + 0.12, 0.34, CASE_DEPTH + 0.1, 0, -3.88, 0.02, walnut); // plinth
  addBox(0.16, 2.22, CASE_DEPTH - 0.04, 0.92, 1.82, 0, walnut);
  addBox(0.16, 2.12, CASE_DEPTH - 0.04, 0.18, -0.48, 0, walnut);
  addBox(0.16, 1.88, CASE_DEPTH - 0.04, -0.35, -2.63, 0, walnut);

  /* --------------------------------------------------------- books */
  const coverCache = new Map<number, { front: THREE.Texture; spine: THREE.Texture; back: THREE.Texture }>();
  const texturesFor = (b: Book) => {
    let t = coverCache.get(b.id);
    if (!t) {
      t = {
        front: toTexture(coverCanvas(b, fonts, 600)),
        spine: toTexture(spineCanvas(b, fonts)),
        back: toTexture(backCanvas(b, fonts)),
      };
      coverCache.set(b.id, t);
    }
    return t;
  };

  const buildBook = (d: ShelfBookData) => {
    const b = BY_ID[d.id];
    const tex = texturesFor(b);
    const frontMat = new THREE.MeshStandardMaterial({ map: tex.front, roughness: 0.64, metalness: 0.04 });
    const spineMat = new THREE.MeshStandardMaterial({ map: tex.spine, roughness: 0.6, metalness: 0.05 });
    const backMat = new THREE.MeshStandardMaterial({ color: b.bg, roughness: 0.7, metalness: 0.02 });

    const group = new THREE.Group();
    // Box face order: +x, -x, +y, -y, +z (spine, facing the room), -z
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(d.thickness, d.height, d.depth), [
      frontMat, frontMat, cream, backMat, spineMat, cream,
    ]);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);

    // Hardcover boards
    const board = 0.015;
    for (const sx of [-1, 1]) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(board, d.height + 0.024, d.depth + 0.018), frontMat);
      s.position.x = (sx * d.thickness) / 2 - (sx * board) / 2;
      group.add(s);
    }
    return { group, mesh };
  };

  for (const row of ROWS) {
    let cursor = row.startX;
    for (const d of DATA.filter((x) => x.shelf === row.shelf)) {
      const { group, mesh } = buildBook(d);
      const half = d.thickness / 2;
      let x: number, y: number, z: number;
      if (d.leanAngle) {
        x = cursor + half + 0.14;
        y = row.surfaceY + (d.height / 2) * Math.cos(d.leanAngle) - 0.015;
        z = 0.11;
        group.rotation.z = d.leanAngle;
        cursor = x + half + GAP;
      } else {
        x = cursor + half;
        y = row.surfaceY + d.height / 2;
        z = 0.12;
        cursor += d.thickness + GAP;
      }
      group.position.set(x, y, z);
      caseGroup.add(group);

      const entry: BookEntry = {
        id: d.id,
        group,
        mesh,
        base: { x, y, z, rz: d.leanAngle || 0 },
      };
      mesh.userData.entry = entry;
      entries.push(entry);
      pickable.push(mesh);
    }
  }

  // Tier 3: unlabelled archival volumes (decorative only)
  const archiveColours = ["#5a2418", "#2d3a46", "#6b4b2a", "#3b2a22", "#24344a", "#7a2a1e"];
  let ax = -2.7;
  for (let i = 0; i < 14; i++) {
    const w = 0.22 + ((i * 37) % 9) / 100;
    const h = 1.2 + ((i * 53) % 40) / 100;
    const mat = new THREE.MeshStandardMaterial({ color: archiveColours[i % archiveColours.length], roughness: 0.75 });
    addBox(w, h, 1.2, ax + w / 2, TIER3_Y + 0.08 + h / 2, 0.1, mat);
    ax += w + 0.02;
  }

  /* -------------------------------------------------- pendant lamp */
  const pendant = new THREE.Group();
  pendant.position.set(-0.22, 3.98, 0.65);
  caseGroup.add(pendant);

  const ceilingCord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.014, 0.014, 2.6, 8),
    new THREE.MeshStandardMaterial({ color: "#0d0808" })
  );
  ceilingCord.position.y = 1.3;
  pendant.add(ceilingCord);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: "#100607",
    roughness: 0.42,
    metalness: 0.18,
    side: THREE.DoubleSide,
  });
  const outerShade = new THREE.Mesh(new THREE.ConeGeometry(0.84, 0.44, 48, 1, true), shadeMat);
  outerShade.rotation.x = Math.PI; // open end down
  pendant.add(outerShade);

  const diffuserMat = new THREE.MeshStandardMaterial({
    color: "#ffe49e",
    emissive: "#ffaa1d",
    emissiveIntensity: opts.lampOn ? 1.65 : 0.02,
    side: THREE.DoubleSide,
  });
  const diffuser = new THREE.Mesh(new THREE.CircleGeometry(0.62, 40), diffuserMat);
  diffuser.rotation.x = Math.PI / 2;
  diffuser.position.y = -0.2;
  pendant.add(diffuser);

  // Soft god-ray cone under the shade
  const godRayMat = new THREE.MeshBasicMaterial({
    color: "#ffae2b",
    transparent: true,
    opacity: opts.lampOn ? 0.032 : 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const godRay = new THREE.Mesh(new THREE.ConeGeometry(3.2, 5.2, 48, 1, true), godRayMat);
  godRay.position.set(0, -2.85, -0.18);
  pendant.add(godRay);

  /* ---------------------------------------------------- pull cord */
  const pullPivot = new THREE.Group();
  pullPivot.position.set(0, -0.35, 0.08);
  pendant.add(pullPivot);
  const CORD = 1.15;
  const cordMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, CORD, 12),
    new THREE.MeshStandardMaterial({ color: "#d9c3a8", roughness: 0.6 })
  );
  cordMesh.position.y = -CORD / 2;
  pullPivot.add(cordMesh);

  const knob = new THREE.Group();
  knob.position.y = -CORD;
  pullPivot.add(knob);
  const pullCone = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.042, 0.12, 24),
    new THREE.MeshStandardMaterial({ color: "#f0e2ce", emissive: "#ffae2b", emissiveIntensity: 0.22, roughness: 0.35 })
  );
  pullCone.position.y = -0.06;
  knob.add(pullCone);

  // Invisible, generous hit area around the cord so it's easy to tap
  const pullHit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.26, 0.26, 1.38, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  pullHit.position.y = -CORD / 2 - 0.08;
  pullPivot.add(pullHit);

  /* ----------------------------------------------------------- dust */
  const dustGeo = new THREE.BufferGeometry();
  const dustPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    dustPos[i * 3] = (Math.random() - 0.5) * 4.5;
    dustPos[i * 3 + 1] = -0.5 + Math.random() * 3.8;
    dustPos[i * 3 + 2] = 0.2 + Math.random() * 1.4;
  }
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    color: "#ffbe4f",
    size: 0.032,
    transparent: true,
    opacity: opts.lampOn ? 0.42 : 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  caseGroup.add(new THREE.Points(dustGeo, dustMat));

  /* ---------------------------------------------------------- camera */
  const resize = () => {
    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    renderer.setSize(w, h);
    camera.aspect = w / h;
    frame();
  };

  // Closeup framing, tuned per aspect ratio (same values as the original).
  const basePos = new THREE.Vector3();
  const baseLook = new THREE.Vector3();
  const frame = () => {
    const aspect = camera.aspect;
    camera.fov = aspect < 0.8 ? 38 : 29;
    basePos.set(-0.35, -0.35, aspect < 0.75 ? 17.5 : aspect < 1.2 ? 15.0 : 13.6);
    baseLook.set(-0.35, -0.45, 0);
    camera.updateProjectionMatrix();
  };
  camera.position.copy(basePos);

  /* ------------------------------------------------------ interaction */
  const raycaster = new THREE.Raycaster();
  const mouse = new THREE.Vector2(-999, -999);
  const parallax = new THREE.Vector2();
  let pan = 0;
  let panTarget = 0;
  let hovered: BookEntry | null = null;
  let overPull = false;
  let down: { x: number; y: number; t: number; type: string; id: number } | null = null;
  let panning: { x: number; id: number } | null = null;

  const setPointer = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    mouse.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(mouse, camera);
  };

  const hover = (entry: BookEntry | null) => {
    if (hovered === entry) return;
    if (hovered) {
      const b = hovered.base;
      gsap.to(hovered.group.position, { x: b.x, y: b.y, z: b.z, duration: 0.42, ease: "power3.out", overwrite: "auto" });
      gsap.to(hovered.group.rotation, { x: 0, y: 0, z: b.rz, duration: 0.42, ease: "power3.out", overwrite: "auto" });
    }
    hovered = entry;
    if (entry) {
      const b = entry.base;
      gsap.to(entry.group.position, { z: b.z + 0.62, y: b.y + 0.05, duration: 0.42, ease: "power3.out", overwrite: "auto" });
      gsap.to(entry.group.rotation, { x: 0.035, y: -0.36, z: b.rz, duration: 0.42, ease: "power3.out", overwrite: "auto" });
      const bk = BY_ID[entry.id];
      (tooltip.querySelector<HTMLElement>("[data-f=swatch]")!).style.background = bk.bg;
      tooltip.querySelector("[data-f=num]")!.textContent = `VOL. ${bk.num}`;
      tooltip.querySelector("[data-f=pillar]")!.textContent = bk.pillar;
      tooltip.querySelector("[data-f=title]")!.textContent = bk.title;
      tooltip.querySelector("[data-f=author]")!.textContent = bk.author;
      tooltip.classList.remove("opacity-0");
      tooltip.classList.add("opacity-100");
    } else {
      tooltip.classList.remove("opacity-100");
      tooltip.classList.add("opacity-0");
    }
  };

  const onMove = (e: PointerEvent) => {
    setPointer(e);
    parallax.set(mouse.x * 0.22, mouse.y * 0.12);
    tooltip.style.left = `${e.clientX}px`;
    tooltip.style.top = `${e.clientY - 14}px`;

    if (panning && e.pointerId === panning.id) {
      const dx = e.clientX - panning.x;
      panning.x = e.clientX;
      panTarget = Math.max(-1.2, Math.min(1.2, panTarget - dx * 0.014));
    }

    if (raycaster.intersectObject(pullHit, false).length) {
      hover(null);
      overPull = true;
      container.style.cursor = "pointer";
      gsap.to(pullCone.material, { emissiveIntensity: 0.55, duration: 0.25 });
      return;
    }
    if (overPull) {
      overPull = false;
      gsap.to(pullCone.material, { emissiveIntensity: 0.22, duration: 0.25 });
    }
    const hit = raycaster.intersectObjects(pickable, false)[0];
    if (hit) {
      container.style.cursor = "pointer";
      hover((hit.object.userData.entry as BookEntry) ?? null);
    } else {
      container.style.cursor = "";
      hover(null);
    }
  };

  const onLeave = () => {
    hover(null);
    overPull = false;
    tooltip.classList.add("opacity-0");
  };

  const pullAnim = () => {
    gsap.killTweensOf([knob.position, cordMesh.scale, pullPivot.rotation]);
    gsap.timeline()
      .to(knob.position, { y: -CORD - 0.26, duration: 0.14, ease: "power2.out" }, 0)
      .to(knob.position, { y: -CORD, duration: 1.1, ease: "elastic.out(1.35, 0.28)" }, 0.14);
    gsap.fromTo(pullPivot.rotation, { z: 0.12, x: 0.06 }, { z: 0, x: 0, duration: 2.0, ease: "elastic.out(1.1, 0.18)" });
  };

  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now(), type: e.pointerType, id: e.pointerId };
    if (e.pointerType === "touch") panning = { x: e.clientX, id: e.pointerId };
  };
  const onUp = (e: PointerEvent) => {
    panning = null;
    if (!down || down.id !== e.pointerId) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
    const quick = performance.now() - down.t < 600;
    const isClick = down.type !== "touch" || (moved < 10 && quick);
    down = null;
    if (!isClick) return;

    setPointer(e);
    if (raycaster.intersectObject(pullHit, false).length) {
      pullAnim();
      opts.onTogglePull();
      return;
    }
    const hit = raycaster.intersectObjects(pickable, false)[0];
    const entry = hit?.object.userData.entry as BookEntry | undefined;
    if (entry) opts.onOpen(entry.id);
  };

  container.addEventListener("pointermove", onMove);
  container.addEventListener("pointerleave", onLeave);
  container.addEventListener("pointerdown", onDown);
  container.addEventListener("pointerup", onUp);
  container.addEventListener("pointercancel", () => (panning = null));
  container.style.touchAction = "pan-y";

  /* ------------------------------------------------------- loop */
  let visible = false;
  let raf = 0;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    if (!visible || document.hidden) return;

    pan += (panTarget - pan) * 0.1;
    const tx = basePos.x + parallax.x + pan;
    const ty = basePos.y + parallax.y;
    camera.position.x += (tx - camera.position.x) * 0.05;
    camera.position.y += (ty - camera.position.y) * 0.05;
    camera.position.z += (basePos.z - camera.position.z) * 0.05;
    camera.lookAt(baseLook.x + pan * 0.85, baseLook.y, baseLook.z);

    const t = performance.now() / 1000;
    const pos = dustGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < DUST; i++) {
      let y = pos.getY(i) + 0.0012;
      if (y > 3.3) y = -0.5;
      pos.setY(i, y);
      pos.setX(i, pos.getX(i) + Math.sin(t * 0.6 + i) * 0.0005);
    }
    pos.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();
  const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
  io.observe(container);
  raf = requestAnimationFrame(loop);

  return {
    setLamp(on) {
      gsap.to(lampSpot, { intensity: on ? 1.58 : 0, duration: 0.65, ease: "power2.inOut" });
      gsap.to(bulb, { intensity: on ? 0.52 : 0, duration: 0.55, ease: "power2.inOut" });
      gsap.to(bounce, { intensity: on ? 0.38 : 0, duration: 0.55, ease: "power2.inOut" });
      gsap.to(diffuserMat, { emissiveIntensity: on ? 1.65 : 0.02, duration: 0.45 });
      gsap.to(godRayMat, { opacity: on ? 0.032 : 0, duration: 0.5 });
      gsap.to(dustMat, { opacity: on ? 0.42 : 0, duration: 0.5 });
      gsap.to(ambient, { intensity: on ? 0.09 : 0.012, duration: 0.65 });
      gsap.to(moon, { intensity: on ? 0.14 : 0.18, duration: 0.65 });
      gsap.to(wallMat.color, { r: on ? 1 : 0.18, g: on ? 1 : 0.2, b: on ? 1 : 0.26, duration: 0.65 });
    },
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      container.removeEventListener("pointermove", onMove);
      container.removeEventListener("pointerleave", onLeave);
      container.removeEventListener("pointerdown", onDown);
      container.removeEventListener("pointerup", onUp);
      coverCache.forEach((t) => Object.values(t).forEach((x) => x.dispose()));
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        mats.forEach((mat) => {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        });
      });
      renderer.dispose();
      renderer.forceContextLoss(); // free the WebGL context now, not at GC time
      renderer.domElement.remove();
    },
  };
}
