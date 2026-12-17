;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// Lecciones de «Aprende a Dibujar». Cada lección es una lista de pasos; cada paso añade trazos.
// Tipos de paso:  tinta (línea definitiva) · guia (línea de ayuda, suave, se borra al final) · sombra (rayado).
// Un paso con «borrar: true» borra las líneas de ayuda, como con la goma.
// Coordenadas: lienzo de 1000 × 1000 (salvo que la lección diga otra cosa).
'use strict';
(function (raiz) {
  const T = raiz.Trazos || (typeof require !== 'undefined' ? require('./trazos.js') : null);
  const {
    linea, poli, elipse, circulo, suave, ruta, param, espiral, rect, capsula, poligono, estrella,
    feston, hoja, tubo, quitarDentro, soloDentro, mover, escalar, rotar, espejo, simetrico, radial, rayar, punteado,
  } = T;

  const LECCIONES = [];
  // Encuadre automático: centra el dibujo y lo agranda para que llene el lienzo con un margen cómodo.
  function encuadrar(o) {
    const W = o.ancho || 1000, H = o.alto || 1000, M = o.margen ?? 70;
    const todos = o.pasos.flatMap((p) => p.d);
    if (!todos.length) return;
    const c = T.caja(todos);
    const s = Math.min((W - 2 * M) / c.w, (H - 2 * M) / c.h, o.maxEscala ?? 1.5);
    const dx = W / 2 - (c.x0 + c.w / 2) * s, dy = H / 2 - (c.y0 + c.h / 2) * s;
    for (const p of o.pasos) p.d = p.d.map((t) => t.map(([x, y]) => [Math.round((x * s + dx) * 10) / 10, Math.round((y * s + dy) * 10) / 10]));
  }
  const L = (o) => { o.pasos.forEach((p) => { p.d = todo(p.d); }); if (o.encuadre !== false) encuadrar(o); LECCIONES.push(o); return o; };
  const paso = (es, en, d, tipo = 'tinta') => ({ t: [es, en], d, tipo });
  const guia = (es, en, d) => paso(es, en, d, 'guia');
  const sombra = (es, en, d) => paso(es, en, d, 'sombra');
  const borrar = (es = 'Borra con la goma las líneas de ayuda. ¡Mira qué limpio queda tu dibujo!',
    en = 'Erase the helper lines. Look how clean your drawing is now!') => ({ t: [es, en], d: [], tipo: 'borrar', borrar: true });
  // Gota de agua (punta arriba).
  const gota = (x, y, s = 1) => ruta(`M${x},${y - 34 * s} C${x + 6 * s},${y - 18 * s} ${x + 22 * s},${y - 2 * s} ${x + 22 * s},${y + 12 * s} C${x + 22 * s},${y + 26 * s} ${x + 11 * s},${y + 34 * s} ${x},${y + 34 * s} C${x - 11 * s},${y + 34 * s} ${x - 22 * s},${y + 26 * s} ${x - 22 * s},${y + 12 * s} C${x - 22 * s},${y - 2 * s} ${x - 6 * s},${y - 18 * s} ${x},${y - 34 * s}`);
  const sonrisa = (x, y, w, h = w * 0.55) => elipse(x, y - h * 0.4, w / 2, h, 0, 20, 160);
  const ojoFeliz = (x, y, w = 36) => elipse(x, y + w * 0.3, w / 2, w * 0.45, 0, 200, 340);
  // Junta trazos sueltos o listas de trazos (con cualquier anidamiento) en una sola lista de trazos.
  const esPunto = (a) => Array.isArray(a) && typeof a[0] === 'number';
  const esTrazo = (a) => Array.isArray(a) && esPunto(a[0]);
  function todo(...xs) {
    const out = [];
    const ir = (x) => { if (!Array.isArray(x) || !x.length) return; if (esTrazo(x)) out.push(x); else x.forEach(ir); };
    xs.forEach(ir);
    return out;
  }

  // ======================================================================
  // NIVEL 1 · PRIMEROS TRAZOS
  // ======================================================================

  L({
    id: 'calentamiento', nivel: 1, cat: 'fundamentos',
    titulo: ['Calentamiento: rectas, olas y bucles', 'Warm-up: lines, waves and loops'],
    desc: ['Suelta la mano con los trazos que forman todos los dibujos.', 'Loosen up with the strokes every drawing is made of.'],
    pasos: [
      paso('Traza dos líneas tumbadas, de izquierda a derecha, sin levantar el lápiz.', 'Draw two lying-down lines, left to right, without lifting your pencil.',
        todo(linea(150, 110, 850, 110), linea(150, 175, 850, 175))),
      paso('Ahora líneas de pie: de arriba abajo, todas igual de largas.', 'Now standing lines: from top to bottom, all the same length.',
        todo(...[200, 320, 440, 560, 680, 800].map((x) => linea(x, 240, x, 350)))),
      paso('Haz olas suaves, como el mar en calma.', 'Make soft waves, like a calm sea.',
        suave([150, 470, 220, 420, 290, 470, 360, 520, 430, 470, 500, 420, 570, 470, 640, 520, 710, 470, 780, 420, 850, 470])),
      paso('Ahora montañas en zigzag: arriba, abajo, arriba, abajo…', 'Now zigzag mountains: up, down, up, down…',
        poli(150, 660, 220, 580, 290, 660, 360, 580, 430, 660, 500, 580, 570, 660, 640, 580, 710, 660, 780, 580, 850, 660)),
      paso('Y para terminar, bucles: como una cuerda que da vueltas.', 'And to finish, loops: like a rope that twirls.',
        param((u) => { const a = u * Math.PI * 2 * 6; return [150 + 18.6 * a - 40 * Math.sin(a), 830 - 45 * Math.cos(a)]; }, 0, 1, 520)),
    ],
  });

  L({
    id: 'circulos', nivel: 1, cat: 'fundamentos',
    titulo: ['Círculos, óvalos y espirales', 'Circles, ovals and spirals'],
    desc: ['La forma más importante del dibujo: ¡redonda!', 'The most important shape in drawing: round!'],
    pasos: [
      paso('Dibuja tres círculos. Empieza arriba y gira sin parar hasta volver al principio.', 'Draw three circles. Start at the top and go round until you are back at the start.',
        todo(circulo(210, 200, 100), circulo(500, 200, 100), circulo(790, 200, 100))),
      paso('Ahora óvalos: círculos aplastados, como un huevo tumbado.', 'Now ovals: squashed circles, like an egg lying down.',
        todo(elipse(210, 480, 120, 70), elipse(500, 480, 120, 70), elipse(790, 480, 120, 70))),
      paso('Una espiral: empieza en el centro y ve abriendo vueltas.', 'A spiral: start in the middle and open up the turns.',
        espiral(290, 780, 160, 3.2, -90)),
      paso('Y una diana: un círculo pequeño, otro mediano y otro grande.', 'And a target: a small circle, a medium one and a big one.',
        todo(circulo(720, 780, 45), circulo(720, 780, 100), circulo(720, 780, 155))),
    ],
  });

  L({
    id: 'sol', nivel: 1, cat: 'naturaleza',
    titulo: ['El sol sonriente', 'The smiling sun'],
    desc: ['Un círculo, unos rayos… ¡y una gran sonrisa!', 'A circle, some rays… and a big smile!'],
    colores: ['#ffd23f', '#ff9f1c', '#f25c54'],
    pasos: [
      paso('Dibuja un círculo grande en el centro de la hoja.', 'Draw a big circle in the middle of the page.', circulo(500, 500, 200)),
      paso('Alrededor, rayos cortos, como las horas de un reloj.', 'Around it, short rays, like the hours on a clock.', radial(linea(500, 260, 500, 150), 12)),
      paso('Dos ojitos cerrados y felices.', 'Two happy closed eyes.', todo(ojoFeliz(430, 450, 60), ojoFeliz(570, 450, 60))),
      paso('Una sonrisa grande.', 'A big smile.', sonrisa(500, 560, 170, 70)),
      paso('Y dos mofletes redondos.', 'And two round cheeks.', todo(circulo(380, 545, 28), circulo(620, 545, 28))),
    ],
  });

  const nube = (dx = 0, dy = 0, s = 1) => escalar(mover(ruta('M300,440 C232,440 228,352 304,354 C300,282 392,262 432,310 C452,222 590,212 606,298 C672,268 742,322 716,382 C770,392 764,446 706,446 Z'), dx, dy), s, 500 + dx, 350 + dy);
  L({
    id: 'nube', nivel: 1, cat: 'naturaleza',
    titulo: ['Nube con lluvia', 'Rain cloud'],
    desc: ['Bultitos redondos para la nube y gotas para la lluvia.', 'Round bumps for the cloud and drops for the rain.'],
    colores: ['#9ad1f5', '#5aa9e6', '#ffffff'],
    pasos: [
      paso('Dibuja la nube con bultitos: uno, dos, tres, cuatro… y una línea abajo.', 'Draw the cloud with bumps: one, two, three, four… and a line underneath.', nube()),
      paso('Ponle cara: ojos dormilones y una sonrisa.', 'Give it a face: sleepy eyes and a smile.', todo(ojoFeliz(450, 370, 44), ojoFeliz(570, 370, 44), sonrisa(510, 410, 60, 26))),
      paso('Ahora las gotas: con punta arriba y redondas abajo.', 'Now the drops: pointy at the top and round at the bottom.',
        todo(gota(360, 560), gota(500, 620), gota(640, 570), gota(420, 730), gota(580, 760))),
      paso('Un charco en el suelo.', 'A puddle on the ground.', todo(elipse(500, 890, 230, 40), elipse(500, 890, 120, 18))),
    ],
  });

  const flor = (cx, cy, s = 1) => todo(circulo(cx, cy, 60 * s), radial(elipse(cx, cy - 135 * s, 55 * s, 75 * s), 6, cx, cy));
  L({
    id: 'flor', nivel: 1, cat: 'naturaleza',
    titulo: ['Una flor', 'A flower'],
    desc: ['Pétalos alrededor de un círculo, como un reloj.', 'Petals around a circle, like a clock.'],
    colores: ['#ff70a6', '#ffd670', '#70d6ff', '#8ac926'],
    pasos: [
      paso('Un círculo para el centro de la flor.', 'A circle for the middle of the flower.', circulo(500, 340, 60)),
      paso('Seis pétalos alrededor: arriba, abajo y a los lados.', 'Six petals around it: top, bottom and sides.', radial(elipse(500, 340 - 135, 55, 75), 6, 500, 340)),
      paso('El tallo: una línea larga hacia abajo.', 'The stem: a long line going down.', suave(500, 550, 488, 680, 506, 800, 500, 900)),
      paso('Dos hojas a los lados del tallo.', 'Two leaves on the sides of the stem.', todo(hoja(492, 730, 330, 640, 0.32), hoja(504, 810, 660, 720, 0.32))),
      paso('Y el suelo.', 'And the ground.', suave(280, 905, 500, 895, 720, 905)),
    ],
  });

  L({
    id: 'casa', nivel: 1, cat: 'objetos',
    titulo: ['Mi casa', 'My house'],
    desc: ['Un cuadrado, un triángulo… ¡y a vivir!', 'A square, a triangle… and move in!'],
    colores: ['#f4a261', '#e76f51', '#2a9d8f', '#e9c46a'],
    pasos: [
      paso('Dibuja un cuadrado grande: las paredes.', 'Draw a big square: the walls.', rect(300, 480, 700, 850)),
      paso('Encima, un triángulo: el tejado.', 'On top, a triangle: the roof.', poli([260, 485, 500, 265, 740, 485], true)),
      paso('La puerta, con su pomo.', 'The door, with its knob.', todo(poli(450, 850, 450, 700, 550, 700, 550, 850), circulo(530, 780, 8))),
      paso('Dos ventanas con cruz.', 'Two windows with a cross.', todo(rect(335, 560, 425, 640), linea(380, 560, 380, 640), linea(335, 600, 425, 600),
        rect(575, 560, 665, 640), linea(620, 560, 620, 640), linea(575, 600, 665, 600))),
      paso('La chimenea y su humo.', 'The chimney and its smoke.', todo(poli(612, 372, 612, 300, 662, 300, 662, 418), suave(637, 285, 612, 240, 650, 200, 618, 160, 660, 115))),
      paso('El suelo, y ya puedes entrar.', 'The ground, and now you can go in.', linea(180, 850, 820, 850)),
    ],
  });

  L({
    id: 'pez', nivel: 1, cat: 'animales',
    titulo: ['El pez burbujas', 'Bubble fish'],
    desc: ['Un óvalo con cola que nada en el mar.', 'An oval with a tail swimming in the sea.'],
    colores: ['#ff9f1c', '#2ec4b6', '#cbf3f0'],
    pasos: [
      paso('El cuerpo: una forma de limón, con punta delante.', 'The body: a lemon shape, pointy at the front.', ruta('M240,500 Q445,300 650,500 Q445,700 240,500')),
      paso('La cola: un triángulo detrás.', 'The tail: a triangle at the back.', poli([650, 500, 800, 400, 780, 500, 800, 600], true)),
      paso('El ojo con su pupila y la boquita.', 'The eye with its pupil, and the little mouth.', todo(circulo(340, 470, 24), circulo(346, 472, 9), sonrisa(275, 525, 36, 16))),
      paso('Las aletas: una arriba y otra abajo.', 'The fins: one on top and one below.', todo(ruta('M410,405 Q470,310 565,430'), ruta('M450,595 Q470,660 540,580'))),
      paso('Escamas: arcos pequeños, como sonrisas.', 'Scales: small arcs, like smiles.', todo(
        ...[[470, 460], [540, 460], [505, 515], [575, 515], [470, 565], [540, 565]].map(([x, y]) => elipse(x, y, 26, 22, 0, 290, 430)),
        suave(400, 430, 420, 500, 400, 570))),
      paso('Y burbujas que suben.', 'And bubbles rising up.', todo(circulo(200, 380, 16), circulo(165, 290, 24), circulo(210, 200, 12))),
    ],
  });

  const conchaCaracol = circulo(560, 500, 160);
  L({
    id: 'caracol', nivel: 1, cat: 'animales',
    titulo: ['El caracol', 'The snail'],
    desc: ['Una espiral para la concha, como en los mandalas del mar.', 'A spiral for the shell, like in the sea mandalas.'],
    colores: ['#f4a259', '#8cb369', '#f4e285'],
    pasos: [
      paso('La concha: un círculo grande.', 'The shell: a big circle.', conchaCaracol),
      paso('Dentro, una espiral que gira hacia el centro.', 'Inside, a spiral turning into the middle.', espiral(560, 500, 125, 2.4, 160)),
      paso('El cuerpo: alargado por debajo de la concha, y sube hasta la cabeza.', 'The body: long under the shell, rising up to the head.',
        quitarDentro(todo(suave([830, 640, 720, 662, 500, 664, 300, 662, 228, 640, 214, 560, 232, 470, 282, 440, 330, 472, 360, 560, 410, 610]), suave(700, 600, 770, 625, 830, 640)), conchaCaracol[0])),
      paso('Dos antenas con bolitas en la punta.', 'Two feelers with little balls at the tips.', todo(suave(250, 448, 240, 390, 222, 340), circulo(220, 326, 14), suave(300, 444, 312, 390, 326, 338), circulo(330, 324, 14))),
      paso('Ojos y sonrisa.', 'Eyes and a smile.', todo(circulo(258, 500, 10), circulo(308, 500, 10), sonrisa(285, 560, 50, 22))),
      paso('Unas hojas de hierba.', 'Some blades of grass.', todo(suave(140, 690, 130, 620, 100, 580), suave(170, 690, 175, 610, 200, 570), suave(860, 690, 850, 630, 880, 590), suave(890, 690, 900, 640, 925, 610))),
    ],
  });

  L({
    id: 'patrones', nivel: 1, cat: 'mandalas',
    titulo: ['Patrones que se repiten', 'Repeating patterns'],
    desc: ['La base de los mandalas: repetir una forma muchas veces.', 'The basis of mandalas: repeat a shape many times.'],
    pasos: [
      paso('Una fila de círculos, todos del mismo tamaño.', 'A row of circles, all the same size.', todo(...[160, 275, 390, 505, 620, 735, 850].map((x) => circulo(x, 140, 45)))),
      paso('Una fila de triángulos, como dientes de sierra.', 'A row of triangles, like saw teeth.', poli(120, 360, 180, 270, 240, 360, 300, 270, 360, 360, 420, 270, 480, 360, 540, 270, 600, 360, 660, 270, 720, 360, 780, 270, 840, 360, 880, 300)),
      paso('Olas con un punto dentro de cada una.', 'Waves with a dot inside each one.', todo(
        ...[0, 1, 2, 3, 4, 5].map((k) => elipse(195 + k * 125, 520, 62, 55, 0, 180, 360)), ...[0, 1, 2, 3, 4, 5].map((k) => circulo(195 + k * 125, 500, 10)))),
      paso('Florecitas de cinco pétalos.', 'Little five-petal flowers.', todo(...[200, 400, 600, 800].flatMap((x) => [...circulo(x, 700, 16), ...radial(elipse(x, 700 - 42, 18, 26), 5, x, 700)]))),
      paso('Y escamas de sirena para terminar.', 'And mermaid scales to finish.', todo(...[0, 1, 2, 3, 4, 5, 6].map((k) => elipse(150 + k * 117, 870, 58, 58, 0, 0, 180)), ...[0, 1, 2, 3, 4, 5].map((k) => elipse(208 + k * 117, 920, 58, 58, 0, 0, 180)))),
    ],
  });

  // ======================================================================
  // NIVEL 2 · FORMAS DIVERTIDAS
  // ======================================================================

  const cabezaGato = circulo(500, 330, 150);
  const patasGato = todo(capsula(408, 640, 478, 868, 34), capsula(522, 640, 592, 868, 34));
  L({
    id: 'gato', nivel: 2, cat: 'animales',
    titulo: ['El gato', 'The cat'],
    desc: ['Círculos y triángulos se convierten en un gatito.', 'Circles and triangles turn into a kitten.'],
    colores: ['#f4a261', '#e9c46a', '#ffb4a2'],
    pasos: [
      paso('Un círculo grande para la cabeza.', 'A big circle for the head.', cabezaGato),
      paso('Las orejas: dos triángulos encima.', 'The ears: two triangles on top.', simetrico(todo(poli(390, 232, 368, 98, 470, 186), quitarDentro(poli(400, 210, 385, 132, 445, 180), cabezaGato[0])))),
      paso('Los ojos: dos óvalos con la pupila alargada.', 'The eyes: two ovals with long pupils.', simetrico(todo(elipse(440, 315, 30, 38), elipse(440, 318, 9, 26)))),
      paso('La nariz y la boca en forma de «w».', 'The nose and a «w»-shaped mouth.', todo(poli([486, 370, 514, 370, 500, 386], true), linea(500, 386, 500, 400), ruta('M462,398 Q481,425 500,400 Q519,425 538,398'))),
      paso('Los bigotes: tres a cada lado.', 'The whiskers: three on each side.', simetrico(todo(linea(420, 380, 300, 355), linea(420, 395, 295, 400), linea(420, 410, 305, 445)))),
      paso('El cuerpo, como un huevo detrás de la cabeza.', 'The body, like an egg behind the head.', quitarDentro(elipse(500, 650, 175, 195, 0, -90, 270), cabezaGato[0], patasGato)),
      paso('Las patas delanteras: dos «u» largas.', 'The front legs: two long «u» shapes.', quitarDentro(patasGato, cabezaGato[0])),
      paso('Y una cola larga y curvada.', 'And a long, curly tail.', quitarDentro(tubo([650, 790, 760, 760, 810, 640, 770, 520], [46, 30]), elipse(500, 650, 175, 195)[0])),
    ],
  });

  const cuerpoBuho = ruta('M300,330 L330,190 Q420,250 500,250 Q580,250 670,190 L700,330 C770,450 750,700 640,780 Q500,860 360,780 C250,700 230,450 300,330 Z');
  L({
    id: 'buho', nivel: 2, cat: 'animales',
    titulo: ['El búho sabio', 'The wise owl'],
    desc: ['Un huevo con orejas y unos ojos enormes.', 'An egg with ears and huge eyes.'],
    colores: ['#a47148', '#e6ccb2', '#ffd166', '#6b9080'],
    pasos: [
      paso('El cuerpo: como un huevo con dos puntas de orejas.', 'The body: like an egg with two pointy ear tufts.', cuerpoBuho),
      paso('Dos ojos grandes, redondos.', 'Two big, round eyes.', todo(circulo(410, 400, 85), circulo(590, 400, 85))),
      paso('Las pupilas con un brillo blanco.', 'The pupils with a white sparkle.', todo(circulo(420, 405, 38), circulo(580, 405, 38), circulo(432, 390, 10), circulo(592, 390, 10))),
      paso('El pico: un triangulito hacia abajo.', 'The beak: a little triangle pointing down.', poli([472, 478, 528, 478, 500, 540], true)),
      paso('Las alas a los lados.', 'The wings on the sides.', simetrico(ruta('M305,470 Q268,620 372,730 Q362,585 305,470'))),
      paso('Plumas en la barriga: arcos pequeños.', 'Feathers on the belly: small arcs.', todo(...[[460, 600], [540, 600], [420, 660], [500, 660], [580, 660], [460, 720], [540, 720]].map(([x, y]) => elipse(x, y, 30, 22, 0, 20, 160)))),
      paso('La rama donde se posa, con sus deditos.', 'The branch it sits on, with its little toes.', todo(
        quitarDentro(tubo([120, 815, 500, 830, 880, 805], 46, true), cuerpoBuho[0]),
        ...[440, 560].flatMap((x) => [0, 1, 2].map((k) => elipse(x - 22 + k * 22, 800, 11, 22, 0, -180, 0)))),
      ),
    ],
  });

  const caparazon = todo(elipse(480, 520, 240, 215, 0, 180, 360), linea(240, 520, 720, 520));
  const domoTortuga = [...elipse(480, 520, 240, 215, 0, 180, 360)[0], [240, 600], [720, 600]];
  L({
    id: 'tortuga', nivel: 2, cat: 'animales',
    titulo: ['La tortuga marina', 'The sea turtle'],
    desc: ['Como en «Mandalas del Mar»: una cúpula llena de formas.', 'Like in «Sea Mandalas»: a dome full of shapes.'],
    libro: 'Mandalas del Mar - Tortugas y Caracolas',
    colores: ['#2a9d8f', '#8ab17d', '#e9c46a', '#f4a261'],
    pasos: [
      paso('El caparazón: media luna hacia arriba con una línea debajo.', 'The shell: a half circle facing up, with a line underneath.', caparazon),
      paso('El borde del caparazón: una curva por debajo.', 'The edge of the shell: a curve underneath.', suave(225, 520, 300, 572, 480, 590, 660, 572, 735, 520)),
      paso('Un hexágono en el centro y líneas hacia el borde.', 'A hexagon in the middle and lines to the edge.', todo(poligono(480, 420, 72, 6, 0),
        linea(552, 420, 690, 400), linea(408, 420, 270, 400), linea(516, 482, 560, 520), linea(444, 482, 400, 520), linea(516, 358, 570, 320), linea(444, 358, 390, 320))),
      paso('La cabeza redonda y el cuello que sale del caparazón.', 'The round head and the neck coming out of the shell.', todo(circulo(830, 455, 68), quitarDentro(tubo([640, 530, 720, 505, 800, 470], 74, false), circulo(830, 455, 68)[0], domoTortuga))),
      paso('Las aletas: delante y detrás.', 'The flippers: front and back.', todo(ruta('M610,585 Q700,640 720,720 Q640,700 560,592'), ruta('M360,585 Q300,650 250,690 Q330,690 410,592'))),
      paso('El ojo, la sonrisa y la colita.', 'The eye, the smile and the little tail.', todo(circulo(848, 438, 12), sonrisa(840, 488, 50, 20), poli(240, 535, 180, 560, 246, 566))),
    ],
  });

  const cabezaConeja = circulo(500, 380, 140);
  const orejaConeja = rotar(elipse(440, 170, 48, 125), -12, 440, 260);
  const cuerpoConeja = elipse(500, 680, 170, 200);
  L({
    id: 'conejita', nivel: 2, cat: 'animales',
    titulo: ['La conejita cocinera', 'The baker bunny'],
    desc: ['La protagonista de «Días Acogedores de la Conejita».', 'The star of «Cosy Days with the Bunny».'],
    libro: 'Días Acogedores de la Conejita',
    colores: ['#f8edeb', '#fec5bb', '#fcd5ce', '#a8dadc'],
    pasos: [
      paso('La cabeza: un círculo.', 'The head: a circle.', cabezaConeja),
      paso('Dos orejas largas, un poco inclinadas.', 'Two long ears, slightly tilted.', simetrico(todo(quitarDentro(orejaConeja, cabezaConeja[0]), quitarDentro(escalar(orejaConeja, 0.55, 440, 190), cabezaConeja[0])))),
      paso('Los ojos brillantes, la nariz y la boquita.', 'Shiny eyes, the nose and the little mouth.', todo(simetrico(todo(elipse(450, 370, 16, 22), circulo(455, 362, 5))), elipse(500, 412, 16, 10), ruta('M500,422 L500,436 M478,440 Q489,452 500,436 Q511,452 522,440'))),
      paso('Los mofletes.', 'The cheeks.', simetrico(circulo(420, 430, 24))),
      paso('El cuerpo, como una pera debajo de la cabeza.', 'The body, like a pear under the head.', quitarDentro(cuerpoConeja, cabezaConeja[0])),
      paso('El delantal de cocinera, con su bolsillo.', 'Her baker apron, with a pocket.', quitarDentro(todo(ruta('M420,540 L410,760 Q500,800 590,760 L580,540'), capsula(455, 640, 545, 700, 14)), cabezaConeja[0])),
      paso('Los bracitos y los pies.', 'The little arms and the feet.', todo(simetrico(todo(ruta('M345,600 Q330,680 380,700'), elipse(420, 885, 70, 35)))) ),
    ],
  });

  const cuerpoMariposa = elipse(500, 520, 22, 170);
  const alaSup = quitarDentro(ruta('M505,420 C600,250 820,180 850,300 C880,420 700,480 505,500 Z'), cuerpoMariposa[0]);
  const alaInf = quitarDentro(ruta('M505,510 C700,520 800,620 740,720 C680,800 560,720 505,580 Z'), cuerpoMariposa[0]);
  L({
    id: 'mariposa', nivel: 2, cat: 'animales',
    titulo: ['La mariposa', 'The butterfly'],
    desc: ['Simetría: lo que dibujas a un lado, lo repites al otro.', 'Symmetry: what you draw on one side, you repeat on the other.'],
    libro: 'Mandalas de Flores y Mariposas',
    colores: ['#9b5de5', '#f15bb5', '#fee440', '#00bbf9'],
    pasos: [
      paso('El cuerpo: un óvalo largo y estrecho.', 'The body: a long, narrow oval.', cuerpoMariposa),
      paso('La cabeza y las antenas.', 'The head and the feelers.', todo(circulo(500, 318, 34), simetrico(todo(suave(512, 288, 540, 220, 580, 170), circulo(588, 160, 12))))),
      paso('Las alas de arriba, iguales a cada lado.', 'The top wings, the same on each side.', simetrico(alaSup)),
      paso('Las alas de abajo, más pequeñas.', 'The bottom wings, smaller.', simetrico(alaInf)),
      paso('Dibujos en las alas: círculos y una línea por dentro.', 'Patterns on the wings: circles and a line inside.', simetrico(todo(escalar(ruta('M505,420 C600,250 820,180 850,300 C880,420 700,480 505,500 Z'), 0.62, 690, 350), circulo(705, 345, 34), circulo(665, 640, 30), circulo(780, 290, 12)))),
    ],
  });

  const sombrero = ruta('M210,490 C200,200 800,200 790,490 Q500,550 210,490 Z');
  L({
    id: 'casita-seta', nivel: 2, cat: 'fantasia',
    titulo: ['La casita seta', 'The mushroom house'],
    desc: ['Del «Bosque Mágico de Casitas Seta».', 'From «Magic Forest of Mushroom Houses».'],
    libro: 'Bosque Mágico de Casitas Seta',
    colores: ['#e63946', '#f1faee', '#a8dadc', '#8ac926'],
    pasos: [
      paso('El sombrero: una cúpula grande y redondeada.', 'The cap: a big, rounded dome.', sombrero),
      paso('El tronco-casa, debajo del sombrero.', 'The trunk-house, under the cap.', quitarDentro(ruta('M330,500 C320,620 300,760 290,860 L710,860 C700,760 680,620 670,500'), sombrero[0])),
      paso('La puerta con forma de arco y su pomo.', 'The arched door and its knob.', todo(ruta('M440,860 L440,735 C440,662 560,662 560,735 L560,860'), circulo(540, 790, 9))),
      paso('Una ventana redonda.', 'A round window.', todo(circulo(625, 640, 42), linea(583, 640, 667, 640), linea(625, 598, 625, 682))),
      paso('Lunares en el sombrero.', 'Spots on the cap.', soloDentro(todo(circulo(360, 380, 40), circulo(500, 300, 46), circulo(640, 380, 36), circulo(270, 455, 18), circulo(735, 450, 20), circulo(540, 440, 24)), sombrero[0])),
      paso('Hierba, un caminito de piedras y una seta pequeña.', 'Grass, a stone path and a tiny mushroom.', todo(linea(120, 860, 880, 860), elipse(500, 905, 60, 18), elipse(470, 955, 70, 20), ruta('M760,860 L765,800 M730,805 Q790,740 850,805 Z'), ruta('M150,860 Q140,820 120,800 M180,860 Q185,815 205,795'))),
    ],
  });

  const copaArbol = feston(500, 330, 290, 220, 11, 0.13);
  L({
    id: 'arbol', nivel: 2, cat: 'naturaleza',
    titulo: ['El árbol frutal', 'The fruit tree'],
    desc: ['Un tronco que se abre en ramas y una copa esponjosa.', 'A trunk that splits into branches and a fluffy top.'],
    colores: ['#6a994e', '#a7c957', '#bc4749', '#8d6346'],
    pasos: [
      paso('La copa: una nube grande de bultos.', 'The top: a big bumpy cloud.', copaArbol),
      paso('El tronco: más ancho abajo, con raíces.', 'The trunk: wider at the bottom, with roots.', quitarDentro(todo(suave(440, 500, 438, 700, 420, 820, 350, 885), suave(560, 500, 562, 700, 580, 820, 650, 885)), copaArbol[0])),
      paso('Dos ramas que se asoman entre las hojas.', 'Two branches peeking out between the leaves.', todo(ruta('M440,600 Q400,560 350,560'), ruta('M561,640 Q610,600 660,600'))),
      paso('Un agujero para el búho y unas vetas.', 'A hole for the owl and some grain lines.', todo(elipse(510, 680, 28, 36), suave(470, 760, 465, 800, 455, 840), suave(540, 600, 545, 630))),
      paso('Frutas redondas en la copa.', 'Round fruits in the top.', todo(...[[350, 280], [470, 220], [600, 260], [660, 370], [420, 380], [540, 360], [300, 400]].map(([x, y]) => todo(circulo(x, y, 24), linea(x, y - 24, x + 6, y - 38))))),
      paso('Y la hierba.', 'And the grass.', suave(200, 885, 500, 875, 800, 885)),
    ],
  });

  const carroceria = ruta('M150,620 L150,545 Q150,505 200,498 L300,490 L380,382 Q394,362 420,362 L640,362 Q664,362 680,382 L760,490 L830,500 Q870,506 870,550 L870,620 Z');
  L({
    id: 'coche', nivel: 2, cat: 'objetos',
    titulo: ['El coche', 'The car'],
    desc: ['Como el logo de SUCO: ¡brum, brum!', 'Like the SUCO logo: vroom, vroom!'],
    colores: ['#e63946', '#457b9d', '#f1faee', '#1d3557'],
    pasos: [
      paso('La carrocería: una forma alargada con la cabina arriba.', 'The body: a long shape with the cabin on top.', quitarDentro(carroceria, circulo(300, 625, 92)[0], circulo(720, 625, 92)[0])),
      paso('Dos ruedas grandes.', 'Two big wheels.', todo(circulo(300, 625, 75), circulo(720, 625, 75))),
      paso('Los tapacubos.', 'The hubcaps.', todo(circulo(300, 625, 30), circulo(720, 625, 30))),
      paso('Las ventanas.', 'The windows.', todo(poli([330, 480, 395, 395, 505, 395, 505, 480], true), poli([530, 480, 530, 395, 635, 395, 715, 480], true))),
      paso('La puerta, la manilla y los faros.', 'The door, the handle and the lights.', todo(linea(518, 480, 518, 600), linea(440, 520, 470, 520), elipse(845, 540, 18, 14), poli(150, 540, 175, 540, 175, 570, 150, 570))),
      paso('La carretera.', 'The road.', todo(linea(80, 700, 920, 700), linea(150, 760, 250, 760), linea(450, 760, 550, 760), linea(750, 760, 850, 760))),
    ],
  });

  const cohete = ruta('M500,110 C605,215 622,385 612,650 L388,650 C378,385 395,215 500,110 Z');
  L({
    id: 'cohete', nivel: 2, cat: 'objetos',
    titulo: ['El cohete espacial', 'The space rocket'],
    desc: ['Cuenta atrás: 3, 2, 1… ¡a dibujar!', 'Countdown: 3, 2, 1… let’s draw!'],
    colores: ['#f1faee', '#e63946', '#457b9d', '#ffb703'],
    pasos: [
      paso('El cuerpo del cohete: alargado y en punta.', 'The rocket’s body: long and pointy.', cohete),
      paso('La ventanilla redonda.', 'The round porthole.', todo(circulo(500, 340, 62), circulo(500, 340, 44))),
      paso('Las aletas a los lados.', 'The fins on the sides.', simetrico(poli(392, 500, 290, 640, 296, 700, 389, 650))),
      paso('El motor y las llamas.', 'The engine and the flames.', todo(poli(430, 650, 410, 705, 590, 705, 570, 650), ruta('M425,705 Q440,790 470,760 Q480,860 500,800 Q520,860 530,760 Q560,790 575,705'))),
      paso('Una franja y estrellas alrededor.', 'A stripe and stars all around.', todo(soloDentro(todo(linea(380, 470, 620, 470), linea(380, 500, 620, 500)), cohete[0]), estrella(200, 220, 40), estrella(800, 300, 32), estrella(220, 780, 28), estrella(790, 760, 36), circulo(160, 480, 8), circulo(860, 520, 8))),
    ],
  });

  const almenas = (x0, x1, y, h, n) => { const w = (x1 - x0) / (n * 2 - 1), a = [x0, y]; for (let k = 0; k < n * 2 - 1; k++) { const xa = x0 + k * w, xb = xa + w; if (k % 2 === 0) a.push(xa, y - h, xb, y - h, xb, y); else a.push(xb, y); } return poli(a); };
  L({
    id: 'castillo', nivel: 2, cat: 'fantasia',
    titulo: ['El castillo', 'The castle'],
    desc: ['Torres, almenas y banderas para un cuento.', 'Towers, battlements and flags for a fairy tale.'],
    colores: ['#cdb4db', '#ffc8dd', '#bde0fe', '#a2d2ff'],
    pasos: [
      paso('El muro central, con almenas arriba.', 'The central wall, with battlements on top.', todo(poli(330, 480, 330, 860, 670, 860, 670, 480), almenas(330, 670, 480, 45, 5))),
      paso('Dos torres a los lados.', 'Two towers on the sides.', todo(rect(200, 360, 330, 860), rect(670, 360, 800, 860))),
      paso('Tejados en punta para las torres.', 'Pointy roofs for the towers.', todo(poli([185, 360, 265, 170, 345, 360], true), poli([655, 360, 735, 170, 815, 360], true))),
      paso('Banderas al viento.', 'Flags in the wind.', todo(linea(265, 170, 265, 100), ruta('M265,100 Q300,90 330,115 Q300,125 265,135'), linea(735, 170, 735, 100), ruta('M735,100 Q770,90 800,115 Q770,125 735,135'))),
      paso('La puerta en arco y las ventanas.', 'The arched door and the windows.', todo(ruta('M440,860 L440,700 C440,620 560,620 560,700 L560,860'), linea(500, 640, 500, 860),
        ruta('M250,520 L250,470 Q265,440 280,470 L280,520 Z'), ruta('M720,520 L720,470 Q735,440 750,470 L750,520 Z'), ruta('M485,560 L485,530 Q500,505 515,530 L515,560 Z'))),
      paso('Piedras y el camino.', 'Stones and the path.', todo(capsula(360, 760, 410, 785, 8), capsula(590, 740, 640, 765, 8), capsula(220, 640, 270, 665, 8), capsula(730, 700, 780, 725, 8), suave(440, 860, 400, 930, 340, 990), suave(560, 860, 610, 930, 680, 990))),
    ],
  });

  const cara = (x, y) => circulo(x, y, 150);
  L({
    id: 'emociones', nivel: 2, cat: 'personas',
    titulo: ['Caras y emociones', 'Faces and feelings'],
    desc: ['Con muy pocas líneas, una cara puede reír, llorar o sorprenderse.', 'With very few lines a face can laugh, cry or be surprised.'],
    pasos: [
      paso('Cuatro círculos para cuatro caras.', 'Four circles for four faces.', todo(cara(270, 270), cara(730, 270), cara(270, 730), cara(730, 730))),
      paso('Alegre: ojos de arco y una gran sonrisa.', 'Happy: arched eyes and a big smile.', todo(ojoFeliz(220, 250, 50), ojoFeliz(320, 250, 50), sonrisa(270, 330, 130, 60))),
      paso('Triste: cejas caídas, boca hacia abajo y una lágrima.', 'Sad: drooping eyebrows, a downturned mouth and a tear.', todo(circulo(680, 260, 12), circulo(780, 260, 12), linea(650, 215, 705, 230), linea(810, 215, 755, 230), elipse(730, 350, 50, 30, 0, 200, 340), gota(690, 300, 0.45))),
      paso('Sorprendida: cejas altas, ojos muy abiertos y boca en «o».', 'Surprised: raised eyebrows, wide-open eyes and an «o» mouth.', todo(circulo(220, 710, 20), circulo(320, 710, 20), ruta('M190,660 Q220,640 250,660'), ruta('M290,660 Q320,640 350,660'), elipse(270, 800, 28, 36))),
      paso('Enfadada: cejas en «v» y boca apretada.', 'Angry: «v» eyebrows and a tight mouth.', todo(circulo(680, 720, 13), circulo(780, 720, 13), linea(640, 670, 712, 700), linea(820, 670, 748, 700), suave(680, 810, 705, 800, 730, 805, 755, 800, 780, 810))),
    ],
  });

  const cuerpoDino = elipse(560, 640, 230, 150);
  const cuelloDino = tubo([420, 580, 340, 450, 310, 290], [120, 80], false);
  const cabezaDino = elipse(285, 245, 95, 70, -10);
  L({
    id: 'dinosaurio', nivel: 2, cat: 'animales',
    titulo: ['El dinosaurio de cuello largo', 'The long-neck dinosaur'],
    desc: ['De «Aventura Prehistórica»: un óvalo, un cuello largo y una cola.', 'From «Prehistoric Adventure»: an oval, a long neck and a tail.'],
    libro: 'Aventura Prehistórica con Dinosaurios',
    colores: ['#90be6d', '#43aa8b', '#f9c74f', '#577590'],
    pasos: [
      paso('El cuerpo: un óvalo grande.', 'The body: a big oval.', cuerpoDino),
      paso('Un cuello largo que sube hacia la izquierda.', 'A long neck going up to the left.', quitarDentro(cuelloDino, cuerpoDino[0], cabezaDino[0])),
      paso('La cabeza al final del cuello.', 'The head at the end of the neck.', cabezaDino),
      paso('La cola: larga y cada vez más fina.', 'The tail: long and thinner and thinner.', quitarDentro(tubo([740, 620, 850, 650, 930, 600, 960, 520], [110, 8]), cuerpoDino[0])),
      paso('Cuatro patas gorditas.', 'Four chubby legs.', quitarDentro(todo(capsula(380, 700, 460, 880, 30), capsula(480, 720, 560, 890, 30), capsula(610, 720, 690, 890, 30), capsula(700, 700, 780, 870, 30)), cuerpoDino[0])),
      paso('El ojo, la sonrisa y manchas en la espalda.', 'The eye, the smile and spots on its back.', todo(circulo(300, 225, 12), sonrisa(240, 275, 70, 25), circulo(520, 560, 30), circulo(610, 530, 22), circulo(650, 610, 28), circulo(470, 630, 18))),
    ],
  });

  const petaloPunta = (r0, r1, ancho) => ruta(`M500,${500 - r0} Q${500 + ancho},${500 - (r0 + r1) / 2} 500,${500 - r1} Q${500 - ancho},${500 - (r0 + r1) / 2} 500,${500 - r0}`);
  L({
    id: 'mandala-8', nivel: 2, cat: 'mandalas',
    titulo: ['Mi primer mandala', 'My first mandala'],
    desc: ['Círculos de ayuda y pétalos repetidos ocho veces.', 'Helper circles and petals repeated eight times.'],
    libro: 'Mandalas de Flores y Mariposas',
    colores: ['#ffadad', '#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff'],
    pasos: [
      guia('Con trazo suave, tres círculos de ayuda: pequeño, mediano y grande.', 'With a light stroke, three helper circles: small, medium and big.', todo(circulo(500, 500, 90), circulo(500, 500, 220), circulo(500, 500, 340))),
      guia('Una cruz y dos diagonales: dividen el mandala en ocho partes.', 'A cross and two diagonals: they split the mandala into eight parts.', [0, 45, 90, 135].map((a) => rotar(linea(500, 140, 500, 860), a))),
      paso('El centro: un círculo y una florecita.', 'The centre: a circle and a little flower.', todo(circulo(500, 500, 90), radial(elipse(500, 450, 18, 30), 8))),
      paso('Ocho pétalos en punta, sobre las líneas.', 'Eight pointy petals, on the lines.', radial(petaloPunta(90, 220, 64), 8)),
      paso('Ocho pétalos redondos entre medias.', 'Eight round petals in between.', radial(ruta('M500,280 C420,230 430,160 500,160 C570,160 580,230 500,280'), 8, 500, 500, 22.5)),
      paso('El círculo de fuera y puntos de adorno.', 'The outer circle and decorative dots.', todo(circulo(500, 500, 360), radial(circulo(500, 125, 10), 16))),
      borrar(),
    ],
  });

  // ======================================================================
  // NIVEL 3 · CONSTRUCCIÓN
  // ======================================================================
  // Une varios trazos en un único contorno cerrado (para rellenos, recortes y sombreados).
  const unir = (...trazos) => [todo(...trazos).flat()];
  // Contorno de la unión de varias formas: cada forma pierde lo que queda dentro de las demás.
  const union = (...formas) => formas.flatMap((f, i) => quitarDentro(f, ...formas.filter((_, j) => j !== i).map((g) => g[0])));

  const tazaTop = elipse(450, 330, 200, 60);
  const tazaCuerpo = unir(elipse(450, 330, 200, 60, 0, 180, 360), [[650, 330], [620, 760]], elipse(450, 760, 170, 50, 0, 0, 180), [[250, 330]]);
  const tazaFrente = unir([[650, 330], [620, 760]], elipse(450, 760, 170, 50, 0, 0, 180), [[250, 330]], elipse(450, 330, 200, 60, 0, 180, 0));
  L({
    id: 'taza', nivel: 3, cat: 'objetos',
    titulo: ['La taza: elipses y cilindros', 'The mug: ellipses and cylinders'],
    desc: ['Los objetos redondos se construyen con elipses arriba y abajo.', 'Round objects are built with ellipses at the top and bottom.'],
    colores: ['#e76f51', '#f4a261', '#264653', '#e9c46a'],
    pasos: [
      guia('Un eje vertical de ayuda: todo será simétrico respecto a él.', 'A vertical helper axis: everything will be symmetrical around it.', linea(450, 170, 450, 880)),
      guia('Dos elipses de ayuda: la boca arriba y la base abajo, algo más pequeña.', 'Two helper ellipses: the rim at the top and a slightly smaller base below.', todo(elipse(450, 330, 200, 60), elipse(450, 760, 170, 50))),
      paso('Repasa la boca de la taza: la elipse de arriba, entera.', 'Ink the rim of the mug: the whole top ellipse.', tazaTop),
      paso('Los lados: dos líneas que bajan y se acercan un poco.', 'The sides: two lines going down and slightly closer together.', todo(linea(250, 330, 280, 760), linea(650, 330, 620, 760))),
      paso('La base: solo la mitad de delante de la elipse de abajo.', 'The base: only the front half of the bottom ellipse.', elipse(450, 760, 170, 50, 0, 0, 180)),
      paso('El café: otra elipse dentro de la boca.', 'The coffee: another ellipse inside the rim.', elipse(450, 345, 176, 44)),
      paso('El asa: dos curvas en forma de oreja.', 'The handle: two ear-shaped curves.', todo(ruta('M648,400 C800,380 820,630 628,665'), ruta('M644,455 C752,445 760,590 634,610'))),
      paso('El plato: una elipse grande por detrás de la taza.', 'The saucer: a big ellipse behind the mug.', quitarDentro(todo(elipse(450, 775, 300, 85), elipse(450, 768, 210, 52, 0, 10, 170)), tazaCuerpo[0])),
      borrar(),
      sombra('Sombrea el lado derecho con líneas juntas: la luz viene de la izquierda.', 'Shade the right side with close lines: the light comes from the left.', rayar(tazaFrente, 84, 13, (x) => x > 520)),
      paso('Y el vapor, con curvas suaves.', 'And the steam, with soft curves.', todo(suave(400, 260, 380, 210, 410, 160, 390, 110), suave(470, 250, 455, 195, 485, 145, 465, 90))),
    ],
  });

  const caraDerecha = [[600, 400], [750, 250], [750, 600], [600, 750], [600, 400]];
  L({
    id: 'cubo', nivel: 3, cat: 'fundamentos',
    titulo: ['El cubo: de cuadrado a caja', 'The cube: from square to box'],
    desc: ['Dos cuadrados unidos por sus esquinas crean volumen.', 'Two squares joined at the corners create volume.'],
    pasos: [
      paso('Un cuadrado delante: la cara que te mira.', 'A square in front: the face looking at you.', rect(250, 400, 600, 750)),
      guia('Otro cuadrado igual, más arriba y a la derecha: la cara de atrás.', 'Another identical square, higher and to the right: the back face.', rect(400, 250, 750, 600)),
      paso('Une las esquinas que se ven con líneas inclinadas.', 'Join the visible corners with slanted lines.', todo(linea(250, 400, 400, 250), linea(600, 400, 750, 250), linea(600, 750, 750, 600))),
      paso('Repasa las aristas de atrás que se ven: arriba y a la derecha.', 'Ink the back edges you can see: top and right.', todo(linea(400, 250, 750, 250), linea(750, 250, 750, 600))),
      borrar('Borra las líneas que quedan escondidas detrás del cubo.', 'Erase the lines hidden behind the cube.'),
      sombra('Sombrea la cara derecha: está de espaldas a la luz.', 'Shade the right face: it is turned away from the light.', rayar(caraDerecha, 90, 14)),
      sombra('Y la sombra que el cubo deja en el suelo.', 'And the shadow the cube casts on the floor.', todo(poli(600, 750, 750, 600, 900, 640, 760, 800, 600, 750), rayar([[600, 750], [750, 600], [900, 640], [760, 800], [600, 750]], 30, 10))),
    ],
  });

  const ojoAlmendra = (cx, cy, w, h) => ruta(`M${cx - w / 2},${cy} Q${cx},${cy - h} ${cx + w / 2},${cy} Q${cx},${cy + h * 0.75} ${cx - w / 2},${cy}`);
  const ojoCara = (cx, cy) => { const a = ojoAlmendra(cx, cy, 92, 34); return todo(a, soloDentro(circulo(cx, cy - 2, 17), a[0]), circulo(cx, cy - 2, 7)); };
  const contornoCara = suave([292, 470, 300, 575, 340, 680, 410, 748, 500, 775, 590, 748, 660, 680, 700, 575, 708, 470]);
  L({
    id: 'cara-frente', nivel: 3, cat: 'personas',
    titulo: ['La cara de frente: proporciones', 'The face from the front: proportions'],
    desc: ['Los ojos van en la mitad de la cabeza. ¡Casi todo el mundo los pone más arriba!', 'The eyes sit halfway down the head. Almost everyone draws them too high!'],
    colores: ['#f1c27d', '#e0ac69', '#8d5524', '#c68642'],
    pasos: [
      guia('Un óvalo de ayuda para la cabeza, más alto que ancho.', 'A helper oval for the head, taller than it is wide.', elipse(500, 470, 210, 290)),
      guia('Una línea vertical por el centro.', 'A vertical line down the middle.', linea(500, 150, 500, 800)),
      guia('La línea de los ojos, justo en la mitad del óvalo.', 'The eye line, exactly halfway down the oval.', linea(270, 470, 730, 470)),
      guia('Debajo, la línea de la nariz y la de la boca.', 'Below it, the nose line and the mouth line.', todo(linea(390, 600, 610, 600), linea(410, 665, 590, 665))),
      paso('Los ojos sobre su línea: entre ellos cabe otro ojo.', 'The eyes on their line: another eye fits between them.', todo(ojoCara(408, 470), ojoCara(592, 470))),
      paso('Las cejas, como arcos suaves encima.', 'The eyebrows, like soft arches above.', simetrico(suave(350, 432, 400, 410, 460, 422))),
      paso('La nariz: la punta y los orificios sobre su línea.', 'The nose: the tip and nostrils on its line.', todo(ruta('M462,588 Q448,610 470,615 Q485,623 500,617 Q515,623 530,615 Q552,610 538,588'), suave(488, 500, 484, 548, 472, 584))),
      paso('La boca: el labio de arriba con su «m» suave y el de abajo.', 'The mouth: the top lip with its soft «m» and the bottom lip.', todo(ruta('M428,665 Q464,650 500,660 Q536,650 572,665'), ruta('M446,672 Q500,704 554,672'))),
      paso('Las orejas, entre la línea de los ojos y la de la nariz.', 'The ears, between the eye line and the nose line.', simetrico(ruta('M292,470 C252,452 248,602 302,606'))),
      paso('El contorno de la cara: la mandíbula se estrecha hacia la barbilla.', 'The outline of the face: the jaw narrows towards the chin.', contornoCara),
      paso('El pelo: por encima de la frente, sin tapar los ojos.', 'The hair: above the forehead, without covering the eyes.', todo(ruta('M292,470 C262,240 380,132 515,140 C660,150 742,262 708,470'), ruta('M298,425 C315,310 390,238 470,205'), ruta('M470,205 C560,240 652,290 704,425'), suave(470, 205, 430, 165, 380, 160), suave(400, 260, 360, 330, 350, 400), suave(560, 250, 620, 300, 655, 390))),
      paso('El cuello y los hombros.', 'The neck and shoulders.', todo(quitarDentro(todo(linea(415, 735, 405, 880), linea(585, 735, 595, 880)), unir(contornoCara, [[500, 470]])[0]), suave(405, 875, 300, 915, 170, 960), suave(595, 875, 700, 915, 830, 960))),
      borrar(),
    ],
  });

  const parpadoSup = ruta('M240,520 C320,360 650,330 770,500');
  const parpadoInf = ruta('M770,500 C640,650 360,640 240,520');
  const ojoGrande = unir(parpadoSup, parpadoInf);
  L({
    id: 'ojo', nivel: 3, cat: 'personas',
    titulo: ['El ojo, paso a paso', 'The eye, step by step'],
    desc: ['Párpados, iris, brillo y pestañas: el detalle que da vida a un retrato.', 'Lids, iris, sparkle and lashes: the detail that brings a portrait to life.'],
    pasos: [
      guia('Un círculo de ayuda: el globo del ojo es una esfera.', 'A helper circle: the eyeball is a sphere.', circulo(505, 490, 200)),
      paso('El párpado de arriba: una curva que sube y baja más tarde.', 'The upper lid: a curve that rises and falls later.', parpadoSup),
      paso('El párpado de abajo, más plano.', 'The lower lid, flatter.', parpadoInf),
      paso('El iris: un círculo que los párpados tapan un poco.', 'The iris: a circle partly covered by the lids.', soloDentro(circulo(505, 482, 112), ojoGrande[0])),
      paso('La pupila y un brillo: el punto blanco que da vida.', 'The pupil and a sparkle: the white dot that brings it to life.', todo(circulo(505, 482, 48), circulo(468, 448, 18))),
      sombra('Rayas finas del centro hacia fuera en el iris.', 'Fine lines from the centre outwards in the iris.', quitarDentro(soloDentro(radial(linea(505, 482 - 56, 505, 482 - 108), 30, 505, 482), ojoGrande[0]), circulo(468, 448, 22)[0])),
      paso('El pliegue del párpado, por encima.', 'The lid crease, above.', ruta('M262,468 C350,330 640,300 760,450')),
      paso('Las pestañas: curvas cortas que salen hacia fuera.', 'The lashes: short curves flicking outwards.', parpadoSup[0].filter((_, i) => i % 9 === 4 && i > 9 && i < parpadoSup[0].length - 6).map((p, k, arr) => {
        const [x, y] = p, inc = (k / (arr.length - 1)) * 2 - 1;
        return suave(x, y, x + inc * 18, y - 30, x + inc * 40 + 12, y - 52)[0];
      })),
      paso('La ceja: una forma alargada, más gruesa por dentro.', 'The eyebrow: a long shape, thicker on the inside.', ruta('M215,330 C330,215 600,195 805,300 C620,240 380,250 230,358 Z')),
      paso('El lagrimal, en la esquina de dentro.', 'The tear duct, in the inner corner.', ruta('M240,520 Q264,510 276,530')),
      borrar(),
    ],
  });

  const cabezaOso = circulo(500, 320, 150);
  const orejasOso = todo(circulo(375, 205, 58), circulo(625, 205, 58));
  const cuerpoOso = elipse(500, 660, 200, 215);
  const gorro = todo(capsula(395, 135, 605, 190, 12), feston(500, 135, 115, 85, 5, 0.12, 180, 360));
  const brazosOso = todo(elipse(345, 585, 40, 88, 18), elipse(672, 548, 40, 85, -32));
  const panBarra = rotar(capsula(300, 560, 720, 630, 35), -18, 510, 595);
  L({
    id: 'oso-panadero', nivel: 3, cat: 'animales',
    titulo: ['El oso panadero', 'The baker bear'],
    desc: ['De «El Oso Panadero Hygge»: se construye entero con círculos de ayuda.', 'From «The Hygge Baker Bear»: built entirely from helper circles.'],
    libro: 'El Oso Panadero Hygge',
    colores: ['#a0522d', '#deb887', '#fff8e7', '#d4a373'],
    pasos: [
      guia('Construye con círculos suaves: cabeza, orejas, hocico y un cuerpo grande.', 'Build with light circles: head, ears, muzzle and a big body.', todo(cabezaOso, orejasOso, circulo(500, 370, 72), cuerpoOso)),
      paso('Repasa la cabeza y las orejas, que quedan detrás.', 'Ink the head and the ears, which sit behind it.', todo(quitarDentro(cabezaOso, gorro[0]), quitarDentro(orejasOso, cabezaOso[0], gorro[0]), quitarDentro(todo(circulo(375, 205, 30), circulo(625, 205, 30)), cabezaOso[0]))),
      paso('El hocico, la nariz y la boca.', 'The muzzle, the nose and the mouth.', todo(elipse(500, 375, 78, 60), elipse(500, 350, 26, 17), ruta('M500,367 L500,392 M470,398 Q485,412 500,392 Q515,412 530,398'))),
      paso('Los ojos y los mofletes.', 'The eyes and the cheeks.', todo(circulo(440, 300, 14), circulo(560, 300, 14), circulo(445, 294, 4), circulo(565, 294, 4), elipse(400, 360, 26, 16), elipse(600, 360, 26, 16))),
      paso('El gorro de panadero, esponjoso.', 'The puffy baker’s hat.', gorro),
      paso('Delante de todo, una barra de pan recién hecha, con sus cortes.', 'In front of everything, a freshly baked loaf, with its cuts.', todo(panBarra, rotar(todo([380, 450, 520, 590].map((x) => ruta(`M${x},575 Q${x + 18},595 ${x + 30},615`))), -18, 510, 595))),
      paso('Los brazos que sujetan el pan.', 'The arms holding the loaf.', quitarDentro(brazosOso, panBarra[0])),
      paso('El cuerpo, por detrás de la cabeza, los brazos y el pan, y la barriga.', 'The body, behind the head, arms and loaf, and the tummy.', quitarDentro(todo(cuerpoOso, elipse(500, 700, 120, 135)), cabezaOso[0], panBarra[0], ...brazosOso, ...todo(elipse(400, 860, 80, 50), elipse(600, 860, 80, 50)))),
      paso('Los pies con sus almohadillas.', 'The feet with their paw pads.', todo(elipse(400, 860, 80, 50), elipse(600, 860, 80, 50), circulo(400, 862, 22), circulo(600, 862, 22))),
      borrar(),
    ],
  });

  const tallo = tubo([500, 520, 492, 700, 510, 900], 22, false);
  L({
    id: 'rosa', nivel: 3, cat: 'naturaleza',
    titulo: ['La rosa', 'The rose'],
    desc: ['Una espiral en el centro y pétalos que la abrazan.', 'A spiral in the middle and petals hugging it.'],
    colores: ['#d62828', '#f77f00', '#2a9d8f', '#606c38'],
    pasos: [
      guia('Un círculo de ayuda para la flor y una línea para el tallo.', 'A helper circle for the flower and a line for the stem.', todo(circulo(500, 380, 190), linea(500, 560, 505, 900))),
      paso('El centro: una espiral pequeña.', 'The centre: a small spiral.', espiral(500, 300, 46, 1.6, 200)),
      paso('Un pétalo en forma de copa bajo la espiral.', 'A cup-shaped petal under the spiral.', ruta('M448,300 Q440,385 500,390 Q560,385 552,300')),
      paso('Dos pétalos a los lados, que abrazan la copa.', 'Two petals on the sides, hugging the cup.', simetrico(ruta('M448,300 C392,288 378,362 398,402 C420,442 470,452 500,452'))),
      paso('Un pétalo grande abajo, como un cuenco.', 'A big petal underneath, like a bowl.', ruta('M398,402 C372,490 440,530 500,530 C560,530 628,490 602,402')),
      paso('Pétalos de fuera que se abren y se doblan.', 'Outer petals opening and curling.', todo(simetrico(ruta('M400,330 C318,322 300,452 372,505 C408,532 452,540 500,532')), ruta('M450,268 C455,215 545,215 550,268'))),
      paso('El tallo y las hojitas de debajo de la flor.', 'The stem and the little leaves under the flower.', todo(quitarDentro(tallo, unir(ruta('M372,505 C408,532 452,540 500,532 C548,540 592,532 628,505 L628,400 L372,400 Z'))[0]), hoja(498, 535, 420, 575, 0.3), hoja(502, 535, 585, 580, 0.3))),
      paso('Dos hojas con su nervio central y unas espinas.', 'Two leaves with their central vein, and some thorns.', todo(hoja(497, 700, 330, 640, 0.36), linea(497, 700, 345, 645), hoja(505, 790, 680, 740, 0.36), linea(505, 790, 665, 745), poli(511, 620, 532, 610, 512, 640), poli(490, 850, 470, 845, 490, 870))),
      borrar(),
    ],
  });

  const cabezaCab = circulo(520, 245, 82);
  const hocico = tubo([460, 262, 400, 275, 330, 282], [52, 40]);
  const cuelloCab = tubo([555, 300, 570, 360], 100, false);
  const cuerpoCab = elipse(565, 475, 118, 170, -8);
  const colaPts = [550, 610, 562, 700, 615, 768, 684, 758, 704, 700, 668, 668];
  const colaCab = tubo(colaPts, [118, 28]);
  const aletaCab = ruta('M676,420 C760,400 780,520 682,545');
  L({
    id: 'caballito-de-mar', nivel: 3, cat: 'animales',
    titulo: ['El caballito de mar', 'The seahorse'],
    desc: ['De «Mandalas del Océano»: une formas sencillas para crear una silueta.', 'From «Ocean Mandalas»: join simple shapes to make a silhouette.'],
    libro: 'Mandalas del Océano - Criaturas Marinas',
    colores: ['#ffb703', '#fb8500', '#8ecae6', '#219ebc'],
    pasos: [
      guia('La línea de acción: una «S» que termina enrollada.', 'The line of action: an «S» that ends in a curl.', suave(520, 170, 590, 300, 560, 460, 555, 610, 620, 760, 690, 680, 640, 690)),
      guia('Formas de ayuda: un círculo para la cabeza y un óvalo para la barriga.', 'Helper shapes: a circle for the head and an oval for the tummy.', todo(cabezaCab, cuerpoCab)),
      paso('Repasa el contorno uniendo cabeza, hocico, cuello, barriga y cola.', 'Ink the outline joining head, snout, neck, tummy and tail.', union(cabezaCab, hocico, cuelloCab, cuerpoCab, colaCab)),
      paso('El ojo grande y la crestita de la cabeza.', 'The big eye and the little crest on its head.', todo(circulo(525, 240, 22), circulo(530, 236, 8), poli(500, 168, 515, 135, 530, 165, 548, 140, 556, 172))),
      paso('La aleta de la espalda, como un abanico.', 'The fin on its back, like a fan.', todo(aletaCab, soloDentro(todo(linea(678, 440, 760, 425), linea(678, 470, 770, 470), linea(678, 500, 765, 515)), unir(aletaCab)[0]))),
      paso('Anillos en la barriga y en la cola.', 'Rings on the tummy and tail.', soloDentro(todo(...[380, 425, 470, 515, 560, 600].map((y) => ruta(`M440,${y} Q530,${y + 30} 690,${y - 10}`))), unir(cuerpoCab, [[565, 475]])[0])),
      paso('Puntitos de adorno y burbujas.', 'Decorative dots and bubbles.', todo(circulo(600, 400, 8), circulo(620, 520, 8), circulo(590, 580, 7), circulo(300, 200, 16), circulo(270, 140, 10), circulo(330, 110, 7))),
      borrar(),
    ],
  });

  const cabezaDr = circulo(430, 320, 125);
  const morroDr = elipse(320, 380, 95, 70);
  const cuerpoDr = elipse(540, 640, 175, 205);
  const alaDr = ruta('M610,470 C700,330 820,300 900,340 C860,380 860,420 880,460 C830,450 800,480 800,520 C760,500 720,520 700,560 Z');
  const colaDr = tubo([660, 780, 790, 840, 880, 790, 900, 700], [90, 14]);
  L({
    id: 'dragon', nivel: 3, cat: 'fantasia',
    titulo: ['El dragón bebé', 'The baby dragon'],
    desc: ['Formas que se solapan: lo de delante tapa a lo de detrás.', 'Overlapping shapes: what is in front hides what is behind.'],
    colores: ['#80b918', '#55a630', '#ffd166', '#ef476f'],
    pasos: [
      guia('Círculos de ayuda: cabeza, morro y un cuerpo con forma de huevo.', 'Helper circles: head, snout and an egg-shaped body.', todo(cabezaDr, morroDr, cuerpoDr)),
      paso('Repasa la cabeza y el morro como una sola forma.', 'Ink the head and snout as one shape.', union(cabezaDr, morroDr)),
      paso('Cuernos y orejitas en punta.', 'Horns and pointy little ears.', quitarDentro(todo(ruta('M420,200 Q430,120 470,90 Q470,150 470,205'), ruta('M500,215 Q540,150 590,135 Q570,190 540,240')), cabezaDr[0])),
      paso('El ojo, los orificios de la nariz y la sonrisa.', 'The eye, the nostrils and the smile.', todo(circulo(450, 300, 26), circulo(458, 292, 9), elipse(262, 360, 10, 7), elipse(300, 352, 10, 7), ruta('M235,405 Q300,440 380,420'))),
      paso('El cuerpo, que queda detrás de la cabeza, y la barriga.', 'The body, behind the head, and the tummy.', quitarDentro(todo(cuerpoDr, ...[560, 620, 680, 740].map((y) => elipse(500, y, 105 - Math.abs(y - 650) / 3, 20, 0, 0, 180))), cabezaDr[0], morroDr[0])),
      paso('El ala, por detrás del cuerpo.', 'The wing, behind the body.', quitarDentro(todo(alaDr, linea(700, 450, 880, 350), linea(700, 470, 860, 450), linea(705, 500, 800, 515)), cuerpoDr[0])),
      paso('La cola, larga y con punta de flecha.', 'The tail, long and with an arrow tip.', todo(quitarDentro(colaDr, cuerpoDr[0]), poli([900, 700, 870, 660, 930, 640, 940, 700], true))),
      paso('Las patas y las púas de la espalda.', 'The legs and the spikes on its back.', todo(elipse(440, 840, 75, 40), elipse(620, 845, 75, 40), elipse(425, 610, 30, 58, 30), ...[-100, -75, -50, -25].map((a) => { const P = (g, k) => [540 + Math.cos(g * Math.PI / 180) * 175 * k, 640 + Math.sin(g * Math.PI / 180) * 205 * k]; return poli(...P(a - 8, 1), ...P(a, 1.16), ...P(a + 8, 1)); }))),
      borrar(),
    ],
  });

  // ======================================================================
  // NIVEL 4 · TÉCNICA
  // ======================================================================
  // Punto de cruce de las rectas p1-p2 y p3-p4 (para la perspectiva).
  function cruce(p1, p2, p3, p4) {
    const d = (p1[0] - p2[0]) * (p3[1] - p4[1]) - (p1[1] - p2[1]) * (p3[0] - p4[0]);
    const a = p1[0] * p2[1] - p1[1] * p2[0], b = p3[0] * p4[1] - p3[1] * p4[0];
    return [(a * (p3[0] - p4[0]) - (p1[0] - p2[0]) * b) / d, (a * (p3[1] - p4[1]) - (p1[1] - p2[1]) * b) / d];
  }
  const seg = (a, b) => linea(a[0], a[1], b[0], b[1]);
  const pol = (...ps) => poli(ps.flat(), true);

  // ---------- Perspectiva con un punto de fuga ----------
  const PF = [500, 400];
  const fuga = (p, k = 0.72) => [PF[0] + (p[0] - PF[0]) * k, PF[1] + (p[1] - PF[1]) * k];
  // Cajas: esquinas delanteras [arriba-izq, arriba-der, abajo-der, abajo-izq] y las aristas que se ven.
  const cajas1 = [
    { f: [[120, 580], [330, 580], [330, 760], [120, 760]], vis: [0, 1, 2], atras: [[0, 1], [1, 2]], sombra: [1, 2] },
    { f: [[640, 130], [860, 130], [860, 280], [640, 280]], vis: [0, 3, 2], atras: [[0, 3], [3, 2]], sombra: [3, 2] },
    { f: [[420, 700], [580, 700], [580, 860], [420, 860]], vis: [0, 1], atras: [[0, 1]], sombra: null },
    { f: [[130, 120], [300, 120], [300, 260], [130, 260]], vis: [1, 2, 3], atras: [[1, 2], [2, 3]], sombra: [2, 3] },
  ];
  L({
    id: 'perspectiva-1', nivel: 4, cat: 'fundamentos',
    titulo: ['Perspectiva con un punto de fuga', 'One-point perspective'],
    desc: ['Todo lo que se aleja apunta a un mismo punto del horizonte.', 'Everything moving away points to the same spot on the horizon.'],
    pasos: [
      paso('La línea del horizonte: está a la altura de tus ojos.', 'The horizon line: it sits at the height of your eyes.', linea(40, 400, 960, 400)),
      guia('El punto de fuga, en el horizonte.', 'The vanishing point, on the horizon.', todo(circulo(500, 400, 10), linea(485, 400, 515, 400))),
      paso('Cuatro rectángulos: la cara delantera de cuatro cajas.', 'Four rectangles: the front face of four boxes.', cajas1.map((c) => pol(...c.f))),
      guia('Desde las esquinas, líneas suaves hasta el punto de fuga.', 'From the corners, light lines to the vanishing point.', cajas1.flatMap((c) => c.vis.map((i) => seg(c.f[i], PF)))),
      paso('Decide la profundidad: repasa solo un trozo de cada línea.', 'Choose the depth: ink just part of each line.', cajas1.flatMap((c) => c.vis.map((i) => seg(c.f[i], fuga(c.f[i]))))),
      paso('Cierra cada caja con su arista de atrás, paralela a la de delante.', 'Close each box with its back edge, parallel to the front one.', cajas1.flatMap((c) => c.atras.map(([a, b]) => seg(fuga(c.f[a]), fuga(c.f[b]))))),
      borrar(),
      sombra('Sombrea las caras laterales: la luz viene de arriba.', 'Shade the side faces: the light comes from above.', cajas1.filter((c) => c.sombra).flatMap((c) => {
        const [a, b] = c.sombra;
        return rayar([c.f[a], c.f[b], fuga(c.f[b]), fuga(c.f[a]), c.f[a]], 90, 12, null, 3);
      })),
    ],
  });

  // ---------- Perspectiva con dos puntos de fuga: una casa ----------
  const F1 = [30, 330], F2 = [970, 330];
  const Ft = [520, 470], Fb = [520, 760];
  const enX = (p, f, x) => [x, p[1] + ((f[1] - p[1]) * (x - p[0])) / (f[0] - p[0])];
  const Lt = enX(Ft, F1, 300), Lb = enX(Fb, F1, 300), Rt = enX(Ft, F2, 760), Rb = enX(Fb, F2, 760);
  const Bt = cruce(Lt, F2, Rt, F1), Bb = cruce(Lb, F2, Rb, F1);
  const C1 = cruce(Ft, Rb, Fb, Rt);
  const A = [C1[0], enX(Ft, F2, C1[0])[1] - 170];
  const C2 = cruce(Lt, Bb, Lb, Bt);
  const A2 = cruce(A, F1, C2, [C2[0], C2[1] - 100]);
  const puntoEn = (p, f, x, alto) => { const q = enX(p, f, x); return [q[0], q[1] - alto]; };
  L({
    id: 'perspectiva-2', nivel: 4, cat: 'fundamentos',
    titulo: ['Perspectiva con dos puntos: una casa', 'Two-point perspective: a house'],
    desc: ['Una esquina hacia ti y dos puntos de fuga, uno a cada lado.', 'A corner towards you and two vanishing points, one on each side.'],
    pasos: [
      paso('El horizonte, de lado a lado.', 'The horizon, from side to side.', linea(20, 330, 980, 330)),
      guia('Dos puntos de fuga, muy separados, en los extremos.', 'Two vanishing points, far apart, at the ends.', todo(circulo(F1[0], F1[1], 10), circulo(F2[0], F2[1], 10))),
      paso('La esquina más cercana: una línea vertical.', 'The nearest corner: a vertical line.', seg(Ft, Fb)),
      guia('Desde sus extremos, líneas a los dos puntos de fuga.', 'From its ends, lines to both vanishing points.', todo(seg(Ft, F1), seg(Fb, F1), seg(Ft, F2), seg(Fb, F2))),
      paso('Dos verticales más cierran las paredes. Repasa sus bordes.', 'Two more verticals close the walls. Ink their edges.', todo(seg(Lt, Lb), seg(Rt, Rb), seg(Lt, Ft), seg(Lb, Fb), seg(Ft, Rt), seg(Fb, Rb))),
      guia('Las diagonales de la pared derecha se cruzan en su centro.', 'The diagonals of the right wall cross at its centre.', todo(seg(Ft, Rb), seg(Fb, Rt), seg(C1, A))),
      paso('Sube por el centro y dibuja el triángulo del tejado.', 'Go up through the centre and draw the roof triangle.', todo(seg(Ft, A), seg(A, Rt))),
      guia('La cumbrera va hacia el punto de fuga de la izquierda.', 'The ridge goes towards the left vanishing point.', seg(A, F1)),
      paso('La cumbrera y el faldón del tejado.', 'The ridge and the roof slope.', todo(seg(A, A2), seg(A2, Lt))),
      paso('Una puerta y una ventana, siempre mirando a su punto de fuga.', 'A door and a window, always aiming at their vanishing point.', todo(
        pol(enX(Fb, F1, 380), puntoEn(Fb, F1, 380, 175), puntoEn(Fb, F1, 450, 185), enX(Fb, F1, 450)),
        pol(puntoEn(Fb, F2, 590, 200), puntoEn(Fb, F2, 690, 182), puntoEn(Fb, F2, 690, 102), puntoEn(Fb, F2, 590, 112)),
        seg(puntoEn(Fb, F2, 640, 191), puntoEn(Fb, F2, 640, 107)))),
      borrar(),
      sombra('Sombrea la pared que no da al sol y el tejado.', 'Shade the wall that faces away from the sun, and the roof.', todo(rayar([Lt, Ft, Fb, Lb, Lt], 90, 12, null, 3), rayar([Lt, Ft, A, A2, Lt], 20, 18, null, 3))),
    ],
  });

  // ---------- Luz y sombra en una esfera ----------
  const LZ = (() => { const v = [-0.55, -0.65, 0.52], n = Math.hypot(...v); return v.map((c) => c / n); })();
  const ESF = [450, 430], RE = 220;
  const luz = (x, y) => { const dx = (x - ESF[0]) / RE, dy = (y - ESF[1]) / RE, d2 = dx * dx + dy * dy; if (d2 >= 1) return null; const nz = Math.sqrt(1 - d2); return { s: dx * LZ[0] + dy * LZ[1] + nz * LZ[2], d: Math.sqrt(d2) }; };
  const terminador = (() => {
    const u = (() => { const v = [LZ[1], -LZ[0], 0], n = Math.hypot(...v); return v.map((c) => c / n); })();
    const v = [LZ[1] * u[2] - LZ[2] * u[1], LZ[2] * u[0] - LZ[0] * u[2], LZ[0] * u[1] - LZ[1] * u[0]];
    const pts = [];
    for (let k = 0; k <= 180; k++) { const a = (k / 180) * Math.PI * 2, z = Math.cos(a) * u[2] + Math.sin(a) * v[2]; if (z >= 0) pts.push([ESF[0] + RE * (Math.cos(a) * u[0] + Math.sin(a) * v[0]), ESF[1] + RE * (Math.cos(a) * u[1] + Math.sin(a) * v[1])]); }
    return [pts];
  })();
  const esfera = circulo(ESF[0], ESF[1], RE);
  const sombraSuelo = elipse(575, 660, 250, 52);
  L({
    id: 'esfera', nivel: 4, cat: 'fundamentos',
    titulo: ['Luz y sombra: la esfera', 'Light and shadow: the sphere'],
    desc: ['Brillo, medios tonos, sombra propia, luz reflejada y sombra proyectada.', 'Highlight, half-tones, core shadow, reflected light and cast shadow.'],
    pasos: [
      paso('Un círculo limpio: será una esfera.', 'A clean circle: it will become a sphere.', esfera),
      guia('Decide de dónde viene la luz: un sol arriba a la izquierda.', 'Decide where the light comes from: a sun at the top left.', todo(circulo(120, 110, 34), radial(linea(120, 62, 120, 44), 8, 120, 110), linea(170, 160, 280, 270))),
      guia('El brillo, donde la luz da de lleno: déjalo en blanco.', 'The highlight, where the light hits directly: leave it white.', circulo(ESF[0] + RE * LZ[0] * 0.62, ESF[1] + RE * LZ[1] * 0.62, 34)),
      guia('La línea que separa la luz de la sombra.', 'The line that separates light from shadow.', terminador),
      paso('La sombra en el suelo, hacia el lado contrario a la luz.', 'The shadow on the floor, away from the light.', quitarDentro(sombraSuelo, esfera[0])),
      sombra('Medios tonos: rayado suave en toda la zona que se aleja de la luz.', 'Half-tones: light hatching on the whole area turning away from the light.', rayar(esfera, 45, 20, (x, y) => { const l = luz(x, y); return l && l.s < 0.45; }, 4)),
      sombra('La sombra propia: cruza el rayado, pero deja una franja clara junto al borde (luz reflejada).', 'The core shadow: cross-hatch, but leave a lighter band by the edge (reflected light).', rayar(esfera, -45, 13, (x, y) => { const l = luz(x, y); return l && l.s < 0.08 && l.d < 0.84; }, 4)),
      sombra('La sombra proyectada: más oscura cerca de la esfera.', 'The cast shadow: darker near the sphere.', quitarDentro(todo(rayar(sombraSuelo, 0, 9, null, 3), rayar(sombraSuelo, 70, 11, (x) => x < 640, 3)), esfera[0])),
      borrar(),
    ],
  });

  // ---------- Figura humana: el maniquí de 8 cabezas ----------
  const CAB = 110, Y0 = 60;
  const yC = (n) => Y0 + n * CAB;
  const articulaciones = { hombro: [398, yC(1.6)], codo: [372, yC(3)], muneca: [362, yC(4)], cadera: [455, yC(4.3)], rodilla: [462, yC(6)], tobillo: [468, yC(7.75)] };
  const A_ = articulaciones;
  const brazoSup = tubo([...A_.hombro, ...A_.codo], [52, 40]), antebrazo = tubo([...A_.codo, ...A_.muneca], [40, 28]);
  const muslo = tubo([...A_.cadera, ...A_.rodilla], [74, 48]), pierna = tubo([...A_.rodilla, ...A_.tobillo], [48, 30]);
  const torax = elipse(500, yC(2.4), 92, 105), pelvis = elipse(500, yC(4.2), 80, 52);
  L({
    id: 'figura-humana', nivel: 4, cat: 'personas',
    titulo: ['La figura humana: 8 cabezas', 'The human figure: 8 heads tall'],
    desc: ['Un adulto mide unas ocho cabezas. Con ese truco, todo encaja.', 'An adult is about eight heads tall. With that trick, everything fits.'],
    pasos: [
      guia('Nueve rayas iguales: divide la altura en 8 partes. Cada parte es una cabeza.', 'Nine equal marks: split the height into 8 parts. Each part is one head.', [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => linea(300, yC(k), 700, yC(k)))),
      guia('El eje del cuerpo, de arriba abajo.', 'The body’s axis, from top to bottom.', linea(500, yC(0) - 10, 500, yC(8) + 10)),
      paso('La cabeza ocupa la primera parte.', 'The head fills the first part.', elipse(500, yC(0.5), 42, 55)),
      paso('El cuello, el tórax y la pelvis. La cadera está en la mitad del cuerpo.', 'The neck, chest and pelvis. The hips are halfway down the body.', todo(linea(485, yC(1) - 6, 482, yC(1.4)), linea(515, yC(1) - 6, 518, yC(1.4)), torax, pelvis)),
      guia('Las articulaciones: codos a la altura de la cintura, muñecas al final de la cadera, rodillas en la sexta raya.', 'The joints: elbows at the waist, wrists just below the hips, knees on the sixth mark.', simetrico(todo(Object.values(A_).map(([x, y]) => circulo(x, y, 14)), poli(...A_.hombro, ...A_.codo, ...A_.muneca), poli(...A_.cadera, ...A_.rodilla, ...A_.tobillo), linea(...A_.hombro, 500, yC(1.6))))),
      paso('Los brazos como tubos que se estrechan.', 'The arms as tapering tubes.', simetrico(quitarDentro(todo(brazoSup, antebrazo), torax[0]))),
      paso('Las piernas, más gruesas arriba.', 'The legs, thicker at the top.', simetrico(quitarDentro(todo(muslo, pierna), pelvis[0]))),
      paso('Manos y pies: la mano mide casi lo que la cara.', 'Hands and feet: a hand is almost as big as the face.', simetrico(todo(elipse(A_.muneca[0] - 6, A_.muneca[1] + 48, 24, 46), poli([A_.tobillo[0] - 22, A_.tobillo[1], A_.tobillo[0] - 56, yC(8) - 4, A_.tobillo[0] + 18, yC(8) - 4, A_.tobillo[0] + 18, A_.tobillo[1]], true)))),
      borrar(),
    ],
  });

  // ---------- La cara de perfil ----------
  const perfil = ruta('M405,205 C368,242 350,300 352,360 C354,382 344,398 334,412 L300,494 Q295,512 318,515 L338,517 Q342,534 334,547 Q347,555 344,566 Q336,573 344,581 Q351,593 342,603 Q352,622 367,628 C358,660 362,690 400,705 Q440,712 472,704');
  L({
    id: 'perfil', nivel: 4, cat: 'personas',
    titulo: ['La cara de perfil', 'The face in profile'],
    desc: ['La oreja va detrás de la mitad de la cabeza, a la altura de la nariz.', 'The ear sits behind the middle of the head, level with the nose.'],
    colores: ['#f1c27d', '#8d5524', '#e0ac69'],
    pasos: [
      guia('Un círculo de ayuda para el cráneo.', 'A helper circle for the skull.', circulo(540, 380, 200)),
      guia('Líneas de ayuda: el frente de la cara y las alturas de cejas, nariz y barbilla.', 'Helper lines: the front of the face and the heights of brows, nose and chin.', todo(linea(340, 200, 340, 720), linea(300, 380, 760, 380), linea(280, 510, 700, 510), linea(330, 650, 600, 650))),
      guia('La mandíbula: de la oreja a la barbilla.', 'The jaw: from the ear to the chin.', linea(565, 520, 400, 700)),
      paso('El perfil: frente, nariz, labios y barbilla, en una sola línea.', 'The profile: forehead, nose, lips and chin, in a single line.', perfil),
      paso('El ojo de lado es como una «v» tumbada, y la ceja encima.', 'The eye from the side is like a sideways «v», with the brow above.', todo(ruta('M372,408 L398,424 L373,438'), elipse(382, 423, 8, 13, 0, -90, 90), suave(352, 382, 390, 370, 425, 378))),
      paso('La oreja, detrás del centro, entre la ceja y la nariz.', 'The ear, behind the centre, between the brow and the nose.', todo(ruta('M548,395 C602,368 628,452 600,502 C590,522 570,526 558,515'), ruta('M562,420 C592,412 598,462 580,478'))),
      paso('La mandíbula y la nuca.', 'The jaw and the nape of the neck.', todo(suave(560, 528, 540, 620, 472, 704), ruta('M700,540 L662,640'))),
      paso('El cuello: delante baja desde la barbilla, detrás desde la nuca.', 'The neck: in front it drops from the chin, at the back from the nape.', todo(suave(472, 704, 478, 780, 486, 870), suave(662, 640, 650, 750, 664, 870))),
      paso('El pelo, por encima del cráneo, con unos mechones.', 'The hair, over the skull, with a few locks.', todo(ruta('M405,205 C450,130 700,118 768,300 C796,400 766,500 700,560'), ruta('M405,205 C440,215 470,240 492,280'), suave(470, 172, 540, 210, 590, 300), suave(560, 150, 650, 200, 700, 320), suave(680, 200, 740, 300, 752, 420))),
      borrar(),
    ],
  });

  // ---------- Paisaje: composición y profundidad ----------
  const montes = suave(0, 520, 120, 380, 230, 450, 340, 300, 470, 430, 560, 360, 700, 470, 820, 330, 1000, 480);
  const colinas = suave(0, 610, 180, 545, 400, 612, 600, 562, 820, 622, 1000, 585);
  const copaPaisaje = feston(230, 330, 140, 165, 9, 0.12);
  const troncoPaisaje = todo(suave(205, 470, 200, 700, 180, 900, 140, 960), suave(255, 470, 262, 700, 280, 900, 320, 960));
  const siluetaTronco = unir(troncoPaisaje[0], troncoPaisaje[1].slice().reverse());
  const tapaArbol = (t) => quitarDentro(t, copaPaisaje[0], siluetaTronco[0]);
  const pino = (x, y, h) => poli([x, y - h, x + h * 0.36, y, x - h * 0.36, y], true);
  L({
    id: 'paisaje', nivel: 4, cat: 'naturaleza',
    titulo: ['El paisaje: composición y profundidad', 'Landscape: composition and depth'],
    desc: ['La regla de los tercios y el truco de lo lejano: más pequeño y con menos detalle.', 'The rule of thirds and the distance trick: smaller and with less detail.'],
    encuadre: false,
    pasos: [
      guia('Divide la hoja en tercios: los puntos donde se cruzan son los más interesantes.', 'Split the page into thirds: where the lines cross are the most interesting spots.', todo(linea(333, 0, 333, 1000), linea(667, 0, 667, 1000), linea(0, 333, 1000, 333), linea(0, 667, 1000, 667))),
      paso('Primero lo que está más cerca: un árbol grande sobre la línea de un tercio.', 'First, what is nearest: a big tree on a third line.', todo(copaPaisaje, quitarDentro(troncoPaisaje, copaPaisaje[0]))),
      paso('El horizonte, cerca de la línea de abajo, por detrás del árbol.', 'The horizon, near the bottom third line, behind the tree.', tapaArbol(linea(0, 640, 1000, 640))),
      paso('Montañas lejanas: grandes pero sin detalles.', 'Distant mountains: large but without details.', tapaArbol(montes)),
      paso('Colinas más cerca, delante de las montañas.', 'Nearer hills, in front of the mountains.', tapaArbol(colinas)),
      paso('Un lago tranquilo con ondas muy finas.', 'A calm lake with very fine ripples.', todo(ruta('M330,668 Q560,646 800,670 Q680,724 480,716 Q370,706 330,668'), linea(420, 682, 500, 682), linea(590, 672, 700, 672), linea(520, 698, 630, 698))),
      paso('Un camino que se estrecha al alejarse: guía la mirada.', 'A path that narrows as it goes away: it guides the eye.', todo(suave(440, 1000, 510, 870, 570, 770, 572, 722), suave(660, 1000, 620, 870, 610, 770, 598, 722))),
      paso('Pinos pequeños a lo lejos: cuanto más lejos, más pequeños.', 'Little pines far away: the further, the smaller.', todo(pino(760, 640, 70), pino(815, 645, 52), pino(705, 646, 40), pino(860, 642, 34))),
      paso('El sol, en un punto fuerte de la cuadrícula.', 'The sun, on a strong point of the grid.', circulo(667, 220, 48)),
      borrar(),
      sombra('Sombrea solo lo cercano: las colinas y el árbol. Lo lejano queda claro.', 'Shade only what is near: the hills and the tree. Distant things stay light.', todo(
        tapaArbol(rayar([...colinas[0], [1000, 640], [0, 640], colinas[0][0]], 20, 22, (x, y) => y > 600, 4)),
        rayar(copaPaisaje, 60, 16, (x) => x > 250, 6))),
    ],
  });

  // ======================================================================
  // NIVEL 5 · MAESTRÍA
  // ======================================================================
  const caja5 = (x, y, w = 140, h = 140) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];
  const garabato = (x0, y0, w, h, n = 60, semilla = 7) => {
    let s = semilla; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    const a = [];
    for (let k = 0; k < n; k++) a.push(x0 + 10 + r() * (w - 20), y0 + 10 + r() * (h - 20));
    return suave(a);
  };
  L({
    id: 'tramas', nivel: 5, cat: 'fundamentos',
    titulo: ['Tramas y escala de valores', 'Hatching and the value scale'],
    desc: ['Cinco tonos de gris solo con líneas, y cuatro maneras de sombrear.', 'Five shades of grey with lines alone, and four ways to shade.'],
    pasos: [
      paso('Cinco cuadrados en fila: tu escala de valores.', 'Five squares in a row: your value scale.', [90, 255, 420, 585, 750].map((x) => pol(...caja5(x, 120).slice(0, 4)))),
      sombra('Deja el primero en blanco. En el segundo, rayas separadas.', 'Leave the first one white. In the second, spaced lines.', rayar(caja5(255, 120), 45, 22, null, 3)),
      sombra('En el tercero, las mismas rayas pero más juntas.', 'In the third, the same lines but closer together.', rayar(caja5(420, 120), 45, 11, null, 3)),
      sombra('En el cuarto, cruza otra capa de rayas.', 'In the fourth, cross another layer of lines.', todo(rayar(caja5(585, 120), 45, 11, null, 3), rayar(caja5(585, 120), -45, 11, null, 3))),
      sombra('En el quinto, tres capas muy juntas: el tono más oscuro.', 'In the fifth, three very close layers: the darkest tone.', todo(rayar(caja5(750, 120), 45, 8, null, 3), rayar(caja5(750, 120), -45, 8, null, 3), rayar(caja5(750, 120), 0, 8, null, 3))),
      paso('Cuatro rectángulos para cuatro técnicas.', 'Four rectangles for four techniques.', [90, 300, 510, 720].map((x) => pol(...caja5(x, 380, 190, 190).slice(0, 4)))),
      sombra('Rayado degradado: cada vez más juntas hacia la derecha.', 'Graded hatching: closer and closer towards the right.', todo(rayar(caja5(90, 380, 190, 190), 80, 24, null, 3), rayar(caja5(90, 380, 190, 190), 80, 12, (x) => x > 170, 3), rayar(caja5(90, 380, 190, 190), 80, 7, (x) => x > 230, 3))),
      sombra('Rayado cruzado degradado.', 'Graded cross-hatching.', todo(rayar(caja5(300, 380, 190, 190), 45, 14, null, 3), rayar(caja5(300, 380, 190, 190), -45, 14, (x) => x > 380, 3), rayar(caja5(300, 380, 190, 190), 0, 10, (x) => x > 440, 3))),
      sombra('Punteado: más puntos donde quieres más sombra.', 'Stippling: more dots where you want more shadow.', todo(punteado(caja5(510, 380, 190, 190), 26, null, 2.5), punteado(caja5(510, 380, 190, 190), 14, (x) => x > 600, 2.5))),
      sombra('Garabato: bucles sueltos y superpuestos.', 'Scribbling: loose, overlapping loops.', soloDentro(todo(garabato(720, 380, 190, 190, 40, 3), garabato(800, 380, 110, 190, 40, 11)), caja5(720, 380, 190, 190))),
      paso('Aplícalo: un cilindro con su elipse arriba.', 'Apply it: a cylinder with its ellipse on top.', todo(elipse(500, 690, 170, 45), linea(330, 690, 330, 900), linea(670, 690, 670, 900), elipse(500, 900, 170, 45, 0, 0, 180))),
      sombra('Sombrea el cilindro con curvas que siguen su forma, más juntas a la derecha.', 'Shade the cylinder with curves that follow its form, closer on the right.', todo(
        ...[730, 760, 790, 820, 850, 880].map((y) => elipse(500, y, 170, 45, 0, 10, 80)),
        ...[715, 730, 745, 760, 775, 790, 805, 820, 835, 850, 865, 880].map((y) => elipse(500, y, 170, 45, 0, 22, 62)))),
    ],
  });

  // ---------- Retrato con luz y sombra (sobre la cara del nivel 3) ----------
  const caraPoli = unir(contornoCara, ruta('M708,470 C742,262 660,150 515,140 C380,132 262,240 292,470'))[0];
  L({
    id: 'retrato-sombras', nivel: 5, cat: 'personas',
    titulo: ['Retrato con luz y sombra', 'Portrait with light and shadow'],
    desc: ['Las proporciones del nivel 3 y el sombreado del nivel 4, juntos.', 'The proportions from level 3 and the shading from level 4, together.'],
    colores: ['#f1c27d', '#e0ac69', '#8d5524', '#3d2314'],
    pasos: [
      guia('Construye la cabeza: óvalo, eje y líneas de ojos, nariz y boca.', 'Build the head: oval, axis and lines for eyes, nose and mouth.', todo(elipse(500, 470, 210, 290), linea(500, 150, 500, 800), linea(270, 470, 730, 470), linea(390, 600, 610, 600), linea(410, 665, 590, 665))),
      paso('Los rasgos: ojos, cejas, nariz y boca.', 'The features: eyes, brows, nose and mouth.', todo(ojoCara(408, 470), ojoCara(592, 470), simetrico(suave(350, 432, 400, 410, 460, 422)), ruta('M462,588 Q448,610 470,615 Q485,623 500,617 Q515,623 530,615 Q552,610 538,588'), ruta('M428,665 Q464,650 500,660 Q536,650 572,665'), ruta('M446,672 Q500,704 554,672'))),
      paso('El contorno, las orejas, el cuello y el pelo.', 'The outline, the ears, the neck and the hair.', todo(contornoCara, simetrico(ruta('M292,470 C252,452 248,602 302,606')), ruta('M292,470 C262,240 380,132 515,140 C660,150 742,262 708,470'), ruta('M298,425 C315,310 390,238 470,205'), ruta('M470,205 C560,240 652,290 704,425'), linea(415, 742, 405, 880), linea(585, 742, 595, 880))),
      guia('La luz viene de la izquierda: marca dónde empieza la sombra.', 'The light comes from the left: mark where the shadow begins.', todo(suave(560, 210, 640, 330, 650, 470, 625, 600, 580, 700, 540, 760), circulo(120, 300, 30))),
      sombra('El lado derecho de la cara, con un rayado suave.', 'The right side of the face, with soft hatching.', rayar(caraPoli, 60, 13, (x, y) => x > 560 + Math.sin((y - 200) / 180) * 70 && y > 220, 5)),
      sombra('Sombras pequeñas: bajo la nariz, bajo el labio y junto a los ojos.', 'Small shadows: under the nose, under the lip and next to the eyes.', todo(rayar(elipse(510, 628, 34, 10), 0, 5, null, 0), rayar(elipse(500, 712, 40, 11), 0, 5, null, 0), rayar(elipse(532, 450, 22, 26), 75, 7, null, 0), rayar(elipse(470, 450, 14, 22), 75, 8, null, 0))),
      sombra('El cuello, en sombra bajo la barbilla.', 'The neck, in shadow under the chin.', rayar([[415, 742], [585, 742], [592, 860], [408, 860], [415, 742]], 45, 10, (x, y) => y < 800 || x > 520, 3)),
      sombra('El pelo: trazos largos en la dirección en que crece.', 'The hair: long strokes in the direction it grows.', todo(suave(470, 205, 420, 230, 360, 320, 330, 420), suave(470, 205, 430, 250, 390, 330), suave(470, 205, 540, 230, 620, 300, 680, 420), suave(500, 210, 580, 260, 640, 360), suave(520, 150, 620, 180, 690, 280, 704, 400), suave(440, 150, 360, 190, 310, 300))),
      borrar(),
    ],
  });

  // ---------- La polilla luna (simetría y detalle) ----------
  const alaDel = ruta('M518,330 C640,220 820,168 880,210 C905,262 822,382 702,440 C640,470 560,470 518,452 Z');
  const alaTras = ruta('M518,462 C622,470 722,520 732,600 C737,680 702,762 692,905 C650,802 610,702 560,642 C530,604 515,542 518,462 Z');
  L({
    id: 'polilla-luna', nivel: 5, cat: 'animales',
    titulo: ['La polilla luna', 'The luna moth'],
    desc: ['De «Polillas Luna en el Jardín Botánico»: simetría perfecta y mucho detalle.', 'From «Luna Moths in the Botanical Garden»: perfect symmetry and lots of detail.'],
    libro: 'Polillas Luna en el Jardín Botánico',
    colores: ['#b5e48c', '#99d98c', '#d9ed92', '#76c893'],
    pasos: [
      guia('Un eje de simetría y dos líneas que marcan dónde acaban las alas.', 'A symmetry axis and two lines marking where the wings end.', todo(linea(500, 150, 500, 920), linea(120, 210, 880, 210), linea(300, 905, 700, 905))),
      paso('El cuerpo: cabeza, tórax peludo y abdomen.', 'The body: head, fuzzy thorax and abdomen.', todo(circulo(500, 300, 24), elipse(500, 380, 30, 55), elipse(500, 500, 22, 80))),
      paso('Las alas delanteras, iguales a cada lado.', 'The front wings, the same on each side.', simetrico(alaDel)),
      paso('Las alas traseras, con su cola larga, por detrás de las delanteras.', 'The back wings, with their long tails, behind the front ones.', simetrico(quitarDentro(alaTras, alaDel[0]))),
      paso('Un borde por dentro de cada ala.', 'A border inside each wing.', simetrico(todo(escalar(alaDel, 0.8, 690, 330), quitarDentro(escalar(alaTras, 0.82, 640, 660), alaDel[0])))),
      paso('Los ojos falsos: círculos con anillos.', 'The false eyes: circles with rings.', simetrico(todo(circulo(720, 300, 34), circulo(720, 300, 18), elipse(722, 296, 6, 10), circulo(640, 580, 30), circulo(640, 580, 15)))),
      paso('Las venas de las alas, desde el cuerpo hacia fuera.', 'The wing veins, from the body outwards.', simetrico(quitarDentro(soloDentro(todo(ruta('M520,350 Q680,260 860,215'), ruta('M520,380 Q640,350 760,390'), ruta('M520,410 Q610,420 680,440'), ruta('M522,480 Q620,540 690,640'), ruta('M520,520 Q600,620 660,800')), unir(alaDel, alaTras)[0]), circulo(720, 300, 36)[0], circulo(640, 580, 32)[0]))),
      paso('Antenas como plumas y pelo en el tórax.', 'Feathery antennae and fuzz on the thorax.', simetrico(todo(suave(508, 282, 540, 220, 590, 170), ...[0, 1, 2, 3, 4, 5, 6].map((k) => { const t = k / 7, x = 515 + t * 70, y = 262 - t * 88; return linea(x, y, x + 14, y + 8); }), ...[0, 1, 2, 3].map((k) => linea(505, 345 + k * 22, 520, 352 + k * 22))))),
      borrar(),
      sombra('Sombra suave junto al cuerpo, para dar volumen.', 'Soft shading next to the body, to give volume.', simetrico(rayar(alaDel, 70, 12, (x) => x < 580, 5))),
    ],
  });

  // ---------- Mandala del sol y la luna ----------
  const anillo = (n, r0, r1, forma, desfase = 0) => radial(forma(r0, r1), n, 500, 500, desfase);
  const rayo = (r0, r1, w = 14) => poli(500 + Math.sin((w * Math.PI) / 180) * r0, 500 - Math.cos((w * Math.PI) / 180) * r0, 500, 500 - r1, 500 - Math.sin((w * Math.PI) / 180) * r0, 500 - Math.cos((w * Math.PI) / 180) * r0);
  const gotaR = (r0, r1, w = 34) => ruta(`M500,${500 - r0} C${500 + w},${500 - r0 - (r1 - r0) * 0.4} ${500 + w * 0.8},${500 - r1} 500,${500 - r1} C${500 - w * 0.8},${500 - r1} ${500 - w},${500 - r0 - (r1 - r0) * 0.4} 500,${500 - r0}`);
  const lunita = (x, y, r) => quitarDentro(circulo(x, y, r), circulo(x + r * 0.45, y - r * 0.2, r * 0.85)[0]);
  L({
    id: 'mandala-sol-luna', nivel: 5, cat: 'mandalas',
    titulo: ['Mandala del sol y la luna', 'Sun and moon mandala'],
    desc: ['De «Mandalas Celestiales»: seis anillos y doce divisiones.', 'From «Celestial Mandalas»: six rings and twelve divisions.'],
    libro: 'Mandalas Celestiales de Sol y Luna',
    colores: ['#ffd166', '#f4a261', '#264653', '#2a9d8f', '#e9c46a'],
    pasos: [
      guia('Seis círculos concéntricos de ayuda.', 'Six concentric helper circles.', [70, 135, 205, 285, 365, 435].map((r) => circulo(500, 500, r))),
      guia('Doce divisiones, como un reloj.', 'Twelve divisions, like a clock.', [0, 30, 60, 90, 120, 150].map((a) => rotar(linea(500, 60, 500, 940), a))),
      paso('El centro: un círculo con una luna creciente y una estrella.', 'The centre: a circle with a crescent moon and a star.', todo(circulo(500, 500, 70), lunita(492, 505, 46), estrella(530, 478, 12, 5))),
      paso('Doce rayos de sol alrededor.', 'Twelve sun rays around it.', todo(anillo(12, 70, 135, (a, b) => rayo(a, b, 13)), circulo(500, 500, 135))),
      paso('Doce pétalos en forma de gota entre los rayos.', 'Twelve teardrop petals between the rays.', todo(anillo(12, 140, 202, (a, b) => gotaR(a, b, 30), 15), circulo(500, 500, 205))),
      paso('Una cenefa de pequeños arcos.', 'A border of little arches.', todo(anillo(24, 205, 0, () => elipse(500, 500 - 205, 27, 34, 0, 180, 360)), circulo(500, 500, 285))),
      paso('Doce pétalos grandes en punta, con una línea dentro.', 'Twelve big pointed petals, with a line inside.', todo(anillo(12, 285, 365, (a, b) => petaloPunta(a, b, 96)), anillo(12, 300, 350, (a, b) => linea(500, 500 - a, 500, 500 - b)))),
      paso('Lunas entre los pétalos.', 'Moons between the petals.', anillo(12, 0, 0, () => lunita(500, 500 - 340, 16), 15)),
      paso('El anillo exterior: rayos largos y cortos y un círculo final.', 'The outer ring: long and short rays and a final circle.', todo(anillo(24, 370, 430, (a, b) => linea(500, 500 - a, 500, 500 - b)), anillo(24, 0, 0, () => circulo(500, 500 - 405, 6), 7.5), circulo(500, 500, 440))),
      borrar(),
    ],
  });

  // ---------- La flor de loto ----------
  const petC = ruta('M500,650 C395,520 415,350 500,235 C585,350 605,520 500,650 Z');
  const pet2 = ruta('M492,656 C345,600 292,440 316,300 C425,365 494,500 492,656 Z');
  const pet3 = ruta('M482,664 C305,664 192,582 150,462 C290,462 414,536 482,664 Z');
  const pet4 = ruta('M472,674 C335,714 200,704 108,652 C222,604 368,612 472,674 Z');
  const nenufar = (cx, cy, rx, ry) => todo(elipse(cx, cy, rx, ry, 0, 18, 342), poli(cx + rx * Math.cos(0.314), cy + ry * Math.sin(0.314), cx + rx * 0.25, cy, cx + rx * Math.cos(-0.314), cy + ry * Math.sin(-0.314)));
  const pets = [petC, pet2, espejo(pet2), pet3, espejo(pet3), pet4, espejo(pet4)];
  const detras = (i) => quitarDentro(pets[i], ...pets.slice(0, i).map((p) => p[0]));
  L({
    id: 'loto', nivel: 5, cat: 'naturaleza',
    titulo: ['La flor de loto', 'The lotus flower'],
    desc: ['De «Mandalas de Loto»: pétalos en capas, de delante hacia atrás.', 'From «Lotus Mandalas»: layered petals, from front to back.'],
    libro: 'Mandalas de Loto y Fases Lunares',
    colores: ['#ffafcc', '#ffc8dd', '#cdb4db', '#a2d2ff', '#80b918'],
    pasos: [
      guia('El eje, la línea del agua y un cuenco de ayuda para la flor.', 'The axis, the water line and a helper bowl for the flower.', todo(linea(500, 220, 500, 720), linea(80, 700, 920, 700), elipse(500, 600, 330, 110, 0, 0, 180))),
      paso('El pétalo central, alto y en punta.', 'The central petal, tall and pointed.', petC),
      paso('Dos pétalos detrás, inclinados hacia fuera.', 'Two petals behind it, leaning outwards.', [detras(1), detras(2)]),
      paso('Dos pétalos más, más abiertos.', 'Two more petals, more open.', [detras(3), detras(4)]),
      paso('Los pétalos de la base, casi tumbados.', 'The base petals, almost lying flat.', [detras(5), detras(6)]),
      paso('Un nervio suave en cada pétalo.', 'A soft vein in each petal.', todo(soloDentro(linea(500, 620, 500, 300), petC[0]), simetrico(todo(quitarDentro(suave(488, 630, 420, 510, 355, 350), petC[0]), quitarDentro(suave(478, 650, 340, 580, 215, 482), petC[0], pet2[0]))))),
      paso('El agua y dos hojas de nenúfar.', 'The water and two lily pads.', todo(quitarDentro(todo(linea(60, 700, 940, 700), suave(380, 730, 500, 724, 620, 730), suave(300, 760, 420, 754, 540, 762)), ...pets.map((p) => p[0])), nenufar(200, 790, 150, 42), nenufar(790, 830, 170, 46))),
      paso('Un capullo cerrado en su tallo.', 'A closed bud on its stem.', todo(ruta('M820,560 C780,500 800,440 840,410 C870,450 870,510 820,560 Z'), suave(822, 560, 830, 640, 820, 700))),
      borrar(),
      sombra('Sombrea la base de cada pétalo: ahí la luz llega menos.', 'Shade the base of each petal: less light reaches there.', todo(pets.map((p, i) => quitarDentro(rayar(p, 70, 12, (x, y) => y > 580, 5), ...pets.slice(0, i).map((q) => q[0]))))),
    ],
  });

  // ======================================================================
  // LECCIONES NUEVAS (ampliación a 8 niveles)
  // ======================================================================

  const tuboP = (pts, ...r) => tubo(pts.flat(), ...r);

  // ---------- Nivel 1 ----------
  const globos = [[300, 330], [500, 270], [700, 340]];
  L({
    id: 'globos', nivel: 1, cat: 'objetos',
    titulo: ['Globos de fiesta', 'Party balloons'],
    desc: ['Óvalos, cuerdas onduladas y un lazo: ¡a celebrarlo!', 'Ovals, wavy strings and a bow: let’s party!'],
    colores: ['#ff595e', '#ffca3a', '#1982c4', '#8ac926'],
    pasos: [
      paso('Tres óvalos de pie: son los globos.', 'Three standing ovals: the balloons.', globos.map(([x, y]) => elipse(x, y, 95, 120))),
      paso('Un nudito en forma de triángulo debajo de cada globo.', 'A little triangle knot under each balloon.', globos.map(([x, y]) => poli([x - 14, y + 136, x, y + 120, x + 14, y + 136], true))),
      paso('Las cuerdas: líneas onduladas que bajan y se juntan.', 'The strings: wavy lines going down and meeting.', globos.map(([x, y]) => suave(x, y + 136, x + (500 - x) * 0.3 + 20, y + 260, x + (500 - x) * 0.7 - 20, 720, 500, 840))),
      paso('Un lazo donde se juntan las cuerdas.', 'A bow where the strings meet.', todo(elipse(460, 850, 40, 22, -15), elipse(540, 850, 40, 22, 15), circulo(500, 850, 10))),
      paso('El brillo: un arquito en cada globo, arriba a la izquierda.', 'The shine: a little arc on each balloon, top left.', globos.map(([x, y]) => elipse(x - 10, y - 10, 55, 80, 0, 195, 245))),
    ],
  });

  const nubeChica = (cx, cy) => escalar(mover(nube(), cx - 500, cy - 340), 0.42, cx, cy);
  const arcosIris = [380, 325, 270, 215].map((r) => elipse(500, 720, r, r, 0, 180, 360));
  const nubesIris = [nubeChica(205, 720), nubeChica(795, 720)];
  L({
    id: 'arcoiris', nivel: 1, cat: 'naturaleza',
    titulo: ['El arcoíris', 'The rainbow'],
    desc: ['Arcos uno dentro de otro, del más grande al más pequeño.', 'Arches inside each other, from the biggest to the smallest.'],
    colores: ['#e63946', '#f4a261', '#ffd166', '#06d6a0', '#118ab2', '#7a4fb0'],
    pasos: [
      paso('El arco más grande, como un puente.', 'The biggest arch, like a bridge.', quitarDentro(arcosIris[0], ...nubesIris.map((n) => n[0]))),
      paso('Otro arco justo debajo, un poco más pequeño.', 'Another arch just under it, a little smaller.', quitarDentro(arcosIris[1], ...nubesIris.map((n) => n[0]))),
      paso('Dos arcos más: cada vez más pequeños.', 'Two more arches: smaller and smaller.', quitarDentro(todo(arcosIris[2], arcosIris[3]), ...nubesIris.map((n) => n[0]))),
      paso('Una nube esponjosa a cada lado.', 'A fluffy cloud on each side.', nubesIris),
      paso('Y un sol pequeñito arriba.', 'And a tiny sun at the top.', todo(circulo(840, 180, 45), radial(linea(840, 115, 840, 85), 8, 840, 180))),
    ],
  });

  const cabezaOruga = circulo(730, 460, 90);
  const cuerpoOruga = (() => {
    const cs = [[610, 540], [500, 500], [390, 540], [280, 500]].map(([x, y]) => circulo(x, y, 68));
    return cs.map((c, i) => quitarDentro(c, cabezaOruga[0], ...cs.slice(0, i).map((q) => q[0])));
  })();
  L({
    id: 'oruga', nivel: 1, cat: 'animales',
    titulo: ['La oruga glotona', 'The hungry caterpillar'],
    desc: ['Círculos en fila: lo de delante se dibuja primero.', 'Circles in a row: what is in front is drawn first.'],
    colores: ['#8ac926', '#52b788', '#ff595e', '#ffca3a'],
    pasos: [
      paso('La cabeza: un círculo grande a la derecha.', 'The head: a big circle on the right.', cabezaOruga),
      paso('El cuerpo: círculos detrás de la cabeza, uno tras otro, subiendo y bajando.', 'The body: circles behind the head, one after another, going up and down.', cuerpoOruga),
      paso('La cara: dos ojos con su brillo y una sonrisa.', 'The face: two eyes with a sparkle and a smile.', todo(circulo(700, 440, 18), circulo(770, 440, 18), circulo(706, 434, 5), circulo(776, 434, 5), sonrisa(738, 505, 70, 30))),
      paso('Dos antenas con una bolita en la punta.', 'Two antennae with a little ball on the tip.', todo(suave(700, 375, 680, 320, 650, 290), suave(760, 375, 790, 320, 820, 295), circulo(642, 282, 12), circulo(828, 287, 12))),
      paso('Patitas cortas debajo de cada círculo.', 'Short little legs under each circle.', [[610, 540], [500, 500], [390, 540], [280, 500]].map(([x, y]) => todo(linea(x - 22, y + 64, x - 26, y + 100), linea(x + 22, y + 64, x + 26, y + 100)))),
      paso('La hierba donde pasea.', 'The grass where it walks.', suave(160, 650, 300, 635, 450, 655, 600, 640, 750, 655, 860, 640)),
    ],
  });

  L({
    id: 'estrella', nivel: 1, cat: 'fantasia',
    titulo: ['La estrella mágica', 'The magic star'],
    desc: ['Tu primera línea de ayuda: un círculo que luego se borra.', 'Your first helper line: a circle you erase afterwards.'],
    colores: ['#ffd60a', '#ffc300', '#ff70a6', '#9bf6ff'],
    pasos: [
      guia('Un círculo de ayuda, muy suave: la estrella cabe dentro.', 'A very light helper circle: the star fits inside.', circulo(500, 500, 320)),
      paso('La estrella: cinco puntas que tocan el círculo.', 'The star: five points touching the circle.', estrella(500, 500, 320, 135, 5)),
      paso('Su cara: ojitos y una sonrisa.', 'Its face: little eyes and a smile.', todo(circulo(450, 500, 16), circulo(550, 500, 16), sonrisa(500, 575, 90, 38))),
      borrar(),
      paso('Estrellitas y destellos alrededor.', 'Little stars and sparkles around it.', todo(estrella(160, 200, 45, 19), estrella(850, 170, 35, 15), estrella(840, 820, 40, 17),
        todo([[180, 800], [880, 480], [130, 520]].map(([x, y]) => todo(linea(x - 22, y, x + 22, y), linea(x, y - 22, x, y + 22)))))),
    ],
  });

  // ---------- Nivel 2 ----------
  const cerezaH = circulo(500, 318, 34);
  const bolaH = quitarDentro(ruta('M372,520 C356,420 430,350 500,348 C570,350 644,420 628,520 C606,546 588,512 566,534 C540,562 520,520 496,544 C472,566 452,520 430,540 C410,556 386,546 372,520 Z'), cerezaH[0]);
  const conoH = quitarDentro(poli([392, 520, 608, 520, 500, 900], true), bolaH[0]);
  L({
    id: 'helado', nivel: 2, cat: 'objetos',
    titulo: ['Un helado de cucurucho', 'An ice-cream cone'],
    desc: ['Lo que está delante se dibuja primero: cereza, bola y cono.', 'What is in front is drawn first: cherry, scoop and cone.'],
    colores: ['#ffafcc', '#e5989b', '#d4a373', '#e63946'],
    pasos: [
      paso('Empieza por lo que está más delante: la cereza.', 'Start with what is in front: the cherry.', cerezaH),
      paso('La bola de helado, con chorretones abajo.', 'The ice-cream scoop, with drips at the bottom.', bolaH),
      paso('El cono: un triángulo con la punta hacia abajo.', 'The cone: a triangle pointing down.', conoH),
      paso('La rejilla del cono: líneas cruzadas.', 'The cone pattern: crossing lines.', quitarDentro(soloDentro(todo([...Array(7)].map((_, k) => linea(300 + k * 60, 480, 460 + k * 60, 920)), [...Array(7)].map((_, k) => linea(700 - k * 60, 480, 540 - k * 60, 920))), poli([392, 520, 608, 520, 500, 900], true)), bolaH[0])),
      paso('El rabito de la cereza.', 'The cherry stalk.', suave(505, 286, 512, 240, 540, 205)),
      paso('Virutas de colores sobre la bola.', 'Colourful sprinkles on the scoop.', todo([[440, 430, 20], [520, 400, -30], [570, 460, 60], [470, 490, -60], [400, 480, 10], [560, 510, 30]].map(([x, y, a]) => rotar(capsula(x - 16, y - 5, x + 16, y + 5, 5), a, x, y)))),
    ],
  });

  const cascoB = poli([240, 600, 760, 600, 680, 720, 320, 720], true);
  L({
    id: 'barco', nivel: 2, cat: 'objetos',
    titulo: ['El barco de vela', 'The sailing boat'],
    desc: ['Triángulos y trapecios que navegan.', 'Triangles and trapezoids that sail.'],
    colores: ['#e63946', '#f1faee', '#457b9d', '#a8dadc'],
    pasos: [
      paso('El casco: una forma ancha arriba y estrecha abajo.', 'The hull: wide at the top and narrow at the bottom.', cascoB),
      paso('El mástil: una línea recta hacia arriba.', 'The mast: a straight line upwards.', linea(500, 600, 500, 190)),
      paso('Dos velas: triángulos a cada lado del mástil.', 'Two sails: triangles on each side of the mast.', todo(poli([512, 230, 512, 575, 730, 575], true), poli([488, 290, 488, 575, 320, 575], true))),
      paso('Una bandera en lo más alto.', 'A flag at the very top.', poli([500, 190, 575, 212, 500, 234])),
      paso('Tres ventanas redondas.', 'Three round windows.', todo(circulo(390, 655, 18), circulo(500, 655, 18), circulo(610, 655, 18))),
      paso('Las olas: por delante del barco.', 'The waves: in front of the boat.', quitarDentro(todo(suave(120, 710, 220, 690, 320, 715, 420, 690, 520, 715, 620, 690, 720, 715, 820, 690, 880, 705), suave(160, 780, 260, 760, 360, 785, 460, 760, 560, 785, 660, 760, 760, 785, 840, 770)), cascoB[0])),
      paso('Y dos gaviotas en el cielo.', 'And two seagulls in the sky.', todo(suave(180, 260, 205, 240, 230, 262), suave(230, 262, 255, 240, 280, 260), suave(760, 330, 780, 314, 800, 332), suave(800, 332, 820, 314, 840, 330))),
    ],
  });

  const manzanaF = ruta('M500,330 C440,280 300,290 290,450 C280,620 400,760 470,740 C490,735 510,735 530,740 C600,760 720,620 710,450 C700,290 560,280 500,330 Z');
  const cabezaGus = circulo(652, 500, 34);
  const cuerpoGus = quitarDentro(tuboP([[595, 568], [612, 535], [640, 510]], 30, false), cabezaGus[0]);
  L({
    id: 'manzana', nivel: 2, cat: 'naturaleza',
    titulo: ['La manzana y el gusanito', 'The apple and the little worm'],
    desc: ['Una forma redonda con un hoyito arriba… ¡y alguien dentro!', 'A round shape with a dip on top… and someone inside!'],
    colores: ['#d62828', '#f77f00', '#80b918', '#ffd166'],
    pasos: [
      paso('La manzana: redonda, con un hoyito arriba y otro abajo.', 'The apple: round, with a dip at the top and the bottom.', quitarDentro(manzanaF, elipse(598, 568, 32, 26)[0], cuerpoGus.flat(), cabezaGus[0])),
      paso('El rabito, que sale del hoyito.', 'The stalk, coming out of the dip.', tuboP([[500, 336], [496, 290], [512, 236]], 14)),
      paso('Una hoja con su nervio.', 'A leaf with its vein.', todo(hoja(512, 282, 650, 222, 0.4), linea(520, 278, 630, 230))),
      paso('El brillo: una curva en el lado de la luz.', 'The shine: a curve on the light side.', elipse(380, 440, 45, 80, 20, 200, 280)),
      paso('El agujero y el gusanito que se asoma.', 'The hole and the little worm peeking out.', todo(quitarDentro(elipse(598, 568, 32, 26), cuerpoGus.flat()), cuerpoGus, cabezaGus)),
      paso('Su cara: ojos curiosos y una sonrisa.', 'Its face: curious eyes and a smile.', todo(circulo(642, 492, 8), circulo(666, 492, 8), sonrisa(654, 516, 26, 10))),
    ],
  });

  // ---------- Nivel 3 ----------
  const orejaP = ruta('M300,275 C230,270 195,350 205,440 C212,490 255,500 280,460 C300,420 310,350 300,275 Z');
  const orejasP = simetrico(orejaP, 400);
  const cabezaP = quitarDentro(elipse(400, 360, 130, 120), ...orejasP);
  const cuerpoPF = elipse(570, 555, 210, 130);
  const cuerpoP = quitarDentro(cuerpoPF, elipse(400, 360, 130, 120)[0], ...orejasP);
  const patasP = [450, 520, 650, 720].map((x, i) => quitarDentro(capsula(x - 30, 600, x + 30, i % 3 ? 810 : 800, 30), cuerpoPF[0]));
  L({
    id: 'perro', nivel: 3, cat: 'animales',
    titulo: ['El perrito', 'The puppy'],
    desc: ['Círculo para la cabeza, óvalo para el cuerpo: así se construye un animal.', 'A circle for the head, an oval for the body: that’s how you build an animal.'],
    colores: ['#d4a373', '#faedcd', '#6f4e37', '#e63946'],
    pasos: [
      guia('Formas de ayuda: un círculo para la cabeza y un óvalo para el cuerpo.', 'Helper shapes: a circle for the head and an oval for the body.', todo(circulo(400, 360, 125), elipse(570, 555, 210, 130))),
      paso('Las orejas caídas, a los lados de la cabeza.', 'The floppy ears, on the sides of the head.', orejasP),
      paso('La cabeza, entre las orejas.', 'The head, between the ears.', cabezaP),
      paso('El hocico, la nariz y la boca.', 'The muzzle, the nose and the mouth.', todo(elipse(400, 420, 62, 45), elipse(400, 392, 24, 16), linea(400, 408, 400, 425), elipse(380, 425, 20, 14, 0, 20, 160), elipse(420, 425, 20, 14, 0, 20, 160))),
      paso('Los ojos, con su brillo.', 'The eyes, with their sparkle.', todo(circulo(350, 325, 17), circulo(450, 325, 17), circulo(356, 319, 6), circulo(456, 319, 6))),
      paso('El cuerpo, detrás de la cabeza.', 'The body, behind the head.', cuerpoP),
      paso('Cuatro patas: rectángulos con las puntas redondas.', 'Four legs: rectangles with round ends.', patasP),
      paso('La cola, alegre y hacia arriba.', 'The tail, happy and pointing up.', quitarDentro(tuboP([[760, 520], [820, 470], [845, 395]], [24, 10]), cuerpoPF[0])),
      borrar(),
      paso('Una mancha en el lomo.', 'A patch on its back.', quitarDentro(soloDentro(elipse(650, 520, 60, 42), cuerpoPF[0]), elipse(400, 360, 130, 120)[0])),
    ],
  });

  const picoPato = ruta('M308,330 C262,318 226,338 232,362 C246,384 290,382 312,368 Z');
  const cabezaPato = quitarDentro(circulo(400, 330, 100), picoPato[0]);
  const cuerpoPatoF = ruta('M330,560 C320,470 420,440 470,470 C540,515 650,470 770,410 C780,520 745,700 560,740 C420,760 330,680 330,560 Z');
  L({
    id: 'pato', nivel: 3, cat: 'animales',
    titulo: ['El patito', 'The duckling'],
    desc: ['Formas sencillas que se tapan unas a otras.', 'Simple shapes that hide each other.'],
    colores: ['#ffd60a', '#ffc300', '#fb8500', '#90e0ef'],
    pasos: [
      guia('Formas de ayuda: un círculo para la cabeza y un óvalo tumbado para el cuerpo.', 'Helper shapes: a circle for the head and a lying oval for the body.', todo(circulo(400, 330, 100), elipse(550, 600, 220, 140))),
      paso('El pico: lo que está más delante.', 'The beak: the thing most in front.', picoPato),
      paso('La cabeza redonda, detrás del pico.', 'The round head, behind the beak.', cabezaPato),
      paso('El ojo con su brillo.', 'The eye with its sparkle.', todo(circulo(375, 300, 15), circulo(380, 295, 5))),
      paso('El cuerpo, con la colita levantada.', 'The body, with its little tail raised.', quitarDentro(cuerpoPatoF, circulo(400, 330, 100)[0])),
      paso('El ala, con tres plumas.', 'The wing, with three feathers.', todo(ruta('M470,560 C540,515 660,535 690,600 C650,655 560,670 500,635 Z'), suave(520, 615, 590, 640, 660, 612))),
      paso('Las patas: palitos y pies en abanico.', 'The legs: sticks and fan-shaped feet.', todo(linea(470, 742, 470, 800), linea(560, 740, 560, 800), poli([430, 815, 470, 795, 510, 815], true), poli([520, 815, 560, 795, 600, 815], true))),
      borrar(),
      paso('El charco donde chapotea.', 'The puddle it splashes in.', quitarDentro(elipse(510, 815, 260, 40), poli([430, 815, 470, 795, 510, 815], true)[0], poli([520, 815, 560, 795, 600, 815], true)[0])),
    ],
  });

  // ---------- Nivel 4 ----------
  L({
    id: 'robot', nivel: 4, cat: 'objetos',
    titulo: ['El robot simétrico', 'The symmetric robot'],
    desc: ['Rectángulos y círculos, iguales a cada lado del eje.', 'Rectangles and circles, the same on both sides of the axis.'],
    colores: ['#adb5bd', '#4cc9f0', '#f72585', '#ffd60a'],
    pasos: [
      guia('Una línea de ayuda vertical: el eje de simetría.', 'A vertical helper line: the axis of symmetry.', linea(500, 100, 500, 880)),
      paso('La cabeza: un rectángulo con las esquinas redondas.', 'The head: a rectangle with rounded corners.', capsula(395, 200, 605, 345, 26)),
      paso('La antena.', 'The antenna.', todo(linea(500, 200, 500, 145), circulo(500, 132, 13))),
      paso('Ojos y boca, iguales a cada lado.', 'Eyes and mouth, the same on each side.', todo(simetrico(todo(circulo(450, 262, 24), circulo(450, 262, 9))), rect(450, 298, 550, 322), linea(475, 298, 475, 322), linea(500, 298, 500, 322), linea(525, 298, 525, 322))),
      paso('El cuello y el cuerpo.', 'The neck and the body.', todo(rect(470, 345, 530, 372), capsula(355, 372, 645, 625, 22))),
      paso('El panel del pecho, con botones.', 'The chest panel, with buttons.', todo(rect(420, 420, 580, 520), circulo(455, 470, 15), circulo(500, 470, 15), circulo(545, 470, 15), linea(430, 570, 570, 570), linea(430, 595, 540, 595))),
      paso('Los brazos, detrás del cuerpo, y las pinzas.', 'The arms, behind the body, and the claws.', simetrico(todo(quitarDentro(tuboP([[370, 400], [300, 470], [285, 565]], 30), capsula(355, 372, 645, 625, 22)[0]), elipse(285, 605, 30, 30, 0, 135, 405)))),
      paso('Las piernas y los pies.', 'The legs and the feet.', simetrico(todo(rect(415, 625, 470, 800), capsula(385, 800, 480, 840, 14)))),
      borrar(),
    ],
  });

  // ---------- Nivel 5 ----------
  const yElip = (cx, cy, rx, ry, x, abajo = true) => cy + (abajo ? 1 : -1) * ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  L({
    id: 'cilindro-cono', nivel: 5, cat: 'fundamentos',
    titulo: ['Volúmenes: el cilindro y el cono', 'Volumes: the cylinder and the cone'],
    desc: ['Las elipses convierten círculos planos en objetos con volumen.', 'Ellipses turn flat circles into objects with volume.'],
    pasos: [
      guia('Dos ejes verticales: el centro de cada figura.', 'Two vertical axes: the centre of each shape.', todo(linea(300, 220, 300, 720), linea(700, 220, 700, 720))),
      paso('La tapa del cilindro: una elipse entera.', 'The top of the cylinder: a whole ellipse.', elipse(300, 300, 140, 45)),
      paso('Los lados: dos líneas rectas hacia abajo.', 'The sides: two straight lines going down.', todo(linea(160, 300, 160, 650), linea(440, 300, 440, 650))),
      guia('La parte de atrás de la base no se ve: solo de ayuda.', 'The back of the base can’t be seen: helper only.', elipse(300, 650, 140, 45, 0, 180, 360)),
      paso('La parte de delante de la base: media elipse.', 'The front of the base: half an ellipse.', elipse(300, 650, 140, 45, 0, 0, 180)),
      guia('El cono: la elipse de la base, de ayuda.', 'The cone: the base ellipse, as a helper.', elipse(700, 650, 150, 48, 0, 180, 360)),
      paso('La base del cono y sus lados hasta la punta.', 'The cone base and its sides up to the tip.', todo(elipse(700, 650, 150, 48, 0, 0, 180), linea(550, 650, 700, 270), linea(850, 650, 700, 270))),
      borrar(),
      sombra('La luz viene de la izquierda: raya el lado derecho, más junto en el borde.', 'Light comes from the left: hatch the right side, closer together at the edge.', todo(
        [360, 380, 396, 410, 420, 428, 434].map((x) => linea(x, yElip(300, 300, 140, 45, x) + 4, x, yElip(300, 650, 140, 45, x) - 4)),
        [770, 790, 806, 820, 832].map((x) => { const yb = yElip(700, 650, 150, 48, x) - 4, t = 0.12; return linea(x + (700 - x) * t, yb + (270 - yb) * t, x, yb); }))),
      sombra('La sombra en el suelo, hacia la derecha.', 'The shadow on the ground, to the right.', quitarDentro(rayar(elipse(620, 706, 200, 30), 0, 9, null, 4), rect(160, 255, 440, 650)[0], elipse(300, 650, 140, 45)[0], poli([550, 650, 700, 270, 850, 650], true)[0], elipse(700, 650, 150, 48)[0])),
    ],
  });

  // ---------- Nivel 6 ----------
  const marcoT = (i) => { const c = i % 2, f = Math.floor(i / 2); const x0 = 110 + c * 420, y0 = 90 + f * 290; return [x0, y0, x0 + 360, y0 + 250]; };
  const dentroDe = (i, tr) => soloDentro(tr, rect(...marcoT(i)));
  const texMadera = (() => { const [x0, y0, x1, y1] = marcoT(0), kx = 290, ky = 230; const nudo = elipse(kx, ky, 36, 18); const out = [nudo, elipse(kx, ky, 60, 32)]; for (let k = 0; k < 9; k++) { const y = y0 + 20 + k * 26; out.push(quitarDentro(suave(x0, y, x0 + 90, y + 6, x0 + 180, y - (Math.abs(y - ky) < 60 ? (60 - Math.abs(y - ky)) * (y < ky ? 1 : -1) * 0.9 : 0) - 4, x0 + 270, y + 5, x1, y), elipse(kx, ky, 66, 38)[0])); } return out; })();
  const texLadrillo = (() => { const [x0, y0, x1, y1] = marcoT(1), out = []; for (let f = 0; f < 5; f++) { const y = y0 + f * 50; out.push(linea(x0, y + 50, x1, y + 50)); for (let x = x0 + (f % 2 ? 45 : 90); x < x1; x += 90) out.push(linea(x, y, x, y + 50)); } return out; })();
  const texEscamas = (() => { const [x0, y0, x1, y1] = marcoT(2), out = []; for (let f = 0; f < 7; f++) for (let c = -1; c < 9; c++) { const x = x0 + c * 44 + (f % 2) * 22, y = y0 + 10 + f * 36; out.push(elipse(x, y, 22, 26, 0, 0, 180)); } return out; })();
  const texPelo = (() => { const [x0, y0] = marcoT(3), out = []; let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let f = 0; f < 8; f++) for (let c = 0; c < 12; c++) { const x = x0 + 10 + c * 30 + r() * 12, y = y0 + 20 + f * 30 + r() * 10; out.push(suave(x, y, x + 8, y + 16, x + 4, y + 34)); } return out; })();
  const texHierba = (() => { const [x0, y0] = marcoT(4), out = []; for (let f = 0; f < 4; f++) for (let c = 0; c < 15; c++) { const x = x0 + 12 + c * 24 + (f % 2) * 12, y = y0 + 70 + f * 58; out.push(suave(x - 6, y, x - 2, y - 30, x + 4 + (c % 3) * 3, y - 56)); } return out; })();
  const texPiedra = (() => { const [x0, y0] = marcoT(5), out = []; const piedras = [[60, 50, 55, 40], [180, 45, 60, 38], [300, 55, 50, 42], [110, 140, 62, 44], [240, 135, 58, 40], [40, 215, 45, 34], [170, 220, 55, 32], [300, 210, 52, 38]]; piedras.forEach(([cx, cy, rx, ry], k) => out.push(suave([x0 + cx - rx, y0 + cy, x0 + cx - rx * 0.3, y0 + cy - ry, x0 + cx + rx * 0.6, y0 + cy - ry * 0.8, x0 + cx + rx, y0 + cy + (k % 2 ? 6 : -6), x0 + cx + rx * 0.3, y0 + cy + ry, x0 + cx - rx * 0.6, y0 + cy + ry * 0.85], true))); return out; })();
  L({
    id: 'texturas', nivel: 6, cat: 'fundamentos',
    titulo: ['Texturas: madera, ladrillo, escamas…', 'Textures: wood, brick, scales…'],
    desc: ['Con líneas puedes hacer que algo parezca duro, suave o rugoso.', 'With lines you can make something look hard, soft or rough.'],
    pasos: [
      paso('Seis recuadros: uno para cada textura.', 'Six boxes: one for each texture.', [0, 1, 2, 3, 4, 5].map((i) => rect(...marcoT(i)))),
      paso('Madera: vetas largas y onduladas que rodean un nudo.', 'Wood: long wavy grain lines around a knot.', dentroDe(0, todo(texMadera))),
      paso('Ladrillo: filas de rectángulos, cada fila desplazada media pieza.', 'Brick: rows of rectangles, each row shifted by half a brick.', dentroDe(1, todo(texLadrillo))),
      paso('Escamas: medios círculos en filas que se solapan.', 'Scales: half circles in overlapping rows.', dentroDe(2, todo(texEscamas))),
      paso('Pelaje: trazos cortos y curvos, todos en la misma dirección.', 'Fur: short curved strokes, all in the same direction.', dentroDe(3, todo(texPelo))),
      paso('Hierba: hojas finas que salen de abajo hacia arriba.', 'Grass: thin blades going from bottom to top.', dentroDe(4, todo(texHierba))),
      paso('Piedra: formas redondeadas e irregulares, ninguna igual.', 'Stone: rounded, irregular shapes, none the same.', dentroDe(5, todo(texPiedra))),
    ],
  });

  const manzanaLuz = mover(manzanaF, 0, 0);
  L({
    id: 'luz-y-sombra', nivel: 6, cat: 'naturaleza',
    titulo: ['Luz, sombra y sombra proyectada', 'Light, shade and cast shadow'],
    desc: ['La luz decide dónde va cada sombra. Lo verás en una manzana.', 'Light decides where every shadow goes. You’ll see it on an apple.'],
    colores: ['#d62828', '#f77f00', '#80b918'],
    pasos: [
      guia('Marca de dónde viene la luz: arriba a la izquierda.', 'Mark where the light comes from: top left.', todo(circulo(140, 140, 40), linea(185, 185, 300, 300), linea(185, 140, 300, 230), linea(140, 185, 230, 300))),
      paso('La manzana, con su hoyito.', 'The apple, with its dip.', manzanaLuz),
      paso('El rabito y la hoja.', 'The stalk and the leaf.', todo(tuboP([[500, 336], [496, 290], [512, 236]], 14), hoja(512, 282, 650, 222, 0.4))),
      guia('El brillo: la zona más clara, donde la luz da de lleno. Ahí no se sombrea.', 'The highlight: the brightest area, where the light hits. Don’t shade there.', elipse(390, 430, 50, 70, 20)),
      sombra('Sombra propia: el lado contrario a la luz, con rayas que siguen la forma.', 'Form shadow: the side away from the light, with strokes that follow the shape.', rayar(manzanaLuz, 120, 13, (x, y) => (x - 330) * 0.8 + (y - 380) > 260 && (x - 330) * 0.8 + (y - 380) < 520, 8)),
      sombra('Más oscuro donde la sombra empieza: dobla las rayas.', 'Darker where the shadow begins: double the strokes.', rayar(manzanaLuz, 30, 15, (x, y) => (x - 330) * 0.8 + (y - 380) > 300 && (x - 330) * 0.8 + (y - 380) < 420, 8)),
      paso('La sombra proyectada en la mesa, al lado contrario de la luz.', 'The cast shadow on the table, opposite the light.', quitarDentro(todo(elipse(610, 745, 220, 42), linea(150, 745, 380, 745)), manzanaLuz[0])),
      sombra('Rellena la sombra proyectada: es la parte más oscura.', 'Fill in the cast shadow: it is the darkest part.', quitarDentro(rayar(elipse(610, 745, 220, 42), 0, 8, null, 4), manzanaLuz[0])),
      borrar(),
    ],
  });

  // ---------- Nivel 7 ----------
  const dedos = [[420, 215, -6], [490, 175, -1], [560, 200, 4], [625, 265, 9]].map(([x, yt, a]) => rotar(capsula(x - 30, yt, x + 30, 470, 30), a, x, 470));
  const palma = quitarDentro(ruta('M370,520 C365,455 378,425 400,415 L610,415 C640,425 652,455 650,520 C645,620 620,700 570,740 L450,740 C400,700 375,620 370,520 Z'), ...dedos.map((d) => d[0]));
  const palmaF = ruta('M370,520 C365,455 378,425 400,415 L610,415 C640,425 652,455 650,520 C645,620 620,700 570,740 L450,740 C400,700 375,620 370,520 Z');
  L({
    id: 'manos', nivel: 7, cat: 'personas',
    titulo: ['Dibujar la mano', 'Drawing the hand'],
    desc: ['La mano se construye con una palma y cilindros para los dedos.', 'The hand is built from a palm and cylinders for the fingers.'],
    pasos: [
      guia('La palma es casi un cuadrado; el dedo corazón mide lo mismo que la palma.', 'The palm is almost a square; the middle finger is as long as the palm.', todo(capsula(370, 415, 650, 740, 60), linea(490, 415, 490, 175))),
      guia('Las líneas de los dedos con sus nudillos: forman un arco.', 'The finger lines with their knuckles: they form an arch.', todo([[420, 215], [490, 175], [560, 200], [625, 265]].map(([x, yt]) => linea(x, 470, x, yt)), suave(400, 450, 490, 420, 650, 460), suave(410, 340, 490, 300, 640, 370), [[420, 300], [490, 260], [560, 290], [625, 340]].map(([x, y]) => circulo(x, y, 6)))),
      paso('Los cuatro dedos: cilindros con la punta redonda, ligeramente abiertos.', 'The four fingers: cylinders with round tips, slightly spread.', dedos),
      paso('La palma, por detrás de los dedos.', 'The palm, behind the fingers.', palma),
      paso('El pulgar sale del lado y apunta hacia fuera.', 'The thumb comes from the side and points outwards.', quitarDentro(tuboP([[420, 660], [335, 595], [290, 500]], [74, 56]), palmaF[0])),
      paso('Pliegues de los nudillos y las uñas.', 'Knuckle creases and nails.', todo(
        [[420, 300, -6], [490, 260, -1], [560, 290, 4], [625, 340, 9], [420, 370, -6], [490, 345, -1], [560, 370, 4], [625, 410, 9]].map(([x, y, a]) => rotar(linea(x - 14, y, x + 14, y), a, x, 470)),
        [[420, 215, -6], [490, 175, -1], [560, 200, 4], [625, 265, 9]].map(([x, yt, a]) => rotar(elipse(x, yt + 34, 16, 20, 0, 180, 360), a, x, 470)),
        rotar(elipse(292, 530, 18, 22, 0, 180, 360), -25, 292, 530))),
      paso('Las líneas de la palma.', 'The lines of the palm.', todo(suave(395, 520, 470, 500, 560, 515, 640, 495), suave(420, 600, 480, 560, 540, 545), suave(430, 470, 410, 560, 430, 680))),
      paso('La muñeca.', 'The wrist.', todo(linea(455, 740, 445, 880), linea(565, 740, 575, 880))),
      borrar(),
    ],
  });

  const J = { cabeza: [530, 190], cuello: [515, 255], hombro: [505, 290], codoD: [610, 350], manoD: [675, 290], codoI: [420, 375], manoI: [350, 330], cadera: [470, 480], rodillaD: [585, 565], pieD: [565, 705], rodillaI: [410, 600], pieI: [290, 640] };
  const torsoG = quitarDentro(tuboP([J.cuello, [500, 330], [480, 410], J.cadera], [100, 84]), circulo(530, 190, 50)[0]);
  L({
    id: 'gesto', nivel: 7, cat: 'personas',
    titulo: ['La figura en movimiento', 'The figure in motion'],
    desc: ['Una línea de acción da vida a la figura antes de cualquier detalle.', 'A line of action brings the figure to life before any detail.'],
    pasos: [
      guia('La línea de acción: una sola curva que dice hacia dónde se mueve el cuerpo.', 'The line of action: one single curve that tells where the body is moving.', suave(560, 140, 510, 300, 470, 480, 380, 600, 300, 650)),
      guia('El esqueleto: palitos y articulaciones.', 'The skeleton: sticks and joints.', todo(circulo(...J.cabeza, 50), poli([...J.cuello, ...J.hombro, ...J.cadera]), poli([...J.hombro, ...J.codoD, ...J.manoD]), poli([...J.hombro, ...J.codoI, ...J.manoI]), poli([...J.cadera, ...J.rodillaD, ...J.pieD]), poli([...J.cadera, ...J.rodillaI, ...J.pieI]), [J.hombro, J.codoD, J.codoI, J.cadera, J.rodillaD, J.rodillaI].map((p) => circulo(...p, 9)))),
      paso('La cabeza y el tronco: una judía que se dobla con el movimiento.', 'The head and the torso: a bean that bends with the movement.', todo(circulo(...J.cabeza, 50), torsoG)),
      paso('Los brazos: uno delante y otro detrás, como al correr.', 'The arms: one forward and one back, like when running.', quitarDentro(todo(tuboP([J.hombro, J.codoD, J.manoD], [36, 26]), tuboP([J.hombro, J.codoI, J.manoI], [36, 26])), torsoG[0])),
      paso('Las piernas: la de delante se dobla, la de atrás empuja.', 'The legs: the front one bends, the back one pushes.', quitarDentro(todo(tuboP([J.cadera, J.rodillaD, J.pieD], [52, 34]), tuboP([J.cadera, J.rodillaI, J.pieI], [52, 34])), torsoG[0])),
      paso('Manos y pies.', 'Hands and feet.', todo(circulo(682, 282, 20), circulo(342, 326, 20), elipse(595, 712, 40, 16, 8), elipse(268, 646, 38, 16, -30))),
      paso('Líneas de velocidad detrás de la figura.', 'Speed lines behind the figure.', todo(linea(120, 330, 260, 330), linea(90, 420, 250, 420), linea(130, 510, 280, 510))),
      borrar(),
    ],
  });

  // ---------- Nivel 8 ----------
  const manzanaB = escalar(manzanaF, 0.42, 500, 520);
  const manzanaBod = mover(manzanaB, -150, 160);
  const peraBod = ruta('M640,560 C610,560 600,610 590,640 C560,700 570,770 640,775 C710,770 720,700 690,640 C680,610 670,560 640,560 Z');
  const perfilJarra = suave(560, 250, 575, 320, 640, 430, 660, 560, 620, 680, 500, 700);
  const jarraF = [[...perfilJarra[0], ...espejo(perfilJarra)[0].slice().reverse()]];
  const delante = [manzanaBod[0], peraBod[0]];
  L({
    id: 'bodegon', nivel: 8, cat: 'objetos',
    titulo: ['Bodegón: jarra y frutas', 'Still life: jug and fruit'],
    desc: ['Composición, superposición y sombras: todo junto en un cuadro clásico.', 'Composition, overlapping and shadows: all together in a classic picture.'],
    colores: ['#bc6c25', '#dda15e', '#d62828', '#a7c957'],
    pasos: [
      guia('La línea de la mesa y el eje de la jarra.', 'The table line and the jug’s axis.', todo(linea(80, 640, 920, 640), linea(500, 200, 500, 720))),
      paso('Primero lo de delante: la manzana.', 'First what’s in front: the apple.', manzanaBod),
      paso('La pera, también delante de la jarra.', 'The pear, also in front of the jug.', todo(peraBod, suave(640, 560, 645, 530, 660, 510))),
      paso('La jarra: un lado y su espejo, por detrás de las frutas.', 'The jug: one side and its mirror, behind the fruit.', quitarDentro(todo(perfilJarra, espejo(perfilJarra), elipse(500, 250, 60, 14)), ...delante)),
      paso('El asa de la jarra.', 'The jug’s handle.', quitarDentro(tuboP([[640, 340], [730, 360], [720, 480], [655, 520]], 26, false), jarraF[0])),
      paso('La mesa, por detrás de todo.', 'The table, behind everything.', quitarDentro(linea(80, 640, 920, 640), jarraF[0], ...delante)),
      sombra('Sombrea el lado derecho de cada objeto: la luz viene de la izquierda.', 'Shade the right side of each object: the light comes from the left.', todo(
        quitarDentro(rayar(jarraF, 100, 14, (x, y) => x > 560, 6), ...delante), rayar(manzanaBod, 100, 11, (x, y) => x > 380, 5), rayar(peraBod, 100, 11, (x, y) => x > 660, 5))),
      sombra('Las sombras proyectadas sobre la mesa, hacia la derecha.', 'The cast shadows on the table, to the right.', quitarDentro(todo(rayar(elipse(650, 703, 130, 18), 0, 7, null, 2), rayar(elipse(420, 772, 80, 13), 0, 7, null, 2), rayar(elipse(725, 776, 75, 13), 0, 7, null, 2)), jarraF[0], ...delante)),
      borrar(),
    ],
  });

  // ======================================================================
  // ESTUDIOS · lecciones de técnica para dibujantes jóvenes y adultos
  // (botánica, paisaje, volumen, perspectiva, tela y rasgos de la cara)
  // ======================================================================

  { // (bloque propio: sus nombres auxiliares no chocan con los de otras lecciones)
  // --- Hojas botánicas: contorno, nervio central y nervios secundarios ---
  const hojaOvada = ruta('M230,820 C345,735 350,470 230,330 C110,470 115,735 230,820');
  const hojaLanceolada = ruta('M520,860 C600,700 610,390 540,190 C470,390 450,700 520,860');
  const nervios = (x0, yIni, yFin, n, largo, inclina, lado = 1, curva = 0) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const y = yIni + ((yFin - yIni) * i) / (n - 1), f = Math.sin(Math.PI * (0.15 + 0.7 * (i / (n - 1))));
      const x = x0 + curva * (i / (n - 1)), l = largo * f;
      for (const s of [1, -1]) {
        const yy = y + (s === lado ? 0 : 22);
        out.push(...ruta(`M${x},${yy} Q${x + s * l * 0.55},${yy - inclina * 0.25} ${x + s * l},${yy - inclina}`));
      }
    }
    return out;
  };
  const tallo = (i) => [770 + (880 - (820 - i * 56)) * 0.035, 820 - i * 56];
  const foliolos = [];
  for (let i = 0; i < 11; i++) {
    const [x, y] = tallo(i), l = 30 + 110 * (1 - i / 11);
    foliolos.push(hoja(x, y, x + l * 0.95, y - l * 0.42, 0.28), hoja(x, y - 6, x - l * 0.95, y - 6 - l * 0.42, 0.28));
  }
  L({
    id: 'botanica-hojas', nivel: 2, cat: 'naturaleza',
    titulo: ['Estudio botánico: tres hojas', 'Botanical study: three leaves'],
    desc: ['Contorno, nervio central y nervios secundarios: la estructura de cualquier hoja.', 'Outline, midrib and side veins: the structure of any leaf.'],
    colores: ['#6a994e', '#a7c957', '#386641', '#bc4749'],
    pasos: [
      guia('Traza el eje de cada hoja con un gesto largo: marca su dirección y su altura.', 'Draw each leaf’s axis in one long gesture: it sets its direction and height.',
        todo(linea(230, 860, 230, 330), ruta('M520,900 C530,700 545,450 540,190'), suave(762, 900, 772, 640, 790, 210))),
      paso('Hoja ovada: dos curvas simétricas que se abren abajo y se cierran en punta.', 'Ovate leaf: two symmetrical curves that widen low and close to a point.', hojaOvada),
      paso('El nervio central y los secundarios, que salen en diagonal hacia el borde.', 'The midrib and the side veins, slanting out towards the edge.',
        todo(ruta('M230,870 C232,700 233,500 230,345'), soloDentro(nervios(231, 760, 420, 6, 95, 55), hojaOvada[0]))),
      paso('Hoja lanceolada: estrecha y larga, con la punta ligeramente desviada.', 'Lanceolate leaf: long and narrow, with the tip slightly off-centre.', hojaLanceolada),
      paso('Sus nervios: más juntos y más inclinados que en la hoja ovada.', 'Its veins: closer together and steeper than on the ovate leaf.',
        todo(ruta('M520,900 C528,700 540,450 540,205'), soloDentro(nervios(522, 800, 260, 9, 75, 70, 1, 18), hojaLanceolada[0]))),
      paso('Fronda de helecho: un tallo y folíolos en pares que se acortan hacia la punta.', 'Fern frond: a stem with paired leaflets that shorten towards the tip.', todo(suave(762, 900, 772, 640, 790, 210), foliolos)),
      borrar('Borra los ejes: el nervio central ya cumple su función.', 'Erase the axes: the midrib now does their job.'),
      sombra('Sombrea en suave una mitad de cada hoja, siempre del mismo lado: así se lee el volumen.', 'Lightly shade one half of each leaf, always on the same side: that reads as volume.',
        todo(rayar(hojaOvada, 60, 12, (x) => x > 236), rayar(hojaLanceolada, 60, 12, (x, y) => x > 530 + (y - 600) * -0.03))),
    ],
  });

  // --- Cordillera: planos superpuestos y perspectiva atmosférica ---
  const sierraLejana = poli(40, 470, 150, 360, 230, 410, 330, 270, 420, 350, 520, 300, 610, 380, 700, 250, 800, 340, 900, 300, 960, 360);
  const montanaMedia = [[40, 640], [140, 520], [250, 470], [360, 545], [470, 430], [590, 540], [700, 500], [820, 580], [960, 520], [960, 1000], [40, 1000], [40, 640]];
  const colina = [[40, 760], [200, 660], [380, 700], [560, 640], [760, 720], [960, 680], [960, 1000], [40, 1000], [40, 760]];
  // Pino: un tronco y ramas en capas, con el borde quebrado (no un triángulo de manual).
  const pino = (x, y, h) => {
    const lados = [], n = 5;
    for (let k = 0; k <= n; k++) { const f = k / n, yy = y - h * 0.12 - (h * 0.88) * (1 - f); lados.push([x + h * 0.32 * f + (k % 2 ? 0 : -h * 0.05 * f), yy]); }
    const der = lados.flat(), izq = lados.slice().reverse().map(([px, py]) => [2 * x - px, py]).flat();
    return todo(poli(...der, ...izq), linea(x, y - h * 0.12, x, y));
  };
  L({
    id: 'cordillera', nivel: 2, cat: 'naturaleza',
    titulo: ['Cordillera: planos y profundidad', 'Mountain range: planes and depth'],
    desc: ['Tres planos que se tapan: lo lejano, más simple y claro; lo cercano, más detallado.', 'Three overlapping planes: the distance simpler and lighter, the foreground more detailed.'],
    colores: ['#a8dadc', '#457b9d', '#6a994e', '#1d3557'],
    pasos: [
      guia('Marca el horizonte y tres franjas: fondo, plano medio y primer plano.', 'Mark the horizon and three bands: background, middle ground and foreground.', todo(linea(40, 470, 960, 470), linea(40, 640, 960, 640), linea(40, 760, 960, 760))),
      paso('Primero el primer plano: la colina, con un contorno ondulado y tranquilo.', 'Start with the foreground: the hill, with a calm, rolling outline.', poli(40, 760, 200, 660, 380, 700, 560, 640, 760, 720, 960, 680)),
      paso('Luego el plano medio: solo lo que asoma por encima de la colina.', 'Then the middle ground: only what shows above the hill.', quitarDentro(poli(40, 640, 140, 520, 250, 470, 360, 545, 470, 430, 590, 540, 700, 500, 820, 580, 960, 520), colina)),
      paso('Al fondo, la sierra lejana: picos más pequeños y una línea más fina.', 'In the distance, the far range: smaller peaks and a finer line.', quitarDentro(sierraLejana, montanaMedia, colina)),
      paso('La nieve en las cumbres lejanas: líneas cortas que siguen la pendiente.', 'Snow on the far summits: short lines that follow the slope.',
        quitarDentro(todo(poli(300, 310, 330, 270, 362, 305, 345, 300, 330, 318, 315, 300, 300, 310), poli(668, 295, 700, 250, 735, 290, 718, 286, 700, 300, 685, 288, 668, 295)), montanaMedia, colina)),
      paso('Pinos en el primer plano: cuanto más cerca, más grandes.', 'Pines in the foreground: the closer, the bigger.', todo(pino(150, 820, 120), pino(250, 850, 150), pino(820, 840, 140), pino(900, 800, 100))),
      borrar(),
      sombra('Sombrea las laderas en sombra del plano medio: el valor más oscuro, delante.', 'Shade the shadow slopes of the middle ground: keep the darkest value in front.',
        quitarDentro(todo(rayar([[470, 430], [590, 540], [560, 640], [470, 640], [470, 430]], 75, 13), rayar([[250, 470], [360, 545], [380, 640], [250, 640], [250, 470]], 75, 13)), colina)),
    ],
  });

  // --- Jarrón: eje de simetría y elipses a distintas alturas ---
  const perfilJarron = suave(560, 220, 548, 330, 600, 420, 690, 560, 650, 700, 610, 800);
  const jarronPol = [...perfilJarron[0], ...espejo(perfilJarron)[0].slice().reverse()];
  const anchoJ = (y) => { let m = 0; for (const p of perfilJarron[0]) if (Math.abs(p[1] - y) < 8) m = Math.max(m, p[0] - 500); return m; };
  L({
    id: 'jarron', nivel: 3, cat: 'objetos',
    titulo: ['El jarrón: eje y elipses', 'The vase: axis and ellipses'],
    desc: ['Un perfil y su espejo alrededor de un eje: la base de toda la cerámica.', 'A profile mirrored around an axis: the basis of all pottery.'],
    colores: ['#3d5a80', '#98c1d9', '#ee6c4d', '#e0fbfc'],
    pasos: [
      guia('Un eje vertical y cinco elipses: boca, cuello, hombro, panza y base.', 'A vertical axis and five ellipses: rim, neck, shoulder, belly and foot.',
        todo(linea(500, 160, 500, 860), elipse(500, 220, 60, 14), elipse(500, 330, 48, 12), elipse(500, 420, 100, 22), elipse(500, 560, 190, 40), elipse(500, 800, 110, 24))),
      paso('La boca, una elipse entera: la vemos un poco desde arriba.', 'The rim, a whole ellipse: we see it slightly from above.', elipse(500, 220, 60, 14)),
      paso('El perfil derecho: estrecho en el cuello y ancho en la panza.', 'The right profile: narrow at the neck and wide at the belly.', perfilJarron),
      paso('El perfil izquierdo, en espejo. Compara alturas a ambos lados del eje.', 'The left profile, mirrored. Compare heights on both sides of the axis.', espejo(perfilJarron)),
      paso('La base: solo la mitad delantera de la elipse.', 'The foot: only the front half of the ellipse.', elipse(500, 800, 110, 24, 0, 0, 180)),
      paso('Dos franjas decorativas: también son medias elipses, más curvas cuanto más abajo.', 'Two decorative bands: also half ellipses, rounder the lower they sit.',
        todo(elipse(500, 470, anchoJ(470), 26, 0, 0, 180), elipse(500, 500, anchoJ(500), 30, 0, 0, 180))),
      borrar(),
      sombra('Sombrea el lado derecho en vertical, siguiendo la curva del cuerpo.', 'Shade the right side vertically, following the curve of the body.', rayar([jarronPol], 92, 12, (x, y) => x > 500 + anchoJ(y) * 0.45)),
      sombra('La sombra proyectada en la mesa.', 'The cast shadow on the table.', quitarDentro(rayar(elipse(640, 808, 150, 22), 0, 7, null, 2), [jarronPol])),
    ],
  });

  // --- Pera: las cinco zonas de la luz sobre una forma orgánica ---
  const pera = ruta('M500,300 C455,300 440,360 430,430 C420,500 330,540 330,680 C330,800 410,850 500,850 C590,850 670,800 670,680 C670,540 580,500 570,430 C560,360 545,300 500,300');
  L({
    id: 'pera', nivel: 3, cat: 'naturaleza',
    titulo: ['La pera: luz sobre una forma orgánica', 'The pear: light on an organic form'],
    desc: ['Luz, media tinta, sombra propia, luz reflejada y sombra proyectada.', 'Light, halftone, core shadow, reflected light and cast shadow.'],
    colores: ['#a7c957', '#dda15e', '#bc6c25', '#606c38'],
    pasos: [
      guia('Dos círculos: uno pequeño arriba y uno grande abajo, solapados.', 'Two circles: a small one on top and a big one below, overlapping.', todo(circulo(500, 400, 75), circulo(500, 690, 165))),
      paso('Une los dos círculos con un contorno continuo: la pera es asimétrica, no la hagas perfecta.', 'Join both circles with one continuous outline: pears are asymmetric, so don’t make it perfect.', pera),
      paso('El rabito y una hoja pequeña.', 'The stalk and a small leaf.', todo(suave(500, 300, 505, 260, 525, 225), hoja(512, 262, 610, 230, 0.3), ruta('M512,262 Q560,250 610,230'))),
      borrar(),
      sombra('La luz viene de arriba a la izquierda: raya la media tinta en la mitad derecha.', 'Light comes from the top left: hatch the halftone on the right half.', rayar(pera, 110, 14, (x, y) => (x - 430) + (y - 450) * 0.35 > 120)),
      sombra('Encima, más oscura, la sombra propia: una franja que sigue la forma.', 'On top, darker, the core shadow: a band that follows the form.', rayar(pera, 40, 11, (x, y) => { const d = (x - 430) + (y - 450) * 0.35; return d > 200 && d < 290; })),
      sombra('Deja sin rayar el borde derecho: es la luz reflejada. Y la sombra proyectada en la mesa.', 'Leave the right edge unhatched: it is the reflected light. And the cast shadow on the table.',
        quitarDentro(todo(linea(250, 850, 900, 850), rayar(elipse(640, 850, 170, 26, 0, 0, 180).map((t) => t.concat([[470, 850]])), 0, 7, null, 2)), pera)),
    ],
  });

  // --- Pila de libros: perspectiva con dos puntos de fuga ---
  const VL = [-650, 230], VR = [1650, 230];
  const enRecta = (a, b, x) => [x, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])];
  const cruce = (a, b, c, d) => { const den = (a[0] - b[0]) * (c[1] - d[1]) - (a[1] - b[1]) * (c[0] - d[0]); const t = ((a[0] - c[0]) * (c[1] - d[1]) - (a[1] - c[1]) * (c[0] - d[0])) / den; return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]; };
  function libro(x, yAlto, yBajo, wl, wr) {
    const nA = [x, yAlto], nB = [x, yBajo];
    const lA = enRecta(nA, VL, x - wl), lB = enRecta(nB, VL, x - wl), rA = enRecta(nA, VR, x + wr), rB = enRecta(nB, VR, x + wr);
    const f = cruce(lA, VR, rA, VL);
    const hojas = [];
    for (let k = 1; k < 4; k++) { const y0 = yAlto + ((yBajo - yAlto) * k) / 4; const a = [x + 10, y0 + (rA[1] - nA[1]) * 0.0]; hojas.push(poli(...a, ...enRecta(a, VR, x + wr - 8))); }
    return { cara: todo(poli(...lA, ...nA, ...rA), poli(...lA, ...lB, ...nB, ...rB, ...rA), linea(...nA, ...nB)), tapa: poli(...lA, ...f, ...rA), hojas, pol: [lA, f, rA, rB, nB, lB, lA], izq: [lA, nA, nB, lB, lA] };
  }
  const libros = [libro(470, 700, 780, 300, 220), libro(500, 615, 700, 250, 200), libro(480, 545, 615, 210, 170)];
  L({
    id: 'libros', nivel: 4, cat: 'objetos', maxEscala: 2.4,
    titulo: ['Pila de libros en perspectiva', 'A stack of books in perspective'],
    desc: ['Dos puntos de fuga en el horizonte: cada arista horizontal va hacia uno de ellos.', 'Two vanishing points on the horizon: every horizontal edge heads to one of them.'],
    colores: ['#9b2226', '#005f73', '#ee9b00', '#e9d8a6'],
    pasos: [
      guia('El horizonte y las líneas de fuga del libro de abajo hacia los dos puntos (fuera del papel).', 'The horizon and the bottom book’s vanishing lines towards both points (off the page).',
        todo(linea(120, 230, 860, 230), ...[700, 780].flatMap((y) => [linea(470, y, ...enRecta([470, y], VL, 120)), linea(470, y, ...enRecta([470, y], VR, 860))]))),
      paso('El libro de abajo: la arista más cercana es vertical y las demás convergen.', 'The bottom book: the nearest edge is vertical and the rest converge.', todo(quitarDentro(libros[0].cara, libros[1].pol), quitarDentro(libros[0].tapa, libros[1].pol))),
      paso('El libro de en medio, girado: su arista cercana está más a la derecha.', 'The middle book, turned: its near edge sits further right.', todo(quitarDentro(libros[1].cara, libros[2].pol), quitarDentro(libros[1].tapa, libros[2].pol))),
      paso('El de arriba, más pequeño: su tapa se ve entera.', 'The top one, smaller: its cover shows whole.', todo(libros[2].cara, libros[2].tapa)),
      paso('Las hojas en el canto: líneas paralelas que también van al punto de fuga.', 'The pages on the fore-edge: parallel lines that also head to the vanishing point.', todo(libros[0].hojas, libros[1].hojas, libros[2].hojas)),
      borrar(),
      sombra('Sombrea los cantos de la izquierda: quedan de espaldas a la luz.', 'Shade the left sides: they face away from the light.',
        todo(...libros.map((b, i) => quitarDentro(rayar([b.izq], 90, 11), ...libros.slice(i + 1).map((o) => o.pol))))),
    ],
  });

  // --- Calle con un punto de fuga ---
  const PF = [520, 430];
  const haciaPF = (p, x) => enRecta(p, PF, x);
  const calleIzq = [[60, 140], [60, 840]], calleDer = [[960, 80], [960, 860]];
  const fachada = (lado, xa, xb, pisos) => {
    const [arr, aba] = lado === 'izq' ? calleIzq : calleDer;
    const out = [];
    for (let k = 0; k < pisos; k++) {
      const f0 = 0.18 + k * (0.62 / pisos), f1 = f0 + 0.62 / pisos * 0.55;
      const punto = (x, f) => { const a = haciaPF(arr, x), b = haciaPF(aba, x); return [x, a[1] + (b[1] - a[1]) * f]; };
      const w0 = xa + (xb - xa) * 0.2, w1 = xa + (xb - xa) * 0.75;
      out.push(...poli(...punto(w0, f0), ...punto(w1, f0), ...punto(w1, f1), ...punto(w0, f1), ...punto(w0, f0)));
    }
    return out;
  };
  const vert = (lado, x) => { const [arr, aba] = lado === 'izq' ? calleIzq : calleDer; return linea(...haciaPF(arr, x), ...haciaPF(aba, x)); };
  L({
    id: 'calle', nivel: 4, cat: 'fundamentos',
    titulo: ['Una calle con un punto de fuga', 'A street in one-point perspective'],
    desc: ['Fachadas, ventanas y acera: todo lo que se aleja apunta al mismo punto.', 'Façades, windows and pavement: everything receding points to the same spot.'],
    colores: ['#e9c46a', '#f4a261', '#264653', '#2a9d8f'],
    pasos: [
      guia('El horizonte a la altura de tus ojos y el punto de fuga en él.', 'The horizon at your eye level and the vanishing point on it.', todo(linea(40, 430, 980, 430), circulo(520, 430, 10))),
      guia('Las líneas de fuga: tejados y bases de las fachadas, hacia el punto.', 'The vanishing lines: roofs and bases of the façades, towards the point.', todo(linea(60, 140, 520, 430), linea(60, 840, 520, 430), linea(960, 80, 520, 430), linea(960, 860, 520, 430))),
      paso('Las dos fachadas: tejado y base hasta donde acaba la calle.', 'Both façades: roofline and base up to where the street ends.', todo(linea(60, 140, ...haciaPF(calleIzq[0], 400)), linea(60, 840, ...haciaPF(calleIzq[1], 400)), linea(960, 80, ...haciaPF(calleDer[0], 650)), linea(960, 860, ...haciaPF(calleDer[1], 650)))),
      paso('Las verticales: separan casas y se juntan cada vez más al alejarse.', 'The verticals: they split the houses and bunch up as they recede.', todo(...[60, 230, 330, 400].map((x) => vert('izq', x)), ...[960, 790, 700, 650].map((x) => vert('der', x)))),
      paso('El fondo de la calle: un rectángulo frontal que cierra la vista.', 'The end of the street: a frontal rectangle closing the view.', poli(...haciaPF(calleIzq[0], 400), ...haciaPF(calleDer[0], 650), ...haciaPF(calleDer[1], 650), ...haciaPF(calleIzq[1], 400), ...haciaPF(calleIzq[0], 400))),
      paso('Ventanas: sus lados de arriba y abajo también van al punto de fuga.', 'Windows: their top and bottom sides also head to the vanishing point.', todo(fachada('izq', 60, 230, 3), fachada('izq', 230, 330, 3), fachada('der', 960, 790, 3), fachada('der', 790, 700, 3))),
      paso('La acera y el bordillo, convergiendo hacia el fondo.', 'The pavement and the kerb, converging towards the end.', todo(linea(60, 900, ...haciaPF([60, 900], 400)), linea(960, 930, ...haciaPF([960, 930], 650)))),
      borrar(),
      sombra('La fachada derecha en sombra: rayado vertical, más suave al fondo.', 'The right façade in shadow: vertical hatching, lighter in the distance.',
        rayar([[960, 80], haciaPF(calleDer[0], 650), haciaPF(calleDer[1], 650), [960, 860], [960, 80]], 90, 14, (x, y) => x > 700)),
    ],
  });

  // --- Drapeado: tela colgada de dos puntos ---
  const curvaU = (x0, x1, y0, fondo, n = 60) => param((t) => [x0 + (x1 - x0) * t, y0 + 4 * (fondo - y0) * t * (1 - t)], 0, 1, n);
  const pliegues = [[300, 700, 236, 330], [330, 670, 262, 450], [350, 650, 290, 560], [372, 628, 320, 650]];
  const banda = (a, b) => [...curvaU(...a)[0], ...curvaU(...b)[0].slice().reverse()];
  L({
    id: 'drapeado', nivel: 6, cat: 'fundamentos',
    titulo: ['Drapeado: tela colgada de dos puntos', 'Drapery: cloth hung from two points'],
    desc: ['Los pliegues nacen en los puntos de tensión y caen por su peso.', 'Folds start at the points of tension and fall under their own weight.'],
    colores: ['#6d597a', '#b56576', '#e56b6f', '#eaac8b'],
    pasos: [
      guia('Dos chinchetas y el triángulo de tensión entre ellas y el centro de la caída.', 'Two pins and the triangle of tension between them and the centre of the drop.', todo(circulo(280, 220, 12), circulo(720, 220, 12), poli(280, 220, 500, 700, 720, 220))),
      paso('El borde de arriba: la tela se descuelga un poco entre las chinchetas.', 'The top edge: the cloth sags a little between the pins.', curvaU(280, 720, 220, 300)),
      paso('Pliegues en U que salen de las chinchetas, cada uno más largo y más abierto.', 'U-shaped folds coming from the pins, each one longer and more open.', todo(...pliegues.map((p) => curvaU(...p)))),
      paso('Las caídas laterales: bajan casi rectas desde cada chincheta.', 'The side drops: they fall almost straight from each pin.', todo(suave(280, 220, 266, 420, 262, 640, 250, 860), suave(720, 220, 734, 420, 738, 640, 750, 860), suave(300, 236, 318, 470, 330, 700, 336, 860), suave(700, 236, 682, 470, 670, 700, 664, 860))),
      paso('El bajo de cada caída: una línea en zigzag suave que muestra dónde gira la tela.', 'The hem of each drop: a soft zigzag showing where the cloth turns.', todo(ruta('M250,860 C268,884 288,836 304,866 C316,888 330,850 336,860'), ruta('M664,860 C670,850 684,888 696,866 C712,836 732,884 750,860'))),
      borrar(),
      sombra('Sombrea el interior de cada pliegue: ahí la luz no llega.', 'Shade inside each fold: the light doesn’t reach there.', todo(rayar([banda(pliegues[0], pliegues[1])], 70, 10), rayar([banda(pliegues[2], pliegues[3])], 70, 10), rayar([[300, 236], [318, 470], [330, 700], [336, 860], [262, 860], [266, 420], [300, 236]], 80, 11, (x, y) => x > 290))),
    ],
  });

  // --- La nariz: caja, tres esferas y planos ---
  L({
    id: 'nariz', nivel: 7, cat: 'personas',
    titulo: ['La nariz: caja y tres esferas', 'The nose: a box and three spheres'],
    desc: ['La punta y las aletas son tres volúmenes redondos dentro de una cuña.', 'The tip and the wings are three round volumes inside a wedge.'],
    colores: ['#e5989b', '#b5838d', '#6d6875', '#ffcdb2'],
    pasos: [
      guia('Una cuña: estrecha en el entrecejo y ancha en la base.', 'A wedge: narrow between the brows and wide at the base.', poli(465, 230, 535, 230, 620, 650, 380, 650, 465, 230)),
      guia('Tres círculos en la base: la punta en el centro y una aleta a cada lado.', 'Three circles at the base: the tip in the middle and a wing on each side.', todo(circulo(500, 598, 62), circulo(398, 632, 46), circulo(602, 632, 46))),
      paso('La punta: solo la curva de abajo del círculo central.', 'The tip: only the lower curve of the central circle.', elipse(500, 598, 62, 62, 0, 25, 155)),
      paso('Las aletas: rodean los círculos laterales por fuera y se meten hacia dentro.', 'The wings: wrap around the side circles and tuck inwards.', todo(ruta('M418,590 C360,595 345,660 380,676 C400,686 425,680 445,668'), ruta('M582,590 C640,595 655,660 620,676 C600,686 575,680 555,668'))),
      paso('Los orificios: dos comas pequeñas, sin cerrarlas del todo.', 'The nostrils: two small commas, not fully closed.', todo(ruta('M447,668 C455,652 478,652 482,664'), ruta('M553,668 C545,652 522,652 518,664'))),
      paso('El tabique y el dorso: líneas suaves que bajan del entrecejo.', 'The bridge and the sides: soft lines coming down from the brows.', todo(suave(470, 240, 462, 380, 440, 520), suave(530, 240, 540, 380, 560, 520))),
      borrar(),
      sombra('El plano lateral en sombra y la sombra bajo la nariz.', 'The side plane in shadow and the shadow under the nose.', todo(rayar([[530, 250], [545, 380], [568, 520], [600, 590], [560, 600], [530, 250]], 70, 10), rayar(elipse(500, 708, 85, 16), 0, 7, null, 2))),
    ],
  });

  // --- Los labios: arco de Cupido y planos ---
  const labioSup = ruta('M330,520 C380,500 430,468 466,470 C484,471 492,486 500,488 C508,486 516,471 534,470 C570,468 620,500 670,520 C600,525 560,535 530,528 Q500,540 470,528 C440,535 400,525 330,520');
  const labioInf = ruta('M346,528 C400,535 440,540 470,534 Q500,546 530,534 C560,540 600,535 654,528 C610,600 550,616 500,616 C450,616 390,600 346,528');
  L({
    id: 'labios', nivel: 7, cat: 'personas',
    titulo: ['Los labios: arco y volumen', 'The lips: bow and volume'],
    desc: ['El labio de arriba mira hacia abajo y queda en sombra; el de abajo recibe la luz.', 'The upper lip faces down and sits in shadow; the lower lip catches the light.'],
    colores: ['#c9184a', '#ff758f', '#ffb3c1', '#590d22'],
    pasos: [
      guia('Una vertical en el centro y la línea de la boca, un poco curvada.', 'A vertical centre line and the mouth line, slightly curved.', todo(linea(500, 380, 500, 680), suave(320, 522, 500, 532, 680, 522))),
      guia('Las comisuras quedan bajo las pupilas: marca el ancho y el tubérculo central.', 'The corners sit under the pupils: mark the width and the central tubercle.', todo(linea(330, 470, 330, 580), linea(670, 470, 670, 580), elipse(500, 505, 40, 22))),
      paso('El labio superior: el arco de Cupido sube a dos picos y baja a las comisuras.', 'The upper lip: the Cupid’s bow rises to two peaks and drops to the corners.', labioSup),
      paso('El labio inferior: más grueso y redondeado, sin llegar del todo a las comisuras.', 'The lower lip: fuller and rounder, stopping short of the corners.', ruta('M346,528 C390,600 450,616 500,616 C550,616 610,600 654,528')),
      paso('El surco del labio (filtrum) y la sombra que marca el mentón.', 'The groove above the lip (philtrum) and the dip above the chin.', todo(suave(466, 470, 476, 430, 482, 395), suave(534, 470, 524, 430, 518, 395), suave(450, 680, 500, 668, 550, 680))),
      borrar(),
      sombra('Sombrea el labio superior entero: su plano mira hacia abajo.', 'Shade the whole upper lip: its plane faces downwards.', rayar(labioSup, 70, 9)),
      sombra('En el inferior, solo la parte baja: deja un brillo arriba.', 'On the lower lip, only the bottom part: leave a highlight on top.', rayar(labioInf, 110, 10, (x, y) => y > 575 || x < 400 || x > 600)),
    ],
  });
  }

  // Lecciones hechas a partir de dibujos de líneas (Google Flow → dibujar/ilustraciones). Si ya había una lección
  // con el mismo id, la ilustración la sustituye en su sitio y conserva el progreso, el nivel y la didáctica.
  const ILU = (typeof module !== 'undefined' && module.exports) ? require('./ilustradas.js') : (raiz.Ilustradas || []);
  for (const il of ILU) {
    const i = LECCIONES.findIndex((l) => l.id === il.id);
    const base = i >= 0 ? LECCIONES[i] : {};
    const o = L({ ...base, ...il, ilustrada: true, pasos: il.pasos.map((p) => (p.tipo === 'borrar' ? borrar() : { t: p.t, tipo: p.tipo, d: p.d })) });
    if (i >= 0) { LECCIONES.pop(); LECCIONES[i] = o; }
  }

  // @LAMINAS

  const API = { LECCIONES, paso, guia, sombra, borrar, todo, gota, sonrisa, ojoFeliz, L };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.Lecciones = API;
})(typeof window !== 'undefined' ? window : globalThis);

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
