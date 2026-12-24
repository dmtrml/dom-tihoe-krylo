/* Страница дома: чертежи, таблицы, 3D-модель и панорамы. Все числа из house.js и draw.js. */
{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], ru = House.ru, v = House.V.A;
  document.head.append(Object.assign(document.createElement('style'), { textContent: House.css + Draw.css }));
  const a = House.area(v), one = x => ru(x, 1), mln = x => ru(x, 1).replace(/^(\d+)$/, '$1,0'), rng = r => r[1] - r[0] < .05 ? mln(r[0]) : mln(r[0]) + '–' + mln(r[1]);
  const img = n => `img/${n}.jpg`, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let reg = 'mo', kid = 'K60';

  /* ---------- загрузка по требованию ---------- */
  const need = src => need[src] ||= new Promise((ok, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: () => { delete need[src]; no(Error('не загрузился файл ' + src)); } })));
  const libs = () => Promise.all(['lib/GLTFLoader.js', 'lib/meshopt_decoder.js', 'mebel.js', 'progulka.js'].map(need));

  /* ---------- 3D-модель ---------- */
  const M3 = { S: null, cam: 'terrasa' };
  const CAMS = { terrasa: { p: [-13.2, -10.2, 3.6], t: [3.6, 3.2, 1.6] }, vhod: { p: [-2.6, 22.5, 4], t: [4.6, 4.4, 1.6] }, top: { p: [4.2, -9.5, 17], t: [4.7, 3.3, 0] } };
  async function start3d() {
    const box = $('#v3'), cv = box.querySelector('canvas'), msg = $('#m3'), small = innerWidth < 760; let tex = null, lib = null, L = null, les = null;
    try { await libs(); L = new THREE.GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); [tex, lib, les] = await Promise.all([Walk.textures(THREE), Mebel.load(THREE, L, 'mod/', Mebel.TER), Walk.lesTex(THREE, '', small)]); } catch (e) { tex = null; console.warn(e); } // без готовых моделей дом всё равно покажется
    try {
      const S = Scene3D.build(THREE, v, { region: reg, leaf: small ? .9 : 1.6, glass: .25, real: !!tex, tex, les: !!les }), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
      R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .85; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.shadowMap.autoUpdate = false;
      const sc = new THREE.Scene(), sky = Scene3D.sky(THREE, { noSun: 1 }); sc.add(S.root); sc.environment = new THREE.PMREMGenerator(R).fromEquirectangular(sky).texture; sc.background = sky; if (les) sc.add(Walk.around(THREE, les, S.M.grass));
      const sun = new THREE.DirectionalLight('#fff1da', 3.2); sun.position.copy(sky.userData.sun).multiplyScalar(40); sun.position.x += 5; sun.target.position.set(5, 0, -3.6); sc.add(sun, sun.target); sun.castShadow = true;
      const ms = small ? 2048 : 4096; sun.shadow.mapSize.set(ms, ms); Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, near: 1, far: 90 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
      const cam = new THREE.PerspectiveCamera(36, 1, .1, 300), oc = new THREE.OrbitControls(cam, cv); Object.assign(oc, { enablePan: false, enableZoom: false, minDistance: 7, maxDistance: 45, maxPolarAngle: 1.53 }); cv.style.touchAction = 'pan-y';
      let dirty = true, anim = null; const paint = () => { dirty = true; }; oc.addEventListener('change', paint);
      const pose = k => { const c = CAMS[k], f = Math.max(1, 1.55 / cam.aspect), t = new THREE.Vector3(c.t[0], c.t[2], -c.t[1]), p = new THREE.Vector3(c.p[0], c.p[2], -c.p[1]).sub(t).multiplyScalar(f).add(t); return { p, t }; };
      const size = () => { const w = box.clientWidth, h = box.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); paint(); };
      let full = !tex; if (tex) S.root.add(Mebel.place(THREE, lib, Mebel.A.filter(i => i[1] < -.3)));
      const rest = async () => { if (full) return; full = true; msg.textContent = 'Расставляю мебель…'; try { const l = await Mebel.load(THREE, L, 'mod/', Mebel.KEYS.filter(k => !lib[k])); S.root.add(Mebel.place(THREE, { ...lib, ...l }, Mebel.A.filter(i => i[1] >= -.3))); msg.textContent = ''; R.shadowMap.needsUpdate = true; paint(); } catch { full = false; msg.textContent = ''; } };
      const roof = k => { if (k === 'top') rest(); const hide = k === 'top'; for (const g of ['roof', 'ceil']) if (S.groups[g]) S.groups[g].visible = !hide; R.shadowMap.needsUpdate = true; };
      const go = (k, now) => { M3.cam = k; roof(k); press('[data-cam]', b => b.dataset.cam === k); const q = pose(k); if (now || still) { cam.position.copy(q.p); oc.target.copy(q.t); oc.update(); paint(); return; } anim = { p0: cam.position.clone(), t0: oc.target.clone(), ...q, s: performance.now() }; };
      size(); go('terrasa', true); new ResizeObserver(size).observe(box);
      const loop = n => {
        requestAnimationFrame(loop);
        if (anim) { let k = Math.min(1, (n - anim.s) / 900); if (k < 0) k = 0; const e = k * k * (3 - 2 * k), t = anim.t0.clone().lerp(anim.t, e), d0 = anim.p0.clone().sub(anim.t0), d1 = anim.p.clone().sub(anim.t), s0 = new THREE.Spherical().setFromVector3(d0), s1 = new THREE.Spherical().setFromVector3(d1); let dt = s1.theta - s0.theta; if (dt > Math.PI) dt -= 2 * Math.PI; if (dt < -Math.PI) dt += 2 * Math.PI; cam.position.setFromSpherical(new THREE.Spherical(s0.radius + (s1.radius - s0.radius) * e, s0.phi + (s1.phi - s0.phi) * e, s0.theta + dt * e)).add(t); oc.target.copy(t); oc.update(); dirty = true; if (k === 1) anim = null; }
        if (dirty) { dirty = false; R.render(sc, cam); }
      };
      cv.addEventListener('pointerdown', () => { anim = null; });
      const turn = (dx, dy) => { const s = new THREE.Spherical().setFromVector3(cam.position.clone().sub(oc.target)); s.theta += dx; s.phi = Math.min(1.53, Math.max(.1, s.phi + dy)); cam.position.setFromSpherical(s).add(oc.target); oc.update(); paint(); };
      cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.08], ArrowDown: [0, .08] }[e.key]; if (k) { e.preventDefault(); anim = null; turn(...k); } });
      $$('[data-z]').forEach(b => b.onclick = () => { anim = null; const d = cam.position.clone().sub(oc.target); d.setLength(Math.min(45, Math.max(7, d.length() * +b.dataset.z))); cam.position.copy(oc.target).add(d); oc.update(); paint(); });
      $$('[data-cam]').forEach(b => b.onclick = () => go(b.dataset.cam));
      Object.assign(M3, { S, region: r => { S.region(r); R.shadowMap.needsUpdate = true; paint(); } }); M3.region(reg); msg.textContent = ''; requestAnimationFrame(loop); window.view3d = { go, cam, oc, R };
    } catch (e) { cv.style.display = 'none'; msg.textContent = 'Модель здесь не открылась: браузер не поддерживает 3D. Картинки ниже показывают дом с двух сторон.'; $('.zoom').remove(); console.warn(e); }
  }

  /* ---------- панорамы: равнопромежуточная картинка на весь экран ---------- */
  const P = { yaw: 0, pitch: 0, id: null }; let WK = null; // WK: прогулка, когда она открыта
  const ROOM = { liv: 'gostinaya', kit: 'kuhnya', mas: 'spalnya1', b2: 'spalnya2', b3: 'spalnya3', bat: 'vannaya' };
  const spot = id => Scene3D.SPOTS.find(s => s.id === id);
  function startPano() {
    const cv = $('#vp canvas'), msg = $('#mp'), gl = cv.getContext('webgl2', { antialias: false }); let tex = null, dirty = false;
    const cone = () => { const s = spot(P.id), m = $('#map .cone'); if (!m || !s && !WK) return; const [x, y] = WK ? [WK.me.x, WK.me.y] : s.p, r = 2.1, h = .5, q = k => [(x + r * Math.sin(P.yaw + k)).toFixed(2), (-(y + r * Math.cos(P.yaw + k))).toFixed(2)]; m.setAttribute('d', `M${x} ${-y}L${q(-h)}A${r} ${r} 0 0 1 ${q(h)}Z`); $('#map .me').setAttribute('cx', x); $('#map .me').setAttribute('cy', -y); };
    if (!gl) { msg.textContent = ''; cv.replaceWith(Object.assign(document.createElement('img'), { id: 'flat', alt: 'Круговой вид комнаты', style: 'width:100%;height:100%;object-fit:cover' })); }
    const pr = gl && (() => {
      const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nout vec2 q;void main(){vec2 a=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=a*2.-1.;gl_Position=vec4(q,0,1);}'));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;in vec2 q;out vec4 c;uniform sampler2D m;uniform vec4 k;uniform float s;void main(){vec3 f=vec3(sin(k.x)*cos(k.y),sin(k.y),-cos(k.x)*cos(k.y)),r=vec3(cos(k.x),0.,sin(k.x)),u=cross(r,f);vec3 d=normalize(f+r*q.x*k.z*k.w+u*q.y*k.z);c=vec4(texture(m,vec2(atan(d.z,d.x)*.15915494+.5,asin(clamp(d.y,-1.,1.))*.31830989+.5)).rgb*s,1);}'));
      gl.linkProgram(p); gl.useProgram(p); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1); return { k: gl.getUniformLocation(p, 'k'), s: gl.getUniformLocation(p, 's') };
    })();
    const half = () => Math.min(.95, Math.max(.66, 1.08 / (cv.clientWidth / cv.clientHeight))); // около 94° по ширине
    const draw = () => { requestAnimationFrame(draw); if (!dirty || !tex) return; dirty = false; const d = Math.min(devicePixelRatio, 2), w = Math.round(cv.clientWidth * d), h = Math.round(cv.clientHeight * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } gl.viewport(0, 0, w, h); gl.uniform4f(pr.k, P.yaw, P.pitch, half(), w / h); gl.uniform1f(pr.s, 1); gl.drawArrays(gl.TRIANGLES, 0, 3); cone(); };
    const paint = () => { dirty = true; };
    const show = async id => {
      if (WK) { WK.go(id); WK.cv.focus({ preventScroll: true }); return; } if (P.id === id) return; const s = spot(id); P.id = id; P.yaw = Math.atan2(s.look[0] - s.p[0], s.look[1] - s.p[1]); P.pitch = -.2;
      press('#rooms button', b => b.dataset.id === id); $$('#map .go').forEach(r => r.classList.toggle('on', r.dataset.id === id)); cone();
      if (!gl) { $('#flat').src = img('pano-' + id); return; }
      msg.textContent = 'Открываю: ' + s.n.toLowerCase() + '…'; const im = new Image(); im.src = img('pano-' + id);
      try { await im.decode(); } catch { if (P.id === id) msg.textContent = 'Картинка не загрузилась. Обновите страницу.'; return; } if (P.id !== id) return;
      if (tex) gl.deleteTexture(tex); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); const T = gl.TEXTURE_2D; gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texImage2D(T, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); msg.textContent = ''; paint();
    };
    $('#rooms').innerHTML = Scene3D.SPOTS.map(s => `<button data-id="${s.id}">${s.n}</button>`).join(''); $$('#rooms button').forEach(b => b.onclick = () => show(b.dataset.id));
    const t = v.terrace.d, W = House.W, rc = (r, c, ex = '') => `<rect x="${r[0]}" y="${-r[3]}" width="${r[2] - r[0]}" height="${r[3] - r[1]}" class="${c}" ${ex}/>`;
    $('#map').innerHTML = `<svg class="map" viewBox="${-t - .5} ${-W - .3} ${v.L + t + .8} ${W + .6}" role="img" aria-label="Где вы стоите и куда смотрите">` + rc([-t - .3, -.2, -.1, W + .2], 'd go', 'data-id="terrasa" data-z="ter"') + v.rooms.map(r => r.r.map(q => rc(q, 'r' + (ROOM[r.id] ? ' go' : ''), `data-z="${r.id}"` + (ROOM[r.id] ? ` data-id="${ROOM[r.id]}"` : ''))).join('')).join('') + `<path class="cone"/><circle class="me" r=".28"/></svg>`;
    $$('#map .go').forEach(r => r.onclick = () => WK || show(r.dataset.id));
    $('#map svg').onclick = e => { if (!WK) return; const p = new DOMPoint(e.clientX, e.clientY).matrixTransform($('#map svg').getScreenCTM().inverse()); WK.to(p.x, -p.y); WK.cv.focus({ preventScroll: true }); };
    /* прогулка: грузится только по кнопке */
    const btn = $('#go3'), walk = $('.walk'), touch = matchMedia('(pointer: coarse)').matches;
    btn.onclick = async () => {
      if (WK || btn.disabled) return; btn.disabled = true; btn.textContent = 'Открываю дверь…'; const host = Object.assign(document.createElement('div'), { className: 'host', style: 'visibility:hidden' }); $('#vp canvas, #flat').after(host);
      try {
        await libs();
        const w = await Walk.start(THREE, host, { at: P.id || 'gostinaya', region: reg, step: (f, m) => { btn.style.setProperty('--p', Math.round(f * 100) + '%'); if (m) btn.textContent = m + '…'; }, onroom: (id, n) => { $('#now').textContent = n; const q = id === 'ter' ? 'terrasa' : ROOM[id]; press('#rooms button', b => b.dataset.id === q); $$('#map .r, #map .d').forEach(r => r.classList.toggle('on', r.dataset.z === id)); }, onmove: me => { P.yaw = me.yaw; cone(); } });
        WK = w; host.style.visibility = ''; $('#enter').remove(); $('#now').hidden = $('#full').hidden = false; $('#vp').firstElementChild.style.display = 'none'; tex = null; w.paint(); w.cv.focus({ preventScroll: true }); window.walk3d = w; cone();
        $('#hint').textContent = touch ? 'Коснитесь пола, и вы подойдёте туда. Проведите пальцем, чтобы осмотреться. Двери открываются сами.' : 'Идите стрелками или клавишами W A S D, осматривайтесь мышью. Можно щёлкнуть по полу или по плану, и вы подойдёте туда. Двери открываются сами.';
      } catch (e) { console.warn(e); host.remove(); $('#enter').remove(); $('#hint').textContent = 'Прогулка на этом устройстве не открылась. Круговые снимки комнат работают: выберите комнату кнопкой.'; }
    };
    if (btn.dataset.want) btn.onclick();
    const big = on => { walk.classList.toggle('big', on); document.documentElement.style.overflow = on ? 'hidden' : ''; $('#full').textContent = on ? 'Закрыть' : 'На весь экран'; if (on) walk.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); if (WK) WK.cv.focus({ preventScroll: true }); };
    $('#full').onclick = () => big(!walk.classList.contains('big')); addEventListener('keydown', e => { if (e.key === 'Escape' && walk.classList.contains('big')) big(false); }); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && walk.classList.contains('big')) big(false); });
    if (gl) {
      let last = null; const mv = (dx, dy) => { const k = 2 * half() / cv.clientHeight; P.yaw -= dx * k; P.pitch = Math.max(-1.2, Math.min(1.2, P.pitch + dy * k)); paint(); };
      cv.onpointerdown = e => { last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); }; cv.onpointermove = e => { if (!last) return; mv(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; }; cv.onpointerup = cv.onpointercancel = () => { last = null; };
      cv.addEventListener('keydown', e => { const k = { ArrowLeft: [60, 0], ArrowRight: [-60, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key]; if (k) { e.preventDefault(); mv(...k); } });
      new ResizeObserver(paint).observe(cv); requestAnimationFrame(draw);
    }
    show('gostinaya'); window.pano = { P, show, paint };
  }

  /* ---------- чертежи и таблицы ---------- */
  function press(sel, f) { $$(sel).forEach(b => b.setAttribute('aria-pressed', !!f(b))); }
  const table = (h, rows) => `<table>${h ? `<thead><tr><th scope="col">${h[0]}</th><th scope="col">${h[1]}</th></tr></thead>` : ''}<tbody>${rows.map(r => `<tr${r[3] ? ' class="sum"' : ''}><th scope="row">${r[0]}${r[2] ? `<small>${r[2]}</small>` : ''}</th><td>${r[1]}</td></tr>`).join('')}</tbody></table>`;
  const links = s => s.map(x => `<a href="${x[1]}">${x[0]}</a>`).join(', ');

  function fill() {
    const mo = reg === 'mo', q = Draw.qty(v, reg), c = Draw.cost(v, reg), h = Draw.heat(reg), m2 = x => one(x) + ' м²', r0 = x => ru(x, 0), WN = { win: 'открывается', win2: 'две створки, одна открывается', portal: 'три части, крайняя сдвижная', fix: 'глухое' };
    $('#hero').src = img(mo ? 'fasad-den' : 'fasad-yug');
    press('[data-reg]', b => b.dataset.reg === reg);
    $('#facts').innerHTML = [['Внутри стен', m2(a.inner)], ['Терраса под крышей', m2(q.terrace)], ['Снаружи, без террасы', `${one(q.X)} × ${mln(q.Y)} м`], ['Высота от земли', one(q.height) + ' м'], ['Без земли, под чистовую отделку', `${rng(c.base)} млн ₽`]].map(x => `<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
    $('#planbox').innerHTML = House.plan(v, { reg });
    $('#fact').textContent = mo ? 'Тёмный металл с вертикальным швом и дерево там, где его трогают руками: у входа и на террасе.' : 'Светлый металл меньше греется на солнце. На окнах спален сдвижные деревянные ставни: защита от солнца на юге обязательна.';
    $('#facs').innerHTML = ['W', 'E', 'S', 'N'].map(s => `<div class="${s === 'S' || s === 'N' ? 'long' : ''}" tabindex="0" role="region" aria-label="${Draw.NAMES[s]}"><h3>${Draw.NAMES[s]}</h3>${Draw.facade(v, s, reg)}</div>`).join('');
    $('#secbox').innerHTML = Draw.section(v, reg);
    $('#pies').innerHTML = [['А. Стена', 'wall', `Снаружи внутрь. Сопротивление теплу около ${one(h.wall)} при норме ${mo ? 'около 3,0' : '2,3 в Краснодаре и 2,5 в Ростове'} (расчёт).`], ['Б. Крыша и потолок', 'roof', `Сверху вниз. Вата лежит на потолке, чердак холодный. Около ${mln(h.roof)} при норме ${mo ? '3,9–4,0' : 'около 3,4 в Ростове'} (расчёт).`], ['В. Плита', 'slab', mo ? 'Сверху вниз. Тёплый пол уже внутри бетона. Толщину бетона уточняет расчёт.' : 'Сверху вниз. 300 мм бетона взяты для примера, толщину задают геология и сейсмика.']].map(([n, k, t]) => `<div><h3>${n}</h3><p>${t}</p>${Draw.pie(k, reg)}</div>`).join('');
    $('#q1').innerHTML = `<h3>Коробка</h3>` + table(['Что', 'Сколько'], [
      ['Плита', m2(q.slab), `${one(q.X)} × ${mln(q.Y)} м, по краю ${r0(q.per)} м`],
      ['Утеплитель под полом', one(q.eps) + ' м³', `экструзионный пенополистирол, ${mo ? 150 : 100} мм`],
      ['Бетон плиты', mo ? 'по расчёту' : one(q.conc) + ' м³', mo ? 'толщину задаёт проект утеплённой плиты' : 'если плита 300 мм'],
      ['Наружные стены без окон', m2(q.wallNet), `утеплитель ${r0(q.wT * 1000)} мм: ${one(q.woolW)} м³ каменной ваты без вычета стоек`],
      ['Утепление потолка', m2(q.ceil), `${r0(q.cT * 1000)} мм: ${one(q.woolC)} м³ каменной ваты`],
      ['Фермы крыши', 'около ' + q.truss + ' шт.', `пролёт ${one(q.span)} м, шаг 0,6 м. Количество уточняет конструктор`],
      ['Кровля', m2(q.roof), `уклон ${v.pitch}°, конёк ${one(q.ridge)} м, вместе с навесом террасы`],
      ['Фасад: металл', m2(q.metalWall)], ['Фасад: дерево', m2(q.wood), 'стена террасы и вставка у входа'],
      ['Подшивка свесов и террасы', m2(q.soffit)], ['Настил террасы', m2(q.terrace)]]);
    $('#q2').innerHTML = `<h3>Окна и входная дверь</h3>` + table(['Марка и размер', 'Штук'], Object.entries(q.marks).sort().map(([k, o]) => [`${k}. ${one(o.w)} × ${mln(o.h)} м`, o.n, k[0] === 'Д' ? 'входная дверь со стеклом' : WN[o.k]]).concat([['Всего стекла вместе с рамами', m2(q.glass), '', 1]])) +
      `<h3 style="margin-top:36px">Внутри</h3>` + table(['Что', 'Сколько'], [['Перегородки', m2(q.part), `длина ${one(q.partL)} м, 12 см вместе с гипсокартоном`], ['Гипсокартон', r0(q.gkl) + ' м²', 'стены, перегородки и потолок в один слой'], ['Плитка на пол', m2(q.tile), 'прихожая, туалет, котельная, ванная'], ['Остальные полы', m2(q.floor)], ['Межкомнатные двери', q.doors + ' шт.']]);

    $('#verdict').textContent = mo ? 'В Подмосковье дом под чистовую отделку стоит 6,5–8,6 млн ₽. С отделкой, проектом, геологией и резервом 15% выходит 8,1–11,1 млн.' : 'На юге дом под чистовую отделку стоит 4,3–6,0 млн ₽. С отделкой, проектом, геологией и резервом 15% выходит 5,5–8,1 млн.';
    const X = 12, pc = x => (x / X * 100).toFixed(2) + '%';
    $('#bars').innerHTML = [['mo', 'Подмосковье'], ['yug', 'Юг']].map(([k, n]) => { const d = Draw.cost(v, k); return `<h3>${n}</h3>` + [['Под чистовую отделку', d.base, 'm'], ['С отделкой, проектом и геологией', d.full, ''], ['То же и резерв 15%', d.res, '']].map(([t, r, cl]) => `<div class="row"><span>${t}</span><div class="tr"><i class="${cl}" style="left:${pc(r[0])};width:${pc(r[1] - r[0])}"></i><b style="${r[1] > 9.6 ? `right:calc(${pc(X - r[0])} + 8px)` : `left:calc(${pc(r[1])} + 8px)`}">${rng(r)}</b></div></div>`).join(''); }).join('');
    $('#costh').textContent = 'Из чего складывается: ' + (mo ? 'Подмосковье' : 'юг');
    const f2 = r => { const g = x => x.toFixed(2).replace('.', ','); return r[1] - r[0] < .005 ? g(r[0]) : g(r[0]) + '–' + g(r[1]); };
    $('#cost').innerHTML = table(['Что', 'млн ₽'], c.rows.map(r => [r[0], f2(r[1]), [r[3].length && links(r[3]), r[2], r[4]].filter(Boolean).join('; ')]).concat([
      ['Под чистовую отделку', f2(c.base), '', 1], ['Чистовая отделка', f2(c.fin), '✱ разница между двумя прайсами, состав не раскрыт'], ['Проект и геология', f2(c.proj), '✱ ориентир, нужна смета'], ['Всё вместе', f2(c.full), '', 1], ['С резервом 15%', f2(c.res)], ['Терраса, ставни, кухня, сантехника, мебель', 'нужна смета', 'цен в исследовании нет'], ...(mo ? [] : [['Утепление под полом', 'нужна смета', 'в цену фундамента не входит']])]));
    const y = Draw.cost(v, 'yug').res, z = Draw.cost(v, 'mo').res, add = (r, l) => rng([r[0] + l[0], r[1] + l[1]]);
    $('#land').innerHTML = table(['Где, 8 соток', 'млн ₽'], [['Подмосковье, 50–100 км от МКАД', add(z, [1.35, 1.35]), 'земля 1,35 ✔'], ['Адыгея', add(y, [1.6, 2]), 'земля 1,6–2,0 ✱'], ['Краснодарский край', add(y, [4.8, 7.2]), 'земля 4,8–7,2 ✱']]) +
      `<p class="mut" style="margin-top:14px">Дом с отделкой, проектом и резервом 15% плюс участок.</p>`;
    $('#save').innerHTML = [`Кровля из профнастила вместо фальцевой: около ${mln(q.roof * 1500 / 1e6)} млн ₽ разницы ◐.`, `Фасад из простого сайдинга вместо фиброцемента: около ${mln(q.metalWall * 6800 / 1e6)} млн ₽ разницы ◐. На рисунках металл, его цену нужно узнать в смете.`, 'Стекло, которое не открывается, дешевле ◐. Кухонное окно уже такое.'].map(x => `<li>${x}</li>`).join('') + '<li class="mut">Разница посчитана по ценам «от» <a href="https://stroydoka.ru/krovlya/montazh-krovli/">одной московской фирмы</a>, на юге цены другие.</li>';
    $('#qs').textContent = mo ? 'Подключение к газу: он дешевле всего греет дом зимой.' : 'Сейсмика вашего города: в Ростове 6 баллов, в Краснодаре и Майкопе 7, в Сочи, Анапе и Новороссийске 8 ✔. От неё зависят анкеры и обшивка.';
    if (M3.region) M3.region(reg);
    compact();
  }

  /* ---------- компактные дома: ставки те же, что в research/calc/min_budget.py ---------- */
  function sums(k) {
    const m = House.money(House.K[k]), R = House.RATE, s = m.a, mo = reg === 'mo', e = s * R.eng / 1000, r = s * R.rough / 1000, net = mo ? .95 : .5, f = mo ? R.found.moPile / 1000 : s * R.found.yug / 1000, all = m.min[reg], home = all.map(x => x - net);
    return { s, e, r, f, net, all, home, shell: home.map(x => x - e - r - f) };
  }
  function compact() {
    const mo = reg === 'mo', k = House.K[kid], A = sums('K60'), B = sums('K80'), g = x => x.toFixed(2).replace('.', ',').replace('-', '−'), f2 = r => r[1] - r[0] < .005 ? g(r[0]) : g(r[0]) + '–' + g(r[1]);
    press('[data-k]', b => b.dataset.k === kid); $('#kplan').innerHTML = House.plan(k, { reg }); $('#kimg').src = img(kid === 'K60' ? 'dom-60' : 'dom-80');
    $('#v5').textContent = 'Те же стены, крыша и фасад, но дом короче и дешевле. Подключение сетей показано отдельной строкой.';
    $('#knote').textContent = k.note + (kid === 'K60' ? '. Вчетвером тесно до второй очереди.' : '. Котёл на кухне.');
    const row = (n, a, b, s, c) => `<tr${c ? ' class="sum"' : ''}><th scope="row">${n}${s ? `<small>${s}</small>` : ''}</th><td>${a}</td><td>${b}</td></tr>`, L = Draw.cost(v, reg).S;
    $('#k5').innerHTML = `<table class="t3"><thead><tr><th scope="col">млн ₽</th><th scope="col" style="text-align:right">60 м²</th><th scope="col">80 м²</th></tr></thead><tbody>` +
      row('Тёплый контур', f2(A.shell), f2(B.shell), 'каркас, утепление, фасад, кровля, окна; ' + links(mo ? [L.ugs] : [L.dom]) + ' ✔') +
      row(mo ? 'Винтовые сваи' : 'Фундамент', g(A.f), g(B.f), mo ? '✱, вместо тёплой плиты' : 'среднее ленты и плиты, ' + links([L.f23]) + ' ✔') +
      row('Инженерия в доме', g(A.e), g(B.e), links([L.din]) + (mo ? ' ✔ для юга, здесь выйдет дороже' : ' ✔')) + row('Черновая отделка', g(A.r), g(B.r), 'тот же источник') +
      row('Дом под чистовую отделку', f2(A.home), f2(B.home), '', 1) + row(mo ? 'Электричество, вода, септик, газ' : 'Электричество, вода, септик', g(A.net), g(B.net), '✱ сводная оценка') +
      row('Вместе с сетями', f2(A.all), f2(B.all), '', 1) + '</tbody></table>';
    const S = kid === 'K60' ? A : B, q = Draw.qty(k, reg), fin = [S.s * (3410 - 2829) / 121.5 / 1000, S.s * (5234 - 4296) / 106 / 1000];
    $('#k5n').textContent = 'Это самые низкие цены из исследования, без земли и без резерва.' + (mo ? ` Тёплая плита вместо свай добавит дому ${ru(S.s, 0)} м² ещё ${f2([q.slab * .008 - .11, q.slab * .0095 - .11])} млн ₽.` : ' Утепление под полом в цену фундамента не входит.');
    $('#klater').innerHTML = [`Чистовая отделка: ${f2(fin)} млн ₽ ✱.`, 'Терраса под той же крышей: нужна смета.', 'Кухня, сантехника, шкафы, мебель: нужна смета.', kid === 'K60' ? 'Вторая очередь: ещё 4,6 м длины и две комнаты, тогда дом дорастёт до 93 м². Окно в конце коридора станет дверью.' : 'Ещё одна комната, если продлить дом в дальний торец. Проход будет через кладовую.', 'Резерв 15% на рост цен.'].map(x => `<li>${x}</li>`).join('') + '<li class="mut">Пристройку закладывают в проект сразу: стык фундамента, линию крыши и выводы труб.</li>';
  }
  $$('[data-k]').forEach(b => b.onclick = () => { kid = b.dataset.k; compact(); });
  $$('[data-reg]').forEach(b => b.onclick = () => { reg = b.dataset.reg; fill(); });
  fill();
  const lazy = (el, f) => new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); setTimeout(f, 30); } }, { rootMargin: '500px' }).observe(el);
  $('#go3').onclick = e => { e.target.dataset.want = 1; e.target.textContent = 'Открываю дверь…'; }; // нажали раньше, чем всё собралось
  lazy($('#v3'), start3d); lazy($('#vp'), startPano);
  // кадры комнат: по нажатию открыть крупно, закрыть нажатием или Esc
  const big = $('#big'), bi = $('#big img');
  $$('.ph').forEach(b => { b.onclick = () => { const i = b.querySelector('img'); bi.src = i.src; bi.alt = i.alt; big.showModal(); }; });
  big.onclick = () => big.close();
  $('#cred').ontoggle = async () => { if ($('#credl').innerHTML) return; try { const { mod, tex } = await (await fetch('mod/avtory.json')).json(), e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); $('#credl').innerHTML = `<p style="margin-top:12px">Все модели бесплатные, лицензия <a href="https://creativecommons.org/licenses/by/4.0/deed.ru">CC BY 4.0</a>: их можно брать и менять, если назвать автора. Мы сжали их и поправили размеры. Кухонные шкафы, гардеробы, котёл, бак и текстиль нарисованы для этого дома.</p><ul>${mod.map(m => `<li>${e(m.n)}: ${m.u ? `<a href="${e(m.u)}">${e(m.a)}</a>` : e(m.a)}</li>`).join('')}</ul><p>${e(tex)}</p>`; } catch { $('#credl').textContent = 'Список не загрузился. Обновите страницу.'; } };
}
