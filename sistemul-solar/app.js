(() => {
  'use strict';

  const canvas = document.getElementById('cer');
  const ctx = canvas.getContext('2d', { alpha: false });
  const stare = {
    vw: window.innerWidth, vh: window.innerHeight, dpr: 1,
    timpSim: 0, pauza: false, viteza: 1,
    cam: { x: 0, y: 0, zoom: 0.85, zoomImplicit: 0.85, offX: 0, offY: 0 },
    urmarit: null, deasupra: null,
    rafId: 0, ultimulTimp: 0, vizibil: !document.hidden
  };

  function creeazaCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }

  function genereazaCer() {
    const c = creeazaCanvas(1600, 1000);
    const g = c.getContext('2d');
    const bg = g.createRadialGradient(800, 500, 60, 800, 500, 920);
    bg.addColorStop(0, '#0d1529');
    bg.addColorStop(0.55, '#070b17');
    bg.addColorStop(1, '#04060d');
    g.fillStyle = bg;
    g.fillRect(0, 0, 1600, 1000);

    const neb = [
      [340, 260, 340, 'rgba(56, 86, 152, 0.09)'],
      [1260, 720, 380, 'rgba(138, 96, 58, 0.07)'],
      [960, 240, 300, 'rgba(72, 108, 146, 0.06)']
    ];
    for (const [x, y, r, col] of neb) {
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, col);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }

    let seed = 4219;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const culoriStele = ['#ffffff', '#dbe9ff', '#ffe9c4', '#cfd9f5', '#ffd8a8'];
    for (let i = 0; i < 620; i++) {
      const x = rnd() * 1600, y = rnd() * 1000;
      const r = rnd() < 0.88 ? 0.55 + rnd() * 0.75 : 1.3 + rnd() * 0.9;
      g.globalAlpha = 0.25 + rnd() * 0.72;
      g.fillStyle = culoriStele[(rnd() * culoriStele.length) | 0];
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    return c;
  }

  const cerSprite = genereazaCer();

  const CORPURI = [
    { id: 'soare', nume: 'Soarele', tip: 'Stea pitică galbenă · G2V', r: 30, orb: 0, vit: 0, unghi: 0, col: '#f7c159', col2: '#d96b1f',
      desc: 'Steaua centrală a Sistemului Solar, o sferă incandescentă de plasmă care concentrează aproape întreaga masă a sistemului.',
      date: [['Diametru', '1 392 700 km'], ['Masă din sistem', '99,86 %'], ['Suprafață', '~5 500 °C'], ['Nucleu', '~15 mil. °C'], ['Rotație', '25,4 zile'], ['Vârstă', '4,6 mld. ani']],
      fapt: 'Lumina Soarelui parcurge distanța până la Pământ în aproximativ 8 minute și 20 de secunde.' },
    { id: 'mercur', nume: 'Mercur', tip: 'Planetă telurică', r: 4.6, orb: 58, vit: 1.85, unghi: 0.7, col: '#b3aba0', col2: '#756d65',
      desc: 'Cea mai mică și cea mai apropiată planetă de Soare, cu o suprafață stâncoasă brăzdată de cratere vechi.',
      date: [['Diametru', '4 879 km'], ['Distanță', '57,9 mil. km'], ['Orbită', '88 zile'], ['Rotație', '58,6 zile'], ['Sateliți', '0'], ['Temp. medie', '+167 °C']],
      fapt: 'Deși este cea mai apropiată de Soare, nu este cea mai fierbinte planetă, neavând o atmosferă densă care să rețină căldura.' },
    { id: 'venus', nume: 'Venus', tip: 'Planetă telurică', r: 7.8, orb: 84, vit: 1.15, unghi: 2.3, col: '#e7c894', col2: '#b88346',
      desc: 'A doua planetă de la Soare, învăluită într-o atmosferă densă de dioxid de carbon care produce un efect de seră extrem.',
      date: [['Diametru', '12 104 km'], ['Distanță', '108,2 mil. km'], ['Orbită', '224,7 zile'], ['Rotație', '243 zile (inv.)'], ['Sateliți', '0'], ['Temp. medie', '+464 °C']],
      fapt: 'Venus se rotește în sens retrograd, astfel încât de pe suprafața ei Soarele ar răsări din vest și ar apune în est.' },
    { id: 'pamant', nume: 'Pământul', tip: 'Planetă telurică', r: 8.5, orb: 116, vit: 0.78, unghi: 4.1, col: '#4a8fe7', col2: '#2d6a4f', luna: true,
      desc: 'Singura planetă cunoscută care susține viața, protejată de un câmp magnetic activ și de o atmosferă bogată în azot și oxigen.',
      date: [['Diametru', '12 742 km'], ['Distanță', '149,6 mil. km'], ['Orbită', '365,25 zile'], ['Rotație', '23 h 56 min'], ['Sateliți', '1 (Luna)'], ['Temp. medie', '+15 °C']],
      fapt: 'Aproximativ 71% din suprafața Pământului este acoperită de apă lichidă, iar Luna stabilizează înclinarea axei sale.' },
    { id: 'marte', nume: 'Marte', tip: 'Planetă telurică', r: 6.4, orb: 150, vit: 0.46, unghi: 5.4, col: '#d46b45', col2: '#8a3922',
      desc: 'Cunoscută drept Planeta Roșie datorită oxidului de fier din sol, găzduiește canioane uriașe și calote polare de gheață.',
      date: [['Diametru', '6 779 km'], ['Distanță', '227,9 mil. km'], ['Orbită', '687 zile'], ['Rotație', '24 h 37 min'], ['Sateliți', '2'], ['Temp. medie', '−65 °C']],
      fapt: 'Pe Marte se află Olympus Mons, cel mai înalt vulcan cunoscut din Sistemul Solar, cu o înălțime de aproape 22 km.' },
    { id: 'jupiter', nume: 'Jupiter', tip: 'Gigant gazos', r: 21, orb: 228, vit: 0.21, unghi: 1.2, col: '#dcb78b', col2: '#a66d46', pata: true,
      desc: 'Cea mai mare planetă a Sistemului Solar, un gigant gazos străbătut de benzi de nori și furtuni anticiclonice colosale.',
      date: [['Diametru', '139 820 km'], ['Distanță', '778,5 mil. km'], ['Orbită', '11,86 ani'], ['Rotație', '9 h 55 min'], ['Sateliți', '95'], ['Temp. medie', '−110 °C']],
      fapt: 'Marea Pată Roșie este o furtună anticiclonică mai mare decât Pământul, observată de astronomi de câteva secole.' },
    { id: 'saturn', nume: 'Saturn', tip: 'Gigant gazos', r: 17.5, orb: 298, vit: 0.13, unghi: 3.5, col: '#e6cf9b', col2: '#b3955b', inele: true,
      desc: 'Faimos pentru sistemul său amplu de inele formate din miliarde de particule de gheață și rocă aflate pe orbită.',
      date: [['Diametru', '116 460 km'], ['Distanță', '1,43 mld. km'], ['Orbită', '29,45 ani'], ['Rotație', '10 h 33 min'], ['Sateliți', 'peste 145'], ['Temp. medie', '−140 °C']],
      fapt: 'Inelele lui Saturn se întind pe peste 280 000 km lățime, dar au o grosime medie de numai câteva zeci de metri.' },
    { id: 'uranus', nume: 'Uranus', tip: 'Gigant de gheață', r: 12.5, orb: 366, vit: 0.08, unghi: 0.2, col: '#8ad4df', col2: '#4c96a8', inelFin: true,
      desc: 'Un gigant de gheață de culoare bleu-turcoaz, datorată metanului din atmosferă, cu inele subțiri și întunecate.',
      date: [['Diametru', '50 724 km'], ['Distanță', '2,87 mld. km'], ['Orbită', '84 ani'], ['Rotație', '17 h 14 min (inv.)'], ['Sateliți', '28'], ['Temp. medie', '−195 °C']],
      fapt: 'Axa de rotație a lui Uranus este înclinată cu aproximativ 98°, făcând planeta să pară că se rostogolește pe orbită.' },
    { id: 'neptun', nume: 'Neptun', tip: 'Gigant de gheață', r: 12, orb: 428, vit: 0.052, unghi: 4.8, col: '#4e7de0', col2: '#254494',
      desc: 'Cea mai îndepărtată planetă majoră de la Soare, o lume rece și dinamică, măturată de cele mai rapide vânturi din sistem.',
      date: [['Diametru', '49 244 km'], ['Distanță', '4,50 mld. km'], ['Orbită', '164,8 ani'], ['Rotație', '16 h 6 min'], ['Sateliți', '16'], ['Temp. medie', '−200 °C']],
      fapt: 'A fost prima planetă descoperită prin calcule matematice în 1846, iar vânturile sale pot depăși 2 000 km/h.' }
  ];

  for (const c of CORPURI) { c.x = Math.cos(c.unghi) * c.orb; c.y = Math.sin(c.unghi) * c.orb; }
  const luna = { orb: 17.5, r: 2.6, vit: 4.6, unghi: 0.9, x: 0, y: 0 };

  function genereazaSoare() {
    const c = creeazaCanvas(256, 256), g = c.getContext('2d');
    const halou = g.createRadialGradient(128, 128, 22, 128, 128, 126);
    halou.addColorStop(0, 'rgba(255, 246, 204, 1)');
    halou.addColorStop(0.24, 'rgba(255, 198, 88, 0.95)');
    halou.addColorStop(0.42, 'rgba(242, 134, 42, 0.42)');
    halou.addColorStop(0.68, 'rgba(218, 96, 28, 0.12)');
    halou.addColorStop(1, 'rgba(218, 96, 28, 0)');
    g.fillStyle = halou;
    g.fillRect(0, 0, 256, 256);

    g.save();
    g.beginPath(); g.arc(128, 128, 38, 0, Math.PI * 2); g.clip();
    const disc = g.createRadialGradient(118, 118, 4, 128, 128, 39);
    disc.addColorStop(0, '#fffdf0'); disc.addColorStop(0.6, '#ffd26b'); disc.addColorStop(1, '#e68426');
    g.fillStyle = disc; g.fillRect(88, 88, 80, 80);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.399, d = (i * 1.45) % 30;
      g.fillStyle = i % 2 ? 'rgba(255,250,210,0.22)' : 'rgba(214,94,20,0.22)';
      g.beginPath(); g.arc(128 + Math.cos(a) * d, 128 + Math.sin(a) * d, 3 + (i % 4), 0, Math.PI * 2); g.fill();
    }
    g.restore();
    return c;
  }

  function genereazaPlaneta(corp) {
    const s = 96, r = 44, cx = 48, cy = 48;
    const c = creeazaCanvas(s, s), g = c.getContext('2d');
    g.save();
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
    const baza = g.createRadialGradient(cx - 12, cy - 12, 4, cx, cy, r + 6);
    baza.addColorStop(0, corp.col); baza.addColorStop(1, corp.col2);
    g.fillStyle = baza; g.fillRect(0, 0, s, s);

    if (corp.id === 'jupiter' || corp.id === 'saturn' || corp.id === 'venus') {
      const benzi = corp.id === 'jupiter'
        ? ['#efe1c7', '#be8455', '#e4caa2', '#9d5939', '#d9ba8f', '#8e6244']
        : corp.id === 'saturn' ? ['#f2e3bc', '#cbb079', '#e8d4a4', '#b4945c'] : ['#f2dcad', '#d6aa6d', '#edd29c'];
      benzi.forEach((col, i) => {
        g.fillStyle = col; g.globalAlpha = 0.42;
        const y = 10 + (i * 76) / benzi.length;
        g.fillRect(0, y, s, 9 + (i % 2) * 4);
      });
      g.globalAlpha = 1;
      if (corp.pata) {
        g.fillStyle = 'rgba(182, 72, 45, 0.85)';
        g.beginPath(); g.ellipse(62, 59, 12, 7, -0.1, 0, Math.PI * 2); g.fill();
      }
    } else if (corp.id === 'pamant') {
      g.fillStyle = '#3f8a57';
      [[34, 34, 15, 11], [59, 44, 14, 18], [41, 63, 12, 9]].forEach(([x, y, rx, ry]) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, 0.4, 0, Math.PI * 2); g.fill();
      });
      g.fillStyle = 'rgba(244, 249, 255, 0.55)';
      g.beginPath(); g.ellipse(48, 8, 22, 6, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(46, 39, 20, 4, -0.2, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.ellipse(54, 62, 16, 3.5, 0.2, 0, Math.PI * 2); g.fill();
    } else if (corp.id === 'mercur' || corp.id === 'marte') {
      g.fillStyle = corp.id === 'marte' ? 'rgba(92, 34, 20, 0.45)' : 'rgba(65, 60, 56, 0.35)';
      [[32, 36, 9], [58, 52, 11], [46, 67, 7], [63, 30, 6]].forEach(([x, y, cr]) => {
        g.beginPath(); g.arc(x, y, cr, 0, Math.PI * 2); g.fill();
      });
      if (corp.id === 'marte') { g.fillStyle = 'rgba(250,245,240,0.75)'; g.beginPath(); g.ellipse(48, 8, 13, 4, 0, 0, Math.PI * 2); g.fill(); }
    } else {
      g.fillStyle = 'rgba(220, 245, 255, 0.22)';
      g.fillRect(0, 34, s, 7); g.fillRect(0, 56, s, 5);
    }
    g.restore();
    return c;
  }

  function genereazaUmbra() {
    const c = creeazaCanvas(96, 96), g = c.getContext('2d');
    g.beginPath(); g.arc(48, 48, 44.5, 0, Math.PI * 2); g.clip();
    const gr = g.createLinearGradient(16, 48, 86, 48);
    gr.addColorStop(0, 'rgba(3, 6, 16, 0)');
    gr.addColorStop(0.52, 'rgba(3, 6, 16, 0.18)');
    gr.addColorStop(1, 'rgba(2, 4, 12, 0.86)');
    g.fillStyle = gr; g.fillRect(0, 0, 96, 96);
    return c;
  }

  const soareSprite = genereazaSoare();
  const umbraSprite = genereazaUmbra();
  for (const c of CORPURI) if (c.orb > 0) c.sprite = genereazaPlaneta(c);

  function genereazaIneleSaturn(fata) {
    const c = creeazaCanvas(240, 120), g = c.getContext('2d');
    g.save();
    g.translate(120, 60);
    g.scale(1, 0.42);
    g.beginPath();
    if (fata) g.rect(-120, 0, 240, 140);
    else g.rect(-120, -140, 240, 140);
    g.clip();
    const straturi = [
      [112, 'rgba(196, 174, 134, 0.56)'], [97, 'rgba(22, 20, 24, 0.08)'],
      [93, 'rgba(232, 211, 166, 0.78)'], [78, 'rgba(208, 182, 132, 0.62)'],
      [66, 'rgba(165, 142, 106, 0.28)']
    ];
    for (let i = 0; i < straturi.length; i++) {
      const [rOut, col] = straturi[i];
      const rIn = i === straturi.length - 1 ? 56 : straturi[i + 1][0];
      g.beginPath();
      g.arc(0, 0, rOut, 0, Math.PI * 2);
      g.arc(0, 0, rIn, 0, Math.PI * 2, true);
      g.fillStyle = col;
      g.fill();
    }
    g.restore();
    return c;
  }

  function genereazaAsteroizi() {
    const c = creeazaCanvas(440, 440), g = c.getContext('2d');
    let seed = 8831;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 340; i++) {
      const a = rnd() * Math.PI * 2;
      const d = 175 + rnd() * 24;
      const r = 0.6 + rnd() * 1.1;
      g.fillStyle = rnd() > 0.5 ? 'rgba(216, 196, 162, 0.34)' : 'rgba(148, 152, 168, 0.28)';
      g.beginPath(); g.arc(220 + Math.cos(a) * d, 220 + Math.sin(a) * d, r, 0, Math.PI * 2); g.fill();
    }
    return c;
  }

  const inelSpate = genereazaIneleSaturn(false);
  const inelFata = genereazaIneleSaturn(true);
  const asteroiziSprite = genereazaAsteroizi();

  function actualizeazaPozitii() {
    for (const c of CORPURI) {
      if (c.orb === 0) { c.x = 0; c.y = 0; continue; }
      const a = c.unghi + stare.timpSim * c.vit * 0.42;
      c.aCurent = a;
      c.x = Math.cos(a) * c.orb;
      c.y = Math.sin(a) * c.orb;
      if (c.luna) {
        const al = luna.unghi + stare.timpSim * luna.vit * 0.42;
        luna.x = c.x + Math.cos(al) * luna.orb;
        luna.y = c.y + Math.sin(al) * luna.orb;
      }
    }
  }

  function redimensioneaza() {
    stare.vw = window.innerWidth;
    stare.vh = window.innerHeight;
    stare.dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(stare.vw * stare.dpr);
    canvas.height = Math.round(stare.vh * stare.dpr);
    const vechi = stare.cam.zoomImplicit;
    const hUtil = Math.max(240, stare.vh - 150);
    stare.cam.zoomImplicit = Math.max(0.3, Math.min(stare.vw * 0.44, hUtil * 0.48) / 465);
    if (Math.abs(stare.cam.zoom - vechi) < 0.01) stare.cam.zoom = stare.cam.zoomImplicit;
    if (stare.vizibil) deseneaza();
  }

  function deseneaza() {
    const { vw, vh, dpr, cam } = stare;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const s = Math.max(vw / cerSprite.width, vh / cerSprite.height);
    const bw = cerSprite.width * s, bh = cerSprite.height * s;
    ctx.drawImage(cerSprite, (vw - bw) * 0.5, (vh - bh) * 0.5, bw, bh);

    ctx.save();
    ctx.translate(vw * 0.5 - cam.x * cam.zoom, vh * 0.5 - cam.y * cam.zoom);
    ctx.scale(cam.zoom, cam.zoom);

    ctx.strokeStyle = 'rgba(219, 185, 122, 0.07)';
    ctx.lineWidth = 1 / cam.zoom;
    ctx.beginPath(); ctx.arc(0, 0, 456, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 36; i++) {
      const a = (i * Math.PI) / 18, l = i % 3 === 0 ? 10 : 5;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 456, Math.sin(a) * 456);
      ctx.lineTo(Math.cos(a) * (456 + l), Math.sin(a) * (456 + l));
      ctx.stroke();
    }

    ctx.save();
    ctx.rotate(stare.timpSim * 0.015);
    ctx.drawImage(asteroiziSprite, -220, -220);
    ctx.restore();

    for (const c of CORPURI) {
      if (c.orb === 0) continue;
      const activ = stare.urmarit === c || stare.deasupra === c;
      ctx.strokeStyle = activ ? 'rgba(235, 198, 126, 0.44)' : 'rgba(205, 196, 178, 0.13)';
      ctx.lineWidth = (activ ? 1.4 : 0.9) / cam.zoom;
      ctx.beginPath(); ctx.arc(0, 0, c.orb, 0, Math.PI * 2); ctx.stroke();

      const a = c.aCurent ?? c.unghi;
      ctx.strokeStyle = c.col;
      ctx.globalAlpha = activ ? 0.48 : 0.24;
      ctx.lineWidth = 1.6 / cam.zoom;
      ctx.beginPath(); ctx.arc(0, 0, c.orb, a - 0.55, a); ctx.stroke();
      ctx.globalAlpha = 1;
    }

    const rSoare = CORPURI[0].r * (256 / 76);
    ctx.drawImage(soareSprite, -rSoare, -rSoare, rSoare * 2, rSoare * 2);
    if (stare.urmarit === CORPURI[0] || stare.deasupra === CORPURI[0]) {
      ctx.strokeStyle = 'rgba(244, 214, 153, 0.85)'; ctx.lineWidth = 1.5 / cam.zoom;
      ctx.beginPath(); ctx.arc(0, 0, CORPURI[0].r + 7 / cam.zoom, 0, Math.PI * 2); ctx.stroke();
    }

    for (const c of CORPURI) {
      if (c.orb === 0) continue;
      ctx.save();
      ctx.translate(c.x, c.y);
      if (c.inele) { ctx.save(); ctx.rotate(-0.26); ctx.drawImage(inelSpate, -c.r * 2.35, -c.r * 1.18, c.r * 4.7, c.r * 2.36); ctx.restore(); }
      if (c.inelFin) {
        ctx.strokeStyle = 'rgba(182, 224, 232, 0.32)'; ctx.lineWidth = 1.1 / cam.zoom;
        ctx.beginPath(); ctx.ellipse(0, 0, c.r * 1.65, c.r * 0.48, 0.9, 0, Math.PI * 2); ctx.stroke();
      }
      const d = c.r * (96 / 44);
      ctx.drawImage(c.sprite, -d * 0.5, -d * 0.5, d, d);
      ctx.save(); ctx.rotate(c.aCurent ?? c.unghi);
      ctx.drawImage(umbraSprite, -d * 0.5, -d * 0.5, d, d);
      ctx.restore();
      if (c.inele) { ctx.save(); ctx.rotate(-0.26); ctx.drawImage(inelFata, -c.r * 2.35, -c.r * 1.18, c.r * 4.7, c.r * 2.36); ctx.restore(); }

      if (c.luna) {
        ctx.strokeStyle = 'rgba(216, 226, 240, 0.22)'; ctx.lineWidth = 0.8 / cam.zoom;
        ctx.beginPath(); ctx.arc(0, 0, luna.orb, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#d4d8df';
        ctx.beginPath(); ctx.arc(luna.x - c.x, luna.y - c.y, luna.r, 0, Math.PI * 2); ctx.fill();
        if (cam.zoom > 1.75) {
          ctx.font = `${9.5 / cam.zoom}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(220, 226, 238, 0.78)';
          ctx.fillText('Luna', luna.x - c.x, luna.y - c.y - luna.r - 4 / cam.zoom);
        }
      }

      const sel = stare.urmarit === c || stare.deasupra === c;
      if (sel) {
        ctx.strokeStyle = 'rgba(242, 206, 134, 0.85)'; ctx.lineWidth = 1.4 / cam.zoom;
        ctx.beginPath(); ctx.arc(0, 0, c.r + 5 / cam.zoom, 0, Math.PI * 2); ctx.stroke();
      }
      if (cam.zoom > 0.45 || sel) {
        ctx.font = `${11.5 / cam.zoom}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = sel ? '#f7dfb0' : 'rgba(240, 234, 222, 0.72)';
        ctx.fillText(c.nume, 0, c.r + 14 / cam.zoom);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  function ecranLaLume(sx, sy) {
    const { vw, vh, cam } = stare;
    return { x: cam.x + (sx - vw * 0.5) / cam.zoom, y: cam.y + (sy - vh * 0.5) / cam.zoom };
  }

  function aplicaZoomLaPunct(factor, sx, sy) {
    const { vw, vh, cam } = stare;
    const inainte = ecranLaLume(sx, sy);
    const nouZoom = Math.min(7.5, Math.max(0.25, cam.zoom * factor));
    cam.zoom = nouZoom;
    const nouX = inainte.x - (sx - vw * 0.5) / nouZoom;
    const nouY = inainte.y - (sy - vh * 0.5) / nouZoom;
    if (stare.urmarit) { cam.offX += nouX - cam.x; cam.offY += nouY - cam.y; }
    cam.x = nouX; cam.y = nouY;
    actualizeazaEtichetaZoom();
  }

  function gasesteCorp(sx, sy) {
    const p = ecranLaLume(sx, sy);
    const prag = 16 / stare.cam.zoom;
    let ales = null, dMin = Infinity;
    for (const c of CORPURI) {
      const d = Math.hypot(p.x - c.x, p.y - c.y);
      const rBaza = c.inele ? c.r * 1.65 : c.r;
      const raza = Math.max(rBaza + 5 / stare.cam.zoom, prag);
      if (d <= raza && d < dMin) { ales = c; dMin = d; }
    }
    return ales;
  }

  const gest = { activ: false, mutat: false, sx: 0, sy: 0, cx: 0, cy: 0, distPinch: 0, atingeri: new Map() };

  canvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    stare.tintaZoom = null; stare.centrare = false;
    const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
    aplicaZoomLaPunct(factor, e.clientX, e.clientY);
  }, { passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    gest.atingeri.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gest.atingeri.size === 1) {
      gest.activ = true; gest.mutat = false;
      gest.sx = e.clientX; gest.sy = e.clientY;
      gest.cx = stare.cam.x; gest.cy = stare.cam.y;
      canvas.classList.add('tragere');
    } else if (gest.atingeri.size === 2) {
      const [a, b] = [...gest.atingeri.values()];
      gest.distPinch = Math.hypot(a.x - b.x, a.y - b.y);
      gest.mutat = true;
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (gest.atingeri.has(e.pointerId)) gest.atingeri.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (gest.atingeri.size === 2) {
      const [a, b] = [...gest.atingeri.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      stare.tintaZoom = null; stare.centrare = false;
      if (gest.distPinch > 10 && dist > 10) aplicaZoomLaPunct(dist / gest.distPinch, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5);
      gest.distPinch = dist;
      return;
    }
    if (gest.activ) {
      const dx = e.clientX - gest.sx, dy = e.clientY - gest.sy;
      if (!gest.mutat) {
        if (Math.hypot(dx, dy) <= 5) return;
        gest.mutat = true;
        gest.sx = e.clientX; gest.sy = e.clientY;
        gest.cx = stare.cam.x; gest.cy = stare.cam.y;
        if (stare.urmarit) {
          stare.urmarit = null; stare.tintaZoom = null; stare.centrare = false;
          actualizeazaStareUrmarire();
        }
        return;
      }
      stare.cam.x = gest.cx - dx / stare.cam.zoom;
      stare.cam.y = gest.cy - dy / stare.cam.zoom;
      return;
    }
    const sub = gasesteCorp(e.clientX, e.clientY);
    stare.deasupra = sub;
    canvas.classList.toggle('deasupra', !!sub);
  });

  function incheieGest(e) {
    if (!gest.atingeri.has(e.pointerId)) return;
    const eraClick = e.type === 'pointerup' && gest.activ && !gest.mutat && gest.atingeri.size <= 1;
    gest.atingeri.delete(e.pointerId);
    if (gest.atingeri.size === 0) { gest.activ = false; canvas.classList.remove('tragere'); }
    else if (gest.atingeri.size === 1) {
      const [r] = gest.atingeri.values();
      gest.sx = r.x; gest.sy = r.y; gest.cx = stare.cam.x; gest.cy = stare.cam.y;
    }
    if (eraClick) {
      const corp = gasesteCorp(e.clientX, e.clientY);
      if (corp) selecteazaCorp(corp);
    }
  }
  canvas.addEventListener('pointerup', incheieGest);
  canvas.addEventListener('pointercancel', incheieGest);
  canvas.addEventListener('lostpointercapture', incheieGest);

  const el = {
    bara: document.getElementById('bara-planete'), fisa: document.getElementById('fisa'),
    tip: document.getElementById('fisa-tip'), nume: document.getElementById('fisa-nume'),
    banda: document.getElementById('fisa-banda'), desc: document.getElementById('fisa-descriere'),
    date: document.getElementById('fisa-date'), fapt: document.getElementById('fisa-fapt'),
    btnPauza: document.getElementById('btn-pauza'), iconPauza: document.getElementById('icon-pauza'),
    textPauza: document.getElementById('text-pauza'), slider: document.getElementById('slider-viteza'),
    valVit: document.getElementById('valoare-viteza'), valZoom: document.getElementById('valoare-zoom'),
    btnReset: document.getElementById('btn-reset'), btnInchide: document.getElementById('btn-inchide'),
    btnZPlus: document.getElementById('btn-zoom-plus'), btnZMinus: document.getElementById('btn-zoom-minus'),
    dataSim: document.getElementById('data-simulare'), stareUrm: document.getElementById('stare-urmarire'),
    fisaInd: document.getElementById('fisa-indicatie')
  };

  const pastile = new Map();
  for (const c of CORPURI) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pastila-corp';
    b.innerHTML = `<span class="punct-corp" style="background:${c.col}"></span>${c.nume}`;
    b.addEventListener('click', () => selecteazaCorp(c));
    el.bara.appendChild(b);
    pastile.set(c.id, b);
  }

  function actualizeazaEtichetaZoom() {
    if (el.valZoom) el.valZoom.textContent = `${Math.round((stare.cam.zoom / stare.cam.zoomImplicit) * 100)}%`;
  }

  function actualizeazaStareUrmarire() {
    if (el.stareUrm) el.stareUrm.textContent = stare.urmarit ? `Urmărire: ${stare.urmarit.nume}` : 'Vedere de ansamblu';
    if (el.fisaInd) el.fisaInd.textContent = stare.urmarit ? 'Urmărire activă · Trage pentru eliberare' : 'Urmărire oprită · Clic pe planetă';
    for (const [id, b] of pastile) b.classList.toggle('activ', !!stare.urmarit && stare.urmarit.id === id);
  }

  function selecteazaCorp(c) {
    stare.urmarit = c; stare.centrare = true;
    stare.cam.offX = stare.cam.x - c.x;
    stare.cam.offY = stare.cam.y - c.y;
    stare.tintaZoom = c.orb === 0 ? Math.max(stare.cam.zoom, 1.35) : Math.max(stare.cam.zoom, Math.min(3.2, 42 / c.r));
    el.tip.textContent = c.tip; el.nume.textContent = c.nume;
    el.banda.style.background = `linear-gradient(90deg, ${c.col}, ${c.col2})`;
    el.desc.textContent = c.desc; el.fapt.textContent = c.fapt;
    el.date.innerHTML = c.date.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    el.fisa.classList.remove('ascuns');
    actualizeazaStareUrmarire();
    const pastila = pastile.get(c.id);
    if (pastila) pastila.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
  }

  function inchideFisa() {
    el.fisa.classList.add('ascuns');
    stare.urmarit = null; stare.tintaZoom = null;
    actualizeazaStareUrmarire();
  }

  function reseteazaVederea() {
    inchideFisa();
    stare.cam.x = 0; stare.cam.y = 0; stare.cam.offX = 0; stare.cam.offY = 0;
    stare.cam.zoom = stare.cam.zoomImplicit;
    actualizeazaEtichetaZoom();
  }

  function comutaPauza() {
    stare.pauza = !stare.pauza;
    el.iconPauza.textContent = stare.pauza ? '▶' : '❚❚';
    el.textPauza.textContent = stare.pauza ? 'Pornește' : 'Pauză';
  }

  el.btnPauza.addEventListener('click', comutaPauza);
  el.btnReset.addEventListener('click', reseteazaVederea);
  el.btnInchide.addEventListener('click', inchideFisa);
  el.btnZPlus.addEventListener('click', () => { stare.tintaZoom = null; aplicaZoomLaPunct(1.25, stare.vw * 0.5, stare.vh * 0.5); });
  el.btnZMinus.addEventListener('click', () => { stare.tintaZoom = null; aplicaZoomLaPunct(1 / 1.25, stare.vw * 0.5, stare.vh * 0.5); });
  el.slider.addEventListener('input', () => {
    stare.viteza = parseFloat(el.slider.value);
    el.valVit.textContent = `${stare.viteza.toFixed(1).replace('.', ',')}×`;
  });

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); comutaPauza(); }
    else if (e.key === 'Escape') inchideFisa();
  });

  function bucla(acum) {
    if (!stare.vizibil) return;
    const dt = Math.min((acum - stare.ultimulTimp) / 1000, 0.05);
    stare.ultimulTimp = acum;
    if (!stare.pauza) stare.timpSim += dt * stare.viteza;
    actualizeazaPozitii();
    if (stare.urmarit) {
      const k = 1 - Math.exp(-8 * dt);
      if (stare.centrare) {
        const decalajEcran = stare.vw > 960 ? 140 / stare.cam.zoom : 0;
        stare.cam.offX += (decalajEcran - stare.cam.offX) * k;
        stare.cam.offY += (0 - stare.cam.offY) * k;
      }
      stare.cam.x = stare.urmarit.x + stare.cam.offX;
      stare.cam.y = stare.urmarit.y + stare.cam.offY;
      if (stare.tintaZoom) {
        stare.cam.zoom += (stare.tintaZoom - stare.cam.zoom) * k;
        if (Math.abs(stare.tintaZoom - stare.cam.zoom) < 0.01) stare.tintaZoom = null;
        actualizeazaEtichetaZoom();
      }
    }
    const an = 2026 + Math.floor((stare.timpSim * 0.78 * 0.42) / (Math.PI * 2));
    if (el.dataSim && el.dataSim._an !== an) { el.dataSim._an = an; el.dataSim.textContent = `Anul ${an}`; }
    deseneaza();
    stare.rafId = requestAnimationFrame(bucla);
  }

  function porneste() {
    if (stare.rafId) return;
    stare.ultimulTimp = performance.now();
    stare.rafId = requestAnimationFrame(bucla);
  }

  document.addEventListener('visibilitychange', () => {
    stare.vizibil = !document.hidden;
    if (!stare.vizibil) { cancelAnimationFrame(stare.rafId); stare.rafId = 0; }
    else porneste();
  });
  window.addEventListener('resize', () => { redimensioneaza(); actualizeazaEtichetaZoom(); });
  actualizeazaPozitii();
  redimensioneaza();
  actualizeazaEtichetaZoom();
  porneste();
})();
