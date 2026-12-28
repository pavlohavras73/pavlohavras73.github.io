"use client";
import { useEffect, useRef, useState } from "react";
import { lobby } from "@/content";
import { prefersReducedMotion } from "@/lib/motion/useReducedMotion";
import { hasWebGL } from "@/lib/three/support";
import s from "./lobby.module.css";

type RelightMode = "colour" | "normals" | "lit";
const MODE_INT: Record<RelightMode, number> = { colour: 0, normals: 1, lit: 2 };

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform sampler2D u_albedo;
uniform sampler2D u_normal;
uniform vec3 u_light;
uniform int u_mode;
uniform float u_aspect;
uniform vec2 u_center;
uniform float u_spriteH;

void main() {
  vec2 p = v_uv - u_center;
  p.x *= u_aspect;
  vec2 suv = p / u_spriteH + 0.5;
  if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) {
    gl_FragColor = vec4(0.0);
    return;
  }

  vec4 albedo = texture2D(u_albedo, suv);
  if (albedo.a < 0.01) {
    gl_FragColor = vec4(0.0);
    return;
  }
  vec4 nTex = texture2D(u_normal, suv);

  if (u_mode == 0) {
    gl_FragColor = albedo;
    return;
  }
  if (u_mode == 1) {
    gl_FragColor = vec4(nTex.rgb, albedo.a);
    return;
  }

  vec3 N = normalize(nTex.rgb * 2.0 - 1.0);
  vec2 delta = vec2((u_light.x - v_uv.x) * u_aspect, u_light.y - v_uv.y);
  float dist = length(delta);
  vec3 L = normalize(vec3(delta, u_light.z));
  float att = 1.0 / (1.0 + 2.2 * dist * dist);

  float diff = max(dot(N, L), 0.0);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = pow(max(dot(N, H), 0.0), 28.0) * 0.52;
  float rim = pow(1.0 - max(N.z, 0.0), 2.5) * 0.30 * (0.15 + 0.85 * diff);

  vec3 keyTint = vec3(1.0, 0.96, 0.88);
  vec3 rimTint = vec3(1.0, 0.34, 0.19);
  vec3 lit = albedo.rgb * (0.035 + 1.48 * diff * att) + keyTint * spec * att + rimTint * rim * att;
  gl_FragColor = vec4(lit, albedo.a);
}
`;

function compileShader(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function uploadTexture(gl: WebGLRenderingContext, img: HTMLImageElement): WebGLTexture | null {
  const tex = gl.createTexture();
  if (!tex) return null;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
  return tex;
}

function layoutForAspect(aspect: number, stacked: boolean): { cx: number; cy: number; spriteH: number } {
  if (stacked) {
    // Phone stacked layout: monster fills its own top stage cleanly above the text.
    return { cx: 0.5, cy: 0.5, spriteH: Math.min(0.92, 0.92 * aspect) };
  }
  if (aspect >= 1.15) {
    // Desktop / landscape: monster nearly as tall as the screen, right of the dark copy lane.
    return { cx: 0.64, cy: 0.5, spriteH: Math.min(0.9, 0.92 * aspect) };
  }
  return { cx: 0.56, cy: 0.54, spriteH: Math.min(0.74, 0.92 * aspect) };
}

/**
 * "Light it yourself": full-height WebGL2/WebGL sprite relighting stage out of total darkness.
 * The lamp swings automatically like a hanging bulb until the pointer or finger takes over.
 * Pauses completely off-screen. Three modes are three plain words.
 */
export function SpriteRelight() {
  const stageRef = useRef<HTMLElement>(null);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<RelightMode>("lit");
  const lightRef = useRef({ x: 0.74, y: 0.66, z: 0.28 });
  const pointerActiveRef = useRef(false);
  const resumeTimerRef = useRef<number>(0);
  const inViewRef = useRef(false);
  const drawRef = useRef<(() => void) | null>(null);

  const [mode, setMode] = useState<RelightMode>("lit");
  const [fallback, setFallback] = useState(false);
  const [fallbackImgErr, setFallbackImgErr] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
    drawRef.current?.();
  }, [mode]);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    let cancelled = false;
    const failToFallback = () => {
      queueMicrotask(() => {
        if (!cancelled) setFallback(true);
      });
    };

    if (!hasWebGL()) {
      failToFallback();
      return () => {
        cancelled = true;
      };
    }

    const gl =
      (canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: false, antialias: false }) as WebGLRenderingContext | null) ||
      (canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: false }) as WebGLRenderingContext | null);

    if (!gl) {
      failToFallback();
      return () => {
        cancelled = true;
      };
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) {
      failToFallback();
      return () => {
        cancelled = true;
      };
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      failToFallback();
      return () => {
        cancelled = true;
      };
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "a_pos");
    const uAlbedo = gl.getUniformLocation(prog, "u_albedo");
    const uNormal = gl.getUniformLocation(prog, "u_normal");
    const uLight = gl.getUniformLocation(prog, "u_light");
    const uMode = gl.getUniformLocation(prog, "u_mode");
    const uAspect = gl.getUniformLocation(prog, "u_aspect");
    const uCenter = gl.getUniformLocation(prog, "u_center");
    const uSpriteH = gl.getUniformLocation(prog, "u_spriteH");

    let texAlbedo: WebGLTexture | null = null;
    let texNormal: WebGLTexture | null = null;
    let ready = false;
    let raf = 0;

    const resize = () => {
      const box = canvasWrapRef.current ?? stage;
      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      if (!ready || cancelled) return;
      resize();
      const aspect = canvas.width / Math.max(1, canvas.height);
      const stacked = window.innerWidth < 768;
      const { cx, cy, spriteH } = layoutForAspect(aspect, stacked);

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texAlbedo);
      gl.uniform1i(uAlbedo, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texNormal);
      gl.uniform1i(uNormal, 1);

      const { x, y, z } = lightRef.current;
      gl.uniform3f(uLight, x, y, z);
      gl.uniform1i(uMode, MODE_INT[modeRef.current]);
      gl.uniform1f(uAspect, aspect);
      gl.uniform2f(uCenter, cx, cy);
      gl.uniform1f(uSpriteH, spriteH);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    drawRef.current = draw;

    const imgA = new Image();
    const imgN = new Image();
    imgA.decoding = "async";
    imgN.decoding = "async";
    let loadedCount = 0;

    const onOneLoad = () => {
      if (cancelled) return;
      loadedCount += 1;
      if (loadedCount === 2) {
        texAlbedo = uploadTexture(gl, imgA);
        texNormal = uploadTexture(gl, imgN);
        ready = Boolean(texAlbedo && texNormal);
        if (!ready) setFallback(true);
        else draw();
      }
    };
    const onImgError = () => {
      if (!cancelled) setFallback(true);
    };

    imgA.onload = onOneLoad;
    imgN.onload = onOneLoad;
    imgA.onerror = onImgError;
    imgN.onerror = onImgError;
    imgA.src = lobby.relight.albedoSrc;
    imgN.src = lobby.relight.normalSrc;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      ready = false;
      setFallback(true);
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    // Swinging lamp pendulum until pointer/finger takes over (paused off-screen & on reduced motion).
    const reduced = prefersReducedMotion();
    const loop = (now: number) => {
      raf = 0;
      if (!inViewRef.current || cancelled) return;
      if (ready && !pointerActiveRef.current && modeRef.current === "lit" && !reduced) {
        const aspect = canvas.width / Math.max(1, canvas.height);
        const stacked = window.innerWidth < 768;
        const { cx, cy } = layoutForAspect(aspect, stacked);
        const t = now * 0.00095;
        const swingX = Math.sin(t) * (stacked ? 0.34 : aspect >= 1.15 ? 0.28 : 0.36);
        const swingY = 0.14 + Math.cos(t * 2.0) * 0.12;
        lightRef.current.x = Math.min(0.98, Math.max(0.02, cx + swingX));
        lightRef.current.y = Math.min(0.96, Math.max(0.08, cy + swingY));
        draw();
      }
      if (!reduced) raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inViewRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          draw();
          if (!reduced && !raf) raf = requestAnimationFrame(loop);
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { rootMargin: "160px 0px" },
    );
    io.observe(stage);

    const onResize = () => draw();
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      drawRef.current = null;
      window.clearTimeout(resumeTimerRef.current);
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (texAlbedo) gl.deleteTexture(texAlbedo);
      if (texNormal) gl.deleteTexture(texNormal);
      if (buf) gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  const moveLightToClient = (clientX: number, clientY: number) => {
    const box = canvasWrapRef.current ?? stageRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.min(1, Math.max(0, 1 - (clientY - rect.top) / Math.max(1, rect.height)));
    lightRef.current.x = x;
    lightRef.current.y = y;
    drawRef.current?.();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const step = 0.06;
    let { x, y } = lightRef.current;
    if (e.key === "ArrowLeft") x = Math.max(0, x - step);
    else if (e.key === "ArrowRight") x = Math.min(1, x + step);
    else if (e.key === "ArrowUp") y = Math.min(1, y + step);
    else if (e.key === "ArrowDown") y = Math.max(0, y - step);
    else return;
    e.preventDefault();
    pointerActiveRef.current = true;
    lightRef.current.x = x;
    lightRef.current.y = y;
    drawRef.current?.();
  };

  const fallbackSrc = mode === "normals" ? lobby.relight.normalSrc : lobby.relight.albedoSrc;

  return (
    <section
      ref={stageRef}
      className={s.relightSection}
      aria-labelledby="relight-h"
      tabIndex={0}
      onPointerEnter={(e) => {
        window.clearTimeout(resumeTimerRef.current);
        pointerActiveRef.current = true;
        moveLightToClient(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        window.clearTimeout(resumeTimerRef.current);
        pointerActiveRef.current = true;
        moveLightToClient(e.clientX, e.clientY);
      }}
      onPointerDown={(e) => {
        window.clearTimeout(resumeTimerRef.current);
        pointerActiveRef.current = true;
        moveLightToClient(e.clientX, e.clientY);
      }}
      onPointerUp={(e) => {
        if (e.pointerType === "touch") {
          window.clearTimeout(resumeTimerRef.current);
          resumeTimerRef.current = window.setTimeout(() => {
            pointerActiveRef.current = false;
          }, 2400);
        }
      }}
      onPointerLeave={() => {
        window.clearTimeout(resumeTimerRef.current);
        pointerActiveRef.current = false;
      }}
      onKeyDown={onKeyDown}
    >
      {/* WebGL canvas stage: top block on phones (monster first), full-bleed on desktop */}
      <div ref={canvasWrapRef} className={s.relightStage}>
        {!fallback ? (
          <canvas ref={canvasRef} className={s.relightCanvas} aria-hidden="true" />
        ) : !fallbackImgErr ? (
          // eslint-disable-next-line @next/next/no-img-element -- static fallback when WebGL is unavailable
          <img
            src={fallbackSrc}
            alt={`Boss sprite (${mode} pass)`}
            width={512}
            height={512}
            decoding="async"
            className={s.relightFallbackImg}
            onError={() => setFallbackImgErr(true)}
          />
        ) : null}
      </div>

      {/* Copy + three plain mode words (no boxed buttons) */}
      <div className={s.relightOverlay}>
        <div className={s.relightCopy}>
          <h2 id="relight-h" className={s.sectionTitle}>
            {lobby.relight.title}
          </h2>
          <p className={s.relightLead}>{lobby.relight.lead}</p>

          <div className={s.modeWords} role="group" aria-label="Render pass">
            {lobby.relight.modes.map((m) => (
              <button
                key={m.id}
                type="button"
                className={s.modeWord}
                aria-pressed={mode === m.id}
                onClick={() => {
                  setMode(m.id);
                  setFallbackImgErr(false);
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          <p className={s.relightBody}>{lobby.relight.body}</p>
        </div>
      </div>
    </section>
  );
}
