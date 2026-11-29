"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox, useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode } from "react"; // eslint-disable-line
import * as THREE from "three";
import { clone as clonarEsqueleto } from "three/examples/jsm/utils/SkeletonUtils.js";
import type { GestoIlla } from "@illari/ui";

/**
 * Illa en 3D: un avatar humano real (personaje libre de Quaternius, licencia CC0, con piel, ojos y pelo texturizados)
 * vestido por nosotros: blusa, mandil y falda que se ajustan a su cuerpo, lazos amarillos y bolsas de mercado.
 * - Te sigue con la mirada, respira y se mueve con naturalidad.
 * - Saluda con la mano; al tocarla salta de alegría con los brazos arriba.
 * - Se deja girar un poco arrastrándola y vuelve sola a su sitio.
 */

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const ruta = (f: string) => `${BASE}/avatar/${f}`;

export type Control = {
  /** Hacia dónde mira (−1 a 1 en cada eje). */
  mira: { x: number; y: number };
  /** Giro por arrastre (radianes, hacia donde apunta el dedo). */
  giro: number;
  /** Momento (en segundos del reloj) en que la tocaron por última vez. */
  toque: number;
};

const lim = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const mezcla = (a: number, b: number, k: number) => a + (b - a) * k;
const rad = (g: number) => (g * Math.PI) / 180;

// ---------------------------------------------------------------------------------------------
// Ropa que se ajusta al cuerpo: una "segunda piel" infladita, recortada por zonas (blusa, mandil).
// Sigue el esqueleto igual que el cuerpo, así se mueve con ella sin deformarse raro.

function capaDeRopa(opts: { color: string; grosor: number; region: string; extra?: string; rugosidad?: number }) {
  const m = new THREE.MeshStandardMaterial({ color: opts.color, roughness: opts.rugosidad ?? 0.92, metalness: 0 });
  // Cada prenda lleva su propio programa de pantalla: sin esto, blusa y mandil compartirían el mismo recorte.
  m.customProgramCacheKey = () => `ropa-${opts.region.length}-${opts.extra?.length ?? 0}-${opts.grosor}`;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vBind;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>\nvBind = position;\ntransformed += normalize(objectNormal) * ${opts.grosor.toFixed(4)};`);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vBind;\n${opts.region}`)
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (region(vBind) < 0.5) discard;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float tejido = 0.05 * sin(vBind.x * 1100.0) * sin(vBind.y * 1100.0) + 0.03 * sin(vBind.z * 900.0 + vBind.y * 400.0);
        diffuseColor.rgb *= 1.0 + tejido;
        ${opts.extra ?? ""}`,
      );
  };
  return m;
}

const REGION_BLUSA = `
float region(vec3 p) {
  float ax = abs(p.x);
  bool torso = ax < 0.215 && p.y > 0.97 && p.y < 1.58;
  bool manga = ax >= 0.17 && ax < 0.50 && p.y > 1.37 && p.y < 1.60;
  float cuello = 1.405 + 1.25 * ax + (p.z > 0.0 ? -0.025 : 0.08);
  bool abierto = p.y > cuello && ax < 0.14;
  return ((torso || manga) && !abierto) ? 1.0 : 0.0;
}`;

const REGION_MANDIL = `
float region(vec3 p) {
  float ax = abs(p.x);
  if (p.z < -0.015) return (ax < 0.215 && p.y > 0.97 && p.y < 1.06) ? 1.0 : 0.0;
  float ancho = 0.052 + (1.40 - p.y) * 0.16;
  bool peto = p.y > 0.97 && p.y < 1.40 && ax < ancho;
  bool cinta = p.y > 0.97 && p.y < 1.055 && ax < 0.215;
  bool tirante = p.y >= 1.40 && p.y < 1.585 && ax > 0.04 && ax < 0.075;
  return (peto || cinta || tirante) ? 1.0 : 0.0;
}`;

// Un bordado de color alrededor del escote de la blusa y un bolsillo en el mandil.
const EXTRA_BLUSA = `
float cuelloB = 1.405 + 1.25 * abs(vBind.x) + (vBind.z > 0.0 ? -0.025 : 0.08);
float dB = vBind.y - cuelloB;
float bordado = smoothstep(0.0, 0.004, dB) * (1.0 - smoothstep(0.018, 0.022, dB)) * step(abs(vBind.x), 0.14);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.25, 0.05), bordado);
float puntos = step(0.65, sin(vBind.x * 260.0)) * smoothstep(0.024, 0.027, dB) * (1.0 - smoothstep(0.036, 0.039, dB)) * step(abs(vBind.x), 0.13);
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.96, 0.72, 0.05), puntos);
float bajo = 1.0 - smoothstep(0.97, 0.99, vBind.y);
diffuseColor.rgb *= 1.0 - 0.18 * bajo;`;

const EXTRA_MANDIL = `
bool bolsillo = vBind.z > 0.0 && abs(vBind.x) < 0.062 && vBind.y > 1.0 && vBind.y < 1.085;
if (bolsillo) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.16, 0.04), 0.55);
float orilla = smoothstep(0.0, 0.006, abs(abs(vBind.x) - 0.062));
if (vBind.z > 0.0 && vBind.y > 1.0 && vBind.y < 1.09 && abs(vBind.x) < 0.07 && orilla < 0.5) diffuseColor.rgb *= 0.8;`;

// ---------------------------------------------------------------------------------------------
// Texturas pintadas al vuelo (sin descargar archivos): tela de aguayo para las bolsas y franjas de la falda.

function texturaAguayo(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const g = c.getContext("2d")!;
  const franjas = ["#c7400c", "#f5b700", "#2f5d46", "#f4d3ae", "#e07b00", "#a33409", "#2f5d46", "#f5b700"];
  franjas.forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect((i * 256) / franjas.length, 0, 256 / franjas.length + 1, 256);
  });
  g.globalAlpha = 0.16;
  for (let y = 0; y < 256; y += 3) {
    g.fillStyle = y % 6 ? "#000" : "#fff";
    g.fillRect(0, y, 256, 1);
  }
  g.globalAlpha = 0.1;
  for (let x = 0; x < 256; x += 3) {
    g.fillStyle = x % 6 ? "#000" : "#fff";
    g.fillRect(x, 0, 1, 256);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function texturaFalda(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#2f5d46";
  g.fillRect(0, 0, 64, 256);
  g.fillStyle = "#f5b700";
  g.fillRect(0, 214, 64, 6);
  g.fillStyle = "#c7400c";
  g.fillRect(0, 222, 64, 22);
  g.fillStyle = "#f4d3ae";
  g.fillRect(0, 246, 64, 4);
  g.globalAlpha = 0.14;
  for (let y = 0; y < 256; y += 3) {
    g.fillStyle = y % 6 ? "#000" : "#fff";
    g.fillRect(0, y, 64, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

// ---------------------------------------------------------------------------------------------
// Piezas sueltas: lazos y bolsas de mercado.

function Lazo({ escala = 1 }: { escala?: number }) {
  return (
    <group scale={escala}>
      <mesh position={[-0.034, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.032, 0.068, 16]} />
        <meshStandardMaterial color="#ffc933" roughness={0.5} />
      </mesh>
      <mesh position={[0.034, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.032, 0.068, 16]} />
        <meshStandardMaterial color="#ffc933" roughness={0.5} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.016, 12, 10]} />
        <meshStandardMaterial color="#f2a900" roughness={0.45} />
      </mesh>
    </group>
  );
}

function BolsaTela({ aguayo }: { aguayo: THREE.Texture }) {
  return (
    <group>
      {[-0.055, 0.055].map((x) => (
        <mesh key={x} position={[x, 0.2, 0]}>
          <torusGeometry args={[0.075, 0.009, 10, 28, Math.PI]} />
          <meshStandardMaterial color="#8a5a2b" roughness={0.9} />
        </mesh>
      ))}
      <RoundedBox args={[0.3, 0.34, 0.13]} radius={0.03} smoothness={4}>
        <meshStandardMaterial map={aguayo} roughness={0.95} />
      </RoundedBox>
      <mesh position={[-0.05, 0.2, 0.02]} scale={[1, 0.85, 0.9]}>
        <sphereGeometry args={[0.085, 18, 14]} />
        <meshStandardMaterial color="#6f9e3d" roughness={0.8} />
      </mesh>
      <mesh position={[0.02, 0.215, -0.02]} scale={[1.1, 0.8, 1]}>
        <sphereGeometry args={[0.07, 16, 12]} />
        <meshStandardMaterial color="#86b44a" roughness={0.8} />
      </mesh>
      {[0.06, 0.095].map((x, i) => (
        <group key={x} position={[x, 0.2, 0.025 - i * 0.04]} rotation={[0.1, 0, -0.3 + i * 0.5]}>
          <mesh position={[0, 0.02, 0]}>
            <coneGeometry args={[0.02, 0.17, 12]} />
            <meshStandardMaterial color="#e8731f" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <coneGeometry args={[0.022, 0.07, 6]} />
            <meshStandardMaterial color="#4f8a35" roughness={0.8} />
          </mesh>
        </group>
      ))}
      <mesh position={[0.1, 0.18, 0.04]}>
        <sphereGeometry args={[0.045, 14, 12]} />
        <meshStandardMaterial color="#b94a3a" roughness={0.6} />
      </mesh>
    </group>
  );
}

function BolsaRed() {
  return (
    <group>
      <mesh position={[0, 0.2, 0]}>
        <torusGeometry args={[0.06, 0.006, 8, 24, Math.PI]} />
        <meshStandardMaterial color="#b83a2a" roughness={0.8} />
      </mesh>
      {(
        [
          [0, 0.0, 0.0],
          [0.055, -0.02, 0.03],
          [-0.05, -0.02, 0.03],
          [0.0, -0.03, -0.05],
          [0.03, 0.06, -0.01],
          [-0.03, 0.06, 0.02],
        ] as [number, number, number][]
      ).map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.05, 16, 12]} />
          <meshStandardMaterial color={i % 3 === 0 ? "#f08a1c" : "#f2a22b"} roughness={0.55} />
        </mesh>
      ))}
      <mesh position={[0, 0.01, 0]}>
        <icosahedronGeometry args={[0.115, 1]} />
        <meshBasicMaterial color="#b83a2a" wireframe />
      </mesh>
    </group>
  );
}

// ---------------------------------------------------------------------------------------------
// El personaje.

const EJE_Z = new THREE.Vector3(0, 0, 1);
const EJE_X = new THREE.Vector3(1, 0, 0);
const EJE_Y = new THREE.Vector3(0, 1, 0);
const _pq = new THREE.Quaternion();
const _rq = new THREE.Quaternion();
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();

type Huesos = Record<string, THREE.Bone>;

function Avatar({ gesto, ctl, alListo }: { gesto: GestoIlla; ctl: MutableRefObject<Control>; alListo?: () => void }) {
  const cuerpoGltf = useGLTF(ruta("cuerpo.gltf"));
  const peloGltf = useGLTF(ruta("Hair_Long.gltf"));
  const aguayo = useMemo(texturaAguayo, []);
  const faldaTex = useMemo(texturaFalda, []);

  const raiz = useRef<THREE.Group>(null);
  const bolsaTela = useRef<THREE.Group>(null);
  const bolsaRed = useRef<THREE.Group>(null);
  const bolsaRedDer = useRef<THREE.Group>(null);
  const lazoI = useRef<THREE.Group>(null);
  const lazoD = useRef<THREE.Group>(null);

  const armado = useMemo(() => {
    const escena = clonarEsqueleto(cuerpoGltf.scene) as THREE.Group;
    const huesos: Huesos = {};
    escena.traverse((o) => {
      if ((o as THREE.Bone).isBone) huesos[o.name] = o as THREE.Bone;
    });
    escena.updateMatrixWorld(true);

    let piel: THREE.SkinnedMesh | null = null;
    escena.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (!m.isSkinnedMesh) return;
      m.frustumCulled = false;
      const mat = (Array.isArray(m.material) ? m.material[0] : m.material) as THREE.MeshStandardMaterial;
      if (m.name === "Superhero_Female") {
        piel = m;
        mat.envMapIntensity = 0.7;
        if (mat.map) mat.map.anisotropy = 8;
      } else if (m.name === "Eyebrows") {
        const c = mat.clone();
        c.color = new THREE.Color("#1d120e");
        m.material = c;
      } else if (m.name === "Eyes") {
        mat.envMapIntensity = 1.2;
      }
    });

    // Ropa: segunda piel recortada por zonas.
    if (piel) {
      const sk = piel as THREE.SkinnedMesh;
      const capa = (mat: THREE.Material) => {
        const m = new THREE.SkinnedMesh(sk.geometry, mat);
        m.bind(sk.skeleton, sk.bindMatrix);
        m.frustumCulled = false;
        sk.parent?.add(m);
        return m;
      };
      capa(capaDeRopa({ color: "#f4e3c6", grosor: 0.0075, region: REGION_BLUSA, extra: EXTRA_BLUSA }));
      capa(capaDeRopa({ color: "#c7400c", grosor: 0.0165, region: REGION_MANDIL, extra: EXTRA_MANDIL, rugosidad: 0.85 }));
    }

    // Pelo largo, teñido de negro y pegado a la cabeza.
    const pelo = peloGltf.scene.clone(true);
    pelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      const mat = (m.material as THREE.MeshStandardMaterial).clone();
      mat.color = new THREE.Color("#2a1913");
      mat.roughness = 0.55;
      m.material = mat;
      m.frustumCulled = false;
    });
    huesos.Head?.attach(pelo);

    // Falda de pollera: un cono con franjas.
    const falda = new THREE.Mesh(
      new THREE.LatheGeometry(
        [new THREE.Vector2(0.205, 1.0), new THREE.Vector2(0.235, 0.9), new THREE.Vector2(0.3, 0.68), new THREE.Vector2(0.36, 0.5)],
        48,
      ),
      new THREE.MeshStandardMaterial({ map: faldaTex, roughness: 0.9, side: THREE.DoubleSide }),
    );
    escena.add(falda);
    huesos.pelvis?.attach(falda);

    const reposo = new Map<THREE.Bone, THREE.Quaternion>();
    Object.values(huesos).forEach((h) => reposo.set(h, h.quaternion.clone()));
    return { escena, huesos, reposo };
  }, [cuerpoGltf, peloGltf, faldaTex]);

  const e = useRef({ yaw: 0, alegria: 0, ult: -10, a: {} as Record<string, number> });

  useEffect(() => {
    alListo?.();
  }, [alListo]);

  useEffect(() => {
    return () => {
      aguayo.dispose();
      faldaTex.dispose();
    };
  }, [aguayo, faldaTex]);

  useFrame((estado, dt) => {
    const d = Math.min(dt, 0.05);
    const t = estado.clock.elapsedTime;
    const s = e.current;
    const c = ctl.current;
    const { huesos: h, reposo } = armado;
    const suave = (k: string, obj: number, vel: number) => {
      s.a[k] = mezcla(s.a[k] ?? obj, obj, 1 - Math.exp(-d * vel));
      return s.a[k]!;
    };

    if (c.toque > s.ult) s.ult = c.toque;
    const desdeToque = t - s.ult;
    const alegre = gesto === "celebra" || desdeToque < 2;
    s.alegria = mezcla(s.alegria, alegre ? 1 : 0, 1 - Math.exp(-d * 8));
    const al = s.alegria;

    // Cada hueso parte de su postura de reposo y se le suma una rotación en ejes del mundo.
    const girar = (nombre: string, eje: THREE.Vector3, ang: number) => {
      const b = h[nombre];
      if (!b || !b.parent) return;
      b.parent.getWorldQuaternion(_pq);
      _rq.setFromAxisAngle(eje, ang);
      b.quaternion.premultiply(_pq).premultiply(_rq).premultiply(_pq.invert());
    };
    const reset = (nombre: string) => {
      const b = h[nombre];
      if (b) b.quaternion.copy(reposo.get(b)!);
    };

    // Respiración y torso.
    reset("spine_01");
    reset("spine_02");
    reset("spine_03");
    girar("spine_03", EJE_X, Math.sin(t * 1.6) * 0.012 - al * 0.04);
    reset("clavicle_l");
    reset("clavicle_r");
    girar("clavicle_l", EJE_Z, -Math.sin(t * 1.6) * 0.012);
    girar("clavicle_r", EJE_Z, Math.sin(t * 1.6) * 0.012);

    // Brazos. El derecho del personaje (a la izquierda de la pantalla) es el que saluda.
    const saluda = gesto === "saluda" || gesto === "celebra" || al > 0.3;
    const arriba = gesto === "celebra" || al > 0.5;
    const caeD = suave("caeD", arriba ? rad(-52) : saluda ? rad(-24) : rad(74), 7);
    const caeI = suave("caeI", arriba ? rad(52) : rad(-74), 7);
    reset("upperarm_r");
    girar("upperarm_r", EJE_Z, caeD);
    reset("upperarm_l");
    girar("upperarm_l", EJE_Z, caeI);

    reset("lowerarm_r");
    if (arriba) girar("lowerarm_r", EJE_Z, rad(-6) + Math.sin(t * 11) * rad(12));
    else if (saluda) girar("lowerarm_r", EJE_Z, suave("antD", rad(-80) + Math.sin(t * 6.5) * rad(24), 12));
    else girar("lowerarm_r", EJE_X, suave("antD2", rad(-80), 8));
    reset("lowerarm_l");
    if (arriba) girar("lowerarm_l", EJE_Z, rad(6) + Math.sin(t * 11 + 1) * rad(12));
    else girar("lowerarm_l", EJE_X, suave("antI", rad(-82), 8));

    // Mirada: la cabeza y el cuello siguen el puntero; si nadie la mueve, curiosea sola.
    const ocio = Math.sin(t * 0.55) * 0.16;
    const mx = c.mira.x * 0.95 + ocio * (Math.abs(c.mira.x) < 0.05 ? 1 : 0.2);
    const gx = suave("gx", mx, 6);
    const gy = suave("gy", c.mira.y, 6);
    reset("neck_01");
    reset("Head");
    girar("neck_01", EJE_Y, gx * 0.22);
    girar("neck_01", EJE_X, -gy * 0.1);
    girar("Head", EJE_Y, gx * 0.4 + Math.sin(t * 0.9) * 0.02);
    girar("Head", EJE_X, -gy * 0.18 - al * 0.1 + Math.sin(t * 1.3) * 0.012);
    girar("Head", EJE_Z, -gx * 0.07 + al * Math.sin(t * 9) * 0.03);

    // Cuerpo entero: giro por arrastre, leve balanceo y salto de alegría.
    s.yaw = mezcla(s.yaw, c.giro, 1 - Math.exp(-d * (c.giro === 0 ? 5 : 14)));
    const r = raiz.current;
    if (r) {
      const salto = desdeToque < 1.1 ? Math.abs(Math.sin(desdeToque * Math.PI * 2.2)) * 0.1 * (1 - desdeToque / 1.1) : 0;
      r.position.y = salto + (gesto === "celebra" ? Math.abs(Math.sin(t * 3)) * 0.02 : 0);
      r.rotation.y = s.yaw * 0.6 + gx * 0.08;
      r.rotation.z = Math.sin(t * 0.9) * 0.008;
    }

    // Lazos y bolsas siguen los huesos.
    armado.escena.updateMatrixWorld(true);
    const raizObj = armado.escena;
    for (const [g, lado] of [
      [lazoI.current, -1],
      [lazoD.current, 1],
    ] as [THREE.Group | null, number][]) {
      if (!g || !h.Head) continue;
      _v2.set(lado * 0.1, 0.05, -0.01);
      h.Head.localToWorld(_v2);
      raizObj.worldToLocal(_v2);
      g.position.copy(_v2);
      h.Head.getWorldQuaternion(_rq);
      g.quaternion.copy(_rq);
    }

    const antebrazo = (hueso: string, mano: string, g: THREE.Object3D | null, t0: number) => {
      const b = h[hueso];
      const m = h[mano];
      if (!g || !b || !m) return;
      b.getWorldPosition(_v1);
      m.getWorldPosition(_v2);
      _v1.lerp(_v2, t0);
      raizObj.worldToLocal(_v1);
      g.position.copy(_v1);
      g.position.y -= 0.17;
      g.rotation.z = Math.sin(t * 1.3 + t0 * 3) * 0.04 + gx * 0.05 + s.yaw * 0.1;
      g.rotation.x = Math.sin(t * 1.1) * 0.03;
    };
    antebrazo("lowerarm_l", "hand_l", bolsaTela.current, 0.62);
    antebrazo("lowerarm_l", "hand_l", bolsaRed.current, 0.95);
    antebrazo("lowerarm_r", "hand_r", bolsaRedDer.current, 0.85);
    if (bolsaRedDer.current) bolsaRedDer.current.visible = !(saluda || arriba);
    if (bolsaTela.current) bolsaTela.current.visible = !arriba;
    if (bolsaRed.current) bolsaRed.current.visible = !arriba;
  });

  return (
    <group ref={raiz}>
      <primitive object={armado.escena} />
      <group ref={lazoI}>
        <Lazo escala={0.85} />
      </group>
      <group ref={lazoD}>
        <Lazo escala={0.85} />
      </group>
      <group ref={bolsaTela}>
        <BolsaTela aguayo={aguayo} />
      </group>
      <group ref={bolsaRed} scale={0.92}>
        <BolsaRed />
      </group>
      <group ref={bolsaRedDer} scale={0.85}>
        <BolsaRed />
      </group>
    </group>
  );
}

useGLTF.preload(ruta("cuerpo.gltf"));
useGLTF.preload(ruta("Hair_Long.gltf"));

/** Lienzo con la Illa 3D. Solo dibuja cuando está a la vista, y responde al puntero y al dedo. */
export default function Illa3D({
  gesto = "saluda",
  interactiva = true,
  arrastrable = true,
  alTocar,
  className,
  titulo,
  plano = "busto",
  respaldo,
}: {
  gesto?: GestoIlla;
  interactiva?: boolean;
  arrastrable?: boolean;
  alTocar?: () => void;
  className?: string;
  titulo?: string;
  /** Qué tanto se ve: "busto" (de la cintura para arriba) o "retrato" (rostro y hombros). */
  plano?: "busto" | "retrato";
  /** Lo que se ve mientras el modelo 3D termina de cargar. */
  respaldo?: ReactNode;
}) {
  const [listo, setListo] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const ctl = useRef<Control>({ mira: { x: 0, y: 0 }, giro: 0, toque: -100 });
  const [visible, setVisible] = useState(true);
  const arrastre = useRef<{ x: number; movio: boolean } | null>(null);
  const reloj = useRef<() => number>(() => 0);
  const marcarListo = useRef(() => setListo(true)).current;

  useEffect(() => {
    const el = caja.current;
    if (!el) return;
    const o = new IntersectionObserver(([x]) => setVisible(x?.isIntersecting ?? true), { rootMargin: "60px" });
    o.observe(el);
    return () => o.disconnect();
  }, []);

  // Mirada: sigue el puntero en toda la pantalla, relativo al centro de la cabeza.
  useEffect(() => {
    if (!interactiva) return;
    const mover = (ev: PointerEvent) => {
      const r = caja.current?.getBoundingClientRect();
      if (!r) return;
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.25;
      ctl.current.mira.x = lim((ev.clientX - cx) / (window.innerWidth * 0.4), -1, 1);
      ctl.current.mira.y = lim(-(ev.clientY - cy) / (window.innerHeight * 0.4), -1, 1);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    return () => window.removeEventListener("pointermove", mover);
  }, [interactiva]);

  const alBajar = (ev: React.PointerEvent) => {
    arrastre.current = { x: ev.clientX, movio: false };
    (ev.currentTarget as HTMLElement).setPointerCapture?.(ev.pointerId);
  };
  const alMover = (ev: React.PointerEvent) => {
    const a = arrastre.current;
    if (!a) return;
    const dx = ev.clientX - a.x;
    if (Math.abs(dx) > 6) a.movio = true;
    if (arrastrable) ctl.current.giro = lim(dx / 90, -1.2, 1.2);
  };
  const alSoltar = () => {
    const a = arrastre.current;
    arrastre.current = null;
    ctl.current.giro = 0;
    if (a && !a.movio && interactiva) {
      ctl.current.toque = reloj.current();
      alTocar?.();
    }
  };

  return (
    <div
      ref={caja}
      className={`illa-viva ${className ?? ""}`}
      role={titulo ? "img" : undefined}
      aria-label={titulo}
      aria-hidden={titulo ? undefined : true}
      onPointerDown={alBajar}
      onPointerMove={alMover}
      onPointerUp={alSoltar}
      onPointerCancel={() => {
        arrastre.current = null;
        ctl.current.giro = 0;
      }}
    >
      {respaldo && (
        <div className="illa-viva__respaldo" style={{ opacity: listo ? 0 : 1 }}>
          {respaldo}
        </div>
      )}
      <Canvas
        dpr={[1, 2]}
        frameloop={visible ? "always" : "never"}
        camera={{ position: plano === "retrato" ? [0, 1.66, 1.5] : [0, 1.38, 2.65], fov: 28, near: 0.1, far: 20 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ clock, camera }) => {
          reloj.current = () => clock.elapsedTime;
          camera.lookAt(0, plano === "retrato" ? 1.6 : 1.3, 0);
        }}
      >
        <hemisphereLight args={["#fff4e6", "#d9a98a", 0.6]} />
        <directionalLight position={[1.5, 3, 3]} intensity={2.2} color="#ffe6c8" />
        <directionalLight position={[-2.5, 1.5, 2]} intensity={0.7} color="#cfe9ff" />
        <directionalLight position={[0, 2, -3]} intensity={0.9} color="#ffd9a8" />
        <Environment resolution={128}>
          <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 3, 1]} color="#fff3e0" />
          <Lightformer form="rect" intensity={1.5} position={[-5, 1, 2]} scale={[2, 6, 1]} color="#bfe6da" />
          <Lightformer form="rect" intensity={2} position={[5, 0, 3]} scale={[2, 6, 1]} color="#ffc58a" />
        </Environment>
        <Suspense fallback={null}>
          <Avatar gesto={gesto} ctl={ctl} alListo={marcarListo} />
        </Suspense>
      </Canvas>
    </div>
  );
}
