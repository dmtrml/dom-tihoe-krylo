/* 3D-сцена дома из house.js и draw.js. Модельные координаты: x вдоль, y поперёк, z вверх (м).
   В three.js: X = x, Y = z, Z = -y. Работает с обычным рендером на странице и с трассировкой лучей в render.html. */
const Scene3D = ((H, D) => {
  function build(THREE, v, o = {}) {
    if (THREE.ColorManagement) { if ('legacyMode' in THREE.ColorManagement) THREE.ColorManagement.legacyMode = false; }
    const t = H.WALL.mo, L = v.L, W = H.W, Z = D.Z, zr = D.ridge(v, t), tn = D.tan(v), m = W / 2, e = m + t, ze = Z.eave - Z.over * tn;
    const rx = D.roofX(v, t), tx = -t - v.terrace.d, root = new THREE.Group(), bins = {};
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();

    /* ---- материалы ---- */
    const sRGB = tx => { if ('colorSpace' in tx) tx.colorSpace = 'srgb'; else tx.encoding = THREE.sRGBEncoding; return tx; };
    const tex = (w, h, mw, mh, draw) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      const x = sRGB(new THREE.CanvasTexture(c)); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1 / mw, 1 / mh); x.anisotropy = 8; return x;
    };
    const planks = (base, n, seam, vert, spread = 9) => (g, w, h) => {
      const [r0, g0, b0] = base, step = (vert ? w : h) / n;
      for (let i = 0; i < n; i++) {
        const k = rr(-spread, spread); g.fillStyle = `rgb(${r0 + k},${g0 + k * .9},${b0 + k * .7})`;
        vert ? g.fillRect(i * step, 0, step + 1, h) : g.fillRect(0, i * step, w, step + 1);
        for (let j = 0; j < 46; j++) { const a = rr(.02, .1); g.strokeStyle = rnd() > .45 ? `rgba(70,40,15,${a})` : `rgba(255,235,200,${a})`; g.lineWidth = rr(.6, 2.4); g.beginPath(); const q = i * step + rr(2, step - 2), d = rr(-5, 5); if (vert) { g.moveTo(q, 0); g.bezierCurveTo(q + d, h * .3, q - d, h * .7, q, h); } else { g.moveTo(0, q); g.bezierCurveTo(w * .3, q + d, w * .7, q - d, w, q); } g.stroke(); }
        g.fillStyle = seam; vert ? g.fillRect(i * step, 0, 2.5, h) : g.fillRect(0, i * step, w, 2.5);
        if (!vert) for (let j = 0; j < 2; j++) g.fillRect(((i * .37 + j * .5) % 1) * w, i * step, 2.5, step);
      }
    };
    const speck = (base, dots, n, s) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { g.fillStyle = dots[i % dots.length]; g.globalAlpha = rr(.25, .8); g.beginPath(); g.ellipse(rnd() * w, rnd() * h, rr(s * .4, s), rr(s * .4, s), rnd() * 3, 0, 7); g.fill(); } g.globalAlpha = 1; };
    const tiles = (a, b, n) => (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = rr(-4, 4); g.fillStyle = `rgb(${a[0] + k},${a[1] + k},${a[2] + k})`; g.fillRect(i * s + 1.5, j * s + 1.5, s - 3, s - 3); } };
    const weave = (a, b) => (g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; for (let i = 0; i < w; i += 4) for (let j = (i / 4 % 2) * 4; j < h; j += 8) { g.globalAlpha = rr(.2, .7); g.fillRect(i, j, 3, 3); } g.globalAlpha = 1; };

    const mk = (p) => { const { color, map, ...q } = p, x = new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, ...q }); if (color) x.color.set(color); if (map) x.map = map; return x; };
    const P = D.PAL.mo, M = {
      metal: mk({ color: '#3d464b', roughness: .46, metalness: .35 }), roof: mk({ color: '#2c3438', roughness: .42, metalness: .4 }), trim: mk({ color: '#1d2224', roughness: .55, metalness: .2 }),
      larch: mk({ map: tex(1024, 1024, 1.12, 2.4, planks([176, 118, 62], 8, 'rgba(50,28,10,.85)', true, 14)), roughness: .72 }),
      deck: mk({ map: tex(1024, 1024, 2.6, 1.2, planks([158, 112, 70], 8, 'rgba(35,20,8,.9)', false, 12)), roughness: .8 }),
      paint: mk({ color: '#f1efea', roughness: .92 }), ceil: mk({ color: '#f7f6f3', roughness: .95 }), sage: mk({ color: '#a9b3a0', roughness: .92 }), clay: mk({ color: '#cfa48a', roughness: .92 }), blue: mk({ color: '#9db2bd', roughness: .92 }),
      oak: mk({ map: tex(1024, 1024, 2.4, 1.4, planks([204, 168, 124], 8, 'rgba(90,60,30,.55)', false, 8)), roughness: .55 }),
      wood: mk({ map: tex(512, 512, .9, 1.2, planks([198, 156, 108], 1, 'rgba(0,0,0,0)', true, 6)), roughness: .6 }),
      tile: mk({ map: tex(1024, 1024, 2.4, 2.4, tiles([196, 192, 184], '#a9a49a', 4)), roughness: .4 }), wtile: mk({ map: tex(1024, 1024, 1.6, 1.6, tiles([232, 231, 226], '#cbc8c0', 8)), roughness: .25 }),
      conc: mk({ map: tex(512, 512, 1.6, 1.6, speck('#a5a7a4', ['#999b98', '#b0b2af'], 900, 9)), roughness: .95 }), pave: mk({ map: tex(512, 512, 1, 1, speck('#b9b6ae', ['#aca9a1', '#c6c3bb'], 1200, 5)), roughness: .95 }),
      gravel: mk({ map: tex(512, 512, 1, 1, speck('#a59e92', ['#8c867b', '#c4bdb0', '#76716a', '#d8d2c6'], 3800, 6)), roughness: 1 }),
      grass: mk({ map: tex(1024, 1024, 7, 7, speck('#4f6a2f', ['#456026', '#5a7636', '#66813f', '#3d5521'], 26000, 5)), roughness: 1 }),
      blade: mk({ color: '#86a653', roughness: .9, side: THREE.DoubleSide }), leaf: mk({ color: '#5d7f38', roughness: .8, side: THREE.DoubleSide }), leaf2: mk({ color: '#7a9a4a', roughness: .8, side: THREE.DoubleSide }), bark: mk({ color: '#cfcac0', roughness: .95 }), straw: mk({ color: '#b9a468', roughness: .95, side: THREE.DoubleSide }), hedge: mk({ color: '#46632c', roughness: .9, side: THREE.DoubleSide }),
      white: mk({ color: '#f4f3ef', roughness: .5 }), ceramic: mk({ color: '#fbfbf9', roughness: .12 }), black: mk({ color: '#17191a', roughness: .45 }), chrome: mk({ color: '#c9cdd0', roughness: .2, metalness: 1 }), brass: mk({ color: '#b98d4f', roughness: .32, metalness: 1 }),
      kitchen: mk({ color: '#4d5a55', roughness: .6 }), top: mk({ map: tex(512, 512, 1.4, 1.4, speck('#e4e1da', ['#d6d2c9', '#efece6', '#c9c4ba'], 1500, 3)), roughness: .35 }),
      sofa: mk({ map: tex(256, 256, .16, .16, weave('#cbc4b7', '#b9b1a2')), roughness: .95 }), linen: mk({ map: tex(256, 256, .16, .16, weave('#efebe3', '#e2dcd0')), roughness: .95 }), rust: mk({ map: tex(256, 256, .16, .16, weave('#a9542b', '#97481f')), roughness: .95 }), ink: mk({ map: tex(256, 256, .16, .16, weave('#3e4b52', '#333f45')), roughness: .95 }), rug: mk({ map: tex(512, 512, .5, .5, weave('#e3dccd', '#d3cab8')), roughness: 1 }), curt: mk({ map: tex(256, 256, .16, .16, weave('#ece7dc', '#e0d9cb')), roughness: .95, side: THREE.DoubleSide }),
      screen: mk({ color: '#0b0d0e', roughness: .15 }), lampw: mk({ color: '#fff4e0', roughness: .6, emissive: '#ffd9a0', emissiveIntensity: o.lamps || .25 }), mirror: mk({ color: '#eef2f3', roughness: .03, metalness: 1 }), pot: mk({ color: '#b9b3a8', roughness: .9 }), art: mk({ map: tex(512, 640, .8, 1, (g, w, h) => { g.fillStyle = '#efe9dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#b4531a'; g.beginPath(); g.arc(w * .56, h * .36, w * .2, 0, 7); g.fill(); g.fillStyle = '#39474d'; g.fillRect(0, h * .56, w, h * .16); g.fillStyle = '#8d9a7a'; g.beginPath(); g.moveTo(0, h * .74); g.quadraticCurveTo(w * .4, h * .55, w, h * .8); g.lineTo(w, h); g.lineTo(0, h); g.fill(); }), roughness: .9 }),
      glass: new THREE.MeshStandardMaterial({ color: '#cfe0e6', roughness: .02, metalness: 1, transparent: true, opacity: o.glass ?? .22, side: THREE.DoubleSide, depthWrite: false }),
    };

    if (o.real && !o.photo) M.grass.color.set('#d9cdb6');
    if (o.tex) { // фотоматериалы Poly Haven (CC0); размер снимка в метрах
      const ph = (m, k, size, tint, nk = 1, rough) => { const T0 = o.tex[k]; if (!T0) return; const f = (t, col) => { const x = t.clone(); if (col) sRGB(x); x.wrapS = x.wrapT = THREE.RepeatWrapping; x.repeat.set(1 / size, 1 / size); x.anisotropy = 8; x.needsUpdate = true; return x; }; m.map = f(T0.d, 1); m.normalMap = f(T0.n); m.normalScale.set(nk, nk); m.color.setRGB(...tint); if (rough) m.roughness = rough; };
      ph(M.oak, 'oak', 1.7, [1.72, 1.66, 1.56], .6, .5); ph(M.wood, 'wood', 1.83, [1.25, 1.18, 1.05], .5, .55); ph(M.wtile, 'wtile', 1.27, [1.15, 1.17, 1.2], 1, .22);
      M.thr = mk({ roughness: 1, side: THREE.DoubleSide }); ph(M.thr, 'wool', .27, [2.0, .95, .55], 1.4); M.thr2 = mk({ roughness: 1, side: THREE.DoubleSide }); ph(M.thr2, 'wool', .27, [.75, 1.05, 1.3], 1.4); M.thr3 = mk({ roughness: 1, side: THREE.DoubleSide }); ph(M.thr3, 'wool', .27, [1.45, 1.35, 1.15], 1.4);
      M.duv = mk({ color: '#efece5', roughness: .95, side: THREE.DoubleSide }); M.duv.normalMap = M.thr.normalMap; M.duv.normalScale.set(.35, .35);
    }

    if (v.kids) { // детская: рисунок на стене, ткани, краски
      const cloudy = (g, x, y, r) => { g.beginPath(); for (const [a, b, c] of [[-1.5, .15, .62], [-.7, -.25, .85], [.25, -.4, 1], [1.15, -.05, .75], [1.8, .25, .5]]) { g.moveTo(x + a * r + c * r, y + b * r); g.arc(x + a * r, y + b * r, c * r, 0, 7); } g.fill(); g.fillRect(x - 1.6 * r, y, 3.4 * r, .76 * r); };
      M.mural = mk({ map: tex(1204, 1120, 1, 1, (g, w, h) => {
        const G = g.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#9fc3d6'); G.addColorStop(.62, '#e3eeec'); g.fillStyle = G; g.fillRect(0, 0, w, h);
        g.fillStyle = '#f3dfae'; g.beginPath(); g.arc(905, 235, 98, 0, 7); g.fill(); g.fillStyle = '#efc768'; g.beginPath(); g.arc(905, 235, 74, 0, 7); g.fill();
        const peak = (x, y, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.lineTo(x + b, 1120); g.lineTo(x - b, 1120); g.fill(); const k = b / (1120 - y), d = 78; g.fillStyle = '#f7f8f6'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + k * d, y + d); g.lineTo(x + k * d * .45, y + d * .72); g.lineTo(x + k * d * .1, y + d * 1.12); g.lineTo(x - k * d * .4, y + d * .7); g.lineTo(x - k * d, y + d); g.fill(); };
        peak(470, 420, 520, '#a5c2cf'); peak(1010, 455, 470, '#9bbac8'); peak(740, 520, 420, '#7ea3b5'); peak(160, 540, 430, '#86a9b9'); peak(1190, 600, 330, '#7298ab');
        const hill = (c, y0, a, f, s) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, h); for (let x = 0; x <= w + 14; x += 14) g.lineTo(x, y0 - a * Math.sin(x / f + s)); g.lineTo(w, h); g.fill(); };
        const fir = (x, y, k, c) => { g.fillStyle = '#8a6a4c'; g.fillRect(x - 4 * k, y - 4, 8 * k, 20 * k); g.fillStyle = c; for (const [a, b, q] of [[0, 34, 62], [30, 27, 56], [58, 19, 46]]) { g.beginPath(); g.moveTo(x, y - (a + q) * k); g.lineTo(x + b * k, y - a * k); g.lineTo(x - b * k, y - a * k); g.fill(); } };
        hill('#a9c2a0', 800, 42, 175, .4); for (const [x, y, k] of [[250, 800, .9], [330, 812, 1.15], [560, 815, 1], [700, 790, .85], [955, 775, 1.05], [1040, 790, .85], [1130, 815, 1.1]]) fir(x, y, k, '#6f9b80');
        hill('#8bad84', 900, 30, 140, 2.2); for (const [x, y, k] of [[130, 905, 1.35], [420, 890, 1.2], [640, 915, 1.4], [860, 900, 1.25], [1170, 915, 1.3]]) fir(x, y, k, '#557f69'); hill('#74996f', 1010, 20, 120, 1);
        g.fillStyle = '#fbfcfa'; cloudy(g, 330, 250, 44); cloudy(g, 1060, 330, 36); cloudy(g, 745, 95, 34);
        const ball = (x, y, r) => { // воздушный шар
          g.save(); g.beginPath(); g.moveTo(x - r * .32, y + r * 1.25); g.bezierCurveTo(x - r * .6, y + r * .85, x - r, y + r * .5, x - r, y); g.arc(x, y, r, Math.PI, 0); g.bezierCurveTo(x + r, y + r * .5, x + r * .6, y + r * .85, x + r * .32, y + r * 1.25); g.closePath(); g.clip(); g.fillStyle = '#d9775a'; g.fillRect(x - r, y - r, 2 * r, 2.4 * r);
          for (const [k, c] of [[.98, '#d9775a'], [.66, '#f6efe2'], [.38, '#e2b04a'], [.13, '#f6efe2']]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y + r * .12, r * k, r * 1.28, 0, 0, 7); g.fill(); } g.restore();
          g.strokeStyle = '#6b5644'; g.lineWidth = 3; g.beginPath(); for (const k of [-.24, .24]) { g.moveTo(x + r * k * 1.2, y + r * 1.25); g.lineTo(x + r * k * .8, y + r * 1.62); } g.stroke(); g.fillStyle = '#a77a4b'; g.fillRect(x - r * .24, y + r * 1.6, r * .48, r * .34);
        }; ball(590, 270, 92); ball(1105, 150, 44);
        g.strokeStyle = '#5d7480'; g.lineWidth = 4; for (const [x, y] of [[770, 330], [820, 300], [858, 345]]) { g.beginPath(); g.arc(x - 11, y, 11, Math.PI * 1.1, 0); g.arc(x + 11, y, 11, Math.PI, Math.PI * 1.9); g.stroke(); }
      }), roughness: .92 });
      const star = (g, x, y, r, a) => { g.beginPath(); for (let i = 0; i < 10; i++) { const q = a + i * Math.PI / 5, k = i % 2 ? r * .46 : r; g[i ? 'lineTo' : 'moveTo'](x + Math.cos(q) * k, y + Math.sin(q) * k); } g.fill(); };
      M.duvk = mk({ roughness: .95, side: THREE.DoubleSide, map: tex(512, 512, .5, .5, (g, w, h) => { g.fillStyle = '#f3f0e8'; g.fillRect(0, 0, w, h); const C = ['#5f8fae', '#e2b04a', '#d9775a', '#8fae8b']; let n = 0; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = C[(i + j * 3) % 4]; star(g, 44 + i * 128 + (j % 2 ? 40 : 0), 64 + j * 128, n % 3 ? 19 : 28, n++ * .7); } }) }); if (M.duv) { M.duvk.normalMap = M.duv.normalMap; M.duvk.normalScale.set(.35, .35); }
      M.curtk = mk({ roughness: .95, side: THREE.DoubleSide, map: tex(256, 256, .32, .32, (g, w, h) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { g.fillStyle = (i + j) % 2 ? '#e2b04a' : '#7fa9bf'; star(g, 64 + i * 128, 64 + j * 128, 24, .3 + i + j); } }) });
      if (o.tex) { M.thrk = mk({ roughness: 1, side: THREE.DoubleSide }); M.thrk.map = M.thr.map; M.thrk.normalMap = M.thr.normalMap; M.thrk.normalScale.set(1.4, 1.4); M.thrk.color.setRGB(2.0, 1.42, .5); }
      for (const [k, c] of [['kred', '#cf6b4e'], ['kyel', '#dfa93f'], ['kblu', '#5b8dad'], ['kgrn', '#86a881'], ['kwht', '#f1ece1']]) M[k] = mk({ color: c, roughness: .8, side: THREE.DoubleSide });
      M.pine = mk({ color: '#d8ab74', roughness: .6 });
    }

    /* ---- сборка геометрии по материалам ---- */
    const V3 = THREE.Vector3, v0 = new V3(), n0 = new V3(), nm = new THREE.Matrix3();
    let ALT = null; const alt = a => { if (o.edit) ALT = a; }; // для редактора: части дома в отдельные группы
    function put(group, mat, geo, mx) {
      if (ALT && ALT[group]) group = ALT[group];
      const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, k = group + '|' + mat, b = bins[k] ||= { p: [], n: [], u: [] };
      if (mx) nm.getNormalMatrix(mx);
      for (let i = 0; i < p.count; i++) {
        v0.fromBufferAttribute(p, i); n0.fromBufferAttribute(n, i); if (mx) { v0.applyMatrix4(mx); n0.applyMatrix3(nm).normalize(); }
        b.p.push(v0.x, v0.y, v0.z); b.n.push(n0.x, n0.y, n0.z);
        if (g.userData.keepUV) b.u.push(u.getX(i), u.getY(i));
        else { const ax = Math.abs(n0.x), ay = Math.abs(n0.y), az = Math.abs(n0.z); ay > ax && ay > az ? b.u.push(v0.x, -v0.z) : ax > az ? b.u.push(-v0.z, v0.y) : b.u.push(v0.x, v0.y); }
      }
    }
    const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
    // коробка в модельных координатах
    const box = (g, mat, x0, y0, z0, x1, y1, z1) => { if (x1 - x0 < 1e-4 || y1 - y0 < 1e-4 || z1 - z0 < 1e-4) return; put(g, mat, new THREE.BoxGeometry(x1 - x0, z1 - z0, y1 - y0), T((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2)); };
    // призма: многоугольник (y,z), вытянутый по x
    const prism = (g, mat, poly, x0, x1) => {
      const s = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1]))); const ge = new THREE.ExtrudeGeometry(s, { depth: x1 - x0, bevelEnabled: false });
      put(g, mat, ge, new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(x0, 0, 0));
    };
    function rbox(w, h, d, r = .03, seg = 2) {
      r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4); const s = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, hs = .5 / s, b = [w / 2 - r, h / 2 - r, d / 2 - r];
      for (let i = 0; i < p.count; i++) { v0.fromBufferAttribute(p, i); n0.set(v0.x - Math.sign(v0.x) * hs, v0.y - Math.sign(v0.y) * hs, v0.z - Math.sign(v0.z) * hs).normalize(); p.setXYZ(i, b[0] * Math.sign(v0.x) + n0.x * r, b[1] * Math.sign(v0.y) + n0.y * r, b[2] * Math.sign(v0.z) + n0.z * r); n.setXYZ(i, n0.x, n0.y, n0.z); }
      return g;
    }
    // разрезать полосу [a,b]×[z0,z1] проёмами
    const cut = (a, b, z0, z1, ops) => { const r = []; let c = a; for (const q of ops.slice().sort((i, j) => i.a - j.a)) { r.push([c, q.a, z0, z1]); if (q.z0 > z0) r.push([q.a, q.b, z0, q.z0]); if (q.z1 < z1) r.push([q.a, q.b, q.z1, z1]); c = q.b; } r.push([c, b, z0, z1]); return r.filter(q => q[1] - q[0] > 1e-3 && q[3] - q[2] > 1e-3); };

    /* ---- наружные стены ---- */
    const sk = .045;
    for (const s of ['S', 'N', 'W', 'E']) {
      const hz = s === 'S' || s === 'N', ops = v.ext.filter(q => q.s === s).map(q => ({ a: q.p, b: q.p + q.w, z0: q.sill, z1: q.sill + q.h }));
      const c0 = s === 'S' ? -t : s === 'N' ? W : s === 'W' ? -t : L, out = s === 'S' || s === 'W' ? c0 : c0 + t - sk, co = s === 'S' || s === 'W' ? c0 + sk : c0;
      alt({ shell: 'ext' + s }); const B = (g, mt, a, b, z0, z1, c, d) => hz ? box(g, mt, a, c, z0, b, d, z1) : box(g, mt, c, a, z0, d, b, z1);
      const lo = hz ? -t : 0, hi = hz ? L + t : W, lo2 = -t, hi2 = hz ? L + t : W + t;
      for (const q of cut(lo + (hz ? sk : 0), hi - (hz ? sk : 0), 0, Z.soffit, ops)) B('shell', 'paint', q[0], q[1], q[2], q[3], co, co + t - sk);
      const zones = s === 'W' ? [[lo2, hi2, 'larch']] : s === 'N' ? [[lo2, D.WOODN[0], 'metal'], [...D.WOODN, 'larch'], [D.WOODN[1], hi2, 'metal']] : [[lo2, hi2, 'metal']];
      for (const [a, b, mt] of zones) for (const q of cut(a, b, s === 'W' ? 0 : Z.clad, Z.soffit, ops.filter(p => p.b > a && p.a < b))) {
        B('shell', mt, q[0], q[1], q[2], q[3], out, out + sk);
        if (mt === 'metal') for (let k = Math.ceil((q[0] + .02) / .25) * .25; k < q[1] - .02; k += .25) { const c = s === 'S' || s === 'W' ? out - .02 : out + sk; B('shell', mt, k - .014, k + .014, q[2], q[3], c, c + .02); }
      }
      for (const q of v.ext.filter(q => q.s === s)) { alt({ shell: 'win' + s, glass: 'glass' + s, furn: 'curt' + s }); windowAt(q, B, hz, c0, s === 'S' || s === 'W' ? 1 : -1); } alt(null);
    }
    function windowAt(q, B, hz, c0, inw) {
      const f = .065, a = q.p, b = q.p + q.w, z0 = q.sill, z1 = q.sill + q.h, c = inw > 0 ? c0 + .11 : c0 + t - .11 - .08, d = c + .08, G = 'shell';
      if (q.k === 'entry') { B(G, 'trim', a, b, z1 - f, z1, c, d); B(G, 'trim', a, a + f, 0, z1, c, d); B(G, 'trim', b - f, b, 0, z1, c, d); B(G, 'black', a + f, b - f, .02, z1 - f, c + .015, d - .015); B(G, 'larch', a + .22, b - .3, .12, z1 - .2, inw > 0 ? c : d - .016, inw > 0 ? c + .016 : d); if (o.real) B(G, 'white', a + f + .004, b - f - .004, .03, z1 - f - .004, inw > 0 ? d - .015 : c, inw > 0 ? d : c + .015), B(G, 'black', b - .2, b - .08, .98, 1.0, inw > 0 ? d : c - .045, inw > 0 ? d + .045 : c); B(G, 'chrome', b - .2, b - .17, .85, 1.45, inw > 0 ? c - .04 : d - .01, inw > 0 ? c : d + .04); return; }
      const cuts = q.k === 'portal' ? [a, a + 1.3, a + 2.6, b] : q.k === 'win2' ? [a, a + q.w / 2, b] : [a, b];
      B(G, 'trim', a, b, z1 - f, z1, c, d); B(G, 'trim', a, b, z0, z0 + f, c, d); B(G, 'trim', a, a + f, z0, z1, c, d); B(G, 'trim', b - f, b, z0, z1, c, d);
      for (const k of cuts.slice(1, -1)) B(G, 'trim', k - f * .6, k + f * .6, z0, z1, c, d);
      if (o.real && q.k === 'portal') { // выход на террасу открыт: створка сдвинута за соседнюю
        B('glass', 'glass', a + f, a + 2.6, z0 + f, z1 - f, c + .035, c + .041); const g0 = a + 1.62, g1 = a + 2.64, y = d + .005; B('glass', 'glass', g0 + .05, g1 - .05, z0 + .1, z1 - f - .05, y + .02, y + .026);
        for (const [p0, p1, h0, h1] of [[g0, g1, z0 + .05, z0 + .11], [g0, g1, z1 - f - .05, z1 - f], [g0, g0 + .055, z0 + .05, z1 - f], [g1 - .055, g1, z0 + .05, z1 - f]]) B(G, 'trim', p0, p1, h0, h1, y, y + .045);
      } else B('glass', 'glass', a + f, b - f, z0 + f, z1 - f, c + .035, c + .041);
      if (q.sill > 0) { const o1 = inw > 0 ? [c0 - .05, c] : [d, c0 + t + .05]; B(G, 'trim', a - .02, b + .02, z0 - .03, z0, ...o1); const i1 = inw > 0 ? [d, c0 + t + .03] : [c0 - .03, c]; B(G, 'white', a, b, z0 - .005, z0 + .025, ...i1); }
      // металлический короб вокруг окна
      const r = inw > 0 ? [c0 - .035, c] : [d, c0 + t + .035]; B(G, 'trim', a - .03, a, z0 - .03, z1 + .03, ...r); B(G, 'trim', b, b + .03, z0 - .03, z1 + .03, ...r); B(G, 'trim', a - .03, b + .03, z1, z1 + .03, ...r);
      if (q.h > 2 && hz) { // раздвижная ставня, видна в южной версии
        const w = q.w > 1.5 ? q.w / 2 + .05 : q.w + .08, x0 = b + .06, y = inw > 0 ? c0 - .1 : c0 + t + .05, y1 = y + .05, S = 'shut';
        B(S, 'larch', x0, x0 + .06, z0 - .06, z1 + .06, y, y1); B(S, 'larch', x0 + w - .06, x0 + w, z0 - .06, z1 + .06, y, y1); B(S, 'larch', x0, x0 + w, z1, z1 + .06, y, y1); B(S, 'larch', x0, x0 + w, z0 - .06, z0, y, y1);
        for (let k = z0 + .03; k < z1 - .02; k += .075) B(S, 'larch', x0 + .06, x0 + w - .06, k, k + .045, y + .01, y1 - .01);
        B(S, 'trim', a - .06, x0 + w + .02, z1 + .07, z1 + .1, y, y1);
      }
      if (q.h > 2) { // шторы
        const per = q.k === 'portal' ? .62 : .34, wv = (s0, s1) => { const n = o.drape ? 260 : 40, pos = [], g = new THREE.PlaneGeometry(1, 1, n, o.drape ? 40 : 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, x = s0 + (s1 - s0) * u, h = p.getY(i) + .5, off = o.drape ? o.drape(u, h, s1 - s0) : .035 * Math.sin(u * Math.PI * 2 * (s1 - s0) / .13), z = o.drape ? .012 + 2.728 * h : p.getY(i) > 0 ? 2.74 : .02, ci = inw > 0 ? c0 + t + .09 + off : c0 - .09 + off; hz ? p.setXYZ(i, x, z, -ci) : p.setXYZ(i, ci, z, -x); if (o.drape) g.attributes.uv.setXY(i, u * (s1 - s0) * 1.6, z); } if (o.drape) g.userData.keepUV = true; g.computeVertexNormals(); put('furn', v.kids && hz && inw > 0 && q.p > 10 ? 'curtk' : 'curt', g); };
        if (q.p > .3 || q.k === 'portal') { wv(Math.max(.02, a - per * .8), a + per * .2); wv(b - per * .2, b + per * .8); const i = inw > 0 ? [c0 + t + .07, c0 + t + .11] : [c0 - .11, c0 - .07]; B('furn', 'black', a - per, b + per, 2.74, 2.765, ...i); }
      }
    }

    /* ---- плита, полы, терраса ---- */
    box('shell', 'conc', -t + .03, -t + .03, -.4, L + t - .03, W + t - .03, Z.clad); box('shell', 'conc', -t + .05, -t + .05, Z.clad, L + t - .05, W + t - .05, -.012);
    if (!o.edit) for (const r of v.rooms) for (const q of r.r) box('shell', ['hal', 'wc', 'tec', 'bat'].includes(r.id) ? 'tile' : 'oak', q[0], q[1], -.012, q[2], q[3], 0);
    if (!o.edit) for (const d of v.doors) d.d === 'h' ? box('shell', 'oak', d.p, d.at, -.012, d.p + d.w, d.at + H.T, .001) : box('shell', 'oak', d.at, d.p, -.012, d.at + H.T, d.p + d.w, .001);
    for (const q of v.ext.filter(q => q.sill === 0)) q.s === 'W' ? box('shell', 'trim', -t, q.p, -.02, 0, q.p + q.w, .012) : box('shell', 'trim', q.p, W, -.02, q.p + q.w, W + t, .012);
    box('shell', 'deck', tx, -t, -.04, -t, W + t, -.01); box('shell', 'trim', tx + .06, -t + .06, -.32, -t, W + t - .06, -.04);
    box('shell', 'deck', tx - .36, 0, -.17, tx, 4.3, -.13); box('shell', 'trim', tx - .3, .06, -.32, tx, 4.24, -.17);
    for (const p of H.posts(v, t)) box('shell', 'trim', p[0] - .075, p[1] - .075, -.02, p[0] + .075, p[1] + .075, Z.soffit);

    /* ---- перегородки и двери ---- */
    const tint = { mas: 'sage', b2: 'blue', b3: 'clay' };
    v.walls.forEach((w, wi) => { alt({ shell: 'part' + wi });
      const hz = w[2] - w[0] > w[3] - w[1], ds = v.doors.filter(d => hz ? d.d === 'h' && Math.abs(d.at - w[1]) < .01 && d.p >= w[0] - .01 && d.p < w[2] : d.d === 'v' && Math.abs(d.at - w[0]) < .01 && d.p >= w[1] - .01 && d.p < w[3]);
      for (const q of cut(hz ? w[0] : w[1], hz ? w[2] : w[3], 0, 2.8, ds.map(d => ({ a: d.p, b: d.p + d.w, z0: 0, z1: 2.1 })))) hz ? box('shell', 'paint', q[0], w[1], q[2], q[1], w[3], q[3]) : box('shell', 'paint', w[0], q[0], q[2], w[2], q[1], q[3]);
    }); alt(null);
    const ang = [86, 0, 0, 80, 84, 86, 86, 0], doors = [];
    v.doors.forEach((d, i) => { alt({ shell: 'dver' + i });
      const c = .055, h = 2.1, hz = d.d === 'h', a = d.at - .008, b = d.at + H.T + .008, Bx = (x0, x1, z0, z1, y0, y1, mt = 'white') => hz ? box('shell', mt, x0, y0, z0, x1, y1, z1) : box('shell', mt, y0, x0, z0, y1, x1, z1);
      Bx(d.p - c, d.p + .025, 0, h + c, a, b); Bx(d.p + d.w - .025, d.p + d.w + c, 0, h + c, a, b); Bx(d.p + .025, d.p + d.w - .025, h - .025, h + c, a, b);
      const real = o.real && !ang[i], DG = real ? 'door' + i : 'shell', w = d.w - .06, hx = d.hinge === 'a' ? d.p + .03 : d.p + d.w - .03, face = (d.into === 'N' || d.into === 'E') ? d.at + H.T : d.at;
      // направление закрытого полотна и направление открывания в плане
      const cl = d.hinge === 'a' ? 1 : -1, op = (d.into === 'N' || d.into === 'E') ? 1 : -1, an = (ang[i] || 0) * Math.PI / 180;
      const dir = [Math.cos(an) * cl, Math.sin(an) * op], X = hz ? hx : face, Y = hz ? face : hx, dx = hz ? dir[0] : dir[1], dy = hz ? dir[1] : dir[0];
      const mx = T(X + dx * w / 2, 1.04, -(Y + dy * w / 2)).multiply(new THREE.Matrix4().makeRotationY(Math.atan2(dy, dx)));
      if (real) doors.push({ g: DG, x: X, y: Y, a: (() => { const o = 1.5, u = [Math.cos(o) * cl, Math.sin(o) * op], A = hz ? u : [u[1], u[0]], q = Math.atan2(A[1], A[0]) - Math.atan2(dy, dx); return Math.atan2(Math.sin(q), Math.cos(q)); })(), cx: hz ? d.p + d.w / 2 : d.at + H.T / 2, cy: hz ? d.at + H.T / 2 : d.p + d.w / 2 }); // двери, которые в прогулке открываются сами: a это поворот до открытого положения
      put(DG, 'wood', new THREE.BoxGeometry(w, 2.05, .04), mx); put(DG, 'black', new THREE.BoxGeometry(.12, .018, .12), mx.clone().multiply(T(w / 2 - .1, -.02, 0)));
    }); alt(null);
    // плинтус и цвет одной стены в спальнях
    if (!o.edit) for (const r of v.rooms) if (tint[r.id]) { const q = r.r[0]; if (r.id === 'mas') box('shell', tint.mas, q[2] - .006, q[1], 0, q[2], q[3], 2.8); if (r.id === 'b2' && v.kids) { const g = new THREE.PlaneGeometry(q[3] - q[1], 2.8).toNonIndexed(); g.userData.keepUV = true; put('shell', 'mural', g, T(q[2] - .004, 1.4, -(q[1] + q[3]) / 2).multiply(new THREE.Matrix4().makeRotationY(-Math.PI / 2))); } else if (r.id === 'b2') box('shell', tint.b2, q[2] - .006, q[1], 0, q[2], q[3], 2.8); if (r.id === 'b3') box('shell', tint.b3, q[2] - .006, q[1], 0, q[2], q[3], 2.8); }
    // плитка в санузлах
    if (!o.edit) for (const id of ['bat', 'wc']) { const r = v.rooms.find(r => r.id === id); if (!r) continue; const q = r.r[0], k = .008, hN = v.ext.filter(x => x.s === 'N' && x.p > q[0] && x.p < q[2]).map(x => ({ a: x.p, b: x.p + x.w, z0: x.sill, z1: x.sill + x.h })); for (const c of cut(q[0], q[2], 0, 2.8, hN)) box('shell', 'wtile', c[0], q[3] - k, c[2], c[1], q[3], c[3]); const zt = id === 'wc' ? 1.2 : 2.8; for (const c of cut(q[1], q[3], 0, zt, v.doors.filter(d => d.d === 'v' && Math.abs(d.at + H.T - q[0]) < .02 && d.p > q[1] - .1 && d.p < q[3]).map(d => ({ a: d.p - .055, b: d.p + d.w + .055, z0: 0, z1: zt })))) box('shell', 'wtile', q[0], c[0], c[2], q[0] + k, c[1], c[3]); if (id === 'bat') box('shell', 'wtile', q[2] - k, q[1], 0, q[2], q[3], zt); }

    /* ---- потолок, крыша ---- */
    box('ceil', 'ceil', 0, 0, 2.8, L, W, 2.83);
    const SL = v.slat || 5.3; // стена за телевизором
    for (const [x, y] of [[1.2, 5.6], [2, 5.6], [3.5, 4.8], [6.4, 5.6], [8.4, 5.4], [6.2, 3.65], [8, 3.65], [9.8, 3.65], [11.7, 3.65], [4.1, 1.2], [4.1, 2.6]]) if (x < L - .3 && (v.id === 'A' || x < 4)) put('ceil', 'lampw', new THREE.CylinderGeometry(.045, .045, .008, 20), T(x, 2.797, -y));
    const roofPoly = (k, d0, d1) => [[m + k * (e + Z.over), ze - d1], [m + k * (e + Z.over), ze - d0], [m, zr - d0], [m, zr - d1]];
    for (const k of [-1, 1]) {
      prism('roof', 'roof', roofPoly(k, 0, .1), rx[0], rx[1]);
      for (let x = rx[0] + .02; x <= rx[1]; x += .4875) prism('roof', 'roof', roofPoly(k, -.03, .01), x - .011, x + .011);
      const y1 = m + k * (e + Z.over), y0 = m + k * e; box('roof', 'trim', rx[0], Math.min(y1, y1 - k * .03), Z.soffit - .02, rx[1], Math.max(y1, y1 - k * .03), ze - .04); // лобовая доска
      box('roof', 'trim', rx[0], Math.min(y0, y1), Z.soffit, rx[1], Math.max(y0, y1), Z.soffit + .02);
      const gy = y1 + k * .05; put('roof', 'trim', new THREE.CylinderGeometry(.06, .06, rx[1] - rx[0], 14), new THREE.Matrix4().makeRotationZ(Math.PI / 2).setPosition((rx[0] + rx[1]) / 2, ze - .06, -gy)); // водосток
      for (const x of [tx + .12, L + t - .1]) put('roof', 'trim', new THREE.CylinderGeometry(.04, .04, Z.soffit + .25, 12), T(x, (Z.soffit - .3) / 2, -(m + k * (e + .06))));
    }
    for (const x of [rx[0], rx[1] - .04]) for (const k of [-1, 1]) prism('roof', 'trim', roofPoly(k, -.035, .2), x, x + .04);
    const gab = [[-t, Z.soffit], [W + t, Z.soffit], [W + t, Z.eave - .1], [m, zr - .1], [-t, Z.eave - .1]];
    for (const [x0, x1, so] of [[tx - .02, tx + .03, -1], [L + t - .045, L + t, 1]]) { prism('roof', 'metal', gab, x0, x1); for (let y = Math.ceil((-t + .02) / .25) * .25; y < W + t; y += .25) { const h = zr - .12 - Math.abs(y - m) * tn, a = so < 0 ? x0 - .02 : x1; box('roof', 'metal', a, y - .014, Z.soffit, a + .02, y + .014, h); } }
    box('roof', 'trim', tx - .06, -t - .02, Z.soffit - .02, tx + .1, W + t + .02, Z.soffit + .2);
    box('roof', 'larch2', tx, -t, Z.soffit, -t, W + t, Z.soffit + .025);
    box('roof', 'trim', rx[0], -t, Z.soffit, tx, W + t, Z.soffit + .02); box('roof', 'trim', L + t, -t - Z.over, Z.soffit, rx[1], W + t + Z.over, Z.soffit + .02);
    for (const y of [1, 2.9, 4.8, 6.4]) put('roof', 'lampw', new THREE.CylinderGeometry(.05, .05, .01, 20), T(tx + 1.6, Z.soffit - .004, -y));
    M.larch2 = M.larch.clone(); M.larch2.map = tex(1024, 1024, 2.4, 1.12, planks([176, 118, 62], 8, 'rgba(50,28,10,.85)', false, 14));
    // дымоход/вентвыход
    box('roof', 'trim', 6.1, 5.2, zr - 1.4, 6.45, 5.55, zr + .35); box('roof', 'trim', 6.05, 5.15, zr + .35, 6.5, 5.6, zr + .4);

    /* ---- мебель ---- */
    const F = f => {
      const [k, x, y, w, d, face, opt] = f, sd = face === 'E' || face === 'W', lw = sd ? d : w, ld = sd ? w : d, th = { S: 0, E: Math.PI / 2, N: Math.PI, W: -Math.PI / 2 }[face], mx = T(x + w / 2, 0, -(y + d / 2)).multiply(new THREE.Matrix4().makeRotationY(th));
      const g = 'furn', R = (mt, a, b, c, W1, H1, D1, r = .02, rot) => { let q = T(a, b, c); if (rot) q = q.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot))); put(g, mt, r ? rbox(W1, H1, D1, r) : new THREE.BoxGeometry(W1, H1, D1), mx.clone().multiply(q)); };
      const C = (mt, a, b, c, r1, r2, h, s = 24, rot) => { let q = T(a, b, c); if (rot) q = q.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...rot))); put(g, mt, new THREE.CylinderGeometry(r1, r2, h, s), mx.clone().multiply(q)); };
      const hw = lw / 2, hd = ld / 2;
      if (o.real) {
        if (!['counter', 'fridge', 'ward', 'basin', 'vanity', 'boiler', 'tank'].includes(k)) return;
        const panels = (xs, z0, z1, mt = 'kitchen') => { for (let i = 0; i < xs.length - 1; i++) R(mt, (xs[i] + xs[i + 1]) / 2, (z0 + z1) / 2, hd - .015, xs[i + 1] - xs[i] - .004, z1 - z0 - .004, .02, .003); };
        if (k === 'counter') {
          R('black', 0, .05, -.03, lw, .1, ld - .08, 0); for (const a of [-1, 1]) R('kitchen', a * (hw - .009), .47, -.02, .018, .74, ld - .06, 0);
          if (opt === 'sink') { // столешница с вырезом под мойку
            const a = -.09, c = .02, h = .2; R('black', 0, .45, hd - .032, lw - .04, .7, .012, 0); panels([-hw, -hw + .6, -hw + 1.2, -hw + 1.8, -hw + 2.18], .1, .825);
            R('top', (-hw + a - h) / 2, .875, 0, a - h + hw, .04, ld + .02, 0); R('top', (hw + a + h) / 2, .875, 0, hw - a - h, .04, ld + .02, 0); R('top', a, .875, (hd + .01 + c + h) / 2, h * 2, .04, hd + .01 - c - h, 0); R('top', a, .875, (-hd - .01 + c - h) / 2, h * 2, .04, hd + .01 + c - h, 0);
            R('wtile', 0, 1.13, -hd + .006, lw, .47, .012, 0); R('wood', -hw + .42, .905, -.02, .34, .02, .24, .006);
          } else { const n1 = -hw + .37, n2 = n1 + .61; R('black', 0, .45, hd - .032, lw - .04, .7, .012, 0); panels([-hw, n1], .1, .825); panels([n2, hw], .1, .825); panels([n1, n2], .1, .205); panels([n1, n2], .75, .825); R('top', 0, .875, 0, lw, .04, ld + .02, .004); R('wtile', 0, 1.22, -hd + .006, lw, .65, .012, 0);
            R('kitchen', 0, 2.0, -hd + .16, lw, .9, .32, 0); { const Z0 = hd; for (let i = 0; i < 2; i++) R('kitchen', -hw + lw * (i + .5) / 2, 2.0, -hd + .33, lw / 2 - .004, .896, .02, .003); } R('lampw', 0, 1.546, -hd + .2, lw - .2, .008, .03, 0); R('kitchen', 0, 2.62, -hd + .16, lw, .35, .3, 0); }
          return;
        }
        if (k === 'basin') { R('wood', 0, .56, 0, lw, .28, ld, .004); R('black', 0, .56, hd, lw - .02, .004, .003, 0); return; }
        if (k === 'vanity') { R('wood', 0, .655, 0, lw, .3, ld, .004); R('black', 0, .655, hd, .004, .29, .003, 0); R('top', 0, .817, 0, lw + .01, .026, ld + .01, .004); R('wood', 0, .185, 0, lw, .03, ld, .004); for (const a of [-1, 1]) R('wood', a * (hw - .012), .35, 0, .024, .34, ld, .002); return; }
      }
      const chair = (cx, cz, s, mt = 'black', seat = 'ink') => { for (const a of [-.17, .17]) for (const b of [-.17, .17]) C(mt, cx + a, .22, cz + b, .013, .011, .44, 8); R(seat, cx, .455, cz, .43, .05, .43, .022); R(seat, cx, .72, cz + s * .19, .41, .34, .04, .018, [s * .12, 0, 0]); for (const a of [-.17, .17]) C(mt, cx + a, .6, cz + s * .185, .011, .011, .4, 8); };
      switch (k) {
        case 'bed2': case 'bed1': {
          const two = k === 'bed2'; R('wood', 0, .2, .02, lw, .18, ld - .04, .02); for (const a of [-1, 1]) for (const b of [-1, 1]) C('black', a * (hw - .08), .055, b * (hd - .12), .02, .015, .11, 10);
          R(two ? 'sofa' : 'wood', 0, .55, -hd + .045, lw + (two ? .1 : 0), 1.0, .08, .035); R('white', 0, .38, .04, lw - .04, .2, ld - .14, .06); R('linen', 0, .485, .28, lw + .03, .11, ld * .68, .05); R('linen', 0, .4, .3, lw + .045, .14, ld * .6, .05);
          R(two ? 'rust' : 'ink', 0, .5, hd - .42, lw + .06, .1, .5, .045); const ps = two ? [-lw / 4, lw / 4] : [0]; for (const a of ps) { R('white', a, .57, -hd + .32, two ? .66 : .6, .15, .44, .07, [-.28, 0, 0]); if (two) R('sofa', a * .9, .63, -hd + .47, .46, .13, .36, .06, [-.5, 0, 0]); } break;
        }
        case 'sofa': {
          R('sofa', 0, .2, .02, lw, .22, ld - .04, .04); const n = lw > 2.2 ? 3 : 2, cw = (lw - .34) / n; for (let i = 0; i < n; i++) { const a = -lw / 2 + .17 + cw * (i + .5); R('sofa', a, .39, .07, cw - .012, .18, ld - .3, .055); R('sofa', a, .62, -hd + .27, cw - .02, .42, .2, .075, [-.16, 0, 0]); }
          R('sofa', 0, .42, -hd + .09, lw, .62, .17, .06); R('sofa', -hw + .08, .34, .02, .16, .46, ld - .06, .06); R('sofa', hw - .08, .34, .02, .16, .46, ld - .06, .06);
          R('rust', -hw + .4, .62, -hd + .43, .42, .4, .13, .06, [-.3, .25, .1]); R('ink', hw - .42, .61, -hd + .42, .44, .4, .13, .06, [-.3, -.3, -.08]); for (const a of [-1, 1]) for (const b of [-1, 1]) C('black', a * (hw - .1), .045, b * (hd - .1), .018, .014, .09, 8); break;
        }
        case 'chaise': R('sofa', 0, .2, 0, lw, .22, ld, .04); R('sofa', .01, .39, -.02, lw - .1, .18, ld, .055); for (const a of [-1, 1]) C('black', a * (hw - .1), .045, hd - .1, .018, .014, .09, 8); break;
        case 'lounge': {
          for (const a of [-1, 1]) for (const b of [-1, 1]) R('larch', a * (hw - .04), b < 0 ? .37 : .28, b * (hd - .04), .07, b < 0 ? .72 : .55, .07, 0); R('larch', 0, .27, 0, lw - .02, .06, ld - .04, 0); R('larch', 0, .68, -hd + .04, lw - .1, .08, .04, 0); R('larch', 0, .54, -hd + .04, lw - .1, .08, .04, 0);
          const cw = (lw - .16) / 3; for (let i = 0; i < 3; i++) { const a = -lw / 2 + .08 + cw * (i + .5); R('sofa', a, .38, .04, cw - .01, .15, ld - .14, .05); R('sofa', a, .62, -hd + .17, cw - .03, .38, .15, .06, [-.18, 0, 0]); } R('rust', -hw + .38, .6, -hd + .33, .42, .38, .12, .055, [-.3, .2, .06]); break;
        }
        case 'dining': case 'outtable': {
          const od = k === 'outtable', wm = od ? 'larch' : 'wood', n = lw > 1.7 ? 3 : 2; R(wm, 0, .735, 0, lw, .035, ld, .012); for (const a of [-1, 1]) { R('black', a * (hw - .22), .36, 0, .05, .72, ld * .62, .006); R('black', a * (hw - .22), .02, 0, .06, .04, ld * .72, .006); }
          for (let i = 0; i < n; i++) { const a = -hw + lw * (i + .5) / n; chair(a, hd + .14, 1, 'black', od ? 'sofa' : 'ink'); chair(a, -hd - .14, -1, 'black', od ? 'sofa' : 'ink'); }
          C('pot', .1, .82, .02, .06, .045, .14, 24); for (let i = 0; i < 16; i++) { const q = rr(0, 6.28), s = rr(.03, .11); put(g, i % 3 ? 'leaf2' : 'straw', new THREE.PlaneGeometry(.035, .17), mx.clone().multiply(T(.1 + Math.cos(q) * s, .96 + rr(0, .08), .02 + Math.sin(q) * s)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rr(-.5, .5), q, rr(-.5, .5))))); }
          if (!od) { C('black', 0, 2.45, 0, .006, .006, .7, 8); C('black', 0, 2.79, 0, .05, .05, .02, 20); put(g, 'black', new THREE.CylinderGeometry(.05, .24, .2, 40, 1, true), mx.clone().multiply(T(0, 1.98, 0))); put(g, 'brass', new THREE.CylinderGeometry(.045, .232, .195, 40, 1, true).scale(-1, 1, 1), mx.clone().multiply(T(0, 1.978, 0))); C('lampw', 0, 1.95, 0, .05, .05, .06, 20); }
          for (const a of od ? [] : [-.55, .55]) { C('ceramic', a, .76, .2, .12, .09, .02, 28); C('ceramic', a, .79, -.2, .04, .03, .08, 20); } break;
        }
        case 'coffee': C('wood', 0, .36, 0, hw, hw, .035, 40); C('black', 0, .19, 0, .03, .03, .33, 16); C('black', 0, .015, 0, .2, .2, .02, 32); R('ink', .08, .393, .05, .22, .03, .3, .004, [0, .4, 0]); C('ceramic', -.14, .42, -.08, .045, .035, .09, 20); break;
        case 'tv': R('wood', 0, .3, 0, lw, .3, ld, .012); R('black', 0, .147, 0, lw - .1, .02, ld - .06, 0); for (let i = 1; i < 3; i++) R('black', -hw + lw * i / 3, .3, hd, .006, .28, .004, 0); R('screen', 0, 1.18, -hd + .035, 1.32, .76, .035, .008); R('ink', -hw + .25, .48, 0, .2, .05, .15, .004); C('pot', hw - .22, .54, 0, .06, .045, .17, 20); break;
        case 'counter': {
          R('black', 0, .05, -.03, lw, .1, ld - .08, 0); R('kitchen', 0, .47, -.012, lw, .74, ld - .03, .004); R('top', 0, .875, 0, lw, .04, ld + .02, .006); const n = Math.max(1, Math.round(lw / .6)); for (let i = 0; i <= n; i++) R('black', -hw + lw * i / n, .47, hd - .025, .005, .74, .006, 0); R('black', 0, .845, hd - .026, lw, .016, .008, 0);
          if (opt === 'sink' || opt === 'sinkhob') { const a = opt === 'sink' ? 0 : -lw * .22; R('chrome', a, .888, .02, .52, .012, .4, .004); R('black', a, .892, .02, .46, .008, .34, .003); C('chrome', a, 1.05, -.2, .012, .014, .32, 12); C('chrome', a, 1.21, -.12, .01, .01, .17, 12, [Math.PI / 2, 0, 0]); R('top', 0, 1.13, -hd + .01, lw, .47, .015, 0); }
          if (opt === 'hob') { R('screen', 0, .9, 0, .56, .008, .5, .003); R('top', 0, 1.2, -hd + .01, lw, .6, .015, 0); R('kitchen', 0, 2.0, -hd + .17, lw, .9, .34, .004); for (let i = 0; i <= 2; i++) R('black', -hw + lw * i / 2, 2.0, -hd + .341, .005, .9, .004, 0); R('lampw', 0, 1.545, -hd + .2, lw - .2, .008, .03, 0); R('black', 0, 1.0, .27, 0.001, .001, .001, 0); R('screen', 0, .47, hd - .02, .56, .52, .01, .006); }
          C('pot', hw - .3, .97, -.1, .05, .045, .15, 20); R('wood', hw - .55, .91, -.05, .3, .02, .2, .006); C('ceramic', -hw + .5, .945, -.05, .1, .06, .1, 28); break;
        }
        case 'fridge': R('kitchen', 0, 1.25, 0, lw, 2.4, ld, .006); R('black', 0, .9, hd + .001, lw, .006, .004, 0); R('black', -hw + .06, 1.3, hd + .015, .012, .5, .014, .004); break;
        case 'ward': { R(opt || 'white', 0, 1.26, 0, lw, 2.48, ld, .004); const n = Math.max(2, Math.round(lw / .5)); for (let i = 1; i < n; i++) R('black', -hw + lw * i / n, 1.26, hd, .004, 2.46, .004, 0); for (let i = 0; i < n; i++) R('wood', -hw + lw * (i + .5) / n + (i % 2 ? -1 : 1) * (lw / n / 2 - .05), 1.1, hd + .01, .016, .32, .02, .004); break; }
        case 'night': R('wood', 0, .28, 0, lw, .34, ld, .012); R('black', 0, .3, hd, lw - .04, .006, .004, 0); C('brass', .02, .5, -.02, .008, .008, .16, 10); C('brass', .02, .455, -.02, .06, .06, .01, 24); put(g, 'lampw', new THREE.SphereGeometry(.085, 24, 16), mx.clone().multiply(T(.02, .63, -.02))); break;
        case 'desk': { R('wood', 0, .735, 0, lw, .03, ld, .008); for (const a of [-1, 1]) R('black', a * (hw - .04), .36, 0, .03, .72, ld - .1, .004); chair(0, hd + .1, 1, 'black', 'rust'); R('screen', -.1, 1.0, -hd + .13, .55, .32, .02, .006); C('black', -.1, .8, -hd + .13, .012, .012, .12, 8); R('ink', hw - .2, .83, -hd + .14, .18, .16, .12, .004); C('brass', hw - .16, .93, 0, .008, .008, .36, 8); C('black', hw - .16, 1.1, .05, .05, .07, .06, 20); R('wood', 0, 1.6, -hd + .1, lw * .9, .025, .2, .004); for (let i = 0; i < 9; i++) R(['ink', 'rust', 'linen', 'sage'][i % 4], -lw * .38 + i * .045, 1.72, -hd + .1, .035, .19 + (i % 3) * .02, .15, .003); C('pot', lw * .3, 1.67, -hd + .1, .05, .04, .1, 20); break; }
        case 'toilet': R('ceramic', 0, .24, .04, .36, .3, ld - .12, .1); R('ceramic', 0, .405, .04, .37, .035, ld - .12, .016); R('white', 0, .6, -hd + .07, .5 > lw ? lw : .5, 1.15, .13, .006); R('chrome', 0, .98, -hd + .137, .2, .12, .006, .002); break;
        case 'basin': case 'vanity': { const big = k === 'vanity'; R('wood', 0, .6, 0, lw, big ? .44 : .3, ld, .008); R('ceramic', 0, .855, 0, lw * (big ? .62 : .95), .1, ld * .8, .045); R('top', 0, .81, 0, lw, .02, ld, .004); C('black', 0, 1.0, -hd + .06, .012, .012, .3, 12); C('black', 0, 1.14, -hd + .13, .01, .01, .15, 12, [Math.PI / 2, 0, 0]); if (big) { put(g, 'mirror', new THREE.CylinderGeometry(.38, .38, .015, 60), mx.clone().multiply(T(0, 1.6, -hd + .025)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); put(g, 'black', new THREE.CylinderGeometry(.392, .392, .012, 60), mx.clone().multiply(T(0, 1.6, -hd + .02)).multiply(new THREE.Matrix4().makeRotationX(Math.PI / 2))); } else R('mirror', 0, 1.5, -hd + .012, lw, .7, .01, 0); break; }
        case 'tub': { R('ceramic', 0, .29, hd - .03, lw, .58, .06, .025); R('ceramic', 0, .29, -hd + .04, lw, .58, .08, .025); R('ceramic', -hw + .05, .29, 0, .1, .58, ld, .025); R('ceramic', hw - .05, .29, 0, .1, .58, ld, .025); R('ceramic', 0, .14, 0, lw - .1, .08, ld - .08, .03); C('chrome', hw - .3, .78, -hd + .04, .012, .012, .02, 12); R('chrome', -hw + .02, 1.0, 0, .04, .06, .22, .01); C('chrome', -hw + .04, 1.6, 0, .008, .008, 1.2, 10); C('chrome', -hw + .2, 2.18, 0, .1, .1, .015, 30); const q = new THREE.BoxGeometry(.8, 1.4, .008); put('glass', 'glass', q, mx.clone().multiply(T(-hw + .4, 1.28, hd - .03))); break; }
        case 'washer': R('white', 0, .43, 0, lw - .01, .85, ld - .02, .015); C('black', 0, .43, hd - .008, .2, .2, .02, 40, [Math.PI / 2, 0, 0]); C('chrome', 0, .43, hd - .002, .225, .225, .012, 40, [Math.PI / 2, 0, 0]); break;
        case 'boiler': R('white', 0, 1.55, 0, lw - .04, .72, ld - .04, .03); for (const a of [-.12, 0, .12]) C('chrome', a, .65, -hd + .06, .011, .011, 1.1, 10); C('white', 0, 2.36, 0, .05, .05, .9, 20); break;
        case 'tank': C('white', 0, .75, 0, .24, .24, 1.4, 40); break;
        case 'shelf': for (const h of [.4, .85, 1.3, 1.75, 2.2]) { R('wood', 0, h, 0, lw, .025, ld, 0); for (let i = 0; i < 4; i++) R(['linen', 'sofa', 'ink'][(i + Math.round(h * 4)) % 3], -hw + .24 + i * (lw - .4) / 3.2, h + .13, 0, .34, .23, ld - .06, .02); } break;
      }
    };
    v.furn.forEach((f, i) => { alt({ furn: 'vstr' + i }); F(f); }); alt(null);
    if (o.real && v.id === 'A') soft(); if (o.real && v.kids) kids();
    // рейки за телевизором, ковры, картины, растения
    if (!o.edit) for (let y = .03; y < 2.98; y += .065) box('furn', 'wood', SL - .028, y, .0, SL, y + .036, 2.8);
    if (!o.real) { box('furn', 'rug', 2.55, .3, 0, 4.85, 2.75, .012); box('furn', 'rug', 6.55, .2, 0, 8.6, 2.75, .012); box('furn', 'rug', 10.35, .5, 0, 11.75, 2.1, .012); box('furn', 'rug', 10.4, 5.2, 0, 11.75, 6.9, .012); box('furn', 'ink', 2.95, 6.55, 0, 4.0, 7.15, .012); }
    const art = (x0, y, z, w, h, side) => { const g = new THREE.PlaneGeometry(w, h); g.userData.keepUV = true; const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * .8, u.getY(i)); const r = { W: Math.PI / 2, E: -Math.PI / 2, S: Math.PI, N: 0 }[side], mx = T(x0, z, -y).multiply(new THREE.Matrix4().makeRotationY(r)); put('furn', 'art', g, mx.clone().multiply(T(0, 0, .012))); put('furn', 'black', new THREE.BoxGeometry(w + .04, h + .04, .02), mx); };
    if (!o.real) art(9.302, 1.45, 1.72, .8, 1, 'E');
    // детская: кровать-домик, флажки, кубики, мячи (остальное готовые модели)
    function kids() {
      alt({ furn: 'k_dom' }); const px = [11.852, 12.768], py = [.26, 2.34], h1 = 1.36, h2 = 1.86, a = .024, mx = (px[0] + px[1]) / 2, P = (x0, y0, z0, x1, y1, z1) => put('furn', 'pine', rbox(x1 - x0, z1 - z0, y1 - y0, .006, 1), T((x0 + x1) / 2, (z0 + z1) / 2, -(y0 + y1) / 2));
      for (const x of px) { for (const y of py) P(x - a, y - a, 0, x + a, y + a, h1); P(x - a, py[0] - a, h1 - .048, x + a, py[1] + a, h1); }
      P(mx - a, py[0] - a, h2 - .03, mx + a, py[1] + a, h2 + .018); const w = mx - px[0], l = Math.hypot(w, h2 - h1) + .03, an = Math.atan2(h2 - h1, w);
      for (const y of py) for (const s of [-1, 1]) put('furn', 'pine', rbox(l, .048, .046, .006, 1), T(mx + s * w / 2, (h1 + h2) / 2 - .012, -y).multiply(new THREE.Matrix4().makeRotationZ(-s * an)));
      const C = ['kred', 'kwht', 'kyel', 'kblu', 'kgrn'];
      const flags = (x, y0, y1, z, sag, n, dir) => { // верёвка с флажками вдоль y; dir: куда смотрят
        const at = u => [x, y0 + (y1 - y0) * u, z - sag * 4 * u * (1 - u)];
        for (let i = 0; i < 16; i++) { const A = at(i / 16), B = at((i + 1) / 16), L = Math.hypot(B[1] - A[1], B[2] - A[2]); put('furn', 'kwht', new THREE.CylinderGeometry(.0035, .0035, L, 6, 1, true), T(x, (A[2] + B[2]) / 2, -(A[1] + B[1]) / 2).multiply(new THREE.Matrix4().makeRotationX(Math.atan2(-(B[1] - A[1]), B[2] - A[2])))); }
        for (let i = 0; i < n; i++) {
          const c = at((i + .5) / n), A = at((i + .14) / n), B = at((i + .86) / n), t = .01 * (i % 2 ? 1 : 0), q = [[x, A[2], -A[1]], [x, B[2], -B[1]], [x + dir * t, c[2] - .2, -c[1]]]; if (dir > 0) q.reverse();
          const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, .5, 1], 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute([dir, 0, 0, dir, 0, 0, dir, 0, 0], 3)); put('furn', C[i % 5], g);
        }
      };
      flags(px[0] - a - .006, py[0], py[1], h1 - .03, .1, 9, -1); alt({ furn: 'k_flag' }); flags(9.456, .12, 2.0, 2.42, .16, 9, 1);
      const cube = (m, x, y, z, s, r = 0, H = s, D = s) => put('furn', m, rbox(s, H, D, .004, 1), T(x, z + H / 2, -y).multiply(new THREE.Matrix4().makeRotationY(r)));
      { alt({ furn: 'k_kub' }); // домик из кубиков
        const X = 11.5, Y = 1.62, s = .062; cube('kred', X - s, Y, 0, s); cube('pine', X, Y, 0, s); cube('kblu', X + s, Y, 0, s); cube('kyel', X - s, Y, s, s); cube('kgrn', X + s, Y, s, s); cube('pine', X, Y, s * 2, s * 3, 0, s * .5, s); cube('kred', X, Y, s * 2.5, s); put('furn', 'kyel', new THREE.CylinderGeometry(.001, s * .72, s, 4, 1), T(X, s * 4, -Y).multiply(new THREE.Matrix4().makeRotationY(Math.PI / 4)));
        cube('kblu', X - .24, Y + .1, 0, s, .5); cube('kyel', X - .17, Y - .2, 0, s, 1); cube('kgrn', X + .05, Y - .22, 0, s, .2, s, s * 2);
      }
      alt({ furn: 'k_nit' }); for (const [x, y] of [[11.13, 1.62], [11.27, 1.62]]) put('furn', 'kwht', new THREE.CylinderGeometry(.002, .002, .56, 5, 1, true), T(x, 2.52, -y)); // нитки самолёта
      alt({ furn: 'k_pol' }); [['kblu', .15, .03], ['kyel', .17, .022], ['kred', .14, .034], ['kwht', .16, .026], ['kgrn', .15, .03], ['kblu', .17, .024]].reduce((y, [m, h, d]) => { put('furn', m, rbox(.13, h, d, .003, 1), T(9.6, .361 + h / 2, -(y + d / 2))); return y + d + .002; }, 1.165); // книжки
      for (const [m, y, z] of [['kyel', 1.6, .361], ['kred', 1.67, .361], ['kblu', 1.635, .423]]) cube(m, 9.61, y, z, .062, .1);
      for (const [m, x, y, z, r] of [['kred', 9.7, 1.3, .24, .092], ['kblu', 9.7, 1.53, .22, .08], ['kyel', 9.7, 1.73, .235, .088]]) put('furn', m, new THREE.SphereGeometry(r, 26, 18), T(x, z, -y)); alt(null);
    }
    // одеяла, пледы и подушки на готовых кроватях
    function soft() {
      const N = (a, b) => .006 * Math.sin(a * 9 + b * 5) + .005 * Math.sin(a * 23 - b * 11 + 1) + .003 * Math.sin(b * 37 + a * 13);
      const cloth = (mat, x0, y0, x1, y1, z, dr, r = .035, ends = [1, 1, 1, 1]) => { // прямоугольник ткани, свисает по краям на dr
        const prof = (s, a, b, ea, eb) => { const f = (q, e, sg) => { if (!e) return [e = sg < 0 ? a : b, 0]; const an = Math.min(Math.PI / 2, q / r); return [(sg < 0 ? a : b) + sg * r * Math.sin(an), r * (1 - Math.cos(an)) + Math.max(0, q - r * Math.PI / 2)]; }; return s < a ? f(a - s, ea, -1) : s > b ? f(s - b, eb, 1) : [s, 0]; };
        const L1 = dr + r * .57, nx = Math.round((x1 - x0 + 2 * L1) / .03), ny = Math.round((y1 - y0 + 2 * L1) / .03), g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) { const s = x0 - L1 + (p.getX(i) + .5) * (x1 - x0 + 2 * L1), t = y0 - L1 + (p.getY(i) + .5) * (y1 - y0 + 2 * L1), a = prof(s, x0, x1, ends[0], ends[1]), b = prof(t, y0, y1, ends[2], ends[3]), n = N(s, t), d = Math.max(a[1], b[1]); p.setXYZ(i, a[0] + (a[1] > .02 ? n * 1.5 : 0), z - d + n * (d > .02 ? .3 : 1), -(b[0] + (b[1] > .02 ? n * 1.5 : 0))); }
        g.computeVertexNormals(); put('furn', mat, g);
      };
      const pillow = (x, y, z, w, d, h, rot = 0, mat = 'duv') => { const g = new THREE.SphereGeometry(1, 28, 18), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), c = p.getY(i), m = Math.max(Math.abs(a), Math.abs(b), 1e-4), k = Math.hypot(a, b) / m, e = .82 + .18 * Math.min(1, m); p.setXYZ(i, a * Math.pow(k, .8) * w / 2 * e, Math.sign(c) * Math.pow(Math.abs(c), .75) * h / 2 + N(a * .3, b * .3) * .5, b * Math.pow(k, .8) * d / 2 * e); } g.computeVertexNormals(); put('furn', mat, g, T(x, z, -y).multiply(new THREE.Matrix4().makeRotationY(rot))); };
      alt({ furn: 's_b2' }); cloth('duvk', 11.94, .93, 12.72, 2.16, .535, .13, .035, [1, 1, 1, 1]); cloth('thrk', 11.925, .95, 12.735, 1.3, .558, .16); pillow(12.33, 2.0 + .02 - 1.62 + .1, .56, .62, .42, .13);
      alt({ furn: 's_b3' }); cloth('duv', 11.94, 5.14, 12.72, 6.37, .535, .13); cloth('thr2', 11.925, 5.85, 12.735, 6.35, .558, .16); pillow(12.33, 6.8, .56, .62, .42, .13);
      alt({ furn: 's_bat' }); // полотенце на рейлинге в ванной
      put('furn', 'black', new THREE.CylinderGeometry(.008, .008, .64, 12).rotateX(Math.PI / 2), T(7.51, 1.42, -5.25)); for (const a of [-.31, .31]) put('furn', 'black', new THREE.CylinderGeometry(.012, .012, .065, 12).rotateZ(Math.PI / 2), T(7.478, 1.42, -5.25 + a));
      { const g = new THREE.PlaneGeometry(1, 1, 24, 30), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getX(i) * .46, s = (p.getY(i) + .5) * 1.16, n = .006 * Math.sin(y * 21 + 1) * Math.min(1, Math.abs(s - .54) * 3) + .003 * Math.sin(y * 47); const a = s < .52 ? [7.487 + n * .3, .9 + s] : s > .56 ? [7.535 + n, 1.42 - (s - .56)] : [7.511 - .024 * Math.cos((s - .52) / .04 * Math.PI), 1.42 + .022 * Math.sin((s - .52) / .04 * Math.PI)]; p.setXYZ(i, a[0], a[1], -(5.25 + y)); } g.computeVertexNormals(); put('furn', 'thr2', g); }
      alt({ furn: 's_mas' }); cloth('thr', 7.3, .735, 7.95, 2.265, .634, .24); alt(null);
    }
    function plant(x, y, h, n, g = 'furn', z = 0) { put(g, 'pot', new THREE.CylinderGeometry(.17, .13, .32, 28), T(x, z + .16, -y)); for (let i = 0; i < n; i++) { const a = i * 2.4, s = rr(.12, .42), hh = rr(h * .45, h), q = new THREE.PlaneGeometry(.13, .34, 2, 4), p = q.attributes.position; for (let j = 0; j < p.count; j++) { const f = p.getY(j) / .34 + .5; p.setX(j, p.getX(j) * Math.sin(Math.PI * Math.min(1, f * .92 + .08))); p.setZ(j, -.1 * f * f); } q.computeVertexNormals(); const mx = T(x + Math.cos(a) * s, z + hh, -y + Math.sin(a) * s).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rr(.3, .9), -a + Math.PI / 2, 0, 'YXZ'))); put(g, i % 2 ? 'leaf' : 'leaf2', q, mx); const st = new THREE.CylinderGeometry(.005, .008, hh - .2, 5); put(g, 'leaf', st, T(x + Math.cos(a) * s * .5, z + .25 + (hh - .2) / 2, -y + Math.sin(a) * s * .5).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(Math.sin(a) * s / hh * .9, 0, -Math.cos(a) * s / hh * .9)))); } }
    if (!o.real) { plant(2.35, .32, 1.5, 26); plant(-.75, 6.9, 1.2, 22, 'site'); plant(-.75, 4.35, .9, 18, 'site'); }

    /* ---- участок ---- */
    const G = 'site', gz = Z.ground; put(G, 'grass', new THREE.CircleGeometry(90, 64).rotateX(-Math.PI / 2), T(5, gz, -3.65));
    box(G, 'gravel', -t, -t - .7, gz, L + t + .7, -t, gz + .03); box(G, 'gravel', -t, W + t, gz, L + t + .7, W + t + .7, gz + .03); box(G, 'gravel', L + t, -t, gz, L + t + .7, W + t, gz + .03);
    box(G, 'conc', 2.6, W + t, gz, 4.4, W + t + 1.5, -.16); box(G, 'conc', 2.6, W + t, -.16, 4.4, W + t + 1.1, -.02); // крыльцо
    for (let i = 0; i < 14; i++) box(G, 'pave', 2.75 + (i > 6 ? (i - 6) * .16 : 0), W + t + 1.65 + i * .62, gz, 4.25 + (i > 6 ? (i - 6) * .16 : 0), W + t + 2.17 + i * .62, gz + .04);
    for (let i = 0; i < 6; i++) box(G, 'pave', tx - 1.05 - i * .62, 1.3, gz, tx - .53 - i * .62, 2.9, gz + .04);
    const leafGeo = (a, b) => { const g = new THREE.BufferGeometry(); a /= 2; b /= 2; g.setAttribute('position', new THREE.Float32BufferAttribute([0, -b, 0, a, 0, 0, 0, b, 0, 0, -b, 0, 0, b, 0, -a, 0, 0], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(12).fill(0), 2)); return g; };
    const leafs = (cx, cy, cz, r, n, s, mats, flat = 1) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, b = Math.acos(rr(-1, 1)), q = r * Math.cbrt(rr(.25, 1)), g = leafGeo(s * rr(.55, .9), s * rr(.9, 1.35)); put(G, mats[i % mats.length], g, T(cx + q * Math.sin(b) * Math.cos(a), cz + q * Math.cos(b) * flat, -cy + q * Math.sin(b) * Math.sin(a)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rr(0, 6), rr(0, 6), rr(0, 6))))); } };
    const lod = o.leaf || 1.6;
    const tree = (x, y, h) => { put(G, 'bark', new THREE.CylinderGeometry(h * .009, h * .021, h * .92, 10), T(x, gz + h * .46, -y)); for (let i = 0; i < 9; i++) { const a = i * 2.4, z = h * (.34 + i * .062), l = h * .2 * (1 - i * .06), q = T(x + Math.cos(a) * l * .5, gz + z + l * .25, -y - Math.sin(a) * l * .5).multiply(new THREE.Matrix4().makeRotationY(a)).multiply(new THREE.Matrix4().makeRotationZ(-1.05)); put(G, 'bark', new THREE.CylinderGeometry(h * .003, h * .007, l * 1.1, 6), q); leafs(x + Math.cos(a) * l * .85, y + Math.sin(a) * l * .85, gz + z + l * .4, h * .13 * (1.15 - i * .05), Math.round(230 * lod), h * .02 / Math.sqrt(lod) + .02, ['leaf', 'leaf2', 'leaf'], .85); } leafs(x, y, gz + h * .88, h * .11, Math.round(260 * lod), h * .02 / Math.sqrt(lod) + .02, ['leaf2', 'leaf'], 1.3); };
    for (const q of o.trees || (o.les ? [] : 0) || [[18, 13.5, 9.5], [21, 4.5, 11], [18.5, -8, 8], [-13, 18, 10], [-6, 24, 8.5], [13, 22, 11], [25, -9, 12], [27, 13, 12], [3, 24.5, 12]]) tree(...q);
    const tuft = (x, y, h, n, mt) => { for (let i = 0; i < n; i++) { const a = rnd() * 6.283, s = rr(.02, .16), g = new THREE.PlaneGeometry(.014, h * rr(.7, 1.1), 1, 3), p = g.attributes.position, hh = h, lean = rr(.1, .45); for (let j = 0; j < p.count; j++) { const f = p.getY(j) / hh + .5; p.setX(j, p.getX(j) * (1 - f * .8)); p.setZ(j, lean * f * f * hh); } g.computeVertexNormals(); put(G, mt, g, T(x + Math.cos(a) * s, gz + hh * .45, -y + Math.sin(a) * s).multiply(new THREE.Matrix4().makeRotationY(a))); } };
    for (let i = 0; i < 15; i++) tuft(5.6 + i * .52 + rr(-.1, .1), -t - 1.0 + rr(-.12, .12), rr(.6, 1.0), 46, i % 3 ? 'straw' : 'leaf2'); for (let i = 0; i < 9; i++) tuft(5.2 + i * .75, W + t + 1.0 + rr(-.1, .1), rr(.5, .85), 40, i % 2 ? 'straw' : 'leaf2'); for (let i = 0; i < 8; i++) tuft(tx - .5 + rr(-.1, .1), 4.7 + i * .42, rr(.6, 1.0), 44, i % 3 ? 'straw' : 'leaf2');
    if (!o.les) for (let i = 0; i < 46; i++) leafs(-16 + i * .95, 27 + rr(-.3, .3), gz + .8, .95, Math.round(70 * lod), .2 / Math.sqrt(lod), ['hedge', 'leaf'], .95); // живая изгородь на границе участка
    if (!o.les) for (let i = 0; i < 40; i++) leafs(29.5, -15 + i * 1.0, gz + .8, .95, Math.round(70 * lod), .2 / Math.sqrt(lod), ['hedge', 'leaf'], .95);
    if (o.yard) { for (let i = 0; i < 46; i++) leafs(-19.5 + rr(-.4, .4), -23 + i * 1.08, gz + 1, 1.2, Math.round(110 * lod), .2 / Math.sqrt(lod), ['hedge', 'leaf'], 1.15); for (let i = 0; i < 50; i++) leafs(-19 + i * 1.0, -23.5 + rr(-.4, .4), gz + 1, 1.2, Math.round(110 * lod), .2 / Math.sqrt(lod), ['hedge', 'leaf'], 1.15); } // для фото из комнат: зелень и с запада, и с юга
    if (o.grass) for (let i = 0; i < o.grass; i++) { const gc = o.grassAt || [5, 3.65, 20], r = gc[2] * Math.sqrt(rnd()), a = rnd() * 6.283, x = gc[0] + Math.cos(a) * r, y = gc[1] + Math.sin(a) * r; if (x > tx - .45 && x < L + t + .75 && y > -t - .75 && y < W + t + .75) continue; if (x > 2.6 && x < 5.6 && y > W) continue; if (x < tx && y > 1.2 && y < 3 && x > tx - 4.2) continue; const h = rr(.03, .1), g = new THREE.BufferGeometry(), b = rnd() * 6.283, w = rr(.0025, .005), lx = rr(-.05, .05), ly = rr(-.05, .05), cx = Math.cos(b) * w, sx = Math.sin(b) * w; g.setAttribute('position', new THREE.Float32BufferAttribute([x - cx, gz, -y - sx, x + cx, gz, -y + sx, x + lx, gz + h, -y + ly], 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1], 2)); put(G, i % 3 ? 'blade' : 'leaf2', g); }

    /* ---- готовые сетки ---- */
    const groups = {};
    for (const k in bins) {
      const [g, mt] = k.split('|'), b = bins[k], ge = new THREE.BufferGeometry();
      ge.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(b.u, 2));
      const mesh = new THREE.Mesh(ge, M[mt]); mesh.name = k; mesh.castShadow = mt !== 'glass' && mt !== 'grass'; mesh.receiveShadow = mt !== 'glass'; (groups[g] ||= new THREE.Group()).add(mesh);
    }
    for (const g in groups) { groups[g].name = g; root.add(groups[g]); }
    const region = r => { const c = r === 'yug' ? { metal: '#d9d4c8', roof: '#c3bdb0', trim: '#4a4f50' } : { metal: '#4a545a', roof: '#343d41', trim: '#1d2224' }; for (const k in c) M[k].color.set(c[k]); if (groups.shut) groups.shut.visible = r === 'yug'; };
    region(o.region || 'mo');
    return { root, groups, M, region, doors };
  }

  /* небо: панорама с облаками и солнцем (линейные значения, half float) */
  function sky(THREE, o = {}) {
    const w = o.w || 1024, h = w / 2, d = new Uint16Array(w * h * 4), hf = THREE.DataUtils.toHalfFloat, S = new THREE.Vector3(...(o.sun || [-.62, .52, .5])).normalize(), dusk = o.dusk;
    const hash = (x, y, z) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
    const nz = (x, y, z) => { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = a => a * a * (3 - 2 * a), u = f(x - i), v = f(y - j), q = f(z - k), l = (a, b, c) => a + (b - a) * c; return l(l(l(hash(i, j, k), hash(i + 1, j, k), u), l(hash(i, j + 1, k), hash(i + 1, j + 1, k), u), v), l(l(hash(i, j, k + 1), hash(i + 1, j, k + 1), u), l(hash(i, j + 1, k + 1), hash(i + 1, j + 1, k + 1), u), v), q); };
    const fbm = (x, y, z) => { let a = .5, s = 0; for (let i = 0; i < 5; i++) { s += a * nz(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= .5; } return s; };
    const mix = (a, b, k) => a.map((q, i) => q + (b[i] - q) * k), D3 = new THREE.Vector3(), ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const th = (j + .5) / h * Math.PI - Math.PI / 2, ph = ((i + .5) / w - .5) * 2 * Math.PI; // направление как в three: u=atan2(z,x)
      D3.set(Math.cos(th) * Math.cos(ph), Math.sin(th), Math.cos(th) * Math.sin(ph)); const y = D3.y, c = D3.dot(S); let q;
      if (dusk) { q = mix([.62, .36, .2], [.05, .1, .24], Math.pow(Math.max(0, y), .42)); q = mix(q, [1.3, .62, .24], .7 * Math.pow(Math.max(0, c), 6) * (1 - Math.min(1, Math.max(0, y) * 2.2))); }
      else { q = mix([.64, .8, .98], [.09, .25, .64], Math.pow(Math.max(0, y), .55)); q = mix(q, [1.25, 1.15, 1], .4 * Math.pow(Math.max(0, c), 10)); }
      if (y > .015) { const k = 1.6 / (y + .22), f = fbm(D3.x * k + 5, y * 2 + 3, D3.z * k + 9), a = ss(.5, .72, f) * ss(.015, .2, y) * (dusk ? .55 : .85); q = mix(q, dusk ? [.5, .33, .33] : [1.25, 1.24, 1.22], a); }
      if (y < 0) q = mix(dusk ? [.1, .09, .06] : [.24, .28, .16], q, ss(-.03, 0, y));
      if (!o.noSun && c > Math.cos(o.sunR || .022)) { const s = o.sunI || 1500; q = [s, s * .9, s * .74]; }
      const p = (j * w + i) * 4; d[p] = hf(Math.min(60000, q[0] * (o.k || 1))); d[p + 1] = hf(Math.min(60000, q[1] * (o.k || 1))); d[p + 2] = hf(Math.min(60000, q[2] * (o.k || 1))); d[p + 3] = hf(1);
    }
    const x = new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType); x.mapping = THREE.EquirectangularReflectionMapping; x.magFilter = x.minFilter = THREE.LinearFilter; x.wrapS = THREE.RepeatWrapping; x.needsUpdate = true; x.userData = { sun: S }; return x;
  }

  const SPOTS = [ // точки панорам: x, y, высота глаз, начальный взгляд на точку
    { id: 'gostinaya', n: 'Гостиная', p: [2.3, 3.55, 1.6], look: [4.4, .9] },
    { id: 'kuhnya', n: 'Кухня', p: [.65, 4.55, 1.6], look: [2.1, 6.9] },
    { id: 'spalnya1', n: 'Спальня 1', p: [6.45, 2.55, 1.6], look: [8.6, 1.1] },
    { id: 'spalnya2', n: 'Детская', p: [10.15, 2.5, 1.6], look: [11.9, .75] },
    { id: 'spalnya3', n: 'Спальня 2', p: [10.2, 4.8, 1.6], look: [11.8, 6.7] },
    { id: 'vannaya', n: 'Ванная', p: [8.15, 4.75, 1.6], look: [8.75, 6.6] },
    { id: 'terrasa', n: 'Терраса', p: [-2.55, 3.1, 1.6], look: [-1.1, 6.6] },
  ];
  return { build, sky, SPOTS };
})(House, Draw);
