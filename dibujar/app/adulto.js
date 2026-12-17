;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// SUCO · Aprende a Dibujar — versión YouTube Playables: catálogo y tono para jóvenes y adultos (13+).
// Playables no admite juegos dirigidos a niños, así que esta versión es un estudio de dibujo para adultos:
//   · solo las lecciones de técnica (fuera los dibujos infantiles: soles con cara, cohetes, unicornios…),
//   · ocho niveles de técnica en lugar de edades, con colores sobrios,
//   · textos sin diminutivos ni tono infantil (los de la web siguen igual: allí es «para todas las edades»).
// Se carga después de lecciones.js, didactica.js e i18n.js y antes de juegos.js y dibujar.js. construir.js comprueba
// que no quede en el paquete ninguna lección fuera de este catálogo.
'use strict';
(function (raiz) {
  // Nivel → lecciones, en el orden en que se aprenden.
  const CATALOGO = [
    [1, ['calentamiento', 'circulos', 'patrones', 'botanica-hojas']],
    [2, ['mandala-8', 'cordillera', 'monstera', 'jarron']],
    [3, ['taza', 'cubo', 'cilindro-cono', 'esfera', 'pera']],
    [4, ['perspectiva-1', 'perspectiva-2', 'libros', 'calle']],
    [5, ['tramas', 'texturas', 'luz-y-sombra', 'drapeado', 'rosa']],
    [6, ['caballito-de-mar', 'polilla-luna', 'loto', 'gato-realista', 'zorro', 'colibri', 'caballo']],
    [7, ['ojo', 'nariz', 'labios', 'cara-frente', 'perfil', 'figura-humana', 'gesto', 'manos']],
    [8, ['retrato-sombras', 'paisaje', 'bodegon', 'mandala-sol-luna', 'camara', 'faro', 'retrato-34']],
  ];
  const NIVELES = [
    [['Control de la línea', 'Line control'], ['Trazos seguros: rectas, curvas, círculos y ritmo.', 'Confident strokes: lines, curves, circles and rhythm.'], '#7a6a45'],
    [['Forma y construcción', 'Form and construction'], ['Encajar con formas simples y decidir qué queda delante.', 'Blocking in with simple shapes and deciding what sits in front.'], '#5c7a58'],
    [['Volumen', 'Volume'], ['Elipses, sólidos básicos y cómo los modela la luz.', 'Ellipses, basic solids and how light models them.'], '#4f6f88'],
    [['Perspectiva', 'Perspective'], ['Horizonte, puntos de fuga y un espacio creíble.', 'Horizon, vanishing points and believable space.'], '#6a5f86'],
    [['Valor y textura', 'Value and texture'], ['Escalas de valor, tramas, pliegues y materiales.', 'Value scales, hatching, folds and materials.'], '#94593f'],
    [['Naturaleza y animales', 'Nature and animals'], ['Anatomía animal, ritmo y detalle del natural.', 'Animal anatomy, rhythm and detail from life.'], '#4a716b'],
    [['Rostro y figura', 'Face and figure'], ['Proporciones de la cabeza, rasgos, cuerpo, gesto y manos.', 'Head proportions, features, body, gesture and hands.'], '#87515f'],
    [['Obra completa', 'Finished work'], ['Composición, capas y sombreado en piezas completas.', 'Composition, layers and shading in complete pieces.'], '#4d4640'],
  ];

  // Retos y conceptos reescritos (el resto se toma de didactica.js o de la ilustración).
  const DIDACTICA = {
    circulos: [null, ['Convierte tres círculos en objetos de tu mesa: un vaso visto desde arriba, una fruta, una moneda.', 'Turn three circles into objects on your desk: a glass seen from above, a piece of fruit, a coin.']],
    patrones: [null, ['Diseña una cenefa propia combinando dos de estos patrones.', 'Design your own border by combining two of these patterns.']],
    'mandala-8': [null, ['Diseña otro anillo solo con formas geométricas.', 'Design another ring using only geometric shapes.']],
    taza: [null, ['Dibuja tu propia taza desde un punto de vista más alto: la elipse se abre.', 'Draw your own mug from a higher viewpoint: the ellipse opens up.']],
    'cilindro-cono': [null, ['Convierte el cilindro en un vaso y el cono en una lámpara.', 'Turn the cylinder into a glass and the cone into a lamp shade.']],
    esfera: [null, ['Dibuja una naranja o una bombilla con la misma luz.', 'Draw an orange or a light bulb with the same light.']],
    'perspectiva-2': [null, ['Añade un segundo edificio que use los mismos dos puntos de fuga.', 'Add a second building that uses the same two vanishing points.']],
    'cara-frente': [null, ['Dibuja un retrato a partir de una foto usando estas mismas medidas.', 'Draw a portrait from a photo using these same measurements.']],
    'retrato-sombras': [null, ['Dibuja el retrato con la luz desde abajo y observa cómo cambia la expresión.', 'Draw the portrait lit from below and notice how the expression changes.']],
    'caballito-de-mar': [null, ['Dibuja el arrecife donde vive, con corales y algas.', 'Draw the reef it lives on, with corals and seaweed.']],
    loto: [null, ['Añade el reflejo de la flor en el agua.', 'Add the flower’s reflection in the water.']],
  };

  // Títulos, descripciones y pasos con un registro más adulto.
  const TEXTO = {
    calentamiento: {
      titulo: ['Calentamiento: rectas, ondas y bucles', 'Warm-up: lines, waves and loops'],
      desc: ['Suelta el brazo con los trazos básicos de cualquier dibujo.', 'Loosen your arm with the basic strokes behind any drawing.'],
      pasos: {
        0: ['Dos horizontales de izquierda a derecha, de un solo gesto y sin levantar el lápiz.', 'Two horizontal lines, left to right, in one gesture without lifting the pencil.'],
        1: ['Ahora verticales, de arriba abajo, todas de la misma longitud.', 'Now verticals, top to bottom, all the same length.'],
        2: ['Ondas suaves y regulares: mueve el brazo, no solo la muñeca.', 'Soft, even waves: move your arm, not just your wrist.'],
        3: ['Zigzag: cambios de dirección limpios y ángulos iguales.', 'Zigzag: clean changes of direction and equal angles.'],
        4: ['Bucles continuos, como un muelle: mantén el ritmo.', 'Continuous loops, like a spring: keep the rhythm.'],
      },
    },
    circulos: {
      desc: ['La forma más importante del dibujo: de ella salen cabezas, frutas y objetos.', 'The most important shape in drawing: heads, fruit and objects grow from it.'],
      pasos: {
        0: ['Tres círculos. Empieza arriba y cierra la forma de un solo gesto.', 'Three circles. Start at the top and close the shape in one gesture.'],
        1: ['Ahora óvalos: círculos achatados. Mantén el mismo grosor de trazo.', 'Now ovals: flattened circles. Keep the same stroke weight.'],
        2: ['Una espiral: empieza en el centro y abre las vueltas con regularidad.', 'A spiral: start in the centre and open the turns evenly.'],
        3: ['Tres círculos concéntricos: pequeño, mediano y grande.', 'Three concentric circles: small, medium and large.'],
      },
    },
    patrones: {
      titulo: ['Patrones y repetición', 'Patterns and repetition'],
      desc: ['Repetir una forma con el mismo tamaño y ritmo: la base de la ornamentación.', 'Repeating a shape at the same size and rhythm: the basis of ornament.'],
      pasos: {
        3: ['Rosetas de cinco pétalos, todas iguales.', 'Five-petal rosettes, all alike.'],
        4: ['Y escamas superpuestas para terminar.', 'And overlapping scales to finish.'],
      },
    },
    'mandala-8': {
      titulo: ['Mandala de ocho partes', 'Eight-part mandala'],
      pasos: { 2: ['El centro: un círculo y una roseta.', 'The centre: a circle and a rosette.'] },
    },
    'luz-y-sombra': {
      pasos: {
        1: ['La manzana, con la hendidura de arriba.', 'The apple, with the dip at the top.'],
        2: ['El pedúnculo y la hoja.', 'The stalk and the leaf.'],
      },
    },
    rosa: { pasos: { 6: ['El tallo y los sépalos bajo la flor.', 'The stem and the sepals under the flower.'] } },
    'caballito-de-mar': {
      pasos: { 4: ['Los anillos: líneas cortas a lo largo del cuerpo que dan ritmo a la forma.', 'The rings: short lines along the body that give the shape rhythm.'] },
    },
    'cara-frente': {
      pasos: { 5: ['La boca: las comisuras caen más o menos bajo las pupilas.', 'The mouth: its corners sit roughly below the pupils.'] },
    },
    'figura-humana': {
      pasos: { 3: ['El cuello y el torso: los hombros miden unas dos cabezas de ancho.', 'The neck and the torso: the shoulders are about two heads wide.'] },
    },
    gesto: {
      pasos: {
        1: ['El esqueleto: segmentos y articulaciones.', 'The skeleton: segments and joints.'],
        2: ['La cabeza y el tronco: una forma alargada que se dobla con el movimiento.', 'The head and torso: a long shape that bends with the movement.'],
        6: ['Líneas de movimiento detrás de la figura.', 'Motion lines behind the figure.'],
      },
    },
  };
  const BORRAR = ['Borra las líneas de construcción: ahora manda el dibujo.', 'Erase the construction lines: now the drawing takes over.'];

  // ---------- Catálogo ----------
  const L = raiz.Lecciones.LECCIONES, DID = raiz.Didactica;
  const nivelDe = {};
  for (const [n, ids] of CATALOGO) for (const id of ids) nivelDe[id] = n;
  const orden = Object.keys(nivelDe);
  const quedan = L.filter((l) => nivelDe[l.id]).sort((a, b) => orden.indexOf(a.id) - orden.indexOf(b.id));
  L.splice(0, L.length, ...quedan);

  for (const l of L) {
    const d = DID.D[l.id] || l.didactica || [0, ['', ''], ['', '']];
    const propio = DIDACTICA[l.id] || [];
    DID.D[l.id] = [nivelDe[l.id], propio[0] || d[1], propio[1] || d[2]];
    const t = TEXTO[l.id] || {};
    if (t.titulo) l.titulo = t.titulo;
    if (t.desc) l.desc = t.desc;
    (l.pasos || []).forEach((p, k) => {
      if (t.pasos && t.pasos[k]) p.t = t.pasos[k];
      else if (p.tipo === 'borrar' && /Mira qué limpio/.test(p.t[0])) p.t = BORRAR;
    });
  }
  for (const id of Object.keys(DID.D)) if (!nivelDe[id]) delete DID.D[id];

  // ---------- Niveles ----------
  DID.NIVELES.splice(0, DID.NIVELES.length, ...NIVELES.map(([nombre, meta, color], i) => ({ n: i + 1, nombre, meta, color, edad: ['', ''] })));

  // ---------- Textos de la interfaz ----------
  const I = raiz.I18N_DIBUJAR;
  Object.assign(I.es, {
    todo_completado: 'Has completado todas las lecciones',
    todo_completado_txt: 'Repítelas con menos ayuda para ganar medallas, sube tu precisión y vuelve cada día a por el reto del día.',
    ya_hecha: 'Ya la has hecho. Puedes mejorar tu nota.',
    ayudas_borradas: 'Líneas de ayuda borradas.',
    genial: 'Excelente', muy_bien: 'Muy bien', bien: 'Bien',
    auto_1: 'Me ha costado', auto_2: 'Bastante bien', auto_3: 'Muy fiel al modelo',
    fin_3: 'Trabajo excelente', fin_2: 'Muy buen dibujo', fin_1: 'Lección terminada',
    comparar_txt: 'En naranja, el modelo encima de tu dibujo. No tiene que ser idéntico: tu trazo también cuenta.',
    bienvenida_titulo: 'Aprende a dibujar, paso a paso',
    bienvenida_txt: 'Ocho niveles de técnica, del control de la línea a la obra completa. Elige una lección y cómo quieres practicar:',
    bienvenida_color: 'Al terminar puedes colorear tu dibujo y guardarlo en tu cuaderno.', vamos: 'Empezar',
    anuncio_gracias: 'XP duplicada. Gracias por apoyar SUCO.', anuncio_regalo: 'Ahora no hay anuncios: la XP doble va de regalo.',
    medalla_txt: 'Has calcado con {a}. Prueba con menos ayuda para la siguiente medalla.', medalla_max: 'Lo has hecho sin ayuda.',
    reto_creativo_btn: 'Reto creativo', pista_falta: 'Te falta esta parte',
    consejos: 'Consejos de técnica', mascota: 'Consejo', consejo_color: 'Toca el lápiz otra vez para elegir color y grosor.',
    nuevo_rango: 'Nuevo rango: {r}', rango_max: 'Rango máximo', racha_n: 'Racha {n}',
    logro_nuevo: 'Logro desbloqueado', reto_dia_hecho: 'Reto de hoy completado', listo: 'Listo',
    juegos: 'Ejercicios de dibujo', jugar: 'Empezar', ir_juegos: 'Más ejercicios', reto_juego: 'Haz el ejercicio «{t}»',
    j_puntos_instr: 'Toca el punto {n}.', j_puntos_fin: 'Era «{t}».',
    j_pulso_instr: 'Empieza en el punto verde y llega a la meta sin salirte del camino.', j_pulso_corto: 'Llega a la meta sin levantar el dedo.',
    j_memoria_mira: 'Observa bien: se oculta en {n}…',
    j_caleido_desc: 'Cada trazo se repite en espejo alrededor del centro.',
    j_creativo_instr: 'Añade lo que quieras a tu dibujo: aquí no hay respuestas incorrectas.',
    j_bien: 'Muy bien', j_genial: 'Excelente', j_sigue: 'Sigue practicando',
    t_guia: ['Las líneas de ayuda se hacen con trazo suave: luego se borran.', 'Las guías no tienen que quedar perfectas: solo orientan.', 'Fíjate dónde se cruzan las guías: ahí irán los puntos clave.'],
    t_tinta: ['Traza con un solo gesto y sin miedo: mejor una línea suelta que muchas rayas cortas.', 'Para las curvas grandes, mueve el brazo y no solo la muñeca.', 'Mira primero dónde empieza y dónde acaba la línea.', '¿Ha salido torcido? Deshaz y vuelve a probar: así se entrena el pulso.', 'Gira la hoja (o la pantalla) si una curva se resiste.', 'Lo que está delante se dibuja entero; lo de detrás, solo lo que se ve.'],
    t_borrar: ['Fuera guías: ahora se ve el dibujo limpio.', 'Los dibujantes también borran sus guías al final.'],
    l_sin_ayuda: ['A mano alzada', 'Termina una lección calcando sin ayuda.'],
    l_galeria: ['Galería', 'Termina 5 lecciones ilustradas (las marcadas como «Nueva»).'],
    l_jugador: ['Todos los ejercicios', 'Haz los 5 ejercicios.'], l_memoria: ['Memoria visual', 'Consigue 70 en Dibuja de memoria.'],
    l_simetria: ['Simetría', 'Consigue 75 en Completa la simetría.'], l_arcoiris: ['Paleta completa', 'Usa 5 colores de lápiz en un mismo dibujo.'],
    l_racha7: ['Semana de dibujo', 'Dibuja 7 días seguidos.'],
    coach_record: 'Nuevo récord personal en esta lección.', coach_sube: '{n} puntos mejor que la última vez.', coach_antes: 'La última vez: {n} %. Intenta superarlo.',
    coach_falta: 'En «{p}» se quedó una parte sin dibujar. Pulsa «Ver dónde mejorar» para verla en rojo.',
    coach_perfecto: 'Calco muy limpio. Siguiente reto: hazlo con menos ayuda.', coach_perfecto_sin: 'Perfecto y sin ayuda. Siguiente reto: dibújalo en «Copiar», mirando el modelo.',
    practica_mejor: 'Has mejorado', practica_igual: 'Buen intento',
    calma_txt: 'Dibujar también descansa la mente. Respira, pon música suave y dibuja sin prisa.',
    resp_bien: 'Bien. Mente tranquila y lista para dibujar.',
  });
  Object.assign(I.en, {
    todo_completado: 'You have completed every lesson',
    todo_completado_txt: 'Repeat them with less help to earn medals, raise your accuracy and come back every day for the daily challenge.',
    ya_hecha: 'You have done this one. You can improve your score.',
    ayudas_borradas: 'Guide lines erased.',
    genial: 'Excellent', muy_bien: 'Very good', bien: 'Good',
    auto_1: 'It was hard', auto_2: 'Fairly good', auto_3: 'Very close to the model',
    fin_3: 'Excellent work', fin_2: 'A very good drawing', fin_1: 'Lesson finished',
    comparar_txt: 'In orange, the model over your drawing. It does not have to be identical: your line counts too.',
    bienvenida_titulo: 'Learn to draw, step by step',
    bienvenida_txt: 'Eight levels of technique, from line control to finished work. Pick a lesson and how you want to practise:',
    bienvenida_color: 'When you finish you can colour your drawing and keep it in your sketchbook.', vamos: 'Start',
    anuncio_gracias: 'Double XP. Thanks for supporting SUCO.', anuncio_regalo: 'No ads right now: the double XP is on us.',
    medalla_txt: 'You traced with {a}. Try with less help for the next medal.', medalla_max: 'You did it with no help.',
    reto_creativo_btn: 'Creative challenge', pista_falta: 'This part is missing',
    consejos: 'Technique tips', mascota: 'Tip', consejo_color: 'Tap the pencil again to choose colour and size.',
    nuevo_rango: 'New rank: {r}', rango_max: 'Top rank', racha_n: 'Streak {n}',
    logro_nuevo: 'Achievement unlocked', reto_dia_hecho: 'Today’s challenge completed', listo: 'Done',
    juegos: 'Drawing exercises', jugar: 'Start', ir_juegos: 'More exercises', reto_juego: 'Do the “{t}” exercise',
    j_puntos_instr: 'Tap dot {n}.', j_puntos_fin: 'It was “{t}”.',
    j_pulso_instr: 'Start at the green dot and reach the finish without leaving the path.', j_pulso_corto: 'Reach the finish without lifting your finger.',
    j_memoria_mira: 'Look closely: it hides in {n}…',
    j_caleido_desc: 'Every stroke is mirrored around the centre.',
    j_creativo_instr: 'Add whatever you like to your drawing: there are no wrong answers here.',
    j_bien: 'Very good', j_genial: 'Excellent', j_sigue: 'Keep practising',
    t_guia: ['Draw guide lines lightly: they get erased later.', 'Guides do not need to be perfect: they only orient you.', 'Notice where the guides cross: that is where the key points go.'],
    t_tinta: ['Draw in one confident gesture: one loose line beats many short scratches.', 'For big curves, move your arm and not just your wrist.', 'Look first at where the line starts and ends.', 'Came out crooked? Undo and try again: that is how you train a steady hand.', 'Turn the page (or the screen) if a curve resists.', 'What is in front is drawn whole; what is behind, only what shows.'],
    t_borrar: ['Guides gone: now the drawing reads clean.', 'Artists erase their guides at the end too.'],
    l_sin_ayuda: ['Freehand', 'Finish a lesson tracing with no help.'],
    l_galeria: ['Gallery', 'Finish 5 illustrated lessons (the ones marked “New”).'],
    l_jugador: ['Every exercise', 'Do all 5 exercises.'], l_memoria: ['Visual memory', 'Score 70 in Draw from memory.'],
    l_simetria: ['Symmetry', 'Score 75 in Finish the symmetry.'], l_arcoiris: ['Full palette', 'Use 5 pencil colours in one drawing.'],
    l_racha7: ['Drawing week', 'Draw 7 days in a row.'],
    coach_record: 'New personal best on this lesson.', coach_sube: '{n} points better than last time.', coach_antes: 'Last time: {n}%. Try to beat it.',
    coach_falta: 'In “{p}” a part was left undrawn. Tap “See where to improve” to see it in red.',
    coach_perfecto: 'A very clean trace. Next challenge: do it with less help.', coach_perfecto_sin: 'Perfect and with no help. Next challenge: draw it in “Copy”, looking at the model.',
    practica_mejor: 'You improved', practica_igual: 'Good try',
    calma_txt: 'Drawing rests the mind too. Breathe, put on soft music and draw without hurry.',
    resp_bien: 'Good. A calm mind, ready to draw.',
  });

  raiz.CatalogoAdulto = Object.freeze({ ids: orden.slice(), niveles: CATALOGO.length });
})(typeof window !== 'undefined' ? window : globalThis);

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
