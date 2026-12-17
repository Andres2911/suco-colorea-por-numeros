;(function (setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame, performance) {
// Didáctica de «Aprende a Dibujar»: los 8 niveles, en qué nivel va cada lección,
// qué se aprende en ella («concepto») y un reto creativo para después.
'use strict';
(function (raiz) {
  const NIVELES = [
    { n: 1, nombre: ['Primeros trazos', 'First strokes'], edad: ['Desde 3 años', 'Ages 3+'], color: '#f4a300',
      meta: ['Líneas, círculos y formas sencillas con la mano suelta.', 'Lines, circles and simple shapes with a loose hand.'] },
    { n: 2, nombre: ['Formas divertidas', 'Fun shapes'], edad: ['Desde 5 años', 'Ages 5+'], color: '#5fa82a',
      meta: ['Combinar formas y decidir qué está delante.', 'Combining shapes and deciding what is in front.'] },
    { n: 3, nombre: ['Construir con formas', 'Building with shapes'], edad: ['Desde 7 años', 'Ages 7+'], color: '#1982c4',
      meta: ['Construir animales y objetos con formas de ayuda.', 'Building animals and objects with helper shapes.'] },
    { n: 4, nombre: ['Proporción y simetría', 'Proportion and symmetry'], edad: ['Desde 9 años', 'Ages 9+'], color: '#2a9d8f',
      meta: ['Medir, comparar tamaños y repetir a cada lado.', 'Measuring, comparing sizes and repeating on each side.'] },
    { n: 5, nombre: ['Volumen y perspectiva', 'Volume and perspective'], edad: ['Desde 11 años', 'Ages 11+'], color: '#7a4fb0',
      meta: ['Pasar de lo plano a lo que tiene fondo.', 'Going from flat to having depth.'] },
    { n: 6, nombre: ['Luz, textura y detalle', 'Light, texture and detail'], edad: ['Desde 13 años', 'Ages 13+'], color: '#c2185b',
      meta: ['Sombras, tramas y texturas que dan realismo.', 'Shadows, hatching and textures that bring realism.'] },
    { n: 7, nombre: ['La figura humana', 'The human figure'], edad: ['Desde 15 años', 'Ages 15+'], color: '#e76f51',
      meta: ['Proporciones de la cara, el cuerpo, el movimiento y las manos.', 'Proportions of the face, body, movement and hands.'] },
    { n: 8, nombre: ['Maestría', 'Mastery'], edad: ['Adultos', 'Adults'], color: '#e4572e',
      meta: ['Obras completas: composición, capas y sombreado.', 'Complete works: composition, layers and shading.'] },
  ];

  // id: [nivel, concepto [es, en], reto [es, en]]
  const D = {
    calentamiento: [1, ['Soltar la mano: casi todo dibujo es líneas rectas, curvas y bucles.', 'Loosening up: almost every drawing is straight lines, curves and loops.'], ['Llena una hoja de olas y bucles de distintos tamaños.', 'Fill a page with waves and loops of different sizes.']],
    circulos: [1, ['El círculo y el óvalo son la base de caras, animales y objetos.', 'Circles and ovals are the base of faces, animals and objects.'], ['Convierte tus círculos en caras, pelotas o planetas.', 'Turn your circles into faces, balls or planets.']],
    sol: [1, ['Repetir una forma alrededor de un centro (los rayos).', 'Repeating a shape around a centre (the rays).'], ['Ponle gafas de sol y un sombrero.', 'Give it sunglasses and a hat.']],
    nube: [1, ['Las formas blanditas se hacen con curvas que se repiten.', 'Soft shapes are made with repeating curves.'], ['Dibuja un rayo o un arcoíris que salga de la nube.', 'Draw a lightning bolt or a rainbow coming from the cloud.']],
    globos: [1, ['El óvalo y las líneas onduladas dan sensación de movimiento.', 'Ovals and wavy lines give a feeling of movement.'], ['Dibuja quién sujeta los globos.', 'Draw who is holding the balloons.']],
    arcoiris: [1, ['Formas iguales una dentro de otra, cada vez más pequeñas.', 'The same shape inside itself, smaller and smaller.'], ['Añade pájaros volando sobre el arcoíris.', 'Add birds flying over the rainbow.']],
    oruga: [1, ['Lo que está delante se dibuja entero; lo de detrás queda tapado.', 'What is in front is drawn whole; what is behind gets hidden.'], ['Dibújale una hoja enorme para comer.', 'Draw it a huge leaf to eat.']],
    estrella: [1, ['Las líneas de ayuda guían y luego se borran.', 'Helper lines guide you and then get erased.'], ['Haz un cielo lleno de estrellas con caras distintas.', 'Make a sky full of stars with different faces.']],
    patrones: [1, ['Repetir un dibujo pequeño crea patrones y cenefas.', 'Repeating a small drawing creates patterns and borders.'], ['Inventa tu propio patrón con formas que te gusten.', 'Invent your own pattern with shapes you like.']],
    flor: [2, ['Repartir piezas iguales alrededor de un centro.', 'Spreading equal pieces around a centre.'], ['Dibuja un jardín con tres flores diferentes.', 'Draw a garden with three different flowers.']],
    casa: [2, ['Con cuadrados y triángulos se construyen edificios.', 'Squares and triangles build buildings.'], ['Añade un árbol, una valla y una nube.', 'Add a tree, a fence and a cloud.']],
    pez: [2, ['Un óvalo y un triángulo ya forman un animal.', 'An oval and a triangle already make an animal.'], ['Dibuja burbujas, algas y un amigo pez.', 'Draw bubbles, seaweed and a fish friend.']],
    caracol: [2, ['La espiral: una curva que gira y se abre.', 'The spiral: a curve that turns and opens up.'], ['Ponle una casa de colores con dibujos.', 'Give it a colourful shell with patterns.']],
    helado: [2, ['Orden de dibujo: de delante hacia atrás.', 'Drawing order: from front to back.'], ['Añade otra bola de otro sabor.', 'Add another scoop of a different flavour.']],
    barco: [2, ['Triángulos y trapecios: formas con puntas.', 'Triangles and trapezoids: pointed shapes.'], ['Dibuja una isla con una palmera a lo lejos.', 'Draw an island with a palm tree in the distance.']],
    manzana: [2, ['Una forma redonda con hoyitos parece de verdad.', 'A round shape with dips looks real.'], ['Dibuja la casa del gusanito dentro de la manzana.', 'Draw the little worm’s home inside the apple.']],
    gato: [3, ['Construir un animal con formas de ayuda (círculo y óvalo).', 'Building an animal with helper shapes (circle and oval).'], ['Dibuja al gato jugando con un ovillo.', 'Draw the cat playing with a ball of yarn.']],
    buho: [3, ['Una forma grande que contiene a las pequeñas.', 'A big shape that contains the small ones.'], ['Ponle una rama y una luna detrás.', 'Give it a branch and a moon behind.']],
    tortuga: [3, ['Formas que salen de otra: cabeza y patas del caparazón.', 'Shapes coming out of another: head and legs from the shell.'], ['Decora el caparazón con tu propio dibujo.', 'Decorate the shell with your own design.']],
    conejita: [3, ['Medir con la cabeza: las orejas miden casi lo mismo.', 'Measuring with the head: the ears are about the same length.'], ['Dale una zanahoria o un pastel.', 'Give her a carrot or a cake.']],
    perro: [3, ['Cabeza, cuerpo y patas: el esquema de casi todos los animales.', 'Head, body and legs: the plan of almost every animal.'], ['Dibújale un hueso y su caseta.', 'Draw it a bone and its kennel.']],
    pato: [3, ['Las formas se tapan unas a otras para dar profundidad.', 'Shapes hide each other to create depth.'], ['Dibuja a sus patitos detrás, en fila.', 'Draw its ducklings behind it, in a row.']],
    coche: [3, ['Objetos con ruedas: rectángulos y círculos alineados.', 'Objects with wheels: aligned rectangles and circles.'], ['Inventa un coche del futuro.', 'Invent a car of the future.']],
    cohete: [3, ['Formas alargadas y simétricas para objetos que vuelan.', 'Long, symmetric shapes for flying objects.'], ['Dibuja el planeta al que viaja.', 'Draw the planet it is travelling to.']],
    mariposa: [4, ['Simetría: lo que haces a un lado se repite al otro.', 'Symmetry: what you do on one side repeats on the other.'], ['Diseña unas alas con tu propio dibujo simétrico.', 'Design wings with your own symmetric pattern.']],
    'casita-seta': [4, ['Proporción: la puerta y las ventanas, a escala de la seta.', 'Proportion: the door and windows, to the mushroom’s scale.'], ['Dibuja quién vive en la casita.', 'Draw who lives in the little house.']],
    arbol: [4, ['Las ramas se dividen y adelgazan, como un río.', 'Branches split and get thinner, like a river.'], ['Dibuja el árbol en otoño o lleno de frutas.', 'Draw the tree in autumn or full of fruit.']],
    castillo: [4, ['Repetir módulos iguales: torres y almenas.', 'Repeating equal modules: towers and battlements.'], ['Añade un dragón o una bandera con tu escudo.', 'Add a dragon or a flag with your coat of arms.']],
    dinosaurio: [4, ['Volúmenes que se estrechan: cuello y cola cada vez más finos.', 'Tapering volumes: neck and tail getting thinner.'], ['Dibuja un volcán y otro dinosaurio.', 'Draw a volcano and another dinosaur.']],
    'mandala-8': [4, ['Simetría radial: dividir el círculo en partes iguales.', 'Radial symmetry: dividing the circle into equal parts.'], ['Inventa otro anillo con tus formas favoritas.', 'Invent another ring with your favourite shapes.']],
    robot: [4, ['El eje de simetría: medir para que los dos lados sean iguales.', 'The axis of symmetry: measuring so both sides match.'], ['Dale un superpoder o una mascota robot.', 'Give it a superpower or a robot pet.']],
    emociones: [4, ['Cejas y boca cambian la emoción de una cara.', 'Eyebrows and mouth change a face’s emotion.'], ['Dibuja la cara que pones al comer algo muy rico.', 'Draw the face you make when eating something delicious.']],
    taza: [5, ['La elipse: un círculo visto de lado.', 'The ellipse: a circle seen from the side.'], ['Dibuja la taza con humo y una galleta al lado.', 'Draw the cup with steam and a biscuit next to it.']],
    cubo: [5, ['Las caras paralelas y las aristas ocultas de un volumen.', 'Parallel faces and hidden edges of a solid.'], ['Apila tres cubos de distintos tamaños.', 'Stack three cubes of different sizes.']],
    'cilindro-cono': [5, ['Cilindros y conos: la base es una elipse y la parte oculta se intuye.', 'Cylinders and cones: the base is an ellipse and the hidden part is implied.'], ['Convierte el cilindro en un vaso y el cono en un sombrero.', 'Turn the cylinder into a glass and the cone into a hat.']],
    esfera: [5, ['Luz, sombra propia, reflejo y sombra proyectada.', 'Light, form shadow, reflected light and cast shadow.'], ['Convierte la esfera en una pelota o un planeta.', 'Turn the sphere into a ball or a planet.']],
    'perspectiva-1': [5, ['Perspectiva con un punto de fuga: todo se dirige al horizonte.', 'One-point perspective: everything heads to the horizon.'], ['Dibuja una calle con farolas que se alejan.', 'Draw a street with lamp posts going into the distance.']],
    'perspectiva-2': [5, ['Dos puntos de fuga: las esquinas se ven de frente.', 'Two-point perspective: you see the corners head-on.'], ['Añade una segunda casa al lado.', 'Add a second house next to it.']],
    tramas: [6, ['Valores: del blanco al negro con rayado, cruzado y punteado.', 'Values: from white to black with hatching, cross-hatching and stippling.'], ['Sombrea un objeto de tu casa con una sola técnica.', 'Shade an object in your home with just one technique.']],
    texturas: [6, ['La textura dice de qué está hecho algo sin usar color.', 'Texture tells what something is made of without colour.'], ['Dibuja un objeto que mezcle dos texturas.', 'Draw an object that mixes two textures.']],
    'luz-y-sombra': [6, ['La luz decide la sombra propia y la proyectada.', 'Light decides the form shadow and the cast shadow.'], ['Dibuja la misma manzana con la luz del otro lado.', 'Draw the same apple with the light on the other side.']],
    rosa: [6, ['Pétalos que se envuelven: capas de delante hacia atrás.', 'Wrapping petals: layers from front to back.'], ['Dibuja un ramo con tres rosas.', 'Draw a bouquet with three roses.']],
    'oso-panadero': [6, ['Detalles que cuentan una historia: gorro, pan, delantal.', 'Details that tell a story: hat, bread, apron.'], ['Dibuja su panadería con un escaparate.', 'Draw his bakery with a shop window.']],
    'caballito-de-mar': [6, ['Curvas en S y anillos que dan ritmo a la forma.', 'S-curves and rings that give the shape rhythm.'], ['Dibuja el arrecife donde vive.', 'Draw the reef where it lives.']],
    dragon: [6, ['Formas complejas a partir de formas simples, con detalles repetidos.', 'Complex shapes from simple ones, with repeated details.'], ['Dibuja el tesoro que guarda.', 'Draw the treasure it guards.']],
    'cara-frente': [7, ['Las proporciones de la cara: los ojos van a mitad de la cabeza.', 'Face proportions: the eyes sit halfway down the head.'], ['Dibuja a alguien de tu familia con estas medidas.', 'Draw someone in your family with these proportions.']],
    ojo: [7, ['El ojo es una esfera tapada por los párpados.', 'The eye is a sphere covered by the eyelids.'], ['Dibuja el ojo mirando hacia un lado.', 'Draw the eye looking to one side.']],
    perfil: [7, ['La cabeza de perfil: la oreja está detrás de la mitad.', 'The head in profile: the ear sits behind the middle.'], ['Dibuja el perfil con otro peinado y gafas.', 'Draw the profile with another hairstyle and glasses.']],
    'figura-humana': [7, ['Medir con la cabeza: aquí el cuerpo mide unas seis cabezas y media; un adulto real, entre siete y ocho.', 'Measuring with the head: here the body is about six and a half heads tall; a real adult, seven to eight.'], ['Dibuja a la misma persona saludando con un brazo en alto.', 'Draw the same person waving with one arm up.']],
    gesto: [7, ['La línea de acción da energía antes que los detalles.', 'The line of action gives energy before the details.'], ['Dibuja la figura saltando con otra línea de acción.', 'Draw the figure jumping with a different line of action.']],
    manos: [7, ['La mano: una palma casi cuadrada y dedos en arco.', 'The hand: an almost square palm and fingers in an arch.'], ['Dibuja tu propia mano haciendo un gesto.', 'Draw your own hand making a gesture.']],
    'retrato-sombras': [8, ['Modelar un rostro con la luz: planos claros y oscuros.', 'Modelling a face with light: light and dark planes.'], ['Dibuja el retrato con la luz desde abajo, como en una historia de miedo.', 'Draw the portrait lit from below, like in a scary story.']],
    paisaje: [8, ['Composición con la regla de los tercios y profundidad.', 'Composition with the rule of thirds and depth.'], ['Dibuja el mismo paisaje de noche.', 'Draw the same landscape at night.']],
    bodegon: [8, ['Composición, superposición y sombras juntas.', 'Composition, overlapping and shadows together.'], ['Monta tu propio bodegón con objetos de casa y dibújalo.', 'Set up your own still life with things at home and draw it.']],
    'polilla-luna': [8, ['Simetría con mucho detalle: venas, ojos falsos y bordes.', 'Detailed symmetry: veins, eye spots and borders.'], ['Dibuja la polilla volando hacia una farola.', 'Draw the moth flying towards a lamp.']],
    'mandala-sol-luna': [8, ['Un mandala complejo por anillos, del centro hacia fuera.', 'A complex mandala ring by ring, from the centre out.'], ['Diseña tu propio anillo exterior.', 'Design your own outer ring.']],
    loto: [8, ['Capas de pétalos: lo de delante tapa lo de atrás.', 'Layers of petals: the front hides the back.'], ['Dibuja una rana sobre el nenúfar.', 'Draw a frog on the lily pad.']],
    // Estudios (técnica para jóvenes y adultos)
    'botanica-hojas': [5, ['Toda hoja tiene la misma estructura: contorno, nervio central y nervios secundarios.', 'Every leaf shares one structure: outline, midrib and side veins.'], ['Recoge tres hojas de distinta forma y dibújalas del natural.', 'Pick three differently shaped leaves and draw them from life.']],
    cordillera: [6, ['Perspectiva atmosférica: lo lejano se dibuja más simple y más claro.', 'Atmospheric perspective: the distance is drawn simpler and lighter.'], ['Añade un cuarto plano, todavía más lejano y casi sin detalle.', 'Add a fourth plane, even further away and almost without detail.']],
    jarron: [5, ['Simetría con eje y elipses: cuanto más abajo, más redonda la elipse.', 'Symmetry with an axis and ellipses: the lower they sit, the rounder the ellipses.'], ['Diseña tu propio jarrón cambiando solo el perfil.', 'Design your own vase by changing only the profile.']],
    pera: [6, ['Las cinco zonas de la luz: luz, media tinta, sombra propia, luz reflejada y sombra proyectada.', 'The five zones of light: light, halftone, core shadow, reflected light and cast shadow.'], ['Dibuja una fruta de tu cocina con la luz de una ventana.', 'Draw a fruit from your kitchen lit by a window.']],
    libros: [5, ['Dos puntos de fuga: cada arista horizontal va hacia uno de los dos.', 'Two vanishing points: every horizontal edge heads to one of them.'], ['Apila tus propios libros y dibújalos desde más abajo.', 'Stack your own books and draw them from a lower viewpoint.']],
    calle: [5, ['Un punto de fuga ordena toda la escena: tejados, ventanas y aceras.', 'One vanishing point organises the whole scene: roofs, windows and pavements.'], ['Añade farolas y una persona: su cabeza, en la línea del horizonte.', 'Add street lamps and a person: their head on the horizon line.']],
    drapeado: [6, ['Los pliegues nacen en los puntos de tensión y caen por su peso.', 'Folds start at the points of tension and fall under their own weight.'], ['Cuelga un trapo de una sola chincheta y dibuja cómo cambian los pliegues.', 'Hang a cloth from a single pin and draw how the folds change.']],
    nariz: [7, ['La nariz es una cuña con tres volúmenes en la base: punta y aletas.', 'The nose is a wedge with three volumes at its base: the tip and the wings.'], ['Dibuja la misma nariz en tres cuartos, girando la cuña.', 'Draw the same nose in three-quarter view by turning the wedge.']],
    labios: [7, ['El labio de arriba mira hacia abajo y queda en sombra; el de abajo recibe la luz.', 'The upper lip faces down and sits in shadow; the lower lip catches the light.'], ['Dibuja la boca sonriendo: las comisuras suben y los labios se estiran.', 'Draw the mouth smiling: the corners rise and the lips stretch.']],
  };
  const LAMINA = [8, ['El método de la cuadrícula: copiar por partes pequeñas.', 'The grid method: copying in small parts.'], ['Copia otra página de tu libro con la misma cuadrícula.', 'Copy another page of your book with the same grid.']];

  function aplicar(lecciones) {
    for (const l of lecciones) {
      const d = D[l.id] || l.didactica || (l.tipo === 'lamina' ? LAMINA : null);
      if (!d) continue;
      l.nivel = d[0]; l.concepto = d[1]; l.reto = d[2];
    }
    return lecciones;
  }
  const API = { NIVELES, D, aplicar };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else raiz.Didactica = API;
})(typeof window !== 'undefined' ? window : globalThis);

}).apply(this, typeof window !== 'undefined' && window.__relojJuego ? window.__relojJuego : [globalThis.setTimeout, globalThis.clearTimeout, globalThis.setInterval, globalThis.clearInterval, globalThis.requestAnimationFrame, globalThis.cancelAnimationFrame, globalThis.performance]);
