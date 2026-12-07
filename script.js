/* =========================================================
   VERTEX ARENA - 8 CREATURE SPINES, LIGHTNING & WEBGL SHADER
   ========================================================= */
(function initVertexArenaEngine() {
  if (document.getElementById("va-engine-root")) return;

  const PRESETS = {
    scorpion: {
      label: "Neon Scorpion",
      segments: 26,
      spacing: 7.5,
      legEvery: 3,
      legLength: 24,
      tailCurve: true,
      clawMode: false,
      speed: 0.16,
      primary: "#38bdf8",
      secondary: "#a855f7"
    },
    centipede: {
      label: "Cyber Centipede",
      segments: 38,
      spacing: 6.0,
      legEvery: 2,
      legLength: 19,
      tailCurve: false,
      clawMode: false,
      speed: 0.2,
      primary: "#22c55e",
      secondary: "#06b6d4"
    },
    wyrm: {
      label: "Solar Wyrm",
      segments: 32,
      spacing: 7.2,
      legEvery: 0,
      legLength: 0,
      tailCurve: true,
      clawMode: false,
      speed: 0.18,
      primary: "#f59e0b",
      secondary: "#ef4444"
    },
    arachnid: {
      label: "Void Arachnid",
      segments: 18,
      spacing: 7.5,
      legEvery: 3,
      legLength: 31,
      tailCurve: false,
      clawMode: true,
      speed: 0.22,
      primary: "#ec4899",
      secondary: "#8b5cf6"
    },
    viper: {
      label: "Crimson Viper",
      segments: 28,
      spacing: 6.6,
      legEvery: 0,
      legLength: 0,
      tailCurve: false,
      clawMode: false,
      speed: 0.24,
      primary: "#f43f5e",
      secondary: "#fb923c"
    },
    mantis: {
      label: "Abyssal Mantis",
      segments: 20,
      spacing: 7.2,
      legEvery: 4,
      legLength: 22,
      tailCurve: false,
      clawMode: true,
      speed: 0.23,
      primary: "#10b981",
      secondary: "#a3e635"
    },
    hydra: {
      label: "Plasma Hydra",
      segments: 34,
      spacing: 6.8,
      legEvery: 5,
      legLength: 16,
      tailCurve: true,
      clawMode: false,
      speed: 0.19,
      primary: "#6366f1",
      secondary: "#22d3ee"
    },
    stalker: {
      label: "Storm Stalker",
      segments: 24,
      spacing: 7.0,
      legEvery: 3,
      legLength: 25,
      tailCurve: true,
      clawMode: true,
      speed: 0.25,
      primary: "#facc15",
      secondary: "#38bdf8"
    }
  };

  const ALL_KEYS = Object.keys(PRESETS);
  let activeMode = "swarm";
  let lightningEnabled = true;

  const style = document.createElement("style");
  style.textContent = `
    #va-engine-root {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    #va-shader-canvas,
    #va-fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .hero-box {
      position: relative;
      z-index: 10;
      backdrop-filter: blur(14px);
      background: rgba(9, 13, 24, 0.65) !important;
      border: 1px solid rgba(56, 189, 248, 0.35) !important;
    }
    #va-sidebar-toggle {
      position: fixed;
      top: 50%;
      right: 0;
      transform: translateY(-50%);
      z-index: 99998;
      pointer-events: auto;
      background: linear-gradient(135deg, rgba(15, 23, 42, 0.92), rgba(30, 27, 75, 0.92));
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.45);
      border-right: none;
      border-radius: 12px 0 0 12px;
      padding: 12px 14px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.08em;
      cursor: pointer;
      box-shadow: 0 0 24px rgba(56, 189, 248, 0.28);
      backdrop-filter: blur(10px);
    }
    #va-sidebar-panel {
      position: fixed;
      top: 50%;
      right: 14px;
      transform: translateY(-50%) translateX(125%);
      width: 232px;
      max-height: 82vh;
      overflow-y: auto;
      z-index: 99999;
      pointer-events: auto;
      background: rgba(7, 11, 22, 0.94);
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.35);
      border-radius: 16px;
      padding: 14px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 24px 55px rgba(0, 0, 0, 0.72), 0 0 30px rgba(139, 92, 246, 0.22);
      backdrop-filter: blur(14px);
      transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #va-sidebar-panel.open {
      transform: translateY(-50%) translateX(0);
    }
    .va-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: #38bdf8;
    }
    .va-close-btn {
      background: transparent;
      border: none;
      color: #cbd5e1;
      font-size: 15px;
      cursor: pointer;
      padding: 0 4px;
    }
    .va-opt-btn {
      width: 100%;
      text-align: left;
      background: rgba(255, 255, 255, 0.04);
      color: #e2e8f0;
      border: 1px solid rgba(255, 255, 255, 0.09);
      border-radius: 10px;
      padding: 7px 10px;
      margin-bottom: 6px;
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: space-between;
      transition: all 0.15s ease;
    }
    .va-opt-btn:hover {
      background: rgba(56, 189, 248, 0.14);
      border-color: rgba(56, 189, 248, 0.4);
    }
    .va-opt-btn.active {
      background: linear-gradient(90deg, rgba(56, 189, 248, 0.24), rgba(168, 85, 247, 0.24));
      border-color: #38bdf8;
      color: #ffffff;
      font-weight: 700;
    }
    .va-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex-shrink: 0;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "va-engine-root";
  root.innerHTML = `
    <canvas id="va-shader-canvas"></canvas>
    <canvas id="va-fx-canvas"></canvas>
  `;
  document.body.prepend(root);

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "va-sidebar-toggle";
  toggleBtn.type = "button";
  toggleBtn.textContent = "ARENA FX";
  document.body.appendChild(toggleBtn);

  const panel = document.createElement("aside");
  panel.id = "va-sidebar-panel";
  panel.innerHTML = `
    <div class="va-panel-head">
      <span>8 Hunter Models</span>
      <button class="va-close-btn" id="va-close-btn" type="button">x</button>
    </div>
    <div id="va-opt-list"></div>
  `;
  document.body.appendChild(panel);

  const optList = document.getElementById("va-opt-list");
  document.getElementById("va-close-btn").addEventListener("click", () => {
    panel.classList.remove("open");
  });
  toggleBtn.addEventListener("click", () => {
    panel.classList.toggle("open");
  });

  const menuModes = [
    { key: "swarm", label: "All 8 Hunters (Swarm)", color: "#a855f7" },
    ...ALL_KEYS.map((k) => ({
      key: k,
      label: PRESETS[k].label,
      color: PRESETS[k].primary
    })),
    { key: "none", label: "Disable Hunters", color: "#64748b" }
  ];

  function renderSidebar() {
    optList.innerHTML = "";
    menuModes.forEach((m) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "va-opt-btn" + (activeMode === m.key ? " active" : "");
      btn.innerHTML = `
        <span>${m.label}</span>
        <span class="va-dot" style="background:${m.color};box-shadow:0 0 8px ${m.color}"></span>
      `;
      btn.addEventListener("click", () => {
        activeMode = m.key;
        spawnEntities();
        renderSidebar();
      });
      optList.appendChild(btn);
    });

    const boltBtn = document.createElement("button");
    boltBtn.type = "button";
    boltBtn.className = "va-opt-btn" + (lightningEnabled ? " active" : "");
    boltBtn.style.marginTop = "8px";
    boltBtn.innerHTML = `
      <span>Lightning Arcs: ${lightningEnabled ? "ON" : "OFF"}</span>
      <span class="va-dot" style="background:${lightningEnabled ? "#38bdf8" : "#475569"}"></span>
    `;
    boltBtn.addEventListener("click", () => {
      lightningEnabled = !lightningEnabled;
      renderSidebar();
    });
    optList.appendChild(boltBtn);
  }
  renderSidebar();

  /* =========================================================
     1. WEBGL FRAGMENT SHADER BACKGROUND
     ========================================================= */
  const shaderCanvas = document.getElementById("va-shader-canvas");
  const gl = shaderCanvas.getContext("webgl");
  let uTimeLoc = null;
  let uResLoc = null;
  let uMouseLoc = null;

  if (gl) {
    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      uniform float u_time;
      uniform vec2 u_res;
      uniform vec2 u_mouse;

      void main() {
        vec2 p = (gl_FragCoord.xy * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        m.y = -m.y;

        float distMouse = length(p - m);
        float glow = 0.14 / (distMouse + 0.22);

        float wave1 = sin(p.x * 3.5 + u_time * 1.1) * cos(p.y * 3.5 - u_time * 0.9);
        float wave2 = sin(length(p) * 6.0 - u_time * 1.8);

        vec2 grid = abs(fract(p * 5.0 - 0.5) - 0.5) / fwidth(p * 5.0);
        float line = min(grid.x, grid.y);
        float gridMask = (1.0 - min(line, 1.0)) * 0.14;

        vec3 baseCol = vec3(0.02, 0.03, 0.07);
        vec3 cyanCol = vec3(0.05, 0.55, 0.85) * (0.18 + 0.12 * wave1);
        vec3 violetCol = vec3(0.48, 0.16, 0.82) * (0.16 + 0.12 * wave2);
        vec3 cursorEnergy = vec3(0.22, 0.74, 0.98) * glow * 0.55;

        vec3 finalCol = baseCol + cyanCol + violetCol + cursorEnergy + vec3(0.15, 0.45, 0.75) * gridMask;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (vs && fs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        uTimeLoc = gl.getUniformLocation(prog, "u_time");
        uResLoc = gl.getUniformLocation(prog, "u_res");
        uMouseLoc = gl.getUniformLocation(prog, "u_mouse");
      }
    }
  }

  /* =========================================================
     2. 2D CANVAS: COLORFUL LIGHTNING & 8 PREDATOR SPINES
     ========================================================= */
  const fxCanvas = document.getElementById("va-fx-canvas");
  const ctx = fxCanvas.getContext("2d");

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    prevX: window.innerWidth * 0.5,
    prevY: window.innerHeight * 0.5,
    speed: 0
  };

  window.addEventListener("pointermove", (e) => {
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.speed = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY);
  });

  function resizeAll() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    shaderCanvas.width = w;
    shaderCanvas.height = h;
    if (gl) gl.viewport(0, 0, w, h);

    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAll();
  window.addEventListener("resize", resizeAll);

  let entities = [];
  let shockwaves = [];

  function createCreature(presetKey, startX, startY, offsetAngle) {
    const cfg = PRESETS[presetKey];
    const nodes = [];
    for (let i = 0; i < cfg.segments; i++) {
      nodes.push({
        x: startX - Math.cos(offsetAngle) * i * cfg.spacing,
        y: startY - Math.sin(offsetAngle) * i * cfg.spacing,
        angle: offsetAngle
      });
    }
    return {
      cfg,
      nodes,
      biteCooldown: 0,
      orbitPhase: offsetAngle
    };
  }

  function spawnEntities() {
    entities = [];
    if (activeMode === "none") return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    if (activeMode === "swarm") {
      ALL_KEYS.forEach((k, idx) => {
        const ang = (idx / ALL_KEYS.length) * Math.PI * 2;
        const sx = w * 0.5 + Math.cos(ang) * Math.min(w, h) * 0.42;
        const sy = h * 0.5 + Math.sin(ang) * Math.min(w, h) * 0.42;
        entities.push(createCreature(k, sx, sy, ang));
      });
    } else {
      entities.push(createCreature(activeMode, w * 0.2, h * 0.3, 0));
    }
  }
  spawnEntities();

  function drawLightningBolt(x1, y1, x2, y2, color, branches) {
    const segments = 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (1 - Math.abs(t - 0.5) * 1.4) * 26;
      const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter;
      ctx.lineTo(nx, ny);

      if (branches && i % 3 === 0 && Math.random() > 0.45) {
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (Math.random() - 0.5) * 34, ny + (Math.random() - 0.5) * 34);
        ctx.moveTo(nx, ny);
      }
    }

    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  const boltColors = ["#38bdf8", "#a855f7", "#22c55e", "#f43f5e", "#facc15"];

  function renderFrame(now) {
    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (gl && uTimeLoc) {
      gl.uniform1f(uTimeLoc, t);
      gl.uniform2f(uResLoc, w, h);
      gl.uniform2f(uMouseLoc, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    ctx.clearRect(0, 0, w, h);

    if (lightningEnabled) {
      const arcCount = pointer.speed > 4 ? 3 : 1;
      for (let a = 0; a < arcCount; a++) {
        if (Math.random() > 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 45 + Math.random() * 95;
          const tx = pointer.x + Math.cos(ang) * dist;
          const ty = pointer.y + Math.sin(ang) * dist;
          const col = boltColors[(Math.floor(now / 90) + a) % boltColors.length];
          drawLightningBolt(pointer.x, pointer.y, tx, ty, col, true);
        }
      }
    }

    entities.forEach((ent, eIdx) => {
      const { cfg, nodes } = ent;
      const head = nodes[0];

      const dx = pointer.x - head.x;
      const dy = pointer.y - head.y;
      const dist = Math.hypot(dx, dy);

      const weave = Math.sin(t * 5 + ent.orbitPhase + eIdx) * 0.34;
      const targetAngle = Math.atan2(dy, dx) + weave * Math.min(1, dist / 140);
      const moveSpeed = Math.min(dist * cfg.speed, 12.5);

      head.angle = targetAngle;
      if (dist > 8) {
        head.x += Math.cos(targetAngle) * moveSpeed;
        head.y += Math.sin(targetAngle) * moveSpeed;
      }

      if (ent.biteCooldown > 0) ent.biteCooldown--;
      if (dist < 24 && ent.biteCooldown === 0) {
        ent.biteCooldown = 28;
        shockwaves.push({
          x: pointer.x,
          y: pointer.y,
          radius: 6,
          alpha: 0.95,
          color: cfg.primary
        });
      }

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const segAng = Math.atan2(prev.y - curr.y, prev.x - curr.x);
        const slither = Math.sin(t * 9 - i * 0.42 + eIdx) * 0.16;
        curr.angle = segAng;

        const tx = prev.x - Math.cos(segAng + slither) * cfg.spacing;
        const ty = prev.y - Math.sin(segAng + slither) * cfg.spacing;
        curr.x += (tx - curr.x) * 0.68;
        curr.y += (ty - curr.y) * 0.68;
      }

      if (lightningEnabled && dist < 135 && Math.random() > 0.55) {
        drawLightningBolt(head.x, head.y, pointer.x, pointer.y, cfg.primary, false);
      }

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = cfg.primary;
      ctx.shadowBlur = 12;

      ctx.beginPath();
      nodes.forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.strokeStyle = cfg.primary;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      const jawOpen = dist < 95 ? 0.62 + Math.sin(t * 25) * 0.28 : 0.35;
      const jawLen = cfg.clawMode ? 22 : 15;
      [-1, 1].forEach((side) => {
        const jAng = head.angle + side * jawOpen;
        const jx = head.x + Math.cos(jAng) * jawLen;
        const jy = head.y + Math.sin(jAng) * jawLen;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(jx, jy);
        ctx.strokeStyle = cfg.secondary;
        ctx.lineWidth = cfg.clawMode ? 3.0 : 2.2;
        ctx.stroke();
      });

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ratio = 1 - i / nodes.length;
        const rib = Math.max(3.5, ratio * 14);
        const perp = n.angle + Math.PI / 2;

        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(2, ratio * 5), 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? "#ffffff" : i % 2 === 0 ? cfg.primary : cfg.secondary;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(n.x + Math.cos(perp) * rib, n.y + Math.sin(perp) * rib);
        ctx.lineTo(n.x - Math.cos(perp) * rib, n.y - Math.sin(perp) * rib);
        ctx.strokeStyle = "rgba(248, 250, 252, 0.5)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        if (cfg.legEvery > 0 && i > 0 && i < nodes.length - 3 && i % cfg.legEvery === 0) {
          const swing = Math.sin(t * 14 + i * 0.85) * 0.48;
          const legLen = cfg.legLength * (0.65 + ratio * 0.5);

          [-1, 1].forEach((side) => {
            const baseAng = n.angle + side * (Math.PI / 2.2) + side * swing * 0.4;
            const kx = n.x + Math.cos(baseAng) * (legLen * 0.65);
            const ky = n.y + Math.sin(baseAng) * (legLen * 0.65) - 4;
            const tipAng = baseAng + side * 0.55 + swing;
            const tx = kx + Math.cos(tipAng) * (legLen * 0.65);
            const ty = ky + Math.sin(tipAng) * (legLen * 0.65) + 4;

            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(kx, ky);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = "rgba(248, 250, 252, 0.82)";
            ctx.lineWidth = 1.5;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(tx, ty, 2, 0, Math.PI * 2);
            ctx.fillStyle = cfg.secondary;
            ctx.fill();
          });
        }

        if (cfg.tailCurve && i === nodes.length - 1) {
          const stx = n.x - Math.cos(n.angle - 0.85) * 15;
          const sty = n.y - Math.sin(n.angle - 0.85) * 15;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(stx, sty);
          ctx.strokeStyle = cfg.secondary;
          ctx.lineWidth = 2.6;
          ctx.stroke();
        }
      }

      ctx.restore();
    });

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 2.6;
      sw.alpha -= 0.04;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    pointer.speed *= 0.85;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
})();/* =========================================================
   VERTEX ARENA - SQUARE GRID SELECTOR & 3D THEATER ENTRANCE
   ========================================================= */
(function initVertexArenaEngine() {
  if (document.getElementById("va-engine-root")) return;

  const PRESETS = {
    scorpion: {
      label: "Neon Scorpion",
      tag: "STINGER",
      segments: 26,
      spacing: 7.5,
      legEvery: 3,
      legLength: 24,
      tailCurve: true,
      clawMode: false,
      speed: 0.16,
      primary: "#38bdf8",
      secondary: "#a855f7"
    },
    centipede: {
      label: "Cyber Centipede",
      tag: "SWARM",
      segments: 38,
      spacing: 6.0,
      legEvery: 2,
      legLength: 19,
      tailCurve: false,
      clawMode: false,
      speed: 0.2,
      primary: "#22c55e",
      secondary: "#06b6d4"
    },
    wyrm: {
      label: "Solar Wyrm",
      tag: "SERPENT",
      segments: 32,
      spacing: 7.2,
      legEvery: 0,
      legLength: 0,
      tailCurve: true,
      clawMode: false,
      speed: 0.18,
      primary: "#f59e0b",
      secondary: "#ef4444"
    },
    arachnid: {
      label: "Void Arachnid",
      tag: "HUNTER",
      segments: 18,
      spacing: 7.5,
      legEvery: 3,
      legLength: 31,
      tailCurve: false,
      clawMode: true,
      speed: 0.22,
      primary: "#ec4899",
      secondary: "#8b5cf6"
    },
    viper: {
      label: "Crimson Viper",
      tag: "STRIKE",
      segments: 28,
      spacing: 6.6,
      legEvery: 0,
      legLength: 0,
      tailCurve: false,
      clawMode: false,
      speed: 0.24,
      primary: "#f43f5e",
      secondary: "#fb923c"
    },
    mantis: {
      label: "Abyssal Mantis",
      tag: "BLADE",
      segments: 20,
      spacing: 7.2,
      legEvery: 4,
      legLength: 22,
      tailCurve: false,
      clawMode: true,
      speed: 0.23,
      primary: "#10b981",
      secondary: "#a3e635"
    },
    hydra: {
      label: "Plasma Hydra",
      tag: "TITAN",
      segments: 34,
      spacing: 6.8,
      legEvery: 5,
      legLength: 16,
      tailCurve: true,
      clawMode: false,
      speed: 0.19,
      primary: "#6366f1",
      secondary: "#22d3ee"
    },
    stalker: {
      label: "Storm Stalker",
      tag: "APEX",
      segments: 24,
      spacing: 7.0,
      legEvery: 3,
      legLength: 25,
      tailCurve: true,
      clawMode: true,
      speed: 0.25,
      primary: "#facc15",
      secondary: "#38bdf8"
    }
  };

  const ALL_KEYS = Object.keys(PRESETS);
  let activeMode = "scorpion";
  let lightningEnabled = true;

  // Cinematic 3D Theater Entrance State
  const theater = {
    active: false,
    startTime: 0,
    duration: 1350,
    scale: 1,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0
  };

  const style = document.createElement("style");
  style.textContent = `
    #va-engine-root {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    #va-shader-canvas,
    #va-fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .hero-box {
      position: relative;
      z-index: 10;
      backdrop-filter: blur(14px);
      background: rgba(9, 13, 24, 0.65) !important;
      border: 1px solid rgba(56, 189, 248, 0.35) !important;
    }
    #va-sidebar-toggle {
      position: fixed;
      top: 50%;
      right: 0;
      transform: translateY(-50%);
      z-index: 99998;
      pointer-events: auto;
      background: linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95));
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.55);
      border-right: none;
      border-radius: 14px 0 0 14px;
      padding: 14px 12px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.12em;
      writing-mode: vertical-rl;
      text-orientation: mixed;
      cursor: pointer;
      box-shadow: -4px 0 28px rgba(56, 189, 248, 0.32);
      backdrop-filter: blur(12px);
      transition: padding 0.2s ease, box-shadow 0.2s ease;
    }
    #va-sidebar-toggle:hover {
      padding-right: 16px;
      box-shadow: -6px 0 34px rgba(168, 85, 247, 0.5);
    }
    #va-sidebar-panel {
      position: fixed;
      top: 50%;
      right: 16px;
      transform: translateY(-50%) translateX(130%);
      width: 276px;
      max-height: 86vh;
      overflow-y: auto;
      z-index: 99999;
      pointer-events: auto;
      background: rgba(6, 10, 20, 0.94);
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.38);
      border-radius: 20px;
      padding: 16px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 28px 65px rgba(0, 0, 0, 0.8), 0 0 36px rgba(56, 189, 248, 0.2);
      backdrop-filter: blur(16px);
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #va-sidebar-panel.open {
      transform: translateY(-50%) translateX(0);
    }
    .va-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
    }
    .va-panel-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #38bdf8;
    }
    .va-close-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      color: #cbd5e1;
      font-size: 13px;
      width: 24px;
      height: 24px;
      cursor: pointer;
    }
    .va-square-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 12px;
    }
    .va-square-card {
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.9), rgba(9, 13, 24, 0.95));
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
      color: #e2e8f0;
      position: relative;
      overflow: hidden;
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }
    .va-square-card:hover {
      transform: translateY(-2px) scale(1.02);
      border-color: var(--card-accent, #38bdf8);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5), inset 0 0 18px rgba(56, 189, 248, 0.12);
    }
    .va-square-card.active {
      border: 1.5px solid var(--card-accent, #38bdf8);
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98));
      box-shadow: 0 0 20px color-mix(in srgb, var(--card-accent, #38bdf8) 40%, transparent);
    }
    .va-card-tag {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.1em;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      color: var(--card-accent, #38bdf8);
    }
    .va-card-glyph {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .va-card-name {
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.2;
      color: #f8fafc;
    }
    .va-util-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .va-util-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #e2e8f0;
      border-radius: 10px;
      padding: 8px 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .va-util-btn.active {
      background: rgba(56, 189, 248, 0.2);
      border-color: #38bdf8;
      color: #ffffff;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "va-engine-root";
  root.innerHTML = `
    <canvas id="va-shader-canvas"></canvas>
    <canvas id="va-fx-canvas"></canvas>
  `;
  document.body.prepend(root);

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "va-sidebar-toggle";
  toggleBtn.type = "button";
  toggleBtn.textContent = "CREATURE LAB";
  document.body.appendChild(toggleBtn);

  const panel = document.createElement("aside");
  panel.id = "va-sidebar-panel";
  panel.innerHTML = `
    <div class="va-panel-head">
      <span class="va-panel-title">Select Arena Apex</span>
      <button class="va-close-btn" id="va-close-btn" type="button">x</button>
    </div>
    <div class="va-square-grid" id="va-square-grid"></div>
    <div class="va-util-row" id="va-util-row"></div>
  `;
  document.body.appendChild(panel);

  const squareGrid = document.getElementById("va-square-grid");
  const utilRow = document.getElementById("va-util-row");

  document.getElementById("va-close-btn").addEventListener("click", () => {
    panel.classList.remove("open");
  });
  toggleBtn.addEventListener("click", () => {
    panel.classList.toggle("open");
  });

  function buildSpineIconSVG(colorA, colorB, hasLegs) {
    const legsMarkup = hasLegs
      ? `<path d="M7 11 L3 8 M17 11 L21 8 M7 16 L3 19 M17 16 L21 19" stroke="${colorB}" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M8 9 Q12 6 16 9 M8 17 Q12 20 16 17" stroke="${colorB}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    return `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        ${legsMarkup}
        <path d="M12 4 C14 9, 10 15, 12 20" stroke="${colorA}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="12" cy="5" r="2.3" fill="#ffffff"/>
        <circle cx="12" cy="12" r="2" fill="${colorA}"/>
        <circle cx="12" cy="19" r="1.7" fill="${colorB}"/>
      </svg>
    `;
  }

  function triggerTheaterEntrance() {
    theater.active = true;
    theater.startTime = performance.now();
    theater.flashAlpha = 0.45;
  }

  function renderSidebar() {
    squareGrid.innerHTML = "";
    ALL_KEYS.forEach((key) => {
      const cfg = PRESETS[key];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "va-square-card" + (activeMode === key ? " active" : "");
      card.style.setProperty("--card-accent", cfg.primary);
      card.innerHTML = `
        <span class="va-card-tag">${cfg.tag}</span>
        <span class="va-card-glyph">${buildSpineIconSVG(cfg.primary, cfg.secondary, cfg.legEvery > 0)}</span>
        <span class="va-card-name">${cfg.label}</span>
      `;
      card.addEventListener("click", () => {
        activeMode = key;
        spawnEntities(true);
        triggerTheaterEntrance();
        renderSidebar();
      });
      squareGrid.appendChild(card);
    });

    utilRow.innerHTML = "";

    const swarmBtn = document.createElement("button");
    swarmBtn.type = "button";
    swarmBtn.className = "va-util-btn" + (activeMode === "swarm" ? " active" : "");
    swarmBtn.textContent = "All 8 Swarm";
    swarmBtn.addEventListener("click", () => {
      activeMode = "swarm";
      spawnEntities(true);
      triggerTheaterEntrance();
      renderSidebar();
    });

    const boltBtn = document.createElement("button");
    boltBtn.type = "button";
    boltBtn.className = "va-util-btn" + (lightningEnabled ? " active" : "");
    boltBtn.textContent = lightningEnabled ? "Lightning: ON" : "Lightning: OFF";
    boltBtn.addEventListener("click", () => {
      lightningEnabled = !lightningEnabled;
      renderSidebar();
    });

    utilRow.appendChild(swarmBtn);
    utilRow.appendChild(boltBtn);
  }
  renderSidebar();

  /* =========================================================
     1. WEBGL FRAGMENT SHADER BACKGROUND
     ========================================================= */
  const shaderCanvas = document.getElementById("va-shader-canvas");
  const gl = shaderCanvas.getContext("webgl");
  let uTimeLoc = null;
  let uResLoc = null;
  let uMouseLoc = null;

  if (gl) {
    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      uniform float u_time;
      uniform vec2 u_res;
      uniform vec2 u_mouse;

      void main() {
        vec2 p = (gl_FragCoord.xy * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        m.y = -m.y;

        float distMouse = length(p - m);
        float glow = 0.14 / (distMouse + 0.22);

        float wave1 = sin(p.x * 3.5 + u_time * 1.1) * cos(p.y * 3.5 - u_time * 0.9);
        float wave2 = sin(length(p) * 6.0 - u_time * 1.8);

        vec2 grid = abs(fract(p * 5.0 - 0.5) - 0.5) / fwidth(p * 5.0);
        float line = min(grid.x, grid.y);
        float gridMask = (1.0 - min(line, 1.0)) * 0.14;

        vec3 baseCol = vec3(0.02, 0.03, 0.07);
        vec3 cyanCol = vec3(0.05, 0.55, 0.85) * (0.18 + 0.12 * wave1);
        vec3 violetCol = vec3(0.48, 0.16, 0.82) * (0.16 + 0.12 * wave2);
        vec3 cursorEnergy = vec3(0.22, 0.74, 0.98) * glow * 0.55;

        vec3 finalCol = baseCol + cyanCol + violetCol + cursorEnergy + vec3(0.15, 0.45, 0.75) * gridMask;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (vs && fs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        uTimeLoc = gl.getUniformLocation(prog, "u_time");
        uResLoc = gl.getUniformLocation(prog, "u_res");
        uMouseLoc = gl.getUniformLocation(prog, "u_mouse");
      }
    }
  }

  /* =========================================================
     2. 2D CANVAS: COLORFUL LIGHTNING & 3D THEATER CREATURES
     ========================================================= */
  const fxCanvas = document.getElementById("va-fx-canvas");
  const ctx = fxCanvas.getContext("2d");

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    prevX: window.innerWidth * 0.5,
    prevY: window.innerHeight * 0.5,
    speed: 0
  };

  window.addEventListener("pointermove", (e) => {
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.speed = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY);
  });

  function resizeAll() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    shaderCanvas.width = w;
    shaderCanvas.height = h;
    if (gl) gl.viewport(0, 0, w, h);

    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAll();
  window.addEventListener("resize", resizeAll);

  let entities = [];
  let shockwaves = [];

  function createCreature(presetKey, startX, startY, offsetAngle) {
    const cfg = PRESETS[presetKey];
    const nodes = [];
    for (let i = 0; i < cfg.segments; i++) {
      nodes.push({
        x: startX - Math.cos(offsetAngle) * i * cfg.spacing,
        y: startY - Math.sin(offsetAngle) * i * cfg.spacing,
        angle: offsetAngle
      });
    }
    return {
      cfg,
      nodes,
      biteCooldown: 0,
      orbitPhase: offsetAngle
    };
  }

  function spawnEntities(centerDramatic) {
    entities = [];
    if (activeMode === "none") return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    if (activeMode === "swarm") {
      ALL_KEYS.forEach((k, idx) => {
        const ang = (idx / ALL_KEYS.length) * Math.PI * 2;
        const sx = w * 0.5 + Math.cos(ang) * Math.min(w, h) * 0.35;
        const sy = h * 0.5 + Math.sin(ang) * Math.min(w, h) * 0.35;
        entities.push(createCreature(k, sx, sy, ang + Math.PI));
      });
    } else {
      const sx = centerDramatic ? w * 0.45 : w * 0.25;
      const sy = centerDramatic ? h * 0.55 : h * 0.35;
      entities.push(createCreature(activeMode, sx, sy, -0.35));
    }
  }
  spawnEntities(false);

  function drawLightningBolt(x1, y1, x2, y2, color, branches) {
    const segments = 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (1 - Math.abs(t - 0.5) * 1.4) * 26;
      const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter;
      ctx.lineTo(nx, ny);

      if (branches && i % 3 === 0 && Math.random() > 0.45) {
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (Math.random() - 0.5) * 34, ny + (Math.random() - 0.5) * 34);
        ctx.moveTo(nx, ny);
      }
    }

    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  const boltColors = ["#38bdf8", "#a855f7", "#22c55e", "#f43f5e", "#facc15"];

  function updateTheaterState(now) {
    if (!theater.active) {
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
      return;
    }
    const elapsed = now - theater.startTime;
    const p = Math.min(elapsed / theater.duration, 1);

    if (p < 0.35) {
      // Surges right up to the screen lens like a 3D theater predator
      const k = p / 0.35;
      const easeOut = 1 - Math.pow(1 - k, 3);
      theater.scale = 1 + easeOut * 2.45;
      const shakeMag = (1 - k) * 14;
      theater.shakeX = (Math.random() - 0.5) * shakeMag;
      theater.shakeY = (Math.random() - 0.5) * shakeMag;
    } else {
      // Settles smoothly back onto the display plane to hunt the cursor
      const k = (p - 0.35) / 0.65;
      const easeInOut = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      theater.scale = 3.45 - easeInOut * 2.45;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }

    theater.flashAlpha = Math.max(0, 0.45 * (1 - p * 2.2));

    if (p >= 1) {
      theater.active = false;
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }
  }

  function renderFrame(now) {
    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    updateTheaterState(now);

    if (gl && uTimeLoc) {
      gl.uniform1f(uTimeLoc, t);
      gl.uniform2f(uResLoc, w, h);
      gl.uniform2f(uMouseLoc, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    ctx.clearRect(0, 0, w, h);

    if (theater.flashAlpha > 0.01 && entities.length > 0) {
      ctx.save();
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      grad.addColorStop(0, entities[0].cfg.primary);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = theater.flashAlpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    if (lightningEnabled) {
      const arcCount = pointer.speed > 4 ? 3 : 1;
      for (let a = 0; a < arcCount; a++) {
        if (Math.random() > 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 45 + Math.random() * 95;
          const tx = pointer.x + Math.cos(ang) * dist;
          const ty = pointer.y + Math.sin(ang) * dist;
          const col = boltColors[(Math.floor(now / 90) + a) % boltColors.length];
          drawLightningBolt(pointer.x, pointer.y, tx, ty, col, true);
        }
      }
    }

    entities.forEach((ent, eIdx) => {
      const { cfg, nodes } = ent;
      const head = nodes[0];

      const targetX = theater.active ? w * 0.5 : pointer.x;
      const targetY = theater.active ? h * 0.5 : pointer.y;

      const dx = targetX - head.x;
      const dy = targetY - head.y;
      const dist = Math.hypot(dx, dy);

      const weave = Math.sin(t * 5 + ent.orbitPhase + eIdx) * 0.34;
      const targetAngle = Math.atan2(dy, dx) + weave * Math.min(1, dist / 140);
      const moveSpeed = Math.min(dist * cfg.speed, theater.active ? 16 : 12.5);

      head.angle = targetAngle;
      if (dist > 8) {
        head.x += Math.cos(targetAngle) * moveSpeed;
        head.y += Math.sin(targetAngle) * moveSpeed;
      }

      if (ent.biteCooldown > 0) ent.biteCooldown--;
      if (!theater.active && dist < 24 && ent.biteCooldown === 0) {
        ent.biteCooldown = 28;
        shockwaves.push({
          x: pointer.x,
          y: pointer.y,
          radius: 6,
          alpha: 0.95,
          color: cfg.primary
        });
      }

      const dynamicSpacing = cfg.spacing * theater.scale;

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const segAng = Math.atan2(prev.y - curr.y, prev.x - curr.x);
        const slither = Math.sin(t * 9 - i * 0.42 + eIdx) * 0.16;
        curr.angle = segAng;

        const tx = prev.x - Math.cos(segAng + slither) * dynamicSpacing;
        const ty = prev.y - Math.sin(segAng + slither) * dynamicSpacing;
        curr.x += (tx - curr.x) * 0.68;
        curr.y += (ty - curr.y) * 0.68;
      }

      if (lightningEnabled && dist < 155 && Math.random() > 0.5) {
        drawLightningBolt(head.x, head.y, targetX, targetY, cfg.primary, false);
      }

      const sc = theater.scale;
      ctx.save();
      ctx.translate(theater.shakeX, theater.shakeY);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = cfg.primary;
      ctx.shadowBlur = 12 * sc;

      // Spine line
      ctx.beginPath();
      nodes.forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.strokeStyle = cfg.primary;
      ctx.lineWidth = 2.6 * sc;
      ctx.stroke();

      // Pincer / Predator jaws
      const jawOpen = theater.active || dist < 95 ? 0.68 + Math.sin(t * 26) * 0.28 : 0.35;
      const jawLen = (cfg.clawMode ? 23 : 16) * sc;
      [-1, 1].forEach((side) => {
        const jAng = head.angle + side * jawOpen;
        const jx = head.x + Math.cos(jAng) * jawLen;
        const jy = head.y + Math.sin(jAng) * jawLen;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(jx, jy);
        ctx.strokeStyle = cfg.secondary;
        ctx.lineWidth = (cfg.clawMode ? 3.2 : 2.4) * sc;
        ctx.stroke();
      });

      // Ribs, glowing joints, and articulated legs scaled with 3D theater depth
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ratio = 1 - i / nodes.length;
        const rib = Math.max(3.5, ratio * 14) * sc;
        const perp = n.angle + Math.PI / 2;

        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(2, ratio * 5) * sc, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? "#ffffff" : i % 2 === 0 ? cfg.primary : cfg.secondary;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(n.x + Math.cos(perp) * rib, n.y + Math.sin(perp) * rib);
        ctx.lineTo(n.x - Math.cos(perp) * rib, n.y - Math.sin(perp) * rib);
        ctx.strokeStyle = "rgba(248, 250, 252, 0.52)";
        ctx.lineWidth = 1.4 * sc;
        ctx.stroke();

        if (cfg.legEvery > 0 && i > 0 && i < nodes.length - 3 && i % cfg.legEvery === 0) {
          const swing = Math.sin(t * 14 + i * 0.85) * 0.48;
          const legLen = cfg.legLength * (0.65 + ratio * 0.5) * sc;

          [-1, 1].forEach((side) => {
            const baseAng = n.angle + side * (Math.PI / 2.2) + side * swing * 0.4;
            const kx = n.x + Math.cos(baseAng) * (legLen * 0.65);
            const ky = n.y + Math.sin(baseAng) * (legLen * 0.65) - 4 * sc;
            const tipAng = baseAng + side * 0.55 + swing;
            const tx = kx + Math.cos(tipAng) * (legLen * 0.65);
            const ty = ky + Math.sin(tipAng) * (legLen * 0.65) + 4 * sc;

            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(kx, ky);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = "rgba(248, 250, 252, 0.84)";
            ctx.lineWidth = 1.5 * sc;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(tx, ty, 2 * sc, 0, Math.PI * 2);
            ctx.fillStyle = cfg.secondary;
            ctx.fill();
          });
        }

        if (cfg.tailCurve && i === nodes.length - 1) {
          const stx = n.x - Math.cos(n.angle - 0.85) * 15 * sc;
          const sty = n.y - Math.sin(n.angle - 0.85) * 15 * sc;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(stx, sty);
          ctx.strokeStyle = cfg.secondary;
          ctx.lineWidth = 2.6 * sc;
          ctx.stroke();
        }
      }

      ctx.restore();
    });

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 2.6;
      sw.alpha -= 0.04;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    pointer.speed *= 0.85;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
})();/* =========================================================
   VERTEX ARENA - RUNNING HUMAN PREY, 8 SPINES & SHADERS
   ========================================================= */
(function initVertexArenaEngine() {
  if (document.getElementById("va-engine-root")) return;

  const PRESETS = {
    scorpion: {
      label: "Neon Scorpion",
      tag: "STINGER",
      segments: 26,
      spacing: 7.5,
      legEvery: 3,
      legLength: 24,
      tailCurve: true,
      clawMode: false,
      speed: 0.16,
      primary: "#38bdf8",
      secondary: "#a855f7"
    },
    centipede: {
      label: "Cyber Centipede",
      tag: "SWARM",
      segments: 38,
      spacing: 6.0,
      legEvery: 2,
      legLength: 19,
      tailCurve: false,
      clawMode: false,
      speed: 0.2,
      primary: "#22c55e",
      secondary: "#06b6d4"
    },
    wyrm: {
      label: "Solar Wyrm",
      tag: "SERPENT",
      segments: 32,
      spacing: 7.2,
      legEvery: 0,
      legLength: 0,
      tailCurve: true,
      clawMode: false,
      speed: 0.18,
      primary: "#f59e0b",
      secondary: "#ef4444"
    },
    arachnid: {
      label: "Void Arachnid",
      tag: "HUNTER",
      segments: 18,
      spacing: 7.5,
      legEvery: 3,
      legLength: 31,
      tailCurve: false,
      clawMode: true,
      speed: 0.22,
      primary: "#ec4899",
      secondary: "#8b5cf6"
    },
    viper: {
      label: "Crimson Viper",
      tag: "STRIKE",
      segments: 28,
      spacing: 6.6,
      legEvery: 0,
      legLength: 0,
      tailCurve: false,
      clawMode: false,
      speed: 0.24,
      primary: "#f43f5e",
      secondary: "#fb923c"
    },
    mantis: {
      label: "Abyssal Mantis",
      tag: "BLADE",
      segments: 20,
      spacing: 7.2,
      legEvery: 4,
      legLength: 22,
      tailCurve: false,
      clawMode: true,
      speed: 0.23,
      primary: "#10b981",
      secondary: "#a3e635"
    },
    hydra: {
      label: "Plasma Hydra",
      tag: "TITAN",
      segments: 34,
      spacing: 6.8,
      legEvery: 5,
      legLength: 16,
      tailCurve: true,
      clawMode: false,
      speed: 0.19,
      primary: "#6366f1",
      secondary: "#22d3ee"
    },
    stalker: {
      label: "Storm Stalker",
      tag: "APEX",
      segments: 24,
      spacing: 7.0,
      legEvery: 3,
      legLength: 25,
      tailCurve: true,
      clawMode: true,
      speed: 0.25,
      primary: "#facc15",
      secondary: "#38bdf8"
    }
  };

  const ALL_KEYS = Object.keys(PRESETS);
  let activeMode = "scorpion";
  let lightningEnabled = true;

  const theater = {
    active: false,
    startTime: 0,
    duration: 1350,
    scale: 1,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0
  };

  const style = document.createElement("style");
  style.textContent = `
    #va-engine-root {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    #va-shader-canvas,
    #va-fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .hero-box {
      position: relative;
      z-index: 10;
      backdrop-filter: blur(14px);
      background: rgba(9, 13, 24, 0.65) !important;
      border: 1px solid rgba(56, 189, 248, 0.35) !important;
    }
    #va-sidebar-toggle {
      position: fixed;
      top: 50%;
      right: 0;
      transform: translateY(-50%);
      z-index: 99998;
      pointer-events: auto;
      background: linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95));
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.55);
      border-right: none;
      border-radius: 14px 0 0 14px;
      padding: 14px 12px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.12em;
      writing-mode: vertical-rl;
      text-orientation: mixed;
      cursor: pointer;
      box-shadow: -4px 0 28px rgba(56, 189, 248, 0.32);
      backdrop-filter: blur(12px);
      transition: padding 0.2s ease, box-shadow 0.2s ease;
    }
    #va-sidebar-toggle:hover {
      padding-right: 16px;
      box-shadow: -6px 0 34px rgba(168, 85, 247, 0.5);
    }
    #va-sidebar-panel {
      position: fixed;
      top: 50%;
      right: 16px;
      transform: translateY(-50%) translateX(130%);
      width: 276px;
      max-height: 86vh;
      overflow-y: auto;
      z-index: 99999;
      pointer-events: auto;
      background: rgba(6, 10, 20, 0.94);
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.38);
      border-radius: 20px;
      padding: 16px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 28px 65px rgba(0, 0, 0, 0.8), 0 0 36px rgba(56, 189, 248, 0.2);
      backdrop-filter: blur(16px);
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #va-sidebar-panel.open {
      transform: translateY(-50%) translateX(0);
    }
    .va-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
    }
    .va-panel-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #38bdf8;
    }
    .va-close-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      color: #cbd5e1;
      font-size: 13px;
      width: 24px;
      height: 24px;
      cursor: pointer;
    }
    .va-square-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 12px;
    }
    .va-square-card {
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.9), rgba(9, 13, 24, 0.95));
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
      color: #e2e8f0;
      position: relative;
      overflow: hidden;
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }
    .va-square-card:hover {
      transform: translateY(-2px) scale(1.02);
      border-color: var(--card-accent, #38bdf8);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5), inset 0 0 18px rgba(56, 189, 248, 0.12);
    }
    .va-square-card.active {
      border: 1.5px solid var(--card-accent, #38bdf8);
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98));
      box-shadow: 0 0 20px color-mix(in srgb, var(--card-accent, #38bdf8) 40%, transparent);
    }
    .va-card-tag {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.1em;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      color: var(--card-accent, #38bdf8);
    }
    .va-card-glyph {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .va-card-name {
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.2;
      color: #f8fafc;
    }
    .va-util-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .va-util-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #e2e8f0;
      border-radius: 10px;
      padding: 8px 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .va-util-btn.active {
      background: rgba(56, 189, 248, 0.2);
      border-color: #38bdf8;
      color: #ffffff;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "va-engine-root";
  root.innerHTML = `
    <canvas id="va-shader-canvas"></canvas>
    <canvas id="va-fx-canvas"></canvas>
  `;
  document.body.prepend(root);

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "va-sidebar-toggle";
  toggleBtn.type = "button";
  toggleBtn.textContent = "CREATURE LAB";
  document.body.appendChild(toggleBtn);

  const panel = document.createElement("aside");
  panel.id = "va-sidebar-panel";
  panel.innerHTML = `
    <div class="va-panel-head">
      <span class="va-panel-title">Select Arena Apex</span>
      <button class="va-close-btn" id="va-close-btn" type="button">x</button>
    </div>
    <div class="va-square-grid" id="va-square-grid"></div>
    <div class="va-util-row" id="va-util-row"></div>
  `;
  document.body.appendChild(panel);

  const squareGrid = document.getElementById("va-square-grid");
  const utilRow = document.getElementById("va-util-row");

  document.getElementById("va-close-btn").addEventListener("click", () => {
    panel.classList.remove("open");
  });
  toggleBtn.addEventListener("click", () => {
    panel.classList.toggle("open");
  });

  function buildSpineIconSVG(colorA, colorB, hasLegs) {
    const legsMarkup = hasLegs
      ? `<path d="M7 11 L3 8 M17 11 L21 8 M7 16 L3 19 M17 16 L21 19" stroke="${colorB}" stroke-width="1.8" stroke-linecap="round"/>`
      : `<path d="M8 9 Q12 6 16 9 M8 17 Q12 20 16 17" stroke="${colorB}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    return `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        ${legsMarkup}
        <path d="M12 4 C14 9, 10 15, 12 20" stroke="${colorA}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="12" cy="5" r="2.3" fill="#ffffff"/>
        <circle cx="12" cy="12" r="2" fill="${colorA}"/>
        <circle cx="12" cy="19" r="1.7" fill="${colorB}"/>
      </svg>
    `;
  }

  function triggerTheaterEntrance() {
    theater.active = true;
    theater.startTime = performance.now();
    theater.flashAlpha = 0.45;
  }

  function renderSidebar() {
    squareGrid.innerHTML = "";
    ALL_KEYS.forEach((key) => {
      const cfg = PRESETS[key];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "va-square-card" + (activeMode === key ? " active" : "");
      card.style.setProperty("--card-accent", cfg.primary);
      card.innerHTML = `
        <span class="va-card-tag">${cfg.tag}</span>
        <span class="va-card-glyph">${buildSpineIconSVG(cfg.primary, cfg.secondary, cfg.legEvery > 0)}</span>
        <span class="va-card-name">${cfg.label}</span>
      `;
      card.addEventListener("click", () => {
        activeMode = key;
        spawnEntities(true);
        triggerTheaterEntrance();
        renderSidebar();
      });
      squareGrid.appendChild(card);
    });

    utilRow.innerHTML = "";

    const swarmBtn = document.createElement("button");
    swarmBtn.type = "button";
    swarmBtn.className = "va-util-btn" + (activeMode === "swarm" ? " active" : "");
    swarmBtn.textContent = "All 8 Swarm";
    swarmBtn.addEventListener("click", () => {
      activeMode = "swarm";
      spawnEntities(true);
      triggerTheaterEntrance();
      renderSidebar();
    });

    const boltBtn = document.createElement("button");
    boltBtn.type = "button";
    boltBtn.className = "va-util-btn" + (lightningEnabled ? " active" : "");
    boltBtn.textContent = lightningEnabled ? "Lightning: ON" : "Lightning: OFF";
    boltBtn.addEventListener("click", () => {
      lightningEnabled = !lightningEnabled;
      renderSidebar();
    });

    utilRow.appendChild(swarmBtn);
    utilRow.appendChild(boltBtn);
  }
  renderSidebar();

  /* =========================================================
     1. WEBGL FRAGMENT SHADER BACKGROUND
     ========================================================= */
  const shaderCanvas = document.getElementById("va-shader-canvas");
  const gl = shaderCanvas.getContext("webgl");
  let uTimeLoc = null;
  let uResLoc = null;
  let uMouseLoc = null;

  if (gl) {
    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      uniform float u_time;
      uniform vec2 u_res;
      uniform vec2 u_mouse;

      void main() {
        vec2 p = (gl_FragCoord.xy * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        m.y = -m.y;

        float distMouse = length(p - m);
        float glow = 0.14 / (distMouse + 0.22);

        float wave1 = sin(p.x * 3.5 + u_time * 1.1) * cos(p.y * 3.5 - u_time * 0.9);
        float wave2 = sin(length(p) * 6.0 - u_time * 1.8);

        vec2 grid = abs(fract(p * 5.0 - 0.5) - 0.5) / fwidth(p * 5.0);
        float line = min(grid.x, grid.y);
        float gridMask = (1.0 - min(line, 1.0)) * 0.14;

        vec3 baseCol = vec3(0.02, 0.03, 0.07);
        vec3 cyanCol = vec3(0.05, 0.55, 0.85) * (0.18 + 0.12 * wave1);
        vec3 violetCol = vec3(0.48, 0.16, 0.82) * (0.16 + 0.12 * wave2);
        vec3 cursorEnergy = vec3(0.22, 0.74, 0.98) * glow * 0.55;

        vec3 finalCol = baseCol + cyanCol + violetCol + cursorEnergy + vec3(0.15, 0.45, 0.75) * gridMask;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (vs && fs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        uTimeLoc = gl.getUniformLocation(prog, "u_time");
        uResLoc = gl.getUniformLocation(prog, "u_res");
        uMouseLoc = gl.getUniformLocation(prog, "u_mouse");
      }
    }
  }

  /* =========================================================
     2. 2D CANVAS: RUNNING HUMAN PREY, LIGHTNING & 8 SPINES
     ========================================================= */
  const fxCanvas = document.getElementById("va-fx-canvas");
  const ctx = fxCanvas.getContext("2d");

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    prevX: window.innerWidth * 0.5,
    prevY: window.innerHeight * 0.5,
    speed: 0
  };

  // Small human runner positioned directly under the cursor
  const runner = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5 + 10,
    vx: 0,
    vy: 0,
    facing: 1,
    stride: 0
  };

  window.addEventListener("pointermove", (e) => {
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.speed = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY);
  });

  function resizeAll() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    shaderCanvas.width = w;
    shaderCanvas.height = h;
    if (gl) gl.viewport(0, 0, w, h);

    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAll();
  window.addEventListener("resize", resizeAll);

  let entities = [];
  let shockwaves = [];

  function createCreature(presetKey, startX, startY, offsetAngle) {
    const cfg = PRESETS[presetKey];
    const nodes = [];
    for (let i = 0; i < cfg.segments; i++) {
      nodes.push({
        x: startX - Math.cos(offsetAngle) * i * cfg.spacing,
        y: startY - Math.sin(offsetAngle) * i * cfg.spacing,
        angle: offsetAngle
      });
    }
    return {
      cfg,
      nodes,
      biteCooldown: 0,
      orbitPhase: offsetAngle
    };
  }

  function spawnEntities(centerDramatic) {
    entities = [];
    if (activeMode === "none") return;

    const w = window.innerWidth;
    const h = window.innerHeight;

    if (activeMode === "swarm") {
      ALL_KEYS.forEach((k, idx) => {
        const ang = (idx / ALL_KEYS.length) * Math.PI * 2;
        const sx = w * 0.5 + Math.cos(ang) * Math.min(w, h) * 0.35;
        const sy = h * 0.5 + Math.sin(ang) * Math.min(w, h) * 0.35;
        entities.push(createCreature(k, sx, sy, ang + Math.PI));
      });
    } else {
      const sx = centerDramatic ? w * 0.45 : w * 0.25;
      const sy = centerDramatic ? h * 0.55 : h * 0.35;
      entities.push(createCreature(activeMode, sx, sy, -0.35));
    }
  }
  spawnEntities(false);

  function drawLightningBolt(x1, y1, x2, y2, color, branches) {
    const segments = 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (1 - Math.abs(t - 0.5) * 1.4) * 26;
      const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter;
      ctx.lineTo(nx, ny);

      if (branches && i % 3 === 0 && Math.random() > 0.45) {
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (Math.random() - 0.5) * 34, ny + (Math.random() - 0.5) * 34);
        ctx.moveTo(nx, ny);
      }
    }

    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  function updateAndDrawRunner(now) {
    const targetX = pointer.x;
    const targetY = pointer.y + 10;

    const dx = targetX - runner.x;
    const dy = targetY - runner.y;
    runner.vx = dx * 0.28;
    runner.vy = dy * 0.28;
    runner.x += runner.vx;
    runner.y += runner.vy;

    const speedMag = Math.hypot(runner.vx, runner.vy);
    if (Math.abs(runner.vx) > 0.35) {
      runner.facing = runner.vx >= 0 ? 1 : -1;
    }

    const cycleSpeed = speedMag > 0.6 ? 0.42 + Math.min(speedMag * 0.04, 0.35) : 0.14;
    runner.stride += cycleSpeed;

    const swing = Math.sin(runner.stride) * (speedMag > 0.6 ? 0.85 : 0.25);
    const bob = Math.abs(Math.cos(runner.stride)) * (speedMag > 0.6 ? 2.4 : 0.6);

    ctx.save();
    ctx.translate(runner.x, runner.y - bob);
    ctx.scale(runner.facing, 1);

    // Subtle ground shadow beneath the running human
    ctx.beginPath();
    ctx.ellipse(0, 13 + bob, 8, 2.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.fill();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;

    // Back leg
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-Math.sin(swing) * 6, 7);
    ctx.lineTo(-Math.sin(swing - 0.5) * 9, 12);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Front leg
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(Math.sin(swing) * 6, 7);
    ctx.lineTo(Math.sin(swing + 0.5) * 9, 12);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.1;
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Back arm
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(Math.sin(swing) * 5.5, 1);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Front arm
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-Math.sin(swing) * 5.5, 1);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1.9;
    ctx.stroke();

    // Head
    ctx.beginPath();
    ctx.arc(0.5, -10, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.restore();
  }

  const boltColors = ["#38bdf8", "#a855f7", "#22c55e", "#f43f5e", "#facc15"];

  function updateTheaterState(now) {
    if (!theater.active) {
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
      return;
    }
    const elapsed = now - theater.startTime;
    const p = Math.min(elapsed / theater.duration, 1);

    if (p < 0.35) {
      const k = p / 0.35;
      const easeOut = 1 - Math.pow(1 - k, 3);
      theater.scale = 1 + easeOut * 2.45;
      const shakeMag = (1 - k) * 14;
      theater.shakeX = (Math.random() - 0.5) * shakeMag;
      theater.shakeY = (Math.random() - 0.5) * shakeMag;
    } else {
      const k = (p - 0.35) / 0.65;
      const easeInOut = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      theater.scale = 3.45 - easeInOut * 2.45;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }

    theater.flashAlpha = Math.max(0, 0.45 * (1 - p * 2.2));

    if (p >= 1) {
      theater.active = false;
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }
  }

  function renderFrame(now) {
    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    updateTheaterState(now);

    if (gl && uTimeLoc) {
      gl.uniform1f(uTimeLoc, t);
      gl.uniform2f(uResLoc, w, h);
      gl.uniform2f(uMouseLoc, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    ctx.clearRect(0, 0, w, h);

    if (theater.flashAlpha > 0.01 && entities.length > 0) {
      ctx.save();
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      grad.addColorStop(0, entities[0].cfg.primary);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = theater.flashAlpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    if (lightningEnabled) {
      const arcCount = pointer.speed > 4 ? 3 : 1;
      for (let a = 0; a < arcCount; a++) {
        if (Math.random() > 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 45 + Math.random() * 95;
          const tx = runner.x + Math.cos(ang) * dist;
          const ty = runner.y + Math.sin(ang) * dist;
          const col = boltColors[(Math.floor(now / 90) + a) % boltColors.length];
          drawLightningBolt(runner.x, runner.y, tx, ty, col, true);
        }
      }
    }

    // Creatures chase the running human positioned directly under the cursor
    entities.forEach((ent, eIdx) => {
      const { cfg, nodes } = ent;
      const head = nodes[0];

      const targetX = theater.active ? w * 0.5 : runner.x;
      const targetY = theater.active ? h * 0.5 : runner.y;

      const dx = targetX - head.x;
      const dy = targetY - head.y;
      const dist = Math.hypot(dx, dy);

      const weave = Math.sin(t * 5 + ent.orbitPhase + eIdx) * 0.34;
      const targetAngle = Math.atan2(dy, dx) + weave * Math.min(1, dist / 140);
      const moveSpeed = Math.min(dist * cfg.speed, theater.active ? 16 : 12.5);

      head.angle = targetAngle;
      if (dist > 8) {
        head.x += Math.cos(targetAngle) * moveSpeed;
        head.y += Math.sin(targetAngle) * moveSpeed;
      }

      if (ent.biteCooldown > 0) ent.biteCooldown--;
      if (!theater.active && dist < 22 && ent.biteCooldown === 0) {
        ent.biteCooldown = 28;
        shockwaves.push({
          x: runner.x,
          y: runner.y,
          radius: 6,
          alpha: 0.95,
          color: cfg.primary
        });
      }

      const dynamicSpacing = cfg.spacing * theater.scale;

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const segAng = Math.atan2(prev.y - curr.y, prev.x - curr.x);
        const slither = Math.sin(t * 9 - i * 0.42 + eIdx) * 0.16;
        curr.angle = segAng;

        const tx = prev.x - Math.cos(segAng + slither) * dynamicSpacing;
        const ty = prev.y - Math.sin(segAng + slither) * dynamicSpacing;
        curr.x += (tx - curr.x) * 0.68;
        curr.y += (ty - curr.y) * 0.68;
      }

      if (lightningEnabled && dist < 155 && Math.random() > 0.5) {
        drawLightningBolt(head.x, head.y, targetX, targetY, cfg.primary, false);
      }

      const sc = theater.scale;
      ctx.save();
      ctx.translate(theater.shakeX, theater.shakeY);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowColor = cfg.primary;
      ctx.shadowBlur = 12 * sc;

      ctx.beginPath();
      nodes.forEach((n, idx) => {
        if (idx === 0) ctx.moveTo(n.x, n.y);
        else ctx.lineTo(n.x, n.y);
      });
      ctx.strokeStyle = cfg.primary;
      ctx.lineWidth = 2.6 * sc;
      ctx.stroke();

      const jawOpen = theater.active || dist < 95 ? 0.68 + Math.sin(t * 26) * 0.28 : 0.35;
      const jawLen = (cfg.clawMode ? 23 : 16) * sc;
      [-1, 1].forEach((side) => {
        const jAng = head.angle + side * jawOpen;
        const jx = head.x + Math.cos(jAng) * jawLen;
        const jy = head.y + Math.sin(jAng) * jawLen;
        ctx.beginPath();
        ctx.moveTo(head.x, head.y);
        ctx.lineTo(jx, jy);
        ctx.strokeStyle = cfg.secondary;
        ctx.lineWidth = (cfg.clawMode ? 3.2 : 2.4) * sc;
        ctx.stroke();
      });

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ratio = 1 - i / nodes.length;
        const rib = Math.max(3.5, ratio * 14) * sc;
        const perp = n.angle + Math.PI / 2;

        ctx.beginPath();
        ctx.arc(n.x, n.y, Math.max(2, ratio * 5) * sc, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? "#ffffff" : i % 2 === 0 ? cfg.primary : cfg.secondary;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(n.x + Math.cos(perp) * rib, n.y + Math.sin(perp) * rib);
        ctx.lineTo(n.x - Math.cos(perp) * rib, n.y - Math.sin(perp) * rib);
        ctx.strokeStyle = "rgba(248, 250, 252, 0.52)";
        ctx.lineWidth = 1.4 * sc;
        ctx.stroke();

        if (cfg.legEvery > 0 && i > 0 && i < nodes.length - 3 && i % cfg.legEvery === 0) {
          const swing = Math.sin(t * 14 + i * 0.85) * 0.48;
          const legLen = cfg.legLength * (0.65 + ratio * 0.5) * sc;

          [-1, 1].forEach((side) => {
            const baseAng = n.angle + side * (Math.PI / 2.2) + side * swing * 0.4;
            const kx = n.x + Math.cos(baseAng) * (legLen * 0.65);
            const ky = n.y + Math.sin(baseAng) * (legLen * 0.65) - 4 * sc;
            const tipAng = baseAng + side * 0.55 + swing;
            const tx = kx + Math.cos(tipAng) * (legLen * 0.65);
            const ty = ky + Math.sin(tipAng) * (legLen * 0.65) + 4 * sc;

            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(kx, ky);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = "rgba(248, 250, 252, 0.84)";
            ctx.lineWidth = 1.5 * sc;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(tx, ty, 2 * sc, 0, Math.PI * 2);
            ctx.fillStyle = cfg.secondary;
            ctx.fill();
          });
        }

        if (cfg.tailCurve && i === nodes.length - 1) {
          const stx = n.x - Math.cos(n.angle - 0.85) * 15 * sc;
          const sty = n.y - Math.sin(n.angle - 0.85) * 15 * sc;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(stx, sty);
          ctx.strokeStyle = cfg.secondary;
          ctx.lineWidth = 2.6 * sc;
          ctx.stroke();
        }
      }

      ctx.restore();
    });

    // Draw the running human on top so the chase reads clearly
    updateAndDrawRunner(now);

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 2.6;
      sw.alpha -= 0.04;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    pointer.speed *= 0.85;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
})();
/* =========================================================
   VERTEX ARENA - GROWING LONG SNAKE CREATURES & SHADERS
   ========================================================= */
(function initVertexArenaEngine() {
  if (document.getElementById("va-engine-root")) return;

  const SNAKES = {
    viper: {
      label: "Neon Viper",
      tag: "LONG",
      baseSegments: 32,
      maxSegments: 85,
      spacing: 6.4,
      speed: 0.22,
      primary: "#38bdf8",
      secondary: "#a855f7"
    },
    wyrm: {
      label: "Solar Wyrm",
      tag: "DRAKE",
      baseSegments: 38,
      maxSegments: 92,
      spacing: 6.8,
      speed: 0.19,
      primary: "#f59e0b",
      secondary: "#ef4444"
    },
    cobra: {
      label: "Venom Cobra",
      tag: "HOOD",
      baseSegments: 30,
      maxSegments: 80,
      spacing: 6.2,
      speed: 0.21,
      primary: "#22c55e",
      secondary: "#06b6d4"
    },
    basilisk: {
      label: "Void Basilisk",
      tag: "SERPENT",
      baseSegments: 42,
      maxSegments: 96,
      spacing: 6.5,
      speed: 0.2,
      primary: "#ec4899",
      secondary: "#8b5cf6"
    },
    python: {
      label: "Crimson Python",
      tag: "COIL",
      baseSegments: 40,
      maxSegments: 90,
      spacing: 7.0,
      speed: 0.18,
      primary: "#f43f5e",
      secondary: "#fb923c"
    },
    boa: {
      label: "Emerald Boa",
      tag: "SLITHER",
      baseSegments: 34,
      maxSegments: 86,
      spacing: 6.6,
      speed: 0.21,
      primary: "#10b981",
      secondary: "#a3e635"
    },
    hydra: {
      label: "Plasma Hydra",
      tag: "ARC",
      baseSegments: 36,
      maxSegments: 88,
      spacing: 6.4,
      speed: 0.2,
      primary: "#6366f1",
      secondary: "#22d3ee"
    },
    drake: {
      label: "Storm Drake",
      tag: "APEX",
      baseSegments: 44,
      maxSegments: 100,
      spacing: 6.5,
      speed: 0.24,
      primary: "#facc15",
      secondary: "#38bdf8"
    }
  };

  const ALL_KEYS = Object.keys(SNAKES);
  let activeMode = "viper";
  let lightningEnabled = true;

  let survivalScore = 0;
  let scoreAccumulator = 0;
  let growthAccumulator = 0;
  let lastFrameTime = performance.now();

  const theater = {
    active: false,
    startTime: 0,
    duration: 1200,
    scale: 1,
    shakeX: 0,
    shakeY: 0,
    flashAlpha: 0
  };

  const style = document.createElement("style");
  style.textContent = `
    #va-engine-root {
      position: fixed;
      inset: 0;
      z-index: 1;
      pointer-events: none;
      overflow: hidden;
    }
    #va-shader-canvas,
    #va-fx-canvas {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      display: block;
    }
    .hero-box {
      position: fixed !important;
      top: 16px !important;
      left: 16px !important;
      transform: scale(0.72) !important;
      transform-origin: top left !important;
      z-index: 10 !important;
      backdrop-filter: blur(12px);
      background: rgba(9, 13, 24, 0.72) !important;
      border: 1px solid rgba(56, 189, 248, 0.35) !important;
    }
    #va-score-hud {
      position: fixed;
      top: 16px;
      left: 50%;
      transform: translateX(-50%);
      z-index: 99997;
      pointer-events: none;
      background: rgba(7, 11, 22, 0.86);
      border: 1px solid rgba(56, 189, 248, 0.45);
      border-radius: 999px;
      padding: 8px 22px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.55), 0 0 20px rgba(56, 189, 248, 0.2);
      backdrop-filter: blur(12px);
    }
    #va-score-label {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.14em;
      color: #94a3b8;
    }
    #va-score-value {
      font-size: 18px;
      font-weight: 900;
      letter-spacing: 0.06em;
      color: #38bdf8;
      font-variant-numeric: tabular-nums;
    }
    #va-sidebar-toggle {
      position: fixed;
      top: 50%;
      right: 0;
      transform: translateY(-50%);
      z-index: 99998;
      pointer-events: auto;
      background: linear-gradient(160deg, rgba(15, 23, 42, 0.95), rgba(30, 27, 75, 0.95));
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.55);
      border-right: none;
      border-radius: 14px 0 0 14px;
      padding: 14px 12px;
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 0.12em;
      writing-mode: vertical-rl;
      text-orientation: mixed;
      cursor: pointer;
      box-shadow: -4px 0 28px rgba(56, 189, 248, 0.32);
      backdrop-filter: blur(12px);
      transition: padding 0.2s ease, box-shadow 0.2s ease;
    }
    #va-sidebar-toggle:hover {
      padding-right: 16px;
      box-shadow: -6px 0 34px rgba(168, 85, 247, 0.5);
    }
    #va-sidebar-panel {
      position: fixed;
      top: 50%;
      right: 16px;
      transform: translateY(-50%) translateX(130%);
      width: 276px;
      max-height: 86vh;
      overflow-y: auto;
      z-index: 99999;
      pointer-events: auto;
      background: rgba(6, 10, 20, 0.94);
      color: #f8fafc;
      border: 1px solid rgba(56, 189, 248, 0.38);
      border-radius: 20px;
      padding: 16px;
      font-family: system-ui, -apple-system, sans-serif;
      box-shadow: 0 28px 65px rgba(0, 0, 0, 0.8), 0 0 36px rgba(56, 189, 248, 0.2);
      backdrop-filter: blur(16px);
      transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }
    #va-sidebar-panel.open {
      transform: translateY(-50%) translateX(0);
    }
    .va-panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.09);
    }
    .va-panel-title {
      font-size: 11px;
      font-weight: 800;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #38bdf8;
    }
    .va-close-btn {
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px;
      color: #cbd5e1;
      font-size: 13px;
      width: 24px;
      height: 24px;
      cursor: pointer;
    }
    .va-square-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 10px;
      margin-bottom: 12px;
    }
    .va-square-card {
      aspect-ratio: 1 / 1;
      border-radius: 14px;
      background: linear-gradient(145deg, rgba(15, 23, 42, 0.9), rgba(9, 13, 24, 0.95));
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 10px;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      text-align: center;
      color: #e2e8f0;
      position: relative;
      overflow: hidden;
      transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
    }
    .va-square-card:hover {
      transform: translateY(-2px) scale(1.02);
      border-color: var(--card-accent, #38bdf8);
      box-shadow: 0 8px 22px rgba(0, 0, 0, 0.5), inset 0 0 18px rgba(56, 189, 248, 0.12);
    }
    .va-square-card.active {
      border: 1.5px solid var(--card-accent, #38bdf8);
      background: linear-gradient(145deg, rgba(30, 41, 59, 0.95), rgba(15, 23, 42, 0.98));
      box-shadow: 0 0 20px color-mix(in srgb, var(--card-accent, #38bdf8) 40%, transparent);
    }
    .va-card-tag {
      font-size: 9px;
      font-weight: 700;
      letter-spacing: 0.1em;
      padding: 2px 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      color: var(--card-accent, #38bdf8);
    }
    .va-card-glyph {
      width: 34px;
      height: 34px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.08);
    }
    .va-card-name {
      font-size: 11.5px;
      font-weight: 700;
      line-height: 1.2;
      color: #f8fafc;
    }
    .va-util-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
    }
    .va-util-btn {
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #e2e8f0;
      border-radius: 10px;
      padding: 8px 6px;
      font-size: 11px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.15s ease;
    }
    .va-util-btn.active {
      background: rgba(56, 189, 248, 0.2);
      border-color: #38bdf8;
      color: #ffffff;
    }
  `;
  document.head.appendChild(style);

  const root = document.createElement("div");
  root.id = "va-engine-root";
  root.innerHTML = `
    <canvas id="va-shader-canvas"></canvas>
    <canvas id="va-fx-canvas"></canvas>
  `;
  document.body.prepend(root);

  const scoreHud = document.createElement("div");
  scoreHud.id = "va-score-hud";
  scoreHud.innerHTML = `
    <span id="va-score-label">SURVIVAL SCORE</span>
    <span id="va-score-value">0</span>
  `;
  document.body.appendChild(scoreHud);
  const scoreValueEl = document.getElementById("va-score-value");

  const toggleBtn = document.createElement("button");
  toggleBtn.id = "va-sidebar-toggle";
  toggleBtn.type = "button";
  toggleBtn.textContent = "CREATURE LAB";
  document.body.appendChild(toggleBtn);

  const panel = document.createElement("aside");
  panel.id = "va-sidebar-panel";
  panel.innerHTML = `
    <div class="va-panel-head">
      <span class="va-panel-title">Select Long Snake</span>
      <button class="va-close-btn" id="va-close-btn" type="button">x</button>
    </div>
    <div class="va-square-grid" id="va-square-grid"></div>
    <div class="va-util-row" id="va-util-row"></div>
  `;
  document.body.appendChild(panel);

  const squareGrid = document.getElementById("va-square-grid");
  const utilRow = document.getElementById("va-util-row");

  document.getElementById("va-close-btn").addEventListener("click", () => {
    panel.classList.remove("open");
  });
  toggleBtn.addEventListener("click", () => {
    panel.classList.toggle("open");
  });

  function buildSnakeIconSVG(colorA, colorB) {
    return `
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M12 3 C17 6, 7 10, 14 14 C19 17, 6 19, 12 22" stroke="${colorA}" stroke-width="2.4" stroke-linecap="round" fill="none"/>
        <circle cx="12" cy="3.5" r="2.4" fill="#ffffff"/>
        <circle cx="12" cy="21.5" r="1.8" fill="${colorB}"/>
      </svg>
    `;
  }

  function triggerTheaterEntrance() {
    theater.active = true;
    theater.startTime = performance.now();
    theater.flashAlpha = 0.42;
  }

  function renderSidebar() {
    squareGrid.innerHTML = "";
    ALL_KEYS.forEach((key) => {
      const cfg = SNAKES[key];
      const card = document.createElement("button");
      card.type = "button";
      card.className = "va-square-card" + (activeMode === key ? " active" : "");
      card.style.setProperty("--card-accent", cfg.primary);
      card.innerHTML = `
        <span class="va-card-tag">${cfg.tag}</span>
        <span class="va-card-glyph">${buildSnakeIconSVG(cfg.primary, cfg.secondary)}</span>
        <span class="va-card-name">${cfg.label}</span>
      `;
      card.addEventListener("click", () => {
        activeMode = key;
        spawnSnakes(true);
        triggerTheaterEntrance();
        renderSidebar();
      });
      squareGrid.appendChild(card);
    });

    utilRow.innerHTML = "";

    const swarmBtn = document.createElement("button");
    swarmBtn.type = "button";
    swarmBtn.className = "va-util-btn" + (activeMode === "swarm" ? " active" : "");
    swarmBtn.textContent = "All 8 Snakes";
    swarmBtn.addEventListener("click", () => {
      activeMode = "swarm";
      spawnSnakes(true);
      triggerTheaterEntrance();
      renderSidebar();
    });

    const boltBtn = document.createElement("button");
    boltBtn.type = "button";
    boltBtn.className = "va-util-btn" + (lightningEnabled ? " active" : "");
    boltBtn.textContent = lightningEnabled ? "Lightning: ON" : "Lightning: OFF";
    boltBtn.addEventListener("click", () => {
      lightningEnabled = !lightningEnabled;
      renderSidebar();
    });

    utilRow.appendChild(swarmBtn);
    utilRow.appendChild(boltBtn);
  }
  renderSidebar();

  /* =========================================================
     1. WEBGL FRAGMENT SHADER BACKGROUND
     ========================================================= */
  const shaderCanvas = document.getElementById("va-shader-canvas");
  const gl = shaderCanvas.getContext("webgl");
  let uTimeLoc = null;
  let uResLoc = null;
  let uMouseLoc = null;

  if (gl) {
    const vsSource = `
      attribute vec2 a_pos;
      void main() {
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;
    const fsSource = `
      precision mediump float;
      uniform float u_time;
      uniform vec2 u_res;
      uniform vec2 u_mouse;

      void main() {
        vec2 p = (gl_FragCoord.xy * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        vec2 m = (u_mouse * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        m.y = -m.y;

        float distMouse = length(p - m);
        float glow = 0.14 / (distMouse + 0.22);

        float wave1 = sin(p.x * 3.5 + u_time * 1.1) * cos(p.y * 3.5 - u_time * 0.9);
        float wave2 = sin(length(p) * 6.0 - u_time * 1.8);

        vec2 grid = abs(fract(p * 5.0 - 0.5) - 0.5) / fwidth(p * 5.0);
        float line = min(grid.x, grid.y);
        float gridMask = (1.0 - min(line, 1.0)) * 0.14;

        vec3 baseCol = vec3(0.02, 0.03, 0.07);
        vec3 cyanCol = vec3(0.05, 0.55, 0.85) * (0.18 + 0.12 * wave1);
        vec3 violetCol = vec3(0.48, 0.16, 0.82) * (0.16 + 0.12 * wave2);
        vec3 cursorEnergy = vec3(0.22, 0.74, 0.98) * glow * 0.55;

        vec3 finalCol = baseCol + cyanCol + violetCol + cursorEnergy + vec3(0.15, 0.45, 0.75) * gridMask;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `;

    function compileShader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (vs && fs) {
      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        gl.useProgram(prog);
        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
          gl.STATIC_DRAW
        );
        const posLoc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
        uTimeLoc = gl.getUniformLocation(prog, "u_time");
        uResLoc = gl.getUniformLocation(prog, "u_res");
        uMouseLoc = gl.getUniformLocation(prog, "u_mouse");
      }
    }
  }

  /* =========================================================
     2. 2D CANVAS: GROWING LONG SNAKES, RUNNER & LIGHTNING
     ========================================================= */
  const fxCanvas = document.getElementById("va-fx-canvas");
  const ctx = fxCanvas.getContext("2d");

  const pointer = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5,
    prevX: window.innerWidth * 0.5,
    prevY: window.innerHeight * 0.5,
    speed: 0
  };

  const runner = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5 + 10,
    vx: 0,
    vy: 0,
    facing: 1,
    stride: 0
  };

  window.addEventListener("pointermove", (e) => {
    pointer.prevX = pointer.x;
    pointer.prevY = pointer.y;
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.speed = Math.hypot(pointer.x - pointer.prevX, pointer.y - pointer.prevY);
  });

  function resizeAll() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    shaderCanvas.width = w;
    shaderCanvas.height = h;
    if (gl) gl.viewport(0, 0, w, h);

    fxCanvas.width = Math.floor(w * dpr);
    fxCanvas.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeAll();
  window.addEventListener("resize", resizeAll);

  let snakes = [];
  let shockwaves = [];

  function createSnake(snakeKey, startX, startY, offsetAngle) {
    const cfg = SNAKES[snakeKey];
    const nodes = [];
    for (let i = 0; i < cfg.baseSegments; i++) {
      nodes.push({
        x: startX - Math.cos(offsetAngle) * i * cfg.spacing,
        y: startY - Math.sin(offsetAngle) * i * cfg.spacing,
        angle: offsetAngle
      });
    }
    return {
      cfg,
      nodes,
      biteCooldown: 0,
      orbitPhase: offsetAngle
    };
  }

  function growAllSnakesGradually() {
    snakes.forEach((sn) => {
      if (sn.nodes.length < sn.cfg.maxSegments) {
        const tail = sn.nodes[sn.nodes.length - 1];
        sn.nodes.push({
          x: tail.x - Math.cos(tail.angle) * sn.cfg.spacing,
          y: tail.y - Math.sin(tail.angle) * sn.cfg.spacing,
          angle: tail.angle
        });
      }
    });
  }

  function spawnSnakes(centerDramatic) {
    snakes = [];
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (activeMode === "swarm") {
      ALL_KEYS.forEach((k, idx) => {
        const ang = (idx / ALL_KEYS.length) * Math.PI * 2;
        const sx = w * 0.5 + Math.cos(ang) * Math.min(w, h) * 0.36;
        const sy = h * 0.5 + Math.sin(ang) * Math.min(w, h) * 0.36;
        snakes.push(createSnake(k, sx, sy, ang + Math.PI));
      });
    } else {
      const sx = centerDramatic ? w * 0.5 : w * 0.25;
      const sy = centerDramatic ? h * 0.5 : h * 0.35;
      snakes.push(createSnake(activeMode, sx, sy, -0.35));
    }
  }
  spawnSnakes(false);

  function drawLightningBolt(x1, y1, x2, y2, color, branches) {
    const segments = 10;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x1, y1);

    for (let i = 1; i < segments; i++) {
      const t = i / segments;
      const jitter = (1 - Math.abs(t - 0.5) * 1.4) * 26;
      const nx = x1 + (x2 - x1) * t + (Math.random() - 0.5) * jitter;
      const ny = y1 + (y2 - y1) * t + (Math.random() - 0.5) * jitter;
      ctx.lineTo(nx, ny);

      if (branches && i % 3 === 0 && Math.random() > 0.45) {
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (Math.random() - 0.5) * 34, ny + (Math.random() - 0.5) * 34);
        ctx.moveTo(nx, ny);
      }
    }

    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.stroke();
    ctx.restore();
  }

  function updateAndDrawRunner() {
    const targetX = pointer.x;
    const targetY = pointer.y + 10;

    const dx = targetX - runner.x;
    const dy = targetY - runner.y;
    runner.vx = dx * 0.28;
    runner.vy = dy * 0.28;
    runner.x += runner.vx;
    runner.y += runner.vy;

    const speedMag = Math.hypot(runner.vx, runner.vy);
    if (Math.abs(runner.vx) > 0.35) {
      runner.facing = runner.vx >= 0 ? 1 : -1;
    }

    const cycleSpeed = speedMag > 0.6 ? 0.42 + Math.min(speedMag * 0.04, 0.35) : 0.14;
    runner.stride += cycleSpeed;

    const swing = Math.sin(runner.stride) * (speedMag > 0.6 ? 0.85 : 0.25);
    const bob = Math.abs(Math.cos(runner.stride)) * (speedMag > 0.6 ? 2.4 : 0.6);

    ctx.save();
    ctx.translate(runner.x, runner.y - bob);
    ctx.scale(runner.facing, 1);

    ctx.beginPath();
    ctx.ellipse(0, 13 + bob, 8, 2.6, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.48)";
    ctx.fill();

    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-Math.sin(swing) * 6, 7);
    ctx.lineTo(-Math.sin(swing - 0.5) * 9, 12);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(Math.sin(swing) * 6, 7);
    ctx.lineTo(Math.sin(swing + 0.5) * 9, 12);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 2.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(0, 2);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(Math.sin(swing) * 5.5, 1);
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-Math.sin(swing) * 5.5, 1);
    ctx.strokeStyle = "#f8fafc";
    ctx.lineWidth = 1.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0.5, -10, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.restore();
  }

  function drawLongSnake(sn, t, sc, distToTarget) {
    const { cfg, nodes } = sn;
    const head = nodes[0];

    ctx.save();
    ctx.translate(theater.shakeX, theater.shakeY);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = cfg.primary;
    ctx.shadowBlur = 12 * sc;

    // Long tapering serpent body
    ctx.beginPath();
    nodes.forEach((n, idx) => {
      if (idx === 0) ctx.moveTo(n.x, n.y);
      else ctx.lineTo(n.x, n.y);
    });
    ctx.strokeStyle = cfg.primary;
    ctx.lineWidth = 3.2 * sc;
    ctx.stroke();

    // Flicking forked tongue / fangs near prey
    const strikeOpen = distToTarget < 105 ? 0.55 + Math.sin(t * 24) * 0.25 : 0.25;
    [-1, 1].forEach((side) => {
      const ang = head.angle + side * strikeOpen;
      ctx.beginPath();
      ctx.moveTo(head.x, head.y);
      ctx.lineTo(head.x + Math.cos(ang) * 14 * sc, head.y + Math.sin(ang) * 14 * sc);
      ctx.strokeStyle = cfg.secondary;
      ctx.lineWidth = 2 * sc;
      ctx.stroke();
    });

    // Scales / vertebrae along the full elongated body
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      const ratio = 1 - i / nodes.length;
      const radius = Math.max(1.8, ratio * 5.2) * sc;

      ctx.beginPath();
      ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = i === 0 ? "#ffffff" : i % 2 === 0 ? cfg.primary : cfg.secondary;
      ctx.fill();

      if (i > 0 && i % 4 === 0) {
        const perp = n.angle + Math.PI / 2;
        const fin = Math.max(3, ratio * 11) * sc;
        ctx.beginPath();
        ctx.moveTo(n.x + Math.cos(perp) * fin, n.y + Math.sin(perp) * fin);
        ctx.lineTo(n.x - Math.cos(perp) * fin, n.y - Math.sin(perp) * fin);
        ctx.strokeStyle = "rgba(248, 250, 252, 0.35)";
        ctx.lineWidth = 1.2 * sc;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  const boltColors = ["#38bdf8", "#a855f7", "#22c55e", "#f43f5e", "#facc15"];

  function updateTheaterState(now) {
    if (!theater.active) {
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
      return;
    }
    const elapsed = now - theater.startTime;
    const p = Math.min(elapsed / theater.duration, 1);

    if (p < 0.35) {
      const k = p / 0.35;
      const easeOut = 1 - Math.pow(1 - k, 3);
      theater.scale = 1 + easeOut * 2.2;
      const shakeMag = (1 - k) * 12;
      theater.shakeX = (Math.random() - 0.5) * shakeMag;
      theater.shakeY = (Math.random() - 0.5) * shakeMag;
    } else {
      const k = (p - 0.35) / 0.65;
      const easeInOut = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      theater.scale = 3.2 - easeInOut * 2.2;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }

    theater.flashAlpha = Math.max(0, 0.42 * (1 - p * 2.2));

    if (p >= 1) {
      theater.active = false;
      theater.scale = 1;
      theater.shakeX = 0;
      theater.shakeY = 0;
    }
  }

  function renderFrame(now) {
    const dt = Math.min((now - lastFrameTime) * 0.001, 0.1);
    lastFrameTime = now;

    // Medium survival score rate (~2.85 pts/sec)
    scoreAccumulator += dt * 2.85;
    if (scoreAccumulator >= 1) {
      const inc = Math.floor(scoreAccumulator);
      survivalScore += inc;
      scoreAccumulator -= inc;
      scoreValueEl.textContent = String(survivalScore);
    }

    // Gradual length growth: add 1 segment every ~0.9 seconds up to maxSegments
    growthAccumulator += dt * 1.1;
    if (growthAccumulator >= 1) {
      growthAccumulator -= 1;
      growAllSnakesGradually();
    }

    const t = now * 0.001;
    const w = window.innerWidth;
    const h = window.innerHeight;

    updateTheaterState(now);

    if (gl && uTimeLoc) {
      gl.uniform1f(uTimeLoc, t);
      gl.uniform2f(uResLoc, w, h);
      gl.uniform2f(uMouseLoc, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    ctx.clearRect(0, 0, w, h);

    if (theater.flashAlpha > 0.01 && snakes.length > 0) {
      ctx.save();
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      grad.addColorStop(0, snakes[0].cfg.primary);
      grad.addColorStop(1, "transparent");
      ctx.globalAlpha = theater.flashAlpha;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    if (lightningEnabled) {
      const arcCount = pointer.speed > 4 ? 3 : 1;
      for (let a = 0; a < arcCount; a++) {
        if (Math.random() > 0.35) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 45 + Math.random() * 95;
          const tx = runner.x + Math.cos(ang) * dist;
          const ty = runner.y + Math.sin(ang) * dist;
          const col = boltColors[(Math.floor(now / 90) + a) % boltColors.length];
          drawLightningBolt(runner.x, runner.y, tx, ty, col, true);
        }
      }
    }

    snakes.forEach((sn, sIdx) => {
      const { cfg, nodes } = sn;
      const head = nodes[0];

      const targetX = theater.active ? w * 0.5 : runner.x;
      const targetY = theater.active ? h * 0.5 : runner.y;

      const dx = targetX - head.x;
      const dy = targetY - head.y;
      const dist = Math.hypot(dx, dy);

      const weave = Math.sin(t * 5 + sn.orbitPhase + sIdx) * 0.34;
      const targetAngle = Math.atan2(dy, dx) + weave * Math.min(1, dist / 140);
      const moveSpeed = Math.min(dist * cfg.speed, theater.active ? 16 : 12.5);

      head.angle = targetAngle;
      if (dist > 8) {
        head.x += Math.cos(targetAngle) * moveSpeed;
        head.y += Math.sin(targetAngle) * moveSpeed;
      }

      if (sn.biteCooldown > 0) sn.biteCooldown--;
      if (!theater.active && dist < 22 && sn.biteCooldown === 0) {
        sn.biteCooldown = 28;
        shockwaves.push({
          x: runner.x,
          y: runner.y,
          radius: 6,
          alpha: 0.95,
          color: cfg.primary
        });
      }

      const dynamicSpacing = cfg.spacing * theater.scale;

      for (let i = 1; i < nodes.length; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const segAng = Math.atan2(prev.y - curr.y, prev.x - curr.x);
        const slither = Math.sin(t * 9 - i * 0.36 + sIdx) * 0.18;
        curr.angle = segAng;

        const tx = prev.x - Math.cos(segAng + slither) * dynamicSpacing;
        const ty = prev.y - Math.sin(segAng + slither) * dynamicSpacing;
        curr.x += (tx - curr.x) * 0.68;
        curr.y += (ty - curr.y) * 0.68;
      }

      if (lightningEnabled && dist < 155 && Math.random() > 0.5) {
        drawLightningBolt(head.x, head.y, targetX, targetY, cfg.primary, false);
      }

      drawLongSnake(sn, t, theater.scale, dist);
    });

    updateAndDrawRunner();

    for (let i = shockwaves.length - 1; i >= 0; i--) {
      const sw = shockwaves[i];
      sw.radius += 2.6;
      sw.alpha -= 0.04;
      if (sw.alpha <= 0) {
        shockwaves.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
      ctx.strokeStyle = sw.color;
      ctx.globalAlpha = sw.alpha;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    pointer.speed *= 0.85;
    requestAnimationFrame(renderFrame);
  }

  requestAnimationFrame(renderFrame);
})();
/* =========================================================
   VERTEX ARENA - APPEND ADDON: RED DOTS, GROWTH & SCORE SYNC
   ========================================================= */
(function appendVertexArenaAddon() {
  if (window.__VA_APPEND_ADDON_LOADED__) return;
  window.__VA_APPEND_ADDON_LOADED__ = true;

  const addonState = {
    score: 0,
    dots: 0,
    dotsList: [],
    maxDots: 16,
    lastTick: performance.now(),
    scoreCarry: 0
  };

  function ensureHud() {
    let hud = document.getElementById("va-addon-hud");
    if (!hud) {
      hud = document.createElement("div");
      hud.id = "va-addon-hud";
      hud.style.cssText = [
        "position:fixed",
        "top:14px",
        "left:50%",
        "transform:translateX(-50%)",
        "z-index:99999",
        "pointer-events:none",
        "background:rgba(7,11,22,0.92)",
        "border:1px solid rgba(56,189,248,0.6)",
        "border-radius:999px",
        "padding:8px 20px",
        "display:flex",
        "align-items:center",
        "gap:14px",
        "font-family:system-ui,-apple-system,sans-serif",
        "box-shadow:0 10px 28px rgba(0,0,0,0.65),0 0 20px rgba(56,189,248,0.28)",
        "backdrop-filter:blur(10px)"
      ].join(";");

      hud.innerHTML = [
        '<div style="display:flex;align-items:center;gap:6px;">',
        '<span style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#94a3b8;">SCORE</span>',
        '<span id="va-addon-score-val" style="font-size:16px;font-weight:900;color:#38bdf8;font-variant-numeric:tabular-nums;">0</span>',
        "</div>",
        '<div style="width:1px;height:16px;background:rgba(148,163,184,0.3);"></div>',
        '<div style="display:flex;align-items:center;gap:6px;">',
        '<span style="font-size:10px;font-weight:800;letter-spacing:0.12em;color:#94a3b8;">RED DOTS</span>',
        '<span id="va-addon-dots-val" style="font-size:16px;font-weight:900;color:#ff2a55;font-variant-numeric:tabular-nums;">0</span>',
        "</div>"
      ].join("");

      document.body.appendChild(hud);
    }

    const mainScore = document.getElementById("va-score-value");
    const mainDots = document.getElementById("va-dots-value");
    const addonScore = document.getElementById("va-addon-score-val");
    const addonDots = document.getElementById("va-addon-dots-val");

    const parsedMainScore = mainScore ? parseInt(mainScore.textContent, 10) || 0 : 0;
    const parsedMainDots = mainDots ? parseInt(mainDots.textContent, 10) || 0 : 0;

    if (parsedMainScore > addonState.score) addonState.score = parsedMainScore;
    if (parsedMainDots > addonState.dots) addonState.dots = parsedMainDots;

    if (addonScore) addonScore.textContent = String(addonState.score);
    if (addonDots) addonDots.textContent = String(addonState.dots);
  }

  function createOverlayCanvas() {
    let c = document.getElementById("va-addon-dots-canvas");
    if (!c) {
      c = document.createElement("canvas");
      c.id = "va-addon-dots-canvas";
      c.style.cssText = [
        "position:fixed",
        "inset:0",
        "width:100%",
        "height:100%",
        "z-index:99990",
        "pointer-events:none"
      ].join(";");
      document.body.appendChild(c);
    }
    return c;
  }

  const overlayCanvas = createOverlayCanvas();
  const octx = overlayCanvas.getContext("2d");

  const pointerPos = {
    x: window.innerWidth * 0.5,
    y: window.innerHeight * 0.5
  };

  window.addEventListener(
    "pointermove",
    (e) => {
      pointerPos.x = e.clientX;
      pointerPos.y = e.clientY;
    },
    { passive: true }
  );

  function resizeOverlay() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    overlayCanvas.width = Math.floor(w * dpr);
    overlayCanvas.height = Math.floor(h * dpr);
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeOverlay();
  window.addEventListener("resize", resizeOverlay);

  function spawnDot() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    return {
      x: 50 + Math.random() * Math.max(80, w - 100),
      y: 70 + Math.random() * Math.max(80, h - 120),
      r: 6.5,
      phase: Math.random() * Math.PI * 2
    };
  }

  while (addonState.dotsList.length < addonState.maxDots) {
    addonState.dotsList.push(spawnDot());
  }

  function tickAddon(now) {
    const dt = Math.min((now - addonState.lastTick) * 0.001, 0.1);
    addonState.lastTick = now;

    // Medium survival score progression (~2.85 pts/sec)
    addonState.scoreCarry += dt * 2.85;
    if (addonState.scoreCarry >= 1) {
      const gained = Math.floor(addonState.scoreCarry);
      addonState.score += gained;
      addonState.scoreCarry -= gained;
    }

    const w = window.innerWidth;
    const h = window.innerHeight;
    const t = now * 0.001;

    octx.clearRect(0, 0, w, h);

    for (let i = addonState.dotsList.length - 1; i >= 0; i--) {
      const d = addonState.dotsList[i];
      const dist = Math.hypot(pointerPos.x - d.x, pointerPos.y - d.y);

      if (dist < 22) {
        addonState.dots += 1;
        addonState.score += 5;
        addonState.dotsList[i] = spawnDot();
        continue;
      }

      const pulse = 1 + Math.sin(t * 6 + d.phase) * 0.22;
      octx.save();
      octx.shadowColor = "#ff2a55";
      octx.shadowBlur = 14;
      octx.beginPath();
      octx.arc(d.x, d.y, d.r * pulse, 0, Math.PI * 2);
      octx.fillStyle = "#ff2a55";
      octx.fill();

      octx.beginPath();
      octx.arc(d.x, d.y, d.r * pulse * 0.42, 0, Math.PI * 2);
      octx.fillStyle = "#ffe4ea";
      octx.fill();
      octx.restore();
    }

    ensureHud();
    requestAnimationFrame(tickAddon);
  }

  requestAnimationFrame(tickAddon);
})();
