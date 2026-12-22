(() => {
  'use strict';

  const canvas = document.getElementById('cosmos');
  const ctx = canvas.getContext('2d', { alpha: false });

  const MONTHS_RO = [
    'Ianuarie', 'Februarie', 'Martie', 'Aprilie', 'Mai', 'Iunie',
    'Iulie', 'August', 'Septembrie', 'Octombrie', 'Noiembrie', 'Decembrie'
  ];

  let vw = 0, vh = 0, dpr = 1;
  let paused = false;
  let speed = 1;
  let simDays = 0;
  let baseTime = Date.UTC(2026, 11, 22);
  let lastFrame = 0;
  let rafId = 0;
  let pageVisible = !document.hidden;

  const cam = { x: 0, y: -8, zoom: 0.85, tx: 0, ty: -8, tz: 0.85 };
  let followedId = null;
  let selectedId = null;
  let hoveredId = null;

  const TAU = Math.PI * 2;
  const EARTH_SIM_SECONDS = 28;
  const DAYS_PER_SIM_SEC = 365.25 / EARTH_SIM_SECONDS;

  const BODIES = [
    {
      id: 'soare', name: 'Soare', type: 'Stea pitică galbenă (G2V)',
      orbit: 0, ecc: 0, periodDays: 0, radius: 32, angle0: 0, color: '#f7b955', trail: '#f7b955',
      desc: 'Steaua centrală a Sistemului Solar, o sferă uriașă de plasmă menținută în echilibru între gravitație și fuziunea nucleară. În fiecare secundă transformă sute de milioane de tone de hidrogen în heliu.',
      fact: 'Lumina emisă de Soare parcurge distanța până la Pământ în aproximativ 8 minute și 20 de secunde.',
      stats: [
        ['Diametru', '1 392 700 km'],
        ['Masă din sistem', '99,86%'],
        ['Suprafață', '~5 500 °C'],
        ['Nucleu', '~15 mil. °C'],
        ['Rotație ecuator', '~25 zile'],
        ['Vârstă', '~4,6 mld. ani']
      ]
    },
    {
      id: 'mercur', name: 'Mercur', type: 'Planetă telurică',
      orbit: 62, ecc: 0.05, periodDays: 87.97, radius: 4.5, angle0: 0.7, color: '#a89f96', trail: '#bfb5a8',
      desc: 'Cea mai mică planetă și cea mai apropiată de Soare, cu o suprafață stâncoasă brăzdată de cratere vechi. Lipsa unei atmosfere dense produce variații termice extreme între zi și noapte.',
      fact: 'Deși este cea mai aproape de Soare, Mercur nu este cea mai fierbinte planetă — acest titlu îi aparține lui Venus.',
      stats: [
        ['Diametru', '4 879 km'],
        ['Distanță Soare', '57,9 mil. km'],
        ['Orbită', '88 zile'],
        ['Durata zilei', '58,6 zile'],
        ['Temperatură', '-180° / +430 °C'],
        ['Sateliți', '0']
      ]
    },
    {
      id: 'venus', name: 'Venus', type: 'Planetă telurică',
      orbit: 90, ecc: 0.01, periodDays: 224.7, radius: 6.8, angle0: 2.35, color: '#e0b878', trail: '#e8c488',
      desc: 'Asemănătoare ca dimensiune cu Pământul, Venus este învăluită într-o atmosferă densă de dioxid de carbon și nori de acid sulfuric. Efectul de seră intens o face cea mai fierbinte planetă.',
      fact: 'Venus se rotește invers față de majoritatea planetelor, astfel că Soarele răsare acolo dinspre vest și apune spre est.',
      stats: [
        ['Diametru', '12 104 km'],
        ['Distanță Soare', '108,2 mil. km'],
        ['Orbită', '225 zile'],
        ['Durata zilei', '243 zile (retr.)'],
        ['Temp. medie', '464 °C'],
        ['Sateliți', '0']
      ]
    },
    {
      id: 'pamant', name: 'Pământ', type: 'Planetă telurică',
      orbit: 126, ecc: 0.017, periodDays: 365.25, radius: 7.2, angle0: -0.65, color: '#4d8fd6', trail: '#67a9f0',
      desc: 'Singura lume cunoscută care adăpostește viață, protejată de un câmp magnetic activ și de o atmosferă bogată în azot și oxigen. Peste 70% din suprafață este acoperită de oceane de apă lichidă.',
      fact: 'Înclinația axei de 23,4° este cea care dă naștere anotimpurilor de-a lungul fiecărui an.',
      stats: [
        ['Diametru', '12 742 km'],
        ['Distanță Soare', '149,6 mil. km'],
        ['Orbită', '365,25 zile'],
        ['Durata zilei', '23 h 56 min'],
        ['Temp. medie', '15 °C'],
        ['Sateliți', '1 (Luna)']
      ]
    },
    {
      id: 'luna', name: 'Luna', type: 'Satelit natural', parentId: 'pamant', inNav: false,
      orbit: 18.5, ecc: 0.03, periodDays: 27.32, radius: 2.5, angle0: 1.1, color: '#c4c7ce', trail: '#c8cdd6',
      desc: 'Singurul satelit natural al Pământului, format acum circa 4,5 miliarde de ani. Atracția ei gravitațională stabilizează înclinația axei terestre și generează mareele oceanice.',
      fact: 'Luna ne arată mereu aceeași față deoarece rotația ei în jurul propriei axe durează exact cât o orbită în jurul Pământului.',
      stats: [
        ['Diametru', '3 474 km'],
        ['Distanță Terra', '384 400 km'],
        ['Orbită', '27,3 zile'],
        ['Rotație', '27,3 zile'],
        ['Temperatură', '-173° / +127 °C'],
        ['Gravitație', '1,62 m/s²']
      ]
    },
    {
      id: 'marte', name: 'Marte', type: 'Planetă telurică',
      orbit: 166, ecc: 0.04, periodDays: 687, radius: 5.4, angle0: 3.9, color: '#cf6f4a', trail: '#df7e59',
      desc: 'Supranumită „Planeta Roșie” datorită oxidului de fier din sol, Marte păstrează văi vechi, calote polare de gheață și furtuni de praf planetare. Este planeta cea mai intens explorată de rovere.',
      fact: 'Olympus Mons de pe Marte este cel mai înalt vulcan din Sistemul Solar, atingând aproape 22 km înălțime.',
      stats: [
        ['Diametru', '6 779 km'],
        ['Distanță Soare', '227,9 mil. km'],
        ['Orbită', '687 zile'],
        ['Durata zilei', '24 h 37 min'],
        ['Temp. medie', '-65 °C'],
        ['Sateliți', '2']
      ]
    },
    {
      id: 'jupiter', name: 'Jupiter', type: 'Gigant gazos',
      orbit: 248, ecc: 0.025, periodDays: 4332.6, radius: 16.5, angle0: -2.4, color: '#d4a373', trail: '#e0b488',
      desc: 'Cea mai mare planetă din Sistemul Solar, alcătuită în principal din hidrogen și heliu. Benzile sale paralele de nori sunt modelate de vânturi extrem de puternice și de rotația foarte rapidă.',
      fact: 'Marea Pată Roșie este un anticiclon gigantic care durează de secole și este mai larg decât întregul Pământ.',
      stats: [
        ['Diametru', '139 820 km'],
        ['Distanță Soare', '778,5 mil. km'],
        ['Orbită', '11,86 ani'],
        ['Durata zilei', '9 h 55 min'],
        ['Temp. nori', '-110 °C'],
        ['Sateliți', '95']
      ]
    },
    {
      id: 'saturn', name: 'Saturn', type: 'Gigant gazos', hasRings: true,
      orbit: 314, ecc: 0.025, periodDays: 10759.2, radius: 13.5, angle0: 0.35, color: '#dfc18e', trail: '#ebd0a2',
      desc: 'Celebru pentru sistemul său spectaculos de inele din gheață și praf, întinse pe aproape 282 000 km, dar groase în medie de doar câteva zeci de metri. Densitatea sa medie este mai mică decât a apei.',
      fact: 'Diviziunea Cassini este un gol larg de aproape 4 800 km între inelele A și B, modelat de gravitația satelitului Mimas.',
      stats: [
        ['Diametru', '116 460 km'],
        ['Distanță Soare', '1,43 mld. km'],
        ['Orbită', '29,45 ani'],
        ['Durata zilei', '10 h 33 min'],
        ['Temp. nori', '-140 °C'],
        ['Sateliți', '274']
      ]
    },
    {
      id: 'uranus', name: 'Uranus', type: 'Gigant de gheață', thinRing: true,
      orbit: 372, ecc: 0.02, periodDays: 30688.5, radius: 9.4, angle0: 2.1, color: '#8cccd1', trail: '#9ed8dd',
      desc: 'Gigant de gheață cu o nuanță pală de acvamarin dată de metanul din atmosfera superioară. Sub nori se află un strat dens de apă, amoniac și metan aflate la presiuni uriașe.',
      fact: 'Axa lui Uranus este înclinată cu 98°, ceea ce face planeta să se „rostogolească” aproape culcată pe orbita sa.',
      stats: [
        ['Diametru', '50 724 km'],
        ['Distanță Soare', '2,87 mld. km'],
        ['Orbită', '84 ani'],
        ['Durata zilei', '17 h 14 min'],
        ['Temp. nori', '-195 °C'],
        ['Sateliți', '28+']
      ]
    },
    {
      id: 'neptun', name: 'Neptun', type: 'Gigant de gheață',
      orbit: 418, ecc: 0.01, periodDays: 60190, radius: 9.0, angle0: -1.15, color: '#4c73cf', trail: '#648ce8',
      desc: 'Cea mai îndepărtată planetă de Soare, celebră pentru albastrul ei intens și pentru cele mai rapide vânturi din Sistemul Solar, ce depășesc 2 000 km/h. A fost descoperită mai întâi prin calcule matematice.',
      fact: 'De la descoperirea sa din 1846, Neptun a încheiat o singură orbită completă în jurul Soarelui, în anul 2011.',
      stats: [
        ['Diametru', '49 244 km'],
        ['Distanță Soare', '4,50 mld. km'],
        ['Orbită', '164,8 ani'],
        ['Durata zilei', '16 h 06 min'],
        ['Temp. nori', '-200 °C'],
        ['Sateliți', '16']
      ]
    }
  ];

  const BODY_MAP = Object.fromEntries(BODIES.map((b) => [b.id, b]));
  const POS = {};
  for (const b of BODIES) POS[b.id] = { x: 0, y: 0, angle: b.angle0 };

  function bodySpeedRad(b) {
    if (!b.periodDays) return 0;
    if (b.id === 'luna') return 2.15;
    const simPeriod = EARTH_SIM_SECONDS * Math.pow(b.periodDays / 365.25, 0.55);
    return TAU / simPeriod;
  }

  for (const b of BODIES) {
    b.omega = bodySpeedRad(b);
    b.rx = b.orbit;
    b.ry = b.orbit * Math.sqrt(1 - b.ecc * b.ecc);
    b.focusX = b.orbit * b.ecc;
  }

  function updatePositions() {
    const simSec = simDays / DAYS_PER_SIM_SEC;
    for (const b of BODIES) {
      if (b.orbit === 0) { POS[b.id].x = 0; POS[b.id].y = 0; continue; }
      const angle = b.angle0 - simSec * b.omega;
      const parent = b.parentId ? POS[b.parentId] : { x: 0, y: 0 };
      POS[b.id].angle = angle;
      POS[b.id].x = parent.x + Math.cos(angle) * b.rx - b.focusX;
      POS[b.id].y = parent.y + Math.sin(angle) * b.ry;
    }
  }

  const asteroidRng = makeRng(4207);
  const ASTEROIDS = Array.from({ length: 260 }, () => ({
    a: 192 + asteroidRng() * 24 + (asteroidRng() - 0.5) * 6,
    theta0: asteroidRng() * TAU,
    rate: 0.055 + asteroidRng() * 0.03,
    size: 0.7 + asteroidRng() * 1.15,
    alpha: 0.16 + asteroidRng() * 0.28
  }));

  function offscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return [c, c.getContext('2d')];
  }

  function buildSky() {
    const size = 1400;
    const [c, g] = offscreen(size, size);
    const rng = makeRng(9123);
    const bg = g.createRadialGradient(size * 0.5, size * 0.48, 80, size * 0.5, size * 0.5, size * 0.72);
    bg.addColorStop(0, '#0c1528');
    bg.addColorStop(0.55, '#070b17');
    bg.addColorStop(1, '#03050b');
    g.fillStyle = bg;
    g.fillRect(0, 0, size, size);

    // Subtle Milky Way dust band
    g.save();
    g.translate(size * 0.5, size * 0.5);
    g.rotate(-0.48);
    const mw = g.createLinearGradient(0, -240, 0, 240);
    mw.addColorStop(0, 'rgba(30, 48, 82, 0)');
    mw.addColorStop(0.32, 'rgba(42, 58, 96, 0.14)');
    mw.addColorStop(0.5, 'rgba(98, 88, 118, 0.18)');
    mw.addColorStop(0.68, 'rgba(40, 62, 102, 0.12)');
    mw.addColorStop(1, 'rgba(30, 48, 82, 0)');
    g.fillStyle = mw;
    g.fillRect(-size, -240, size * 2, 480);
    for (let i = 0; i < 42; i++) {
      const px = (rng() - 0.5) * size * 1.1;
      const py = (rng() - 0.5) * 190;
      const rad = 55 + rng() * 110;
      const ng = g.createRadialGradient(px, py, 2, px, py, rad);
      ng.addColorStop(0, i % 3 === 0 ? 'rgba(216, 184, 120, 0.06)' : 'rgba(95, 130, 196, 0.06)');
      ng.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = ng;
      g.beginPath();
      g.arc(px, py, rad, 0, TAU);
      g.fill();
    }
    g.restore();

    const tints = ['#fffaf0', '#dbe7ff', '#ffe6be', '#cddbff', '#f5ede0'];
    for (let i = 0; i < 620; i++) {
      const x = rng() * size, y = rng() * size;
      const r = rng() < 0.9 ? 0.45 + rng() * 0.95 : 1.3 + rng() * 1.1;
      g.globalAlpha = 0.25 + rng() * 0.72;
      g.fillStyle = tints[Math.floor(rng() * tints.length)];
      g.beginPath();
      g.arc(x, y, r, 0, TAU);
      g.fill();
      if (r > 2.05) {
        g.globalAlpha = 0.22;
        g.fillRect(x - 6, y - 0.4, 12, 0.8);
        g.fillRect(x - 0.4, y - 6, 0.8, 12);
      }
    }
    g.globalAlpha = 1;
    return c;
  }

  function buildSunSprite() {
    const S = 260, H = S / 2;
    const [c, g] = offscreen(S, S);
    const halo = g.createRadialGradient(H, H, 18, H, H, H);
    halo.addColorStop(0, 'rgba(255, 244, 200, 0.95)');
    halo.addColorStop(0.24, 'rgba(255, 195, 86, 0.72)');
    halo.addColorStop(0.38, 'rgba(232, 132, 34, 0.34)');
    halo.addColorStop(0.62, 'rgba(195, 86, 20, 0.11)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    g.fillStyle = halo;
    g.beginPath(); g.arc(H, H, H, 0, TAU); g.fill();

    const core = g.createRadialGradient(H - 8, H - 8, 4, H, H, 36);
    core.addColorStop(0, '#fffdf2');
    core.addColorStop(0.45, '#ffe28a');
    core.addColorStop(0.82, '#f5a534');
    core.addColorStop(1, '#d96f1e');
    g.fillStyle = core;
    g.beginPath(); g.arc(H, H, 36, 0, TAU); g.fill();

    const rng = makeRng(771);
    g.save();
    g.beginPath(); g.arc(H, H, 35, 0, TAU); g.clip();
    for (let i = 0; i < 45; i++) {
      const a = rng() * TAU, d = rng() * 30;
      g.fillStyle = i % 2 === 0 ? 'rgba(255, 248, 210, 0.16)' : 'rgba(190, 75, 12, 0.14)';
      g.beginPath();
      g.arc(H + Math.cos(a) * d, H + Math.sin(a) * d, 2.5 + rng() * 6, 0, TAU);
      g.fill();
    }
    g.restore();
    return c;
  }

  function buildPlanetSprite(b) {
    const S = 128, H = S / 2, R = 54;
    const [c, g] = offscreen(S, S);
    const rng = makeRng(b.name.length * 1337 + Math.round(b.orbit));
    g.save();
    g.beginPath(); g.arc(H, H, R, 0, TAU); g.clip();

    g.fillStyle = b.color;
    g.fillRect(H - R, H - R, R * 2, R * 2);

    if (b.id === 'jupiter' || b.id === 'saturn') {
      const cols = b.id === 'jupiter'
        ? ['#e6cfb0', '#b8764a', '#eadbc3', '#9d5b3b', '#dfc39e', '#c68a5c', '#e8d7bd', '#8b5336']
        : ['#edd8ad', '#d7ba84', '#f2e4c4', '#c5a672', '#e4ca97', '#b99966'];
      for (let i = 0; i < 14; i++) {
        const y = H - R + i * (R * 2 / 14);
        const h = R * 2 / 14 + 1.5;
        g.fillStyle = cols[i % cols.length];
        g.globalAlpha = b.id === 'jupiter' ? 0.88 : 0.7;
        g.fillRect(H - R, y, R * 2, h);
      }
      g.globalAlpha = 1;
      if (b.id === 'jupiter') {
        g.fillStyle = '#b44f32';
        g.beginPath(); g.ellipse(H + 14, H + 15, 13, 7.5, -0.08, 0, TAU); g.fill();
        g.fillStyle = '#cf6d4d';
        g.beginPath(); g.ellipse(H + 13, H + 14.5, 8.5, 4.5, -0.08, 0, TAU); g.fill();
      }
    } else if (b.id === 'pamant') {
      const sea = g.createRadialGradient(H - 12, H - 14, 6, H, H, R);
      sea.addColorStop(0, '#5ca8eb'); sea.addColorStop(0.65, '#2b6cb0'); sea.addColorStop(1, '#163b69');
      g.fillStyle = sea; g.fillRect(0, 0, S, S);
      g.fillStyle = '#538a57';
      [[-18, -14, 18, 13], [16, -8, 16, 20], [-8, 16, 13, 18], [26, 24, 9, 7]].forEach(([dx, dy, rx, ry]) => {
        g.beginPath(); g.ellipse(H + dx, H + dy, rx, ry, rng() * 0.6, 0, TAU); g.fill();
      });
      g.fillStyle = '#b89f68';
      g.beginPath(); g.ellipse(H + 15, H - 2, 10, 7, 0.2, 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.48)';
      for (let i = 0; i < 6; i++) {
        g.beginPath();
        g.ellipse(H + (rng() - 0.5) * 64, H + (rng() - 0.5) * 68, 18 + rng() * 14, 3.8 + rng() * 2.5, rng() * 0.5, 0, TAU);
        g.fill();
      }
      g.fillStyle = '#eef4fb';
      g.beginPath(); g.ellipse(H, H - R + 3, 24, 9, 0, 0, TAU); g.fill();
      g.beginPath(); g.ellipse(H, H + R - 2, 20, 8, 0, 0, TAU); g.fill();
    } else if (b.id === 'marte') {
      g.fillStyle = '#9c432b';
      for (let i = 0; i < 7; i++) {
        g.beginPath(); g.ellipse(H + (rng() - 0.5) * 65, H + (rng() - 0.5) * 58, 14 + rng() * 14, 9 + rng() * 9, rng(), 0, TAU); g.fill();
      }
      g.fillStyle = 'rgba(245, 240, 234, 0.85)';
      g.beginPath(); g.ellipse(H, H - R + 3, 18, 7, 0, 0, TAU); g.fill();
    } else if (b.id === 'venus') {
      for (let i = 0; i < 10; i++) {
        g.fillStyle = i % 2 === 0 ? 'rgba(250, 224, 168, 0.45)' : 'rgba(196, 144, 72, 0.35)';
        g.beginPath(); g.ellipse(H + (rng() - 0.5) * 20, H - R + i * 11, R * 1.15, 7 + rng() * 4, -0.1, 0, TAU); g.fill();
      }
    } else if (b.id === 'mercur' || b.id === 'luna') {
      for (let i = 0; i < 18; i++) {
        const cx = H + (rng() - 0.5) * 76, cy = H + (rng() - 0.5) * 76;
        const cr = 3 + rng() * 8;
        g.fillStyle = 'rgba(42, 40, 44, 0.28)';
        g.beginPath(); g.arc(cx, cy, cr, 0, TAU); g.fill();
        g.fillStyle = 'rgba(255, 255, 255, 0.14)';
        g.beginPath(); g.arc(cx - 1, cy - 1, cr * 0.72, 0, TAU); g.fill();
      }
    } else {
      for (let i = 0; i < 7; i++) {
        g.fillStyle = b.id === 'neptun' ? 'rgba(155, 196, 255, 0.22)' : 'rgba(218, 248, 250, 0.2)';
        g.fillRect(H - R, H - R + 12 + i * 14, R * 2, 4 + rng() * 4);
      }
    }
    // Delicate atmospheric rim
    const rim = g.createRadialGradient(H, H, R * 0.76, H, H, R);
    rim.addColorStop(0, 'rgba(255,255,255,0)');
    rim.addColorStop(1, b.id === 'pamant' ? 'rgba(120, 190, 255, 0.55)' : 'rgba(255, 248, 232, 0.18)');
    g.fillStyle = rim;
    g.beginPath(); g.arc(H, H, R, 0, TAU); g.fill();
    g.restore();
    return c;
  }

  function buildShadowSprite() {
    const S = 128, H = S / 2, R = 55;
    const [c, g] = offscreen(S, S);
    g.beginPath(); g.arc(H, H, R, 0, TAU); g.clip();
    const grad = g.createRadialGradient(H - R * 0.55, H, R * 0.25, H - R * 0.15, H, R * 1.45);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
    grad.addColorStop(0.56, 'rgba(2, 5, 12, 0.18)');
    grad.addColorStop(0.76, 'rgba(2, 5, 12, 0.68)');
    grad.addColorStop(1, 'rgba(1, 3, 8, 0.9)');
    g.fillStyle = grad;
    g.fillRect(0, 0, S, S);
    return c;
  }

  const skyCanvas = buildSky();
  const sunSprite = buildSunSprite();
  const shadowSprite = buildShadowSprite();
  const SPRITES = Object.fromEntries(BODIES.filter((b) => b.id !== 'soare').map((b) => [b.id, buildPlanetSprite(b)]));
  const twRng = makeRng(2026);
  const TWINKLERS = Array.from({ length: 44 }, () => ({
    x: twRng(), y: twRng(), phase: twRng() * TAU, speed: 0.9 + twRng() * 2.1, r: 0.8 + twRng() * 1.3
  }));

  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function defaultZoom() {
    const usableH = Math.max(320, vh - 170);
    const usableW = Math.max(320, vw - 80);
    return Math.max(0.32, Math.min(1.08, Math.min(usableW / 920, usableH / 880)));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.innerWidth;
    vh = window.innerHeight;
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const baseY = vw <= 760 ? 20 : 28;
    if (!followedId && Math.abs(cam.tx) < 2 && Math.abs(cam.ty - baseY) < 2) {
      cam.ty = baseY; cam.y = baseY;
      cam.tz = defaultZoom(); cam.zoom = cam.tz;
    }
  }

  resize();
  window.addEventListener('resize', resize);

  function worldToScreen(wx, wy) {
    return { x: (wx - cam.x) * cam.zoom + vw * 0.5, y: (wy - cam.y) * cam.zoom + vh * 0.5 };
  }

  function drawSaturnRings(x, y, r, frontPass, sunAngle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.36);
    const startA = frontPass ? 0 : Math.PI;
    const endA = frontPass ? Math.PI : TAU;
    const bands = [
      [1.36, 1.56, 0.24, '#bfa982'],
      [1.62, 1.98, 0.62, '#e6cf9f'],
      [2.05, 2.34, 0.48, '#ccb282']
    ];
    for (const [k1, k2, alpha, col] of bands) {
      const mid = (k1 + k2) * 0.5 * r;
      const lw = Math.max(1.2, (k2 - k1) * r * 0.52);
      ctx.beginPath();
      ctx.ellipse(0, 0, mid, mid * 0.34, 0, startA, endA);
      ctx.strokeStyle = col;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = lw;
      ctx.stroke();
    }
    // Delicate planet shadow across the far rings (clipped strictly to ring bands)
    if (!frontPass) {
      const shadowA = sunAngle + Math.PI + 0.36;
      const sx = Math.cos(shadowA), sy = Math.sin(shadowA);
      let midA = Math.atan2(sy / 0.34, sx);
      if (midA < 0) midA += TAU;
      if (midA > Math.PI && midA < TAU) {
        ctx.globalAlpha = 0.52;
        ctx.strokeStyle = '#070a14';
        for (const [k1, k2] of bands) {
          const mid = (k1 + k2) * 0.5 * r;
          const lw = Math.max(1.2, (k2 - k1) * r * 0.54);
          ctx.beginPath();
          ctx.ellipse(0, 0, mid, mid * 0.34, 0, Math.max(Math.PI, midA - 0.34), Math.min(TAU, midA + 0.34));
          ctx.lineWidth = lw;
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  function drawAtlasReticle() {
    const outerR = 458 * cam.zoom;
    if (outerR < 60) return;
    const c = worldToScreen(0, 0);
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.strokeStyle = 'rgba(216, 184, 120, 0.13)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, outerR, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([2, 8]);
    ctx.strokeStyle = 'rgba(216, 184, 120, 0.08)';
    ctx.beginPath();
    ctx.arc(0, 0, outerR + 14 * cam.zoom, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = 'rgba(216, 184, 120, 0.18)';
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      const len = (i % 6 === 0 ? 10 : 4.5) * Math.min(1.15, Math.max(0.6, cam.zoom));
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * outerR, Math.sin(a) * outerR);
      ctx.lineTo(Math.cos(a) * (outerR - len), Math.sin(a) * (outerR - len));
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawOrbitAndTrail(b) {
    if (!b.orbit) return;
    const parent = b.parentId ? POS[b.parentId] : { x: 0, y: 0 };
    const cx = (parent.x - b.focusX - cam.x) * cam.zoom + vw * 0.5;
    const cy = (parent.y - cam.y) * cam.zoom + vh * 0.5;
    const rx = b.rx * cam.zoom, ry = b.ry * cam.zoom;
    const active = selectedId === b.id || hoveredId === b.id;

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    ctx.strokeStyle = b.id === 'luna'
      ? 'rgba(200, 208, 224, 0.22)'
      : active ? 'rgba(216, 184, 120, 0.52)' : 'rgba(216, 184, 120, 0.14)';
    ctx.lineWidth = active ? 1.4 : 1;
    ctx.stroke();

    // Directional wake arc behind moving body
    const segs = b.id === 'luna' ? 10 : 18;
    const span = b.id === 'luna' ? 1.15 : 0.62;
    const head = POS[b.id].angle;
    ctx.lineCap = 'round';
    for (let i = 0; i < segs; i++) {
      const a0 = head + (i / segs) * span;
      const a1 = head + ((i + 1) / segs) * span;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, a0, a1);
      ctx.strokeStyle = b.trail;
      ctx.globalAlpha = (1 - i / segs) * (active ? 0.58 : 0.28);
      ctx.lineWidth = (b.id === 'luna' ? 1.2 : 1.7) * (1 - i / segs * 0.65);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function drawLabel(b, s, r) {
    if (b.id === 'luna' && cam.zoom < 1.1 && selectedId !== 'luna' && hoveredId !== 'luna') return;
    if (b.id === 'soare' && cam.zoom < 0.75 && selectedId !== 'soare' && hoveredId !== 'soare') return;
    const active = selectedId === b.id || hoveredId === b.id;
    const offset = b.hasRings ? r * 1.45 + 14 : r + 13;
    ctx.font = active ? '600 12px Georgia, serif' : '400 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillStyle = active ? '#f5dca4' : 'rgba(232, 224, 206, 0.78)';
    ctx.fillText(b.name, s.x, s.y + offset);
  }

  function drawReticleRing(s, r, active) {
    const rr = r + (active ? 9 : 7);
    ctx.save();
    ctx.strokeStyle = active ? 'rgba(235, 210, 157, 0.85)' : 'rgba(216, 184, 120, 0.45)';
    ctx.lineWidth = active ? 1.3 : 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(s.x, s.y, rr, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  const renderFn = (dt, now) => {
    updatePositions();

    if (followedId && POS[followedId]) {
      cam.tx = POS[followedId].x;
      cam.ty = POS[followedId].y;
    }
    const lerp = 1 - Math.exp(-Math.min(0.05, dt || 0.016) * 8);
    cam.x += (cam.tx - cam.x) * lerp;
    cam.y += (cam.ty - cam.y) * lerp;
    cam.zoom += (cam.tz - cam.zoom) * lerp;

    // Sky backdrop with subtle parallax
    const skyScale = Math.max(vw / skyCanvas.width, vh / skyCanvas.height) * 1.08;
    const sw = skyCanvas.width * skyScale, sh = skyCanvas.height * skyScale;
    const px = (vw - sw) * 0.5 - Math.max(-50, Math.min(50, cam.x * 0.06));
    const py = (vh - sh) * 0.5 - Math.max(-50, Math.min(50, cam.y * 0.06));
    ctx.drawImage(skyCanvas, px, py, sw, sh);

    // Subtle twinkling stars
    const tSec = now * 0.001;
    ctx.fillStyle = '#fff5dc';
    for (const st of TWINKLERS) {
      ctx.globalAlpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(tSec * st.speed + st.phase));
      ctx.beginPath();
      ctx.arc(st.x * vw, st.y * vh, st.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    drawAtlasReticle();

    // Asteroid belt
    const simSec = simDays / DAYS_PER_SIM_SEC;
    ctx.fillStyle = '#c8bca6';
    for (const ast of ASTEROIDS) {
      const a = ast.theta0 - simSec * ast.rate;
      const sx = (Math.cos(a) * ast.a - cam.x) * cam.zoom + vw * 0.5;
      const sy = (Math.sin(a) * ast.a - cam.y) * cam.zoom + vh * 0.5;
      if (sx < -4 || sx > vw + 4 || sy < -4 || sy > vh + 4) continue;
      ctx.globalAlpha = ast.alpha;
      ctx.fillRect(sx, sy, Math.max(1, ast.size * cam.zoom), Math.max(1, ast.size * cam.zoom));
    }
    ctx.globalAlpha = 1;

    for (const b of BODIES) drawOrbitAndTrail(b);

    // Sun with subtle breathing corona
    const sunS = worldToScreen(0, 0);
    const pulse = 1 + Math.sin(tSec * 1.4) * 0.03;
    const sunDraw = 248 * cam.zoom * pulse;
    ctx.drawImage(sunSprite, sunS.x - sunDraw * 0.5, sunS.y - sunDraw * 0.5, sunDraw, sunDraw);
    if (selectedId === 'soare' || hoveredId === 'soare') {
      drawReticleRing(sunS, 32 * cam.zoom + 6, selectedId === 'soare');
    }
    drawLabel(BODY_MAP.soare, sunS, 32 * cam.zoom + 4);

    // Planets & Moon
    for (const b of BODIES) {
      if (b.id === 'soare') continue;
      const p = POS[b.id];
      const s = worldToScreen(p.x, p.y);
      const r = Math.max(b.id === 'luna' ? 2.2 : 3.2, b.radius * cam.zoom);
      if (s.x < -r * 4 || s.x > vw + r * 4 || s.y < -r * 4 || s.y > vh + r * 4) continue;

      const sunAngle = Math.atan2(-p.y, -p.x);
      if (b.hasRings) drawSaturnRings(s.x, s.y, r, false, sunAngle);
      if (b.thinRing) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(1.42);
        ctx.strokeStyle = 'rgba(182, 224, 228, 0.36)';
        ctx.lineWidth = Math.max(1, r * 0.14);
        ctx.beginPath(); ctx.ellipse(0, 0, r * 1.62, r * 0.44, 0, 0, TAU); ctx.stroke();
        ctx.restore();
      }

      const sprite = SPRITES[b.id];
      const drawR = r * (64 / 54);
      ctx.drawImage(sprite, s.x - drawR, s.y - drawR, drawR * 2, drawR * 2);

      // Dynamic solar illumination shadow facing away from the Sun
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(sunAngle + Math.PI);
      ctx.drawImage(shadowSprite, -drawR, -drawR, drawR * 2, drawR * 2);
      ctx.restore();

      if (b.hasRings) drawSaturnRings(s.x, s.y, r, true, sunAngle);
      if (selectedId === b.id || hoveredId === b.id) {
        drawReticleRing(s, b.hasRings ? r * 1.7 : r, selectedId === b.id);
      }
      drawLabel(b, s, r);
    }

    if (typeof onFrameHook === 'function') onFrameHook(now);
  };

  let onFrameHook = null;
  let openCardFn = () => {};
  let closeCardFn = () => {};
  let togglePauseFn = () => {};

  function clampZoom(z) { return Math.max(0.26, Math.min(4.8, z)); }

  function pickBody(sx, sy, isTouch) {
    const pad = isTouch ? 20 : 12;
    let best = null, bestDist = Infinity;
    for (let i = BODIES.length - 1; i >= 0; i--) {
      const b = BODIES[i];
      const p = POS[b.id];
      const s = worldToScreen(p.x, p.y);
      const r = b.id === 'soare' ? Math.max(24, 34 * cam.zoom) : Math.max(b.id === 'luna' ? 5 : 7, b.radius * cam.zoom);
      const hitR = r + pad;
      const d = Math.hypot(sx - s.x, sy - s.y);
      if (d <= hitR && d < bestDist) { best = b; bestDist = d; }
    }
    return best;
  }

  function focusBody(id) {
    const b = BODY_MAP[id];
    if (!b) return;
    selectedId = id;
    followedId = id;
    const targetZ = b.id === 'soare' ? 1.15 : b.id === 'luna' ? 3.2 : b.hasRings ? 1.9 : b.id === 'jupiter' ? 2.1 : 2.6;
    cam.tz = clampZoom(Math.max(cam.tz, targetZ * Math.min(1, vw / 1000 + 0.25)));
    openCardFn(b);
  }

  function resetView() {
    followedId = null;
    cam.tx = 0;
    cam.ty = vw <= 760 ? 20 : 28;
    cam.tz = defaultZoom();
  }

  // Mouse pan & click
  let dragging = false, moved = false, dragX = 0, dragY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch') return;
    dragging = true; moved = false;
    dragX = e.clientX; dragY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    canvas.classList.add('dragging');
  });

  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    if (dragging) {
      const dx = e.clientX - dragX, dy = e.clientY - dragY;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      if (moved) {
        followedId = null;
        cam.tx -= dx / cam.zoom; cam.x = cam.tx;
        cam.ty -= dy / cam.zoom; cam.y = cam.ty;
      }
      dragX = e.clientX; dragY = e.clientY;
    } else {
      const hit = pickBody(e.clientX, e.clientY, false);
      hoveredId = hit ? hit.id : null;
      canvas.classList.toggle('hovering', Boolean(hit));
    }
  });

  canvas.addEventListener('pointerup', (e) => {
    if (e.pointerType === 'touch') return;
    if (dragging && !moved) {
      const hit = pickBody(e.clientX, e.clientY, false);
      if (hit) focusBody(hit.id);
    }
    dragging = false;
    canvas.classList.remove('dragging');
  });

  canvas.addEventListener('pointercancel', () => {
    dragging = false;
    canvas.classList.remove('dragging');
  });

  // Wheel zoom toward cursor
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    const factor = Math.exp(-e.deltaY * 0.0014);
    const newZ = clampZoom(cam.tz * factor);
    if (!followedId) {
      const wx = (e.clientX - vw * 0.5) / cam.tz + cam.tx;
      const wy = (e.clientY - vh * 0.5) / cam.tz + cam.ty;
      cam.tz = newZ;
      cam.tx = wx - (e.clientX - vw * 0.5) / newZ;
      cam.ty = wy - (e.clientY - vh * 0.5) / newZ;
    } else {
      cam.tz = newZ;
    }
  }, { passive: false });

  // Touch drag, pinch zoom & tap
  let touchMoved = false, lastPinch = 0, lastTouch = null;
  canvas.addEventListener('touchstart', (e) => {
    if (e.touches.length === 1) {
      touchMoved = false;
      lastTouch = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    } else if (e.touches.length === 2) {
      touchMoved = true;
      lastPinch = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
    }
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (e.touches.length === 1 && lastTouch) {
      const x = e.touches[0].clientX, y = e.touches[0].clientY;
      const dx = x - lastTouch.x, dy = y - lastTouch.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) touchMoved = true;
      if (touchMoved) {
        followedId = null;
        cam.tx -= dx / cam.zoom; cam.x = cam.tx;
        cam.ty -= dy / cam.zoom; cam.y = cam.ty;
      }
      lastTouch = { x, y };
    } else if (e.touches.length === 2) {
      const dist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      if (lastPinch > 0) cam.tz = clampZoom(cam.tz * (dist / lastPinch));
      lastPinch = dist;
    }
  }, { passive: false });

  canvas.addEventListener('touchend', (e) => {
    if (!touchMoved && lastTouch && e.touches.length === 0) {
      const hit = pickBody(lastTouch.x, lastTouch.y, true);
      if (hit) focusBody(hit.id);
    }
    if (e.touches.length < 2) lastPinch = 0;
    if (e.touches.length === 0) lastTouch = null;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'BUTTON') {
      e.preventDefault();
      togglePauseFn();
    } else if (e.key === 'Escape') {
      closeCardFn();
    }
  });

  function tick(now) {
    if (!pageVisible) { rafId = 0; return; }
    const dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000 || 0));
    lastFrame = now;
    if (!paused) simDays += dt * speed * DAYS_PER_SIM_SEC;
    renderFn(dt, now);
    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (!rafId && pageVisible) {
      lastFrame = performance.now();
      rafId = requestAnimationFrame(tick);
    }
  }

  // UI wiring
  const btnPause = document.getElementById('btn-pause');
  const iconPause = document.getElementById('icon-pause');
  const iconPlay = document.getElementById('icon-play');
  const pauseLabel = document.getElementById('pause-label');
  const speedSlider = document.getElementById('speed-slider');
  const speedValue = document.getElementById('speed-value');
  const btnReset = document.getElementById('btn-reset');
  const quickNav = document.getElementById('quick-nav');
  const simDateEl = document.getElementById('sim-date');

  const card = document.getElementById('info-card');
  const cardPreview = document.getElementById('card-preview');
  const cardType = document.getElementById('card-type');
  const cardName = document.getElementById('card-name');
  const cardDesc = document.getElementById('card-desc');
  const cardStats = document.getElementById('card-stats');
  const cardFactText = document.getElementById('card-fact-text');
  const cardClose = document.getElementById('card-close');
  const cardRelease = document.getElementById('card-release');
  const cardFollowTag = document.getElementById('card-follow-tag');

  const pills = {};
  for (const b of BODIES) {
    if (b.inNav === false) continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'planet-pill';
    btn.dataset.id = b.id;
    const dot = document.createElement('span');
    dot.className = 'dot';
    dot.style.background = b.color;
    btn.appendChild(dot);
    btn.appendChild(document.createTextNode(b.name));
    btn.addEventListener('click', () => focusBody(b.id));
    quickNav.appendChild(btn);
    pills[b.id] = btn;
  }

  function syncPills() {
    for (const [id, el] of Object.entries(pills)) {
      el.classList.toggle('active', selectedId === id);
    }
  }

  function drawCardPreview(b) {
    const pctx = cardPreview.getContext('2d');
    const S = cardPreview.width, H = S / 2;
    pctx.clearRect(0, 0, S, S);
    if (b.id === 'soare') {
      pctx.drawImage(sunSprite, 52, 52, 156, 156, 0, 0, S, S);
      return;
    }
    const r = b.hasRings ? 18 : 29;
    if (b.hasRings) {
      pctx.save(); pctx.translate(H, H); pctx.rotate(-0.36);
      pctx.strokeStyle = 'rgba(230, 207, 159, 0.55)'; pctx.lineWidth = 4;
      pctx.beginPath(); pctx.ellipse(0, 0, 34, 11.5, 0, Math.PI, TAU); pctx.stroke();
      pctx.restore();
    }
    pctx.drawImage(SPRITES[b.id], H - r * 1.18, H - r * 1.18, r * 2.36, r * 2.36);
    pctx.save(); pctx.translate(H, H); pctx.rotate(-0.45);
    pctx.globalAlpha = 0.72;
    pctx.drawImage(shadowSprite, -r * 1.18, -r * 1.18, r * 2.36, r * 2.36);
    pctx.restore();
    if (b.hasRings) {
      pctx.save(); pctx.translate(H, H); pctx.rotate(-0.36);
      pctx.strokeStyle = 'rgba(230, 207, 159, 0.72)'; pctx.lineWidth = 4;
      pctx.beginPath(); pctx.ellipse(0, 0, 34, 11.5, 0, 0, Math.PI); pctx.stroke();
      pctx.restore();
    }
    if (b.thinRing) {
      pctx.save(); pctx.translate(H, H); pctx.rotate(1.42);
      pctx.strokeStyle = 'rgba(182, 224, 228, 0.5)'; pctx.lineWidth = 2;
      pctx.beginPath(); pctx.ellipse(0, 0, 38, 10, 0, 0, TAU); pctx.stroke();
      pctx.restore();
    }
  }

  openCardFn = (b) => {
    cardType.textContent = b.type;
    cardName.textContent = b.name;
    cardDesc.textContent = b.desc;
    cardFactText.textContent = b.fact;
    cardStats.innerHTML = '';
    for (const [k, v] of b.stats) {
      const cell = document.createElement('div');
      cell.className = 'stat-cell';
      const dt = document.createElement('dt'); dt.textContent = k;
      const dd = document.createElement('dd'); dd.textContent = v;
      cell.appendChild(dt); cell.appendChild(dd);
      cardStats.appendChild(cell);
    }
    drawCardPreview(b);
    cardFollowTag.textContent = 'Urmărire activă';
    card.classList.remove('hidden');
    syncPills();
  };

  closeCardFn = () => {
    selectedId = null;
    followedId = null;
    card.classList.add('hidden');
    syncPills();
  };

  function syncPauseUI() {
    iconPause.hidden = paused;
    iconPlay.hidden = !paused;
    iconPause.style.display = paused ? 'none' : 'block';
    iconPlay.style.display = paused ? 'block' : 'none';
    pauseLabel.textContent = paused ? 'Reia' : 'Pauză';
    btnPause.classList.toggle('active', paused);
    btnPause.setAttribute('aria-pressed', String(paused));
  }

  togglePauseFn = () => {
    paused = !paused;
    syncPauseUI();
  };

  syncPauseUI();

  btnPause.addEventListener('click', togglePauseFn);
  speedSlider.addEventListener('input', () => {
    speed = parseFloat(speedSlider.value);
    speedValue.textContent = speed.toFixed(1).replace('.', ',') + '×';
  });
  btnReset.addEventListener('click', () => {
    resetView();
  });
  cardClose.addEventListener('click', closeCardFn);
  cardRelease.addEventListener('click', () => {
    resetView();
    cardFollowTag.textContent = 'Cameră liberă';
  });

  let lastDateUpdate = 0;
  onFrameHook = (now) => {
    if (now - lastDateUpdate > 160) {
      lastDateUpdate = now;
      const d = new Date(baseTime + simDays * 86400000);
      simDateEl.textContent = MONTHS_RO[d.getUTCMonth()] + ' ' + d.getUTCFullYear();
      if (selectedId && !followedId) cardFollowTag.textContent = 'Cameră liberă';
      else if (selectedId && followedId) cardFollowTag.textContent = 'Urmărire activă';
    }
  };

  document.addEventListener('visibilitychange', () => {
    pageVisible = !document.hidden;
    if (pageVisible) {
      startLoop();
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  });

  resetView();
  cam.x = cam.tx; cam.y = cam.ty; cam.zoom = cam.tz;
  startLoop();
})();
