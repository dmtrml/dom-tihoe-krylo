/* Модель дома: единый источник размеров для чертежей, 3D и ведомости.
   Координаты в метрах, от внутреннего угла дома: x вдоль дома, y поперёк (y=0 сторона спален/террасы).
   Внутренние размеры одинаковы для двух регионов; наружная стена толще в Подмосковье. */
const House = (() => {
  const T = 0.12;            // перегородка: стойка 95 + ГКЛ 12,5 с двух сторон
  const WALL = { mo: 0.35, yug: 0.25 };
  const W = 7.3;             // внутренняя ширина у всех вариантов (снаружи 8,0 м в Подмосковье)
  const H = 2.8;             // высота потолка в комнатах

  // f: куда «смотрит» предмет (N/S/E/W)
  const V = {
    A: {
      id: 'A', name: 'Тихое крыло', L: 12.8, terrace: { side: 'W', d: 3.0 }, pitch: 30, north: 'E', kids: 1,
      note: 'Гостиная с кухней в торце, спальни за коридором',
      rooms: [
        { id: 'liv', n: 'Гостиная-столовая', r: [[0, 0, 5.3, 4.17]], at: [2.0, 3.62] },
        { id: 'kit', n: 'Кухня', r: [[0, 4.17, 2.78, 7.3]], at: [1.08, 5.5] },
        { id: 'mas', n: 'Спальня 1', r: [[5.42, 0, 9.32, 3.01]], at: [7.0, 2.0], fin: 'bed' },
        { id: 'b2', n: 'Детская', r: [[9.44, 0, 12.8, 3.01]], at: [10.95, 1.9] },
        { id: 'b3', n: 'Спальня 2', r: [[9.56, 4.29, 12.8, 7.3]], at: [11.0, 5.75] },
        { id: 'hal', n: 'Прихожая', r: [[2.9, 4.29, 5.3, 5.48], [2.9, 5.48, 4.08, 7.3]], at: [3.78, 5.15] },
        { id: 'wc', n: 'Туалет', r: [[4.2, 5.6, 5.3, 7.3]], at: [4.75, 6.42], small: 1 },
        { id: 'tec', n: 'Котельная', r: [[5.42, 4.29, 7.32, 7.3]], at: [6.37, 5.75] },
        { id: 'bat', n: 'Ванная', r: [[7.44, 4.29, 9.44, 7.3]], at: [8.5, 6.22] },
        { id: 'cor', n: 'Коридор', r: [[5.3, 3.13, 10.5, 4.17]], at: [7.6, 3.65], line: 1 },
        { id: 'sto', n: 'Кладовая', r: [[10.62, 3.13, 12.8, 4.17]], at: [11.7, 3.65], line: 1 },
      ],
      walls: [ // [x0,y0,x1,y1]
        [5.3, 0, 5.42, 3.01], [5.3, 3.01, 12.8, 3.13], [9.32, 0, 9.44, 3.01],
        [2.78, 4.17, 12.8, 4.29], [2.78, 4.29, 2.9, 7.3], [5.3, 4.29, 5.42, 7.3], [7.32, 4.29, 7.44, 7.3], [9.44, 4.29, 9.56, 7.3],
        [4.08, 5.48, 4.2, 7.3], [4.2, 5.48, 5.3, 5.6], [10.5, 3.13, 10.62, 4.17]],
      doors: [ // dir h|v, at: начало стены, p: начало проёма, w, hinge a|b, into, k
        { d: 'h', at: 4.17, p: 3.0, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'v', at: 4.08, p: 6.35, w: 0.8, hinge: 'b', into: 'W' },
        { d: 'h', at: 4.17, p: 5.95, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 7.95, w: 0.8, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 9.58, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 3.01, p: 6.15, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'h', at: 3.01, p: 9.5, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'v', at: 10.5, p: 3.25, w: 0.8, hinge: 'a', into: 'W' }],
      ext: [ // side, p, w, h, sill, k
        { s: 'S', p: 2.9, w: 2.0, h: 2.1, sill: 0.3, k: 'win2', m: 'О2' },
        { s: 'S', p: 6.87, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'S', p: 10.6, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'W', p: 0.35, w: 3.6, h: 2.3, sill: 0, k: 'portal', m: 'О3', door: 'b' },
        { s: 'N', p: 0.55, w: 1.5, h: 1.0, sill: 1.4, k: 'fix', m: 'О4' },
        { s: 'N', p: 2.98, w: 1.0, h: 2.3, sill: 0, k: 'entry', m: 'Д1' },
        { s: 'N', p: 6.07, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'N', p: 8.14, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'N', p: 10.6, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' }],
      furn: [
        ['dining', 0.75, 0.75, 0.9, 1.8, 'E'], ['sofa', 2.75, 2.2, 2.3, 0.9, 'S'], ['chaise', 2.75, 1.05, 0.9, 1.15, 'S'],
        ['coffee', 3.95, 1.1, 0.7, 0.7, 'S'], ['tv', 4.95, 0.45, 0.35, 1.6, 'W'],
        ['counter', 0, 6.7, 2.78, 0.6, 'S', 'sink'], ['counter', 2.18, 5.35, 0.6, 1.35, 'W', 'hob'], ['fridge', 2.13, 4.7, 0.65, 0.65, 'W'],
        ['ward', 4.7, 4.29, 0.6, 1.19, 'W'], ['toilet', 4.55, 6.7, 0.4, 0.6, 'S'], ['basin', 4.9, 5.75, 0.4, 0.5, 'W'],
        ['ward', 5.42, 0, 0.6, 2.05, 'E'], ['bed2', 7.27, 0.65, 2.05, 1.6, 'W'], ['night', 8.87, 0.15, 0.45, 0.45, 'W'], ['night', 8.87, 2.3, 0.45, 0.45, 'W'],
        ['bed1', 11.9, 0.3, 0.9, 2.0, 'N'], ['ward', 10.6, 2.41, 1.3, 0.6, 'S'], ['toys', 9.44, 1.12, 0.38, 0.8, 'E'], ['ktable', 10.76, 0.32, 0.68, 0.6, 'N'],
        ['bed1', 11.9, 5.0, 0.9, 2.0, 'S'], ['ward', 10.6, 4.29, 1.3, 0.6, 'N'], ['desk', 9.56, 5.8, 0.6, 1.3, 'E'],
        ['boiler', 5.42, 6.2, 0.4, 0.5, 'E'], ['washer', 6.72, 6.1, 0.6, 0.6, 'W'], ['washer', 6.72, 6.7, 0.6, 0.6, 'W'], ['tank', 5.45, 6.75, 0.5, 0.5, 'E'],
        ['tub', 7.59, 6.55, 1.7, 0.75, 'S'], ['toilet', 7.44, 5.7, 0.6, 0.4, 'E'], ['vanity', 8.94, 4.95, 0.5, 1.0, 'W'],
        ['shelf', 11.0, 3.13, 1.8, 0.35, 'N'], ['lounge', -1.21, 5.42, 0.8, 2.1, 'W'], ['chaise', -2.07, 6.72, 0.86, 0.8, 'W'], ['outtable', -2.26, 0.21, 0.92, 1.68, 'W']],
    },
    B: {
      id: 'B', name: 'Гостиная в центре', L: 10.8, terrace: { side: 'S', d: 2.5 }, pitch: 20, north: 'N',
      note: 'Без коридора: спальни по двум сторонам от гостиной',
      rooms: [
        { id: 'liv', n: 'Гостиная-кухня', r: [[3.02, 0, 7.5, 5.18]], at: [5.25, 3.62] },
        { id: 'mas', n: 'Спальня 1', r: [[7.62, 0, 10.8, 3.76]], at: [9.45, 1.0] },
        { id: 'b2', n: 'Спальня 2', r: [[0, 0, 2.9, 3.59]], at: [1.65, 2.6] },
        { id: 'b3', n: 'Спальня 3', r: [[0, 3.71, 2.9, 7.3]], at: [1.75, 5.6] },
        { id: 'hal', n: 'Прихожая', r: [[4.34, 5.3, 7.5, 7.3]], at: [5.95, 6.55] },
        { id: 'wc', n: 'Туалет', r: [[3.02, 5.3, 4.22, 7.3]], at: [3.68, 6.3], small: 1 },
        { id: 'tec', n: 'Котельная', r: [[7.62, 3.88, 10.8, 5.48]], at: [9.3, 4.85] },
        { id: 'bat', n: 'Ванная', r: [[7.62, 5.6, 10.8, 7.3]], at: [9.05, 6.75] },
      ],
      walls: [
        [2.9, 0, 3.02, 7.3], [0, 3.59, 2.9, 3.71], [7.5, 0, 7.62, 7.3], [7.62, 3.76, 10.8, 3.88], [7.62, 5.48, 10.8, 5.6],
        [3.02, 5.18, 7.5, 5.3], [4.22, 5.3, 4.34, 7.3]],
      doors: [
        { d: 'h', at: 5.18, p: 6.5, w: 0.9, hinge: 'b', into: 'N' },
        { d: 'v', at: 4.22, p: 6.3, w: 0.8, hinge: 'b', into: 'E' },
        { d: 'v', at: 7.5, p: 5.75, w: 0.8, hinge: 'a', into: 'E' },
        { d: 'v', at: 7.5, p: 3.98, w: 0.9, hinge: 'b', into: 'E' },
        { d: 'v', at: 7.5, p: 2.72, w: 0.9, hinge: 'b', into: 'E' },
        { d: 'v', at: 2.9, p: 2.6, w: 0.9, hinge: 'b', into: 'W' },
        { d: 'v', at: 2.9, p: 3.78, w: 0.8, hinge: 'a', into: 'W' }],
      ext: [
        { s: 'S', p: 0.95, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'S', p: 3.46, w: 3.6, h: 2.3, sill: 0, k: 'portal', m: 'О3', door: 'a' },
        { s: 'S', p: 8.85, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'W', p: 5.0, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'N', p: 4.9, w: 1.0, h: 2.3, sill: 0, k: 'entry', m: 'Д1' },
        { s: 'N', p: 9.0, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'E', p: 4.4, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' }],
      furn: [
        ['dining', 6.3, 0.4, 0.8, 1.6, 'E'], ['sofa', 4.9, 0.3, 0.9, 2.1, 'W'], ['tv', 3.02, 0.35, 0.35, 1.6, 'E'], ['coffee', 4.0, 1.4, 0.6, 0.6, 'S'],
        ['counter', 3.62, 4.58, 2.8, 0.6, 'S', 'sinkhob'], ['fridge', 3.02, 4.63, 0.6, 0.55, 'S'],
        ['bed2', 8.75, 1.71, 1.6, 2.05, 'S'], ['ward', 7.62, 0.1, 0.6, 2.1, 'E'], ['night', 10.35, 3.31, 0.45, 0.45, 'S'],
        ['bed1', 0, 0.35, 0.9, 2.0, 'S'], ['ward', 0, 2.99, 1.7, 0.6, 'S'], ['desk', 2.35, 0.3, 0.55, 1.3, 'W'],
        ['bed1', 0.85, 6.4, 2.0, 0.9, 'E'], ['ward', 0, 3.71, 1.7, 0.6, 'N'], ['desk', 0, 5.0, 0.55, 1.2, 'E'],
        ['ward', 4.5, 5.3, 1.9, 0.6, 'N'], ['toilet', 3.42, 6.7, 0.4, 0.6, 'S'], ['basin', 3.02, 5.6, 0.4, 0.5, 'E'],
        ['boiler', 10.3, 3.88, 0.5, 0.4, 'N'], ['washer', 9.6, 3.88, 0.6, 0.6, 'N'], ['washer', 9.0, 3.88, 0.6, 0.6, 'N'],
        ['tub', 10.05, 5.6, 0.75, 1.7, 'W'], ['toilet', 8.55, 5.6, 0.4, 0.6, 'N'], ['vanity', 9.05, 5.6, 0.9, 0.5, 'N'],
        ['lounge', 7.3, -1.75, 2.2, 0.85, 'S'], ['outtable', 1.2, -1.75, 1.8, 0.9, 'S']],
    },
    C: {
      id: 'C', name: 'Минимум', L: 9.4, terrace: { side: 'W', d: 3.0 }, pitch: 30, north: 'E',
      note: 'Как «Тихое крыло», но короче на 3,4 м: один санузел, без котельной',
      rooms: [
        { id: 'liv', n: 'Гостиная', r: [[0, 0, 3.5, 4.17]], at: [1.75, 3.62] },
        { id: 'kit', n: 'Кухня', r: [[0, 4.17, 2.4, 7.3]], at: [0.9, 5.5] },
        { id: 'mas', n: 'Спальня 1', r: [[3.62, 0, 6.62, 3.01]], at: [5.3, 1.25] },
        { id: 'b2', n: 'Спальня 2', r: [[6.74, 0, 9.4, 3.01]], at: [7.85, 1.75] },
        { id: 'b3', n: 'Спальня 3', r: [[6.56, 4.29, 9.4, 7.3]], at: [7.8, 5.75] },
        { id: 'hal', n: 'Прихожая', r: [[2.52, 4.29, 4.42, 7.3]], at: [3.2, 5.85] },
        { id: 'bat', n: 'Санузел', r: [[4.54, 4.29, 6.44, 7.3]], at: [5.4, 5.42], small: 1 },
        { id: 'cor', n: 'Коридор', r: [[3.5, 3.13, 7.7, 4.17]], at: [5.6, 3.65], line: 1 },
        { id: 'sto', n: 'Кладовая', r: [[7.82, 3.13, 9.4, 4.17]], at: [8.61, 3.65], line: 1 },
      ],
      walls: [
        [3.5, 0, 3.62, 3.01], [3.5, 3.01, 9.4, 3.13], [6.62, 0, 6.74, 3.01],
        [2.4, 4.17, 9.4, 4.29], [2.4, 4.29, 2.52, 7.3], [4.42, 4.29, 4.54, 7.3], [6.44, 4.29, 6.56, 7.3], [7.7, 3.13, 7.82, 4.17]],
      doors: [
        { d: 'h', at: 4.17, p: 2.6, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 4.7, w: 0.8, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 6.66, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 3.01, p: 3.72, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'h', at: 3.01, p: 6.78, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'v', at: 7.7, p: 3.25, w: 0.8, hinge: 'a', into: 'W' }],
      ext: [
        { s: 'S', p: 1.1, w: 2.0, h: 2.1, sill: 0.3, k: 'win2', m: 'О2' },
        { s: 'S', p: 4.6, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'S', p: 7.4, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'W', p: 0.35, w: 3.6, h: 2.3, sill: 0, k: 'portal', m: 'О3', door: 'b' },
        { s: 'N', p: 0.45, w: 1.5, h: 1.0, sill: 1.4, k: 'fix', m: 'О4' },
        { s: 'N', p: 2.7, w: 1.0, h: 2.3, sill: 0, k: 'entry', m: 'Д1' },
        { s: 'N', p: 5.19, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'N', p: 7.4, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' }],
      furn: [
        ['dining', 0.5, 0.5, 0.8, 1.5, 'E'], ['sofa', 1.4, 2.25, 2.0, 0.85, 'S'], ['coffee', 2.05, 1.1, 0.65, 0.65, 'S'], ['tv', 3.15, 0.35, 0.35, 1.4, 'W'],
        ['counter', 0, 6.7, 2.4, 0.6, 'S', 'sink'], ['counter', 1.8, 5.35, 0.6, 1.35, 'W', 'hob'], ['fridge', 1.75, 4.7, 0.65, 0.65, 'W'],
        ['ward', 3.82, 4.5, 0.6, 2.1, 'W'],
        ['bed2', 4.57, 0.3, 2.05, 1.6, 'W'], ['night', 6.17, 1.93, 0.45, 0.45, 'W'], ['ward', 4.75, 2.41, 1.87, 0.6, 'S'],
        ['bed1', 8.5, 0.3, 0.9, 2.0, 'S'], ['ward', 7.8, 2.41, 1.6, 0.6, 'S'], ['desk', 6.74, 0.25, 0.55, 1.2, 'E'],
        ['bed1', 8.5, 5.1, 0.9, 2.0, 'N'], ['ward', 7.7, 4.29, 1.7, 0.6, 'N'], ['desk', 6.56, 5.8, 0.55, 1.2, 'E'],
        ['tub', 4.64, 6.55, 1.7, 0.75, 'S'], ['toilet', 4.54, 5.7, 0.6, 0.4, 'E'], ['vanity', 5.94, 5.55, 0.5, 0.8, 'W'], ['washer', 5.84, 4.7, 0.6, 0.6, 'W'],
        ['shelf', 8.1, 3.13, 1.3, 0.35, 'N'], ['lounge', -2.75, 0.6, 0.85, 2.2, 'W'], ['outtable', -2.4, 4.6, 0.9, 1.8, 'W']],
    },
  };

  const ar = r => r.reduce((s, q) => s + (q[2] - q[0]) * (q[3] - q[1]), 0);
  const ru = (v, d = 1) => v.toFixed(d).replace('.', ',');

  /* ---------- проверка модели ---------- */
  function check(v) {
    const e = [], st = 0.02, nx = Math.round(v.L / st), ny = Math.round(W / st);
    const inR = (q, x, y) => x > q[0] && x < q[2] && y > q[1] && y < q[3];
    let hole = 0, over = 0;
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x = (i + .5) * st + .004, y = (j + .5) * st + .004;
      let c = 0;
      for (const w of v.walls) if (inR(w, x, y)) c++;
      for (const r of v.rooms) for (const q of r.r) if (inR(q, x, y)) c++;
      if (!c) hole++; if (c > 1) over++;
    }
    if (hole) e.push(`пустот в плане ${(hole * st * st).toFixed(2)} м²`);
    if (over) e.push(`наложений ${(over * st * st).toFixed(2)} м²`);
    const F = v.furn.map(f => [f[1], f[2], f[1] + f[3], f[2] + f[4], f[0]]);
    const hit = (a, b, m = .005) => a[0] < b[2] - m && b[0] < a[2] - m && a[1] < b[3] - m && b[1] < a[3] - m;
    F.forEach((a, i) => { F.slice(i + 1).forEach(b => hit(a, b) && e.push(`мебель ${a[4]}×${b[4]} @${a.slice(0, 2)}`)); if (a[0] >= 0 && a[1] >= 0) v.walls.forEach(w => hit(a, w) && e.push(`мебель ${a[4]} в стене @${a.slice(0, 2)}`)); });
    for (const d of v.doors) { // зона распахивания двери
      let z;
      if (d.d === 'h') z = d.into === 'N' ? [d.p, d.at + T, d.p + d.w, d.at + T + d.w] : [d.p, d.at - d.w, d.p + d.w, d.at];
      else z = d.into === 'E' ? [d.at + T, d.p, d.at + T + d.w, d.p + d.w] : [d.at - d.w, d.p, d.at, d.p + d.w];
      F.forEach(f => hit(z, f, .06) && e.push(`дверь ${d.d}${d.at}/${d.p} задевает ${f[4]} @${f.slice(0, 2)}`));
      const wl = v.walls.some(w => d.d === 'h' ? Math.abs(w[1] - d.at) < .001 && w[0] <= d.p + .001 && w[2] >= d.p + d.w - .001 : Math.abs(w[0] - d.at) < .001 && w[1] <= d.p + .001 && w[3] >= d.p + d.w - .001);
      if (!wl) e.push(`дверь ${d.d}${d.at}/${d.p} не попала в стену`);
    }
    for (const r of v.rooms.filter(r => /Спальня|Гостиная/.test(r.n))) { // свет: окно не меньше 1/8 пола
      const q = r.r[0]; let g = 0;
      v.ext.forEach(o => { const m = o.p + o.w / 2; if (o.k !== 'entry' && ((o.s === 'S' && q[1] === 0 && m > q[0] && m < q[2]) || (o.s === 'N' && q[3] === W && m > q[0] && m < q[2]) || (o.s === 'W' && q[0] === 0 && m > q[1] && m < q[3]) || (o.s === 'E' && q[2] === v.L && m > q[1] && m < q[3]))) g += o.w * o.h; });
      if (g < ar(r.r) / 8) e.push(`${r.n}: мало света`);
    }
    return e;
  }

  /* ---------- план ---------- */
  // компактные дома: та же архитектура; later: то, что можно построить второй очередью
  const K = {
    K60: {
      id: 'K60', name: '60 м²', L: 8.2, terrace: { side: 'W', d: 3.0, later: 1 }, pitch: 30, north: 'E', slat: 4.5, later: { d: 4.6, t: ['Вторая очередь', 'ещё две комнаты'] },
      note: 'Две спальни, один санузел',
      rooms: [
        { id: 'liv', n: 'Гостиная', r: [[0, 0, 4.5, 4.17]], at: [1.75, 3.62] },
        { id: 'kit', n: 'Кухня', r: [[0, 4.17, 2.5, 7.3]], at: [0.95, 5.5] },
        { id: 'mas', n: 'Спальня 1', r: [[4.62, 0, 8.2, 3.01]], at: [6.35, 1.95] },
        { id: 'b2', n: 'Спальня 2', r: [[5.54, 4.29, 8.2, 7.3]], at: [6.7, 5.6] },
        { id: 'hal', n: 'Прихожая', r: [[2.62, 4.29, 3.8, 7.3]], at: [3.21, 5.35], small: 1 },
        { id: 'bat', n: 'Санузел', r: [[3.92, 4.29, 5.42, 7.3]], at: [4.6, 5.34], small: 1 },
        { id: 'cor', n: 'Коридор', r: [[4.5, 3.13, 8.2, 4.17]], at: [6.4, 3.65], line: 1 },
      ],
      walls: [
        [4.5, 0, 4.62, 3.01], [4.5, 3.01, 8.2, 3.13], [2.5, 4.17, 8.2, 4.29], [2.5, 4.29, 2.62, 7.3], [3.8, 4.29, 3.92, 7.3], [5.42, 4.29, 5.54, 7.3]],
      doors: [
        { d: 'h', at: 4.17, p: 2.75, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 4.55, w: 0.8, hinge: 'b', into: 'N' },
        { d: 'h', at: 4.17, p: 5.64, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 3.01, p: 4.72, w: 0.9, hinge: 'a', into: 'S' }],
      ext: [
        { s: 'S', p: 1.7, w: 2.0, h: 2.1, sill: 0.3, k: 'win2', m: 'О2' },
        { s: 'S', p: 5.7, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'W', p: 0.35, w: 3.6, h: 2.3, sill: 0, k: 'portal', m: 'О3', door: 'b' },
        { s: 'N', p: 0.5, w: 1.5, h: 1.0, sill: 1.4, k: 'fix', m: 'О4' },
        { s: 'N', p: 2.71, w: 1.0, h: 2.3, sill: 0, k: 'entry', m: 'Д1' },
        { s: 'N', p: 4.55, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'N', p: 6.3, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'E', p: 3.2, w: 0.9, h: 2.1, sill: 0.3, k: 'win', m: 'О6' }],
      furn: [
        ['dining', 0.6, 0.55, 0.85, 1.6, 'E'], ['sofa', 1.95, 2.25, 2.2, 0.85, 'S'], ['coffee', 2.75, 1.1, 0.65, 0.65, 'S'], ['tv', 4.15, 0.4, 0.35, 1.5, 'W'],
        ['counter', 0, 6.7, 2.5, 0.6, 'S', 'sink'], ['counter', 1.9, 5.35, 0.6, 1.35, 'W', 'hob'], ['fridge', 1.85, 4.7, 0.65, 0.65, 'W'],
        ['bed2', 6.15, 0.3, 2.05, 1.6, 'W'], ['night', 7.75, 1.95, 0.45, 0.45, 'W'], ['ward', 5.75, 2.41, 1.9, 0.6, 'S'],
        ['bed1', 7.3, 5.1, 0.9, 2.0, 'N'], ['ward', 6.7, 4.29, 1.5, 0.6, 'N'], ['desk', 5.54, 5.9, 0.55, 1.2, 'E'],
        ['tub', 3.92, 6.55, 1.5, 0.75, 'S'], ['toilet', 3.92, 5.75, 0.6, 0.4, 'E'], ['vanity', 4.97, 5.6, 0.45, 0.8, 'W'], ['washer', 3.92, 4.5, 0.6, 0.6, 'E'],
        ['lounge', -1.21, 5.42, 0.8, 2.1, 'W'], ['chaise', -2.07, 6.72, 0.86, 0.8, 'W'], ['outtable', -2.26, 0.21, 0.92, 1.68, 'W']],
    },
    K80: {
      id: 'K80', name: '80 м²', L: 10.96, terrace: { side: 'W', d: 3.0, later: 1 }, pitch: 30, north: 'E', slat: 4.4,
      note: 'Три спальни, ванная и отдельный туалет',
      rooms: [
        { id: 'liv', n: 'Гостиная', r: [[0, 0, 4.4, 4.17]], at: [1.75, 3.62] },
        { id: 'kit', n: 'Кухня', r: [[0, 4.17, 2.78, 7.3]], at: [1.08, 5.5] },
        { id: 'mas', n: 'Спальня 1', r: [[4.52, 0, 7.82, 3.01]], at: [6.1, 2.0] },
        { id: 'b2', n: 'Спальня 2', r: [[7.94, 0, 10.96, 3.01]], at: [9.3, 1.7] },
        { id: 'b3', n: 'Спальня 3', r: [[7.54, 4.29, 10.96, 7.3]], at: [9.1, 5.6] },
        { id: 'hal', n: 'Прихожая', r: [[2.9, 4.29, 5.3, 5.48], [2.9, 5.48, 4.08, 7.3]], at: [3.78, 5.15] },
        { id: 'wc', n: 'Туалет', r: [[4.2, 5.6, 5.3, 7.3]], at: [4.75, 6.42], small: 1 },
        { id: 'bat', n: 'Ванная', r: [[5.42, 4.29, 7.42, 7.3]], at: [6.42, 6.2] },
        { id: 'cor', n: 'Коридор', r: [[4.4, 3.13, 9.0, 4.17]], at: [6.7, 3.65], line: 1 },
        { id: 'sto', n: 'Кладовая', r: [[9.12, 3.13, 10.96, 4.17]], at: [10.04, 3.65], line: 1 },
      ],
      walls: [
        [4.4, 0, 4.52, 3.01], [4.4, 3.01, 10.96, 3.13], [7.82, 0, 7.94, 3.01],
        [2.78, 4.17, 10.96, 4.29], [2.78, 4.29, 2.9, 7.3], [5.3, 4.29, 5.42, 7.3], [7.42, 4.29, 7.54, 7.3],
        [4.08, 5.48, 4.2, 7.3], [4.2, 5.48, 5.3, 5.6], [9.0, 3.13, 9.12, 4.17]],
      doors: [
        { d: 'h', at: 4.17, p: 3.0, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'v', at: 4.08, p: 6.35, w: 0.8, hinge: 'b', into: 'W' },
        { d: 'h', at: 4.17, p: 5.9, w: 0.8, hinge: 'a', into: 'N' },
        { d: 'h', at: 4.17, p: 7.58, w: 0.9, hinge: 'a', into: 'N' },
        { d: 'h', at: 3.01, p: 4.62, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'h', at: 3.01, p: 7.98, w: 0.9, hinge: 'a', into: 'S' },
        { d: 'v', at: 9.0, p: 3.25, w: 0.8, hinge: 'a', into: 'W' }],
      ext: [
        { s: 'S', p: 1.6, w: 2.0, h: 2.1, sill: 0.3, k: 'win2', m: 'О2' },
        { s: 'S', p: 5.55, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'S', p: 8.8, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' },
        { s: 'W', p: 0.35, w: 3.6, h: 2.3, sill: 0, k: 'portal', m: 'О3', door: 'b' },
        { s: 'N', p: 0.55, w: 1.5, h: 1.0, sill: 1.4, k: 'fix', m: 'О4' },
        { s: 'N', p: 2.98, w: 1.0, h: 2.3, sill: 0, k: 'entry', m: 'Д1' },
        { s: 'N', p: 6.12, w: 0.6, h: 0.9, sill: 1.5, k: 'win', m: 'О5' },
        { s: 'N', p: 8.6, w: 1.0, h: 2.1, sill: 0.3, k: 'win', m: 'О1' }],
      furn: [
        ['dining', 0.6, 0.55, 0.85, 1.6, 'E'], ['sofa', 1.9, 2.25, 2.2, 0.85, 'S'], ['coffee', 2.7, 1.1, 0.65, 0.65, 'S'], ['tv', 4.05, 0.4, 0.35, 1.5, 'W'],
        ['counter', 0, 6.7, 2.78, 0.6, 'S', 'sink'], ['counter', 2.18, 5.35, 0.6, 1.35, 'W', 'hob'], ['fridge', 2.13, 4.7, 0.65, 0.65, 'W'],
        ['ward', 4.7, 4.29, 0.6, 1.19, 'W'], ['toilet', 4.55, 6.7, 0.4, 0.6, 'S'], ['basin', 4.9, 5.75, 0.4, 0.5, 'W'],
        ['bed2', 5.77, 0.3, 2.05, 1.6, 'W'], ['night', 7.37, 1.95, 0.45, 0.45, 'W'], ['ward', 5.65, 2.41, 2.17, 0.6, 'S'],
        ['bed1', 10.06, 0.3, 0.9, 2.0, 'S'], ['ward', 9.0, 2.41, 1.96, 0.6, 'S'], ['desk', 7.94, 0.25, 0.6, 1.3, 'E'],
        ['bed1', 10.06, 5.1, 0.9, 2.0, 'N'], ['ward', 8.65, 4.29, 2.31, 0.6, 'N'], ['desk', 7.54, 5.8, 0.6, 1.3, 'E'],
        ['tub', 5.57, 6.55, 1.7, 0.75, 'S'], ['toilet', 5.42, 5.7, 0.6, 0.4, 'E'], ['vanity', 6.92, 4.95, 0.5, 1.0, 'W'], ['washer', 5.42, 4.4, 0.45, 0.6, 'E'],
        ['shelf', 9.5, 3.13, 1.46, 0.35, 'N'], ['lounge', -1.21, 5.42, 0.8, 2.1, 'W'], ['chaise', -2.07, 6.72, 0.86, 0.8, 'W'], ['outtable', -2.26, 0.21, 0.92, 1.68, 'W']],
    },
  };

  function plan(v, o = {}) {
    const t = WALL[o.reg || 'mo'], S = 100, L = v.L, tr = v.terrace;
    const x0 = -t, x1 = L + t, y0 = -t, y1 = W + t;
    const tx0 = tr.side === 'W' ? x0 - tr.d : x0, ty0 = tr.side === 'S' ? y0 - tr.d : y0;
    const ov = 0.5, mL = 1.75, mR = 1.75, mB = 1.75, mT = 1.35;
    const vx0 = tx0 - mL, vx1 = x1 + mR + (v.later ? v.later.d : 0), vy0 = ty0 - mB, vy1 = y1 + mT;
    const X = x => ((x - vx0) * S).toFixed(1), Y = y => ((vy1 - y) * S).toFixed(1), n = k => (k * S).toFixed(1);
    const R = (a, b, c, d, cl, ex = '') => `<rect x="${X(a)}" y="${Y(d)}" width="${n(c - a)}" height="${n(d - b)}" class="${cl}" ${ex}/>`;
    const Ln = (a, b, c, d, cl) => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" class="${cl}"/>`;
    const Tx = (x, y, s, cl, ex = '') => `<text x="${X(x)}" y="${Y(y)}" class="${cl}" ${ex}>${s}</text>`;
    let s = '';
    // терраса
    const tr1 = tr.side === 'W' ? [tx0, y0, x0, y1] : [x0, ty0, x1, y0];
    s += R(...tr1, 'deck');
    for (let k = tr1[1] + .2; k < tr1[3] - .01; k += .2) s += Ln(tr1[0], k, tr1[2], k, 'board');
    // пол и стены
    s += R(x0, y0, x1, y1, 'wall') + R(0, 0, L, W, 'floor');
    for (const r of v.rooms) if (/Ванная|Санузел|Туалет|Котельная|Прихожая/.test(r.n)) for (const q of r.r) s += R(...q, 'wet');
    for (const w of v.walls) s += R(...w, 'part');
    // мебель
    for (const f of v.furn) s += furn(f, { X, Y, n, R, Ln });
    // внутренние двери
    for (const d of v.doors) {
      const a = d.p, b = d.p + d.w, h = d.hinge === 'a' ? a : b, q = d.hinge === 'a' ? b : a;
      if (d.d === 'h') {
        s += R(a, d.at, b, d.at + T, 'gap');
        const y = d.into === 'N' ? d.at + T : d.at, y2 = d.into === 'N' ? y + d.w : y - d.w;
        const sw = (d.hinge === 'a') === (d.into === 'N') ? 1 : 0;
        s += Ln(h, y, h, y2, 'leaf') + `<path d="M${X(h)} ${Y(y2)}A${n(d.w)} ${n(d.w)} 0 0 ${sw} ${X(q)} ${Y(y)}" class="arc"/>`;
      } else {
        s += R(d.at, a, d.at + T, b, 'gap');
        const x = d.into === 'E' ? d.at + T : d.at, x2 = d.into === 'E' ? x + d.w : x - d.w;
        const sw = (d.hinge === 'a') === (d.into === 'E') ? 0 : 1;
        s += Ln(x, h, x2, h, 'leaf') + `<path d="M${X(x2)} ${Y(h)}A${n(d.w)} ${n(d.w)} 0 0 ${sw} ${X(x)} ${Y(q)}" class="arc"/>`;
      }
    }
    // окна и наружные двери
    for (const e of v.ext) {
      const hz = e.s === 'S' || e.s === 'N', a = e.p, b = e.p + e.w;
      const c0 = e.s === 'S' ? y0 : e.s === 'N' ? W : e.s === 'W' ? x0 : L, c1 = c0 + t, m = c0 + t / 2;
      s += hz ? R(a, c0, b, c1, 'open') : R(c0, a, c1, b, 'open');
      if (e.k === 'entry') {
        const y = W + t; s += Ln(a, y, a, y + e.w, 'leaf') + `<path d="M${X(a)} ${Y(y + e.w)}A${n(e.w)} ${n(e.w)} 0 0 1 ${X(b)} ${Y(y)}" class="arc"/>`;
        s += Ln(a, W, b, W, 'thin') + Ln(a, W + t, b, W + t, 'thin');
      } else {
        for (const k of [m - .035, m + .035]) s += hz ? Ln(a, k, b, k, 'glass') : Ln(k, a, k, b, 'glass');
        s += hz ? Ln(a, c0, b, c0, 'thin') + Ln(a, c1, b, c1, 'thin') : Ln(c0, a, c0, b, 'thin') + Ln(c1, a, c1, b, 'thin');
        const cuts = e.k === 'portal' ? (e.door === 'a' ? [a + 1, a + 2.3] : [a + 1.3, a + 2.6]) : e.k === 'win2' ? [a + e.w / 2] : [];
        for (const k of cuts) s += hz ? R(k - .03, m - .07, k + .03, m + .07, 'mull') : R(m - .07, k - .03, m + .07, k + .03, 'mull');
        if (e.k === 'portal') { // створка-дверь на террасу
          const w = 1.0, A = e.door === 'a', hg = A ? a : b, p = A ? a + w : b - w;
          if (hz) s += Ln(hg, c0, hg, c0 - w, 'leaf') + `<path d="M${X(hg)} ${Y(c0 - w)}A${n(w)} ${n(w)} 0 0 ${A ? 0 : 1} ${X(p)} ${Y(c0)}" class="arc"/>`;
          else s += Ln(c0, hg, c0 - w, hg, 'leaf') + `<path d="M${X(c0 - w)} ${Y(hg)}A${n(w)} ${n(w)} 0 0 ${A ? 1 : 0} ${X(c0)} ${Y(p)}" class="arc"/>`;
        }
      }
    }
    // контур кровли и столбы
    const rf = roofPlan(v, t); s += R(...rf, 'roofline');
    if (v.later) { const d = v.later.d, c = x1 + 1.3 + (d - 1.3) / 2; s += R(x1, y0, x1 + d, y1, 'later') + Tx(c, 3.8, v.later.t[0], 'nm') + Tx(c, 3.45, v.later.t[1], 'ar'); }
    for (const p of posts(v, t)) s += R(p[0] - .075, p[1] - .075, p[0] + .075, p[1] + .075, 'post');
    // подписи
    for (const r of v.rooms) {
      const A = ar(r.r), [x, y] = r.at;
      if (r.line) s += Tx(x, y - .09, `${r.n} ${ru(A)}`, 'nm');
      else s += Tx(x, y + .05, r.n, r.small ? 'nm sm' : 'nm') + Tx(x, y - .28, `${ru(A)} м²`, 'ar');
    }
    const tA = (tr1[2] - tr1[0]) * (tr1[3] - tr1[1]);
    if (tr.side === 'W') s += Tx((tr1[0] + tr1[2]) / 2 - .1, 3.72, 'Терраса', 'nm') + Tx((tr1[0] + tr1[2]) / 2 - .1, 3.4, tr.later ? 'можно позже' : `${ru(tA)} м²`, 'ar');
    else s += Tx(5.35, ty0 + 1.35, 'Терраса', 'nm') + Tx(5.35, ty0 + 1.02, `${ru(tA)} м²`, 'ar');
    // размерные цепочки
    const chain = (pts, at, hz, lab = 1) => {
      pts = [...new Set(pts.map(p => +p.toFixed(3)))].sort((a, b) => a - b); let c = '';
      const q = hz ? Ln(pts[0], at, pts[pts.length - 1], at, 'dim') : Ln(at, pts[0], at, pts[pts.length - 1], 'dim'); c += q;
      pts.forEach(p => { c += hz ? Ln(p - .07, at - .07, p + .07, at + .07, 'tick') : Ln(at - .07, p - .07, at + .07, p + .07, 'tick'); });
      if (lab) for (let i = 1; i < pts.length; i++) {
        const g = pts[i] - pts[i - 1], m = (pts[i] + pts[i - 1]) / 2; if (g < .3) continue;
        const l = ru(g, 2);
        c += hz ? Tx(m, at + .09, l, 'dt') : `<text transform="translate(${X(at - .09)} ${Y(m)}) rotate(-90)" class="dt">${l}</text>`;
      }
      return c;
    };
    const side = q => v.ext.filter(e => e.s === q).flatMap(e => [e.p, e.p + e.w]);
    s += chain([x0, x1, ...side('S')], ty0 - .85, 1) + chain(tr.side === 'W' ? [tx0, x0, x1] : [x0, x1], ty0 - 1.4, 1);
    s += chain([x0, x1, ...side('N')], y1 + .8, 1);
    const lv = tr.side === 'W' ? tx0 : x0;
    s += chain([y0, y1, ...side('W')], lv - .8, 0) + (tr.side === 'S' ? chain([ty0, y0, y1], lv - 1.35, 0) : '');
    const ys = tr.side === 'W' ? [y0, 0, 3.01, 3.13, 4.17, 4.29, W, y1] : [y0, 0, 3.76, 3.88, 5.48, 5.6, W, y1];
    s += chain(ys, x1 + .8, 0) + (tr.side === 'W' ? chain([y0, y1], x1 + 1.35, 0) : '');
    // стрелка: рекомендованная сторона солнца
    const w = (vx1 - vx0) * S, h = (vy1 - vy0) * S;
    return `<svg viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" role="img" aria-label="План, вариант «${v.name}», ${ru(L + 2 * t, 2)} на ${ru(W + 2 * t, 2)} метра" class="plan"${o.mm ? ` width="${(w / S * 1000 / o.mm).toFixed(2)}mm" height="${(h / S * 1000 / o.mm).toFixed(2)}mm" xmlns="http://www.w3.org/2000/svg"` : ''}>${s}</svg>`;
  }

  function roofPlan(v, t) { // свесы: 0,5 м по длинным сторонам и на торцах; у террасы кровля до столбов + 0,3
    const o = .5, tr = v.terrace;
    return tr.side === 'W' ? [-t - tr.d - .3, -t - o, v.L + t + .3, W + t + o] : [-t - .3, -t - tr.d - .3, v.L + t + .3, W + t + o];
  }
  function posts(v, t) {
    const tr = v.terrace, d = .12;
    if (tr.side === 'W') { const x = -t - tr.d + d; return [-t + d, W + t - d].map(y => [x, y]); }
    const y = -t - tr.d + d, n = 4; return [...Array(n + 1)].map((_, i) => [-t + d + i * (v.L + 2 * t - 2 * d) / n, y]);
  }

  function furn(f, g) {
    const [k, x, y, w, d, face, opt] = f, { X, Y, n, R, Ln } = g, x2 = x + w, y2 = y + d, hz = face === 'E' || face === 'W';
    const c = (cx, cy, r, cl = 'fu') => `<circle cx="${X(cx)}" cy="${Y(cy)}" r="${n(r)}" class="${cl}"/>`;
    const rr = (a, b, c2, d2, r = .05, cl = 'fu') => R(a, b, c2, d2, cl, `rx="${n(r)}"`);
    // прижать к «спинке»: полоса глубиной q у стороны, противоположной face
    const back = q => face === 'S' ? [x, y2 - q, x2, y2] : face === 'N' ? [x, y, x2, y + q] : face === 'E' ? [x, y, x + q, y2] : [x2 - q, y, x2, y2];
    switch (k) {
      case 'bed2': case 'bed1': {
        let s = rr(x, y, x2, y2, .06); const q = back(.5), two = k === 'bed2', p = .1;
        if (hz) { const m = (y + y2) / 2; s += two ? rr(q[0] + .06, y + p, q[2] - .06, m - .05, .08) + rr(q[0] + .06, m + .05, q[2] - .06, y2 - p, .08) : rr(q[0] + .06, y + p, q[2] - .06, y2 - p, .08); const b = face === 'W' ? q[0] - .12 : q[2] + .12; s += Ln(b, y, b, y2, 'fl'); }
        else { s += rr(x + p, q[1] + .06, x2 - p, q[3] - .06, .08); const b = face === 'S' ? q[1] - .12 : q[3] + .12; s += Ln(x, b, x2, b, 'fl'); }
        return s;
      }
      case 'sofa': case 'lounge': case 'chaise': { const q = back(.22); return rr(x, y, x2, y2, .1) + (k === 'chaise' ? '' : R(...q, 'fu')); }
      case 'dining': case 'outtable': {
        let s = ''; const N = 2, L = hz ? d : w; const ch = (a, b) => rr(a - .2, b - .2, a + .2, b + .2, .08);
        for (let i = 0; i < N + (L > 1.7 ? 1 : 0); i++) { const c0 = (i + .5) / (N + (L > 1.7 ? 1 : 0)); s += hz ? ch(x - .12, y + d * c0) + ch(x2 + .12, y + d * c0) : ch(x + w * c0, y - .12) + ch(x + w * c0, y2 + .12); }
        return s + rr(x, y, x2, y2, .04);
      }
      case 'coffee': return c(x + w / 2, y + d / 2, w / 2);
      case 'counter': {
        let s = R(x, y, x2, y2, 'fu'); const cx = (x + x2) / 2, cy = (y + y2) / 2;
        const sink = (a, b) => rr(a - .25, b - .2, a + .25, b + .2, .05), hob = (a, b) => [[-.14, -.13], [.14, -.13], [-.14, .13], [.14, .13]].map(q => c(a + q[0], b + q[1], .09)).join('');
        if (opt === 'sink') s += sink(cx, cy); if (opt === 'hob') s += hob(cx, cy); if (opt === 'sinkhob') s += sink(x + w * .28, cy) + hob(x + w * .72, cy); return s;
      }
      case 'ward': return R(x, y, x2, y2, 'fu') + (hz ? Ln((x + x2) / 2, y, (x + x2) / 2, y2, 'fl') : Ln(x, (y + y2) / 2, x2, (y + y2) / 2, 'fl'));
      case 'toilet': { const q = back(.18), a = hz ? [face === 'E' ? x + .2 : x, y + .02, face === 'E' ? x2 : x2 - .2, y2 - .02] : [x + .02, face === 'N' ? y + .2 : y, x2 - .02, face === 'N' ? y2 : y2 - .2]; return R(...q, 'fu') + rr(...a, .17); }
      case 'basin': case 'vanity': return R(x, y, x2, y2, 'fu') + rr(x + .08, y + .08, x2 - .08, y2 - .08, .1);
      case 'tub': return R(x, y, x2, y2, 'fu') + rr(x + .07, y + .07, x2 - .07, y2 - .07, .2);
      case 'washer': return R(x, y, x2, y2, 'fu') + c((x + x2) / 2, (y + y2) / 2, .2);
      case 'tank': return c((x + x2) / 2, (y + y2) / 2, .23);
      case 'desk': { const cx = face === 'E' ? x2 + .15 : face === 'W' ? x - .15 : (x + x2) / 2; return c(cx, (y + y2) / 2, .2) + R(x, y, x2, y2, 'fu'); }
      case 'ktable': return c(x + .02, (y + y2) / 2, .14) + c(x2 - .02, (y + y2) / 2, .14) + rr(x + .08, y, x2 - .08, y2, .04);
      case 'fridge': return R(x, y, x2, y2, 'fu') + Ln(x, y, x2, y2, 'fl');
      default: return R(x, y, x2, y2, 'fu');
    }
  }

  const css = `.plan{display:block;font-family:"Golos Text",Arial,sans-serif}
.plan .wall{fill:var(--p-wall)}.plan .part{fill:var(--p-part)}.plan .floor,.plan .gap{fill:var(--p-floor)}.plan .open{fill:var(--p-floor)}.plan .wet{fill:var(--p-wet)}
.plan .deck{fill:var(--p-deck)}.plan .board{stroke:var(--p-board);stroke-width:1.5}
.plan .fu{fill:var(--p-floor);stroke:var(--p-fu);stroke-width:2}.plan .fl{stroke:var(--p-fu);stroke-width:2}
.plan .leaf{stroke:var(--p-ink);stroke-width:4}.plan .arc{fill:none;stroke:var(--p-fu);stroke-width:1.6}
.plan .glass{stroke:var(--p-glass);stroke-width:3.4}.plan .thin{stroke:var(--p-ink);stroke-width:1.6}.plan .mull{fill:var(--p-ink)}.plan .post{fill:var(--p-ink)}
.plan .roofline{fill:none;stroke:var(--p-acc);stroke-width:2.4;stroke-dasharray:16 9}
.plan .later{fill:none;stroke:var(--p-dim);stroke-width:3;stroke-dasharray:5 9}
.plan text{fill:var(--p-ink);text-anchor:middle}.plan .nm{font-size:25px;font-weight:600;paint-order:stroke;stroke:var(--p-floor);stroke-width:7px;stroke-linejoin:round}.plan .nm.sm{font-size:22px}
.plan .ar{font-size:25px;paint-order:stroke;stroke:var(--p-floor);stroke-width:7px;stroke-linejoin:round}.plan .dt{font-size:24px;fill:var(--p-dim)}
.plan .dim{stroke:var(--p-dim);stroke-width:1.6}.plan .tick{stroke:var(--p-dim);stroke-width:3}`;

  /* ---------- деньги, млн ₽: только ставки из research/, без земли ---------- */
  const RATE = {
    med: { mo: 70, yug: [58, 70] },              // медиана по ипотечным сделкам, РБК 04.2026; юг: медиана и она же +20%
    dev: 108,                                    // оценка застройщика, каркас, Подмосковье, Mail 05.2026
    nets: { mo: [0.8, 1.1], yug: [0.5, 0.5] },
    eng: 890 / 120, rough: 650 / 120,            // инженерия и черновая отделка, Динская 2026
    contour: { yug: 2829 / 121.5, moProj: 56 },  // СК Домус; UGS: цены проектов 54–58
    found: { yug: (372.24 + 495) / 2 / 100, moPile: 110 },
  };
  const ugsFrom = a => a <= 60 ? 47.5 : a <= 80 ? 47.5 - (a - 60) * .3 : a <= 100 ? 41.5 - (a - 80) * .175 : 38; // таблица «от» UGS, между точками интерполяция
  function money(v) {
    const a = v.L * W, R = RATE, base = a * (R.eng + R.rough) / 1000;
    const minY = a * R.contour.yug / 1000 + a * R.found.yug / 1000 + base + R.nets.yug[0];
    const mm = c => a * c / 1000 + R.found.moPile / 1000 + base + 0.95;
    return { a, min: { yug: [minY, minY], mo: [mm(ugsFrom(a)), mm(R.contour.moProj)] },
      mid: { yug: R.med.yug.map(k => a * k / 1000 + .5), mo: [a * R.med.mo / 1000 + R.nets.mo[0], a * R.dev / 1000 + R.nets.mo[0]] } };
  }

  const area = v => ({ inner: v.L * W, rooms: v.rooms.reduce((s, r) => s + ar(r.r), 0), glass: v.ext.filter(e => e.k !== 'entry').reduce((s, e) => s + e.w * e.h, 0) });
  return { T, WALL, W, H, V, K, RATE, ar, ru, check, plan, css, area, money, roofPlan, posts };
})();
if (typeof module !== 'undefined') module.exports = House;
