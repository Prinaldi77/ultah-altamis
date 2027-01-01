/* =========================================================
   Kinetic 3D Photo Deck (WebGL2 with Full Mipmap Chain)
   9 cards: 5 real Altamis photos + 4 editorial Level 5 posters
   Scroll formations: Spiral -> 3D Drum -> Carousel -> Stack
   ========================================================= */

(function () {
  "use strict";

  const track = document.getElementById("kinetic-track");
  const sticky = document.getElementById("kinetic-sticky");
  const cv = document.getElementById("deck-gl");
  const numEl = document.getElementById("deck-stage-num");
  const titleEl = document.getElementById("deck-stage-title");
  const subEl = document.getElementById("deck-stage-sub");
  const marqueeEl = document.getElementById("deck-marquee");
  const progressFill = document.getElementById("deck-progress-fill");

  if (!track || !sticky || !cv) return;

  const PAPER = [245 / 255, 242 / 255, 237 / 255];
  const TAU = Math.PI * 2;
  const N = 42;

  const STAGES = [
    {
      at: 0.0,
      num: "01 / 04",
      title: "Sembilan momen & poster pilihan.",
      sub: "Scroll perlahan untuk melihat formasi kartu berubah.",
    },
    {
      at: 0.27,
      num: "02 / 04",
      title: "Petualangan kecil, cerita besar.",
      sub: "Dari kebun teh sampai belanja bareng adik Anin.",
    },
    {
      at: 0.54,
      num: "03 / 04",
      title: "Resmi naik ke Level 5.",
      sub: "01 Januari 2022 sampai 01 Januari 2027.",
    },
    {
      at: 0.8,
      num: "04 / 04",
      title: "Lanjut ke album & permainan.",
      sub: "Ada misi pecahkan balon dan tiup lima lilin di bawah.",
    },
  ];

  const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const seg = (p, a, b) => clamp((p - a) / (b - a));
  const ease = (x) => x * x * x * (x * (x * 6 - 15) + 10);
  const mod = (a, n) => ((a % n) + n) % n;
  const rnd = (i) => {
    const x = Math.sin(i * 127.1 + 11.7) * 43758.5453;
    return x - Math.floor(x);
  };
  const qm = (a, b) => [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2],
  ];
  const qx = (a) => [Math.sin(a / 2), 0, 0, Math.cos(a / 2)];
  const qy = (a) => [0, Math.sin(a / 2), 0, Math.cos(a / 2)];
  const qz = (a) => [0, 0, Math.sin(a / 2), Math.cos(a / 2)];
  const rot = (q, x, y, z) => {
    const [a, b, c, w] = q;
    const u = 2 * (b * z - c * y);
    const v = 2 * (c * x - a * z);
    const t = 2 * (a * y - b * x);
    return [x + w * u + b * t - c * v, y + w * v + c * u - a * t, z + w * t + a * v - b * u];
  };
  const Q0 = qz(0);
  const card = (x, y, z, q, s, o) => ({ x, y, z, q, s, k: 0, a: 1, d: 0, ...o });
  const gone = (x, y) => card(x, y, -3, Q0, 0.3, { a: 0 });

  // ---------- 4 Editorial Posters (strict Cobalt / Yellow / Ink / Red palette) ----------
  function drawPosterLevel5(g, W, H) {
    g.fillStyle = "#1d4ed8";
    g.fillRect(0, 0, W, H);

    g.fillStyle = "#f5f2ed";
    g.textAlign = "left";
    g.font = "700 42px 'Inter Tight', sans-serif";
    g.fillText("ALTAMIS · EDISI 05", 52, 86);

    g.fillStyle = "#f5b800";
    g.textAlign = "center";
    g.font = "800 580px 'Inter Tight', sans-serif";
    g.fillText("5", W / 2, 720);

    g.fillStyle = "#f5f2ed";
    g.textAlign = "left";
    g.font = "700 58px 'Inter Tight', sans-serif";
    g.fillText("Level 5", 52, 930);
    g.textAlign = "right";
    g.font = "400 italic 54px 'Instrument Serif', Georgia, serif";
    g.fillText("unlocked.", W - 52, 930);
  }

  function drawPosterDate(g, W, H) {
    g.fillStyle = "#f5b800";
    g.fillRect(0, 0, W, H);

    g.fillStyle = "#18181b";
    g.textAlign = "left";
    g.font = "800 180px 'Inter Tight', sans-serif";
    g.fillText("01", 48, 220);
    g.fillText("JAN", 48, 390);

    g.fillStyle = "#1d4ed8";
    g.fillRect(48, 460, W - 96, 18);

    g.fillStyle = "#18181b";
    g.font = "800 220px 'Inter Tight', sans-serif";
    g.fillText("2022", 48, 690);

    g.fillStyle = "#e53935";
    g.beginPath();
    g.arc(W - 140, 845, 76, 0, TAU);
    g.fill();

    g.fillStyle = "#18181b";
    g.font = "600 34px 'Inter Tight', sans-serif";
    g.fillText("HARI KELAHIRAN", 48, 860);
  }

  function drawPosterAltamis(g, W, H) {
    g.fillStyle = "#18181b";
    g.fillRect(0, 0, W, H);

    // Minimal blocky stepped silhouette inspired by tea hills + Roblox blocks
    g.fillStyle = "#1d4ed8";
    g.fillRect(0, 560, W, 464);
    g.fillStyle = "#f5b800";
    g.fillRect(510, 120, 160, 160);

    g.fillStyle = "#f5f2ed";
    for (let i = 0; i < 6; i++) {
      g.fillRect(i * 128, 560 + (i % 2) * 32, 128, 12);
    }

    g.fillStyle = "#f5f2ed";
    g.textAlign = "left";
    g.font = "400 italic 138px 'Instrument Serif', Georgia, serif";
    g.fillText("Altamis", 48, 380);
    g.font = "700 44px 'Inter Tight', sans-serif";
    g.fillText("Rahsya Alfarizky", 52, 465);

    g.fillStyle = "#f5f2ed";
    g.font = "600 34px 'Inter Tight', sans-serif";
    g.fillText("Dari Om Prinaldi · 2027", 52, 935);
  }

  function drawPosterBirthday(g, W, H) {
    g.fillStyle = "#e53935";
    g.fillRect(0, 0, W, H);

    g.fillStyle = "#f5f2ed";
    g.textAlign = "center";
    g.font = "800 132px 'Inter Tight', sans-serif";
    g.fillText("HAPPY", W / 2, 230);
    g.font = "400 italic 158px 'Instrument Serif', Georgia, serif";
    g.fillText("Birthday", W / 2, 390);

    // Minimalist geometric candle + cake block
    g.fillStyle = "#f5f2ed";
    g.fillRect(194, 620, 380, 180);
    g.fillStyle = "#1d4ed8";
    g.fillRect(194, 675, 380, 125);
    g.fillStyle = "#f5b800";
    g.fillRect(366, 490, 36, 130);
    g.beginPath();
    g.ellipse(384, 460, 22, 34, 0, 0, TAU);
    g.fill();

    g.fillStyle = "#f5f2ed";
    g.font = "700 38px 'Inter Tight', sans-serif";
    g.fillText("MAKE A WISH · 01.01", W / 2, 920);
  }

  const ITEMS = [
    { src: "assets/images/kebun-teh-lompat.jpg" },
    { draw: drawPosterLevel5 },
    { src: "assets/images/troli-bareng-anin.jpg" },
    { draw: drawPosterDate },
    { src: "assets/images/kue-roblox-5.jpg" },
    { draw: drawPosterAltamis },
    { src: "assets/images/kebun-teh-pose.jpg" },
    { draw: drawPosterBirthday },
    { src: "assets/images/kebun-teh-pose-2.jpg" },
  ];

  // ---------- Formations ----------
  let small = false;

  const FORM = {
    spiral(i, t) {
      if (i > 25) return gone(0, 0);
      const f = mod(i / 26 + t * 0.016, 1);
      const a = f * TAU * 2.1 + t * 0.07;
      const R = mix(1.3, small ? 4.2 : 6.2, Math.pow(f, 1.15));
      const fl = Math.sin(f * 16 + i * 0.35);
      return card(
        Math.cos(a) * R * (small ? 0.72 : 1.0),
        Math.sin(a) * R * 0.65 - 0.1,
        fl * 0.55 - 0.4,
        qm(qz(a + 1.1 + rnd(i)), qm(qx(fl * 0.5), qy(Math.cos(f * 12 + i) * 0.48))),
        (small ? 1.55 : 2.0) * mix(0.76, 1.14, f),
        { a: seg(f, 0, 0.06) * seg(1 - f, 0, 0.06), k: fl * 0.16 }
      );
    },
    drum(i, t, p) {
      const n = 27;
      if (i >= n) return gone(0, 0);
      const T = qx(0.36);
      const a = (i / n) * TAU + t * 0.24 + p * 3.0;
      const R = small ? 2.1 : 3.25;
      const v = rot(T, Math.sin(a) * R, 0, Math.cos(a) * R);
      return card(v[0], v[1] - 0.2, v[2] - 0.8, qm(T, qy(a)), small ? 2.25 : 2.9, { k: 0.14 });
    },
    carousel(i, t, p) {
      const n = 12;
      if (i >= n) return gone(0, 0);
      const a = (i / n) * TAU - t * 0.34 + p * 2.2;
      const R = small ? 2.5 : 4.25;
      const T = qm(qz(-0.04), qx(0.22));
      const v = rot(T, Math.sin(a) * R, 0, Math.cos(a) * R);
      return card(v[0], v[1] - 0.15, v[2] - 1.0, qm(T, qy(a)), small ? 2.4 : 3.15, { k: 0.42 });
    },
    stack(i, t) {
      const n = 9;
      if (i >= n) return gone(0, 0);
      const f = i / (n - 1);
      return card(
        mix(-0.8, 1.05, f) * (small ? 0.68 : 1.0),
        0.15 + f * 0.12 + Math.sin(t * 1.4 + i) * 0.035,
        mix(-1.0, 1.0, f),
        qm(qz(mix(0.16, -0.14, f)), qy(-0.32)),
        small ? 3.2 : 4.25
      );
    },
  };

  function lerpCard(a, b, e) {
    const q = b.q;
    let s = 0;
    for (let i = 0; i < 4; i++) s += a.q[i] * q[i];
    const g = s < 0 ? -1 : 1;
    const o = [0, 1, 2, 3].map((i) => mix(a.q[i], q[i] * g, e));
    const n = Math.hypot(...o) || 1;
    const m = Math.sin(e * Math.PI);
    return {
      x: mix(a.x, b.x, e),
      y: mix(a.y, b.y, e),
      z: mix(a.z, b.z, e) + m * 0.75,
      q: o.map((v) => v / n),
      s: mix(a.s, b.s, e),
      k: mix(a.k, b.k, e) + m * 0.26,
      a: mix(a.a, b.a, e),
      d: mix(a.d, b.d, e),
    };
  }

  // ---------- WebGL2 Setup ----------
  const gl = cv.getContext("webgl2", {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
  });

  if (!gl) {
    titleEl.textContent = "Scroll untuk melihat album foto.";
    subEl.textContent = "Perangkat ini menampilkan mode album statis.";
    return;
  }

  function compileProgram(vsSrc, fsSrc) {
    const p = gl.createProgram();
    [
      [gl.VERTEX_SHADER, vsSrc],
      [gl.FRAGMENT_SHADER, fsSrc],
    ].forEach(([type, src]) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, "#version 300 es\nprecision highp float;\nprecision highp sampler2DArray;\n" + src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(sh));
      }
      gl.attachShader(p, sh);
    });
    gl.linkProgram(p);
    const u = {};
    for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
      const name = gl.getActiveUniform(p, i).name;
      u[name] = gl.getUniformLocation(p, name);
    }
    return { p, u };
  }

  const PC = compileProgram(
    `layout(location=0)in vec2 g;
     layout(location=1)in vec4 A;
     layout(location=2)in vec4 q;
     layout(location=3)in vec4 B;
     layout(location=4)in vec2 C;
     uniform float asp;
     out vec2 uv;
     out vec4 v;
     out float sh;
     vec3 rt(vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
     void main(){
       uv=vec2(g.x+.5,.5-g.y);
       float s=A.w,x=g.x*s*.75,k=B.x/s*1.8;
       vec3 p=vec3(x,g.y*s,0.);
       vec3 n=vec3(0.,0.,1.);
       if(abs(k)>.001){p.x=sin(k*x)/k;p.z=-(1.-cos(k*x))/k;n=vec3(sin(k*x),0.,cos(k*x));}
       p=rt(p)+A.xyz;
       n=rt(n);
       sh=mix(.82,1.,smoothstep(0.,.78,abs(n.z)+max(n.y,0.)*.25));
       v=vec4(C.x,B.y,0.,0.);
       float w=(15.-p.z)/15.;
       gl_Position=vec4(p.x/(5.*asp),p.y/5.,0.,w);
     }`,
    `in vec2 uv;
     in vec4 v;
     in float sh;
     uniform sampler2DArray T;
     uniform vec3 bg;
     out vec4 o;
     void main(){
       if(v.y<.004)discard;
       float L=floor(v.x+.5);
       vec2 edge=smoothstep(vec2(0.),vec2(.022),uv)*smoothstep(vec2(0.),vec2(.022),1.-uv);
       vec3 tex=texture(T,vec3(uv,L)).rgb*sh;
       float m=edge.x*edge.y;
       o=vec4(mix(bg,tex,m),m)*v.y;
     }`
  );

  const gx = 16;
  const gy = 12;
  const vs = [];
  const ix = [];
  for (let y = 0; y <= gy; y++) {
    for (let x = 0; x <= gx; x++) {
      vs.push(x / gx - 0.5, y / gy - 0.5);
    }
  }
  for (let y = 0; y < gy; y++) {
    for (let x = 0; x < gx; x++) {
      const a = y * (gx + 1) + x;
      ix.push(a, a + 1, a + gx + 1, a + 1, a + gx + 2, a + gx + 1);
    }
  }

  const STR = 14;
  const data = new Float32Array(N * STR);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const vb = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vb);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vs), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const eb = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, eb);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);

  const ibuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
  gl.bufferData(gl.ARRAY_BUFFER, data.byteLength, gl.DYNAMIC_DRAW);
  [
    [1, 4, 0],
    [2, 4, 16],
    [3, 4, 32],
    [4, 2, 48],
  ].forEach(([loc, count, offset]) => {
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, count, gl.FLOAT, false, STR * 4, offset);
    gl.vertexAttribDivisor(loc, 1);
  });

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let vw = 1;
  let vh = 1;
  let dpr = 1;
  let ready = false;
  let inView = true;
  let currentStageIdx = -1;
  let t0 = performance.now() / 1000;
  let smoothP = 0;

  function resize() {
    const rect = sticky.getBoundingClientRect();
    vw = Math.max(rect.width || window.innerWidth, 260);
    vh = Math.max(rect.height || window.innerHeight, 360);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(vw * dpr);
    cv.height = Math.round(vh * dpr);
    small = vw <= 760;
    const tRect = track.getBoundingClientRect();
    inView = tRect.bottom > -200 && tRect.top < window.innerHeight + 200;
  }

  function getScrollProgress() {
    const rect = track.getBoundingClientRect();
    const total = Math.max(1, track.offsetHeight - vh);
    return clamp(-rect.top / total, 0, 1);
  }

  function updateOverlay(p) {
    progressFill.style.width = `${p * 100}%`;

    let idx = 0;
    for (let i = 0; i < STAGES.length; i++) {
      if (p >= STAGES[i].at) idx = i;
    }
    if (idx !== currentStageIdx) {
      currentStageIdx = idx;
      numEl.textContent = STAGES[idx].num;
      titleEl.textContent = STAGES[idx].title;
      subEl.textContent = STAGES[idx].sub;
    }

    const mp = seg(p, 0.72, 1.0);
    if (mp > 0 && mp < 1) {
      marqueeEl.style.opacity = String(Math.sin(mp * Math.PI) * 0.92);
      const tx = mix(vw * 0.85, -marqueeEl.offsetWidth * 0.65, mp);
      marqueeEl.style.transform = `translateX(${tx}px)`;
    } else {
      marqueeEl.style.opacity = "0";
    }
  }

  function render() {
    requestAnimationFrame(render);
    if (!ready || !inView) return;

    const now = performance.now() / 1000;
    const t = now - t0;
    const targetP = getScrollProgress();
    smoothP += (targetP - smoothP) * 0.14;
    updateOverlay(smoothP);

    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    let fromFn = FORM.spiral;
    let toFn = FORM.drum;
    let blend = 0;

    if (smoothP < 0.28) {
      fromFn = FORM.spiral;
      toFn = FORM.drum;
      blend = ease(seg(smoothP, 0.16, 0.28));
    } else if (smoothP < 0.56) {
      fromFn = FORM.drum;
      toFn = FORM.carousel;
      blend = ease(seg(smoothP, 0.44, 0.56));
    } else {
      fromFn = FORM.carousel;
      toFn = FORM.stack;
      blend = ease(seg(smoothP, 0.72, 0.86));
    }

    const list = [];
    for (let i = 0; i < N; i++) {
      const a = fromFn(i, t, smoothP);
      const b = toFn(i, t, smoothP);
      const c = blend <= 0 ? a : blend >= 1 ? b : lerpCard(a, b, blend);
      c.l = i % 9;
      if (c.a > 0.01 && c.s > 0.02) list.push(c);
    }

    list.sort((a, b) => a.z - b.z);
    if (!list.length) return;

    list.forEach((c, i) => {
      data.set([c.x, c.y, c.z, c.s, ...c.q, c.k, c.a, 0, 0, c.l, 0], i * STR);
    });

    gl.useProgram(PC.p);
    gl.uniform1f(PC.u.asp, vw / vh);
    gl.uniform3fv(PC.u.bg, PAPER);
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, ibuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, list.length * STR);
    gl.drawElementsInstanced(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0, list.length);
  }

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries.some((e) => e.isIntersecting);
    },
    { rootMargin: "200px 0px" }
  );
  io.observe(track);

  window.addEventListener("resize", resize);

  async function boot() {
    resize();
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1800))]);
    }

    const PWD = 768;
    const PH = 1024;
    const LEVELS = 11; // full mipmap pyramid for sharp WebGL2 downsampling
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, tex);
    gl.texStorage3D(gl.TEXTURE_2D_ARRAY, LEVELS, gl.RGBA8, PWD, PH, 9);

    for (let i = 0; i < 9; i++) {
      const c = document.createElement("canvas");
      c.width = PWD;
      c.height = PH;
      const g = c.getContext("2d");
      const item = ITEMS[i];

      if (item.draw) {
        item.draw(g, PWD, PH);
      } else {
        const img = new Image();
        img.src = item.src;
        await img.decode().catch(() => {});
        if (img.naturalWidth > 0) {
          const ir = img.naturalWidth / img.naturalHeight;
          const tr = PWD / PH;
          let sx = 0;
          let sy = 0;
          let sw = img.naturalWidth;
          let sh = img.naturalHeight;
          if (ir > tr) {
            sw = img.naturalHeight * tr;
            sx = (img.naturalWidth - sw) / 2;
          } else {
            sh = img.naturalWidth / tr;
            sy = (img.naturalHeight - sh) * 0.35;
          }
          g.drawImage(img, sx, sy, sw, sh, 0, 0, PWD, PH);
        } else {
          drawPosterLevel5(g, PWD, PH);
        }
      }

      gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, PWD, PH, 1, gl.RGBA, gl.UNSIGNED_BYTE, c);
    }

    gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    if (aniso) {
      const maxAniso = gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT);
      gl.texParameterf(gl.TEXTURE_2D_ARRAY, aniso.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, maxAniso));
    }

    t0 = performance.now() / 1000;
    ready = true;
    requestAnimationFrame(render);
  }

  window.KineticDeck = { resize };
  boot();
})();
