(function () {
  const VERTEX_SRC = `
    attribute vec2 a_position;
    void main() {
      gl_Position = vec4(a_position, 0.0, 1.0);
    }
  `;

  const FRAGMENT_SRC = `
    precision highp float;

    uniform vec2 u_resolution;
    uniform float u_time;
    uniform float u_intensity;
    uniform float u_opacity;
    uniform float u_deviceScale; // 1.0 desktop, 0.72 tablet, 0.55 mobile

    // Smooth minimum for cohesive liquid-metal surface tension
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdCapsule(vec2 p, vec2 a, vec2 b, float r) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
      return length(pa - ba * h) - r;
    }

    float sdCircle(vec2 p, vec2 c, float r) {
      return length(p - c) - r;
    }

    // One cohesive organic liquid-chrome sculpture anchored on the right edge
    float sculptureSDF(vec2 p, float t, float rightEdge, float sc) {
      // Very slow, irrational-ratio organic breathing under surface tension
      float s1 = sin(t * 0.19);
      float c1 = cos(t * 0.14);
      float s2 = sin(t * 0.11 + 1.4);
      float c2 = cos(t * 0.17 + 2.1);
      float s3 = sin(t * 0.13 + 3.7);

      // Core mass anchored outside/along the right viewport edge
      vec2 corePos = vec2(rightEdge + 0.10 * sc, 0.03 + 0.045 * s1);
      float d = sdCircle(p, corePos, 0.34 * sc);

      // Upper sweeping arm (enters from top-right edge)
      vec2 uA = vec2(rightEdge + 0.06 * sc, 0.54 + 0.05 * c1);
      vec2 uB = vec2(rightEdge - 0.17 * sc + 0.03 * s2, 0.24 + 0.04 * s1);
      d = smin(d, sdCapsule(p, uA, uB, 0.115 * sc), 0.20 * sc);

      // Upper-mid organic lobe reaching slightly inward (stays strictly right of center)
      vec2 m1A = vec2(rightEdge - 0.02 * sc, 0.12 + 0.03 * s2);
      vec2 m1B = vec2(rightEdge - 0.31 * sc + 0.04 * c2, 0.19 + 0.035 * s3);
      d = smin(d, sdCapsule(p, m1A, m1B, 0.072 * sc), 0.16 * sc);

      // Primary mid-lower tendril (softly curves inward then recedes)
      vec2 m2A = vec2(rightEdge + 0.04 * sc, -0.05 + 0.025 * c1);
      vec2 m2B = vec2(rightEdge - 0.36 * sc + 0.045 * s1, -0.07 + 0.04 * c2);
      d = smin(d, sdCapsule(p, m2A, m2B, 0.068 * sc), 0.17 * sc);

      // Lower-right sweeping lobe (anchors bottom-right corner)
      vec2 lA = vec2(rightEdge + 0.08 * sc, -0.52 + 0.04 * s3);
      vec2 lB = vec2(rightEdge - 0.22 * sc + 0.035 * c1, -0.29 + 0.03 * s2);
      d = smin(d, sdCapsule(p, lA, lB, 0.11 * sc), 0.20 * sc);

      // Gentle surface-tension ripple along contour
      float micro = sin(p.y * 5.2 + t * 0.23) * cos(p.x * 4.4 - t * 0.18) * 0.012 * sc;
      return d + micro;
    }

    float heightProfile(vec2 p, float t, float rightEdge, float sc) {
      float d = sculptureSDF(p, t, rightEdge, sc);
      // Smooth rounded liquid-metal bevel inside the silhouette
      float inside = max(-d, 0.0);
      return 1.0 - exp(-inside * (9.5 / max(sc, 0.45)));
    }

    void main() {
      vec2 uv = gl_FragCoord.xy / u_resolution.xy;
      float aspect = u_resolution.x / max(u_resolution.y, 1.0);

      // Aspect-normalized coordinates: y in [-1, 1], x in [-aspect, aspect]
      vec2 p = (uv * 2.0 - 1.0);
      p.x *= aspect;

      float t = u_time;
      float rightEdge = aspect;
      float sc = u_deviceScale;

      float d = sculptureSDF(p, t, rightEdge, sc);
      float aa = 2.2 / max(u_resolution.y, 1.0);
      float mask = smoothstep(aa, -aa * 2.5, d);

      // 3D normal from smooth heightfield
      float eps = 0.008;
      float h = heightProfile(p, t, rightEdge, sc);
      float hx = heightProfile(p + vec2(eps, 0.0), t, rightEdge, sc);
      float hy = heightProfile(p + vec2(0.0, eps), t, rightEdge, sc);
      vec3 N = normalize(vec3((h - hx) * 18.0, (h - hy) * 18.0, 1.0));
      vec3 V = vec3(0.0, 0.0, 1.0);
      vec3 R = reflect(-V, N);

      // Dark studio reflection bands (restrained silver-grey, zero harsh white blowout)
      float studioTilt = R.x * 0.58 + R.y * 0.62;
      float softBand = smoothstep(-0.25, 0.72, studioTilt) * 0.42;
      float chromeRib = pow(
        smoothstep(0.45, 0.96, abs(sin(R.x * 3.1 + R.y * 2.4 + h * 3.8))),
        2.6
      );
      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);

      // Progressive dimming toward center so typography stays completely dominant
      float rightBias = smoothstep(0.44, 0.96, uv.x);
      float cornerAccent = smoothstep(0.56, 1.0, uv.x);

      // Palette: #111111 base, #1D1D1D shadow metal, soft #8A8A8A -> #C8C8C8 highlights
      vec3 cBg = vec3(0.0667, 0.0667, 0.0667);
      vec3 cShadowMetal = vec3(0.1137, 0.1137, 0.1137);
      vec3 cMidSilver = vec3(0.54, 0.54, 0.54);
      vec3 cHighlight = vec3(0.80, 0.80, 0.80);

      float specLevel = (softBand * 0.55 + chromeRib * 0.78 + fresnel * 0.42) * rightBias;
      vec3 metal = mix(cBg, cShadowMetal, smoothstep(0.04, 0.45, h));
      metal = mix(metal, cMidSilver, smoothstep(0.18, 0.62, specLevel) * 0.68);
      metal = mix(metal, cHighlight, smoothstep(0.62, 1.05, specLevel) * cornerAccent * 0.52);

      // Keep overall presence understated and atmospheric
      vec3 color = mix(cBg, metal, mask * u_intensity);

      // Tiny 8-bit dither to prevent banding on dark charcoal surfaces
      float dither = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      color += (dither - 0.5) * (1.0 / 255.0);

      gl_FragColor = vec4(color * u_opacity, u_opacity);
    }
  `;

  function compileShader(gl, type, source) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  function createLiquidChrome(canvas, options = {}) {
    if (!canvas) return null;
    const preloaderEl = options.preloaderEl || canvas.closest('.preloader');

    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      premultipliedAlpha: true
    });

    if (!gl) {
      if (preloaderEl) preloaderEl.classList.add('is-fallback');
      return {
        setIntensity() {},
        setOpacity() {},
        destroy() {}
      };
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SRC);
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SRC);
    if (!vert || !frag) {
      if (preloaderEl) preloaderEl.classList.add('is-fallback');
      return {
        setIntensity() {},
        setOpacity() {},
        destroy() {}
      };
    }

    const program = gl.createProgram();
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      if (preloaderEl) preloaderEl.classList.add('is-fallback');
      return {
        setIntensity() {},
        setOpacity() {},
        destroy() {}
      };
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uResolution = gl.getUniformLocation(program, 'u_resolution');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uIntensity = gl.getUniformLocation(program, 'u_intensity');
    const uOpacity = gl.getUniformLocation(program, 'u_opacity');
    const uDeviceScale = gl.getUniformLocation(program, 'u_deviceScale');

    let targetIntensity = 0.42;
    let currentIntensity = 0.42;
    let targetOpacity = 1.0;
    let currentOpacity = 1.0;
    let rafId = null;
    let destroyed = false;
    let lastTimestamp = performance.now();
    let elapsed = 2.2;

    function resize() {
      if (destroyed) return;
      const rect = canvas.getBoundingClientRect();
      const lowPower =
        (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
        (navigator.deviceMemory && navigator.deviceMemory <= 4);
      const dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.0 : 1.5);
      const width = Math.max(1, Math.floor(rect.width * dpr));
      const height = Math.max(1, Math.floor(rect.height * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uResolution, canvas.width, canvas.height);

      // Responsive sculpture scale: desktop (1.0), tablet (0.72), mobile (0.48)
      let deviceScale = 1.0;
      if (rect.width < 640) {
        deviceScale = 0.46;
      } else if (rect.width < 1024) {
        deviceScale = 0.72;
      }
      gl.uniform1f(uDeviceScale, deviceScale);
    }

    function render(now) {
      if (destroyed) return;
      if (document.hidden) {
        lastTimestamp = now;
        rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(0.05, (now - lastTimestamp) * 0.001);
      lastTimestamp = now;
      elapsed += dt;

      currentIntensity += (targetIntensity - currentIntensity) * Math.min(1, dt * 3.5);
      currentOpacity += (targetOpacity - currentOpacity) * Math.min(1, dt * 5.5);

      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uIntensity, currentIntensity);
      gl.uniform1f(uOpacity, currentOpacity);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      rafId = requestAnimationFrame(render);
    }

    function onVisibilityChange() {
      if (!document.hidden) lastTimestamp = performance.now();
    }

    function onContextLost(e) {
      e.preventDefault();
      if (preloaderEl) preloaderEl.classList.add('is-fallback');
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    resize();
    rafId = requestAnimationFrame(render);

    return {
      setIntensity(val) {
        targetIntensity = val;
      },
      setOpacity(val) {
        targetOpacity = val;
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (rafId) cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        canvas.removeEventListener('webglcontextlost', onContextLost);
        try {
          gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          gl.deleteShader(vert);
          gl.deleteShader(frag);
          const loseCtx = gl.getExtension('WEBGL_lose_context');
          if (loseCtx) loseCtx.loseContext();
        } catch (_) {}
      }
    };
  }

  window.LEVEL21LiquidChrome = { create: createLiquidChrome };
})();
