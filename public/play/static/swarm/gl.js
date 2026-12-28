/* Lobby.gg — Swarm: WebGL2 Instanced Sprite Renderer with 2D Normal-Mapped Lighting,
 * Directional Key/Fill, Albedo Lift, Per-Instance Rim & Warm Hit-Flash (Stage 42) */
(function (w) {
  'use strict';

  const MAX_INST = 10000;
  const MAX_LIGHTS = 24;
  const STRIDE = 19; // x, y, w, h, rot, flash, emisScale, u0, v0, u1, v1, r, g, b, a, rimR, rimG, rimB, rimStr

  const VS_SRC = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aQuad;
layout(location = 1) in vec4 aPosSize;       // x, y, w, h
layout(location = 2) in vec4 aUV;            // u0, v0, u1, v1
layout(location = 3) in vec4 aColor;         // r, g, b, a
layout(location = 4) in vec3 aRotFlashEmis;  // rot, flash, emisScale
layout(location = 5) in vec4 aRim;           // rimR, rimG, rimB, rimStr

uniform vec4 uCam; // camX, camY, viewW, viewH

out vec2 vUV;
out vec4 vUVBounds;
out vec4 vColor;
out float vFlash;
out float vEmisScale;
out vec4 vRim;
out vec2 vWorldPos;

void main() {
  float c = cos(aRotFlashEmis.x);
  float s = sin(aRotFlashEmis.x);
  vec2 local = aQuad * aPosSize.zw;
  vec2 rotP = vec2(local.x * c - local.y * s, local.x * s + local.y * c);
  vec2 world = aPosSize.xy + rotP;
  vec2 ndc = (world - uCam.xy) / (uCam.zw * 0.5);
  ndc.y = -ndc.y;
  gl_Position = vec4(ndc, 0.0, 1.0);
  vec2 t = aQuad + 0.5;
  vUV = mix(aUV.xy, aUV.zw, t);
  vUVBounds = aUV;
  vColor = aColor;
  vFlash = aRotFlashEmis.y;
  vEmisScale = aRotFlashEmis.z;
  vRim = aRim;
  vWorldPos = world;
}
`;

  const FS_SRC = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uNorm;
uniform sampler2D uEmis;
uniform int uLitMode;
uniform vec3 uAmbient;
uniform float uGain;        // albedo lift gain (ground vs props vs enemies vs hero)
uniform vec4 uRim;          // batch fallback rim (r, g, b, strength)
uniform float uOuterOutline;// >0 enables crisp 2px light outer outline (hero)
uniform vec2 uTexel;        // 1.0 / sheetW, 1.0 / sheetH
uniform int uLightCount;
uniform vec4 uLightPosRad[${MAX_LIGHTS}]; // worldX, worldY, radius, zHeight
uniform vec4 uLightCol[${MAX_LIGHTS}];    // r, g, b, intensity

in vec2 vUV;
in vec4 vUVBounds;
in vec4 vColor;
in float vFlash;
in float vEmisScale;
in vec4 vRim;
in vec2 vWorldPos;
out vec4 outColor;

float sampleClampedAlpha(vec2 uv) {
  vec2 c = clamp(uv, vUVBounds.xy, vUVBounds.zw);
  return texture(uTex, c).a;
}

void main() {
  vec4 tex = texture(uTex, vUV);
  float a = tex.a * vColor.a;
  vec4 rim = (vRim.a > 0.01) ? vRim : uRim;

  // Crisp 2px light outer outline around hero silhouette so it never disappears in crowds
  if (uLitMode == 1 && uOuterOutline > 0.5 && a < 0.08) {
    vec2 step1 = uTexel * 1.0;
    vec2 step2 = uTexel * 2.0;
    vec2 diag2 = uTexel * 1.414;
    float maxN = max(
      max(sampleClampedAlpha(vUV + vec2(step1.x, 0.0)), sampleClampedAlpha(vUV - vec2(step1.x, 0.0))),
      max(sampleClampedAlpha(vUV + vec2(0.0, step1.y)), sampleClampedAlpha(vUV - vec2(0.0, step1.y)))
    );
    float maxN2 = max(
      max(sampleClampedAlpha(vUV + vec2(step2.x, 0.0)), sampleClampedAlpha(vUV - vec2(step2.x, 0.0))),
      max(sampleClampedAlpha(vUV + vec2(0.0, step2.y)), sampleClampedAlpha(vUV - vec2(0.0, step2.y)))
    );
    float maxD = max(
      max(sampleClampedAlpha(vUV + vec2(diag2.x, diag2.y)), sampleClampedAlpha(vUV + vec2(-diag2.x, diag2.y))),
      max(sampleClampedAlpha(vUV + vec2(diag2.x, -diag2.y)), sampleClampedAlpha(vUV + vec2(-diag2.x, -diag2.y)))
    );
    float outlineA = max(maxN, max(maxN2, maxD));
    if (outlineA > 0.28) {
      vec3 lightCol = (rim.a > 0.01) ? mix(vec3(0.95, 0.98, 1.0), rim.rgb, 0.25) : vec3(0.95, 0.98, 1.0);
      outColor = vec4(lightCol, min(1.0, smoothstep(0.22, 0.55, outlineA) * 0.94 * vColor.a));
      return;
    }
    discard;
  }

  if (a < 0.01) discard;
  vec3 baseCol = tex.rgb * vColor.rgb;
  vec3 rgb = baseCol;

  if (uLitMode == 1) {
    vec3 lifted = baseCol * uGain;
    vec3 N = normalize(texture(uNorm, vUV).rgb * 2.0 - 1.0);
    N.z = -N.z; // Blender camera space looks down -Z: the stored depth is negated

    // Ambient + cold key light from above-left + warm fill from lower-right
    vec3 lit = lifted * uAmbient * 0.62;
    vec3 keyDir = normalize(vec3(-0.52, -0.58, 0.63));
    vec3 fillDir = normalize(vec3(0.55, 0.45, 0.70));
    float keyNdotL = max(dot(N, keyDir), 0.0);
    float fillNdotL = max(dot(N, fillDir), 0.0);
    vec3 keyH = normalize(keyDir + vec3(0.0, 0.0, 1.0));
    float keySpec = pow(max(dot(N, keyH), 0.0), 22.0) * 0.16;
    vec3 specTint = mix(vec3(1.0), lifted * 1.6, 0.45);
    lit += (lifted * keyNdotL + specTint * keySpec) * vec3(0.78, 0.89, 1.0) * 0.44;
    lit += lifted * fillNdotL * vec3(1.0, 0.78, 0.58) * 0.16;

    for (int i = 0; i < ${MAX_LIGHTS}; i++) {
      if (i >= uLightCount) break;
      vec4 lp = uLightPosRad[i];
      vec4 lc = uLightCol[i];
      vec2 dxy = lp.xy - vWorldPos;
      float dist = length(dxy);
      if (dist < lp.z) {
        float att = 1.0 - dist / lp.z;
        att = att * att;
        vec3 L = normalize(vec3(dxy, lp.w));
        float ndotl = max(dot(N, L), 0.0);
        vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
        float spec = pow(max(dot(N, H), 0.0), 24.0) * 0.18;
        lit += (lifted * ndotl + specTint * spec) * lc.rgb * lc.a * att * 0.5;
      }
    }
    // Soft Reinhard compression prevents multi-light clipping to white
    lit = lit / (1.0 + lit * 0.35);

    // Hue-preserving emission scaled by vEmisScale (keeps splitter body visible)
    vec3 emis = texture(uEmis, vUV).rgb * vEmisScale;
    float emPeak = max(emis.r, max(emis.g, emis.b));
    vec3 emCol = emis * 1.08;
    rgb = mix(lit, emCol, clamp(emPeak * 0.92, 0.0, 0.84)) + emis * 0.10;

    // Crisp 1-2 px edge-only rim along silhouette boundary (never washes over interior)
    if (rim.a > 0.01) {
      vec2 step1 = uTexel * 1.1;
      float minN = min(
        min(sampleClampedAlpha(vUV + vec2(step1.x, 0.0)), sampleClampedAlpha(vUV - vec2(step1.x, 0.0))),
        min(sampleClampedAlpha(vUV + vec2(0.0, step1.y)), sampleClampedAlpha(vUV - vec2(0.0, step1.y)))
      );
      float edgeMask = smoothstep(0.32, 0.05, minN);
      float rimMix = clamp(edgeMask * rim.a * 0.72, 0.0, 0.78);
      rgb = mix(rgb, rim.rgb, rimMix) + rim.rgb * (edgeMask * rim.a * 0.16);
    }
  }

  // Short warm-white hit flash (~45% tint, model stays clearly visible)
  rgb = mix(rgb, vec3(1.0, 0.94, 0.84), clamp(vFlash, 0.0, 1.0) * 0.45);
  outColor = vec4(rgb, a);
}
`;

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function makeTex(gl, srcImg) {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcImg);
    return t;
  }

  function createRenderer(canvas, atlasCanvas) {
    let gl = null;
    try {
      gl = canvas.getContext('webgl2', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: 'high-performance'
      });
    } catch (_) {
      gl = null;
    }

    const buf = new Float32Array(MAX_INST * STRIDE);
    let count = 0;
    let camX = 0, camY = 0, viewW = 1280, viewH = 720;
    let clearR = 0.020, clearG = 0.024, clearB = 0.036, clearHex = '#050609';

    const lightPosRad = new Float32Array(MAX_LIGHTS * 4);
    const lightCol = new Float32Array(MAX_LIGHTS * 4);
    let lightCount = 0;
    let ambR = 0.30, ambG = 0.34, ambB = 0.42;

    if (gl) {
      const vs = compile(gl, gl.VERTEX_SHADER, VS_SRC);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FS_SRC);
      const prog = gl.createProgram();
      if (vs && fs && prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
      }
      if (!vs || !fs || !prog || !gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl = null;
      } else {
        const uCamLoc = gl.getUniformLocation(prog, 'uCam');
        const uTexLoc = gl.getUniformLocation(prog, 'uTex');
        const uNormLoc = gl.getUniformLocation(prog, 'uNorm');
        const uEmisLoc = gl.getUniformLocation(prog, 'uEmis');
        const uLitModeLoc = gl.getUniformLocation(prog, 'uLitMode');
        const uAmbientLoc = gl.getUniformLocation(prog, 'uAmbient');
        const uGainLoc = gl.getUniformLocation(prog, 'uGain');
        const uRimLoc = gl.getUniformLocation(prog, 'uRim');
        const uOuterOutlineLoc = gl.getUniformLocation(prog, 'uOuterOutline');
        const uTexelLoc = gl.getUniformLocation(prog, 'uTexel');
        const uLightCountLoc = gl.getUniformLocation(prog, 'uLightCount');
        const uLightPosRadLoc = gl.getUniformLocation(prog, 'uLightPosRad[0]') || gl.getUniformLocation(prog, 'uLightPosRad');
        const uLightColLoc = gl.getUniformLocation(prog, 'uLightCol[0]') || gl.getUniformLocation(prog, 'uLightCol');

        const vao = gl.createVertexArray();
        gl.bindVertexArray(vao);

        const quadBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
          -0.5, -0.5,  0.5, -0.5, -0.5,  0.5,
          -0.5,  0.5,  0.5, -0.5,  0.5,  0.5
        ]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

        const instBuf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
        gl.bufferData(gl.ARRAY_BUFFER, buf.byteLength, gl.DYNAMIC_DRAW);

        const B = STRIDE * 4;
        // 0..3: x,y,w,h | 4..6: rot,flash,emisScale | 7..10: u0,v0,u1,v1 | 11..14: r,g,b,a | 15..18: rimR,rimG,rimB,rimStr
        gl.enableVertexAttribArray(1);
        gl.vertexAttribPointer(1, 4, gl.FLOAT, false, B, 0);
        gl.vertexAttribDivisor(1, 1);

        gl.enableVertexAttribArray(4);
        gl.vertexAttribPointer(4, 3, gl.FLOAT, false, B, 4 * 4);
        gl.vertexAttribDivisor(4, 1);

        gl.enableVertexAttribArray(2);
        gl.vertexAttribPointer(2, 4, gl.FLOAT, false, B, 7 * 4);
        gl.vertexAttribDivisor(2, 1);

        gl.enableVertexAttribArray(3);
        gl.vertexAttribPointer(3, 4, gl.FLOAT, false, B, 11 * 4);
        gl.vertexAttribDivisor(3, 1);

        gl.enableVertexAttribArray(5);
        gl.vertexAttribPointer(5, 4, gl.FLOAT, false, B, 15 * 4);
        gl.vertexAttribDivisor(5, 1);

        gl.activeTexture(gl.TEXTURE0);
        const procTex = makeTex(gl, atlasCanvas);
        const artSheets = []; // [{ albedo, normal, emission, w, h }]

        gl.useProgram(prog);
        gl.uniform1i(uTexLoc, 0);
        gl.uniform1i(uNormLoc, 1);
        gl.uniform1i(uEmisLoc, 2);
        gl.enable(gl.BLEND);

        function flush(additive, artSheetIdx, gain, rimR, rimG, rimB, rimStr, outerOutline) {
          if (count === 0) return;
          gl.useProgram(prog);
          gl.bindVertexArray(vao);
          gl.uniform4f(uCamLoc, camX, camY, viewW, viewH);

          const sh = (artSheetIdx != null && artSheetIdx >= 0) ? artSheets[artSheetIdx] : null;
          if (sh) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, sh.albedo);
            gl.activeTexture(gl.TEXTURE1);
            gl.bindTexture(gl.TEXTURE_2D, sh.normal);
            gl.activeTexture(gl.TEXTURE2);
            gl.bindTexture(gl.TEXTURE_2D, sh.emission);
            gl.uniform1i(uLitModeLoc, 1);
            gl.uniform3f(uAmbientLoc, ambR, ambG, ambB);
            gl.uniform1f(uGainLoc, gain != null ? gain : 1.0);
            gl.uniform4f(uRimLoc, rimR || 0, rimG || 0, rimB || 0, rimStr || 0);
            gl.uniform1f(uOuterOutlineLoc, outerOutline ? 1.0 : 0.0);
            gl.uniform2f(uTexelLoc, 1.0 / (sh.w || 2048), 1.0 / (sh.h || 2048));
            gl.uniform1i(uLightCountLoc, lightCount);
            if (lightCount > 0) {
              if (uLightPosRadLoc) gl.uniform4fv(uLightPosRadLoc, lightPosRad);
              if (uLightColLoc) gl.uniform4fv(uLightColLoc, lightCol);
            }
          } else {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, procTex);
            gl.uniform1i(uLitModeLoc, 0);
            gl.uniform1f(uGainLoc, 1.0);
            gl.uniform4f(uRimLoc, 0, 0, 0, 0);
            gl.uniform1f(uOuterOutlineLoc, 0.0);
          }

          if (additive) {
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
          } else {
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          }
          gl.bindBuffer(gl.ARRAY_BUFFER, instBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, buf.subarray(0, count * STRIDE));
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, count);
          count = 0;
        }

        return {
          isWebGL2: true,
          MAX_LIGHTS: MAX_LIGHTS,
          setClearColor: function (r, g, b, hex) {
            clearR = r; clearG = g; clearB = b; clearHex = hex || '#050609';
          },
          updateTexture: function (newAtlas) {
            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, procTex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, newAtlas);
          },
          setArtSheet: function (idx, albedoImg, normalImg, emissionImg) {
            const prev = artSheets[idx];
            if (prev) {
              gl.deleteTexture(prev.albedo);
              gl.deleteTexture(prev.normal);
              gl.deleteTexture(prev.emission);
            }
            gl.activeTexture(gl.TEXTURE0);
            const aT = makeTex(gl, albedoImg);
            gl.activeTexture(gl.TEXTURE1);
            const nT = makeTex(gl, normalImg);
            gl.activeTexture(gl.TEXTURE2);
            const eT = makeTex(gl, emissionImg);
            artSheets[idx] = {
              albedo: aT,
              normal: nT,
              emission: eT,
              w: (albedoImg && (albedoImg.naturalWidth || albedoImg.width)) || 2048,
              h: (albedoImg && (albedoImg.naturalHeight || albedoImg.height)) || 2048
            };
          },
          setLights: function (posRadArr, colArr, n, rAmb, gAmb, bAmb) {
            lightCount = Math.max(0, Math.min(MAX_LIGHTS, n | 0));
            if (lightCount > 0) {
              lightPosRad.set(posRadArr.subarray(0, lightCount * 4));
              lightCol.set(colArr.subarray(0, lightCount * 4));
            }
            if (rAmb != null) { ambR = rAmb; ambG = gAmb; ambB = bAmb; }
          },
          begin: function (cx, cy, vw, vh) {
            camX = cx; camY = cy; viewW = vw; viewH = vh;
            count = 0;
            gl.viewport(0, 0, canvas.width, canvas.height);
            gl.clearColor(clearR, clearG, clearB, 1.0);
            gl.clear(gl.COLOR_BUFFER_BIT);
          },
          push: function (sp, x, y, w0, h0, rot, r, g, b, a, flash, rimR, rimG, rimB, rimStr, emisScale) {
            if (count >= MAX_INST || !sp) return;
            const o = count * STRIDE;
            buf[o] = x;
            buf[o + 1] = y;
            buf[o + 2] = w0;
            buf[o + 3] = h0;
            buf[o + 4] = rot;
            buf[o + 5] = flash;
            buf[o + 6] = emisScale != null ? emisScale : 1.0;
            buf[o + 7] = sp.u0;
            buf[o + 8] = sp.v0;
            buf[o + 9] = sp.u1;
            buf[o + 10] = sp.v1;
            buf[o + 11] = r;
            buf[o + 12] = g;
            buf[o + 13] = b;
            buf[o + 14] = a;
            buf[o + 15] = rimR || 0;
            buf[o + 16] = rimG || 0;
            buf[o + 17] = rimB || 0;
            buf[o + 18] = rimStr || 0;
            count++;
          },
          flushNormal: function () { flush(false, -1, 1.0, 0, 0, 0, 0, false); },
          flushArt: function (sheetIdx, gain, rimR, rimG, rimB, rimStr, outerOutline) {
            flush(false, sheetIdx, gain, rimR, rimG, rimB, rimStr, outerOutline);
          },
          flushAdditive: function () { flush(true, -1, 1.0, 0, 0, 0, 0, false); },
          end: function () { flush(false, -1, 1.0, 0, 0, 0, 0, false); }
        };
      }
    }

    // Graceful Canvas2D fallback if WebGL2 unavailable
    let curAtlas = atlasCanvas;
    const artSheets2D = [];
    const ctx = canvas.getContext('2d');
    function flush2D(additive, artSheetIdx) {
      if (!ctx || count === 0) { count = 0; return; }
      const srcImg = (artSheetIdx != null && artSheetIdx >= 0 && artSheets2D[artSheetIdx])
        ? artSheets2D[artSheetIdx].albedo
        : curAtlas;
      const aW = srcImg.naturalWidth || srcImg.width || 1024;
      const aH = srcImg.naturalHeight || srcImg.height || 1024;
      const sx = canvas.width / viewW;
      const sy = canvas.height / viewH;
      ctx.save();
      ctx.globalCompositeOperation = additive ? 'lighter' : 'source-over';
      ctx.scale(sx, sy);
      ctx.translate(viewW * 0.5 - camX, viewH * 0.5 - camY);
      for (let i = 0; i < count; i++) {
        const o = i * STRIDE;
        const x = buf[o], y = buf[o + 1], w0 = buf[o + 2], h0 = buf[o + 3];
        const rot = buf[o + 4];
        const u0 = buf[o + 7] * aW, v0 = buf[o + 8] * aH;
        const sw = (buf[o + 9] - buf[o + 7]) * aW;
        const sh = (buf[o + 10] - buf[o + 8]) * aH;
        const a = buf[o + 14];
        if (a <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = a;
        ctx.translate(x, y);
        if (rot) ctx.rotate(rot);
        ctx.drawImage(srcImg, u0, v0, sw, sh, -w0 * 0.5, -h0 * 0.5, w0, h0);
        ctx.restore();
      }
      ctx.restore();
      count = 0;
    }

    return {
      isWebGL2: false,
      MAX_LIGHTS: MAX_LIGHTS,
      setClearColor: function (r, g, b, hex) {
        clearR = r; clearG = g; clearB = b; clearHex = hex || '#050609';
      },
      updateTexture: function (newAtlas) {
        curAtlas = newAtlas;
      },
      setArtSheet: function (idx, albedoImg, normalImg, emissionImg) {
        artSheets2D[idx] = { albedo: albedoImg, normal: normalImg, emission: emissionImg };
      },
      setLights: function () {},
      begin: function (cx, cy, vw, vh) {
        camX = cx; camY = cy; viewW = vw; viewH = vh;
        count = 0;
        if (ctx) {
          ctx.fillStyle = clearHex;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
      },
      push: function (sp, x, y, w0, h0, rot, r, g, b, a, flash, rimR, rimG, rimB, rimStr, emisScale) {
        if (count >= MAX_INST || !sp) return;
        const o = count * STRIDE;
        buf[o] = x; buf[o + 1] = y; buf[o + 2] = w0; buf[o + 3] = h0;
        buf[o + 4] = rot; buf[o + 5] = flash; buf[o + 6] = emisScale != null ? emisScale : 1.0;
        buf[o + 7] = sp.u0; buf[o + 8] = sp.v0; buf[o + 9] = sp.u1; buf[o + 10] = sp.v1;
        buf[o + 11] = r; buf[o + 12] = g; buf[o + 13] = b; buf[o + 14] = a;
        buf[o + 15] = rimR || 0; buf[o + 16] = rimG || 0; buf[o + 17] = rimB || 0; buf[o + 18] = rimStr || 0;
        count++;
      },
      flushNormal: function () { flush2D(false, -1); },
      flushArt: function (sheetIdx) { flush2D(false, sheetIdx); },
      flushAdditive: function () { flush2D(true, -1); },
      end: function () { flush2D(false, -1); }
    };
  }

  w.SwarmGL = { create: createRenderer };
})(window);
