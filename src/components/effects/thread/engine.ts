/**
 * The thread: one cloud of particles that lives behind the whole site and
 * reshapes itself for whatever is on screen (the film's idea, carried past
 * the intro). Each shape is a set of target points; every frame the particles
 * ease toward the current target, so one shape always flows into the next.
 */
import type * as THREE_NS from "three";
import { sheenColor } from "@/lib/palette";

type Three = typeof THREE_NS;

export type ThreadShape =
  | "hidden"
  | "spark"
  | "about"
  | "experience"
  | "mirror"
  | "terrain"
  | "book"
  | "cubes"
  | "donut"
  | "contact";

/** A faint tint per shape over the per-particle sheen (white leaves it untouched). */
const COLORS: Record<ThreadShape, string> = {
  hidden: "#ffffff",
  spark: "#ffffff",
  about: "#ffffff",
  experience: "#fff2f8",
  mirror: "#ffffff",
  terrain: "#f2fdff",
  book: "#fffbea",
  cubes: "#f4f2ff",
  donut: "#f2fdff",
  contact: "#ffffff",
};

export interface Thread {
  setShape(s: ThreadShape): void;
  frame(t: number): void;
  resize(): void;
  dispose(): void;
}

export function createThread(THREE: Three, host: HTMLElement, small: boolean): Thread {
  const N = small ? 4000 : 9000;
  const R = Math.random;
  const renderer = new THREE.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block";
  host.appendChild(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const make = (fn: (i: number, out: number[]) => void) => {
    const a = new Float32Array(N * 3);
    const v = [0, 0, 0];
    for (let i = 0; i < N; i++) {
      fn(i, v);
      a[i * 3] = v[0];
      a[i * 3 + 1] = v[1];
      a[i * 3 + 2] = v[2];
    }
    return a;
  };
  const onSphere = (r: number, out: number[], fill = false) => {
    const u = R() * 2 - 1,
      a = R() * Math.PI * 2,
      s = Math.sqrt(1 - u * u),
      k = fill ? r * Math.cbrt(R()) : r;
    out[0] = k * s * Math.cos(a);
    out[1] = k * u;
    out[2] = k * s * Math.sin(a);
  };
  const textShape = (word: string) => {
    const cv = document.createElement("canvas");
    cv.width = 600;
    cv.height = 160;
    const c = cv.getContext("2d")!;
    c.font = "800 140px system-ui, Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#fff";
    c.fillText(word, 300, 84, 580);
    const px = c.getImageData(0, 0, 600, 160).data;
    const pts: [number, number][] = [];
    for (let y = 0; y < 160; y += 2)
      for (let x = 0; x < 600; x += 2) if (px[(y * 600 + x) * 4 + 3] > 128) pts.push([x, y]);
    return make((_, o) => {
      const q = pts[Math.floor(R() * pts.length)] ?? [300, 80];
      o[0] = (q[0] - 300) / 95;
      o[1] = -(q[1] - 80) / 95;
      o[2] = (R() - 0.5) * 0.2;
    });
  };
  // Seven gently curved routes, like ambulance runs across a region.
  const routes = Array.from({ length: 7 }, (_, k) => {
    const y0 = -2 + k * 0.65 + (R() - 0.5) * 0.4,
      y1 = -2 + ((k * 3) % 7) * 0.65;
    return [
      [-3.2, y0],
      [-1, y0 + (R() - 0.5) * 1.4],
      [1, y1 + (R() - 0.5) * 1.4],
      [3.2, y1],
    ] as [number, number][];
  });
  const bez = (p: [number, number][], t: number) => {
    const m = 1 - t;
    return [
      m * m * m * p[0][0] + 3 * m * m * t * p[1][0] + 3 * m * t * t * p[2][0] + t * t * t * p[3][0],
      m * m * m * p[0][1] + 3 * m * m * t * p[1][1] + 3 * m * t * t * p[2][1] + t * t * t * p[3][1],
    ];
  };

  const shapes: Record<ThreadShape, Float32Array> = {
    hidden: make((_, o) => onSphere(0.1, o, true)),
    spark: make((_, o) => onSphere(0.15, o, true)),
    about: make((_, o) => onSphere(1.7, o, R() < 0.2)),
    experience: make((i, o) => {
      if (i % 11 === 0) {
        onSphere(0.08, o, true);
        const hub = [
          [-3.2, -1],
          [0.2, 0.4],
          [3.2, 1.2],
        ][i % 3];
        o[0] += hub[0];
        o[1] += hub[1];
        return;
      }
      const [x, y] = bez(routes[i % routes.length], R());
      o[0] = x;
      o[1] = y;
      o[2] = (R() - 0.5) * 0.15;
    }),
    mirror: make((i, o) => {
      if (i % 3) {
        const a = R() * Math.PI * 2,
          w = 0.08 * (R() - 0.5);
        o[0] = (1.35 + w) * Math.cos(a);
        o[1] = (1.8 + w) * Math.sin(a);
        o[2] = (R() - 0.5) * 0.12;
      } else {
        onSphere(1, o);
        o[0] *= 0.55;
        o[1] = o[1] * 0.75 + 0.05;
        o[2] *= 0.4;
      }
    }),
    terrain: make((_, o) => {
      const x = R() * 6 - 3,
        z = R() * 3 - 1.5;
      let y =
        0.35 * Math.sin(x * 2.1) + 0.25 * Math.sin(x * 5.3 + z) + 0.15 * Math.cos(z * 3) + 0.2 * x;
      if (x > 1 && x < 1.6) y -= 0.6 * Math.sin(((x - 1) / 0.6) * Math.PI);
      o[0] = x;
      o[1] = y - 0.2;
      o[2] = z;
    }),
    book: make((i, o) => {
      if (i % 5) {
        const side = R() < 0.5 ? -1 : 1,
          x = R() * 2.2;
        o[0] = side * x;
        o[1] = 0.35 * Math.sqrt(x) - 0.5;
        o[2] = R() * 3 - 1.5;
      } else {
        const k = i % 4,
          x = R() * 1.4 - 0.7,
          t = k * 0.55;
        o[0] = x * Math.cos(t) - 0.6 + k * 0.4;
        o[1] = 0.4 + k * 0.45 + x * Math.sin(t) * 0.5;
        o[2] = R() * 2 - 1;
      }
    }),
    cubes: make((i, o) => {
      const c = i % 9,
        f = Math.floor(R() * 6),
        u = R() - 0.5,
        v = R() - 0.5,
        h = 0.5;
      const p = [
        [h, u, v],
        [-h, u, v],
        [u, h, v],
        [u, -h, v],
        [u, v, h],
        [u, v, -h],
      ][f];
      o[0] = ((c % 3) - 1) * 1.25 + p[0] * 0.9;
      o[1] = (Math.floor(c / 3) - 1) * 1.25 + p[1] * 0.9;
      o[2] = p[2] * 0.9;
    }),
    donut: make((_, o) => {
      const a = R() * Math.PI * 2,
        b = R() * Math.PI * 2,
        r = 0.45;
      o[0] = (1.5 + r * Math.cos(b)) * Math.cos(a);
      o[1] = (1.5 + r * Math.cos(b)) * Math.sin(a);
      o[2] = r * Math.sin(b);
    }),
    contact: textShape("HELLO"),
  };

  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(shapes.spark);
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const sheen = new Float32Array(N * 3);
  const c3 = new THREE.Color();
  for (let i = 0; i < N; i++) sheen.set(c3.set(sheenColor(R())).toArray(), i * 3);
  geo.setAttribute("color", new THREE.BufferAttribute(sheen, 3));
  const jitter = Float32Array.from({ length: N }, () => R() * 6.28);
  const speed = Float32Array.from({ length: N }, () => 0.025 + R() * 0.05);
  const sp = document.createElement("canvas");
  sp.width = sp.height = 64;
  const sg = sp.getContext("2d")!;
  const gr = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.35, "rgba(255,255,255,.5)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  sg.fillStyle = gr;
  sg.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(sp);
  const mat = new THREE.PointsMaterial({
    size: small ? 0.05 : 0.042,
    map: tex,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexColors: true,
    color: COLORS.spark,
  });
  const points = new THREE.Points(geo, mat);
  const scene = new THREE.Scene();
  scene.add(points);

  let shape: ThreadShape = "spark";
  const target = new THREE.Color(COLORS.spark);
  let wide = true;

  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
    wide = w >= 1024;
  }
  resize();

  return {
    setShape(s) {
      shape = s;
      target.set(COLORS[s]);
    },
    resize,
    frame(t) {
      const goal = shapes[shape];
      for (let j = 0; j < N; j++) {
        const q = j * 3,
          w = 0.035 * Math.sin(t * 1.1 + jitter[j]),
          k = speed[j];
        pos[q] += (goal[q] + w - pos[q]) * k;
        pos[q + 1] += (goal[q + 1] + w - pos[q + 1]) * k;
        pos[q + 2] += (goal[q + 2] - pos[q + 2]) * k;
      }
      geo.attributes.position.needsUpdate = true;
      mat.color.lerp(target, 0.05);
      // Quieter where text sits on top of it: wide shapes and the contact finale.
      const strength: Partial<Record<ThreadShape, number>> = {
        experience: 0.3,
        contact: 0.3,
        about: 0.5,
      };
      const visible = shape === "hidden" ? 0 : wide ? (strength[shape] ?? 0.65) : 0.3;
      mat.opacity += (visible - mat.opacity) * 0.06;
      // On wide screens the shape sits to the right of the text; on phones it is a faint backdrop.
      // Contact spells HELLO low and wide, under the text rather than through it.
      const contact = shape === "contact";
      points.position.x += ((wide && !contact ? 2.6 : 0) - points.position.x) * 0.05;
      points.position.y += ((contact ? -3.3 : 0) - points.position.y) * 0.05;
      const sc = wide ? (contact ? 1.15 : 0.85) : 0.6;
      points.scale.setScalar(points.scale.x + (sc - points.scale.x) * 0.05);
      points.rotation.y = Math.sin(t * 0.15) * 0.4;
      points.rotation.x = 0.12 * Math.sin(t * 0.1);
      renderer.render(scene, camera);
    },
    dispose() {
      geo.dispose();
      mat.dispose();
      tex.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
