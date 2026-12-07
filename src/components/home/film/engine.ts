/**
 * The opening film: one scroll-driven WebGL sequence where each piece turns
 * into the next. Particles spell the name and collapse into a spark, the
 * spark becomes liquid chrome that splits and flattens, the chrome becomes
 * the Interview Mirror device, which comes apart into its layers, and a beam
 * of light splits into one ray per project.
 *
 * Plain three.js, no React: the component owns the DOM and calls
 * `setProgress` / `frame`. Colours are the site's palette (see globals.css).
 */
import type * as THREE_NS from "three";
import { HOLO, INK, PAPER, SILVER, sheenColor } from "@/lib/palette";

type Three = typeof THREE_NS;
type RoundedBox =
  typeof import("three/examples/jsm/geometries/RoundedBoxGeometry.js").RoundedBoxGeometry;

export const FILM_COLORS = {
  ink: INK,
  paper: PAPER,
  silver: SILVER,
  pink: HOLO[0],
  gold: HOLO[2],
  cyan: HOLO[4],
  violet: HOLO[5],
};

/** Ray colours: the chrome's sheen in spectrum order, one per project link. */
export const RAY_COLORS = HOLO;

/** Where each chapter starts and ends, as scroll progress (0..1). */
export const CHAPTERS = {
  particles: [0, 0.2],
  chrome: [0.2, 0.5],
  device: [0.5, 0.8],
  light: [0.8, 1],
} as const;

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (p: number, a: number, b: number) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const bump = (p: number, c: number, w: number) => Math.max(0, 1 - Math.abs(p - c) / w);

export interface FilmOptions {
  three: Three;
  RoundedBoxGeometry: RoundedBox;
  host: HTMLElement;
  labels: HTMLElement;
  flash: HTMLElement;
  /** The Interview Mirror screenshot shown on the device's interface layer. */
  screenshot?: string;
  name: string;
  small: boolean;
}

export interface Film {
  setProgress(p: number): void;
  frame(t: number): void;
  resize(): void;
  dispose(): void;
}

export function createFilm(o: FilmOptions): Film {
  const THREE = o.three;
  const N = o.small ? 6000 : 14000;
  const renderer = new THREE.WebGLRenderer({
    antialias: !o.small,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, o.small ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block";
  o.host.appendChild(renderer.domElement);
  const light2d = document.createElement("canvas");
  light2d.style.cssText = "position:absolute;inset:0;width:100%;height:100%;opacity:0";
  light2d.setAttribute("aria-hidden", "true");
  o.host.appendChild(light2d);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => (disposables.push(x), x);
  let progress = 0;

  /* ---------- environment for reflections ---------- */
  function env(boxes: [string, number, number, number, number, number, number][]) {
    const s = new THREE.Scene();
    const g = keep(new THREE.BoxGeometry(1, 1, 1));
    s.add(
      new THREE.Mesh(
        keep(new THREE.BoxGeometry(20, 20, 20)),
        keep(new THREE.MeshBasicMaterial({ color: FILM_COLORS.ink, side: THREE.BackSide })),
      ),
    );
    for (const [c, x, y, z, sx, sy, sz] of boxes) {
      const m = new THREE.Mesh(g, keep(new THREE.MeshBasicMaterial({ color: c })));
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      s.add(m);
    }
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = keep(pm.fromScene(s, 0.02).texture);
    pm.dispose();
    return tex;
  }

  /* ---------- 1. particles: name -> sphere -> spark ---------- */
  const P = (() => {
    const R = Math.random;
    const cv = document.createElement("canvas");
    cv.width = 600;
    cv.height = 160;
    const c = cv.getContext("2d")!;
    c.font = "800 140px system-ui, Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    c.fillText(o.name.toUpperCase(), 300, 84, 580);
    const px = c.getImageData(0, 0, 600, 160).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < 160; y += 2)
      for (let x = 0; x < 600; x += 2) if (px[(y * 600 + x) * 4 + 3] > 128) pts.push([x, y]);
    const text = new Float32Array(N * 3),
      sphere = new Float32Array(N * 3),
      point = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      const q = pts[Math.floor(R() * pts.length)] ?? [300, 80];
      text.set([(q[0] - 300) / 85, -(q[1] - 80) / 85, (R() - 0.5) * 0.2], i * 3);
      const u = R() * 2 - 1,
        a = R() * Math.PI * 2,
        s = Math.sqrt(1 - u * u);
      const r = 1.6 * Math.cbrt(R()) ** 0.3;
      sphere.set([r * s * Math.cos(a), r * u, r * s * Math.sin(a)], i * 3);
      const r2 = 0.12 * Math.cbrt(R());
      point.set([r2 * s * Math.cos(a), r2 * u, r2 * s * Math.sin(a)], i * 3);
    }
    const shapes = [text, text, sphere, point];
    // Mostly silver with a share of the sheen; the final spark burns white.
    const sheen = new Float32Array(N * 3);
    const c3 = new THREE.Color();
    for (let i = 0; i < N; i++) sheen.set(c3.set(sheenColor(R())).toArray(), i * 3);
    const geo = keep(new THREE.BufferGeometry());
    const pos = new Float32Array(N * 3);
    pos.set(text);
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(sheen, 3));
    const jitter = Float32Array.from({ length: N }, () => R() * 6.28);
    const sp = document.createElement("canvas");
    sp.width = sp.height = 64;
    const sg = sp.getContext("2d")!;
    const gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.35, "rgba(255,255,255,.5)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    sg.fillStyle = gr;
    sg.fillRect(0, 0, 64, 64);
    const mat = keep(
      new THREE.PointsMaterial({
        size: o.small ? 0.05 : 0.04,
        map: keep(new THREE.CanvasTexture(sp)),
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
      }),
    );
    const points = new THREE.Points(geo, mat);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(FILM_COLORS.ink);
    scene.add(points);
    return {
      scene,
      update(p: number, t: number, fade: number) {
        const s = p * (shapes.length - 1),
          i = Math.min(Math.floor(s), shapes.length - 2),
          k = ease(Math.min(1, (s - i) * 1.25));
        const A = shapes[i],
          B = shapes[i + 1];
        for (let j = 0; j < N; j++) {
          const q = j * 3,
            w = 0.03 * Math.sin(t * 1.3 + jitter[j]);
          pos[q] = lerp(A[q], B[q], k) + w;
          pos[q + 1] = lerp(A[q + 1], B[q + 1], k) + w;
          pos[q + 2] = lerp(A[q + 2], B[q + 2], k);
        }
        geo.attributes.position.needsUpdate = true;
        const heat = i === shapes.length - 2 ? k * 0.6 : 0;
        mat.color.setRGB(1 + heat, 1 + heat, 1 + heat);
        mat.opacity = 1 - fade;
        points.rotation.y = Math.sin(t * 0.3) * 0.15 * p;
      },
    };
  })();

  /* ---------- 2. liquid chrome: ripple -> split -> flatten ---------- */
  const C = (() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(FILM_COLORS.ink);
    scene.environment = env([
      ["#ffffff", 0, 9, 0, 14, 0.2, 14],
      [FILM_COLORS.pink, -9, 0, 0, 0.2, 6, 10],
      [FILM_COLORS.cyan, 9, 1, 0, 0.2, 6, 10],
      [FILM_COLORS.violet, -9, -3, 0, 0.2, 3, 10],
      [FILM_COLORS.gold, 0, 0, -9, 8, 3, 0.2],
    ]);
    const uni = { uTime: { value: 0 }, uAmp: { value: 0.1 }, uFreq: { value: 1.2 } };
    const mat = keep(
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        metalness: 1,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
      }),
    );
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uni);
      sh.vertexShader =
        "uniform float uTime,uAmp,uFreq;\nfloat wob(vec3 p){return sin(p.x*uFreq*2.1+uTime)*sin(p.y*uFreq*1.7+uTime*1.3)*sin(p.z*uFreq*2.3+uTime*.7);}\n" +
        sh.vertexShader
          .replace(
            "#include <beginnormal_vertex>",
            "#include <beginnormal_vertex>\nfloat d0=wob(position);vec3 tg=normalize(cross(normal,vec3(0.,1.,.1)));vec3 bt=cross(normal,tg);float e=.01;float d1=wob(position+tg*e);float d2=wob(position+bt*e);vec3 p0=position+normal*d0*uAmp;vec3 p1=position+tg*e+normal*d1*uAmp;vec3 p2=position+bt*e+normal*d2*uAmp;objectNormal=normalize(cross(p1-p0,p2-p0));",
          )
          .replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ntransformed+=normal*wob(position)*uAmp;",
          );
    };
    const g = keep(new THREE.IcosahedronGeometry(1.3, o.small ? 32 : 64));
    const a = new THREE.Mesh(g, mat),
      b = new THREE.Mesh(g, mat);
    scene.add(a, b);
    return {
      scene,
      update(p: number, t: number) {
        uni.uTime.value = t;
        const s = p * 3;
        uni.uAmp.value =
          s < 1
            ? lerp(0.06, 0.28, ease(s))
            : s < 2
              ? lerp(0.28, 0.12, ease(s - 1))
              : lerp(0.12, 0.02, ease(s - 2));
        uni.uFreq.value = s < 1 ? lerp(1, 2.4, ease(s)) : lerp(2.4, 1.2, ease(Math.min(1, s - 1)));
        const split = s < 1 ? 0 : s < 2 ? ease(s - 1) : 1 - ease(s - 2);
        const grow = ease(Math.min(1, p * 8));
        const sc = (1 - 0.3 * split) * grow;
        a.position.x = -1.5 * split;
        b.position.x = 1.5 * split;
        b.visible = split > 0.02;
        b.scale.setScalar(sc);
        const flat = s > 2 ? ease(s - 2) : 0;
        a.scale.set(sc * lerp(1, 1.25, flat), sc * lerp(1, 1.25, flat), sc * lerp(1, 0.14, flat));
        a.rotation.y = t * 0.2 + flat * 0.3;
        b.rotation.y = -t * 0.2;
        a.position.y = Math.sin(t * 0.8) * 0.08;
      },
    };
  })();

  /* ---------- 3. the device: layers come apart and back ---------- */
  const D = (() => {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(FILM_COLORS.ink);
    scene.environment = env([
      ["#ffffff", 0, 8, 0, 10, 0.2, 4],
      [FILM_COLORS.pink, -8, 2, 2, 0.2, 4, 6],
      [FILM_COLORS.cyan, 8, 1, -2, 0.2, 4, 6],
    ]);
    function face(kind: string) {
      const cv = document.createElement("canvas");
      cv.width = 512;
      cv.height = 352;
      const g = cv.getContext("2d")!;
      g.fillStyle = kind === "base" ? "#16171a" : "#101113";
      g.fillRect(0, 0, 512, 352);
      g.font = "700 28px system-ui, Arial";
      g.fillStyle = FILM_COLORS.paper;
      if (kind === "speech") {
        g.strokeStyle = FILM_COLORS.pink;
        g.lineWidth = 6;
        g.beginPath();
        for (let x = 0; x < 512; x += 6)
          g.lineTo(x, 176 + Math.sin(x * 0.08) * 70 * Math.sin(x * 0.011));
        g.stroke();
        g.fillText("Whisper speech-to-text", 36, 320);
      } else if (kind === "llm") {
        g.fillStyle = FILM_COLORS.violet;
        for (let i = 0; i < 9; i++)
          for (let j = 0; j < 5; j++) {
            g.globalAlpha = 0.25 + ((i * 7 + j * 3) % 10) / 13;
            g.beginPath();
            g.arc(50 + i * 52, 50 + j * 46, 9, 0, 7);
            g.fill();
          }
        g.globalAlpha = 1;
        g.fillStyle = FILM_COLORS.paper;
        g.fillText("Local language model, WebGPU", 36, 320);
      } else if (kind === "face") {
        g.strokeStyle = FILM_COLORS.violet;
        g.lineWidth = 3;
        for (let i = 0; i < 60; i++) {
          const a = (i / 60) * 6.28;
          g.beginPath();
          g.arc(256 + Math.cos(a) * 90, 160 + Math.sin(a) * 120, 3, 0, 7);
          g.stroke();
        }
        g.fillText("MediaPipe face tracking", 36, 330);
      } else if (kind === "base") {
        g.fillText("Your browser", 36, 320);
      } else {
        g.fillStyle = "#f3f1ec";
        g.fillRect(0, 0, 512, 352);
        g.fillStyle = "#14161c";
        g.fillText("Tell me about a time…", 36, 70);
        g.strokeStyle = FILM_COLORS.pink;
        g.lineWidth = 8;
        g.beginPath();
        g.ellipse(420, 220, 56, 76, 0, 0, 7);
        g.stroke();
      }
      const tex = keep(new THREE.CanvasTexture(cv));
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    }
    const geo = keep(new o.RoundedBoxGeometry(3.2, 0.16, 2.2, 4, 0.08));
    const edge = keep(
      new THREE.MeshStandardMaterial({ color: "#2b2c30", metalness: 0.8, roughness: 0.25 }),
    );
    const defs: [string, string | null][] = [
      ["Glass", null],
      ["Interface", "ui"],
      ["Speech", "speech"],
      ["Language model", "llm"],
      ["Face tracking", "face"],
      ["Browser", "base"],
    ];
    const group = new THREE.Group();
    scene.add(group);
    const layers = defs.map(([name, kind], i) => {
      let mats: THREE_NS.Material | THREE_NS.Material[];
      if (kind) {
        const top = keep(
          new THREE.MeshStandardMaterial({ map: face(kind), roughness: 0.5, metalness: 0.1 }),
        );
        if (kind === "ui" && o.screenshot) {
          new THREE.TextureLoader().load(o.screenshot, (tex) => {
            tex.colorSpace = THREE.SRGBColorSpace;
            keep(tex);
            top.map = tex;
            top.needsUpdate = true;
          });
        }
        mats = [edge, edge, top, edge, edge, edge];
      } else {
        mats = keep(
          new THREE.MeshPhysicalMaterial({
            color: "#ffffff",
            roughness: 0.05,
            transmission: 1,
            thickness: 0.3,
            transparent: true,
            opacity: 0.35,
          }),
        );
      }
      const m = new THREE.Mesh(geo, mats);
      group.add(m);
      const el = document.createElement("span");
      el.className = "film-layer";
      el.textContent = name;
      o.labels.appendChild(el);
      return { m, el, i };
    });
    const v = new THREE.Vector3();
    return {
      scene,
      update(p: number, t: number) {
        const open = p < 0.7 ? ease(Math.min(1, p / 0.45)) : ease(Math.max(0, 1 - (p - 0.7) / 0.3));
        group.rotation.y = -0.5 + p * 1.6 + Math.sin(t * 0.3) * 0.05;
        group.rotation.x = 0.1 * open;
        const w = o.host.clientWidth,
          h = o.host.clientHeight;
        for (const { m, el, i } of layers) {
          m.position.y = (2.5 - i) * lerp(0.17, 0.75, open);
          m.position.x = (i - 2.5) * 0.15 * open;
          m.updateMatrixWorld();
          m.getWorldPosition(v);
          v.x += 1.75;
          v.project(camera);
          el.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h - 14}px)`;
          el.style.opacity = open > 0.5 && !o.small ? "1" : "0";
        }
      },
    };
  })();

  /* ---------- 4. light through a lens (2D canvas) ---------- */
  function drawLight(p: number, t: number) {
    const d = Math.min(window.devicePixelRatio, 2),
      W = (light2d.width = o.host.clientWidth * d),
      H = (light2d.height = o.host.clientHeight * d);
    const g = light2d.getContext("2d")!;
    g.fillStyle = FILM_COLORS.ink;
    g.fillRect(0, 0, W, H);
    const cx = W * 0.5,
      cy = H * 0.3,
      R = Math.min(W, H) * 0.1;
    const beam = ease(Math.min(1, p * 3)),
      fan = ease(Math.max(0, Math.min(1, (p - 0.25) * 2.2)));
    g.globalCompositeOperation = "lighter";
    g.shadowBlur = 22 * d;
    g.strokeStyle = "rgba(255,255,255,.95)";
    g.shadowColor = "#fff";
    g.lineWidth = 3 * d;
    g.beginPath();
    g.moveTo(cx, 0);
    g.lineTo(cx, lerp(0, cy - R, beam));
    g.stroke();
    RAY_COLORS.forEach((col, i) => {
      const ang = Math.PI / 2 + (i - 2.5) * 0.3 + Math.sin(t * 0.5 + i) * 0.006,
        len = Math.max(W, H) * 0.9 * fan;
      const ex = cx + Math.cos(ang) * len,
        ey = cy + Math.sin(ang) * len;
      const gr = g.createLinearGradient(cx, cy, ex, ey);
      gr.addColorStop(0, col + "ee");
      gr.addColorStop(1, col + "00");
      g.strokeStyle = gr;
      g.shadowColor = col;
      g.lineWidth = 5 * d;
      g.beginPath();
      g.moveTo(cx, cy);
      g.lineTo(ex, ey);
      g.stroke();
    });
    g.globalCompositeOperation = "source-over";
    g.shadowBlur = 40 * d;
    g.shadowColor = "rgba(201,212,255,.5)";
    const lg = g.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.1, cx, cy, R);
    lg.addColorStop(0, "rgba(255,255,255,.55)");
    lg.addColorStop(0.5, "rgba(190,215,255,.16)");
    lg.addColorStop(1, "rgba(120,160,255,.06)");
    g.fillStyle = lg;
    g.strokeStyle = "rgba(255,255,255,.7)";
    g.lineWidth = 1.5 * d;
    g.beginPath();
    g.ellipse(cx, cy, R * (1 + 0.04 * Math.sin(t)), R, p * 0.6, 0, 7);
    g.fill();
    g.stroke();
    g.shadowBlur = 0;
  }

  function resize() {
    const w = o.host.clientWidth,
      h = o.host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.fov = w < h ? 58 : 40;
    camera.updateProjectionMatrix();
  }
  resize();

  return {
    setProgress(p) {
      progress = Math.min(1, Math.max(0, p));
    },
    resize,
    frame(t) {
      const p = progress;
      o.flash.style.opacity = String(
        Math.max(bump(p, 0.2, 0.03), bump(p, 0.5, 0.03), bump(p, 0.8, 0.035) * 0.9),
      );
      o.labels.style.visibility = p > 0.5 && p < 0.8 ? "visible" : "hidden";
      const lit = p >= 0.8;
      light2d.style.opacity = lit ? "1" : "0";
      renderer.domElement.style.visibility = lit ? "hidden" : "visible";
      if (p < 0.2) {
        // Pull back on narrow screens so the whole name fits.
        camera.position.set(0, 0, 7.5 * Math.max(1, 0.95 / camera.aspect));
        camera.lookAt(0, 0, 0);
        P.update(seg(p, 0, 0.2), t, bump(p, 0.2, 0.03));
        renderer.render(P.scene, camera);
      } else if (p < 0.5) {
        camera.position.set(0, 0.3, 7);
        camera.lookAt(0, 0, 0);
        C.update(seg(p, 0.2, 0.5), t);
        renderer.render(C.scene, camera);
      } else if (p < 0.8) {
        camera.position.set(0, 4.2, 7.6);
        camera.lookAt(0, 0.4, 0);
        D.update(seg(p, 0.5, 0.8), t);
        renderer.render(D.scene, camera);
      } else {
        drawLight(seg(p, 0.8, 1), t);
      }
    },
    dispose() {
      for (const x of disposables) x.dispose();
      renderer.dispose();
      renderer.domElement.remove();
      light2d.remove();
      o.labels.replaceChildren();
    },
  };
}
