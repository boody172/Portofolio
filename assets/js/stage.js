/* The opening stage. One picture or film, cut by a section line:
   on one side the finished frame, on the other the same frame redrawn live
   as an ink drawing (edge detection in a WebGL shader). */
window.createStage = function ({ stage, img, canvas, range, scenes, rtl }) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
  let index = -1, dir = rtl ? 1 : -1, visible = true, frame = 0, dirty = true, token = 0;
  let split = 0, draw = still ? 1 : 0, tweens = [], source = null, video = null;
  const REST = 0.58;

  const VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}";
  const FRAG = `precision mediump float;
  varying vec2 v;uniform sampler2D t;uniform vec2 cover,res;uniform float split,side,draw,unit;
  const vec3 PAPER=vec3(.910,.925,.918),INK=vec3(.078,.129,.122);
  vec2 uv(vec2 p){p=(p-.5)*cover+.5;return vec2(p.x,1.-p.y);}
  float L(vec2 o){return dot(texture2D(t,uv(v+o*unit/res)).rgb,vec3(.3,.59,.11));}
  void main(){
    float x=side>0.?v.x:1.-v.x;
    if(x<split){gl_FragColor=vec4(texture2D(t,uv(v)).rgb,1.);return;}
    float a=L(vec2(-1.,1.)),b=L(vec2(0.,1.)),c=L(vec2(1.,1.)),d=L(vec2(-1.,0.)),e=L(vec2(1.,0.)),
          f=L(vec2(-1.,-1.)),g=L(vec2(0.,-1.)),h=L(vec2(1.,-1.)),m=L(vec2(0.));
    float gx=c+2.*e+h-a-2.*d-f,gy=a+2.*b+c-f-2.*g-h;
    float edge=sqrt(gx*gx+gy*gy)/(.35+m);
    float lim=mix(3.,.34,draw);
    float line=smoothstep(lim,lim+.75,edge);
    vec2 q=v*res/unit;
    float hatch=smoothstep(.55,.95,abs(fract((q.x+q.y)/6.)*2.-1.))*smoothstep(.30,.08,m)*.42*smoothstep(.5,1.,draw);
    gl_FragColor=vec4(mix(PAPER,INK,clamp(line*.9+hatch,0.,.92)),1.);
  }`;

  let U = null, tex = null;
  if (gl) {
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      U = {};
      for (const n of ["cover", "res", "split", "side", "draw", "unit"]) U[n] = gl.getUniformLocation(prog, n);
      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [k, x] of [["WRAP_S", "CLAMP_TO_EDGE"], ["WRAP_T", "CLAMP_TO_EDGE"], ["MIN_FILTER", "LINEAR"], ["MAG_FILTER", "LINEAR"]])
        gl.texParameteri(gl.TEXTURE_2D, gl["TEXTURE_" + k], gl[x]);
    }
  }
  canvas.addEventListener("webglcontextlost", () => { U = null; stage.classList.remove("is-live"); });

  function resize() {
    const k = Math.min(devicePixelRatio || 1, 2) * Math.min(1, 1600 / Math.max(1, stage.clientWidth * Math.min(devicePixelRatio || 1, 2)));
    canvas.width = Math.round(stage.clientWidth * k);
    canvas.height = Math.round(stage.clientHeight * k);
    dirty = true; tick();
  }
  function setSplit(x) {
    split = Math.max(0, Math.min(1, x));
    stage.style.setProperty("--x", (dir < 0 ? split : 1 - split) * 100 + "%");
    range.value = Math.round((dir < 0 ? split : 1 - split) * 100);
    dirty = true; tick();
  }
  const ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
  function tween(from, to, ms, wait, set) {
    if (still) { set(to); return Promise.resolve(); }
    return new Promise((done) => { tweens.push({ from, to, ms, set, done, t0: performance.now() + wait }); tick(); });
  }
  function paint() {
    if (!U || !source) return;
    const live = source === video;
    const w = live ? video.videoWidth : source.naturalWidth, h = live ? video.videoHeight : source.naturalHeight;
    if (!w) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    if (live || source !== paint.last) { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, source); paint.last = source; }
    const cr = canvas.width / canvas.height, sr = w / h;
    gl.uniform2f(U.cover, Math.min(1, cr / sr), Math.min(1, sr / cr));
    gl.uniform2f(U.res, canvas.width, canvas.height);
    gl.uniform1f(U.unit, Math.max(1, canvas.width / stage.clientWidth));
    gl.uniform1f(U.split, split); gl.uniform1f(U.side, dir < 0 ? 1 : -1); gl.uniform1f(U.draw, draw);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    stage.classList.add("is-live");
  }
  function tick() { if (!frame) frame = requestAnimationFrame(loop); }
  function loop(now) {
    frame = 0;
    for (const w of [...tweens]) {
      const k = Math.min(1, Math.max(0, (now - w.t0) / w.ms));
      w.set(w.from + (w.to - w.from) * ease(k));
      if (k === 1) { tweens.splice(tweens.indexOf(w), 1); w.done(); }
    }
    if (visible) paint();
    dirty = false;
    if (visible && (tweens.length || dirty || (video && !video.paused))) tick();
  }

  async function show(i) {
    if (i === index) return;
    const mine = ++token, first = index < 0, s = scenes[i];
    index = i; tweens = [];
    if (!first) await tween(split, 0, 420, 0, setSplit);
    if (mine !== token) return;
    if (video) { video.pause(); video.removeAttribute("src"); video.load(); video = null; }
    const pic = new Image();
    pic.src = s.image;
    try { await pic.decode(); } catch (_) {}
    if (mine !== token) return;
    img.src = s.image;
    source = pic; draw = still ? 1 : 0; dirty = true; tick();
    if (s.video && !still) {
      const v = document.createElement("video");
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto"; v.src = s.video;
      v.addEventListener("playing", () => { if (mine === token) { video = v; source = v; tick(); } else v.pause(); }, { once: true });
      if (visible) v.play().catch(() => {});
      show.pending = v;
    } else show.pending = null;
    await tween(0, 1, 1100, 0, (x) => { draw = x; dirty = true; });
    if (mine === token) tween(0, REST, 1300, 150, setSplit);
  }

  // drag anywhere on the picture, or use the arrow keys through the hidden slider
  const at = (e) => { const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width; tweens = tweens.filter((w) => w.set !== setSplit); setSplit(dir < 0 ? x : 1 - x); };
  let held = false;
  stage.addEventListener("pointerdown", (e) => { if (e.button) return; held = true; stage.setPointerCapture(e.pointerId); if (e.pointerType === "mouse") at(e); });
  stage.addEventListener("pointermove", (e) => held && at(e));
  for (const n of ["pointerup", "pointercancel"]) stage.addEventListener(n, () => (held = false));
  range.addEventListener("input", () => { tweens = tweens.filter((w) => w.set !== setSplit); setSplit(dir < 0 ? range.value / 100 : 1 - range.value / 100); });

  new ResizeObserver(resize).observe(stage);
  const wake = (on) => {
    visible = on;
    const v = video || show.pending;
    if (v) on ? v.play().catch(() => {}) : v.pause();
    if (on) tick();
  };
  let inView = true;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; wake(inView && !document.hidden); }).observe(stage);
  document.addEventListener("visibilitychange", () => wake(inView && !document.hidden));

  return { show, get index() { return index; }, setDirection(isRtl) { dir = isRtl ? 1 : -1; setSplit(split); } };
};
