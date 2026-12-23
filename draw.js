/* Фасады, разрез, «пироги», ведомость объёмов и деньги. Размеры берутся из house.js. */
const Draw = (H => {
  const Z = { ground: -0.3, clad: -0.08, ceil: 2.8, soffit: 2.85, eave: 3.3, over: 0.5, ridgeOver: 0.3 };
  const PAL = {
    mo: { metal: '#434c51', seam: '#363e42', roof: '#31393d', roofSeam: '#262d30', wood: '#b67a3c', woodSeam: '#96612c', frame: '#1c2124', glass: '#86aebe', glass2: '#b4d0da', plinth: '#8b9193', trim: '#22282b' },
    yug: { metal: '#dcd8ce', seam: '#c3beb2', roof: '#c9c4b8', roofSeam: '#aca798', wood: '#b67a3c', woodSeam: '#96612c', frame: '#3a3f41', glass: '#86aebe', glass2: '#b4d0da', plinth: '#a39f97', trim: '#8f8a7e' },
  };
  const tan = v => Math.tan(v.pitch * Math.PI / 180), cos = v => Math.cos(v.pitch * Math.PI / 180);
  const ridge = (v, t) => Z.eave + (H.W / 2 + t) * tan(v);
  const roofX = (v, t) => [-t - v.terrace.d - Z.ridgeOver, v.L + t + Z.ridgeOver];
  const ru = H.ru, sg = z => (z > 0 ? '+' : z < 0 ? '−' : '±') + ru(Math.abs(z), 2);
  const WOODN = [2.55, 4.43]; // деревянная вставка у входа, по x

  function board(vx0, vx1, vz0, vz1) {
    const S = 100, X = x => ((x - vx0) * S).toFixed(1), Y = z => ((vz1 - z) * S).toFixed(1), n = k => (k * S).toFixed(1);
    const f = c => /^#/.test(c) ? `fill="${c}"` : `class="${c}"`;
    return {
      S, X, Y, n, w: (vx1 - vx0) * S, h: (vz1 - vz0) * S,
      R: (a, b, c, d, cl, ex = '') => `<rect x="${X(a)}" y="${Y(d)}" width="${n(c - a)}" height="${n(d - b)}" ${f(cl)} ${ex}/>`,
      L: (a, b, c, d, cl, w) => `<line x1="${X(a)}" y1="${Y(b)}" x2="${X(c)}" y2="${Y(d)}" ${/^#/.test(cl) ? `stroke="${cl}" stroke-width="${w || 1.5}"` : `class="${cl}"`}/>`,
      P: (pts, cl, ex = '') => `<polygon points="${pts.map(p => X(p[0]) + ',' + Y(p[1])).join(' ')}" ${f(cl)} ${ex}/>`,
      T: (x, z, s, cl = 'dt', ex = '') => `<text x="${X(x)}" y="${Y(z)}" class="${cl}" ${ex}>${s}</text>`,
    };
  }
  function chainH(b, pts, z, min = .3) {
    pts = [...new Set(pts.map(p => +p.toFixed(3)))].sort((a, c) => a - c); let s = b.L(pts[0], z, pts.at(-1), z, 'dim');
    pts.forEach(p => s += b.L(p - .07, z - .07, p + .07, z + .07, 'tick'));
    for (let i = 1; i < pts.length; i++) if (pts[i] - pts[i - 1] >= min) s += b.T((pts[i] + pts[i - 1]) / 2, z + .09, ru(pts[i] - pts[i - 1], 2));
    return s;
  }
  const mark = (b, x, z, dir = 1) => b.L(x, z, x + .55 * dir, z, 'dim') + b.P([[x + .3 * dir, z], [x + .2 * dir, z + .13], [x + .4 * dir, z + .13]], 'mk') + b.T(x + .62 * dir, z + .04, sg(z), 'dt ' + (dir > 0 ? 'st' : 'en'));
  const svg = (b, s, cls, lab, mm) => `<svg viewBox="0 0 ${b.w.toFixed(0)} ${b.h.toFixed(0)}" class="plan ${cls}" role="img" aria-label="${lab}"${mm ? ` xmlns="http://www.w3.org/2000/svg" width="${(b.w * 10 / mm).toFixed(2)}mm" height="${(b.h * 10 / mm).toFixed(2)}mm"` : ''}>${s}</svg>`;

  const NAMES = { W: 'Торец с террасой', S: 'Сторона спален', N: 'Сторона входа', E: 'Дальний торец' };

  function facade(v, side, reg = 'mo', mm) {
    const t = H.WALL[reg], c = PAL[reg], long = side === 'S' || side === 'N', rx = roofX(v, t), zr = ridge(v, t);
    const lo = -t, hiX = v.L + t, hiY = H.W + t, tx = -t - v.terrace.d;
    // u: горизонталь на чертеже; для N и W разворачиваем
    const map = side === 'S' ? x => x : side === 'N' ? x => -x : side === 'E' ? y => y : y => -y;
    const span = long ? [rx[0], rx[1]] : [lo - Z.over, hiY + Z.over], a = Math.min(map(span[0]), map(span[1])), z = Math.max(map(span[0]), map(span[1]));
    const b = board(a - .5, z + 1.6, -1.35, zr + .35); let s = '';
    const box = (p, q, z0, z1, col, ex) => b.R(Math.min(map(p), map(q)), z0, Math.max(map(p), map(q)), z1, col, ex);
    const seams = (p, q, z0, z1, col, st) => { let r = ''; const u0 = Math.min(map(p), map(q)), u1 = Math.max(map(p), map(q)); for (let k = Math.ceil((u0 + .02) / st) * st; k < u1 - .01; k += st) r += b.L(k, z0, k, z1, col, 1.6); return r; };
    const base = (p, q) => box(p, q, Z.ground, Z.clad, c.plinth);
    const wall = (p, q, z0, z1, wood) => box(p, q, z0, z1, wood ? c.wood : c.metal) + seams(p, q, z0, z1, wood ? c.woodSeam : c.seam, wood ? .14 : .25);
    if (long) {
      const deckU = [tx, lo];
      s += box(...deckU, Z.ground, 0, '#7a5a3a') + box(...deckU, -.06, 0, '#a57a4d');
      s += box(tx + .05, tx + .2, 0, Z.soffit, c.trim);
      s += base(lo, hiX) + wall(lo, hiX, Z.clad, Z.soffit);
      if (side === 'N') s += wall(...WOODN, Z.clad, Z.soffit, 1);
      const ze = Z.eave - Z.over * tan(v);
      s += box(rx[0], rx[1], ze, zr, c.roof) + seams(rx[0], rx[1], ze, zr, c.roofSeam, .5) + box(rx[0], rx[1], ze - .16, ze, c.trim);
      s += box(lo, hiX, Z.soffit - .28, Z.soffit, '#000000', 'opacity=".22"');
    } else {
      const m = H.W / 2;
      if (side === 'W') {
        s += wall(lo, hiY, 0, Z.soffit, 1) + box(lo, hiY, Z.soffit - .7, Z.soffit, '#000000', 'opacity=".28"') + box(lo, hiY, 0, Z.soffit, '#000000', 'opacity=".1"');
        s += box(lo, hiY, Z.ground, -.06, '#7a5a3a') + box(lo - .02, hiY + .02, -.06, 0, '#a57a4d');
      } else s += base(lo, hiY) + wall(lo, hiY, Z.clad, Z.soffit);
      const u = y => map(y);
      const e = H.W / 2 + t, g = [[u(m) - e, Z.soffit - .03], [u(m) - e, Z.eave], [u(m), zr], [u(m) + e, Z.eave], [u(m) + e, Z.soffit - .03]];
      s += b.P(g, c.metal);
      for (let k = Math.ceil((u(m) - e) / .25) * .25; k < u(m) + e; k += .25) s += b.L(k, Z.soffit, k, zr - Math.abs(k - u(m)) * tan(v), c.seam, 1.6);
      const o = e + Z.over, ze = Z.eave - Z.over * tan(v), th = .2;
      s += b.P([[u(m) - o, ze], [u(m), zr], [u(m) + o, ze], [u(m) + o, ze - .16], [u(m) + e, ze - .16 + 0], [u(m) + e, Z.eave - th], [u(m), zr - th - .03], [u(m) - e, Z.eave - th], [u(m) - e, ze - .16], [u(m) - o, ze - .16]], c.trim);
    }
    const drawn = []; // проёмы
    for (const o of v.ext.filter(o => o.s === side)) {
      const p = o.p, q = o.p + o.w, z0 = o.sill, z1 = o.sill + o.h, U0 = Math.min(map(p), map(q)), U1 = Math.max(map(p), map(q)); drawn.push(U0, U1);
      s += b.R(U0 - .04, z0 - .04, U1 + .04, z1 + .04, c.trim);
      if (o.k === 'entry') { s += b.R(U0 + .04, z0, U1 - .04, z1 - .04, '#2a3033') + b.R(U0 + .16, .5, U0 + .3, 2.0, c.glass) + b.R(U1 - .16, .9, U1 - .12, 1.4, '#c9ced0'); continue; }
      const cuts = o.k === 'portal' ? [o.p, o.p + 1.3, o.p + 2.6, o.p + 3.6] : o.k === 'win2' ? [p, p + o.w / 2, q] : [p, q];
      for (let i = 1; i < cuts.length; i++) {
        const a0 = Math.min(map(cuts[i - 1]), map(cuts[i])) + .05, a1 = Math.max(map(cuts[i - 1]), map(cuts[i])) - .05, zz0 = z0 + .05, zz1 = z1 - .05;
        s += b.R(a0, zz0, a1, zz1, c.glass) + b.P([[a0 + (a1 - a0) * .15, zz1], [a0 + (a1 - a0) * .55, zz1], [a0 + (a1 - a0) * .3, zz0], [a0, zz0], [a0, zz0 + (zz1 - zz0) * .4]], c.glass2, 'opacity=".55"');
        const opens = o.k === 'win' || (o.k === 'win2' && i === 1) || (o.k === 'portal' && i === 3);
        if (opens) { const mid = (zz0 + zz1) / 2, l = side === 'S' || side === 'E'; const hx = l ? a0 : a1, ox = l ? a1 : a0; s += b.L(ox, zz0, hx, mid, '#ffffff', 1.6) + b.L(ox, zz1, hx, mid, '#ffffff', 1.6); }
      }
      if (reg === 'yug' && side !== 'W' && o.h > 2) { // сдвижная ставня
        const dir = side === 'S' ? 1 : -1, w = o.w > 1.5 ? o.w / 2 + .05 : o.w + .08, a0 = dir > 0 ? U1 + .06 : U0 - .06 - w;
        s += b.R(a0, z0 - .06, a0 + w, z1 + .06, c.wood); for (let k = z0; k < z1; k += .09) s += b.L(a0 + .05, k, a0 + w - .05, k, c.woodSeam, 2.4);
        s += b.L(Math.min(U0, a0) - .05, z1 + .1, Math.max(U1, a0 + w) + .05, z1 + .1, c.frame, 4);
      }
    }
    if (side === 'W') for (const y of H.posts(v, t).map(p => p[1])) s += box(y - .075, y + .075, 0, Z.soffit, c.trim);
    if (side === 'W') s += box(lo - .05, hiY + .05, Z.soffit - .02, Z.soffit + .2, c.trim);
    s += b.L(a - .5, Z.ground, z + .5, Z.ground, 'grnd');
    const ends = long ? [tx, lo, hiX] : [lo, hiY];
    s += chainH(b, [...ends.map(map), ...drawn.filter(() => side !== 'W')], -.72);
    s += [Z.ground, 0, Z.soffit, zr].map(q => mark(b, z + .3, q)).join('');
    return svg(b, s, 'fac', `${NAMES[side]}, высота ${ru(zr - Z.ground, 1)} метра от земли`, mm);
  }

  /* ---------- «пироги»: снаружи внутрь / сверху вниз; толщина в мм, 0 = плёнка ---------- */
  const PIE = {
    wall: {
      mo: [[20, 'Металл: профлист или фальцевые картины', 'metal'], [25, 'Воздушный зазор на рейке', 'gap'], [0, 'Ветрозащитная мембрана', 'film'], [12, 'Жёсткая плита (ОСП или фанера)', 'board'], [200, 'Стойки каркаса, между ними каменная вата', 'wool'], [50, 'Поперечные рейки и вата: закрывают стойки', 'wool'], [0, 'Пароизоляция, все стыки проклеены', 'vap'], [25, 'Зазор на рейке, здесь идёт проводка', 'gap'], [12.5, 'Гипсокартон', 'gkl']],
      yug: [[20, 'Металл: профлист или фальцевые картины', 'metal'], [25, 'Воздушный зазор на рейке', 'gap'], [0, 'Ветрозащитная мембрана', 'film'], [12, 'Жёсткая плита (ОСП или фанера)', 'board'], [150, 'Стойки каркаса, между ними каменная вата', 'wool'], [0, 'Пароизоляция, все стыки проклеены', 'vap'], [25, 'Зазор на рейке, здесь идёт проводка', 'gap'], [12.5, 'Гипсокартон', 'gkl']],
    },
    roof: {
      mo: [[20, 'Металлическая кровля', 'metal'], [25, 'Обрешётка', 'board'], [50, 'Вентзазор под кровлей', 'gap'], [0, 'Подкровельная мембрана', 'film'], [180, 'Ферма и холодный проветриваемый чердак', 'attic'], [300, 'Каменная вата на потолке', 'wool'], [0, 'Пароизоляция, все стыки проклеены', 'vap'], [25, 'Зазор на рейке, проводка', 'gap'], [12.5, 'Гипсокартон', 'gkl']],
      yug: [[20, 'Металлическая кровля, светлая', 'metal'], [25, 'Обрешётка', 'board'], [50, 'Вентзазор под кровлей', 'gap'], [0, 'Подкровельная мембрана', 'film'], [180, 'Ферма и холодный проветриваемый чердак', 'attic'], [250, 'Каменная вата на потолке', 'wool'], [0, 'Пароизоляция, все стыки проклеены', 'vap'], [25, 'Зазор на рейке, проводка', 'gap'], [12.5, 'Гипсокартон', 'gkl']],
    },
    slab: {
      mo: [[10, 'Чистовой пол', 'wood'], [100, 'Железобетонная плита с трубами тёплого пола', 'conc'], [150, 'Экструзионный пенополистирол', 'eps'], [200, 'Уплотнённый песок и щебень, дренаж', 'sand'], [120, 'Грунт', 'soil']],
      yug: [[10, 'Чистовой пол', 'wood'], [60, 'Стяжка', 'screed'], [100, 'Экструзионный пенополистирол', 'eps'], [0, 'Гидроизоляция', 'film'], [300, 'Железобетонная плита', 'conc'], [150, 'Уплотнённая подушка', 'sand'], [80, 'Грунт', 'soil']],
    },
  };
  const defs = id => `<defs><pattern id="wl${id}" width="26" height="26" patternUnits="userSpaceOnUse"><rect width="26" height="26" class="c-wool"/><path d="M0 13C5 -3 8 -3 13 13S21 29 26 13" class="wv"/></pattern><pattern id="cn${id}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" class="c-conc"/><circle cx="9" cy="10" r="2.6" class="dts"/><circle cx="29" cy="25" r="3.4" class="dts"/><circle cx="14" cy="33" r="2" class="dts"/><path d="M26 6l5 1-3 5z" class="dts"/></pattern><pattern id="sn${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" class="c-sand"/><circle cx="5" cy="6" r="1.7" class="dts"/><circle cx="16" cy="11" r="1.7" class="dts"/><circle cx="9" cy="19" r="1.7" class="dts"/></pattern><pattern id="sl${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" class="c-soil"/><path d="M0 0V22M7 0V22" class="hs"/></pattern><pattern id="ep${id}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" class="c-eps"/><path d="M0 0L24 24M24 0L0 24" class="hx"/></pattern></defs>`;
  const fillOf = (k, id) => ({ wool: `fill="url(#wl${id})"`, conc: `fill="url(#cn${id})"`, sand: `fill="url(#sn${id})"`, soil: `fill="url(#sl${id})"`, eps: `fill="url(#ep${id})"` }[k] || `class="c-${k}"`);

  function pie(kind, reg) { // слои сверху вниз: полоска нужной толщины и подпись, тонкие слои увеличены
    const L = PIE[kind][reg], id = kind[0] + reg[0] + 'p';
    const rows = L.map(([m, n, k]) => {
      const h = m ? Math.max(34, Math.min(150, m * .55)) : 34, f = !m; let g = f ? `<rect width="120" height="${h}" class="c-gap"/><rect y="${h / 2 - 4}" width="120" height="8" ${fillOf(k, id)}/>` : `<rect width="120" height="${h}" ${fillOf(k, id)}/>`;
      if (k === 'wool' && kind === 'wall' && m > 60) g += `<rect x="46" width="28" height="${h}" class="c-stud"/>`;
      if (k === 'conc' && kind === 'slab' && reg === 'mo') for (const x of [15, 45, 75, 105]) g += `<circle cx="${x}" cy="${h / 2}" r="6" class="pipe"/>`;
      if (k === 'attic') g += `<path d="M0 ${h}L120 0" class="chord"/>`;
      return `<li><svg width="120" height="${h}" viewBox="0 0 120 ${h}" aria-hidden="true">${g}</svg><span>${k === 'attic' || k === 'soil' ? '' : `<b>${m ? ru(m, m % 1 ? 1 : 0) + ' мм' : 'Плёнка'}</b> `}${n}</span></li>`;
    }).join('');
    return `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${defs(id)}</svg><ol class="pie">${rows}</ol>`;
  }

  function section(v, reg = 'mo', mm) {
    const t = H.WALL[reg], W = H.W, zr = ridge(v, t), b = board(-t - 1.55, W + t + 2.2, -1.85, zr + .4), id = 's' + reg[0]; let s = defs(id);
    const m = W / 2, e = m + t, tn = tan(v), ze = Z.eave - Z.over * tn, hi = reg === 'mo' ? .3 : .25, lo = -t, hy = W + t;
    const F = (a, z0, c, z1, k, ex = '') => `<rect x="${b.X(a)}" y="${b.Y(z1)}" width="${b.n(c - a)}" height="${b.n(z1 - z0)}" ${fillOf(k, id)} ${ex}/>`;
    s += F(-t - 1.3, -1.3, W + t + 1.3, Z.ground, 'soil');
    if (reg === 'mo') s += F(lo - .3, -.62, hy + .3, -.26, 'sand') + F(lo, -.41, hy, -.26 + .15 - .15, 'eps') + F(lo - 0, -.41, hy, -.11, 'eps') + F(lo, -.11, hy, 0, 'conc') + F(lo, -.41, lo + .35, -.11, 'conc') + F(hy - .35, -.41, hy, -.11, 'conc') + F(lo - .08, -.5, lo, -.02, 'eps') + F(hy, -.5, hy + .08, -.02, 'eps');
    else s += F(lo - .3, -.62, hy + .3, -.47, 'sand') + F(lo, -.47, hy, -.17, 'conc') + F(0, -.17, W, -.07, 'eps') + F(0, -.07, W, 0, 'screed') + F(lo, -.17, 0, 0, 'conc') + F(W, -.17, hy, 0, 'conc');
    // стены: справа целая, слева окно спальни
    const wl = (a, c, z0, z1, out) => { const x = out < 0 ? [a, a + .045, a + .06, c - .04, c] : [c, c - .045, c - .06, a + .04, a]; const o = (i, j, k) => F(Math.min(x[i], x[j]), z0, Math.max(x[i], x[j]), z1, k); return o(0, 1, 'metal') + o(1, 2, 'board') + o(2, 3, 'wool') + o(3, 4, 'gkl'); };
    s += wl(lo, 0, 0, .3, -1) + wl(lo, 0, 2.4, 2.85, -1) + wl(W, hy, 0, 2.85, 1);
    s += b.R(lo + .1, .3, lo + .2, 2.4, 'c-glass') + b.R(lo + .08, .3, lo + .22, .36, 'c-trim') + b.R(lo + .08, 2.34, lo + .22, 2.4, 'c-trim') + b.L(0, .3, 0, 2.4, 'thin') + b.R(lo - .06, .27, 0, .3, 'c-trim');
    for (const [a, c] of [[3.01, 3.13], [4.17, 4.29]]) s += F(a, 0, c, 2.8, 'part');
    // потолок и чердак
    s += F(0, 2.8, W, 2.84, 'gkl') + F(lo + .06, 2.84, hy - .06, 2.84 + hi, 'wool');
    const R = y => zr - Math.abs(y - m) * tn;
    // ферма
    const B = (a, c) => b.L(a[0], a[1], c[0], c[1], 'truss');
    s += B([lo + .05, 2.9], [hy - .05, 2.9]) + B([lo - Z.over + .03, ze - .12], [m, zr - .17]) + B([hy + Z.over - .03, ze - .12], [m, zr - .17]);
    const q1 = m - e / 2, q2 = m + e / 2, d1 = m - e / 3, d2 = m + e / 3; s += B([q1, R(q1) - .17], [d1, 2.9]) + B([d1, 2.9], [m, zr - .2]) + B([m, zr - .2], [d2, 2.9]) + B([d2, 2.9], [q2, R(q2) - .17]);
    // кровля
    s += b.P([[lo - Z.over, ze], [m, zr], [hy + Z.over, ze], [hy + Z.over, ze - .07], [m, zr - .08], [lo - Z.over, ze - .07]], 'c-metal');
    for (const k of [-1, 1]) { const y0 = m + k * e, y1 = m + k * (e + Z.over); s += b.R(Math.min(y0, y1), 2.83, Math.max(y0, y1), 2.86, 'c-board') + b.R(Math.min(y1, y1 - k * .04), 2.83, Math.max(y1, y1 - k * .04), ze, 'c-metal'); }
    s += b.L(lo - 1.3, Z.ground, lo, Z.ground, 'grnd') + b.L(hy, Z.ground, hy + 1.3, Z.ground, 'grnd');
    // человек 1,75 м
    const px = 1.9; s += `<g class="man"><circle cx="${b.X(px)}" cy="${b.Y(1.63)}" r="12"/><path d="M${b.X(px - .2)} ${b.Y(1.45)}h40l6 62h-12l-3-34v104h-15v-66h-3v66h-15v-104l-3 34h-12z"/></g>`;
    s += b.T(1.05, 2.15, 'Спальня 1', 'nm') + b.T(3.65, 2.35, 'Коридор', 'nm sm') + b.T(5.8, 1.5, 'Котельная', 'nm') + b.T(m, 3.72, 'Холодный', 'nm sm') + b.T(m, 3.46, 'чердак', 'nm sm');
    s += chainH(b, [lo, 0, 3.01, 3.13, 4.17, 4.29, W, hy], -1.55, .2) + '';
    s += [[-.3], [0], [2.8], [zr]].map(q => mark(b, hy + .62, q[0])).join('');
    const call = (x, z, x2, z2, l) => b.L(x, z, x2, z2, 'lead2') + `<circle cx="${b.X(x2)}" cy="${b.Y(z2)}" r="21" class="cl"/><text x="${b.X(x2)}" y="${(+b.Y(z2) + 9)}" class="clt">${l}</text>`;
    s += call(lo + .15, 2.6, lo - .9, 1.9, 'А') + call(m - 2.6, R(m - 2.6) - .04, m - 3.5, zr - .5, 'Б') + call(.9, -.3, lo - .9, -.02, 'В');
    return svg(b, s, 'sec', 'Поперечный разрез дома через спальню, коридор и котельную', mm);
  }

  /* ---------- ведомость объёмов ---------- */
  function qty(v, reg) {
    const t = H.WALL[reg], X = v.L + 2 * t, Y = H.W + 2 * t, rx = roofX(v, t), zr = ridge(v, t), op = s => v.ext.filter(o => o.s === s).reduce((a, o) => a + o.w * o.h, 0);
    const ins = v.L * H.W, slope = (Y / 2 + Z.over) / cos(v), roofL = rx[1] - rx[0], hC = Z.soffit - Z.clad;
    const tri = Y * (Z.eave - Z.soffit) + Y * (zr - Z.eave) / 2, woodN = (WOODN[1] - WOODN[0]) * hC - 2.3;
    const wood = Y * Z.soffit - op('W') + woodN;
    const metalWall = 2 * X * hC - op('S') - op('N') - woodN + Y * hC - op('E') + 2 * tri;
    const wallNet = 2 * (X + Y) * Z.soffit - v.ext.reduce((a, o) => a + o.w * o.h, 0);
    const doors = v.doors.reduce((a, d) => a + d.w * 2.1, 0), pl = v.walls.reduce((a, w) => a + Math.max(w[2] - w[0], w[3] - w[1]), 0), pf = v.walls.reduce((a, w) => a + (w[2] - w[0]) * (w[3] - w[1]), 0);
    const wIn = 2 * (v.L + H.W) * 2.8 - v.ext.reduce((a, o) => a + o.w * o.h, 0), wT = reg === 'mo' ? .25 : .15, cT = reg === 'mo' ? .3 : .25;
    const wet = v.rooms.filter(r => ['hal', 'wc', 'tec', 'bat'].includes(r.id)).reduce((a, r) => a + H.ar(r.r), 0), all = v.rooms.reduce((a, r) => a + H.ar(r.r), 0);
    const marks = {}; v.ext.forEach(o => { const k = o.m; (marks[k] ||= { n: 0, w: o.w, h: o.h, k: o.k, a: 0 }); marks[k].n++; marks[k].a += o.w * o.h; });
    return { X, Y, slab: X * Y, per: 2 * (X + Y), eps: X * Y * (reg === 'mo' ? .15 : .1), conc: reg === 'mo' ? null : X * Y * .3, terrace: v.terrace.d * Y, wallNet, woolW: wallNet * wT, wT, ceil: ins, woolC: ins * cT, cT, roof: 2 * slope * roofL, ridge: roofL, eaves: 2 * roofL, truss: Math.ceil(roofL / .6) + 1, span: Y, metalWall, wood, soffit: v.terrace.d * Y + 2 * Z.over * roofL + Z.ridgeOver * 2 * Y, partL: pl, part: pl * 2.8 - doors, gkl: ins - pf + wIn + 2 * (pl * 2.8 - doors), glass: H.area(v).glass, marks, doors: v.doors.length, tile: wet, floor: all - wet, height: zr - Z.ground };
  }

  /* ---------- деньги: строки из исследования, млн ₽ [низ, верх] ---------- */
  function cost(v, reg) {
    const q = qty(v, reg), a = q.ceil, k = 1e-3, eng = 890 / 120 * a * k, rough = 650 / 120 * a * k;
    const S = {
      dom: ['СК Домус', 'https://krd.sk-domus.ru/karkasnye-doma/krasnodar-136'], izd: ['izderevadom', 'https://krasnodar.izderevadom.ru/catalog/karkasnye-doma/152/'], ugs: ['UGS', 'https://ugsdom.ru/ceny/dom-pod-klyuch-moskovskaya-oblast'],
      f23: ['fundament-23', 'https://fundament-23.ru/'], pr: ['Primehouse', 'https://sk-primehouse.ru/fundamenty/ushp'], bp: ['Bauplate', 'https://bauplate.ru/'], din: ['дом в Динской, 09.2026', 'https://stepstroy23.ru/blog/stroim-doma/postroit-dom-pod-klyuch-v-krasnodare-tsena-za-m/'],
    };
    const ugsLow = 41.5 - (a - 80) * .175;
    const rows = reg === 'yug' ? [
      ['Тёплый контур: каркас, утепление, фасад, кровля, окна', [a * 2829 / 121.5 * k, a * 4296 / 106 * k], '✔ низ, ◐ верх', [S.dom, S.izd], 'прайсы без даты; проём 3,6 м и терраса могут стоить дороже'],
      ['Фундамент: лента или плита, без утепления', [q.slab * 3.7224 * k, q.slab * 4.95 * k], '✔', [S.f23], 'утепление пола отдельно, нужна смета'],
      ['Инженерия в доме', [eng, eng], '✔', [S.din], 'один реальный дом 120 м²'],
      ['Черновая отделка: стены, полы', [rough, rough], '✔', [S.din], 'один реальный дом 120 м²'],
      ['Электричество, вода, септик', [.5, .5], '✱', [], 'сводная оценка исследования, без газа'],
    ] : [
      ['Тёплый контур: каркас, утепление, фасад, кровля, окна', [a * ugsLow * k, a * 56 * k], '✔', [S.ugs], 'низ по таблице «от», верх по ценам готовых проектов (54–58 тыс. ₽/м²)'],
      ['Фундамент: утеплённая плита с тёплым полом', [q.slab * 8 * k, q.slab * 9.5 * k], '✔', [S.pr, S.bp], 'цены «от»'],
      ['Инженерия в доме', [eng, eng], '✔ для юга', [S.din], 'своих цен для Подмосковья нет, выйдет дороже'],
      ['Черновая отделка: стены, полы', [rough, rough], '✔ для юга', [S.din], 'то же'],
      ['Электричество, вода, септик, газ на участке', [.8, 1.1], '✱', [], 'сводная оценка исследования'],
    ];
    const base = rows.reduce((s, r) => [s[0] + r[1][0], s[1] + r[1][1]], [0, 0]);
    const fin = [a * (3410 - 2829) / 121.5 * k, a * (5234 - 4296) / 106 * k], proj = [a * .8 * k + .025, a * 2.5 * k + .025];
    const full = [base[0] + fin[0] + proj[0], base[1] + fin[1] + proj[1]];
    return { rows, base, fin, proj, full, res: full.map(x => x * 1.15), S };
  }

  // теплотехника той же формулой, что в research/04
  const heat = reg => { const lam = .85 * .044 + .15 * .18, r = d => 1 / 8.7 + d / lam + 1 / 23 + .15; return { wall: r(reg === 'mo' ? .25 : .15), roof: r(reg === 'mo' ? .3 : .25) }; };

  const css = `.plan .dt.st{text-anchor:start}.plan .dt.en{text-anchor:end}.plan .grnd{stroke:var(--p-ink);stroke-width:5}.plan .mk{fill:none;stroke:var(--p-dim);stroke-width:1.8}
.c-metal{fill:#4b555a}.c-gap{fill:var(--p-floor)}.c-film{fill:#2a8fbd}.c-vap{fill:#d8462f}.c-board{fill:#d9a866}.c-wool{fill:light-dark(#f6e3a1,#7d6c33)}.c-gkl{fill:light-dark(#dfe3e4,#7d868a)}.c-wood{fill:#b67a3c}.c-conc{fill:light-dark(#c8cdcf,#59646a)}.c-screed{fill:light-dark(#dadddd,#717b80)}.c-eps{fill:light-dark(#cfe3ee,#35505f)}.c-sand{fill:light-dark(#efe0c0,#5c5038)}.c-soil{fill:light-dark(#d8cbb8,#443b30)}.c-attic{fill:var(--p-floor)}.c-stud{fill:#cf9550;stroke:var(--p-ink);stroke-width:1.2}.c-part{fill:var(--p-part)}.c-glass{fill:var(--p-glass)}.c-trim{fill:var(--p-ink)}.behind{fill:none;stroke:var(--p-fu);stroke-width:2}
.wv{fill:none;stroke:light-dark(#c9a83c,#c5ab55);stroke-width:2}.dts{fill:light-dark(#87918f,#a5aeb1)}.hs{stroke:light-dark(#b09b7c,#6b5d4b);stroke-width:1.6}.hx{stroke:light-dark(#9dc0d2,#5b7c8e);stroke-width:1.2}.pipe{fill:#d8462f;stroke:var(--p-floor);stroke-width:2}.chord{stroke:#cf9550;stroke-width:14}
.plan .truss{stroke:light-dark(#b87b34,#d79a55);stroke-width:11}.plan .lead{fill:none;stroke:var(--p-dim);stroke-width:1.6}.plan .lead2{stroke:var(--p-acc);stroke-width:2.6}.plan .cl{fill:var(--p-acc)}.plan .clt{fill:light-dark(#fff,#15191b);font-size:26px;font-weight:700}
.plan .pl{text-anchor:start;font-size:19px}.plan .pm{font-weight:600}.man{fill:var(--p-fu);opacity:.75}`;

  return { Z, PAL, WOODN, NAMES, PIE, facade, section, pie, qty, cost, heat, ridge, roofX, tan, css };
})(typeof House !== 'undefined' ? House : require('./house.js'));
if (typeof module !== 'undefined') module.exports = Draw;
