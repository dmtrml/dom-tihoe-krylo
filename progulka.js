/* Прогулка по дому A: готовые модели (mebel.js) + заранее посчитанный свет (svet/).
   prep() одинаково режет дом на поверхности и для расчёта света (svet.html), и для показа, поэтому порядок точек совпадает. */
const Walk = (() => {
  const SUN = [-.62, .4, .46], ESUN = [9.9, 8.9, 7.3], ATLAS = 2048;
  const TEXN = ['oak', 'wood', 'wtile', 'wool'];

  /* ---- комнаты: по ним делим поверхности, отражения и яркость ---- */
  function zones(v, t) {
    const z = []; for (const r of v.rooms) for (const q of r.r) z.push({ id: r.id, q });
    z.push({ id: 'ter', q: [-3.5, -t, -t, 7.3 + t] }); return z;
  }
  const near = (Z, x, y) => { let b = 0, d = 1e9; Z.forEach((z, i) => { const q = z.q, a = Math.max(q[0] - x, 0, x - q[2]), c = Math.max(q[1] - y, 0, y - q[3]), e = a * a + c * c; if (e < d - 1e-9) { d = e; b = i; } }); return b; };

  /* ---- разбор дома ---- */
  function prep(THREE, S, mebel, v) {
    const t = House.WALL.mo, Z = zones(v, t), L = v.L, W = House.W, out = {}, charts = [], hide = [];
    const bin = (mat, room, kind, g) => out[g + '|' + mat + '|' + room + '|' + kind] ||= { mat, room, kind, g, p: [], n: [], u: [], l: [] };
    const P = [], N = [], U = [], sub = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), d3 = (a, b) => [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = a => Math.hypot(...a);
    S.root.updateMatrixWorld(true);
    for (const gn in S.groups) {
      if (gn === 'site' || gn === 'glass' || gn === 'shut') continue;
      for (const m of S.groups[gn].children) {
        const mt = m.name.split('|')[1], ap = m.geometry.attributes.position.array, an = m.geometry.attributes.normal.array, au = m.geometry.attributes.uv.array, n = ap.length / 9, own = gn.startsWith('door') ? gn : 'house';
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < 6; j++) { const k = i * 3 + j; if (k * 3 >= ap.length) { P[j] = null; continue; } P[j] = [ap[k * 3], ap[k * 3 + 1], ap[k * 3 + 2]]; N[j] = [an[k * 3], an[k * 3 + 1], an[k * 3 + 2]]; U[j] = [au[k * 2], au[k * 2 + 1]]; }
          const eq = (a, b) => a && b && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 1e-5;
          const quad = eq(P[1], P[3]) && eq(P[2], P[5]) && Math.abs(P[0][0] + P[4][0] - P[1][0] - P[2][0]) + Math.abs(P[0][1] + P[4][1] - P[1][1] - P[2][1]) + Math.abs(P[0][2] + P[4][2] - P[1][2] - P[2][2]) < 1e-4;
          const a = P[0], b = P[1], c = quad ? P[4] : P[2], d = P[2], cen = quad ? sub(a, c, .5) : [(a[0] + b[0] + d[0]) / 3, (a[1] + b[1] + d[1]) / 3, (a[2] + b[2] + d[2]) / 3];
          const nn = N[0], x = cen[0] + nn[0] * .1, z = cen[1] + nn[1] * .02, y = -(cen[2] + nn[2] * .1), room = near(Z, x, y), rid = Z[room].id, inside = x > -.02 && x < L + .02 && y > -.02 && y < W + .02;
          const drop = (nn[1] < -.9 && cen[1] < .01) || mt === 'roof' || mt === 'conc' && cen[1] < -.02 || (mt === 'metal' && cen[0] > .1) || (gn === 'roof' && cen[0] > .4) || (gn === 'ceil' && nn[1] > .5);
          if (drop) { hide.push(...a, ...b, ...d); if (quad) { hide.push(...b, ...c, ...d); i++; } continue; }
          if (!quad) { const B = bin(mt, room, 'V', own); for (let j = 0; j < 3; j++) { B.p.push(...P[j]); B.n.push(...N[j]); B.u.push(...U[j]); } continue; }
          i++;
          const e1 = d3(a, b), e2 = d3(a, d), l1 = len(e1), l2 = len(e2), flat = Math.abs(N[0][0] * N[4][0] + N[0][1] * N[4][1] + N[0][2] * N[4][2]) > .9999 && Math.abs(N[0][0] * N[1][0] + N[0][1] * N[1][1] + N[0][2] * N[1][2]) > .9999;
          const chart = own === 'house' && flat && l1 > .08 && l2 > .08 && l1 * l2 > .03 && z > -.03 && z < 3.2 && (inside ? z < 2.81 : rid === 'ter' || l1 * l2 > .06);
          if (chart) { const B = bin(mt, room, 'L', own); charts.push({ a, e1, e2, l1, l2, n: nn, room, k: rid === 'ter' ? 1.7 : 1, B, at: B.p.length / 3 }); for (const [q, w] of [[a, 0], [b, 1], [d, 2], [b, 3], [c, 4], [d, 5]]) { B.p.push(...q); B.n.push(...N[w]); B.u.push(...U[w]); B.l.push(0, 0); } continue; }
          const B = bin(mt, room, 'V', own), n1 = Math.max(1, Math.min(12, Math.ceil(l1 / .35))), n2 = Math.max(1, Math.min(12, Math.ceil(l2 / .35))), at = (A, s, q) => sub(sub(A[0], A[1], s), sub(A[2], A[4], s), q);
          for (let q = 0; q < n2; q++) for (let s = 0; s < n1; s++) for (const [ds, dq] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const k = (s + ds) / n1, h = (q + dq) / n2; B.p.push(...at(P, k, h)); B.n.push(...at(N, k, h)); B.u.push(...at(U, k, h)); }
        }
      }
    }
    /* раскладка поверхностей по карте света */
    let tx = .0135, H; for (; ; tx *= 1.04) { for (const c of charts) { c.w = Math.max(3, Math.ceil(c.l1 / (tx * c.k)) + 1); c.h = Math.max(3, Math.ceil(c.l2 / (tx * c.k)) + 1); c.sw = c.h > c.w; } const o = charts.slice().sort((a, b) => Math.min(b.w, b.h) - Math.min(a.w, a.h) || b.at - a.at); let x = 2, y = 2, r = 0; for (const c of o) { const w = Math.max(c.w, c.h), h = Math.min(c.w, c.h); if (x + w + 2 > ATLAS) { x = 2; y += r + 3; r = 0; } c.x = x; c.y = y; x += w + 3; r = Math.max(r, h); } H = y + r + 2; if (H <= ATLAS) break; }
    for (const c of charts) [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]].forEach(([s, q], j) => { const u = c.sw ? q * (c.h - 1) : s * (c.w - 1), w = c.sw ? s * (c.w - 1) : q * (c.h - 1); c.B.l[(c.at + j) * 2] = (c.x + .5 + u) / ATLAS; c.B.l[(c.at + j) * 2 + 1] = (c.y + .5 + w) / ATLAS; });
    /* сетки */
    const root = new THREE.Group(), list = [], fa = (a, n) => new THREE.Float32BufferAttribute(a, n);
    for (const k in out) {
      const b = out[k], g = new THREE.BufferGeometry(); g.setAttribute('position', fa(b.p, 3)); g.setAttribute('normal', fa(b.n, 3)); g.setAttribute('uv', fa(b.u, 2)); if (b.kind === 'L') g.setAttribute('luv', fa(b.l, 2));
      const m = new THREE.Mesh(g, S.M[b.mat]); m.name = k; m.userData = { mat: b.mat, room: b.room, kind: b.kind, g: b.g, house: 1 }; m.castShadow = m.receiveShadow = true; root.add(m); list.push(m);
    }
    for (const m of mebel.children.slice()) { const e = m.matrix.elements, g = new THREE.BufferGeometry(); for (const a in m.geometry.attributes) g.setAttribute(a, m.geometry.attributes[a]); g.setIndex(m.geometry.index); m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(m.matrix); m.geometry = g; m.userData.room = near(Z, c.x, -c.z); m.userData.kind = 'V'; root.add(m); list.push(m); }
    root.updateMatrixWorld(true);
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', fa(hide, 3)); hg.computeVertexNormals();
    const vert = list.filter(m => m.userData.kind === 'V'); let nv = 0; for (const m of vert) { m.userData.at = nv; nv += m.geometry.attributes.position.count; }
    return { root, list, vert, nv, charts, texel: tx, height: H, zones: Z, hidden: hg };
  }

  /* точки, в которых считаем свет: сначала карта, потом вершины */
  function points(THREE, R) {
    const m = ATLAS * ATLAS, A = new Float32Array(m * 4), B = new Float32Array(m * 4), eps = .004;
    for (const c of R.charts) for (let j = 0; j < c.h; j++) for (let i = 0; i < c.w; i++) {
      const s = Math.min(1 - eps / c.l1, Math.max(eps / c.l1, i / (c.w - 1))), q = Math.min(1 - eps / c.l2, Math.max(eps / c.l2, j / (c.h - 1))), k = ((c.y + (c.sw ? i : j)) * ATLAS + c.x + (c.sw ? j : i)) * 4;
      for (let e = 0; e < 3; e++) { A[k + e] = c.a[e] + c.e1[e] * s + c.e2[e] * q; B[k + e] = c.n[e]; } A[k + 3] = 1;
    }
    const rows = Math.ceil(R.nv / ATLAS), C = new Float32Array(rows * ATLAS * 4), D = new Float32Array(rows * ATLAS * 4), p = new THREE.Vector3(), nm = new THREE.Matrix3();
    for (const o of R.vert) { const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; nm.getNormalMatrix(o.matrixWorld); for (let i = 0; i < P.count; i++) { const k = (o.userData.at + i) * 4; p.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); C[k] = p.x; C[k + 1] = p.y; C[k + 2] = p.z; C[k + 3] = 1; p.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); D[k] = p.x; D[k + 1] = p.y; D[k + 2] = p.z; } }
    return { A, B, C, D, rows };
  }

  /* проёмы окон: через них в дом идёт небо */
  function portals(v, t) { return v.ext.filter(q => q.k !== 'entry').map(q => { const z = q.sill + .06, h = q.h - .12, a = q.p + .06, w = q.w - .12, S = { S: [[a, z, t / 2], [w, 0, 0], [0, 0, -1]], N: [[a, z, -(7.3 + t / 2)], [w, 0, 0], [0, 0, 1]], W: [[-t / 2, z, -a], [0, 0, -w], [1, 0, 0]], E: [[v.L + t / 2, z, -a], [0, 0, -w], [-1, 0, 0]] }[q.s]; return { o: S[0], u: S[1], v: [0, h, 0], n: S[2], a: w * h }; }); }

  async function textures(THREE, base = '') { const T = new THREE.TextureLoader(), r = {}; await Promise.all(TEXN.map(async k => { const [d, n] = await Promise.all([T.loadAsync(base + 'tex/' + k + '_d.webp'), T.loadAsync(base + 'tex/' + k + '_n.webp')]); r[k] = { d, n }; })); return r; }

  /* лес вокруг участка: две круговые картинки с прозрачным небом, сняты в Blender из середины дома (design/instrumenty/blender/les.py, числа оттуда).
     dal: луг ложится на землю от r[0] м и плавно проступает до r[1], дальше на стену леса; blizh: берёзы и кусты ближе, поэтому при ходьбе они сдвигаются относительно леса */
  const LES = { c: [4.7, 3.65], eye: 1.6, gz: -.3, dal: { lat: [-9, 24], r: [13, 20, 32] }, blizh: { lat: [-6.5, 35], r: [0, 0, 22] } };
  function forest(THREE, k, t, uni, TONE, TOUT) {
    const q = LES[k], R = q.r[2], n = 160, rows = [], p = [], a = [], I = [], rad = Math.PI / 180, top = LES.eye + R * Math.tan(q.lat[1] * rad);
    if (q.r[0]) for (let i = 0; i <= 12; i++) { const r = q.r[0] * Math.pow(R / q.r[0], i / 12), f = Math.min(1, (r - q.r[0]) / (q.r[1] - q.r[0])); rows.push([r, LES.gz + .015, f * f * (3 - 2 * f)]); }
    if (!q.r[0]) rows.push([R, LES.gz, 0], [R, LES.gz + .35, 1]); else rows.push([R, LES.gz, 1]); rows.push([R, top, 1]); // низ ближнего кольца тает в траве
    for (const [r, y, f] of rows) for (let i = 0; i <= n; i++) { const w = i / n * 2 * Math.PI; p.push(LES.c[0] + r * Math.cos(w), y, -LES.c[1] - r * Math.sin(w)); a.push(1 - i / n, f); }
    for (let j = 0; j < rows.length - 1; j++) for (let i = 0; i < n; i++) { const e = j * (n + 1) + i, b = e + n + 1; I.push(e, e + 1, b, e + 1, b + 1, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('ua', new THREE.Float32BufferAttribute(a, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: t }, lat: { value: new THREE.Vector2(q.lat[0] * rad, q.lat[1] * rad) }, ce: { value: new THREE.Vector3(LES.c[0], LES.eye, -LES.c[1]) }, ...uni }, vertexShader: 'attribute vec2 ua; varying vec2 vA; varying vec3 vW; void main(){ vA = ua; vW = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: TONE + 'varying vec2 vA; varying vec3 vW; uniform sampler2D t; uniform vec2 lat; uniform vec3 ce; uniform float uK; void main(){ vec3 d = vW - ce; vec4 q = texture2D(t, vec2(vA.x, (atan(d.y, length(d.xz)) - lat.x) / (lat.y - lat.x))); gl_FragColor = vec4(q.rgb * q.rgb * 2. * uK, q.a * vA.y); ' + TOUT + ' }' }));
    m.renderOrder = q.r[0] ? -3 : -2; m.name = 'les-' + k; m.frustumCulled = false; return m;
  }
  /* лес вокруг вращаемой модели дома: те же две картинки, но камера здесь летает в 7-45 м от дома, поэтому опушка стоит дальше и в несколько рядов: при повороте ряды сдвигаются, сверху за первым видны следующие.
     ряд: картинка, радиус, сколько раз повторить картинку по кругу и высота (вместе дают рост деревьев 12-15 м), сдвиг, угол земли на картинке, дымка. За домом от солнца всегда освещённая часть картинки. Стена видна только изнутри круга: когда камера за рядом, он тает и дом не закрывает */
  const OPUSHKA = [['dal', 200, 5, .2, .3, -3.1, .3], ['dal', 130, 4, .28, .04, -3.1, .16], ['dal', 86, 3, .4, -.05, -3.1, .06], ['dal', 58, 2, .55, 0, -3.7, 0], ['blizh', 36, 2, .55, 0, -5.2, 0]];
  const krai = w => 1 + .13 * Math.sin(2 * w + .6) + .07 * Math.sin(5 * w + 2) + .03 * Math.sin(11 * w); // опушка не по циркулю
  function around(THREE, les, grass) {
    const G = new THREE.Group(), rad = Math.PI / 180, n = 160;
    OPUSHKA.forEach(([k, R, m2, h, turn, low, haze], j) => {
      const q = LES[k], top = LES.gz + R * h * (Math.tan(q.lat[1] * rad) - Math.tan(low * rad)), g = new THREE.CylinderGeometry(R, R, top - LES.gz, n, 1, true), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) { const f = krai(Math.atan2(-P.getZ(i), P.getX(i))); P.setX(i, P.getX(i) * f); P.setZ(i, P.getZ(i) * f); }
      const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: { value: les[k === 'dal' ? 0 : 1] }, q: { value: new THREE.Vector4(q.lat[0] * rad, q.lat[1] * rad, Math.tan(low * rad), 1 / (R * h)) }, f: { value: new THREE.Vector4(.89 + m2 * .36 + turn, haze, LES.gz, k === 'dal' ? .5 : .3) }, m: { value: m2 }, ce: { value: new THREE.Vector2(LES.c[0], -LES.c[1]) } },
        vertexShader: 'varying vec3 vW; varying float vU; void main(){ vU = uv.x; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
        fragmentShader: 'varying vec3 vW; varying float vU; uniform sampler2D t; uniform vec4 q, f; uniform vec2 ce; uniform float m; void main(){ float y = vW.y - f.z; vec4 c = texture2D(t, vec2(f.x - vU * m, (atan(q.z + y * q.w) - q.x) / (q.y - q.x))); vec3 r = mix(c.rgb * c.rgb * 2., vec3(.52, .64, .74), f.y); float s = dot(normalize(vW.xz - cameraPosition.xz), normalize(vW.xz - ce)); gl_FragColor = vec4(r, c.a * smoothstep(0., f.w, y) * smoothstep(.04, .3, s));\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' }));
      m.position.set(LES.c[0], (top + LES.gz) / 2, -LES.c[1]); m.renderOrder = j - 9; m.name = 'opushka-' + R; m.frustumCulled = false; G.add(m);
    });
    // земля: у дома прежний газон, к опушке темнее и желтее, дальше лесная подстилка. Числа: радиус, цвет, плотность
    const p = [], c = [], u = [], I = [], ring = [[20, 1, 1, 1, 0], [30, .8, .82, .62, .85], [46, .62, .6, .4, 1], [60, .22, .26, .16, 1], [240, .2, .26, .17, 1]];
    ring.forEach(([r, ...q], j) => { for (let i = 0; i <= n; i++) { const w = i / n * 2 * Math.PI, f = r * krai(w), x = LES.c[0] + f * Math.cos(w), z = -LES.c[1] - f * Math.sin(w), k = j * (n + 1) + i, o = k - n - 1; p.push(x, LES.gz + .02, z); c.push(...q); u.push(x, -z); if (j && i) I.push(o - 1, k - 1, o, o, k - 1, k); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(I);
    const m = new THREE.Mesh(g, Object.assign(grass.clone(), { vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.receiveShadow = true; m.renderOrder = -10; m.name = 'opushka-zemlya'; G.add(m); return G;
  }
  const lesTex = (THREE, base, phone) => Promise.all(['dal', 'blizh'].map(k => new THREE.TextureLoader().loadAsync(base + 'les/' + k + (phone ? '-m' : '') + '.webp').then(x => { x.wrapS = THREE.RepeatWrapping; x.anisotropy = 4; return x; }))).catch(e => (console.warn('лес не загрузился', e), null)); // без картинок останется прежний участок

  /* ================= показ ================= */
  const EXPO = { ter: .85, bat: 3, wc: 3.4, b3: 2.9, sto: 4, tec: 3, def: 2.5 };
  const NAMES = { liv: 'Гостиная', kit: 'Кухня', mas: 'Спальня 1', b2: 'Детская', b3: 'Спальня 2', hal: 'Прихожая', wc: 'Туалет', tec: 'Котельная', bat: 'Ванная', cor: 'Коридор', sto: 'Кладовая', ter: 'Терраса' };
  const EYE = 1.6;

  /* проходимость: сетка 5 см, расстояние до ближайшего препятствия */
  function floorGrid(THREE, R, v, pass) {
    const c = .05, X0 = -3.6, Y0 = -.4, nx = Math.ceil((v.L + .4 - X0) / c), ny = Math.ceil((7.7 - Y0) / c), D = new Float32Array(nx * ny), id = (x, y) => Math.floor((y - Y0) / c) * nx + Math.floor((x - X0) / c), t = House.WALL.mo;
    const free = [...v.rooms.flatMap(r => r.r), ...v.doors.map(d => d.d === 'h' ? [d.p, d.at - .01, d.p + d.w, d.at + House.T + .01] : [d.at - .01, d.p, d.at + House.T + .01, d.p + d.w]), [-2.95, -t + .05, -t, 7.3 + t - .05], pass];
    for (const q of free) for (let y = q[1] + c / 2; y < q[3]; y += c) for (let x = q[0] + c / 2; x < q[2]; x += c) D[id(x, y)] = 99;
    const p = [0, 1, 2].map(() => new THREE.Vector3());
    for (const m of R.list) {
      if (m.userData.g && m.userData.g !== 'house') continue; if (/^rug/.test(m.userData.key || '')) continue; const P = m.geometry.attributes.position, I = m.geometry.index, n = I ? I.count : P.count;
      for (let i = 0; i < n; i += 3) {
        let lo = 9, hi = -9; for (let j = 0; j < 3; j++) { p[j].fromBufferAttribute(P, I ? I.getX(i + j) : i + j).applyMatrix4(m.matrixWorld); lo = Math.min(lo, p[j].y); hi = Math.max(hi, p[j].y); } if (hi < .14 || lo > 1.75) continue;
        const k = Math.min(400, Math.ceil(Math.max(p[0].distanceTo(p[1]), p[1].distanceTo(p[2]), p[2].distanceTo(p[0])) / .045));
        for (let a = 0; a <= k; a++) for (let b = 0; b <= k - a; b++) { const u = a / k, w = b / k, q = 1 - u - w, h = p[0].y * q + p[1].y * u + p[2].y * w; if (h < .14 || h > 1.75) continue; const x = p[0].x * q + p[1].x * u + p[2].x * w, y = -(p[0].z * q + p[1].z * u + p[2].z * w); if (x > X0 && y > Y0 && x < v.L + .4 && y < 7.7) D[id(x, y)] = 0; }
      }
    }
    const S2 = Math.SQRT2; for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const i = y * nx + x; D[i] = Math.min(D[i], D[i - 1] + 1, D[i - nx] + 1, D[i - nx - 1] + S2, D[i - nx + 1] + S2); } for (let y = ny - 2; y > 0; y--) for (let x = nx - 2; x > 0; x--) { const i = y * nx + x; D[i] = Math.min(D[i], D[i + 1] + 1, D[i + nx] + 1, D[i + nx + 1] + S2, D[i + nx - 1] + S2); }
    const r = .21 / c, d = (x, y) => x > X0 && y > Y0 && x < X0 + nx * c && y < Y0 + ny * c ? D[id(x, y)] : 0, ok = (x, y) => d(x, y) >= r;
    const nearest = (x, y) => { if (ok(x, y)) return [x, y]; for (let q = 1; q < 60; q++) { let b = null, e = 1e9; for (let a = 0; a < 40; a++) { const X = x + Math.cos(a * .157) * q * c, Y = y + Math.sin(a * .157) * q * c; if (ok(X, Y)) { const w = -d(X, Y); if (w < e) { e = w; b = [X, Y]; } } } if (b) return b; } return null; };
    const line = (a, b, k = r) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(l / .03); for (let i = 0; i <= n; i++) if (d(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n) < k) return false; return true; };
    function path(from, to) {
      const s = nearest(...from), g = nearest(...to); if (!s || !g) return null; const a = id(...s), b = id(...g), G = new Float32Array(nx * ny).fill(1e9), prev = new Int32Array(nx * ny).fill(-1), H = [], gx = b % nx, gy = b / nx | 0;
      const push = (f, i) => { H.push([f, i]); let k = H.length - 1; while (k) { const u = k - 1 >> 1; if (H[u][0] <= H[k][0]) break; [H[u], H[k]] = [H[k], H[u]]; k = u; } }, pop = () => { const o = H[0], l = H.pop(); if (H.length) { H[0] = l; let k = 0; for (; ;) { let q = 2 * k + 1; if (q >= H.length) break; if (q + 1 < H.length && H[q + 1][0] < H[q][0]) q++; if (H[k][0] <= H[q][0]) break; [H[q], H[k]] = [H[k], H[q]]; k = q; } } return o; };
      G[a] = 0; push(0, a); while (H.length) { const [f, i] = pop(); if (i === b) break; const x = i % nx, y = i / nx | 0; if (f > G[i] + Math.hypot(x - gx, y - gy) + 1e-3) continue; for (let e = -1; e < 2; e++) for (let w = -1; w < 2; w++) { if (!e && !w) continue; const j = i + e * nx + w; if (!(D[j] >= r)) continue; const n = G[i] + Math.hypot(e, w) * (1 + 1.2 * Math.max(0, 1 - (D[j] - r) / 5)); if (n < G[j] - 1e-6) { G[j] = n; prev[j] = i; push(n + Math.hypot(x + w - gx, y + e - gy), j); } } }
      if (prev[b] < 0 && a !== b) return null; const pts = []; for (let i = b; i >= 0; i = prev[i]) pts.push([X0 + (i % nx + .5) * c, Y0 + ((i / nx | 0) + .5) * c]); pts.reverse(); pts[pts.length - 1] = g;
      const o = [pts[0]]; let i = 0; while (i < pts.length - 1) { let j = Math.min(pts.length - 1, i + 90); while (j > i + 1 && !line(pts[i], pts[j], r + (j - i > 8 ? 1 : 0))) j--; o.push(pts[j]); i = j; } return o;
    }
    return { ok, nearest, path, d };
  }

  async function start(THREE, host, o = {}) {
    const base = o.base || '', phone = o.phone ?? (matchMedia('(pointer: coarse)').matches || innerWidth < 760), step = o.step || (() => {}), v = House.V.A, t = House.WALL.mo, rest = () => new Promise(r => setTimeout(r, 0)), V3 = (a) => new THREE.Vector3(...a);
    /* загрузка */
    const T0 = performance.now(), T = n => { (start.log ||= []).push(n + ' ' + Math.round(performance.now() - T0)); }; let done = 0; const tick = w => { done += w; step(Math.min(.86, done), 'Загружаю'); }, L = new THREE.GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); let last = 0;
    const [tex, lib, info, vb, lmT, les] = await Promise.all([textures(THREE, base).then(x => (tick(.08), x)), Mebel.load(THREE, L, base + 'mod/', undefined, f => { tick((f - last) * .54); last = f; }), fetch(base + 'svet/svet.json').then(r => r.json()), fetch(base + 'svet/tochki.bin').then(r => { if (!r.ok) throw Error('нет файла света'); return r.arrayBuffer(); }).then(x => (tick(.09), new Uint8Array(x))), new THREE.TextureLoader().loadAsync(base + 'svet/karta.jpg').then(x => (tick(.09), x)), lesTex(THREE, base, phone).then(x => (tick(.06), x))]);
    if (phone) await Promise.all([...new Set(Object.values(lib).flat().map(p => p.material))].flatMap(m => ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap', 'emissiveMap'].map(k => m[k]).filter(Boolean)).filter((x, i, a) => a.indexOf(x) === i).map(async x => { const im = x.image; if (!im || Math.max(im.width, im.height) <= 512) return; const k = 512 / Math.max(im.width, im.height); try { x.image = await createImageBitmap(im, { resizeWidth: Math.round(im.width * k), resizeHeight: Math.round(im.height * k), resizeQuality: 'medium' }); x.needsUpdate = true; } catch { } }));
    T('загрузка'); step(.87, 'Расставляю мебель'); await rest();
    const S = Scene3D.build(THREE, v, { real: 1, tex, les: !!les, region: o.region, leaf: phone ? .7 : 1.5, grass: phone ? 9000 : 40000, grassAt: [-5.5, 2, 9], glass: .07 }), R = prep(THREE, S, Mebel.place(THREE, lib), v);
    if (R.nv !== info.nv || R.charts.length !== info.charts) console.warn('свет посчитан для другой расстановки', R.nv, info.nv, R.charts.length, info.charts);
    lmT.flipY = false; lmT.generateMipmaps = false; lmT.minFilter = lmT.magFilter = THREE.LinearFilter; lmT.needsUpdate = true;
    for (const m of R.vert) { const n = m.geometry.attributes.position.count; m.geometry.setAttribute('irr', new THREE.BufferAttribute(vb.subarray(m.userData.at * 3, (m.userData.at + n) * 3), 3, true)); }

    T('разбор');
    /* сцена */
    const cv = document.createElement('canvas'), rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }), sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(66, 1, .06, 400), uTM = { value: 0 }, uEx = { value: 2.5 };
    // перевод яркости в цвет экрана делаем сами: так одна программа годится и для экрана, и для снимков отражений
    const TONE = 'uniform float uTM, uEx; vec3 film(vec3 c){ c *= uEx / .6; c = mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777) * c; c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081); c = clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602) * c, 0., 1.); return mix(1.055 * pow(c, vec3(.41666)) - .055, c * 12.92, vec3(lessThanEqual(c, vec3(.0031308)))); }\n', TOUT = 'if (uTM > .5) gl_FragColor.rgb = film(gl_FragColor.rgb);', tone = s => { s.uniforms.uTM = uTM; s.uniforms.uEx = uEx; s.fragmentShader = TONE + s.fragmentShader.replace('#include <tonemapping_fragment>', TOUT).replace('#include <encodings_fragment>', ''); };
    cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', 'Прогулка по дому: стрелки или WASD, чтобы идти, перетаскивание, чтобы смотреть'); rd.outputEncoding = THREE.LinearEncoding; rd.toneMapping = THREE.NoToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = phone ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; rd.shadowMap.autoUpdate = false;
    const pm = new THREE.PMREMGenerator(rd), cs = phone ? 128 : 256, rt = new THREE.WebGLCubeRenderTarget(cs, { type: THREE.HalfFloatType, generateMipmaps: false }), env0 = pm.fromCubemap(rt.texture).texture, uOut = { value: .5 }, sun = new THREE.DirectionalLight(new THREE.Color(...ESUN.map(x => x / Math.PI)), 1), dir = V3(SUN).normalize(); sun.position.set(4.7, 1.5, -3.6).addScaledVector(dir, 22); sun.target.position.set(4.7, 1.5, -3.6); sun.castShadow = true; const ms = phone ? 2048 : 4096; sun.shadow.mapSize.set(ms, ms); Object.assign(sun.shadow.camera, { left: -9.6, right: 9.6, top: 8, bottom: -8, near: 2, far: 42 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .012; sc.add(sun, sun.target);
    sc.add(new THREE.HemisphereLight(new THREE.Color(.42, .55, .8), new THREE.Color(.2, .25, .1), 1));

    /* материалы: свет из карты или из вершин, отражения с поправкой на стены комнаты */
    const U = R.zones.map((z, i) => ({ uMax: { value: info.max[i] }, uB0: { value: new THREE.Vector3(z.q[0], 0, -z.q[3]) }, uB1: { value: new THREE.Vector3(z.q[2], 2.8, -z.q[1]) }, uPos: { value: new THREE.Vector3() }, uBox: { value: z.id === 'ter' ? 0 : 1 }, uK: z.id === 'ter' ? uOut : { value: 1 }, uSun: { value: z.id === 'ter' ? 1 : .36 }, uAvg: { value: .07 }, uLm: { value: lmT } })), mats = new Map(), byRoom = R.zones.map(() => []);
    function patch(src, room, kind) {
      const key = src.uuid + room + kind; if (mats.has(key)) return mats.get(key); const m = src.clone(), u = U[room]; m.envMapIntensity = 1; if (m.emissiveMap || m.emissiveIntensity) m.emissiveIntensity = Math.min(1, m.emissiveIntensity);
      m.onBeforeCompile = s => {
        Object.assign(s.uniforms, u); const L = kind === 'L';
        s.vertexShader = (L ? 'attribute vec2 luv; varying vec2 vL;' : 'attribute vec3 irr; varying vec3 vI;') + 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (L ? 'vL = luv;' : 'vI = irr * irr;') + 'vW = (modelMatrix * vec4(transformed, 1.)).xyz;');
        s.fragmentShader = (L ? 'uniform sampler2D uLm; varying vec2 vL;' : 'varying vec3 vI;') + 'varying vec3 vW; uniform vec3 uB0, uB1, uPos; uniform float uMax, uBox, uK, uAvg, uSun;\n' + s.fragmentShader
          .replace('#include <envmap_physical_pars_fragment>', THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );', 'if (uBox > .5) { vec3 w = clamp(vW, uB0 + .02, uB1 - .02), a = (uB1 - w) / reflectVec, b = (uB0 - w) / reflectVec, m = max(a, b); reflectVec = normalize(w + reflectVec * min(min(m.x, m.y), m.z) - uPos); }\nvec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );'))
          .replace('#include <lights_fragment_maps>', `reflectedLight.directDiffuse *= uSun; reflectedLight.directSpecular *= uSun; // иначе солнечные пятна в комнате выгорают в белое
vec3 bk = ${L ? 'texture2D(uLm, vL).rgb; bk *= bk' : 'vI'}; bk *= uMax;
#ifdef USE_NORMALMAP
 bk *= clamp(1. + 1.3 * dot((vec4(normal - geometryNormal, 0.) * viewMatrix).xyz, normalize(uPos + vec3(0., .8, 0.) - vW)), .4, 1.6);
#endif
irradiance = bk * vec3(.96, 1., 1.13) * PI;
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
 radiance += getIBLRadiance( geometry.viewDir, geometry.normal, material.roughness ) * clamp(dot(bk, vec3(.33)) / uAvg, .12, 1.);
#endif`).replace('#include <output_fragment>', 'outgoingLight *= uK;\n#include <output_fragment>'); tone(s);
      };
      m.envMap = env0; m.customProgramCacheKey = () => 'svet' + kind; m.dithering = true; mats.set(key, m); byRoom[room].push(m); return m;
    }
    S.M.ceil.emissive = new THREE.Color(1, .96, .9); S.M.ceil.emissiveIntensity = .1;
    const shine = { oak: .42, wtile: .18, tile: .35, top: .3 }; for (const k in shine) if (S.M[k]) S.M[k].roughness = shine[k];
    const doors = S.doors.map(d => { const p = new THREE.Group(); p.position.set(d.x, 0, -d.y); sc.add(p); return { ...d, p, k: 0 }; });
    for (const m of R.list) { m.material = patch(m.material, m.userData.room, m.userData.kind); m.matrixAutoUpdate = false; const g = m.userData.g; if (g && g !== 'house') { const d = doors.find(d => d.g === g); R.root.remove(m); m.matrix.makeTranslation(-d.x, 0, d.y); d.p.add(m); m.castShadow = false; } }
    sc.add(R.root); const hid = new THREE.Mesh(R.hidden, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); hid.castShadow = true; sc.add(hid);
    const site = S.groups.site, seen = new Set(); sc.add(site); site.children.forEach(m => { m.castShadow = false; const x = m.material; if (seen.has(x)) return; seen.add(x); x.onBeforeCompile = s => { s.uniforms.uK = uOut; s.fragmentShader = 'uniform float uK;\n' + s.fragmentShader.replace('#include <output_fragment>', 'outgoingLight *= uK;\n#include <output_fragment>'); tone(s); }; x.customProgramCacheKey = () => 'uch'; });
    if (S.groups.glass) { sc.add(S.groups.glass); S.groups.glass.children.forEach(m => { m.castShadow = m.receiveShadow = false; m.material.onBeforeCompile = tone; m.material.customProgramCacheKey = () => 'steklo'; m.material.envMap = env0; m.material.envMapIntensity = .35; }); }
    const skyT = Scene3D.sky(THREE, { sun: SUN, noSun: 1, w: phone ? 1024 : 2048 }), dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { t: { value: skyT }, uK: uOut, uTM, uEx }, vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: TONE + 'varying vec3 d; uniform sampler2D t; uniform float uK; void main(){ vec3 n = normalize(d); gl_FragColor = vec4(texture2D(t, vec2(atan(n.z, n.x) * .15915494 + .5, asin(clamp(n.y, -1., 1.)) * .31830989 + .5)).rgb * uK, 1.); ' + TOUT + ' }' })); dome.renderOrder = -1; sc.add(dome);
    if (les) sc.add(...['dal', 'blizh'].map((k, i) => forest(THREE, k, les[i], { uK: uOut, uTM, uEx }, TONE, TOUT)));
    sc.updateMatrixWorld(true);

    /* зеркала: стекло со снимком комнаты, повёрнутым под взгляд */
    function mirrors(i) {
      const L = R.list.filter(m => /^mirror/.test(m.userData.key || '') && m.userData.room === i); if (!L.length) return; const mt = new THREE.WebGLCubeRenderTarget(phone ? 384 : 768, { type: THREE.HalfFloatType, generateMipmaps: false }), c2 = new THREE.CubeCamera(.05, 400, mt); c2.position.copy(cc.position); c2.updateMatrixWorld(true); for (const m of L) m.visible = false; c2.update(rd, sc);
      for (const m of L) {
        m.visible = true; const P = m.geometry.attributes.position, B = new THREE.Box3().setFromBufferAttribute(P), s = B.getSize(new THREE.Vector3()), c = B.getCenter(new THREE.Vector3()), round = m.userData.key === 'mirror', r = s.x / 2 - .02; const hit = new THREE.Raycaster(new THREE.Vector3(c.x + .031, c.y + .043, 2), new THREE.Vector3(0, 0, -1)).intersectObject(new THREE.Mesh(m.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })))[0], z = hit ? hit.point.z : B.max.z;
        const g = new THREE.Mesh(round ? new THREE.CircleGeometry(r, 64) : new THREE.PlaneGeometry(s.x - .06, s.y - .06), new THREE.ShaderMaterial({ uniforms: { t: { value: mt.texture }, uB0: U[i].uB0, uB1: U[i].uB1, uPos: U[i].uPos, uTM, uEx }, vertexShader: 'varying vec3 w, n; void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; n = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * q; }', fragmentShader: TONE + 'varying vec3 w, n; uniform samplerCube t; uniform vec3 uB0, uB1, uPos; void main(){ vec3 r = reflect(normalize(w - cameraPosition), normalize(n)), p = clamp(w, uB0 + .01, uB1 - .01), m = max((uB1 - p) / r, (uB0 - p) / r); r = p + r * min(min(m.x, m.y), m.z) - uPos; gl_FragColor = vec4(textureCube(t, r).rgb * .92, 1.); ' + TOUT + ' }' }));
        g.matrixAutoUpdate = false; g.matrix.copy(m.matrix).multiply(new THREE.Matrix4().makeTranslation(c.x, c.y, z + .002)); g.name = 'zerkalo'; sc.add(g); g.updateMatrixWorld(true);
      }
    }

    /* отражения: снимок из середины каждой комнаты */
    T('сцена'); step(.92, 'Настраиваю свет'); await rest(); rd.shadowMap.needsUpdate = true; const cc = new THREE.CubeCamera(.05, 400, rt); sc.add(cc);
    const at = { liv: [3.3, 2.9, 1.35], kit: [1.1, 5.4, 1.35], mas: [6.9, 1.9, 1.35], b2: [10.7, 1.6, 1.3], b3: [10.9, 5.6, 1.3], bat: [8.4, 5.6, 1.35], ter: [-1.8, 3.6, 1.5], cor: [7.5, 3.65, 1.4], hal: [3.5, 5, 1.35] }, avgOf = R.zones.map(() => [0, 0]); for (const m of R.vert) { const a = avgOf[m.userData.room], n = m.geometry.attributes.position.count; for (let i = 0; i < n; i += 7) { const q = vb[(m.userData.at + i) * 3 + 1] / 255; a[0] += q * q; a[1]++; } }
    for (let i = 0; i < R.zones.length; i++) { const z = R.zones[i], q = z.q, p = at[z.id] && !(z.id === 'hal' && q[1] > 5) ? at[z.id] : [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2, 1.35]; U[i].uPos.value.set(p[0], p[2], -p[1]); U[i].uAvg.value = Math.max(.01, avgOf[i][0] / Math.max(1, avgOf[i][1]) * info.max[i] * .9); cc.position.copy(U[i].uPos.value); uOut.value = z.id === 'ter' ? 1 : .55; cc.update(rd, sc); const e = pm.fromCubemap(rt.texture).texture; for (const m of byRoom[i]) m.envMap = e; if (z.id === 'ter' && S.groups.glass) S.groups.glass.children.forEach(m => { m.material.envMap = e; }); mirrors(i); step(.92 + .07 * (i + 1) / R.zones.length, 'Настраиваю свет'); await rest(); }
    sc.remove(cc); rt.dispose(); pm.dispose(); uTM.value = 1; T('отражения');

    /* движение */
    const G = floorGrid(THREE, R, v, [-t - .3, 2.98, .05, 3.86]), me = { x: 2.35, y: 3.62, yaw: 0, pitch: -.12, vx: 0, vy: 0, e: 2.5, room: '' }, t1 = T('сетка'), keys = new Set(); let route = null, face = null, dirty = 3, live = true, alive = true, size = [0, 0];
    const SP = Object.fromEntries(Scene3D.SPOTS.map(s => [s.id, s])), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const look = (x, y) => Math.atan2(x - me.x, y - me.y); // 0 смотрит на север, вправо плюс
    const to = (x, y, f) => { const p = G.path([me.x, me.y], [x, y]); if (!p) return false; route = p.slice(1); face = f || null; dirty = 2; return true; };
    const go = (id, now) => { const s = SP[id]; if (!s) return; if (now) { const n = G.nearest(s.p[0], s.p[1]); me.x = n[0]; me.y = n[1]; me.yaw = Math.atan2(s.look[0] - n[0], s.look[1] - n[1]); me.pitch = -.14; me.e = EXPO[R.zones[near(R.zones, me.x, me.y)].id] || EXPO.def; route = null; dirty = 3; } else to(s.p[0], s.p[1], s.look); };
    const ray = new THREE.Raycaster(), solid = R.list.filter(m => m.userData.mat !== 'curt');
    const ring = new THREE.Mesh(new THREE.RingGeometry(.13, .17, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); ring.position.y = .03; ring.renderOrder = 5; sc.add(ring);
    function tap(px, py) { const b = cv.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((px - b.left) / b.width * 2 - 1, 1 - (py - b.top) / b.height * 2), cam); const h = ray.intersectObjects(solid, false)[0], d = ray.ray.direction, q = ray.ray.origin; let p = h ? h.point : d.y < -.02 ? q.clone().addScaledVector(d, -q.y / d.y) : null; if (!p) return; const n = G.nearest(p.x, -p.z); if (n && to(n[0], n[1])) { ring.position.set(n[0], .03, -n[1]); ring.material.opacity = .9; } }
    let dn = null; cv.style.touchAction = 'none'; const ptr = new Map();
    cv.addEventListener('pointerdown', e => { ptr.set(e.pointerId, 1); if (ptr.size > 1) { dn = null; return; } dn = { x: e.clientX, y: e.clientY, m: 0, t: performance.now() }; cv.setPointerCapture(e.pointerId); cv.focus({ preventScroll: true }); });
    cv.addEventListener('pointermove', e => { if (!dn) return; const dx = e.clientX - dn.x, dy = e.clientY - dn.y; dn.m += Math.abs(dx) + Math.abs(dy); dn.x = e.clientX; dn.y = e.clientY; if (dn.m < 5) return; const k = cam.fov * Math.PI / 180 / cv.clientHeight; me.yaw = wrap(me.yaw - dx * k); me.pitch = Math.max(-1.25, Math.min(1.1, me.pitch + dy * k)); face = null; if (route) route.free = true; dirty = 2; });
    const up = e => { ptr.delete(e.pointerId); if (dn && e.type === 'pointerup' && dn.m < 7 && performance.now() - dn.t < 500) tap(e.clientX, e.clientY); dn = null; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const MV = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'tl', ArrowRight: 'tr', KeyQ: 'tl', KeyE: 'tr' };
    cv.addEventListener('keydown', e => { const k = MV[e.code]; if (!k || e.ctrlKey || e.metaKey || e.altKey) return; e.preventDefault(); keys.add(k); me.run = e.shiftKey; route = null; dirty = 2; }); cv.addEventListener('keyup', e => { keys.delete(MV[e.code]); me.run = e.shiftKey; }); cv.addEventListener('blur', () => keys.clear());
    const hold = (k, on) => { on ? keys.add(k) : keys.delete(k); if (on) { route = null; dirty = 2; } };
    const slide = (dx, dy) => { const f = (x, y) => G.ok(x, y); if (f(me.x + dx, me.y + dy)) { me.x += dx; me.y += dy; } else if (f(me.x + dx, me.y)) me.x += dx; else if (f(me.x, me.y + dy)) me.y += dy; else if (!G.ok(me.x, me.y)) { const n = G.nearest(me.x, me.y); if (n) { me.x = n[0]; me.y = n[1]; } } };

    function resize() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h || (w === size[0] && h === size[1])) return; size = [w, h]; rd.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.75)); rd.setSize(w, h, false); cam.aspect = w / h; cam.fov = Math.min(82, Math.max(56, 2 * Math.atan(Math.tan(47 * Math.PI / 180) / cam.aspect) * 180 / Math.PI)); cam.updateProjectionMatrix(); dirty = 3; }
    let tp = performance.now(), slow = 0; const watch = new ResizeObserver(resize); host.append(cv); resize(); watch.observe(host);
    function frame(dt) {
      let mv = false; const tl = (keys.has('tl') ? 1 : 0) - (keys.has('tr') ? 1 : 0); if (tl) { me.yaw = wrap(me.yaw - tl * dt * 1.9); mv = true; }
      const f = (keys.has('f') ? 1 : 0) - (keys.has('b') ? 1 : 0), s = (keys.has('r') ? 1 : 0) - (keys.has('l') ? 1 : 0), sp = me.run ? 2.9 : 1.7, n = Math.hypot(f, s) || 1, k = 1 - Math.exp(-dt * 9), tx = (Math.sin(me.yaw) * f + Math.cos(me.yaw) * s) / n * sp, ty = (Math.cos(me.yaw) * f - Math.sin(me.yaw) * s) / n * sp;
      if (route) {
        if (!route.length) { if (face) { const d = wrap(look(...face) - me.yaw); me.yaw += d * Math.min(1, dt * 4); me.pitch += (-.14 - me.pitch) * Math.min(1, dt * 4); mv = true; if (Math.abs(d) < .01) route = null; } else route = null; }
        else { let l = 0, a = [me.x, me.y]; for (const q of route) { l += Math.hypot(q[0] - a[0], q[1] - a[1]); a = q; } let go = dt * Math.min(l * 2.6 + .25, 1.9 + l * .22); while (route.length && go > 0) { const q = route[0], d = Math.hypot(q[0] - me.x, q[1] - me.y); if (d <= go) { me.x = q[0]; me.y = q[1]; go -= d; route.shift(); } else { me.x += (q[0] - me.x) / d * go; me.y += (q[1] - me.y) / d * go; go = 0; } }
          if (!route.free && route.length) { let q = route[0]; if (Math.hypot(q[0] - me.x, q[1] - me.y) < .6 && route[1]) q = route[1]; if (l > .7) me.yaw += wrap(look(...q) - me.yaw) * (1 - Math.exp(-dt * 3.6)); } mv = true; }
        me.vx = me.vy = 0;
      } else { me.vx += (tx - me.vx) * k; me.vy += (ty - me.vy) * k; if (Math.hypot(me.vx, me.vy) > .02) { const c = Math.ceil(dt / .03); for (let i = 0; i < c; i++) slide(me.vx * dt / c, me.vy * dt / c); mv = true; } else me.vx = me.vy = 0; }
      for (const d of doors) { const g = Math.hypot(me.x - d.cx, me.y - d.cy), w = g < 1.25 || (d.o && g < 1.7) ? 1 : 0; d.o = w; const q = d.k + Math.sign(w - d.k) * Math.min(Math.abs(w - d.k), dt * 2.2); if (q !== d.k || d.k0 === undefined) { d.k = q; d.k0 = 1; d.p.rotation.y = d.a * q * q * (3 - 2 * q); d.p.updateMatrixWorld(true); mv = true; } }
      const z = R.zones[near(R.zones, me.x, me.y)].id, e = EXPO[z] || EXPO.def, ke = 1 - Math.exp(-dt * 2.6); if (Math.abs(e - me.e) > .004) { me.e *= Math.pow(e / me.e, ke); mv = true; } const wo = z === 'ter' ? 1 : .5 * 2.5 / e; if (Math.abs(uOut.value - wo) > .003) { uOut.value += (wo - uOut.value) * ke; mv = true; }
      if (ring.material.opacity > 0) { ring.material.opacity = route ? Math.max(.25, ring.material.opacity - dt * .6) : ring.material.opacity - dt * 2; mv = true; } if (z !== me.room) { me.room = z; o.onroom && o.onroom(z, NAMES[z]); }
      if (mv) dirty = Math.max(dirty, 1); if (!dirty) return false; dirty--; uEx.value = me.e; cam.position.set(me.x, EYE, -me.y); cam.rotation.set(me.pitch, -me.yaw, 0, 'YXZ'); rd.render(sc, cam); o.onmove && o.onmove(me); return mv;
    }
    function loop(n) { if (!alive) return; requestAnimationFrame(loop); if (!live) { tp = n; return; } const dt = Math.min(.16, Math.max(.001, (n - tp) / 1000)); if (n - tp > 40) slow++; else slow = Math.max(0, slow - 2); tp = n; if (slow > 45 && rd.getPixelRatio() > 1) { rd.setPixelRatio(Math.max(1, rd.getPixelRatio() * .8)); size = [0, 0]; const w = host.clientWidth, h = host.clientHeight; rd.setSize(w, h, false); dirty = 2; slow = -30; } frame(dt); }
    go(o.at || 'gostinaya', true); uOut.value = .5; frame(.016); frame(.016); step(1, ''); T('кадр'); requestAnimationFrame(n => { tp = n; loop(n); });
    const io = new IntersectionObserver(x => { live = x[0].isIntersecting; if (live) dirty = 2; }); io.observe(host);
    return { go, to, hold, me, cv, rd, sc, cam, G, R, S, U, uOut, frame, paint: () => { dirty = 3; }, stop() { alive = false; io.disconnect(); watch.disconnect(); cv.remove(); rd.dispose(); } };
  }

  return { SUN, ESUN, ATLAS, NAMES, zones, near, prep, points, portals, textures, floorGrid, lesTex, around, start };
})();
