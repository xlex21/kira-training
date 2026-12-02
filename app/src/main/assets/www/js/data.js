/* KIRA TRAINING — datos base: biblioteca de ejercicios, rutina inicial, frases */
'use strict';

const GROUPS = ['Pecho', 'Espalda', 'Hombros', 'Bíceps', 'Tríceps', 'Piernas', 'Glúteos', 'Gemelos', 'Abdomen', 'Cardio', 'Movilidad'];

/* type: weight (kg+reps) | reps (peso corporal) | time (segundos) | cardio */
const EXERCISES = [
  {
    id: 'floor_press', name: 'Press de pecho en el suelo', group: 'Pecho', type: 'weight', anim: 'floor_press',
    muscles: ['Pectoral mayor', 'Tríceps', 'Deltoides anterior'],
    equipment: ['2 mancuernas', 'Esterilla'],
    start: 'Túmbate boca arriba en el suelo con las rodillas flexionadas y los pies apoyados. Sujeta una mancuerna en cada mano a la altura del pecho, con los codos apoyados en el suelo a unos 45° del cuerpo.',
    steps: ['Aprieta los omóplatos contra el suelo y activa el abdomen.', 'Empuja las mancuernas hacia arriba hasta estirar los brazos sobre el pecho.', 'Junta ligeramente las mancuernas arriba sin chocarlas.', 'Baja de forma controlada (2-3 s) hasta que los tríceps toquen suavemente el suelo.', 'Haz una pausa breve y vuelve a empujar.'],
    execution: 'Sube en 1 segundo, baja en 2-3. Las muñecas quedan rectas encima de los codos durante todo el recorrido.',
    errors: ['Dejar caer los codos de golpe contra el suelo.', 'Abrir los codos a 90° (sobrecarga el hombro).', 'Arquear la zona lumbar.', 'Doblar las muñecas hacia atrás.'],
    safety: ['Apoya los codos con suavidad: el suelo limita el recorrido para proteger el hombro.', 'Para terminar, baja las mancuernas al pecho y gírate de lado antes de soltarlas.']
  },
  {
    id: 'floor_fly', name: 'Aperturas en el suelo', group: 'Pecho', type: 'weight', anim: 'floor_fly',
    muscles: ['Pectoral mayor', 'Deltoides anterior', 'Bíceps (estabilizador)'],
    equipment: ['2 mancuernas', 'Esterilla'],
    start: 'Boca arriba, rodillas flexionadas. Brazos estirados sobre el pecho con las palmas enfrentadas y los codos ligeramente flexionados.',
    steps: ['Mantén una ligera flexión de codos fija durante todo el ejercicio.', 'Abre los brazos en arco hacia los lados.', 'Baja hasta que la parte posterior del brazo roce el suelo.', 'Siente el estiramiento del pecho.', 'Cierra el arco apretando el pecho hasta volver arriba.'],
    execution: 'Movimiento de "abrazar un barril". El codo no se abre ni se cierra, solo se mueve el hombro.',
    errors: ['Convertirlo en un press doblando los codos.', 'Usar demasiado peso.', 'Rebotar contra el suelo.'],
    safety: ['Empieza con poco peso: la palanca es larga y carga mucho el hombro.', 'Si notas molestia delante del hombro, reduce el recorrido.']
  },
  {
    id: 'close_press', name: 'Press cerrado', group: 'Tríceps', type: 'weight', anim: 'close_press',
    muscles: ['Tríceps', 'Pectoral (porción interna)', 'Deltoides anterior'],
    equipment: ['2 mancuernas', 'Esterilla'],
    start: 'Boca arriba en el suelo. Mancuernas juntas sobre el pecho, palmas enfrentadas (agarre neutro) y codos pegados al cuerpo.',
    steps: ['Mantén las mancuernas en contacto durante todo el movimiento.', 'Baja controlando hasta que los codos toquen el suelo, pegados al torso.', 'Empuja hacia arriba extendiendo los codos.', 'Aprieta los tríceps arriba un segundo.'],
    execution: 'Los codos rozan los costados. El trabajo lo hacen sobre todo los tríceps.',
    errors: ['Separar las mancuernas.', 'Abrir los codos hacia fuera.', 'Bloquear los codos con un golpe seco.'],
    safety: ['Controla la bajada: las mancuernas están sobre la cara y el pecho.']
  },
  {
    id: 'tri_ext', name: 'Extensión de tríceps', group: 'Tríceps', type: 'weight', anim: 'tri_ext',
    muscles: ['Tríceps (porción larga)', 'Core (estabilizador)'],
    equipment: ['1 mancuerna'],
    start: 'De pie o sentado, espalda recta. Sujeta una mancuerna con las dos manos por el disco superior y llévala por encima de la cabeza con los brazos estirados.',
    steps: ['Mantén los codos apuntando al techo y cerca de la cabeza.', 'Flexiona los codos bajando la mancuerna por detrás de la cabeza.', 'Baja hasta notar estiramiento en el tríceps.', 'Extiende los codos para volver arriba.'],
    execution: 'Solo se mueven los antebrazos. Brazos fijos junto a las orejas.',
    errors: ['Abrir los codos hacia los lados.', 'Arquear la espalda baja.', 'Bajar demasiado rápido.'],
    safety: ['Sujeta bien la mancuerna: pasa por detrás de tu cabeza.', 'Comprueba que el cierre de la mancuerna ajustable está bien fijado.']
  },
  {
    id: 'bent_row', name: 'Remo inclinado', group: 'Espalda', type: 'weight', anim: 'bent_row',
    muscles: ['Dorsal ancho', 'Romboides', 'Trapecio medio', 'Bíceps', 'Deltoides posterior'],
    equipment: ['2 mancuernas'],
    start: 'De pie, pies a la anchura de la cadera. Flexiona ligeramente las rodillas e inclina el torso hacia delante desde la cadera (unos 45°), espalda neutra. Brazos colgando con una mancuerna en cada mano.',
    steps: ['Activa el abdomen y mantén la espalda recta.', 'Tira de los codos hacia atrás y arriba, en dirección a la cadera.', 'Junta los omóplatos al final.', 'Baja controlando hasta estirar los brazos.'],
    execution: 'Piensa en "meter los codos en los bolsillos traseros". El torso no se mueve.',
    errors: ['Redondear la espalda.', 'Incorporarse con cada repetición (dar tirones).', 'Tirar con las manos en lugar de con los codos.'],
    safety: ['Si notas la zona lumbar, reduce la inclinación o el peso.', 'Mira al suelo un poco por delante para mantener el cuello neutro.']
  },
  {
    id: 'one_arm_row', name: 'Remo unilateral', group: 'Espalda', type: 'weight', anim: 'one_arm_row',
    muscles: ['Dorsal ancho', 'Romboides', 'Bíceps', 'Oblicuos (antirrotación)'],
    equipment: ['1 mancuerna', 'Silla, sofá o banco para apoyarte'],
    start: 'Apoya una mano y una rodilla en un banco o silla firme. Espalda paralela al suelo. La otra mano sujeta la mancuerna con el brazo estirado.',
    steps: ['Tira de la mancuerna hacia la cadera llevando el codo atrás.', 'Mantén el torso cuadrado, sin girar.', 'Aprieta la espalda arriba un segundo.', 'Baja hasta estirar el brazo por completo.', 'Completa las repeticiones y cambia de lado.'],
    execution: 'Registra el peso de la mancuerna y las repeticiones por lado.',
    errors: ['Girar el torso para subir más.', 'Encoger el hombro hacia la oreja.', 'Recorrido corto.'],
    safety: ['Usa un apoyo estable que no se deslice.']
  },
  {
    id: 'db_row', name: 'Remo con mancuernas', group: 'Espalda', type: 'weight', anim: 'bent_row',
    muscles: ['Dorsal ancho', 'Trapecio', 'Romboides', 'Bíceps'],
    equipment: ['2 mancuernas'],
    start: 'Torso inclinado desde la cadera, rodillas ligeramente flexionadas, espalda neutra. Mancuernas colgando con agarre neutro (palmas enfrentadas).',
    steps: ['Lleva ambas mancuernas hacia los costados.', 'Codos pegados al cuerpo.', 'Aprieta los omóplatos.', 'Baja controlando.'],
    execution: 'Versión de agarre neutro y codos cerrados, más centrada en el dorsal.',
    errors: ['Balancear el cuerpo.', 'Redondear la espalda.'],
    safety: ['Mantén el abdomen firme durante toda la serie.']
  },
  {
    id: 'curl', name: 'Curl de bíceps', group: 'Bíceps', type: 'weight', anim: 'curl',
    muscles: ['Bíceps braquial', 'Braquial', 'Antebrazo'],
    equipment: ['2 mancuernas'],
    start: 'De pie, espalda recta, brazos estirados a los lados con las palmas mirando hacia delante.',
    steps: ['Pega los codos a los costados.', 'Flexiona los codos subiendo las mancuernas hacia los hombros.', 'Aprieta el bíceps arriba.', 'Baja despacio hasta estirar casi por completo.'],
    execution: 'Sube en 1 s, baja en 2-3 s. Los codos no se adelantan.',
    errors: ['Balancear el cuerpo para subir.', 'Adelantar los codos.', 'No bajar del todo.'],
    safety: ['Si necesitas balancearte, baja el peso.']
  },
  {
    id: 'hammer', name: 'Curl martillo', group: 'Bíceps', type: 'weight', anim: 'hammer',
    muscles: ['Braquiorradial', 'Braquial', 'Bíceps'],
    equipment: ['2 mancuernas'],
    start: 'De pie, brazos a los lados con agarre neutro (palmas mirando al cuerpo).',
    steps: ['Mantén el agarre neutro todo el recorrido.', 'Sube las mancuernas flexionando los codos.', 'Aprieta arriba.', 'Baja controlando.'],
    execution: 'Como sujetar un martillo. Codos fijos a los lados.',
    errors: ['Girar las muñecas.', 'Usar impulso.'],
    safety: ['Mantén las muñecas rectas.']
  },
  {
    id: 'goblet', name: 'Sentadilla goblet', group: 'Piernas', type: 'weight', anim: 'goblet',
    muscles: ['Cuádriceps', 'Glúteos', 'Aductores', 'Core'],
    equipment: ['1 mancuerna'],
    start: 'De pie, pies algo más abiertos que la cadera y puntas ligeramente hacia fuera. Sujeta una mancuerna en vertical pegada al pecho con las dos manos.',
    steps: ['Coge aire y activa el abdomen.', 'Baja llevando la cadera atrás y abajo, como para sentarte.', 'Las rodillas siguen la dirección de las puntas de los pies.', 'Baja hasta que los muslos queden paralelos al suelo (o lo que permita tu movilidad).', 'Empuja el suelo con todo el pie para subir.'],
    execution: 'Pecho alto, mancuerna pegada al cuerpo, talones siempre apoyados.',
    errors: ['Levantar los talones.', 'Juntar las rodillas hacia dentro.', 'Redondear la espalda abajo.'],
    safety: ['Profundidad cómoda y sin dolor. Mejor técnica que más peso.']
  },
  {
    id: 'rdl', name: 'Peso muerto rumano', group: 'Piernas', type: 'weight', anim: 'rdl',
    muscles: ['Isquiotibiales', 'Glúteos', 'Erectores espinales'],
    equipment: ['2 mancuernas'],
    start: 'De pie, pies a la anchura de la cadera, rodillas ligeramente flexionadas. Mancuernas delante de los muslos.',
    steps: ['Lleva la cadera hacia atrás manteniendo la espalda recta.', 'Desliza las mancuernas pegadas a las piernas.', 'Baja hasta notar tensión en los isquiotibiales (a media tibia aprox.).', 'Empuja la cadera hacia delante para subir apretando glúteos.'],
    execution: 'Es una bisagra de cadera, no una sentadilla. Las rodillas casi no cambian de ángulo.',
    errors: ['Redondear la espalda.', 'Flexionar demasiado las rodillas.', 'Separar las mancuernas del cuerpo.'],
    safety: ['Sube y baja controlando. Si notas la zona lumbar, para y revisa la técnica.']
  },
  {
    id: 'lunge', name: 'Zancadas', group: 'Piernas', type: 'weight', anim: 'lunge',
    muscles: ['Cuádriceps', 'Glúteos', 'Isquiotibiales', 'Aductores'],
    equipment: ['2 mancuernas'],
    start: 'De pie con una mancuerna en cada mano, brazos a los lados.',
    steps: ['Da un paso largo hacia delante.', 'Baja hasta que ambas rodillas formen unos 90°.', 'La rodilla de atrás casi roza el suelo.', 'Empuja con el pie delantero para volver.', 'Alterna piernas.'],
    execution: 'Torso recto. Registra las repeticiones por pierna.',
    errors: ['Paso demasiado corto (rodilla muy adelantada).', 'Inclinar el torso.', 'Rodilla delantera hacia dentro.'],
    safety: ['Si pierdes el equilibrio, hazlas sin peso o apoyado en una pared.']
  },
  {
    id: 'calf', name: 'Elevación de gemelos', group: 'Gemelos', type: 'weight', anim: 'calf',
    muscles: ['Gastrocnemio', 'Sóleo'],
    equipment: ['2 mancuernas', 'Escalón (opcional)'],
    start: 'De pie, mancuernas a los lados. Opcional: puntas de los pies sobre un escalón.',
    steps: ['Sube sobre las puntas de los pies lo más alto posible.', 'Aguanta 1 segundo arriba.', 'Baja despacio hasta el estiramiento.'],
    execution: 'Movimiento lento y completo, sin rebotes.',
    errors: ['Rebotar abajo.', 'Recorrido corto.', 'Doblar las rodillas.'],
    safety: ['Apóyate en una pared con una mano si lo necesitas.']
  },
  {
    id: 'plank', name: 'Plancha', group: 'Abdomen', type: 'time', anim: 'plank',
    muscles: ['Recto abdominal', 'Transverso', 'Oblicuos', 'Glúteos'],
    equipment: ['Esterilla'],
    start: 'Antebrazos en el suelo con los codos debajo de los hombros. Piernas estiradas apoyando las puntas de los pies.',
    steps: ['Forma una línea recta de cabeza a talones.', 'Aprieta glúteos y abdomen.', 'Respira de forma constante.', 'Aguanta el tiempo marcado.'],
    execution: 'Isométrico: no hay movimiento, solo tensión. Registra los segundos.',
    errors: ['Hundir la cadera.', 'Subir demasiado la cadera.', 'Contener la respiración.'],
    safety: ['Si la zona lumbar molesta, apoya las rodillas.']
  },
  {
    id: 'side_plank', name: 'Plancha lateral', group: 'Abdomen', type: 'time', anim: 'side_plank',
    muscles: ['Oblicuos', 'Cuadrado lumbar', 'Glúteo medio'],
    equipment: ['Esterilla'],
    start: 'De lado, apoyado sobre un antebrazo con el codo debajo del hombro. Piernas estiradas y pies apilados.',
    steps: ['Eleva la cadera hasta formar una línea recta.', 'Mantén la posición respirando.', 'Cambia de lado.'],
    execution: 'Registra los segundos por lado.',
    errors: ['Dejar caer la cadera.', 'Girar el torso hacia el suelo.'],
    safety: ['Versión fácil: rodillas apoyadas.']
  },
  {
    id: 'dead_bug', name: 'Dead bug', group: 'Abdomen', type: 'reps', anim: 'dead_bug',
    muscles: ['Transverso abdominal', 'Recto abdominal', 'Flexores de cadera'],
    equipment: ['Esterilla'],
    start: 'Boca arriba, brazos estirados hacia el techo y piernas en "mesa" (caderas y rodillas a 90°).',
    steps: ['Pega la zona lumbar al suelo.', 'Estira a la vez un brazo hacia atrás y la pierna contraria hacia delante.', 'Baja hasta casi rozar el suelo sin despegar la lumbar.', 'Vuelve al centro y cambia de lado.'],
    execution: 'Lento y controlado. Exhala al estirar.',
    errors: ['Arquear la espalda baja.', 'Ir demasiado rápido.'],
    safety: ['Reduce el recorrido si la lumbar se despega.']
  },
  {
    id: 'shoulder_press', name: 'Press de hombros', group: 'Hombros', type: 'weight', anim: 'shoulder_press',
    muscles: ['Deltoides anterior y medio', 'Tríceps', 'Trapecio superior'],
    equipment: ['2 mancuernas'],
    start: 'De pie o sentado, espalda recta. Mancuernas a la altura de los hombros, palmas hacia delante y codos por debajo de las muñecas.',
    steps: ['Activa abdomen y glúteos.', 'Empuja las mancuernas hacia arriba hasta casi juntarlas.', 'Estira los brazos sin bloquear los codos de golpe.', 'Baja controlando hasta la altura de las orejas.'],
    execution: 'Trayectoria ligeramente en arco hacia dentro.',
    errors: ['Arquear la espalda baja.', 'Bajar poco.', 'Usar impulso de piernas.'],
    safety: ['Si notas pinzamiento, usa agarre neutro (palmas enfrentadas).']
  },
  {
    id: 'lateral', name: 'Elevaciones laterales', group: 'Hombros', type: 'weight', anim: 'lateral',
    muscles: ['Deltoides medio', 'Trapecio superior'],
    equipment: ['2 mancuernas'],
    start: 'De pie, brazos a los lados con las mancuernas, codos ligeramente flexionados.',
    steps: ['Eleva los brazos hacia los lados.', 'Sube hasta la altura de los hombros.', 'Lidera el movimiento con los codos.', 'Baja despacio.'],
    execution: 'Peso ligero y control. Los meñiques no suben por encima de los pulgares.',
    errors: ['Encoger los hombros.', 'Balancear el cuerpo.', 'Subir por encima de los hombros.'],
    safety: ['Es un músculo pequeño: con 3-5 kg es suficiente.']
  },
  {
    id: 'elliptical', name: 'Elíptica', group: 'Cardio', type: 'cardio', anim: 'elliptical',
    muscles: ['Cuádriceps', 'Glúteos', 'Isquiotibiales', 'Gemelos', 'Sistema cardiovascular'],
    equipment: ['Máquina elíptica'],
    start: 'Sube a la máquina, pies centrados en los pedales y manos en los manillares móviles.',
    steps: ['Empieza 3-5 minutos a ritmo suave.', 'Ajusta la resistencia al nivel deseado.', 'Mantén la espalda recta y empuja/tira de los manillares.', 'Termina con 2-3 minutos suaves.'],
    execution: 'Ritmo en el que puedas hablar con frases cortas (intensidad moderada).',
    errors: ['Apoyar el peso en los manillares.', 'Levantar los talones constantemente.', 'Encorvarse.'],
    safety: ['Hidrátate.', 'Para si notas mareo o dolor en el pecho.']
  },
  {
    id: 'mobility', name: 'Movilidad general', group: 'Movilidad', type: 'time', anim: 'mobility',
    muscles: ['Hombros', 'Cadera', 'Columna', 'Tobillos'],
    equipment: ['Ninguno'],
    start: 'De pie, con espacio a tu alrededor.',
    steps: ['Círculos de cuello suaves (5 por lado).', 'Círculos de hombros y brazos (10 adelante, 10 atrás).', 'Rotaciones de cadera (10 por lado).', 'Gato-camello a cuatro apoyos (10 reps).', 'Círculos de tobillo (10 por pie).'],
    execution: 'Movimientos amplios, lentos y sin dolor.',
    errors: ['Hacerlo con prisa.', 'Forzar el rango.'],
    safety: ['La movilidad no debe doler.']
  },
  {
    id: 'stretch', name: 'Estiramientos suaves', group: 'Movilidad', type: 'time', anim: 'stretch',
    muscles: ['Isquiotibiales', 'Cuádriceps', 'Pecho', 'Espalda', 'Hombros'],
    equipment: ['Esterilla'],
    start: 'Ropa cómoda y cuerpo ya caliente (después de la elíptica es ideal).',
    steps: ['Inclinación lateral de tronco: 30 s por lado.', 'Isquiotibiales de pie o sentado: 30 s.', 'Cuádriceps de pie: 30 s por pierna.', 'Pecho en marco de puerta: 30 s.', 'Postura del niño: 45 s.'],
    execution: 'Mantén cada estiramiento sin rebotes y respirando lento.',
    errors: ['Rebotar.', 'Llegar al dolor.'],
    safety: ['Tensión suave, nunca dolor.']
  },
  /* Extras de la biblioteca */
  {
    id: 'glute_bridge', name: 'Puente de glúteo', group: 'Glúteos', type: 'weight', anim: 'glute_bridge',
    muscles: ['Glúteo mayor', 'Isquiotibiales'],
    equipment: ['1 mancuerna (opcional)', 'Esterilla'],
    start: 'Boca arriba, rodillas flexionadas y pies apoyados. Mancuerna opcional sobre la cadera.',
    steps: ['Empuja con los talones.', 'Eleva la cadera hasta alinear rodillas, cadera y hombros.', 'Aprieta glúteos 1 s.', 'Baja controlando.'],
    execution: 'No arquees la espalda arriba: el movimiento sale de la cadera.',
    errors: ['Empujar con las puntas.', 'Hiperextender la lumbar.'],
    safety: ['Sujeta la mancuerna para que no ruede.']
  },
  {
    id: 'crunch', name: 'Encogimientos abdominales', group: 'Abdomen', type: 'reps', anim: 'crunch',
    muscles: ['Recto abdominal'],
    equipment: ['Esterilla'],
    start: 'Boca arriba, rodillas flexionadas, manos junto a las sienes.',
    steps: ['Exhala y despega los omóplatos del suelo.', 'Acerca las costillas a la cadera.', 'Baja despacio.'],
    execution: 'Recorrido corto y controlado.',
    errors: ['Tirar del cuello con las manos.', 'Subir con impulso.'],
    safety: ['Mira al techo para no forzar el cuello.']
  },
  {
    id: 'pushup', name: 'Flexiones', group: 'Pecho', type: 'reps', anim: 'pushup',
    muscles: ['Pectoral', 'Tríceps', 'Deltoides anterior', 'Core'],
    equipment: ['Ninguno'],
    start: 'Manos en el suelo algo más abiertas que los hombros, cuerpo en línea recta.',
    steps: ['Baja el pecho hacia el suelo.', 'Codos a unos 45°.', 'Empuja hasta estirar los brazos.'],
    execution: 'Cuerpo rígido como una tabla.',
    errors: ['Hundir la cadera.', 'Recorrido corto.'],
    safety: ['Versión fácil: rodillas apoyadas.']
  },
  {
    id: 'front_raise', name: 'Elevaciones frontales', group: 'Hombros', type: 'weight', anim: 'front_raise',
    muscles: ['Deltoides anterior'],
    equipment: ['2 mancuernas'],
    start: 'De pie, mancuernas delante de los muslos.',
    steps: ['Eleva los brazos al frente hasta la altura de los hombros.', 'Baja despacio.'],
    execution: 'Codos ligeramente flexionados, sin balanceo.',
    errors: ['Usar impulso.', 'Subir demasiado.'],
    safety: ['Peso ligero.']
  },
  {
    id: 'reverse_fly', name: 'Pájaro (aperturas invertidas)', group: 'Hombros', type: 'weight', anim: 'reverse_fly',
    muscles: ['Deltoides posterior', 'Romboides', 'Trapecio medio'],
    equipment: ['2 mancuernas'],
    start: 'Torso inclinado hacia delante, espalda recta, brazos colgando.',
    steps: ['Abre los brazos hacia los lados.', 'Junta los omóplatos arriba.', 'Baja controlando.'],
    execution: 'Codos ligeramente flexionados y fijos.',
    errors: ['Encoger los hombros.', 'Levantar el torso.'],
    safety: ['Peso ligero y espalda neutra.']
  },
  {
    id: 'shrug', name: 'Encogimientos de hombros', group: 'Espalda', type: 'weight', anim: 'shrug',
    muscles: ['Trapecio superior'],
    equipment: ['2 mancuernas'],
    start: 'De pie, mancuernas a los lados.',
    steps: ['Sube los hombros hacia las orejas.', 'Aguanta 1 s.', 'Baja despacio.'],
    execution: 'Sin girar los hombros.',
    errors: ['Hacer círculos con los hombros.', 'Doblar los codos.'],
    safety: ['Cuello relajado.']
  }
];

const DEFAULT_ROUTINE = {
  1: { title: 'Pecho + tríceps', items: [['floor_press', 3, 5, 12], ['floor_fly', 3, 4, 12], ['close_press', 3, 5, 10], ['tri_ext', 3, 6, 12]] },
  2: { title: 'Espalda + bíceps', items: [['bent_row', 3, 6, 12], ['one_arm_row', 3, 7, 10], ['curl', 3, 5, 12], ['hammer', 3, 5, 12]] },
  3: { title: 'Piernas + abdomen', items: [['goblet', 3, 8, 12], ['rdl', 3, 8, 12], ['lunge', 3, 5, 10], ['calf', 3, 8, 15], ['plank', 3, 0, 30]] },
  4: { title: 'Cardio + movilidad', items: [['mobility', 1, 0, 600], ['stretch', 1, 0, 600]] },
  5: { title: 'Hombros + cuerpo completo', items: [['shoulder_press', 3, 5, 10], ['lateral', 3, 3, 12], ['goblet', 3, 8, 12], ['db_row', 3, 6, 12], ['curl', 3, 5, 12]] },
  6: { title: 'Cardio + abdomen', items: [['dead_bug', 3, 0, 12], ['side_plank', 3, 0, 30], ['mobility', 1, 0, 300]] },
  0: { title: 'Descanso', rest: true, items: [] }
};

const DAY_NAMES = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const DAY_SHORT = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

const ABSENCE_REASONS = [
  { id: 'sick', label: 'Enfermedad', icon: 'thermo' },
  { id: 'tired', label: 'Cansancio', icon: 'battery' },
  { id: 'time', label: 'Falta de tiempo', icon: 'clock' },
  { id: 'personal', label: 'Compromisos personales', icon: 'calendar' },
  { id: 'planned', label: 'Descanso planificado', icon: 'moon' },
  { id: 'pain', label: 'Molestias físicas', icon: 'bandage' },
  { id: 'other', label: 'Otro motivo', icon: 'dots' }
];

const PHOTO_CATEGORIES = ['Progreso físico', 'Material deportivo', 'Espacio de entrenamiento', 'Ejercicio realizado', 'Momento especial'];
const PHOTO_TAGS = ['progreso', 'antes', 'después', 'mancuernas', 'elíptica', 'casa', 'récord', 'motivación'];

const PHRASES = [
  'La disciplina es elegir entre lo que quieres ahora y lo que quieres más.',
  'No tiene que ser perfecto. Tiene que estar hecho.',
  'Cada serie cuenta. Cada día suma.',
  'Kira no se salta un paseo. Tú no te saltes el entreno.',
  'La constancia gana a la motivación.',
  'Hoy es un buen día para superar al de ayer.',
  'Pequeños kilos, grandes cambios.',
  'El progreso se construye en silencio, repetición a repetición.',
  'Descansar también es entrenar. Entrenar también es descansar bien.',
  'Lo difícil de hoy es el calentamiento de mañana.',
  'No cuentes los días: haz que los días cuenten.',
  'Tu único rival es quien eras la semana pasada.',
  'Empieza. El resto llega solo.',
  'Una sesión corta es infinitamente mejor que ninguna.',
  'Fuerza es volver cuando nadie te obliga.',
  'Leal como Kira: leal a tu rutina.',
  'Sudor hoy, orgullo mañana.',
  'La técnica primero. El peso después.',
  'El cuerpo logra lo que la mente cree.',
  'Treinta minutos. Tú puedes con treinta minutos.',
  'Sin prisa, pero sin pausa.',
  'Si cuesta, está funcionando.',
  'Cada repetición es un voto por la persona que quieres ser.',
  'Hoy entrenas por ti. Mañana te lo agradecerás.',
  'La racha empieza con un solo día.',
  'Respira. Aprieta. Repite.',
  'Los días grises también se entrena.',
  'La mejor rutina es la que cumples.',
  'Paso a paso, kilo a kilo.',
  'Kira ya está en la puerta. ¿Vamos?',
  'Ser constante es tu superpoder.',
  'Menos excusas, más series.',
  'Tu yo del futuro está mirando. Dale motivos.',
  'El esfuerzo de hoy es la fuerza de mañana.',
  'Una semana completa empieza con un lunes cumplido.',
  'Entrena con calma, progresa con firmeza.',
  'Haz lo que puedas, con lo que tengas, donde estés.',
  'Nadie se arrepiente de haber entrenado.',
  'Disciplina, constancia y progreso. Kira te acompaña.'
];
