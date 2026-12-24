/* Готовые модели мебели и техники (папка mod/) и где они стоят в доме A.
   Координаты как в house.js: x вдоль дома, y поперёк, z высота (м). f: куда смотрит лицевая сторона (S, E, N, W или градусы). */
const Mebel = (() => {
  const TH = { S: 0, E: 90, N: 180, W: -90 };
  // ключ, x, y, z, сторона, масштаб (число или [вдоль, вверх, вглубь]; минус зеркалит), наклон назад в градусах
  const A = [
    // гостиная
    ['rug1', 3.88, 1.6, 0, 90], ['sofa', 3.33, 1.67, 0, 'E'], ['pil1', 3.0, 2.2, .47, 75, .95, -18], ['pil3', 3.0, 1.02, .47, 100, .95, -18], ['coffee', 4.2, 1.2, 0, 0, .78], ['tvunit', 5.06, 1.5, 0, 'W'], ['tvb', 5.11, 1.5, .6, 'W'], ['vase2', 5.05, 2.15, .6, 20],
    ['dining', 1.15, 1.65, 0, 90], ['chair', .385, 1.05, 0, 94], ['chair', .43, 1.65, 0, 88], ['chair', .385, 2.25, 0, 90], ['chair', 1.915, 1.05, 0, -88], ['chair', 1.87, 1.65, 0, -94], ['chair', 1.915, 2.25, 0, -90], // угловые стулья ближе нельзя: ножки стола пройдут сквозь сиденья
    ['pendant', 1.15, 1.05, 1.66, 0, 1.5], ['pendant', 1.15, 1.65, 1.66, 40, 1.5], ['pendant', 1.15, 2.25, 1.66, 80, 1.5], ['fruit', 1.15, 1.5, .762, 0, 1.15], ['plates', 4.2, 1.2, .312, 70, .8],
    ['flamp', 2.5, .4, 0, 30, .92], ['plant1', 4.78, .42, 0, 0, .8], ['art3', 4.62, 4.15, 1.3, 'S'],
    // кухня
    ['ksink', 1.3, 6.98, .717, 'S'], ['hob', 2.46, 6.02, .896, 'W'], ['oven', 2.35, 6.02, .2, 'W'], ['coffeem', 2.42, 7.02, .896, -45], ['glass', .4, 7.08, .896, 20], ['vase', 2.5, 5.5, .896, 0, .8],
    // прихожая и туалет
    ['mirror2', 2.925, 6.35, .95, 'E'], ['hanger', 3.945, 5.93, .85, 'W'], ['wc', 4.75, 6.985, 0, 'S'], ['basin', 5.1, 6.0, .702, 'W', .72], ['btap', 5.235, 6.0, .702, 'W', 1.1], ['mirror', 5.275, 6.0, 1.3, 'W', .8],
    // спальня 1
    ['rug2', 7.55, 1.5, 0, 90], ['bed2', 8.23, 1.5, 0, 'W'], ['pil2', 8.62, 1.12, .6, -84, .9, -28], ['pil1', 8.6, 1.86, .6, -98, .9, -28], ['night', 9.09, .33, 0, 'W'], ['night', 9.09, 2.67, 0, 'W'], ['lamp', 9.1, .33, .559, 0], ['lamp', 9.1, 2.67, .559, 40], ['art1', 9.3, 1.5, 1.28, 'W'], ['plant3', 6.5, .42, 0, 200, .85],
    // детская
    ['rug3', 10.95, 1.5, 0, 90, .8], ['bed1', 12.33, 1.3, 0, 'S', [.62, 1, 1]], ['ktab', 11.1, .62, 0, 90], ['drawing', 11.05, .64, .47, 170, .9], ['pencils', 11.3, .44, .47, 30, .8], ['kshelf', 9.635, 1.52, 0, 'E'], ['kart', 9.457, 1.52, 1.2, 'E', 1.35],
    ['rings', 9.62, 1.24, .625, 20, .75], ['rocket', 9.61, 1.5, .625, 60, .9], ['fox', 9.68, 1.78, .625, 80, .85], ['horse', 9.98, .56, 0, 130], ['train', 10.62, 1.72, .01, 60], ['car', 11.2, 2.02, .01, 215], ['xylo', 10.75, 1.25, .01, 25],
    ['whale', 12.36, 1.82, .575, 200], ['teddy', 12.55, .98, .57, -75], ['plane', 11.2, 1.62, 2.12, -115, .85, 6],
    // спальня 2
    ['rug2', 10.95, 6.05, 0, 90, .75], ['bed1', 12.33, 6.0, 0, 'N', [.62, 1, 1]], ['desk2', 9.87, 6.4, 0, 'E'], ['dchair2', 10.5, 6.4, 0, -80], ['books', 9.75, 5.92, .762, 'N', [.9, .9, .7]], ['lamp', 9.8, 6.86, .762, 0, .9], ['art4', 9.58, 6.4, 1.3, 'E', 1],
    // ванная
    ['tub', 8.46, 6.87, 0, 'S'], ['shower', 7.65, 6.87, .72, 'E'], ['wc', 7.77, 5.9, 0, 'E'], ['basin', 9.17, 5.45, .83, 'W'], ['btap', 9.38, 5.45, .83, 'W', 1.35], ['mirror', 9.4, 5.45, 1.22, 'W', 1.25], ['towels', 9.2, 5.45, .2, 0, [.9, .9, .75]],
    // котельная и гардеробная
    ['washer', 7.02, 6.4, 0, 'W'], ['washer', 7.02, 7.0, 0, 'W'], ['shelf', 11.75, 3.33, 0, 'N', [1.15, 1.1, .9]], ['towels', 11.75, 3.33, 1.07, 90, .9],
    // терраса
    ['osofa', -1.24, 6.47, -.01, 'W', [-1, 1, 1]], ['otable', -1.8, 1.05, -.01, 90], ['ochair', -2.42, .62, -.01, 92], ['ochair', -2.42, 1.48, -.01, 86], ['ochair', -1.18, .62, -.01, -88], ['ochair', -1.18, 1.48, -.01, -94], ['ochair', -1.8, 2.08, -.01, 'S'], ['plant2', -.82, 4.7, -.01, 0, .95], ['vase', -1.8, 1.05, .725, 0, .9],
  ];
  const mat = (THREE, i) => {
    const [, x, y, z, f, s, tilt] = i, k = Array.isArray(s) ? s : [s || 1, s || 1, s || 1];
    return new THREE.Matrix4().compose(new THREE.Vector3(x, z, -y), new THREE.Quaternion().setFromEuler(new THREE.Euler((tilt || 0) * Math.PI / 180, (TH[f] ?? f) * Math.PI / 180, 0, 'YXZ')), new THREE.Vector3(...k));
  };
  // загрузить набор моделей: ключ -> [{ geometry, material }]
  async function load(THREE, loader, base = 'mod/', keys = KEYS, step = () => {}, whole = false) {
    const lib = {}; let n = 0;
    await Promise.all(keys.map(async k => {
      let g; if (!whole) g = await loader.loadAsync(base + k + '.glb'); else for (let i = 0; i < 3 && !g; i++) try { g = await loader.loadAsync(base + k + '.glb'); } catch { await new Promise(r => setTimeout(r, 500 * (i + 1))); } /* редактор откроется и без одной модели */ if (!g) { step(++n / keys.length); return; } lib[k] = []; g.scene.updateMatrixWorld(true);
      // в исходниках часть материалов светится сама: выключаем
      g.scene.traverse(o => { if (!o.isMesh) return; const m = o.material; if (m.emissive) m.emissive.set(0); if (k === 'hob' && m.name === 'Material.009') { m.metalness = 0; m.roughness = .1; } if (k === 'oven' && m.name === 'Material.007') { m.color.set('#0b0c0e'); m.roughness = .15; } });
      g.scene.traverse(o => { if (o.isMesh) { const G = o.geometry; for (const n of Object.keys(G.attributes)) { const a = G.attributes[n], c = a.itemSize, f = new Float32Array(a.count * c); /* сжатые целые числа -> обычные */ for (let i = 0; i < a.count; i++) for (let j = 0; j < c; j++) f[i * c + j] = [a.getX, a.getY, a.getZ, a.getW][j].call(a, i); G.setAttribute(n, new THREE.BufferAttribute(f, c)); } G.applyMatrix4(o.matrixWorld); if (k === 'rings' && o.material.name === 'material') { /* подставка в исходнике вывернута */ const N = G.attributes.normal, I = G.index; for (let i = 0; i < N.count; i++) N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i)); for (let i = 0; i < I.count; i += 3) { const t = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, t); } } if (!whole) fine(THREE, G); o.material.name = k + '|' + o.material.name; lib[k].push({ geometry: o.geometry, material: o.material }); } });
      step(++n / keys.length);
    }));
    return lib;
  }
  // разбить длинные грани: свет хранится в вершинах, и у ножки с двумя спрятанными концами его иначе неоткуда взять
  function fine(THREE, G, max = .16) {
    if (!G.index) G.setIndex([...Array(G.attributes.position.count).keys()]);
    const at = Object.entries(G.attributes).map(([n, a]) => ({ n, c: a.itemSize, d: Array.from(a.array) })), P = at.find(a => a.n === 'position').d; let I = Array.from(G.index.array), hit = 0;
    for (let pass = 0; pass < 6; pass++) {
      const mid = new Map(), out = [], m2 = max * max, cut = (a, b) => { const x = P[a * 3] - P[b * 3], y = P[a * 3 + 1] - P[b * 3 + 1], z = P[a * 3 + 2] - P[b * 3 + 2]; if (x * x + y * y + z * z <= m2) return -1; const k = a < b ? a * 4194304 + b : b * 4194304 + a; let i = mid.get(k); if (i === undefined) { i = P.length / 3; for (const q of at) { const s = q.d.length; for (let j = 0; j < q.c; j++) q.d.push((q.d[a * q.c + j] + q.d[b * q.c + j]) / 2); if (q.n === 'normal') { const l = Math.hypot(q.d[s], q.d[s + 1], q.d[s + 2]) || 1; for (let j = 0; j < 3; j++) q.d[s + j] /= l; } } mid.set(k, i); } return i; };
      for (let i = 0; i < I.length; i += 3) { const a = I[i], b = I[i + 1], c = I[i + 2], x = cut(a, b), y = cut(b, c), z = cut(c, a), n = (x >= 0) + (y >= 0) + (z >= 0);
        if (!n) out.push(a, b, c); else if (n === 3) out.push(a, x, z, x, b, y, z, y, c, x, y, z); else if (n === 1) x >= 0 ? out.push(a, x, c, x, b, c) : y >= 0 ? out.push(a, b, y, a, y, c) : out.push(a, b, z, z, b, c); else x < 0 ? out.push(a, b, y, a, y, z, z, y, c) : y < 0 ? out.push(a, x, z, x, b, c, x, c, z) : out.push(a, x, c, x, b, y, x, y, c); }
      I = out; if (!mid.size) break; hit = 1;
    }
    if (!hit) return; for (const q of at) G.setAttribute(q.n, new THREE.BufferAttribute(new Float32Array(q.d), q.c)); G.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
  }
  // отразить геометрию: иначе грани вывернутся наизнанку
  function mirrored(THREE, g) {
    const r = g.clone(); r.applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); const a = r.index.array, b = a.slice();
    for (let i = 0; i < b.length; i += 3) { const t = b[i + 1]; b[i + 1] = b[i + 2]; b[i + 2] = t; }
    r.setIndex(new THREE.BufferAttribute(b, 1)); return r;
  }
  // расставить: группа обычных мешей, у каждого userData.item (номер в списке) и userData.part
  function place(THREE, lib, items = A) {
    const G = new THREE.Group(); G.name = 'mebel';
    items.forEach((i, n) => (lib[i[0]] || []).forEach((p, part) => {
      let g = p.geometry; const j = i.slice(); if (Array.isArray(j[5]) && j[5][0] < 0) { g = p.mir ||= mirrored(THREE, g); j[5] = [-j[5][0], j[5][1], j[5][2]]; }
      const m = new THREE.Mesh(g, p.material); m.matrixAutoUpdate = false; m.matrix.copy(mat(THREE, j)); m.castShadow = m.receiveShadow = true; m.userData = { item: n, part, key: i[0] }; m.name = i[0]; G.add(m);
    }));
    return G;
  }
  const KEYS = [...new Set(A.map(i => i[0]))], TER = [...new Set(A.filter(i => i[1] < -.3).map(i => i[0]))]; // TER: то, что стоит на террасе
  // компактные дома 60 и 80 м²: те же модели на местах из house.js
  function of(v) {
    const L = A.filter(i => i[1] < -.3);
    for (const [k, x, y, w, d, f] of v.furn) {
      const X = x + w / 2, Y = y + d / 2;
      if (k === 'dining') { L.push(['dining', X, Y, 0, 90, .9], ['pendant', X, Y - .4, 1.66, 0, 1.5], ['pendant', X, Y + .4, 1.66, 40, 1.5], ['fruit', X, Y, .686, 0]); for (const b of [-.4, .4]) L.push(['chair', X - .56, Y + b, 0, 90], ['chair', X + .56, Y + b, 0, -90]); }
      if (k === 'sofa') L.push(['rug1', X, Y - 1.1, 0, 0, .85], ['sofa', X, y + d - .75, 0, 'S']); if (k === 'coffee') L.push(['coffee', X, Y - .15, 0, 0, .7]); if (k === 'tv') L.push(['tvunit', x + w - .2, Y, 0, 'W', .95], ['tvb', x + w - .15, Y, .575, 'W', .95]);
      if (k === 'bed2') L.push(['bed2', x + w - 1.07, Y, 0, 'W', [.92, 1, .95]]); if (k === 'night') L.push(['night', X, Y, 0, 'W'], ['lamp', X, Y, .559, 0]); if (k === 'bed1') L.push(['bed1', X, Y, 0, f, [.62, 1, 1]]); if (k === 'desk') L.push(['desk2', X, Y, 0, 'E', .95], ['dchair2', X + .6, Y, 0, -80]);
      if (k === 'toilet') L.push(['wc', X, Y, 0, f]); if (k === 'tub') L.push(['tub', X, Y, 0, 'S', w / 1.7]); if (k === 'washer') L.push(['washer', X, Y, 0, f]); if (k === 'vanity') L.push(['basin', X, Y, .83, 'W'], ['mirror', x + w - .03, Y, 1.22, 'W', 1.2]);
    }
    return L;
  }
  return { A, KEYS, TER, load, place, mat, of };
})();
