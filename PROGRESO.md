# MESBG digital — progreso del motor (fuente: Rules Manual 01, FAQ 06 manda sobre el libro)
## Implementado (v0, con cita de fuente en el código)
- Prioridad [01-p22], movimiento, Zonas de Control, carga, trabado [01-p24..26]
- Tabla de Herir verificada contra la imagen [01-p41], disparo con In The Way, mover y disparar, disparo a combate [01-p36..40]
- Combate: tirada de duelo, empate, retroceder, Atrapado, golpes dobles, combates múltiples [01-p44..48]
- Valor, Fuerza rota, ¡Resistid! [01-p54..56]
- Terreno difícil (doble coste), obstáculos (libre/Saltar/Trepar), huecos (Salto), caídas, tumbados (gatear, levantarse, tumbarse) [01-p27..34] — tests en test/terrain.test.js
- Héroes [01-p65..76]: Poder (+1 por punto; subasta en el duelo empezando por quien pierde; herir, impactar, En medio, Valor, Destino), Voluntad en Valor, Destino (4+, de uno en uno, Poder lo altera), Acciones Heroicas: Mover (¡Conmigo!), Marcha (¡Al doble!), Resolución (solo bono), Disparar (¡Disparad!), Puntería (¡Apuntad!), Combate, Golpe, Defensa, Fuerza, Desafío (+D3 Poder al matar) — tests en test/heroes.test.js
  - Pendientes de héroes: Poder en pruebas de Saltar/Trepar (terrain.moveTest), Voluntad para lanzar/resistir (necesita Poderes Mágicos), Canalizar, umbral del D6 de orden entre dos Movimientos Heroicos (el libro no da el número: el motor usa 4+ = Prioridad), reglas FAQ específicas de perfil.
## Pendiente de leer/implementar (en este orden)
2. Posiciones defendidas [01-p49..52]; Hacer sitio [01-p47]; emparejado de combates 1 a 1 [01-p27]
3. Caballería y Monstruos [01-p57..63 y p76..]; Héroes: Poder, Voluntad, Destino, Acciones Heroicas [01-p64..75]
4. Poderes mágicos (doc 04), Reglas especiales (doc 03 y libros de ejércitos), armas [01-p88..]
5. Partida Igualada: listas, bandas, objetivos, escenarios [01-p126..] + Matched Play Guide (05)
6. FAQ/Errata (06): aplicar encima de cada regla
7. IA con autoaprendizaje (3 niveles), UI móvil con popups/tablas/dados, oráculo

Notas FAQ ya detectadas (06): Hacer sitio es opcional [06-038-014]; un tumbado en ZC puede levantarse sin cargar [06-038-004]; retroceder no cuenta como mover [06-038-010]; armas no dan In The Way [06-038-007].

## Combates (hecho) — test/fights.test.js
- Emparejado 1 contra 1 [01-p27] (emparejamiento máximo; Prioridad elige entre alternativas; sobrantes se unen al combate del enemigo que tocan; 1 contra N [01-p48]), Hacer sitio opcional [01-p47 + FAQ 06-038-014], Atrapado si no retrocede 1" completo [01-p46], Desafío Heroico fija los dos duelistas.
## IA con autoaprendizaje (hecho v1) — ai/
- ai/features.js: características por decisión; ai/policy.js: política softmax lineal por tipo de decisión (SIN reglas fijas: todas las decisiones opcionales pasan por S.decide); ai/train.js: autojuego REINFORCE (lr 1.0, lotes de 16); ai/eval.js: evaluación.
- Niveles = grado de entrenamiento + temperatura: Fácil weights_100 (temp 1.2), Medio weights_400 (0.8), Difícil weights_1500 (0.3). Vs aleatoria (100 partidas): 43-29, 55-19, 69-3; Difícil vs Fácil 76-5.
- Hay que REENTRENAR cuando se añadan reglas/objetivos (caballería, monstruos, armas, magia, escenarios con objetivos), y añadir características: objetivos (defender/atacar), sacrificio, forzar decisiones del rival, retirada, posicionamiento.
- Entrenamiento actual con escenario provisional (ai/scenario.js); falta Partida Igualada real.

## Posiciones defendidas (hecho parcial) — engine/barrier.js, test/barrier.test.js
- Barreras [01-p49..51]: altura >= mitad del atacante, ignorada si atacante > 2x, ZC ampliada, no se salta dentro de la ZC, cargar por la cara opuesta a <=1", sigue Engaged sin anular la ZC del defensor, combates 1 contra 1 (defensor puede luchar varias veces), Golpes antes de retroceder, atacante necesita "En medio" por Golpe, cruza al matar, atacado por ambos lados = combate normal.
- PENDIENTE: posiciones elevadas y puertas [01-p52], refuerzo de defensores cargando junto a ellos, un solo atacante vs varios defensores con pasillo, caída del atacante derrotado desde elevación.
- Siguiente: caballería [01-p57..63], monstruos [01-p76..], armas [01-p88..], magia (doc 04), reglas especiales, objetivos/Partida Igualada [01-p126..], reentrenar IA.

## Caballería (hecho) — test/cavalry.test.js [01-p58..63]
- mkRider (jinete+montura), mejor F/S/A entre ambos, Mov de la montura, terreno difícil x4, sin Trepar/tumbarse/gatear, Saltar/Saltar-hueco fallido: D6 1 = Jinete Arrojado, desmontar, montura separada (Valor; C o A = 0 huye), tabla Jinete Arrojado, disparo 1-3 montura / 4-6 jinete, golpes en combate a jinete o montura a elección (decisión 'cavPart'), Ataque extra + Derribar solo vs Infantería y fuera de terreno difícil, poni (Valor para cargar, sin bonos).
- PENDIENTE: callback de daño por caída en tryMove sigue siendo stub (hay que aplicar los impactos F3 a la montura/modelo), escaleras/puertas bajas/agua (Nadar), lanza de caballería [01-p86], jinete muerto con Warg que sigue luchando (la montura separada que pasa Valor se crea inmóvil y sin ataques en la fase), Tumbado cav => Derribado automático.

## Monstruos (hecho parcial) — test/monster.test.js [01-p78..80]
- Ataques de Poder Brutal (Desgarrar, Lanzar, Empujar; uno por turno; decisión 'brutal' antes de Retroceder), Monstruo vs Caballería (Ataque extra sí, Derribar no), daño de caída aplicado (fallHit).
- PENDIENTE: Bestias de Guerra [01-p81..82] (pivotar/Arrollar, Estampida, howdah, tripulación, Fuerza Irresistible, Objeto Inamovible), ataques brutales específicos de perfil, Monstruos de apoyo (lanza/pica) no pueden usarlos.

## Armas cuerpo a cuerpo (hecho parcial) — test/weapons.test.js [01-p84..p88]
- Una mano / mano y media (decisión 'weaponMode') / dos manos (-1 Duelo, +1 Herir; Forjada por Maestros sin penalización), desarmado, arma élfica en empates, lanza (+1 Herir si cargó, no en terreno difícil), Golpes Especiales (decisión 'specialStrike' antes del Duelo): Perforante, Aplastar, Aturdir, Finta/Estocada, Remolino.
- PENDIENTE: lanzas y picas de apoyo [01-p85/p86] (el modelo que apoya aporta 1 Ataque), Bastón de Poder, látigo como arma arrojadiza, armas arrojadizas al cargar, tabla de proyectiles completa, ballestas, armaduras/escudos/estandartes/equipo [01-p89+], cambiar armas del modelo.

## Proyectiles y equipo (hecho) — test/equipment.test.js [01-p89..p92]
- Tabla de proyectiles completa (verificada en la imagen): arcos, ballesta (no mover), arrojadizas (mover libre), cerbatana, honda (2 disparos quieta), estandarte (repetición, -1 portador), cuerno de guerra (+1 Valor), escudo (Cubrirse x2 Ataques, no golpea; Engorroso), armadura (engine/wargear.js), apoyo de lanza y pica (1 Ataque; 2 picas por modelo).
- PENDIENTE: tambor de guerra, armas arrojadizas al cargar (lanzar a 1"), Capa élfica (Acechar Invisible), Anillo Único [01-p91], Bastón de Poder, cambiar armas, Veneno de cerbatana (regla especial), portaestandarte que pasa el estandarte.

## Magia (hecho) [01-p94..p102]
engine/magic.js: lanzar (Voluntad→dados, Poder), Resistir (6 natural recupera Voluntad), duraciones, 28 poderes (efectos básicos y canalizados). Pendiente: Línea de Visión real, ajustes de efectos con reglas especiales; Canalizar como Acción Heroica.

## Reglas especiales (parcial) [01-p103..p108]
engine/special.js (m.sr, m.kw): Odio, Traicioneros, Enemigos Ancestrales, Veneno/Bane of Kings, Bane (D3), Golpe Poderoso, Corpulento, Intrépido, Guardaespaldas, Mal Antiguo, Heraldo del Mal, Voluntad del Mal, Terror (+Aura de Desesperación), auras de magia.
Pendiente: Fly, Expert Shot/Rider, Fell Sight, Horse Lord, Master of Battle, Mighty Hero, Monstrous Charge, Mountain/Cave Dweller, Set Ablaze, Shieldwall, Stalk Unseen, Survival Instinct, Swift Movement, Throw Stones, Unyielding Combat Stance, Sworn Protector, Woodland Creature, Blood and Glory, Blades of the Dead (daño al alma), Resistant to Magic (+1 dado), Armas envenenadas a distancia.
Añadido: Muro de Escudos, Tirador Experto, Héroe Poderoso, Sangre y Gloria, Instinto de Supervivencia, Prender Fuego (+Fase Final), Resistente a la Magia. Siguen pendientes: Fly, Expert Rider, Fell Sight, Horse Lord, Master of Battle, Monstrous Charge, Mountain/Cave Dweller, Stalk Unseen, Swift Movement, Throw Stones, Unyielding Combat Stance, Sworn Protector, Woodland Creature, Blades of the Dead, veneno a distancia.
Añadido: Criatura del Bosque, Habitante de Montañas/Cuevas, Movimiento Veloz, Jinete Experto (repetir salto), repeticiones por decisión 'rerollMove'. Pendientes: Fly, Fell Sight, Horse Lord, Master of Battle, Monstrous Charge, Stalk Unseen, Throw Stones, Unyielding, Sworn Protector, Blades of the Dead.
Añadido: Postura de Combate (knockProne), Lanzar Piedras, Señor de Caballos. Pendientes: Fly, Fell Sight, Master of Battle, Monstrous Charge, Stalk Unseen, Sworn Protector, Blades of the Dead.
Añadido: Carga Monstruosa (Ataque extra, derribo por Fuerza menor; Jinete Arrojado). Pendientes: Fly, Fell Sight/Stalk Unseen (requiere LdV real), Master of Battle, Sworn Protector, Blades of the Dead.
Línea de Visión real (engine/los.js): obstáculos, bloques altos, Sigilo, Vista Maligna, Manto de Sombras; usada en disparo, carga y magia. Pendiente: Fly, Master of Battle, Sworn Protector, Blades of the Dead.
Corregido (verificado con imagen p108): Protector Jurado = Valor automático mientras vive el nombrado; Voluntad del Mal = -1 Voluntad al final de la Fase de Combate. Aviso: el volcado de texto de columnas puede mezclar cuerpos de reglas; verificar con imagen. Pendiente: Fly, Master of Battle, Blades of the Dead, Fell Sight en movimiento.
Corregido: Enemigos Ancestrales solo repite 1s (el Valor es Hojas de los Muertos, que además no usa Golpes Especiales). Añadido Maestro de Batalla; Héroe Poderoso exacto. Pendiente reglas especiales: Fly. Siguiente: tambor/Anillo/capa, elevadas p52, Bestias de Guerra p81-82, Partida Igualada p126+, FAQ, reentrenar IA.
Añadido: Volar (12", ignora modelos/terreno, no acaba en bosque). Reglas especiales listas salvo detalles (Fell Sight/Stalk hechos con LdV).
Anillo Único hecho (engine/ring.js): ponerse/quitarlo, invisibilidad (sin ZC, atravesable, no objetivo), Voluntad de Sauron, carga con -1/pulgada, Lucha a la mitad, Jinete Arrojado. Pendiente del Anillo: baja si queda solo, excepción Voluntad del Mal, jerarquía de Anillos, no se aplica a Sauron/Espectros (kw).
Hecho: Tambor de guerra, Capa élfica (opts.cloak). Siguiente: elevadas/puertas p52, Bestias de Guerra p81-82, Partida Igualada p126+, FAQ, reentrenar IA.
Hecho: posiciones elevadas (f.elevated,f.top; caída al perder) y puertas (type 'door') [01-p52]. SUPUESTO documentado: la tirada 'En medio' de una posición elevada usa kind del feature (wall 4+ por defecto) porque el libro no la fija; revisar con FAQ. Pendiente: refuerzo de defensores, Bestias de Guerra p81-82, Partida Igualada p126+, FAQ doc 06, reentrenar IA.
Bestias de Guerra (engine/warbeast.js): Pisotón (impactos, para si no muere, choque 3xF9), Inamovible, Fuerza Irresistible, no retrocede, obstáculos>2". Pendiente: tripulación/howdah completa (conductor, disparar desde ella, ruptura), magia sobre Bestias (Ráfaga: D6 caer), tiro (sin En medio de howdah), Valor automático, Ruptura cuenta doble. Siguiente: Partida Igualada p126+, FAQ doc 06, reentrenar IA.
Bestias: Valor automático (bestia/tripulación inHowdah), Ráfaga no la mueve; tripulación en howdah cae D6. Pendiente menor: disparo desde howdah/En medio, conductor muerto (hecho vía crew[0]). Siguiente: Partida Igualada p126+.
Partida Igualada (engine/matched.js): Tiers/seguidores, límite de arcos, Regla del Uno, líder, Última Resistencia, Ruptura/25%, PV; escenarios hechos: Dominación, A muerte (guía 05). Muerte súbita. Pendientes escenarios (05-p14..p30): Hold Ground, Lords of Battle, Reconnoitre, Clash by Moonlight, Seize the Prize, Contest of Champions, Capture and Control, Heirloom, Fog of War, Storm the Camp, Command the Battlefield, Retrieval, Breakthrough, Destroy the Supplies, Divide & Conquer, Assassination; despliegue, refuerzos, listas de ejército (doc 02), aliados.
Escenarios hechos (guía 05): 1 Dominación, 2 A muerte, 3 Mantener el terreno, 4 Señores de la batalla (Cuenta de Heridas, Tiempo de Héroes pendiente), 5 Reconocimiento (VP; falta mecánica de escapar/refuerzos), 6 Luz de la luna (Oscuridad +1 herir y 12"). Fin tras Ruptura: D6 1-2 (3,4). Pendientes: refuerzos/Maelstrom (tablas de la p14 verificadas en imagen), 7-18, despliegue.
Escenarios 7 (Aferrar el premio), 8 (Contienda de campeones), 9 (Capturar y controlar): VP implementados. Pendiente mecánica del artefacto (excavar 4+, objeto ligero), salida de tablero, despliegue. Siguen 10-18.
Escenarios 10-12 hechos (Reliquia, Niebla de guerra, Asalto al campamento; Valor automático en campamento). Siguen 13-18 (págs 25-30 guía 05) y mecánicas (Maelstrom/Reinforcements tabla verificada p14/p22, excavar reliquia/artefacto, salidas, despliegue).
Escenarios 13-18 hechos (Dominar el campo, Recuperación, Ruptura, Destruir suministros, Divide y vencerás, Asesinato) con test; inflictWound registra S.dealtOn/S.killedBy; preEnd de escenario antes de MG.endPhase. Pendiente: tabla Maelstrom (despliegue por bordes), recoger reliquia/artefacto, salida de tablero, despliegue, FAQ Siege Veteran (solo disparo inicial), listas doc 02, reentrenar IA.
Maelstrom of Battle (Escenario 13) implementado: tabla D6, Poder del capitán, punto de entrada elegido por quien dicta la tabla, sin cargar; reservas cuentan para Ruptura/25%/muerte súbita. Pendiente: reliquia/artefacto (recoger/soltar, excavar), salida de tablero, despliegue por bandas, FAQ asedio, listas doc 02, IA.
Objetos Ligeros [01-p110] (recoger/pasar 1 vez/soltar/matar=toma), excavar artefacto 4+, buscar reliquia (6; último auto), Reliquia de poder (no suelta, D6 1 = Transfix), salida de tablero (artefacto/Recuperación) en engine/objects.js + test/objects.test.js. Pendiente: despliegue por bandas, FAQ asedio, Reconocimiento salida (S.escaped), listas doc 02, IA reentrenar.
Despliegue por bandas (M.deploy: D6, ganador elige zona, alternan, ≤6" del capitán, hook deployPlace/chooseZone) hecho. Pendiente: despliegue distinto en escenarios 5/14/17 (esquinas, líneas), FAQ doc 06 sistemática, listas doc 02, IA.
FAQ doc 06 (faq_items.json, 471 puntos): revisados 1-30 (despliegue wholly within y 6" a la peana, curado cuenta como herido, salida con parte de peana, escapados cuentan, Poder recuperable sobre inicial, Cuenta de Heridas por cualquier baja). Reconocimiento: refuerzos+escape. Refuerzos mueven tras entrar (moveGroup). Pendientes 6-14 (Especiales/Mágia/Banderas, ver faq_items.json status todo), 31-471.
Poderes que faltaban (p98-102): Tremor, Terrifying Aura (3D6 al cargar), Wrath of Bruinen, Enrage Beast, Shatter, Your Staff Is Broken añadidos + test (ahora 33). FAQ: Poder en recuperación de Parálisis. Pendiente de Parálisis: revivir por amigos (p99) y Duelos; FAQ items 2-8,12,14 y 31+.
FAQ 31-37: errata Storm the Camp (capturado al final de la partida), reliquia 3PV solo sin poseedor, Tumbado no destruye suministros, Luz de la luna (iluminados/Morador). 38-60 son de personajes/Hobbit: status army.
FAQ 277-301 (Manual p37-38) revisados: Mujer cuenta como Hombre, no se retrocede fuera del tablero, Tumbado no defiende barrera, refuerzos solo donde quepa toda la banda (+1 si no cabe). Items 38-276 = armies/Hobbit/LotR (status army, se harán con las listas). Siguen 302-471 (Manual).
FAQ 302-365: Acciones Heroicas se declaran antes que reglas de inicio de fase, Marcha no puede cargar en Movimiento ni forzado, arma arrojadiza al cargar (se detiene a 1"), lanza/élfica ajustes. pend: Heroic Combat doble, With Me! reglas, bestias (howdah/líder/Paralizado).
FAQ del Manual 366-471 revisadas: Paralizado/Inmovilizado/Tumbado, Odio no vale contra montura, Carga Monstruosa en difícil, objetos (caen a contacto de peana, solo toma el que mata en contacto), límite de arcos (noBowLimit). Pendientes grandes: Máquinas de asedio/Cargas de demolición (pend-siege), Trabado/Special Strike orden de declaración, items pend (ver faq_items.json), 239 items 'army' van con las listas de ejército.
FAQ: orden de declaración de Golpes Especiales/Escudo (rondas, responde el rival), tirada entre dos Combates Heroicos opuestos, ¡Conmigo! sin Héroe vivo = no mueven. Pendiente items pend restantes (bestias howdah, Marcha+Movimiento, Invisible, etc.) y asedio.

## FAQ lote (estandarte, invisibles, Movimiento/Marcha heroicos, bestias)
- Estandarte pasa al morir/huir a Guerrero amigo en contacto, de pie y no trabado (`passBanner`; `m.noBanner` para Wargs/Arañas) [06-p41].
- Invisible: carga fallida no acaba el movimiento (no repite contra el mismo); no se acaba encima de un invisible en combate; Héroe invisible no llama acciones ni arrastra en Combate Heroico.
- ¡Conmigo!: el segundo Héroe con Movimiento pierde el suyo; Movimiento antes que Marcha a 6"; en rango de ambos hay que seguir en rango de ambos; salir del tablero solo si el Héroe salió.
- Bestias: Compeler no las mueve; no se entra en Howdah enemigo (`WB.canEnterHowdah`). Test: test/faq2.test.js.
- Ordenar/Compeler implementado [01-p98]: mueve hasta la mitad (6" si Vuela), puede cargar sin prueba de Terror, luego no mueve más (`commandMove`, decisión `commandMove` del lanzador). Luz Cegadora ilumina a 12" con LdV (`S.isLit`). Héroe Poderoso con Poder 0. Infundir Miedo/Manto: no afectan a Bestias.
- Pendientes de 'pend': 8,14,33,37 (asedio), 324-327 (Bestias: comandante/líder), 408 (Volar encima de terreno), 417 (Pasos Sigilosos con modelos).
- Howdah: tripulación nunca en combate ni cargable; Comandante Paralizado inmoviliza la Bestia. Quedan 'pend' solo de asedio: 8,14,33,37.

## Máquinas de asedio y Cargas de demolición (engine/siege.js, test/siege.test.js)
- Máquina: `m.siege={large,str,range,volley,hp,family,area}`; tripulación `c.siegeOf`; dispara si ≥2 (1 si pequeña) tripulantes a pie, en contacto, de pie, sin trabar y que no se hayan movido; tabla de Dispersión con elecciones del rival (`scatterWide`/`scatterSlight`), In The Way (no con Volea; el Howdah siempre), blanco de campo Tumbado/muerto, D10 o 10+ Heridas = mitad, un solo Destino; Buenos no disparan a combates ni si el Área daña a amigos; mover con 3/2 modelos; inutilizar por contacto o 0 Heridas; sin ZC, nunca Tumbada, no cuenta en el Punto de Ruptura.
- Carga: modelo inerte D7/3 Heridas; Dud +1 acumulado, D6 único a todos a 2" del borde, Destino por Herida, Titánica 2D6; antorcha (Valor) o Detonación Desesperada (6); herida: 6 detona (4+ si otra carga); inutilizar por contacto en la Fase de Lucha; Pasos Sigilosos las cuenta como terreno.
- SUPUESTOS/PENDIENTE: llevar la carga como Objeto Pesado (recoger/soltar/dos portadores de bomba) no está; puertas/murallas como blanco de asedio no tienen Heridas en el motor; despliegue de la máquina a 6" del borde y Maelstrom con máquinas no hecho; Capitán Ingeniero y Cabezas Cortadas (447/446) van con las listas de ejército; reglas de área de cada máquina (`siege.area`) con las listas.
- FAQ pend restantes: 33 (líder con máquina en Contest of Champions), 37 (Veterano de asedio asesino: solo cuenta el disparo inicial).

## Listas de ejército (doc 02) — método y estado
- Las páginas de /home/claude/rulesapp/out/img/02/NNN.jpg se leen bien a ojo; el OCR de los números de perfil NO es fiable.
- Pipeline: `/home/claude/armies/ocr1.py` (OCR TSV por página a 2x, ya hecho en armies/tsv/), `crops.py A B N` genera hojas `sheets_AAA_KK.png` con N perfiles (título + fila Mv F S D A W C M W F) por hoja. Se transcribe cada hoja a `data/armies_stats.jsonl` (campos page,name,pts,kw,Mv,F,S,D,A,W,C,M,Wi,Fa). Detecta ~265 perfiles; los que no tienen 'POINTS' en el título (monturas, tropas en tabla) hay que revisarlos por página.
- Hecho: páginas 13-21 (13 perfiles). Siguiente: `python3 -I crops.py 22 40 6` etc. Luego equipo/reglas especiales de cada perfil (texto OCR de la página, que sí es fiable) y asignación a `m.sr` del motor.
- Hecho hasta p30 (sheets_022_01). Aviso: huecos de cobertura (p26 Hobbit Militia, etc.): revisar luego contra el texto OCR.
- Hecho hasta p38 (incl.). crops.py ahora recorta 175px bajo el título; las páginas con texto narrativo entre título y fila de perfil ya salen completas. Siguiente: python3 -I crops.py 39 60 5 (hojas sheets_039_NN.png).
- Hecho hasta p43 (sheets_038_01). Siguiente hoja: sheets_038_02.png.
- Hecho hasta p46 (sheets_038_02). Siguiente: sheets_038_03.png.
- Hecho hasta p48 (sheets_038_03). Máquinas de asedio van a data/armies_siege.jsonl. Siguiente: sheets_038_04.png.
- Hecho hasta p52 (sheets_038_04). Siguiente: sheets_038_05.png. Nota: la Trebuchet tiene alcance mínimo 12"-96" (el motor solo tiene range máx.: añadir min al implementar listas).
- Hecho hasta p55 (sheets_038_05). Siguiente: sheets_038_06.png y luego crops.py 61 90.
- Hecho hasta p59 (sheets_038_06 completa). Generadas hojas sheets_061_NN.png (págs 61-90). Falta pts del King of the Dead (p57) y revisar págs 56-60 por huecos.
- Hecho hasta p63 (sheets_061_00). Siguiente: sheets_061_01.png.
- Hecho hasta p68 (sheets_061_01). Siguiente: sheets_061_02.png.
- Hecho hasta p70 (sheets_061_02). Siguiente: sheets_061_03.png.
- Hecho hasta p73 (sheets_061_03). Siguiente: sheets_061_04.png.
- Hecho hasta p78 (sheets_061_04). Siguiente: sheets_061_05.png.
- Hecho hasta p82 (sheets_061_05). Siguiente: sheets_061_06.png.
- Hecho hasta p87 (sheets_061_06; Gildor Mv leído 8" con posible asterisco: verificar). Siguiente: sheets_061_07.png y crops.py 91+.
- Hecho hasta p90 (sheets_061 completa). Siguiente: python3 -I crops.py 91 125 5 (generar) y transcribir.
- Hecho hasta p93 (sheets_091_00). Siguiente: sheets_091_01.png.
- Hecho hasta p101 (sheets_091_01). Pendiente verificar nombre/pts del Ent p96. Siguiente: sheets_091_02.png.
- Hecho hasta p105 (sheets_091_02). Siguiente: sheets_091_03.png.
- Hecho hasta p108 (sheets_091_03; Vault Warden Team: falta la ficha Foe Spear, p109). Siguiente: sheets_091_04.png.
- Hecho hasta p119 (sheets_091_04). Verificar Murin/Drar (shields cortados), Tom Bombadil (stats '?' = especial). Siguiente: sheets_091_05.png.
- Hecho hasta p121 (sheets_091_05). Siguiente: sheets_091_06.png.
- Hecho hasta p124 (sheets_091_06). Siguiente: sheets_091_07.png (si existe) y crops.py 126 160 5.
- Hecho hasta p125 (sheets_091 completa; 143 perfiles). Siguiente: cd /home/claude/armies && python3 -I crops.py 126 160 5 y transcribir sheets_126_NN.png.
- Hecho hasta p127 (sheets_126_00). Siguiente: sheets_126_01.png.
- Hecho hasta p132 (sheets_126_01). OJO: falta p128 (revisar huecos) y Gulavhar W/C = '*' (variable). Siguiente: sheets_126_02.png.
- Hecho hasta p135 (sheets_126_02). Siguiente: sheets_126_03.png.
- Hecho hasta p141 (sheets_126_03). Siguiente: sheets_126_04.png.
- Hecho hasta p146 (sheets_126_04). Siguiente: sheets_126_05.png.
- Hecho hasta p149 (sheets_126_05). Siguiente: sheets_126_06.png.
- Hecho hasta p152 (sheets_126_06). Pendiente: Great Beast of Gorgoroth (p150, 150 pts, bestia de guerra: leer la página entera). Siguiente: sheets_126_07.png.
- Hecho hasta p159 (sheets_126_07). Siguiente: sheets_126_08.png y luego crops.py 161 200.
- Hecho hasta p160 (sheets_126 completa; 181 perfiles). Siguiente: sheets_161_NN.png (págs 161-200) ya generadas.
- Hecho hasta p164 (sheets_161_00). Siguiente: sheets_161_01.png.
- Hecho hasta p168 (sheets_161_01; Warg Marauder: falta el perfil del Warg). Siguiente: sheets_161_02.png.
- Hecho hasta p173 (sheets_161_02). Siguiente: sheets_161_03.png.
- Hecho hasta p176 (sheets_161_03; Gildor 8" y Mauhur 8" confirmados). Siguiente: sheets_161_04.png.
- Hecho hasta p179 (sheets_161_04). Siguiente: sheets_161_05.png.
- Hecho hasta p181 (sheets_161_05). Siguiente: sheets_161_06.png.
- Hecho hasta p187 (sheets_161_06). PENDIENTE: Amdur (p185/186), Black Dragon/Dragon Knight p186, ballista crew p183. Siguiente: sheets_161_07.png.
- Hecho Amdur y Dragon Knight. Siguiente: sheets_161_07.png (y quedan ballista crew p183).
- Hecho hasta p191 (sheets_161_07). Siguiente: sheets_161_08.png.
- Hecho hasta p195 (sheets_161_08; Charioteer p193 verificar carro). Siguiente: sheets_161_09.png.
- Hecho hasta p198 (sheets_161_09; falta Mumak de Harad: bestia p198 y puntos 275, verificar). Siguiente: sheets_161_10.png.
- Hecho hasta p200 (sheets_161_10). Mumak de Harad añadido (howdah D9 W5, cap 12). Siguiente: sheets_201_00.png.
- Hecho hasta p205 (sheets_201_00). Siguiente: sheets_201_01.png.
- Hecho hasta p209 (sheets_201_01). Siguiente: sheets_201_02.png.
- Hecho hasta p211 (sheets_201_02). Siguiente: sheets_201_03.png.
- Hecho hasta p214 (sheets_201_03; p229 escenario Helm's Deep, p241 alianzas: no son perfiles). Siguiente: sheets_201_04.png.
- FASE PERFILES (doc 02) TERMINADA hasta p248: 275 perfiles en armies_stats.jsonl. Siguiente fase: revisar huecos (lista en sección 5: Hobbit Militia p26, p50-60, p128, King of the Dead pts, Ent p96, Gran Bestia de Gorgoroth p150, Warg Marauder, etc.) con búsqueda de "POINTS" en OCR de páginas sin perfil, y luego equipo/opciones/reglas especiales por perfil.
- Huecos cerrados: Hobbit Militia, Serpent Rider, Half Troll, War Camel. Quedan: Great Beast of Gorgoroth p150, Warg p123-124, King of the Dead pts, Ent p96. Siguiente: ver páginas 150, 96, 57, 124.
- Cerrados: King of the Dead 100pts, Ent 120pts, Great Beast p150 (F 4/6+ por verificar con zoom). Quedan: Warg Marauder warg, Vault Warden spear p109, Tom Bombadil, Múrin/Drár. Luego: fase equipo/opciones/reglas especiales.
- Great Beast p150 verificado (F 4/4+, A3 W5 C2; comandante A2 W2 C4).
- Perfiles doc 02: Warg Marauder warg añadido (10" 3/5+ 4 4 1 1 2); Murin/Drar/Tom verificados (Tom: Wi 15, resto '?' por reglas propias). Falta solo Vault Warden p109. FASE SIGUIENTE: equipo/opciones/reglas especiales por perfil (data/armies_rules.jsonl).
- Dwarf Ballista p109 añadida (small, crew 2 Dwarf Warriors D6 con heavy armour+axe). Perfiles doc 02 COMPLETOS salvo verificación puntual. Siguiente: data/armies_rules.jsonl (equipo/opciones/reglas especiales).
- armies_rules_raw.jsonl generado (texto OCR por página con secciones WARGEAR/OPTIONS/SPECIAL RULES/HEROIC ACTIONS). Siguiente: estructurar a armies_rules.jsonl por perfil (empezar p12-60), mapeando a m.sr.
- armies_rules.jsonl (1ª pasada automática, 159 páginas): wargear, opciones con puntos, reglas especiales listadas, acciones heroicas. El OCR es ruidoso (p.ej. opciones fusionadas con acciones heroicas en p22): NO es fiable aún; hay que verificar visualmente página a página (imágenes /home/claude/rulesapp/out/img/02/NNN.jpg) y corregir, empezando por p12. Después mapear a m.sr / m.weapon del motor y construir el cargador de ejércitos.
- Verificada visualmente p13 (Frodo, Sam) en armies_rules.jsonl (campo per_profile, verified:true). Siguiente: p14,15,16...
- Verificada p14 (Merry, Pippin). Helper data/setrules.py: setp(page,{perfil:{wargear,heroic,options,sr,abilities}}). Siguiente: p15 Gandalf el Gris.
- Verificada p15 (Gandalf el Gris; Cart mount 8" 0/3/5/0/3/3). Siguiente: p16.
- Verificada p16 (Aragorn Strider, Boromir). Siguiente: p17.
- Verificada p17 (Legolas, Gimli). Siguiente: p18.
- Verificada p18 (Bill the Pony). Siguiente: p19.
- Verificada p19 (Smeagol). Siguiente: p20.
- p20 (The Shire: composición y bonus) en data/armies_lists.jsonl (nuevo: composición+bonus por ejército; ojo: Gandalf p11 en la numeración impresa, imagen 15). Siguiente: p21.
- Verificada p21 (Frodo 9 dedos, Sam el Bravo). Siguiente: p22.
- Verificada p22 (Merry y Pippin capitanes). Siguiente: p23.
- Verificada p23 (Paladin, Maggot, perros: 8" 3/4+ 3 3 1 1 3). Siguiente: p24.
- Verificada p24 (Lobelia, Fredegar). Siguiente: p25.
- Verificada p25 (Bilbo, Bandobras: Cavalry). Siguiente: p26 (Militia, Archers, Shirriffs).
- Verificadas p26 (Militia 4pts, Archer 5pts) y p27 (Shirriff 5pts añadido a stats: 4" 3/3+ 2 3 1 1 3). Fin de The Shire (p13-27). OJO: Dunedain 'p27 impresa' = imagen 28: comprobar. Siguiente: p28.
- p28 (The Rangers: composición y bonus) en armies_lists.jsonl. Siguiente: p29.
- Verificada p29 (Arathorn, Halbarad). Siguiente: p30.
- Verificada p30 (Ranger of the North, Independent Hero 30pts). Siguiente: p31.
- Verificada p31 (Dunedain 25pts, 6" 4/3+ 4 4 1 1 4, M/W/F 1/1/1). Fin The Rangers. Siguiente: p32 (Minas Tirith?).
- p32 (Numenor: composición y bonus +1 Courage a modelos Numenor) en armies_lists.jsonl. Siguiente: p33 (Elendil, Isildur...).
- Verificada p33 (Elendil). Siguiente: p34.
- Verificada p34 (Isildur, Captain of Numenor). Siguiente: p35.
- Verificada p35 (Warrior of Numenor). Fin Numenor. Siguiente: p36 (Minas Tirith: composición).
- p36 (Minas Tirith: composición, bonus +1 Courage a Gondor) en armies_lists.jsonl. Siguiente: p37 (Aragorn Elessar, Gandalf White).
- Verificada p37 (Aragorn Elessar; Gandalf el Blanco en p38). Siguiente: p38.
- Verificada p38 (Gandalf el Blanco; Shadowfax mount 12" 0/4/5/0/1/5). Siguiente: p39.
- Verificada p39 (Denethor, Pippin guardia). Siguiente: p40.
- Verificada p40 (Boromir capitán Torre Blanca). Siguiente: p41.
- Verificada p41 (Faramir, Beregond). Siguiente: p42.
- Verificada p42 (Madril, Damrod). Siguiente: p43.
- Verificada p43 (Cirion, Knight of the White Tower). Siguiente: p44.
- Verificada p44 (King of Men, Captain of Minas Tirith). Siguiente: p45.
- Verificada p45 (Warrior y Knight of Minas Tirith). Siguiente: p46.
- Verificada p46 (Ranger of Gondor, Citadel Guard). Siguiente: p47.
- Verificada p47 (Guard of Fountain Court, Osgiliath Veteran). Siguiente: p48 (Trebuchet, Bolt Thrower).
- Verificadas p48-49 (Trebuchet, Bolt Thrower: opciones y reglas en armies_siege.jsonl). Siguiente: p50.
- Verificadas p50 (composición Fiefdoms -> armies_lists), p51 (Imrahil, Forlong). Siguiente: p52.
- Verificadas p52 (Angbor, Duinhir), p53 (Captain y Knight of Dol Amroth). Siguiente: p54.
- Verificadas p54 (Man-at-Arms, Axeman), p55 (Clansmen, Blackroot Archer). Siguiente: p56.
- Verificadas p56 (composición Dead of Dunharrow -> armies_lists), p57 (King of the Dead). Siguiente: p58.
- Verificadas p58 (Warrior of the Dead), p59 (Riders of the Dead). Fin sección Dead of Dunharrow. Siguiente: p60.
- Verificadas p60 (composición Arnor -> armies_lists), p61 (Arvedui, Malbeth). Siguiente: p62.
- Verificadas p62 (Captain, Warrior of Arnor), p63 (Ranger of Arnor). Fin Arnor. Siguiente: p64.
- Verificadas p64 (composición Rohan), p65 (Théoden; faltaba en stats, añadido). Nota: p74,76 sin stats, revisar al llegar. Siguiente: p66.
- Verificadas p66 (Théodred, Éomer), p67 (Éowyn, Merry). Siguiente: p68.
- Verificadas p68 (Erkenbrand, Gamling), p69 (Háma, Grimbold). Siguiente: p70.
- Verificadas p70 (Eorl, King's Huntsman), p71 (Captain, Warrior of Rohan). Siguiente: p72.
- Verificadas p72 (Rider, Royal Guard), p73 (Outrider, Son of Eorl). Siguiente: p74 (sin stats, revisar).
- Verificadas p74 (composición Wildmen of Drúadan), p75 (Ghân-buri-Ghân, Woses). Siguiente: p76 (sin stats, revisar).
- Verificadas p76 (composición Rivendell), p77 (Gil-galad). Siguiente: p78.
- Verificadas p78 (Elrond), p79 (Glorfindel). Siguiente: p80.
- Verificadas p80 (Erestor [faltaba en stats, añadido], Arwen), p81 (Elladan & Elrohir). Siguiente: p82.
- Verificadas p82 (Lindir, Círdan), p83 (Gildor, High Elf Captain [faltaba en stats, añadido]). Siguiente: p84.
- Verificadas p84 (Stormcaller, High Elf Warrior), p85 (Rivendell Knight). Fin Rivendell. Siguiente: p86 (sin stats, revisar).
- Verificadas p86 (composición Lothlórien), p87 (Galadriel). Siguiente: p88 (Rúmil...).
- Verificadas p88 (Celeborn [faltaba en stats, añadido], Rúmil), p89 (Haldir, Galadhrim Captain). Siguiente: p90.
- Verificadas p90 (Wood Elf Captain, Galadhrim Stormcaller), p91 (Galadhrim Warrior, Knight). Siguiente: p92.
- Verificadas p92 (Guard of Galadhrim Court, Wood Elf Warrior), p93 (Wood Elf Sentinel con canciones). Fin Lothlórien. Siguiente: p94 (sin stats, revisar).
- Verificadas p94 (composición Fangorn), p95 (Treebeard). Siguiente: p96 (Ent).
- Verificada p96 (Ent; p97 es foto). Siguiente: p98.
- Verificadas p98 (composición Misty Mountains), p99 (Gwaihir, Great Eagle). Siguiente: p100.
- Verificadas p100 (composición Khazad-dûm), p101 (Durin). Siguiente: p102.
- Verificadas p102 (Mardin añadido a stats; Flói), p103 (Balin). Siguiente: p104.
- Verificadas p104 (Dwarf King, Captain), p105 (King's Champion + Heralds). Siguiente: p106.
- Verificadas p106 (Shieldbearer añadido a stats; Dwarf Warrior corregido: sin escudo base, opciones war horn/banner), p107 (Khazâd Guard, Iron Guard). Siguiente: p108.
- Verificadas p108 (Dwarf Ranger, Vault Warden Team: añadido perfil Foe Spear a stats), p109 (Ballista ya en siege.jsonl; Nota: texto de tripulación dice 'heavy armour' pero perfil y D6 indican Dwarf armour -> se usa la línea Wargear, D6). Siguiente: p110.
- Verificadas p110 (composición Wanderers in the Wild, sin bonus), p111 (Múrin & Drár con alianzas). Siguiente: p112.
- Verificadas p112 (Tom Bombadil), p113 (Goldberry añadida a stats; stats '?', Will 10). Siguiente: p114.
- p114-115: portada Forces of Evil, sin reglas. Siguiente: p116.
- Verificadas p116 (composición Barad-dûr + bonus), p117 (Sauron). Siguiente: p118.
- Verificadas p118 (Witch-king: variables 70-150, M0-3/W10-20/F0-3), p119 (Ringwraith 55-110, M0-2/W7-14/F0-2). Siguiente: p120.
- Verificadas p120 (Shelob, Orc Captain), p121 (Orc Shaman, Orc Taskmaster). Siguiente: p122.
- Verificadas p122 (Orc Drummer, Black Númenórean Marshal), p123 (Mordor Troll Chieftain, Orc Warrior). Siguiente: p124.
- Verificadas p124 (Orc Tracker opción Warg 7 pts, Warg Rider), p125 (Black Númenórean, Morgul Knight). Siguiente: p126.
- Verificadas p126 (Mordor Troll; Mordor Siege Bow en siege.jsonl con opciones/reglas), p127 (Mordor War Catapult, siege.jsonl completado). Siguiente: p128 (comprobar composición/perfiles).
- Verificadas p128 (composición Angmar + bonus), p129 (The Tainted). Siguiente: p130.
- Verificadas p130 (Dwimmerlaik), p131 (Gûlavhar A*/C* = Heridas; Buhrdûr). Siguiente: p132.
- Verificadas p132 (Shade añadido a stats; Barrow-wight), p133 (Angmar Orc Captain, Shaman). Siguiente: p134.
- Verificadas p134 (Wild Warg Chieftain, Angmar Orc Warrior), p135 (Angmar Warg Riders, Cave Troll). Siguiente: p136.
- Verificadas p136 (Dead Marsh Spectre), p137 (Wild Warg). Siguiente: p138 (probable fin de Angmar / nueva lista).
- Verificadas p138 (composición Mordor + bonus), p139 (Khamûl). Siguiente: p140.
- Verificadas p140 (The Dark Marshal añadido a stats y rules), p141 (Shadow Lord). Siguiente: p142.
- Verificadas p142 (The Undying añadido a stats y rules), p143 (Knight of Umbar). Siguiente: p144.
- Verificadas p144 (The Betrayer añadido a stats y rules; keyword Haradrim), p145 (Gothmog, Mouth of Sauron). Siguiente: p146.
- Verificadas p146 (Shagrat, Gorbag), p147 (Grishnákh, Kardûsh). Siguiente: p148.
- Verificadas p148 (Morannon Orc Captain, Captain of the Black Guard), p149 (Black Guard Drummer, Mordor Uruk-hai Captain). Siguiente: p150.
- Verificadas p150 (Gran Bestia de Gorgoroth, howdah D8 W4 cap. 9), p151 (Morgul Stalker, Morannon Orc). Siguiente: p152.
- Verificadas p152 (Black Guard of Barad-dur banner 25; Mordor Uruk-hai opciones), p153 (Fell Beast añadido: Mv3 F5/3+ S6 D6 A2 W3 C3, Feral). Siguiente: p154.
- Verificadas p154 (composición Moria + bonus), p155 (Balrog añadido). Siguiente: p156.
- Verificadas p156 (Durbûrz, Gróblog), p157 (Drûzhag). Siguiente: p158.
- Verificadas p158 (Ashrâk añadido), p159 (Moria Goblin Captain, Shaman). Siguiente: p160.
- Verificadas p160 (Moria Blackshield Captain, Shaman), p161 (Dragon: 4 opciones a 50, máx. 2). Siguiente: p162.
- Verificadas p162 (Cave Drake), p163 (Watcher in the Water). Siguiente: p164.
- Verificadas p164 (Moria Goblin Warrior, Blackshield), p165 (Goblin Drum 75 pts por 2 Drummers+Drum; D10 W3, objeto pesado). Siguiente: p166.
- Verificadas p166 (Blackshield Drummers: tambor con 12"), p167 (Goblin Prowler, Bat Swarm). Siguiente: p168.
- Verificadas p168 (Warg Marauder: 3 goblins, On the Hunt, Lethal Union), p169 (Dweller in the Dark). Siguiente: p170.
- Verificadas p170 (composición Isengard + bonus), p171 (Saruman). Siguiente: p172.
- Verificadas p172 (Gríma), p173 (Lurtz, Uglúk). Siguiente: p174.
- Verificadas p174 (Sharku añadido, Vraskû), p175 (Mauhúr, Thrydan). Siguiente: p176.
- Verificadas p176 (Uruk-hai Captain, Scout Captain), p177 (Uruk-hai Shaman, Drummer). Siguiente: p178.
- Verificadas p178 (Dunlending Chieftain, Uruk-hai Scout), p179 (Uruk-hai Warrior, Isengard Troll). Siguiente: p180.
- Verificadas p180 (Berserker, Feral Uruk-hai), p181 (Dunlending Warrior, Wild Man). Siguiente: p182.
- Verificadas p182 (Demolition Team + tabla de detonación), p183 (Isengard Assault Ballista, tripulación completa; cierra hueco). Siguiente: p184.
- Verificadas p184 (composición Easterlings + bonus), p185 (Amdûr). PENDIENTE: reglas de ejército Blood and Glory, Unyielding Combat Stance, Phalanx (p188 img), Gleaming Horde (p189 img). Siguiente: p186.
- Verificadas p186 (Dragon Knight), p187 (Easterling Captain, War Priest). Siguiente: p188.
- Verificadas p188 (Easterling Warrior, Phalanx), p189 (Kataphrakts, The Gleaming Horde). PENDIENTE: Blood and Glory y Unyielding Combat Stance (no definidas en estas páginas; buscar en Rules Manual/FAQ). Siguiente: p190.
- Verificadas p190 (composición Variags of Khand + bonus), p191 (Khandish King, Chieftain). Siguiente: p192.
- Verificadas p192 (Khandish Warrior, Horseman), p193 (Charioteer + Chariot Mv10 D7 W3, movimiento de carro). Siguiente: p194.
- Verificadas p194 (composición Serpent Horde + bonus), p195 (Suladân, Haradrim King). Siguiente: p196.
- Verificadas p196 (Golden King de Abrakhân), p197 (Hâsharin, Haradrim Chieftain). Siguiente: p198.
- Verificadas p198-199 (War Mûmak de Harad: comandante, Mahûd Beastmaster añadido, 7 opciones con efectos, Awesome Presence). Siguiente: p200.
- Verificadas p200 (Haradrim Taskmaster, Warrior), p201 (Raider, Serpent Guard). Siguiente: p202.
- Verificadas p202 (Serpent Rider: corregido F 4/4+; Watcher of Kârna), p203 (Abrakhân Merchant Guard). Siguiente: p204.
- Verificadas p204 (composición Far Harad + bonus Warrior Pride), p205 (Mahûd King, Tribesmaster; opciones corregidas). Siguiente: p206.
- Verificadas p206 (War Mûmak de Far Harad: añadida bestia 300 pts; Mahûd Warrior corregido), p207 (Mahûd Raider, Half Troll, War Camel/Impaler), p208 (composición Corsairs of Umbar + bonus). Siguiente: p209.
- Verificadas p209 (Dalamyr, Corsair Captain), p210 (Bo'sun, Corsair of Umbar). Siguiente: p211.
- Verificadas p211 (Corsair Reaver con Mindless Killers, Arbalester con Pavise), p212 (composición Sharkey's Rogues + bonus). Siguiente: p213.
- Verificadas p213 (Sharkey, Worm), p214 (Ruffian). Siguiente: p215.
- p215 (foto) y p216 (portada Scenarios): sin reglas. FIN de la sección de ejércitos (verificada p150-214). Siguiente: escenarios doc 02 p217+ (revisar si hay data de escenarios) y corregir nota '275 perfiles'.
- CORRECCIÓN: p215-216 eran solo foto/portada; desde p217 vienen escenarios (data/scenarios.jsonl). Guardado p218-219 La Última Alianza. Siguiente: p220.
- Guardado p220-221 La Caída de Khazad-dûm. Siguiente: p222.
- Guardado p222-223 La Caída de Arnor. Siguiente: p224.
- Guardado p224-225 Emboscada en Amon Hen (usa reglas de Heavy Object y Paralyse; Sam despliega a ≥12" de la Compañía). Siguiente: p226.
- Guardado p226-227 Emboscada en Ithilien (disparo gratis previo a la 1ª Prioridad; Stalk Unseen). Siguiente: p228.
- Guardado p228-229 La brecha del Abismo de Helm (tablero 2'x2', PV a 10 turnos; Evil refuerzos D6+2; 'Prince of Mirkwood'). Siguiente: p230.
- Guardado p230-231 La última marcha de los Ents (presa D10 5 Heridas, solo en combate; 'Bring them down!'). Siguiente: p232.
- Guardado p232-233 Sendas de los Drúedain. Pendiente anotar: lista de Morannon Orcs impresa '36: 8 con escudo, 8 con lanza y escudo' (suma 16, resto sin equipo adicional presumible; documentado como asunción). Siguiente: p234.
- Guardado p234-235 Los Barcos Negros. DISCREPANCIA del libro: barcos tocan borde este y se mueven 'hacia el borde este' pero escapan por el borde OESTE; registrado tal cual; comprobar en FAQ (doc 06) y errata. Siguiente: p236.
- Guardado p236-237 Batalla de los Campos del Pelennor (8'x6', 5 objetivos, refuerzos T1 Minas Tirith / T5 Harad / T7 Witch-king; 'Mahûd Beastmaster Chieftain' listado como líder). Siguiente: p238.
- Guardado p238-239 La Batalla de Bywater. Siguiente: p240.
- p238-239 fue el último escenario (fin de escenarios). p240-241 (Aliados: líder, bonus, niveles Histórico/Conveniente/Imposible, >2 aliados, límite de arcos por contingente) guardados en data/alliances.json. Siguiente: p242+ (matriz de alianzas Bien/Mal).
- Matrices de alianzas p242 (Bien 25 ejércitos) y p243 (Mal 18) guardadas en data/alliances.json (lectura por color de píxel, simétricas). Celda dudosa: Fellowship–Thorin's Company (leída Conveniente). Falta: verificar celdas vs lista de aliados históricos de cada ejército (docs 02/05/06) y p244+ (qué sigue tras la matriz).
- p244 (cita final) y p245 (en blanco): FIN del doc 02 (libro de ejércitos): ejércitos p150-214, escenarios 218-239, aliados 240-243. FASE 1 de datos (doc 02) completa. Siguiente FASE 2: army loader (data/*.jsonl → unidades del motor: m.sr, wargear, warBeast, siege; validación de composición/bonus/aliados) en engine/armies.js + test/armies.test.js.
- FASE 2 inicio: data/build_catalog.py → data/catalog.json (275 perfiles; P{Mv,F,Sh,S,D,A,W,C,M,Wi,Fa}, tier por keyword Legend1/Valour2/Fortitude3/Minor4/Independent5, reglas verificadas). Sin reglas aún: crew Dwarf Ballista (p109, va en siege), Goldberry p113, Mahûd Beastmaster alt (p199). Stats variables '?'/'*' (Tom, Goldberry, Gûlavhar) = 0 provisional, tratar con regla propia. Siguiente: engine/armies.js (mapear sr/abilities a m.sr, opciones→wargear/puntos).
- engine/armies.js creado (find/srMap/build/armyList/allianceLevel/forceLevel/keepsBonus/impossibleAllies) + test/armies.test.js OK; todos los tests previos pasan. Siguiente: opciones/puntos → equipo (wargear.js), composición de warbands por lista (armies_lists), restricciones, Bonus de ejército implementados como reglas del motor.
- Monturas comunes [01-p61] en engine/armies.js (Horse 10" F3/6+ S3 D4 A0 W1 C3; Armoured D5; Pony 8" F2 S2 D3 W1 C2 con regla Poni; Warg y Fell Warg 10" F3 S4 D4 A1 W1 C2). AVISO: test/cavalry.test.js usa un HORSE con F2 C0 (valores propios de prueba, no los del libro): revisar al integrar. Siguiente: clasificador de opciones (shield/armour/mount/bow/banner/cloak...) + puntos.
- armies.js: classifyOption + applyOptions (escudo +1D, armaduras [01-p92], monturas, proyectiles, capa élfica→Stalk Unseen, estandarte/cuerno/tambor, armas) con puntos; swaps y opciones nombradas quedan en named/pending para mapeo específico. Tests OK. Siguiente: swaps (sustituir arma), opciones nombradas (reglas por nombre), composición de warbands y Bonus de ejército.
- armies.js: alignmentOf + validateForce (mismo alineamiento, ≥1 Héroe por contingente aliado, Límite de arcos por contingente [02-p241], nivel de alianza, conserva Bonus, candidatos a líder por Tier más alto, aliados imposibles). Test OK. Siguiente: swaps y opciones nombradas, Bonus de ejército como reglas del motor (armies_lists.bonus es texto en parte de las listas).
- Añadida lista The Fellowship (p12, bonus 'You have my Sword'). HALLAZGO: las listas que faltan en la matriz (Lake-town, Thror, Erebor Reclaimed, Garrison of Dale, Halls of Thranduil, Iron Hills, Radagast's Alliance, Survivors of Lake-town, Thorin's Company, White Council; Azog's Hunters/Legion, Dark Denizens of Mirkwood, Dark Powers of Dol Guldur, Desolator of the North, Goblin-town, The Trolls) NO están en el doc 02: son del Hobbit (docs 10-17, 'Armies of The Hobbit'), pendientes de digitalizar como FASE 1b. 'Wanderers in the Wild' (p110) no figura en la matriz: revisar. Normalización de nombres sin acentos en armies.js.
- armies.js: BONUS (Bonus de ejército): 'build' (se aplica al montar la fuerza: Shire/Rangers/Numenor/Minas Tirith/Dunharrow/Wildmen/Lorien/Fangorn/Isengard/Corsairs) ya implementado y con test; 'hook' (condicionales en partida) PENDIENTES de cablear en game.js, cada uno con test: rangersStandFast, captainlessWarband8/9to12/10to12, arnorProtectKing, rohanChargeStrength, noStalkUnseenAgainst, rivendellRerollShots, entsImmuneMovementPowers, eagleChargeStrength, khazadReroll1ToWound, moriaTrappedFight, isengardBroken66, easterlingBrokenCourage/easterlingRerollEnd, khandBowLimitExempt, serpentBows50/serpentPoisonedWeapons, mahudPride, sharkeyStandFastBoard, fellowshipFearlessFrodo/NeverBroken, sauronWarband24/baradDurNeverBroken, angmarTerrorNearSpirit, mordorMoreModels, fiefdomsStarAbilities. Falta bonus de Wanderers (no tiene) y Hobbit (docs 10-17).
- Hooks cableados (engine/armybonus.js + game.js strikeAttack; test/armybonus.test.js): rohanChargeStrength, eagleChargeStrength, khazadReroll1ToWound. Moria (+1F vs Trapped) pospuesto: 'Trapped' se calcula tras el Duelo en game.js; requiere estado persistente. Siguiente: arnorProtectKing, rivendellRerollShots, mahudPride, isengardBroken66, mordorMoreModels, easterling*, fellowship*, baradDur*.
- Hooks cableados: arnorProtectKing (Valor auto a 6" de Arvedui), mahudPride, rivendellRerollShots (decisión 'armyReroll' vía S.decide), brokenOverride: isengardBroken66, fellowshipNeverBroken (Frodo vivo), baradDurNeverBroken (Sauron ≥3 Heridas; muerto=Roto). Necesitan activate(S,side,army,hooks,solo=true) con 'solo' = fuerza de un solo ejército. Pendientes: mordorMoreModels, easterling*, angmarTerrorNearSpirit, noStalkUnseenAgainst, entsImmuneMovementPowers, rangersStandFast, captainless*, khandBowLimitExempt, serpent*, sauronWarband24, sharkeyStandFastBoard, fiefdoms, moria.
- Hooks cableados: mordorMoreModels (+1 Valor y repetir 1s al Herir con más modelos), easterlingBrokenCourage (+1 Valor con fuerza Rota), angmarTerrorNearSpirit (Terror a 3" de Héroe Espíritu), noStalkUnseenAgainst (Drúadan). Pendientes: easterlingRerollEnd (dado de fin de escenario), entsImmuneMovementPowers, rangersStandFast, captainlessWarband*, khandBowLimitExempt, serpentBows50/serpentPoisonedWeapons, sauronWarband24, sharkeyStandFastBoard, fiefdomsStarAbilities, moria (Atrapado persistente).
- Validación de fuerza (matched.validate opts + armies.validateOpts): captainlessWarband8 (Dead, ≥8 modelos), 9to12 (Drúadan), 10to12 (Sharkey, solo fuerza Sharkey, Rufianes), khandBowLimitExempt (Jinetes y Aurigas Khandish), serpentBows50 (50%). SUPUESTO documentado: en bandas sin capitán no hay tope de seguidores por Tier (el libro no lo da; solo hay mínimo/rango de tamaño). Pendientes: serpentPoisonedWeapons, sauronWarband24, entsImmuneMovementPowers, rangersStandFast, sharkeyStandFastBoard, easterlingRerollEnd, fiefdomsStarAbilities, moria.
- Cableados: entsImmuneMovementPowers (magic.effect filtra Ents: inmunes a Inmovilizar, Compeler, Paralizar, Vendaval, Infundir Miedo, Nature's Wrath, Wrath of Bruinen; Ráfaga Hechicera solo el impacto), serpentPoisonedWeapons (flags poisonedMelee/poisonedMissile en Haradrim Warrior/Raider; shoot repite 1s al herir, también Cerbatana [01-p107]; el flag poisoned de la tabla ya no es letra muerta), sauronWarband24 (ASUNCIÓN: 24 seguidores). Pendientes: rangersStandFast, sharkeyStandFastBoard, easterlingRerollEnd, fiefdomsStarAbilities, moria.
- Aguantad firmes reescrito (armybonus.standFast + game.brokenTests): exige Héroe VISIBLE (hasLOS) que ya pasó [01-p56]; rangos por Héroe (12" Imrahil, Arvedui, Gil-galad, Celeborn, Durbûrz, Saruman, Thrydan, Suladân, Théoden); restricciones (Rey de los Muertos, Gwaihir, Wild Warg Chieftain, Ashrâk); Héroes usables (Saruman todos, Gil-galad Elfos); Outrider sin rango; Aliados Imposibles (solo misma lista, AB.setImpossible: debe llamarse al montar la fuerza con level 'impossible'); hooks rangersStandFast y sharkeyStandFastBoard. ASUNCIÓN: 'todo el tablero' y 'sin rango' siguen exigiendo visibilidad. PENDIENTE: Acciones Heroicas de Aliados Imposibles (solo del Héroe de su lista) y The Tainted (Miasmatic Presence). Resto: easterlingRerollEnd, fiefdomsStarAbilities, moria.
- Cableados: easterlingRerollEnd (dado de fin 1-2 de «endsAfterBroken»: una vez por partida, con Héroe Easterling vivo, decisión 'armyReroll'); Acciones Heroicas de Aliados Imposibles (AB.heroicBenefit en followersOf: solo misma lista + restricciones propias de Gwaihir/Rey de los Muertos/etc.). Pendientes: fiefdomsStarAbilities, moria (Atrapado persistente), The Tainted (Miasmatic Presence), llamar AB.setImpossible al montar fuerza 'impossible'.
- Cableados los últimos hooks de Bonus: fiefdomsStarAbilities (Imrahil: en rango de estandarte a 12"; Forlong: repetir 1 al herir a 6"; Angbor: Imbatible a 6"; Duinhir: repetir 1 al disparar a 6" sin mover) — sin Bonus solo los tipos listados, con Bonus todo el ejército Fiefdoms; moria (+1 Pelea en el Duelo si el rival está Tumbado: único Atrapado conocido antes del Duelo [01-p46]; ASUNCIÓN documentada: el Atrapado por no poder retroceder se decide después del Duelo y desaparece al separarlos). Todos los hooks de armies.js ya están cableados salvo: The Tainted (Miasmatic Presence, habilidad con nombre) y la llamada a AB.setImpossible/AB.activate desde el montaje de fuerza (cargador de ejércitos). 20 tests OK. Siguiente: cargador (swaps/opciones con nombre, bandas por lista), luego Fase 1b (libros Hobbit docs 10-17).
- Cargador de ejércitos: applySwap (16 swaps del catálogo, todos resueltos), find() acepta plurales de las listas (quedan 28 entradas de composición sin perfil: máquinas de asedio/tripulaciones/notas y pares «X & Y», pendiente), assembleForce(E,side,spec): construye modelos con opciones, aplica Bonus de build, valida (validateForce), calcula puntos e install(S) activa hooks (solo/aliados) y Aliados Imposibles. Opciones con nombre (41, p.ej. Bestias Fell, Asfaloth, Shadowfax, mejoras de banda) siguen en `pending` — a implementar con sus reglas. Siguiente: opciones con nombre, despliegue por escenario, y Fase 1b (libros Hobbit 10-17).
- Opciones con nombre (applyNamed): Asfaloth (Mv12 + Fleetfoot), Armour of Gondolin (armadura pesada), Crown of Morgul (A3), Shield of Cirith Ungol (escudo), Tough Hide/Fly (Dragón), y marcadas (sr) Breathe Fire/Wyrmtongue/Morgul Blade/Troll Chain/Mirror/Sting/Anduril/Anillo (su mecánica propia pendiente). build() ya NO concede habilidades que son opciones de pago hasta comprarlas. Pendientes con nombre: Fell Beast (monturas; perfiles 'Fell Beast' p149 existe, 'Armoured Fell Beast' p114 no), Shadowfax, War camel, Khandish Chariot, Merry & Pippin, mejoras de banda (Hearthguard, Galadhrim Guard, King's Guard, Noldorin Exiles, Helmingas, Westfold Redshields, Marauders, Black Dragons), mejoras del Mûmak (7). Mecánicas pendientes de las marcadas: Crown (repetir dado Lanzar/Resistir), Shield of CU (derribo al cargar), Morgul Blade, Breathe Fire, Mirror, Troll Chain.
- Mejoras de banda verificadas en imagen (p64 Erkenbrand, p65 Grimbold, p73 Gil-galad, p79 Gildor, p83 Galadriel, p97 Durin; Mauhúr del texto): UPGRADES en armies.js (Westfold Redshields: en rango de estandarte con Erkenbrand a 3" [AB.auraBanner]; Helmingas S4 en todo el ejército; King's Guard F6/Sh3+; Noldorin Exiles Mv8 (pendiente: contar Wood Elf de Lothlórien «como de esta lista» en la validación); Galadhrim Guard C6; Hearthguard Burly +2; Marauders Mv8). follower.upgrade='Nombre'; exige capitán/ejército. Regla de Gil-galad p73 en validateForce: con Arwen/Elladan y Elrohir/Lindir/Bilbo pierde Bonus y Aliados Imposibles con cualquier otra lista. Pendiente: Celeborn 'Elven-made hand-and-a-half sword' (arma con nombre), Shadowfax, Fell Beast/Fell Beast acorazada (p114/p149), War camel (p203), Chariot Khandish (p189/191), mejoras del Mûmak (p198), Black Dragons (p188/189), Merry & Pippin.
- Monturas/mejoras con nombre (leídas en imagen p34 Shadowfax, p114 Rey Brujo, p149 Bestia Vil, p203 Camello, p194-195 Mûmak): Fell Beast (D6)/Armoured (D7) como montura con Volar/Carga Monstruosa/Terror; Shadowfax Mv12 F0 S4 D5 W1 C5; War Camel Mv10 S4 D4 W1 C2 + Empalar (marcada); Mûmak: Gnarled Hide D8, Tusk Weapons Pisoteo 4×F9, Foul Temperament A4 y -1 Valor (special.courageMod: m.couragePenalty), Rocks/Sigils/Rappelling/Beastmaster marcadas en flags. PENDIENTE de mecánica: Feral (Bestia Vil huye si el jinete muere), Empalar del camello, Voluntad/Destino propios de Shadowfax, tripulación del howdah (Rocks 8" F6, Sigils, Rappelling), Chieftain (perfil propio Mv6 F4/3+ S5 D5 A2 W2 C5 M3 W2 F2), Dragones Negros, carro Khandish, Merry & Pippin, espada de Celeborn. NUEVO: Rey Brujo p114 tiene Poder/Voluntad/Destino elegibles (0-3 / 10-20 / 0-3; 70 pts base, +5 pts por cada punto extra; 150 con 3/20/3): assembleForce debe aceptar esas elecciones.
- Poder/Voluntad/Destino elegibles (Rey Brujo 70-150, Espectro 55-110, +5 pts/punto sobre el mínimo; spec captain.stats={M,Wi,Fa}; valida rango; máx. nueve Ringwraith p115). Pts rango '70-150' → base = mínimo. Dragones Negros (Easterling Warrior/Kataphrakts, +2): F4 y C4 [p184/185]. Celeborn espada élfica de mano y media (nombre). Pendiente nombradas: carro Khandish (tripulación), Merry & Pippin sobre Treebeard, Gûlavhar/Tom/Goldberry (stats variables), Hoja Morgul etc. Siguiente: despliegue por escenario (scenarios.jsonl → engine) y Fase 1b (libros Hobbit docs 10-17).
- engine/scenarios.js (nuevo): evaluadores de victoria de los 11 escenarios del libro p218-239 (inmediata / fin de turno / final; Muralla por PV con 10 turnos; Pelennor 5 objetivos). Convención de estado: m.exited+m.exitEdge, S.captured, S.ringSeparated, S.damDestroyed, S.ships, m.onWall, S.gate/S.markers. test/scenarios.test.js. ASUNCIONES: Naves Negras: escapan por el OESTE (el libro es incoherente, ver nota previa); «Muralla»: con exactamente 14 Buenos nadie puntúa el criterio 2 (el libro dice «más de 14» / «menos de 14»); Ithilien: se detecta Mûmak por warBeast/monster. PENDIENTE de cada escenario: despliegue (posiciones iniciales y mapas en imagen), reglas especiales (refuerzos, Hobbits noqueados, Sauron entra turno 4, etc.), mecánicas de salida de tablero de cada uno, y fuerzas participantes (assembleForce). Siguiente: reglas especiales + despliegue (escenario a escenario) y Fase 1b Hobbit.
- Escenarios del libro integrados al motor: matched.SC['book:<id>'] (turnEnd/vp/afterMove) y game.checkEnd evalúa inmediata/fin de turno/final (S.turnLimit del escenario). Entrada por Refuerzos [01-p33] (scenarios.enter: punto del borde, mueve normal, sin cargar). Delagua COMPLETO en reglas especiales (Sharkey desde turno 4 con 5+, turba de Rufianes con 6, Combate Heroico gratis de Merry y Pippin vía m.freeHA en heroicDeclare). El punto de entrada por defecto es el centro del borde (falta decisión del jugador 'reinforcePoint' y despliegue inicial por mapas). Pendientes del resto de escenarios: reglas especiales + despliegue (Amon Hen: Hobbits noqueados/Legiones de Isengard; Ithilien: Cazadores Invisibles; Naves: movimiento de naves/Carga de los Muertos/Rey de los Muertos; Última Alianza: Sauron turno 4, Legión Negra; Khazad-dûm; Arnor; Muralla; Ents; Drúadan; Pelennor).

- 2026-12-14 Fase 2 (escenarios): Amon Hen completo (Hobbits noqueados = Objeto Pesado `heavy`, reviven al contacto con un Bueno, captura por cualquier borde salvo el oeste, Frodo gana al tocar los botes, Legiones de Isengard 4+ por Guerrero abatido, borde de entrada elegido con `S.decide('reinforceEdge')`). Ithilien completo (disparo gratis al inicio vía `gameStart`, Sigilo y repetir 1 al herir turnos 1-3). Motor: Objeto Pesado (Mv/2, no carga) [01-p110]; ganchos `finalWound/afterAction/exitEdges/exit/moveOptions/stalk/shootRr1/gameStart` en `S.scenarioHooks`. Tests ok (21). PENDIENTE: Naves Negras, Última Alianza, Khazad-dûm, Arnor, Muralla, Ents, Drúadan, Pelennor; despliegues desde mapas. ASUNCIÓN: Hobbit "noqueado" usa Paralizado y no puede ser objetivo de nuevo hasta revivir.

- 2026-12-14 Naves Negras completo: naves (`S.ships` con cx,cy,len12,wid4) se mueven D6" al inicio de cada turno antes de Prioridad (gancho `turnStart`), tripulación viaja, Buenos en la trayectoria empujados, Corsarios no abandonan su nave (`canEnter` en tryMove), Carga de los Muertos +1 Pelea al cargar (`fightBonus`), Rey de los Muertos estandarte 6" (`banner`), Harbinger tras 3 muertes. ASUNCIONES: las naves van hacia el oeste (el libro dice "este" pero la victoria exige escapar por el oeste); la nave escapa cuando está entera fuera; subir a nave sin Trepar no se modela porque las naves no son terreno en el motor (PENDIENTE: coste de 1" por pulgada subida). Pendiente: Última Alianza, Khazad-dûm, Arnor, Muralla, Ents, Drúadan, Pelennor + despliegues.

- 2026-12-14 Última Alianza y Khazad-dûm: Sauron en reserva, entra en el borde N (punto elegido por `reinforcePoint`) al final de la 4ª Fase de Movimiento Malvada y lanza hasta 2 Poderes al llegar (ASUNCIÓN: no mueve ese turno); Legión Negra 5+ por Orco abatido; Héroes Buenos sin prueba de Valor para cargar a Sauron; Caída de los Reyes (`freeStrike`: Golpe Heroico gratis cada turno para Elrond/Isildur). Khazad-dûm: Héroes Enanos repiten herir fallido; Goblins abatidos 5+ reentran en contacto con el abismo (`S.chasm` por defecto centro del tablero, r 3: ASUNCIÓN hasta leer el mapa). Pendiente: Arnor, Muralla, Ents, Drúadan, Pelennor + despliegues.

- 2026-12-14 Arnor, Drúadan, Pelennor (reglas especiales): Arnor (Arvedui Fearless; ignora Herida 5+, 4+ con Malbeth a 6", antes del Destino — ASUNCIÓN: el 5+ base lo da el propio escenario); Drúadan (¡Emboscada!: Malvado no mueve el turno 1; Fleetfoot+Woodland a Buenos montados); Pelennor (Dol Amroth fin 1er Mov. Bueno, Harad turno 5 por el sur, Rey Brujo turno 7 por el norte, Carga de los Rohirrim = Combate Heroico gratis solo para Héroes; PENDIENTE: Guerreros Rohan, Merry pasajero, flag `m.force` por fuerza al desplegar). PENDIENTE escenarios: Muralla (Legión de la Mano Blanca, Fate 0, Legolas escudo), Ents (Flechas ardientes, Derribarlos, presa D10 W5), despliegues desde mapas.

- 2026-12-14 Ents y Muralla (reglas especiales): Flechas ardientes (6 al impactar a un Ent de un Orco → 2 Heridas multiplicadas antes del Destino; el motor ahora admite `inflictWound(...,n)` / `hurt(...,n)` con una sola tirada de Destino); Derribarlos (`replaceStrikes`: si el Ent pierde, los Orcos en contacto pueden tirar D6 en vez de golpear; algún 6 → Tumbado; decisión `fellEnt`); Muralla: Héroes Buenos Fate 0, Legión de la Mano Blanca D6+2 modelos desde `S.hole` (decisión `legionPick`; Capitanes solo una vez). PENDIENTE: presa D10/5 Heridas solo en combate (objeto de escenario con posición, leer mapa p228-231), Legolas desliza por la escalera (una vez, 3 disparos), Guerreros Rohan Combate Heroico gratis, Merry pasajero, despliegues desde mapas y `m.force`, escenarios Fase 1b.

- 2026-12-14 Pelennor: Carga de los Rohirrim ahora también para Guerreros (heroicOptions de no-Héroe = solo Combate si está trabado; sin gasto de Poder). Tests ok (21). PENDIENTE: Legolas escalera, presa Ents como objeto, Merry pasajero, despliegues desde mapas + `m.force`.

- 2026-12-14 Muralla: Legolas "El Príncipe de Mirkwood" (una vez por partida, desde la cima de `S.stairs[{top,bottom,r}]`: 3 disparos gratis, F3 + Tumbado a los modelos en la escalera, F4 a un modelo a 3" de la base, no puede disparar en la Fase de Disparo). Motor: acción de movimiento `scenarioAct`, `geom.distSeg`. ASUNCIÓN: "modelo en la escalera" = a menos de su radio+Legolas del segmento top-bottom; `S.stairs` y `S.hole` los fijará el despliegue del mapa. PENDIENTE: presa Ents, Merry pasajero, despliegues.

- 2026-12-14 Ents: presa D10/5 Heridas (`S.dam={pos,wounds,D,r}`) atacable en combate por los Malvados no trabados en contacto tras la Fase de Lucha (gancho `afterFight`); al llegar a 0 → `S.damDestroyed` (gana el Bien por el evaluador). ASUNCIÓN: los Golpes a la presa aciertan automáticamente. PENDIENTE: Merry pasajero de Éowyn, despliegues desde mapas (`m.force`, `S.hole`, `S.stairs`, `S.dam.pos`, `S.chasm`, `S.gate`), Fase 1b.

- 2026-12-14 Despliegues (engine/deploy.js): `autoDeploy`/`deploy(id,S)` con zonas del texto del libro para Última Alianza, Arnor, Drúadan, Naves Negras (3 naves de 12x4 en el borde este, tripulación 10 por nave), Ents, Ithilien (Mumakil en el borde oeste, resto a 6"), Pelennor (por `m.force`: mordor, easterling/khand, greyCompany, rohan; minasTirith/harad/Rey Brujo en reserva). Colocación determinista sin solapes; el jugador humano podrá recolocar por popup (decisión `deployPoint`, PENDIENTE en la UI). ASUNCIÓN: las posiciones Y de las naves son 1/4, 1/2, 3/4 del alto (mapa pendiente). PENDIENTE despliegue (dependen del mapa): Delagua, Amon Hen, Khazad-dûm, Arnor terreno, Muralla (escalera/agujero/agua), Merry pasajero.

- 2026-12-14 Khazad-dûm con mapa leído (p221): abismo = franja de 6" de este a oeste en el centro (`S.chasm={y0,y1}`), Buenos al sur, Malvados al norte; los Goblins reentran 5+ en contacto con el borde N o S (decisiones `chasmEdge`, `chasmX`). Deploy `khazadDum`. (Incidente: un reemplazo de texto borró temporalmente HOOK arnor/druadan/pelennor/ents/deepingWall; restaurados y 21 tests ok.) PENDIENTE mapas: Delagua, Amon Hen, Muralla, Arnor terreno, Merry pasajero.

- 2026-12-14 Despliegues con mapa: Amon Hen (img 225: Asiento de la Vista en (0.78W,0.45H) y 2 botes en el borde oeste — posiciones aproximadas leídas del mapa; Aragorn/Frodo en contacto con el Asiento, Legolas/Gimli a 6" de la esquina NE, Merry/Pippin/Boromir a 6-12" de los botes, Capitán Explorador y 12 Exploradores a 6" del Asiento, Lurtz y 12 a 6-12" de Boromir, Sam a ≥12" del resto; Capa élfica = Sigilo a todos los Buenos) y Delagua (img 239: zonas de 6" desde el centro de cada borde; la barricada del este es terreno, sin modelar). Tests ok. PENDIENTE: Muralla (229), Arnor (223), presa Ents (231), Merry pasajero.

- 2026-12-14 Despliegue Muralla (img 229): tablero 24x24, muro y≤3 con hueco de 4" al centro (`S.hole`), agua baja = semicírculo de 6" desde el centro del borde sur (incluye el hueco), Galadhrim a 2" del norte, Haldir/Legolas/Rohan tumbados sobre el muro (`onWall`), Aragorn tumbado al centro, Gimli tumbado en el agua, Malvados: 1 Capitán + 2 Berserkers + 10 Guerreros a ≥1" de Gimli (el resto entra por la Legión). `S.stairs` en x=2 y x=W-2 (ASUNCIÓN de posición, mapa solo muestra escaleras en los extremos del muro). PENDIENTE: Arnor terreno (223), presa Ents (231), Merry pasajero.

- 2026-12-14 Despliegue Ents (img 231): presa en el centro del borde oeste `S.dam.pos=(2,H/2)` (radio 2" ASUNCIÓN), Buenos a 6" del borde este, Malvados en la mitad oeste (24") fuera de la presa; andamios sin modelar. Arnor (223): solo despliegue por texto, el mapa es de terreno. FIN de despliegues del libro 02. PENDIENTE: Merry/Pippin pasajeros (Éowyn, Treebeard) y la mecánica de pasajero; terreno de escenarios; luego Fase 1b (libros Hobbit docs 10-17).

- 2026-12-14 FASE 1b iniciada: OCR en segundo plano de los libros 10-17 (imágenes en rulesapp/out/img/NN) a /home/claude/hobbit/NN/PPP.txt (script /home/claude/hobbit/ocr.sh, marca /home/claude/hobbit/DONE al terminar). Docs: 10 = Armas del Bien/Mal (índice "Forces of Good"), 11 = Thorin's Company, 12/13 = (por identificar), 14 = Gondor, 15, 16, 17 = (Sméagol's Treachery, Shelob's Lair…). Siguiente: identificar cada libro, extraer perfiles (stats) y reglas a data/hobbit_*.jsonl con revisión por imagen, luego integrarlos en armies.js.

- 2026-12-14 FASE 1b método: OCR completo de libros 10-17 en /home/claude/hobbit/NN/PPP.txt. Las cifras OCR de los perfiles no son fiables → `strips2.py` localiza cada "WARGEAR" y `sheet2.py DOC INICIO N` genera hojas de contacto con la franja de estadísticas de cada perfil (imagen) que se leen visualmente; se vuelcan con `data/hobbit_add.py DOC "idx|nombre|kw|Mv|F|S|D|A|W|C|M|Wi|Fa"` a data/hobbit_DOC_profiles.jsonl. Doc 10: perfiles 0-23 de 127 transcritos (Thorin's Company, Erebor, Iron Hills). Nota: Gandalf el Gris W=6* (asterisco: leer regla). Continuar con `python3 -I sheet2.py 10 24 12`.

- 2026-12-14 Doc 10: perfiles idx 0-47 transcritos (Thorin's Company, Erebor, Iron Hills, Erebor Reclaimed, Lake-town hasta Bard). Hojas con 2 perfiles por página dan 1 solo hit WARGEAR a veces (p.ej. Múrin&Drár) → comprobar páginas con "&" / "for both". Dudoso: Maestro de Lake-town (6/4/4+/4/4/2/2/3 M2W2F2, leído de imagen). Siguiente: `sheet2.py 10 48 12`.
- 2026-12-14 Doc 10 idx 0-83 transcritos (Wi con * = 'W6*' para Gandalf/Radagast/Saruman/Galadriel: leer regla). Siguiente: sheet2.py 10 84 12. Nota: Mv de Mirkwood Cavalry 6" tal como impreso, Gwaihir/Águilas Mv3" (Vuelo).
- 2026-12-14 Doc 10 idx 0-107 transcritos (hasta Nazgûl de Dol Guldur y variantes: Rey Brujo M3, Khamûl, Dark Headsman, Forsaken, Lingering Shadow, Abyssal Knight, Slayer of Men: mismo perfil base, reglas propias por extraer). Siguiente: sheet2.py 10 108 12.

- 2026-12-14 Doc 10: transcripción de perfiles COMPLETA (hits 0-126, 130 líneas en data/hobbit_10_profiles.jsonl). Pendiente doc 10: (1) cotejar con las secciones "WARRIORS OF…" que no tengan WARGEAR (posibles perfiles sin hit: Guerreros de Thror, Erebor, Dale, Tripulación…), (2) Smaug W20 / Wi con * (Gandalf, Radagast, Saruman, Galadriel, Smaug: asterisco=ver regla), (3) reglas especiales, opciones, listas de ejército (Army Bonus), escenarios 132-153. Después docs 11-17.
- 2026-12-14 Doc 10: añadidos guerreros sin hit WARGEAR (Lake-town Guard, Warrior of Dale, High Elf Warrior, Wood Elf Sentinel, Broodling, Goat Rider+War Goat) con idx 200+. Doc 11: prep.py 11 hecho; transcribir con sheet2.py 11 IDX 12 + hobbit_add.py 11. TODO doc 10: revisar páginas con 'warrior' en cabecera de otros doc.
- Doc 11 idx0-11 transcritos (Thorin, 12 enanos salvo Ori p008 sin hit; Bifur/Bofur/Bombur identificados por orden de página; verificar Bifur/Dori/Gloin al leer reglas).
- Doc 11 idx12-24 transcritos (Thror..Iron Hills). Siguiente: sheet2.py 11 25 12 (de 103).
- Doc 11 hasta idx47 (nombres de variantes Champion of Erebor/Percy dudosos; 'Percy' hit p047 puede ser otro nombre: revisar). Siguiente idx48.
- Doc 11 hasta idx59. Siguiente 60.
- Doc 11 hasta idx71. Gwaihir Mv3 y Will 6* (Radagast/Saruman/Galadriel) por revisar en reglas.
- Doc 11 hasta idx83. Dudoso: Gundabad Orc p081 Mv8 C6 (leído tal cual).
- Doc 11 TODOS los hits transcritos (103). Falta Ori (p008 sin hit), Bert, Gandalf etc. si existen sin hit. Siguiente: doc 12 (prep.py 12).
- CORRECCIÓN doc 11: el hit p008 era Ori (3/3+ 3 4 1 2 5 M1 W3 F1); Bombur añadido 4/4+ 4 4 2 3 5 M2 1 1; Bert añadido. Lección: Warriors/Héroes sin hit = mirar la página. Siguiente: doc 12 (prof_12.json 87 hits, sheet2.py 12 0 12).
- Doc 12 = Battle Companies (reglas de campaña, no perfiles de ejército: diferido, usa perfiles de otros libros).
- Docs 13-17 identificados: 13 Battle of Five Armies/Hobbit (suplemento), 14 Gondor (Defence of Osgiliath..), 15 War in Rohan, 16 Defence of the North, 17 The Ringbearer. Perfiles WARGEAR: 14/14/11/17/4. Siguiente: prep.py 13 + sheet2.py 13 0 12.
- Doc 13 = Scouring of the Shire (Bywater). idx0-12 hechos (Hobbits+Ruffians). Siguiente idx13-19 (sheet2.py 13 13 8). NOTA: stats a veces bajo la cabecera: si el sheet no muestra fila, recortar página completa.
- Doc 13 completo (hits 13-18 = texto Legendary Legions p058; Golfimbul añadido). Pendiente: reglas Legendary Legions + escenarios Scouring of the Shire. Siguiente doc 14 (prep.py 14; sheet2.py 14 0 12).
- Doc 14 (Gondor/Osgiliath, Legendary Legion pages) hits 24-38 hechos; hits 0-23,39-44 son texto de listas (Dernhelm usa perfil Éowyn). Hay más héroes sin hit en p084/p087/... revisar. Siguiente doc 15/16/17 (los perfiles reales están a partir de ~p070).
- Doc 15 (War in Rohan) idx2-11 hechos. Pendiente: hits 0,1,12-18 (p123 idx18 mirar).
- Doc 16 (Defence of the North) idx1-14 hechos (Grimbeorn Bear M/W/F = * variable: ver regla; Palanquin A*, usado 0 provisional). Siguiente: doc 16 idx 15-25 (sheet2.py 16 15 11), doc 17, doc 15 idx 0/1/12-18.
- Doc 16 perfiles hechos (idx0 p044 y 7 p066 sin revisar; 20-25 texto). Siguiente: doc 17 (sheet2.py 17 0 12), doc 15 idx 0/1/12-18, doc 16 idx 0.
- FASE 1b perfiles terminados: docs 10-17 transcritos (Butterbur y Harry Goatleaf en doc 17; resto = texto/campaña). Docs 14/16 pueden tener héroes/guerreros sin hit WARGEAR (Dernhelm usa Éowyn; Dalamyr/arbalesters p099-100 etc.): revisar páginas con 'POINTS' en cabecera sin hit. Siguiente: (a) revisar sin-hit docs 14/15/16 (p100 Corsair, p084/p087), (b) extraer reglas especiales/listas de ejército Hobbit, (c) integrar en engine/armies.js con tests.
- Doc 15: Helm Hammerhand añadido (p123). Quedan revisar sin-hit en docs 14/16 y pasar a integración.
- engine/hobbit.js (cargador perfiles Hobbit, dedupe) + test/hobbit.test.js OK. Goblin Scribe Mv0 correcto. Siguiente: reglas especiales/listas ejército Hobbit (docs 10/11) y conectar con armies.js.
- Doc14 p100 = intro 'Legendary Legions' (listas independientes: perfiles de AotLotR/Hobbit, héroes mantienen Heroic Tier, reglas especiales propias, restricciones; wargear según entrada). Las legiones están en docs 13(p058+),14(p100+),15(p080+),16(p085+) y 17 (campaña Ringbearer). Siguiente: extraer cada Legendary Legion (lista, reglas especiales, restricciones) a data/legions.jsonl y conectar a assembleForce.
- data/legions.jsonl iniciado: Rangers of Ithilien (doc14 p102-103). Reglas generales de legiones (p101): no alían, sin Army Bonus, héroes lideran guerreros de la lista. Legiones: doc14 comp p103,105,107,109,111,113 (+Grey Company p104-105...); doc13 comp 048?,054,061,065; doc15 083-099; doc16 079-098; doc17 079-106 (algunas pueden ser escenarios). Una legión por ronda mirando pares de páginas (sheet 2000x1415).
- legions.jsonl: +Grey Company (doc14 p104-105). Siguiente doc14 p106-107 etc. Nota: la hoja de 2 págs (2000x1415) se lee bien.
- legions.jsonl: +Return of the King (p106-107).
- legions.jsonl: +Riders of Théoden (p108-109). Siguiente p110-111, 112-113 (doc14).
- legions.jsonl: +Men of the West (p110-111) (nota: aquí NO se aplica 'héroes lideran cualquier guerrero': regla propia de liderazgo). Siguiente doc14 p112-113.
- legions.jsonl: +Army of Gothmog (p112-113). Doc14 legions terminadas (6: Ithilien, Grey Company, RotK, Riders, Men of West, Gothmog; falta confirmar si hay una más en p114+). Siguiente doc13 legions (comp p048? 054 061 065 -> comprobar), doc15, 16, 17.
- doc13 The Shire = lista normal (no legión) -> data/hobbit_armies.jsonl (+Army Bonus 'Fear! Fire! Foes!'). Faltan en doc13: Sharkey's Rogues (p054-055), p061, p065 (comp. escenario?).
- hobbit_armies.jsonl: +Sharkey's Rogues. Faltan doc13 p061/p065 (escenarios), docs 15,16,17 legions. Nota: revisar si Army Bonus de Rogues requiere Ruffian profile (doc 13 no lo tiene? Sid/Rowan/Bill ya).
- PLAN legiones restantes (spreads: página comp = N, intro = N-1): doc15 comp 083,087,089,091,093,095,097,099 (+131 revisar); doc16 comp 079,088,090,092,094,096,098; doc17 comp 089?,096,098,104,106 (+079/081/085/091 revisar si son legiones o campaña). Comandos: python3 -I - con PIL pegando N-1,N en 2000x1415 -> /tmp/c.png; añadir a data/legions.jsonl.
- legions.jsonl: +Defenders of Helm's Deep (doc15 p82-84). Doc15: intro=N-1, comp=N, reglas=N+1 (hojas de 1 página). Siguiente doc15 p087 Theodred's Guard (mirar 86-88).
- legions.jsonl: +Theodred's Guard (doc15 p86-87). Siguiente: Riders of Eomer (doc15 p088-089).
- legions.jsonl: +Riders of Eomer (doc15 p88-89). Siguiente doc15 p091 Paths of the Druadan (90-91, reglas 92?).
- legions.jsonl: +Paths of the Druadan (doc15 p90-91). Siguiente: Ugluk's Scouts (doc15 p092-093).
- legions.jsonl: +Ugluk's Scouts (doc15 p92-93). Nota: designer note dice 'Uruk-hai Move 8'' vs regla (solo Ugluk/Capitanes/Drummers): seguir la REGLA, no la nota; confirmar en implementación. Siguiente: Wolves of Isengard (doc15 p094-095).
- legions.jsonl: +Wolves of Isengard (doc15 p94-95). Siguiente doc15 p097 (Assault up..?), 099, 131.
- legions.jsonl: +Assault upon Helm's Deep (doc15 p96-97). Siguiente: Army of Dunland (doc15 p098-099).
- legions.jsonl: +Army of Dunland (doc15 p98-99). Doc15 legiones hechas: Helm's Deep, Theodred, Eomer, Druadan, Ugluk, Wolves, Assault Helm's Deep, Dunland (8). p131 revisar (apéndice). Siguiente doc16 (comp 059 Erebor and Dale,079,088,090,092,094,096,098).
- legions.jsonl: +Helm's Guard (doc15 p131). Doc15 completo (9 legiones). Siguiente doc16.
- doc16: Erebor Reclaimed (lista normal, p59) y Erebor and Dale (Battle Company p58, diferido) en hobbit_armies.jsonl. Doc16 p053-071 = listas normales (Erebor, Dale?, Lorien?, Beornings...); legiones doc16 comp 079,088,090,092,094,096,098. Siguiente: hojear doc16 p060-078 para listas.
- hobbit_armies.jsonl: +Garrison of Dale, Lothlorien, Halls of Thranduil, Beornings(ref legión). Siguiente: Easterlings (071), Mordor (079), Dark Denizens (083) -> /tmp/b.png ya generado (crop 500-1200).
- hobbit_armies.jsonl: +Easterlings, Mordor (Hobbit supplement), Dark Denizens (doc16 normales completas). Legiones doc16 siguientes: comp p088 Army of Dale, 090 Defenders of Erebor, 092 Beornings, 094 Host of Dragon Emperor, 096 Fell Beings of Mirkwood, 098 Assault on ... y 079?? (Black Dragons).
- legions.jsonl: +Army of Dale (doc16 p87-88). Siguiente: Defenders of Erebor (doc16 p089-090).
- legions.jsonl: +Defenders of Erebor (doc16 p89-90; sin 'leader obligatorio'). Siguiente: Beornings (p91-92).
- legions.jsonl: +The Beornings (doc16 p91-92). Siguiente: Host of the Dragon Emperor (p093-094).
- legions.jsonl: +Host of the Dragon Emperor (doc16 p93-94). Siguiente: Fell Beings of Mirkwood (p095-096), Assault on ... (p097-098), Black Dragons (079?? era Mordor).
- legions.jsonl: +Fell Beings of Mirkwood (doc16 p95-96). Siguiente: p097-098 (Assault on ...)
- legions.jsonl: +Assault on Lothlorien (doc16 p97-98). Doc16 legiones completas (Dale, Erebor, Beornings, Dragon Emperor, Fell Beings, Lothlorien). Pendiente: doc17 (comp 089?,096,098,104,106) y doc13 (p061/p065 comprobar). Luego integración en engine.
- Doc17 (The Ringbearer) = campaña narrativa con listas (Fellowship p079, Rangers of Ithilien p081, Wanderers in the Wild p085, Black Riders p089, Cirith Ungol p091; composiciones campaña p096-106): DIFERIDO (modo campaña), tras integrar legiones/listas. Doc13 p061/p065 = participantes de escenarios. SIGUIENTE: cargador engine/legions.js (data/legions.jsonl + hobbit_armies.jsonl), validar que cada unit.name resuelve a un perfil (engine/armies + hobbit.js), test; luego enlazar con assembleForce (regla: sin alianzas, sin Army Bonus, héroes lideran cualquier guerrero salvo restricción propia).
- engine/legions.js (cargador + resolve de nombres con alias: Dernhelm=Eowyn, Beregond, Woses, Kataphrakt, Warg Marauder, siege/stats). test/legions.test.js OK: 21 legiones, 2 perfiles pendientes (Haleth son of Hama doc15, Windlance doc16). SIGUIENTE: transcribir Haleth y Windlance; enlazar legiones con assembleForce (sin alianzas, sin Army Bonus, reglas especiales de legión como hooks).
- Haleth (doc15 p63 -> hobbit_15 idx40: 6" 3/4+ S3 D4 A1 W2 C5 M1 W1 F2) y Windlance (doc16 p56; 75pts, Str10 D10 W3, Accurate 3") añadidos. Legiones: 0 unidades sin perfil. SIGUIENTE: enlazar legiones con assembleForce.
- armies.js: +registerCat, +registerArmy (listas extra sin matriz de alianzas; legión + otra lista => 'impossible'). engine/legions.js: assembleLegion(E,side,{legion,warbands},M) -> assembleForce con perfiles adaptados (hobbit/stats -> formato catálogo, tier por keyword, opciones de legión). test/legions.test.js OK (101 pts Rangers of Ithilien) y las 24 suites pasan.
- LIMITACIÓN DOCUMENTADA: los perfiles Hobbit adaptados solo traen la fila de estadísticas (sr/abilities/heroic = vacío, flag pendingRules). Para exactitud frase a frase falta transcribir reglas especiales, hazañas heroicas y opciones de wargear de los ~216 perfiles Hobbit, y aplicar las reglas especiales de cada legión (data/legions.jsonl special[]) como hooks (armybonus.js). Siangue: SIGUIENTE = reglas especiales de legión como hooks (Cover of Darkness, Dark Magics, etc.), luego transcribir reglas de perfiles Hobbit.
- legions.js: GRANTS (reglas de legión que conceden reglas especiales/stats al montar: Woodland Creature, Hatred, Sworn Protector, Resistant to Magic, Harbinger, Skilled Bowmen Sh3+...) con test. 49 reglas de legión condicionales en partida aún sin motor: lista en data/legion_hooks_pending.txt (Cover of Darkness, Dark Magics, Ruthless Savagery, Animosity, Death!, For Frodo!, Waypoints, Scouts, etc.). SIGUIENTE: implementarlas como hooks (S.bonus/armybonus.js) por grupos, luego reglas de perfiles Hobbit.
- Ganchos de legión reutilizando existentes (LEGION_HOOKS): Riders of Theoden (+1 F carga), Assault upon Helm's Deep (Isengard 66%), Host of the Dragon Emperor (+1 Valor Rota, re-tirada fin). Test OK. Pendientes: 46 (data/legion_hooks_pending.txt).
- Ganchos: Cover of Darkness (S.darkNight=true al instalar; +1 herir y 12" ya existían; falta: máquinas de asedio >12" solo aciertan con 6), Give them a Volley (AB.volleyRange en shootTargets, 24->30" sin mover). Test OK, 24 suites OK. Pendientes: 44.
- Ganchos de combate: S.curFight=fight en resolveFight; AB.legionPlus/legionRr1 (Ruthless Savagery: superioridad numérica sin apoyos; Animosity; Kill Orc-folk; Long-standing Alliance) cableados en strikeAttack. Test OK, suites OK. Pendientes 40. Pendiente mecánica 'outnumbered' general (Gorbag, Boromir cuerno, Mordor Orc duel) sigue sin implementar en el motor.
- Ganchos de Valor: This Day We Fight! (auto-pass con Aragorn vivo), Fall Back to the Keep! (+1 Valor Guerreros con fuerza Rota; repetir prueba fallada a 6" de Theoden). Cableados en courageTest. Test OK.
- Ganchos: To The King! (+1 F carga a 12" de Eomer, en chargeStr), Dark Magics (re-tirada de dados de lanzamiento, decide el jugador vía S.decide('darkMagics')). Test OK.
- Ganchos: Dunlending Pride (AB.bannerRange 6" en game.js), Great Resilience (AB.bearIgnoreWound 5+ en inflictWound; Bear=keyword al transformarse). Test OK, suites OK.
- Heroes of the Easterlings: cada Héroe Easterling puede repetir un D6 de Duelo (decide S.decide('heroDuelReroll')), cableado en duelRoll. Test OK, suites OK.
- Ganchos: The Isengard Hordes (+6 seguidores, validateOpts), Commander of the Uruk-hai (A/W 3 al elegirse líder: matched.pickLeader -> AB.legionLeader). Test OK, suites OK.
- Poderes de legión de un solo uso (declaración S.decide('legionPower') al inicio de Lucha, una vez por partida): Death! (Héroes Rohan a 12" combate/golpe heroico gratis), For Frodo! (+1 Pelea a 12" ese turno), Dunlending War Cry (+1 herir). AB.legionFightStart/EndTurn/FightBonus cableados (fightPhase, endPhase, duelRoll). Test OK. Bug corregido: undefined===undefined.
- Mejoras gratuitas al montar: Heir of Isildur (Anduril 0 pts), Dragon Cults (Black Dragon -2 pts en bandas del Emperador/Caballero Dragón), Their Pace has Quickened (Mv 8 Ugluk/Capitanes/Tambores; Marauders gratis con spec marauders:true y Mauhur en el ejército). Test OK.
- Fight in Ranks!/Defend the Suthburg! (lanza arrojadiza como lanza para APOYO; limitación: otros efectos de lanza en melé no cubiertos), Helm Mighty Hero (parte de 'The King of Rohan'; falta Combate Heroico gratis). BUG PREEXISTENTE corregido: tables.MISSILE no tenía 'Throwing spears/axes/daggers' (plural) -> habría fallado al disparar cualquier modelo con esa opción. Test OK, suites OK.
- REGLAS DE PERFILES HOBBIT (OCR 3x de la columna de cada perfil + OCR de página para monstruos/multi-perfil): data/hobbit_text_N.jsonl (texto bruto), hobbit_rules_raw*.jsonl, hobbit_rules.jsonl (wargear, heroic, std, rules[{name,text}]); 205/217 perfiles con reglas; sin reglas (12): Nazgul of Dol Guldur, Bill/Bert/Tom, Lake-town Guard, Warrior of Dale, Iron Hills Goat Rider, Dwarf Champion p036, Celeborn p072, Azog the Defiler, Azog on White Warg, Orc hero p088. engine/hobbit.js adjunta p.rules; legions.js adapta wargear base (armadura/escudo/arco ajustando D), heroicas, sr estándar y habilidades nombradas (sr[name]=true; efecto solo si el motor lo implementa por nombre).
- AVISO EXACTITUD: el texto es OCR sin verificar frase a frase (columnas mezcladas con el relato en páginas de 2 columnas). Cada habilidad nombrada de los perfiles Hobbit está SIN IMPLEMENTAR en el motor hasta que se programe; pendiente: lista data/hobbit_abilities_pending.txt (generar) y verificación visual/oráculo cuando el usuario lo decida.
- Perfiles Hobbit: 6 sin reglas (guerreros genéricos Lake-town Guard/Warrior of Dale/Goat Rider, Dwarf Champion p036, Azog the Defiler, Orc hero p088). Transcripción manual desde imagen (prevalece): data/hobbit_rules_manual.jsonl (Celeborn doc11, The White Warg/Azog p078). Páginas-foto torcidas dan OCR basura: leer a mano.
- COLA DE VERIFICACIÓN VISUAL (data/hobbit_verify_queue.txt, hecha: hobbit_verify_done.txt): 33 páginas de perfiles Hobbit usados en legiones; por ciclo se leen 2 páginas (data/pair.py doc:pag doc:pag -> /tmp/v.png) y se escribe su transcripción exacta en hobbit_rules_manual.jsonl (prevalece sobre OCR).
- Verificación visual hecha (manual): 14:085,087,090,091; 15:064,065,073,076,077 (Elfhelm, Deorwine, Herald, Guritz, Enforcer, Zagdush, Goroth, Aldor, Haleth, Snaga, Gorulf, Frida, Oathmaker, Horseman). Siguiente: 15:078,123, 16:055.. (hobbit_verify_queue.txt).
- Verificados además: 15:078,123; 16:055,056 (Brand, Bard II, Knight of Dale, Windlance ok). Pendientes en cola: 16:057+ , 10:*
- Verificado 16:060 Dain. (La cola usa nº de archivo de imagen; ojo: archivo 057=pág impresa 56, 061=60.)
- Verificados 16: Dain, Thorin III, Grimbeorn(idx8 corregido)+Oso, Beorning, Dragon Emperor. Pendiente cola: 16:075,076,081,082 y doc10.
- Verificados doc16 completo de la cola (Rutabi, Brorgir, Acolyte, War Drake, Razgush, Muzgur). Siguiente: doc10 (59,40,41,43,44,30,81,116,117,108) y 14:... restantes.
- Verificados doc10 Champions of Erebor: Balin, Dwalin, Bifur, Bofur, Bombur, Ori, Nori, Dori (idx33-40). Faltan Oin/Gloin y resto doc10 (Beorn, Spider Queen, arañas, Fell Warg, Iron Hills, Captain of Dale).
- Verificados doc10: Oin, Gloin, Captain of Dale (sin reglas propias). Siguen 10:030,081,108,116,117.
- Verificados doc10: Iron Hills Captain/Dwarf, Beorn (+ perfil Beorn the Bear idx207 añadido a hobbit_10_profiles.jsonl), Hunter Orc, Fell Warg. Faltan 10:116,117 (Spider Queen, arañas).
- Verificadas arañas doc10. CORREGIDO Giant Spider W3→W2 (imagen). Cola de verificación visual completada (excepto 10:059 repasado y 14/15 menores). Siguiente: ejecutar suite completa y empezar habilidades nombradas (119) por frecuencia.
- engine/abilities.js (NUEVO): Wall of Blades, A Warrior Born, Slay their Horses!, Go for the Horse!, Reckless Fighter (decide 'recklessFighter'), Power from Death; enganchado en game.js (ctx de herir, resolveFight, inflictWound). test/abilities.test.js. Pendiente: Lucky Shot (disparo), Unsteady nerves, For Theoden!, Master of Reserves, Gothmog's Right Hand, Come here Maggot!, Ironskin, Cool-headed, Skin-changer, Crushing Strength, Slow-acting Venom, Sorcerous Adept, Pinpoint Accuracy, Readied Stance, Fight to the Last/There is Always Hope, etc.
- abilities.js +: Lucky Shot, Pinpoint Accuracy (repetir impactar/herir/En Medio, sin -1 mover), Unsteady nerves (Aldor dispara primero, antes de Disparos Heroicos) [doc15-p64, doc14-p85]. Tests ok (25 suites).
- abilities.js +: Slow-acting Venom [doc16-p75] (hook onSurvive en inflictWound). Pendiente: Ironskin, Readied Stance, Cool-headed, Crushing Strength, Skin-changer, Sorcerous Adept, Come here Maggot, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind.
- abilities.js +: Ironskin (decide 'ironskin'), Readied Stance [doc15-p76]. Pendiente: Cool-headed, Crushing Strength, Skin-changer, Sorcerous Adept, Come here Maggot, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind, There is Always Hope/Fight to the Last.
- Crushing Strength (Poder Brutal 'crush': cadena de impactos F10) [doc10-p81, doc16-p69] en game.js brutalOptions/brutal. Test ok. Pendiente: Cool-headed, Come here Maggot, Skin-changer, Sorcerous Adept, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind, Haleth (There is Always Hope/Fight to the Last).
- Haleth: There is Always Hope (A2 a 6" de Aragorn, evaluado al inicio de la Lucha) y Fight to the Last (+1 Lucha vía m.fPlus, termina al morir Haleth) [doc15-p65]. Test ok. Pendiente: Cool-headed, Come here Maggot, Skin-changer, Sorcerous Adept, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind.
- Sorcerous Adept [doc16-p74] en magic.js (recupera Voluntad con 6 natural al lanzar). Test ok. Pendiente: Cool-headed, Come here Maggot, Skin-changer, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind.
- Come here Maggot! (Goroth) [doc14-p91] redirectWound en inflictWound. LIMITACIÓN: m.noFury marcado pero el poder Fury aún no lo consulta (verificar). Pendiente: Cool-headed, Skin-changer, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind.
- Aclaración: el poder Fury del motor solo da Valor automático (special.js:36), no protege de Heridas; la restricción 'sin Furia' de Come here Maggot! queda registrada en m.noFury sin efecto adicional (verificar contra texto de Fury del reglamento en revisión posterior).
- Cool-headed [doc16-p61] (Acción Heroica gratis con 5+); falta el cambio de tipo de Acción Heroica tras declarar el rival. Pendiente: Skin-changer, For Theoden, Master of Reserves, Gothmog's Right Hand, Cunning Mind, King's Counsel, Chronicler, Healing Herbs, Prognostication.
- Healing Herbs (Oin) [doc10-p43]: acción de movimiento 'heal' (moveOptions0/applyMoveAction). Test ok. Pendiente: Prognostication, Chronicler, Skin-changer, For Theoden, Gothmog's Right Hand, King's Counsel, Master of Reserves, Cunning Mind.
- Skin-changer (Beorn/Grimbeorn) [doc10-p80/81, doc16-p68/69]: cambio de forma al inicio del Movimiento (D6 4+, Poder opcional vía decide 'skinMight'), intercambia Mv/F/S/D/A/C/kw/reglas conservando Poder/Voluntad/Destino/Heridas; no cambia con enemigo en contacto. PENDIENTE: tamaño de peana del oso, Berserk (debe cargar) y no usar Gritos/Acciones Heroicas en forma de oso, Heroic Actions de Beorn en forma oso.
- Chronicler (Ori) [doc10-p41] hook en inflictWound (después de onDeath). Pendiente: Prognostication, For Theoden, Gothmog's Right Hand, King's Counsel, Master of Reserves, Cunning Mind, Berserk.
- Prognostication (Oin) [doc10-p43] en duelRoll (decide 'prognostication'). Pendiente: For Theoden, Gothmog's Right Hand, King's Counsel, Master of Reserves, Cunning Mind, Berserk.
- Gothmog's Right Hand [doc14-p90] y The King's Counsel [doc14-p87]: pago alternativo de Acciones Heroicas con Voluntad ajena (altPayer/payAlt, decide 'altHeroicPay'). Distancia 3" comprobada al declarar. Pendiente: For Theoden, Master of Reserves, Cunning Mind, Berserk del oso.
- Berserk (oso debe cargar si puede; sin Stand Fast!/Acciones Heroicas dadas ni recibidas) [doc10-p81]; Stand Fast! especiales: Beorn/Grimbeorn solo Osos/Beornings [doc16-p68], Brand 12" [doc16-p54], Dragon Emperor todo rango Easterlings (incl. Héroes) [doc16-p72], Dain todo rango Erebor Dwarf (incl. Héroes) [doc16-p60]. Tests ok. Pendiente: For Theoden, Master of Reserves, Cunning Mind, Lord of Dale/Stoic Fighter de Brand, Wall..., y las 21 reglas de legión (data/legion_hooks_pending.txt).
- Reglas de legión hechas: The War Leader (Razgush +1 Lucha vs Elfo), The King of Rohan (Combate Heroico gratis de Helm cada turno), Tyrannical Rule (Stand Fast de Gothmog a Héroes Orcos de Mordor), Charge of the Bear (Carga Monstruosa del oso), Fuelled by Fury (Skin-changer a voluntad, decide 'skinAtWill'). Pendientes legión: Faramir's Rangers, Captured by Gondor, Fight for Us, Destruction of Men (rangos de Gothmog), Riders of Theodred, Look to the Sun, Waypoints, Know All Paths, Leader of the Pack, Ambush, Scouts, Break the Walls, A Bond Forged in War, Heirs/Royal Bloodlines, Venom-back Spiders.
- Legión: Leader of the Pack (Sharku, Combate Heroico gratis), Royal Bloodlines, Fight for Us and Regain your Honour y Followers of the Bear (cuentan como en rango de estandarte; AB.legionBanner en duelRoll). Pendientes legión: Faramir's Rangers, Captured by Gondor, Destruction of Men, Riders of Theodred, Look to the Sun, Waypoints, Know All Paths, Ambush, Scouts, Break the Walls, Bond Forged/Heirs (Combate Heroico del aliado Atrapado), Venom-back Spiders.

## Stoic Fighter (Brand) [doc16-p54]
- Al inicio del Combate, si Brand quedaría Atrapado al perder el Duelo (sin Hacer Sitio posible) puede repetir un D6 del Duelo (`decide 'stoicDuel'`) y un D6 de Herir (primer fallo; se anula al acabar el Combate). Test en `test/abilities.test.js`. 25 suites OK.
- Limitación: el D6 de Herir se repite automáticamente en el primer fallo (no hay `decide`); la dirección de "Atrapado" usa el enemigo más cercano.

## Look to the Sun (Riders of Éomer) [doc15-p89]
- Gancho `lookToSun`: una vez por batalla (decide 'lookToSun'), con Gandalf el Blanco vivo, al inicio de la Fase de Movimiento; ese turno los enemigos en Combate con Caballería amiga que cargó tienen -1 al Duelo (`ABL.lookToSunMod` en duelRoll). Test OK, 25 suites.
- Limitación: se declara al inicio de la fase para cualquier bando con Gandalf (no distingue "su" fase, ya que ambos mueven en la misma).

## Arise Riders of Théoden! + Riders of Theodred [doc15-p71/72/86]
- "Arise Riders of Théoden!" no estaba implementada en ningún sitio: ahora `AB.ariseRiders` (+1 Pelea en turno de Carga, Caballería, a 12" de Théoden) para Capitán/Guerrero/Jinete de Rohan y Guardia Real, en cualquier ejército. Con el gancho `riderTheodred` (Théodred's Guard) Théodred cuenta como Théoden. Test OK, 25 suites.
- Pendiente de verificar: si "Warrior of Rohan" montado cuenta como Caballería en todos los listados (se usa `m.cav`).

## Know All Paths (Paths of the Druadan) [doc15-p95]
- Tirada para ver qué bando hace primero los Movimientos Heroicos: Prioridad 4+ pasa a 3+; el otro bando (1-3) pasa a 1-4 (Prioridad solo con 5+). Si ambos bandos tienen el gancho se anulan (decisión de diseño documentada). `AB.knowAllPaths`; test con `runHeroicMovesT`. 25 suites OK.
- Nota: el umbral base 4+ sigue siendo criterio del motor (el libro lo da implícito en esta regla: coherente con ella).

## Master of Reserves (Guritz) [doc14-p90]
- `ABL.masterOfReserves` (+1/-1, decide 'masterOfReserves') integrado en la tirada de Refuerzos de `matched.js` (`reinforce`): la banda de Guritz siempre; el resto de bandas solo con Guritz en el tablero. Test OK, 25 suites.
- Limitación: el efecto sobre las tiradas de refuerzos de `scenarios.js` (Sharkey, Rufianes, Legiones de Isengard) y sobre la tirada de zona de despliegue no está cableado (escenarios específicos).
- **For Théoden! (Déorwine) [doc14-p85] NO implementada**: el texto es ambiguo (Déorwine "llama" un Combate Heroico sin estar necesariamente trabado y luego se une al combate de Théoden); requiere decidir la interpretación. Pendiente.
- Cunning Mind (Snaga): pendiente (depende de que "no participar en la Acción Heroica" exista como opción; el motor aplica `followersOf` automáticamente).

## Límite de arcos: Faramir's Rangers y Paths of the Druadan [doc14/doc15]
- `validateOpts` ahora admite `bowExemptWb(banda,modelo)`: Rangers of Gondor en bandas lideradas por Faramir/Madril/Damrod no cuentan para el Límite de Arcos (Rangers of Ithilien); Riders of Rohan no cuentan en Paths of the Druadan. Test en `armies.test.js`. 25 suites OK.
- Como ya hacía Variags, los exentos se excluyen también del total de Guerreros (criterio coherente con "no cuentan").

## Gothmog: The Age of Men is Over / The Time of the Orc has Come / The Destruction of Men [doc14-p112]
- Age of Men: Gothmog y Mordor Orcs amigos a 3" (12" con Destruction of Men) → +1 Herir contra Hombres (Odio (Hombre), sin duplicar si ya tienen Odio Hombre) en `ABL.woundPlus`.
- Time of the Orc: una vez por partida, al inicio de la Lucha (`decide 'timeOfOrc'`); ese turno los Mordor Orcs a 12" de Gothmog (todo el tablero con Destruction of Men) repiten Herir fallidos (`ABL.rrAll`). Test OK, 25 suites.
- Limitación: la repetición exige que Gothmog siga vivo en cada Golpe (no se fija al declarar).

## Break the Walls (Assault upon Helm's Deep) [doc15]
- Gancho `breakWalls` (nivel de bando vía `S.bonus[side]`): la Balista de Isengard repite un Impactar fallido y puede repetir la tirada de Dispersión (`decide 'breakWallsScatter'`); carga de demolición: se tiran dos dados y se elige uno (`decide 'breakWallsCharge'`, el Dud se suma a cada dado). Test en `siege.test.js`. 25 suites OK.
- Corregido: la repetición de Dispersión es opcional y se permite con cualquier resultado (decide la IA/jugador); una repetición única.

## Venom-back Spiders (Assault on Lothlórien) [02-p158, doc16-p98]
- Definición hallada en el libro principal p158 (Ashrak): Venom-back = Araña Gigante + regla Venom (+2 pts normalmente; gratis en esta legión con Ashrak). `assembleLegion` pone `sr.Venom` (y `venomBack`) a las Arañas Gigantes cuando hay Ashrak y el jugador elige la mejora «Venom-back Spiders»; sin Ashrak o sin elegirla, no. Test en `legions.test.js`. 25 suites OK.
- Nota: la mejora es OPCIONAL (el jugador la elige), no automática.

## Waypoints (Paths of the Druadan) [doc15]
- Gancho `waypoints`: `AB.placeWaypoints` coloca 3 marcadores por bando con el gancho (`decide 'waypointPlace'`, cuadrícula de 3") al empezar el primer turno; `AB.onWaypoint` → los modelos de Rohan a 6" (desde el borde de peana, marcador 25 mm) no pagan terreno difícil (`terrain.difficultExtra`, aplica a mover y cargar). Test OK, 25 suites.
- Limitación: los marcadores se colocan al empezar el primer turno, no "antes de desplegar" (el despliegue ya ocurre en createGame); la distancia se evalúa en la posición de inicio del movimiento.

## For Théoden! (Déorwine) · A Bond Forged in War · The Heirs to the Kingdoms [doc14-p85, doc16]
- `ABL.freeJoin(S,h)`: Combate Heroico gratis (sin Poder) cuando Théoden está Trabado a ≤12" de Déorwine, o cuando Dáin/Brand (Thorin III/Bard II) estaría Atrapado (`wouldBeTrapped`, mismo criterio que Hacer Sitio) y el compañero es el Héroe. Tras ganar el Combate Heroico, el movimiento posterior de ese Héroe se restringe con `ABL.joinOptions`: cargar contra un enemigo trabado con el aliado si es posible; si no, el movimiento que más lo acerque. Test OK, 25 suites.
- INTERPRETACIÓN documentada (texto ambiguo): el Héroe debe estar él mismo Trabado para declarar el Combate Heroico (como cualquier Combate Heroico del libro); "Atrapado al inicio de la Lucha" se evalúa en el momento de declarar, no al comienzo de la fase.

## IA: decisiones opcionales nuevas aprendidas por autojuego
- `ai/features.js`: featurizadores propios para masterOfReserves, breakWallsCharge, waypointPlace, stoicDuel y un `default` mucho más informativo (estado de la partida: proporción de modelos, turno, Poder/Heridas/enemigos cercanos del actor, valor sí/no) que cubre recklessFighter, ironskin, maggot, skinMight, skinAtWill, prognostication, altHeroicPay, chronicler, lookToSun, timeOfOrc, breakWallsScatter, etc. (compatible: conserva las 2 primeras características del default anterior).
- `ai/selfplay.js`: `sideOf` ahora asigna el bando correcto a los contextos nuevos (hero, brand, gothmog, oin, h, charge, engine); antes caían en el bando con Prioridad y entrenaban al bando equivocado.
- Humo: `node ai/train.js 6 7 0.05` corre sin errores. Falta entrenar a escala (cientos de partidas) y comprobar niveles Fácil/Medio/Difícil.

## Ambush (Wolves of Isengard) [doc15]
- Primer turno de Maelstrom of Battle (`S.reserve`): si solo UN bando tiene el gancho `ambush`, elige ganar o perder la Prioridad (`decide 'ambushPriority'`, null = tirada normal); si ambos, tirada normal. Los modelos con el gancho que entran por refuerzos (`matched.js`, ambas rutas de llegada) conservan `noCharge=false` y pueden cargar el turno que entran. Test OK, 25 suites.
- Pendiente de esta regla: "si falla la prueba de Valor para cargar a un enemigo que causa Terror, aun así mueve pero no puede cargar" (depende de la gestión de Terror al cargar del motor; no verificada).

## Scouts (Wolves of Isengard) [doc15]
- `scoutsStart` (game.js, antes de la primera Prioridad): D6 (visible, `scouts`), el jugador/IA elige hasta D6 Guerreros con el gancho (`decide 'scoutsPick'`), mueven con `moveGroup` sin poder cargar (`noCharge`, y la ZC enemiga ya impide acabar a 1") y disparan (`freeShoot`); luego se restablecen `moved/shotDone/fired/noCharge`. Test OK, 25 suites.
- Limitación: no se implementa la variante "en escenarios con refuerzos, tirar para entrar antes del turno 1, repitiendo resultados que retrasen la entrada, cada uno como banda individual".

## Captured by Gondor (Rangers of Ithilien) [doc14]
- `validateOpts.check` (nuevo en `matched.js`/`armies.js`): Samwise solo con Frodo; Smeagol solo con Frodo y Sam; Frodo/Sam/Smeagol no lideran Guerreros; y los presentes deben ir juntos en una sola banda (propia o la de Faramir). La parte "luchan junto a Faramir si hace falta" es narrativa. Test OK, 25 suites.

## Cunning Mind (Snaga) [doc15-p73]
- En Movimiento/Marcha Heroica de un Héroe amigo, Snaga decide si participa (`decide 'cunningMind'`); si no, no pierde su movimiento (no se le marca `moveForgone`) y actúa normal después; si participa, no tiene que acabar a 6" del Héroe (`f.mr=null`). Test OK, 25 suites.
- Limitación: solo cubre Movimiento y Marcha Heroicos (donde los amigos "participan" en el motor); otras Acciones Heroicas con seguidores no existen como participación opcional.

## Resumen de pendientes tras esta tanda
- Legiones: todas las reglas de data/legion_hooks_pending.txt cableadas o documentadas (parciales: Scouts sin variante de refuerzos; Ambush sin la parte de Terror; Master of Reserves sin escenarios de scenarios.js).
- Habilidades Hobbit nombradas: restan ~90 de data/hobbit_abilities_pending.txt (priorizar por frecuencia en legiones).
- IA: entrenar a escala (cientos de partidas) y validar niveles Fácil/Medio/Difícil.

## Habilidades nombradas (lote): Venerable, Lumbering, Supreme Agility, Show No Mercy, Bone-breaker, Longbeard, Inspiring Presence, Lord of Lorien
- Venerable (Dáin, doc16-p60): Jump/Leap/Climb con dos dados y el menor (`terrain.moveTest`). Lumbering (Bombur, doc10): repite 6 en Jump/Climb (no Leap; sin Movimientos Heroicos pendiente de verificar). Supreme Agility (Acólito, doc16): +2 a Jump/Leap/Climb y supera automáticamente En Medio al golpear tras barrera. Show No Mercy (Rutabi): repite Herir contra Atrapado. Bone-breaker (Razgush): el enemigo no obtiene bonus de arma élfica en el desempate. Longbeard (Balin, doc10): 1 Voluntad para repetir el D6 de Prioridad (`decide 'longbeard'`). Inspiring Presence (Helm, doc15): +1 Pelea a Guerreros de Rohan a 6". Lord of Lorien (Celeborn): Stand Fast 12" ya estaba en la tabla SF. Test OK, 25 suites.
- Pendiente: Lumbering "no puede llamar Movimientos Heroicos" (falta bloquear en `heroicOptions`); Horn of the Hammerhand (Terror al cargar); The Hammerhand (puños + Bash); Phalanx; Steadfast (Bofur).

## Habilidades nombradas (lote 2): Weapon Master, Weapon Synergy, Phalanx, Horn of the Hammerhand, Lumbering
- Weapon Master (Dwalin/Nori/Dori/Glóin, doc10): nunca desarmado y sin -1 al Duelo por arma a dos manos (`duelMod`). Weapon Synergy (Nori): repite un dado de Duelo (`decide 'stoicDuel'`) y un dado de Herir por Combate (reutiliza el mecanismo de Stoic Fighter). Phalanx (Rutabi/Easterlings, doc16): pica+escudo sin penalización (la parte de Hacer Sitio a dos modelos queda pendiente). Horn of the Hammerhand (Helm, doc15): Terror el turno que carga (`terrorFor`). Lumbering (Bombur): no puede llamar Movimientos Heroicos (`heroicOptions`). Tests OK, 25 suites.
- Pendiente: The Hammerhand (puños+Bash), Beefy (Bash sin maza), Steadfast (Bofur), King's Axeman (Dwalin), A Good Sort Really (Dori), Raising Spirits (Bombur), Embedded Axe-blade (Bifur), Phalanx Make Way doble.

## Habilidades nombradas (lote 3): Beefy, The Hammerhand, Raising Spirits
- Beefy (Bombur, doc10) y The Hammerhand (Helm, doc15): el Golpe Especial Machacar (Bash) queda disponible en `specialStrike` aunque no lleven maza (`optsFor`). Raising Spirits (Bombur, doc10): acción de movimiento `raiseSpirits` una vez por turno sobre un Héroe amigo en contacto con Voluntad gastada; D6 4+ recupera 1 (`ABL.applyRaise`). Tests OK, 25 suites.
- Pendiente: The Hammerhand "pelea con los puños en vez de espada" (arma/estadísticas de puños no modeladas, solo el Bash); Steadfast (Bofur), King's Axeman (Dwalin), A Good Sort Really (Dori), Embedded Axe-blade (Bifur); Phalanx Make Way doble.

## Steadfast (Bofur) [doc10]
- Tras la prueba de Resistir (que debe hacerse primero), si falla, Bofur tira D6: 2+ ignora el efecto (Poder puede modificar). Integrado al final de `magic.resist`. Test OK, 25 suites.
- Limitación: solo actúa cuando Bofur es el modelo que intenta resistir (`whoResists`); si el jugador/IA elige a otro o a nadie, no se tira Steadfast (la regla se aplica a todo Poder/regla que le tenga como objetivo). Para otras "reglas especiales" que le afecten no hay gancho genérico aún.

## Habilidades nombradas (lote 4): The King's Axeman (Dwalin), Embedded Axe-blade (Bifur)
- The King's Axeman [doc10]: al inicio de cada Combate, Infantería: `decide 'kingsAxeman'` → hacha en cada mano (Ataques = 4, agarre a una mano) o hacha a dos manos (Weapon Master evita el -1). `m.kaA` en `fx`.
- Embedded Axe-blade [doc10]: si Bifur gana el Combate puede (`decide 'embeddedAxe'`) cabecear con un solo Golpe en vez de golpear normal (el doble Golpe por Atrapado se mantiene); si hiere, `axeRemoved` y desde entonces puede llamar un Movimiento Heroico por turno sin gastar Poder. Tests OK, 25 suites.
- Pendiente: A Good Sort Really (Dori/Bilbo comparten Poder/Voluntad/Destino); Phalanx Make Way doble; el resto de la lista de `data/hobbit_abilities_pending.txt` (ver nombres con `grep` contra engine/).

## IA: entrenamiento (autojuego, REINFORCE) tras ampliar decisiones
- `node ai/train.js 3000 21 0.05` (≈52 s) → total ≈4.5k partidas. Evaluación vs aleatoria (40 partidas, temp 0.5): weights_100 (Fácil) 21-8-11, weights_400 (Medio) 24-5-11, weights_1500 (Difícil) 25-2-13, weights_latest 25-0-15 (victorias-derrotas-tablas). Los tres niveles siguen siendo grados de entrenamiento crecientes.
- Pendiente: mapa de niveles a puntos de control actualizados (p. ej. guardar weights_3000/6000 como nuevo Difícil), y escenarios con las nuevas decisiones (Lord/legiones) en `ai/scenario.js`; auditoría de reglas en autojuego (oráculo) solo cuando el usuario lo decida.

## Habilidades nombradas (lote 5): Cloud of Birds, Keen Sight, Favour of the War Chief, Bloodoath, Helm of the Dragon Emperor
- Cloud of Birds (Crebain, doc15): solo se les impacta con 6 natural (`shoot`). Keen Sight (Crebain): los enemigos a 12" de un Crebain no se benefician de Acechar (`ignoresStalk(S,observador,acechador)`; `los.js` pasa ahora al acechador). Favour of the War Chief (Huscarl, doc15): +1 Pelea como apoyo a 3" de un Héroe Dunlending. Bloodoath (Oathmaker, doc15): Wild Men a 6" son Fearless (`autoPass`). Helm of the Dragon Emperor (doc16): Resistant to Magic (`magic.free`). Tests OK, 25 suites.
- Pendiente de la lista manual: Spectral Walk (agua), Pennant of the Dead, We Will Die For Saruman (palabra clave Isengard), Dunlending War Axe (lanza/hacha), Emperor's Glaive (lanza élfica+Feint+Shielding sin escudo), Royal Palanquin (cuenta como un modelo para el Punto de Ruptura), Servant of Mordor (composición), Raging Beast/Pack Master/Deadly Union (Azog), A Good Sort Really, Phalanx Make Way doble.

## Lote 6 (Hobbit)
- The Emperor's Glaive [16-p72]: lanza élfica; ofrece Finta (si su Pelea ≥ la mayor enemiga, como Finta/Estocada) y permite Escudo sin escudo (`shieldOK`). Cuenta como lanza para apoyar. Limitación: "no puede apoyar montado en la Palanquina" no modelado.
- Dunlending War Axe [15-p78]: cuenta como lanza para apoyar (`isSpear`); en pelea propia usa su arma de hacha a dos manos. Test en `abilities.test.js`.
- Pendiente: Pennant of the Dead, Spectral Walk, We Will Die For Saruman, Royal Palanquin, Servant of Mordor, Azog (3), A Good Sort Really, Phalanx Make Way doble.

## Lote 7 (Hobbit)
- We Will Die For Saruman [15-p77]: los Wild Men del mismo ejército ganan la palabra clave Isengard al crear la partida.
- Raging Beast [11-p78]: el Huargo Blanco pasa siempre las pruebas de Valor (aplicado siempre: Azog montado/desmontado; la parte "al desmontar" queda cubierta, ya que montado no actúa por separado).
- Spectral Walk [14-p87]: el terreno `water` no es difícil para él (`terrain.difficultExtra` filtro). Test de agua específico pendiente.
- Pendiente: Pennant of the Dead, Royal Palanquin, Servant of Mordor (validación), Pack Master, Deadly Union, A Good Sort Really, Phalanx Make Way doble.

## Lote 8 (Hobbit)
- A Good Sort Really [10-p42]: Bilbo Master Burglar a 3" de Dori presta Poder (`mightBoost`) y Destino (`fateSave`) de Dori como propios (se presta lo necesario y lo no usado vuelve). LIMITACIÓN: Voluntad (conjuros/Resistir/Acciones Heroicas) aún no comparte.
- Servant of Mordor [15-p73]: `validateForce` rechaza seguidores no Orcos en la banda de Snaga.
- Deadly Union / Pack Master / Raging Beast (Azog) [11-p78]: Azog en Huargo Blanco es UN solo modelo con un único perfil (reservas ya compartidas); el desmontarse no está modelado, por tanto Pack Master no aplica aún.
- Royal Palanquin [16-p72/74]: la tripulación de la Palanquina no está modelada como modelo aparte; la regla de Break Point queda pendiente hasta modelarla.
- Pendiente: Pennant of the Dead, Phalanx Make Way doble, lista data/hobbit_abilities_pending.txt.

## Lote 9 (Hobbit)
- Pennant of the Dead [14-p87]: los Espíritus aliados a 3" de un Heraldo con la regla ganan 1 dado gratuito de Resistir (Resistant to Magic) en `magic.resist`. Test solo comprueba que no rompe (sin aserción numérica).
- Phalanx doble Hacer Sitio [16-p72]: `makeWayPairs` + decisión `makeWay2`: si un Easterling Falange a pie pierde el Duelo y no puede retroceder, hasta dos modelos Falange más se apartan. `wouldBeTrapped` lo tiene en cuenta. Sin test específico de posiciones aún.
- Pendiente: Voluntad compartida de A Good Sort Really, Palanquin, lista `data/hobbit_abilities_pending.txt`.

## Lote 10 (Hobbit) — comparación reglas manuales vs motor
Sin cablear tras este lote: Lord of the West (remite a p61, no extraído), Army composition (Brand), Barazantathul (hacha Master-forged, solo perfil de arma), Royal Palanquin, Pack Master/Deadly Union (Azog, ver lote 8), The Beasts of Mirkwood (composición), Progeny (Reina Araña), Spider Webs (Mirkwood Spider).
- Lord of Lorien [11-p72]: Stand Fast de Celeborn 12" (`armybonus.standFast`). Test sin aserción de rango (solo carga).
- War Leader of the North [16-p80]: Odio (Elfo) a Capitanes Orcos/Guerreros Orcos/Jinetes de Huargo del mismo ejército al crear la partida. Limitación: la restricción de su banda (solo ciertas tropas) no validada.
- Mattock [10-p29]: Golpe Especial Machacar o Perforar (`optsFor`).

## Lote 11 (Hobbit)
- Spider Webs [10-p116]: Mirkwood Spider dispara telarañas (arma arrojadiza 8", `T.MISSILE['Spider Webs']`); impactado → Paralizar sin tirar para Herir; un Héroe puede gastar Destino (4+) para esquivar (`webDodge`). Limitación: In the Way se aplica como un disparo normal. Test en abilities.test.js. Corregido: `shoot` leía la tabla antes de que `canShoot` asignara el arma.
- Pendiente: Progeny (Reina Araña), Voluntad compartida de A Good Sort Really, tests reales de Pennant/Phalanx/Lord of Lorien.

## Lote 12
- Tests con aserción: Pennant of the Dead (1 dado gratis de Resistir a 3", 0 lejos) y Lord of Lorien (Stand Fast a 10" para Celeborn). Phalanx doble Hacer Sitio sigue sin test de posiciones.

## IA — entrenamiento (lote 13)
- `train.js 6000` (total 10852 partidas de autoaprendizaje). Eval vs aleatoria (40, temp 0.5): weights_latest 32-1-7 (antes 25-0-15). Copiado como `ai/weights_10000.json` = nuevo Difícil. Fácil/Medio siguen siendo weights_100/400 (Medio podría pasar a weights_1500).
- Niveles reasignados: Fácil `weights_100` (temp 1.2), Medio `weights_1500` (0.8), Difícil `weights_10000` (0.3). Eval vs aleatoria (40, temp 0.5): 21-9-10, 28-0-12, 27-2-11 (ruido de muestra: 1500 y 10000 son parecidos; falta medir Difícil vs Medio directamente con partidas largas). Progeny requiere invocar modelos (Broodling existe como perfil, sin mecánica de invocación en el motor): pendiente.

## Lote 14
- Progeny [10-p115]: `progenyStart` al inicio de la Fase de Movimiento (decisión `progeny` 0..Voluntad); un Broodling por punto, a ≤3" de la Reina y sin contacto con enemigos; no cuenta para la Ruptura (`removeModel`: `broodling`). LIMITACIONES: se decide al inicio de la fase, no "en cualquier momento"; `S.start` no cambia (correcto: no cuentan); Broodlings pueden mover y cargar (no llevan marca de recién llegados). Test: crea 2 Broodlings y gasta 2 de Voluntad.

## Lote 15
- A Good Sort Really [10-p42]: además de Poder y Destino, Voluntad compartida en Resistir (`magic.resist`) y en la subida de Valor (`courageTest`), vía `ABL.goodSortLend` (presta la reserva de Dori y reintegra lo no gastado). LIMITACIÓN: no cubre lanzar conjuros ni pagar Acciones Heroicas con Voluntad.
- Test: Broodling no suma bajas (Ruptura) [10-p115].

## Lote 16 — hallazgo
- Las 11 listas de ejército Hobbit (`data/hobbit_armies.jsonl`: Shire, Sharkey's Rogues, Erebor Reclaimed, Garrison of Dale, Lothlórien, Halls of Thranduil, Beornings, Easterlings, Mordor, Dark Denizens, Battle Company) NO están conectadas a `assembleForce`/`validateForce` (ni composición, ni Bonus de ejército, ni matriz de alianzas del Hobbit).
- Por tanto "Army composition" (Brand [16-p54]: sin Girion; matriz propia de Garrison of Dale, Thorin III [16-p61]), "The Beasts of Mirkwood" (Razgush [16-p80]) y los Bonus de ejército Hobbit quedan pendientes de ese bloque.
- "Lord of the West" (Celeborn [11-p72]) remite a p.61 de ese libro: el texto extraído de `rulesapp/text/11/061.txt` es OCR ilegible; hay que releer la imagen `out/img/11/061.jpg`.
- Plan: (1) leer imagen 11/061; (2) registrar listas Hobbit como ejércitos en armies.js con su composición y Bonus; (3) matrices de alianza Hobbit; (4) validaciones de composición (Girion/Brand, Thorin III, Razgush).
- Lord of the West: intenté localizar la p.61 en las imágenes `rulesapp/out/img/11/` (la numeración de archivo no coincide con la impresa: 046→51, 047→52, 052=Garrison, 056→71); no apareció en el OCR de doc 11/16. Pendiente: localizar la página impresa 61 del doc 11 (probablemente entre 052 y 056) y leerla.

## Lote 17
- Army composition (Brand [16-p54], Thorin III [16-p61]): `armies.hobbitPairLevel` + `validateForce`: con Brand/Bard II, Garrison of Dale ignora la matriz (Histórico con Erebor Reclaimed si hay Dain/Thorin III; Conveniente con la lista de 13 ejércitos; Imposible con el resto) y no puede llevar a Girion; con Dain/Thorin III, Erebor Reclaimed análogo y no puede incluir los 8 Héroes listados. Tests en `armies.test.js`. PENDIENTE: cambio de palabra clave Iron Hills→Erebor, "Dwalin sin War Goat", y el resto de listas Hobbit (Bonus de ejército, composición) sin conectar.

## Lote 18 — análisis (sin cambios de código)
- Los Bonus de ejército Hobbit (`hobbit_armies.jsonl`) chocan por nombre con las listas del libro principal (`BONUS['Lothlorien'|'Mordor'|'The Easterlings'|'The Shire'|"Sharkey's Rogues"]` ya existen para las listas LotR). Para no pisarlos hay que registrar las listas Hobbit con claves propias (p. ej. 'Lothlorien (Hobbit)') con su propia matriz de alianzas del libro Hobbit (doc 16, pág. de "Allies Matrix"), que aún no está extraída (las únicas reglas de alianza Hobbit transcritas son las de Brand/Thorin III).
- Faltan además en el motor: Du Bekar! (Erebor), Beasts of Mirkwood (bandas sin Héroe), Dwalin sin War Goat, cambio Iron Hills→Erebor (ver [16-p61]).
- Siguiente paso: localizar las páginas de matriz de alianzas del doc 16 (imágenes en rulesapp/out/img/16/), transcribirlas, y registrar las 11 listas Hobbit con claves propias.

## Lote 19
- Corrección del análisis anterior: `data/alliances.json` YA contiene las listas Hobbit en `matrix_good/evil` (Garrison of Dale, Erebor Reclaimed, Halls of Thranduil, Dark Denizens, Lake-town, Iron Hills…); no hace falta otra matriz. Las colisiones de nombre (Lothlorien, Mordor, Easterlings, Shire) son la misma lista en la matriz. El doc 16 no contiene texto de matriz propio.
- Bonus de ejército Garrison of Dale [16-p53]: Capitanes y Guerreros de Dale, Disparo 3+ (`BONUS` build). Test en armies.test.js.
- Siguen sin Bonus en `BONUS`: Erebor Reclaimed (Du Bekar! no existe en motor), Halls of Thranduil (+1 Herir cerca de Thranduil y Rangers fuera del Límite de arcos), Dark Denizens (bandas sin Héroe), Lake-town/Iron Hills/Army of Thror/Thorin's Company/Goblin-town/Azog etc. (hay que mirar sus páginas de lista en docs 10/11/13/14/15/16).

## Lote 20
- Du Bekar! [11-p33]: cuenta como en rango de estandarte a 6" de Thorin Oakenshield K.U.M. (`legionBanner`); en Erebor Reclaimed también Dain Ironfoot K.U.M. cuenta como Thorin [16-p59]. Bonus «Will you follow me, one last time»: los Dwarf Erebor ganan Du Bekar! (`BONUS['Erebor Reclaimed']`). Texto OCR de la regla parcial (solo la parte del estandarte). Lothlórien ya tenía Resistant to Magic (BONUS existente).
- Siguen: Halls of Thranduil, Dark Denizens (bandas sin Héroe), Erebor: Iron Hills→Erebor y Dwalin sin War Goat.

## Lote 21
- Halls of Thranduil [16-p63]: hook `thranduilStrike` (`BONUS`): Palace Guard / Mirkwood Elf (y Captain) / Mirkwood Cavalry a 3" de Thranduil +1 Herir con Golpes (`legionPlus`); Mirkwood Rangers fuera del Límite de arcos (`validateOpts.bowExempt`). Test en abilities.test.js (el filtro por nombre `^(Palace Guard|Mirkwood Elf|Mirkwood Cavalry)` cubre también los Capitanes con nombre "... Captain" solo si su nombre empieza así: revisar nombres reales de los Capitanes).
- Siguen: Dark Denizens (bandas sin Héroe), Erebor: Iron Hills→Erebor y Dwalin sin War Goat.

## Lote 22
- Beasts of Mirkwood (Dark Denizens) [16-p83]: con la Reina Araña en el contingente, bandas sin Héroe si son solo Wargs (≥6), solo Arañas (≥2) o mezcla (≥10) (`validateOpts.captainless`). Test en armies.test.js. Nombres Mirkwood de la regex de Thranduil verificados contra los perfiles (Palace Guard (Captain), Mirkwood Elf, Mirkwood Cavalry).
- HALLAZGO: `A.CAT` no contiene ningún perfil Hobbit (la composición Hobbit —Palace Guard, Mirkwood Elf…— solo vive en `engine/hobbit.js`/data); `assembleForce` no puede montar aún estas fuerzas por nombre. Las reglas de ejército Hobbit son por tanto validables solo con estructuras de prueba hasta registrar los perfiles Hobbit en CAT.
- Siguen: Erebor Iron Hills→Erebor, Dwalin sin War Goat; registrar perfiles Hobbit en CAT.

## Lote 23
- Perfiles Hobbit registrados en `A.CAT` (`registerHobbit`, final de armies.js): docs 10, 11, 13, 16, 17 (CAT 275 → 442); los docs 14/15 (Legendary Legions) se siguen montando en legions.js. Sin colisión difusa con perfiles LotR. Forma: P (Sh=6 sin disparo), kw, hero, tier (Legend 1, Valour 2, Fortitude 3, Minor 4), heroic, sr = nombres de reglas+estándar. LIMITACIONES: `pts:0` (los puntos no están transcritos de forma fiable), sin `options` (mejoras de equipo no modeladas en CAT), `wargear` vacío (el arma sale del defecto del motor: espada). Test: assembleForce monta Brand + 3 Guerreros de Dale sin errores.
- Pendiente: puntos y opciones de equipo de los perfiles Hobbit (OCR ilegible en parte: releer imágenes por doc), Erebor Iron Hills→Erebor, Dwalin sin War Goat.

## Lote 24
- Dain K.U.M./Thorin III [16-p61]: en Erebor Reclaimed los modelos con palabra clave Iron Hills pasan a Erebor (`assembleForce`, antes de los Bonus, por lo que Du Bekar! de Erebor los alcanza). Test: con Dain → Erebor; sin él → Iron Hills.
- Dwalin sin War Goat [16-p61]: `validateForce` añade error si Dwalin lleva montura Goat. LIMITACIÓN: sin test (los perfiles CAT Hobbit aún no tienen `options` de montura; la detección usa `m.mount`).
- Siguen: puntos y opciones de equipo de los perfiles Hobbit en CAT.

## Lote 25 — decisión sobre puntos Hobbit
- Intento de extraer puntos con regex del OCR de página: 51/261 hallazgos y varios absurdos (870, 8, 15, 675…). NO se aplican (no se asume ni aproxima). Los `pts` de perfiles Hobbit en CAT quedan en 0 hasta transcribirlos de las imágenes (≈100 páginas de docs 10/11/13/16/17), tarea aplazada tras las funciones de IA/objetivos.
- Prioridad siguiente (petición principal del usuario): decisiones de IA por autoaprendizaje en objetivos, sacrificio de unidades, retirada, forzar al rival y posicionamiento (ai/features.js, ai/scenario.js), más entrenamiento y reasignación de niveles.

## IA — lote 26 (objetivos, retirada, posicionamiento)
- AUDITORÍA: el autojuego era solo una escaramuza sin objetivos (`ai/scenario.js`), por lo que defensa/ataque de objetivos, sacrificio y posicionamiento no podían aprenderse. Las decisiones de movimiento/carga/disparo/golpes/Poder/Destino ya eran aprendidas (`S.decide` + featurizers).
- Cambios: `ai/scenario.js` mezcla por semilla escaramuza + Dominación + Mantener el terreno + Capturar y controlar con objetivos reales de Partida Igualada [05] (`S.scenario`, `S.objectives`, líder = Héroe); `ai/selfplay.js` fija el escenario y, al límite de turnos, decide por PV del escenario (`matched.winner`); `ai/features.js` `fMove` ganó 13 rasgos al final (distancia/mejora al objetivo más cercano, aliados/enemigos junto a él, sobre el objetivo, objetivo propio, disputado, retirada hacia los suyos, amenaza a 12", Héroe-hacia-objetivo, herido cerca del enemigo) — pesos antiguos siguen siendo válidos (relleno con ceros).
- Entrenamiento: `train.js 3000` (total 13852). Eval vs aleatoria (40 partidas con escenarios, temp 0.5): antes 24-5-11, ahora 29-5-6. Checkpoint `ai/weights_14000.json` (candidato a Difícil).
- Test `test/aiscen.test.js`.
- LIMITACIONES: sacrificar unidades y forzar decisiones del rival se aprenden solo de forma indirecta (rasgos de amenaza/posición y retorno final); aún no hay rasgos explícitos de "unidad prescindible" ni de "cebo" (p. ej. cargas que obligan al rival a gastar Poder), ni Perfiles de Partida Igualada reales en el autojuego.

## IA — lote 27
- `ai/features.js` `fMove`: 9 rasgos nuevos al final (sacrificio/cebo/forzar rival): unidad prescindible (poco valor), avance sacrificial, héroes rivales atraídos al alcance, cobertura de héroes propios, carril de carga bloqueado, atracción de enemigos, apoyo de aliados. Los pesos antiguos siguen valiendo (relleno con ceros). Siguen siendo solo rasgos: la decisión sale del autoaprendizaje.
- Entrenadas +4500 partidas (total 18352, `ai/weights_18000.json`). Evaluación vs aleatoria (40 partidas, ruidosa): 23-11-6 (nuevo) vs 25-11-4 (`weights_14000`); cara a cara 3-0-37 (casi todo tablas). Sin evidencia de mejora: Difícil sigue en `weights_14000`.
- Pendiente: partidas más decisivas (más turnos/escenarios con fuerzas reales) para medir sacrificio y cebo; evaluación con más partidas.

## IA — lote 28
- Hallazgo: el autojuego puro caía en un punto muerto pasivo (IA vs IA: 0 bajas, tablas). `ai/train.js` ahora usa liga: 1/3 autojuego, 1/3 contra aleatoria, 1/3 contra el punto de control 1500 (`LEAGUE=0` la desactiva); solo se entrena al bando aprendiz.
- +5000 partidas (total 23352, `ai/weights_23000.json`): vs 1500 (24 partidas) 3-0-21 (antes 0-0-30); vs aleatoria en la tabla de la siguiente evaluación.
- Pendiente: más entrenamiento con liga, reasignar Difícil si supera a 14000 de forma clara.

## IA — lote 29
- Liga +3500 partidas (total 26852, `ai/weights_27000.json`): vs 1500 4-0-20, vs 14000 2-0-22, vs aleatoria (temp 0.3) 19-5-6. Niveles: Fácil `weights_100` (temp 1.2), Medio `weights_1500` (0.8), Difícil `weights_27000` (0.3; copia en `ai/weights_hard.json`).
- Pendiente: medir con más partidas (tablas dominan), rasgos de sacrificio aún sin ablación.

## IA — lote 30
- +3500 liga (total 30352, `weights_30000`): vs 27000 1-0-29, vs aleatoria 18-9-3 (27000: 19-5-6). Sin mejora clara: Difícil se queda en `weights_27000`. Estancamiento: siguiente paso, ablación de rasgos de sacrificio y partidas con más fricción.

## IA — lote 31
- Ablación (`NOSAC=1` pone a 0 los 9 rasgos de sacrificio/cebo en evaluación): `weights_27000` vs aleatoria 20-5-5 con rasgos, 17-8-5 sin ellos. Indicio débil (30 partidas) de que aportan; la IA los usa. Falta entrenar sin ellos desde cero para una ablación limpia.

## IA — lote 32
- `train.js` acepta `WDIR` (carpeta de pesos) para ablaciones sin tocar `ai/`. Ablación limpia: dos copias desde 1500, +3200 partidas de liga cada una; sin rasgos de sacrificio (`NOSAC=1`) 21-3-6 vs aleatoria; con rasgos 21-4-5. Sin diferencia medible contra rival aleatorio: el valor de sacrificio/cebo no se demuestra con este rival; haría falta medirlo contra IA fuerte con más fricción.
- Test nuevo `test/aitrain.test.js` (liga + `WDIR`, no modifica `ai/weights_latest.json`). Pendiente: medir sacrificio/cebo contra IA fuerte.

## IA — lote 33
- `train.js` acepta `OPP` (pesos del rival de la liga). Ablación contra IA fuerte (entrenar desde 1500 ~2700 partidas contra `weights_27000`): sin rasgos de sacrificio 0-0-30, con rasgos 2-0-28 (cara a cara vs 27000). No concluyente: >90 % tablas entre IA fuertes. Para medir sacrificio/cebo hace falta un árbitro menos plano (p. ej. puntuar bajas por valor en puntos o más escenarios con PV).

## IA — lote 34 (pasividad)
- Hallazgo importante: `weights_27000` es PASIVA entre IA (0 bajas, 12 turnos quietos): en `selfPlay` el peso de «dejar de mover» en `selectMovingModel` (+0.64 frente a −0.64 por mover) y el de acercarse al enemigo (−1.1) se aprendieron al entrenar contra aleatoria/autojuego (quedarse y recibir la carga es rentable). Vs aleatoria gana por eso; entre IA fuertes todo son tablas. Los niveles actuales pueden ser demasiado pasivos para una partida real.
- Cambios en `ai/selfplay.js` `ret`: castigo −0.8 a partidas sin ninguna baja ni PV decisivo, valor de bajas por puntos/Heridas/héroe (`lossV`), sombreado por PV del escenario (0.6·margen). `adjudicate` usa el mismo valor. `train.js`: `OPP`, `WDIR`, `EPS` (exploración), liga.
- Reentrenando desde 27000 con `selectMovingModel` y «acercarse» a cero en copia `/tmp/act` (WDIR): el peso de parar baja a 0.06 pero sigue pasiva tras ~1200 partidas (las partidas con movimiento son 5× más lentas). Siguiente: más tandas, y si no se rompe, aleatorizar el rival con liga contra una IA agresiva en vez de aleatoria.

## IA — lote 35 (rompe la pasividad)
- `selectMovingModel` recibe `left` (modelos aún por mover) y 2 rasgos nuevos para «dejar de mover» (`ai/features.js`, `engine/game.js`); reinicio total de los pesos de `moveAction` y `selectMovingModel` y reentreno con liga (rival 1500, lr 0.15, ~1000 partidas) en `ai/act_wip`.
- Resultado: ya hay combate (44 bajas en 6 partidas IA vs IA, antes 0). `ai/weights_act1.json`: vs aleatoria 24-4-2, vs 27000 21-6-3 (30 partidas, temp 0.3). Candidato a Difícil. Pendiente: más tandas desde act_wip, reasignar Fácil/Medio por checkpoints de este nuevo linaje.

## IA — lote 36 (niveles nuevos)
- `ai/weights_act2.json` (+600 partidas desde act1): vs act1 23-5-2, vs aleatoria 25-2-3. Niveles en `ai/levels.json`: Fácil act1 temp 1.5, Medio act1 temp 0.6, Difícil act2 temp 0.25 (copia `ai/weights_hard.json`). Entre niveles (20 partidas): Difícil-Medio 15-2-3, Medio-Fácil 14-4-2, Difícil-Fácil 12-5-3. Reemplaza al linaje pasivo (27000). Test `test/ailevels.test.js`.
- Pendiente: seguir entrenando act3.. (liga contra act2), rasgos de sacrificio/cebo ahora con combate real para medir con ablación.

## IA — lote 37
- `weights_act3` (+450 partidas, liga contra act2): vs act2 20-7-3. Difícil = act3 (`ai/levels.json`, copia `weights_hard.json`). Las partidas con combate son lentas (~450 por tanda de 95 s).

## IA — lote 38
- Ablación con combate real (dos copias desde act1, ~600 partidas de liga contra act2 cada una): sin rasgos de sacrificio (`NOSAC=1`) 23-4-3 vs aleatoria; con rasgos 25-4-1. Diferencia dentro del ruido: los rasgos no perjudican y tienden a ayudar; se mantienen. Medir sacrificio de verdad exige entrenar miles de partidas (cada tanda de 95 s da ~450 partidas con combate).

## IA — lote 39
- `weights_act4` (+340 partidas contra act3): vs act3 19-10-1. Difícil = act4. Ritmo de mejora decreciente (act2→act3 20-7, act3→act4 19-10).

## IA — lote 40
- `weights_act5` (+320 partidas contra act4): vs act4 22-7-1. Difícil = act5.

## IA — lote 41
- `weights_act6` (+256 partidas contra act5): vs act5 17-12-1 (<18): no sustituye a act5. Difícil sigue en act5. Una tanda sin mejora: si la siguiente tampoco, pasar a reglas Hobbit pendientes en alternancia con la IA.

## IA — lote 42
- `weights_act7` (act6 + 256 partidas contra act5): vs act5 18-11-1. Difícil = act7. La mejora ya es marginal por tanda (ruido ±5): conviene alternar con reglas Hobbit pendientes.

## Hobbit — lote 43
- «Master holds the purse» (Maestro de Lake-town, [doc10-p45]): al inicio de la Fase de Lucha decisión `masterPurse` (gasta 1 Might); Braga, Capitanes de la Guardia y Guardia de Lake-town a 6" +1 Combate (máx. 10) y cuentan en rango de estandarte hasta el fin de la fase (`purseStart/purseEnd` en `abilities.js`, envoltorio `fightPhase`→`fightPhaseX`, `bearer` en el Duelo). «Stand by our Men!» (Hilda-Bianca, [doc10-p52]): +1 a Herir para ella y las Milicias a 3" que cargaron si Hilda cargó (`woundPlus`). Test en `abilities.test.js`.

## IA — lote 44
- `weights_act8` (+224 partidas contra act7): vs act7 20-8-2. Difícil = act8. (Las partidas son más lentas: eval de 30 partidas ya roza 60-100 s.)

## Hobbit — lote 45
- «Dubious Counsel» (Alfrid, [doc10-p47]): al inicio de la Prioridad, antes de los dados, decisión `dubiousWill`/`dubiousTarget` (Voluntad a gastar y Héroe de Lake-town a 6"); D6 2+ → +1 Might (sin tope), 1 → el Héroe pierde 1 y Alfrid gana 1 (`dubiousCounsel` en `abilities.js`, llamado desde `priorityPhase`). «Deadeye» (Ori, [doc10-p14]): 6 natural al impactar → sin In The Way ni Herir, 1 Herida automática (`shoot`). Tests en `abilities.test.js`.
- Sin implementar por texto OCR incompleto (hay que leer la imagen): Executioner (Dark Headsman, falta el final del texto), Chittering Hordes, Catapult, Crushing Blow/Troll Brute (texto completo; pendiente: golpe S10 al mover a contacto), Enchanting Song, Combat Synergy (Fili/Kili), Deadly Strength (composición).

## IA — lote 46
- `weights_act9` (+144 partidas contra act8): vs act8 18-6-0 (24). Difícil = act9. Las partidas son ya lentas (~0,6 s por decisión de movimiento): 144 partidas por tanda de 80 s.

## Hobbit — lote 47
- «Crushing Blow» (Troll Brute, [doc10-p102]): al mover a contacto con otro modelo que no tocaba antes, impacto de Fuerza 10 (Caballería: jinete y montura) (`crushingBlow` en `game.js`, llamado desde `tryMove`; test en `abilities.test.js`). LIMITACIÓN: la parte «si el modelo muere puede seguir moviendo» no está modelada (el movimiento termina en el contacto, como una carga).

## IA — lote 48
- `weights_act10` (+144 partidas contra act9): vs act9 17-7-0 (24). Difícil = act10.

## Hobbit — lote 49
- «Combat Synergy» (Fili/Kili, [doc10-p11/39]): al inicio de cada fase (Prioridad, Movimiento, Disparo, Lucha, Fin) con ambos en contacto de peana, decisión `combatSynergy` (el jugador decide; la IA lo aprende) para intercambiar posiciones sin contar como mover (`combatSynergy` en `abilities.js`). Test en `abilities.test.js`.

## IA — lote 50
- `weights_act11` (+144 partidas contra act10): vs act10 16-7-1 (24). Difícil = act11.

## Hobbit — lote 51
- «Executioner» (Dark Headsman, [doc10-p111], leído de la imagen): 6 natural al herir con un Golpe → D3 Heridas, número determinado tras usar Destino (`inflictWound` con n='d3'; `S.lastWoundDie` guarda el dado natural). Test en `abilities.test.js`.
- Leídas en la imagen de la p.111 y aún SIN implementar: Unnatural Speed (Lingering Shadow: tras la Prioridad se recoloca a ≤3" sin contacto enemigo, no cuenta como mover), Spiritual Displacement (Abyssal Knight, máx. 2: tras la Prioridad retira uno y lo coloca en contacto con el otro si no toca enemigo), Trident Spear (lanza + repite fallos de herir), Deadly Strength (Slayer of Men: sin −1 por arma a dos manos; máx. 2), Rhûnish Fury (Khamûl: 3 Ataques en vez de 2; el perfil OCR da A 2 y nombre 'Rhianish Fury' ilegible), Angmar Arisen (Might 3).

## IA — lote 52
- `weights_act12` (+128 partidas contra act11): vs act11 16-8-0 (24). Difícil = act12.

## Hobbit — lote 53
- p.111 (Nazgûl de Dol Guldur): Trident Spear (The Forsaken: lanza, repite fallos de Herir; clave tolerante al texto OCR 'Trident Spear ESR'), Unnatural Speed (Lingering Shadow: tras la Prioridad, decisión `unnaturalSpeed`, recolocar a ≤3° sin solaparse ni tocar enemigos, no cuenta como mover) y Spiritual Displacement (Abyssal Knight ×2: decisión `spiritualDisplacement`, retira uno y lo pone en contacto con el otro sin tocar enemigos) — `afterPriority`/`placeOk` en `abilities.js`, `priorityPhase` envuelve `priorityPhaseX`. LIMITACIÓN: la colocación no comprueba terreno impenetrable (sí solape, contacto enemigo y borde). Tests en `abilities.test.js`.
- Pendiente de la p.111: Deadly Strength (sin −1 por dos manos: el motor no modela esa penalización; no aplicable), Rhûnish Fury (3 Ataques; verificar perfil), Angmar Arisen (Might 3).

## IA — lote 54
- `weights_act13` (+96 partidas contra act12; ya con las reglas de la p.111 y Dubious Counsel en el motor): vs act12 20-4-0 (24). Difícil = act13.

## Hobbit — lote 55
- «Chittering Hordes» (Goblin Mercenary Captain y otros, [doc10-p97], leído de la imagen; el número de página de texto de doc 10/11 ≠ nombre de imagen en doc 11): apoya como si tuviera lanza pero solo a otro modelo con Chittering Hordes (`findSupport`, clave tolerante a basura OCR). El apoyo ya aprovecha el arma del que apoya (no se ha cambiado esa parte). Test en `abilities.test.js`.
- Pendiente de la misma página: Mercenary Ambush (Goblin Mercenaries en reserva; desde el turno 2 test de Valor del Capitán; despliegue en terreno elegible fuera de Zonas de Control, o Refuerzos).

## IA — lote 56
- `weights_act14` (+112 partidas contra act13): vs act13 13-10-1 (<15/24): no sustituye. Difícil sigue en act13.

## Hobbit — lote 57
- Catapult Troll ([doc10-p100], leído de la imagen): «Goblin Crew» implementado (si el Troll gana el Combate y no usa Poder Brutal: D6 Golpes de Fuerza 3 extra; `resolveFightX`); claves de regla corregidas en CAT (`registerHobbit`: Goblin Crew, Metal Gauntlets, Area Effect, Terror). Test en `abilities.test.js`.
- SIN implementar de esa carta: Catapult (Volley Fire 12"-96", F10, puede disparar tras moverse pero solo impacta con 6; en combate se puede disparar y un 1 al impactar = avería y el Troll sufre 1 Herida; Máquina de Asedio grande, el Troll es el Veterano sin Might/Will/Fate, no se destruye por contacto), Area Effect (impacto a objetivo de campo: Humanos o menores a 2" Derribados, Caballería a 2" test de Jinete Lanzado, F6 a todo modelo a 2"), Metal Gauntlets (nunca desarmado; F10 para la distancia de Lanzar). Requiere el módulo de asedio y la tabla de dispersión.

## IA — lote 58
- `weights_act15` (act14 + 96 partidas contra act13): vs act13 16-8-0 (24). Difícil = act15.

## Hobbit — lote 59
- «Enchanting Song» (Wood Elf Sentinel, [doc10-p77], leído de la imagen): una canción por turno si no está Trabado (`songPhase` en `game.js`, tras cada `castPhase` de la Fase de Movimiento; decisión `sentinelSong`): Hymn of Elbereth (alcance 12": objetivo amigo supera todas las pruebas de Valor el resto del turno, `autoPass`), Eldamar Madrigal (12": prueba de Valor del enemigo; si falla lo mueve el rival hasta su Movimiento máximo con las opciones de `moveOptions` tipo mover —sin cargas/acciones—, y no mueve más; decisión `madrigalMove`) y The Lay of Gondolin (Terror hasta el fin del turno, `terrorFor`). Test en `abilities.test.js`.
- LIMITACIÓN: el Madrigal usa las opciones de mover del motor para el objetivo (no se verifica expresamente que ninguna opción implique tiradas D6 como Saltar); Mirkwood Ranger «Knife Fighters» (p.75) sin implementar.

## IA — lote 59
- act16 entrenado desde act15 (liga, OPP=act15): eval 24 partidas vs act15 = 16-6-2 → adoptado como Difícil (`levels.json`, copia en `weights_hard.json`).
- «Knife Fighters» (Mirkwood Ranger y Capitán, [doc10-p75]): al inicio de cada combate +1 Ataque por enemigo trabado además del primero, máx. 3 (`m.knA`, sumado en `fx`); se fija al inicio y dura todo el combate. CAT del Guardabosques limpiado de OCR (llevaba «Enchanting Song/Eldamar Madrigal» del Centinela). Test en `abilities.test.js`.
- act17 (desde act16, liga OPP=act16): eval 24 vs act16 = 17-5-2 → adoptado como Difícil.
- «Metal Gauntlets» (Catapult Troll, [doc10-p100]): nunca cuenta como desarmado (Shatter/Your Staff Is Broken no le afectan) y usa Fuerza 10 para la distancia de Arrojar (Poder Brutal); la elegibilidad de Arrojar sigue con su Fuerza real. Test en `abilities.test.js`. Pendiente del Troll: Catapult/Area Effect (módulo de asedio).
- act18 (desde act17, liga OPP=act17): eval 24 vs act17 = 18-6-0 → adoptado como Difícil.
- «Mercenary Ambush» ([doc10-p97], texto completo leído): `mercenaryAmbush(S,side)` en `abilities.js`, llamado en la Fase de Movimiento tras las pruebas de Fuerza rota. Contrato: `S.ambush[side]=[{captain,models}]`. Desde el turno 2 el Capitán prueba Valor; si pasa decide su dueño si llegan, si falla el rival (decisión `ambushArrive`); llegan totalmente dentro de una pieza de terreno (`difficult`, decisión `ambushPiece`) fuera de Zonas de Control enemigas (3"), cuenta como su movimiento (no cargan); si no cabe, Refuerzos por el borde elegido (`ambushEdge`). Test en `abilities.test.js`.
- LIMITACIONES: el constructor de ejércitos aún NO deja las bandas de Mercenarios en reserva al inicio (solo está el motor de llegada); «pieza de terreno elegible» = terreno difícil/bosque del motor (el libro no precisa más); el reparto en el borde de Refuerzos es una fila simple.
- act19 (desde act18, +112 partidas): vs act18 13-9-2 (<15/24): NO sustituye. Difícil sigue en act18.
- Mercenary Ambush, constructor: `assembleForce` devuelve `ambush` (bandas con Goblin Mercenary Captain y solo Goblin Mercenaries) y `reserveAmbush(S,side,ambush,keep)` (`armies.js`) las saca del tablero a `S.ambush[side]`; el motor de llegada ya existía (lote 59). Probado con un ejército Goblin-town real (1 banda, 6 modelos). PENDIENTE: llamar a `reserveAmbush` desde el despliegue de partida/escenario (decisión de dejarlas o no en reserva = `S.decide`).
- act19 no adoptado (ver arriba); siguiente entrenamiento: act20 desde act18 con otra semilla.
- act20 (desde act18, +64 partidas): vs act18 12-11-1 (<15/24): NO sustituye. Difícil sigue en act18 (4 intentos seguidos sin mejora clara: el techo con esta liga/rasgos parece cercano).
- Mercenary Ambush conectado: `assembleForce().install(S)` pregunta `S.decide('ambushReserve',…)` por cada banda elegible y, si se acepta, la deja en `S.ambush[side]` (reserva); luego `mercenaryAmbush` la trae desde el turno 2. Test en `abilities.test.js`. Pendiente: que el motor de partidas real (selfplay/escenarios) llame a `install(S)` tras añadir los modelos y entrene la decisión `ambushReserve`/`ambushArrive`.
- «Lord of the West» (Glorfindel, Celeborn, Elrond; equipo, [doc10-p61, doc02-p73]): puede repetir un solo D6 de su tirada de Duelo (decisión `lordWestDuel`) y un solo D6 al Herir por Combate (`lordWestWound`; flag `lotwWound` al inicio del Combate, aplicado si el dado falla). Añadido al CAT de los cuatro perfiles. Test en `abilities.test.js`. INTERPRETACIÓN: «a single D6 when rolling To Wound» = una repetición por Combate (el libro no dice más); el wound reroll usa el dado natural antes de gastar Poder.
- Army Bonus «Iron Hills» («Tronfoot has come!», [doc10-p26]): ejército registrado (`registerArmy('Iron Hills','good')`); Dain Ironfoot, Lord of the Iron Hills recibe Master of Battle 4+; hook `ironHillsReinf`: tras la tirada de Refuerzos (`matched.reinforce`) el jugador puede modificarla +1/−1 (decisión `ironHillsMod`). Test en `abilities.test.js`. PENDIENTE: modificar ±1 la tirada de «qué parte del tablero despliegan las bandas» (escenarios que la usan) y la lista de composición (`armies_lists`) del ejército; los demás ejércitos de doc10 (Thorin's Company, Army of Thror, Lake-town, Goblin-town, Azog…) siguen sin registrar.
- Army Bonus «Army of Thror» ([doc10-p18], «Thror ruled with utter surety…»): ejército registrado; los Dwarves de Erebor amigos cuentan como en rango de estandarte si Thror está a 6" (`throrBanner` → `fiefBanner`, usado en la repetición del Duelo por Estandarte). Test en `abilities.test.js`. LIMITACIÓN: el motor solo usa el rango de estandarte en la repetición de Duelo (otros usos del rango no existen todavía).
- Lake-town/Garrison of Dale (doc10 p56): su bono (Capitanes y Guerreros de Dale Disparo 3+) ya existía como 'Garrison of Dale' (doc16); sin cambios.
- Army Bonus «Thorin's Company» ([doc10-p8]): ejército registrado; los modelos de la lista repiten 1s al Herir a 3" de Thorin Oakenshield (`thorinCompanyRr1` → `abilities.rr1`). Test en `abilities.test.js`. PENDIENTE de ese ejército: su regla «una sola banda de solo Héroes, sin límite de modelos, capitán = Héroe de mayor Rango» (validación en `validateForce`). Siguientes: Goblin-town (doc10 p118), Azog (p92/p104).
- Army Bonus «Goblin-town» («Down down down in Goblin-town», [doc10-p118]): ejército registrado (maligno); cada Héroe puede llevar +6 seguidores sobre el máximo de su Tier (`validateOpts.maxFollowers`). Test (18 seguidores válidos, 19 error). Además «Mercenary Ambush» queda disponible por la regla de Goblin Mercenary Captain. PENDIENTE: Goblin Mercenary Captain cuenta como Héroe de Fortitude solo en esta lista (el motor ya lo trata como tier 3).
- Army Bonus «Azog's Legion» ([doc10-p92], «Let the legions come forth!»): si Azog o Bolg es el líder de la fuerza tiene Maestro de Batalla (`azogMoB` en `armybonus.js`, usado en la Acción Heroica del enemigo en `game.js`). Army Bonus «Azog's Hunters» ([doc10-p104]): 50% de arcos en vez de 33% (`bowFrac`) y Disparo +1 a todos (`Sh−1`, tope 2+; se aplica también a modelos sin arco porque no disparan). Ambos ejércitos registrados (malignos). Test en `abilities.test.js`. PENDIENTE de Azog's Hunters: Azog cuenta como Héroe de Leyenda y Bolg de Valor en esa lista; Azog no puede tomar Signal Tower, armadura pesada ni mangual de piedra (validación de opciones).
- Thorin's Company, composición ([doc10-p8]): `matched.validate` acepta `opts.heroWarband`: una única banda, solo Héroes, sin límite de modelos y con el Héroe de mayor Rango como capitán (errores si no). Test en `abilities.test.js` (12 Héroes válidos; capitán de menor Rango → error). La regla «Gandalf/Bilbo» de la lista no se valida aparte (entran como Héroes).
- Azog's Hunters: Azog Héroe de Leyenda (tier 1) y Bolg Héroe de Valor (tier 2) fijados por el Bono ([doc10-p104]). NO verificable aún: Azog sin Signal Tower/armadura pesada/mangual de piedra, porque las opciones de los perfiles Hobbit no están transcritas (CAT options vacías) — pendiente junto a «CAT pts/options» del Hobbit.
- Hobbit CAT pts/options: la capa de texto OCR de los títulos («NOMBRE ..... N POINTS») está corrupta (p. ej. «870 POINTS», «4j..08 POINTS»); solo 6 de 135 perfiles de doc10 salen limpios. Hace falta leer las imágenes página a página (no se hace ahora: los puntos solo afectan a la construcción de ejército, no a las reglas de juego). Tarea de baja prioridad.
- «Catapult» + «Area Effect» del Catapult Troll ([doc10-p100], texto leído): `siege.js` trata `m.catapult` (parámetros F10, rango 12"–96", volea; `armCatapult`, activado en la Fase de Disparo para modelos con sr «Catapult*» distinto de «Catapult Troll*») como Máquina de asedio de un solo modelo: el Troll es su propia tripulación; dispara aunque se haya movido (solo impacta con 6) y trabado (un 1 al impactar: «malfunction», el Troll sufre una herida); mínimo 12"; Area Effect (`catapultArea`): a 2" del blanco de Campo de Batalla, talla Hombre o menor Tumbado, Caballería prueba de Jinete Lanzado, y todo modelo a 2" recibe un impacto F6. Test en `abilities.test.js`.
- LIMITACIONES: «talla Hombre o menor» = no Monstruo ni Bestia de Guerra (el motor no tiene tallas finas); el Troll usa su propio Disparo (P.Sh) como tirada de impacto («Siege Veteran» sin Poder/Voluntad/Destino); no se ha implementado «no puede ser destruido si un modelo pasa todo su turno en contacto» ni la exclusión de Poder.
- Catapult Troll «no puede ser destruido si un modelo pasa su turno entero en contacto»: la regla de contacto de asedio (siege.js endTurn) solo inutiliza modelos con m.siege; el Troll lleva m.catapult, por lo que nunca queda inutilizado así: cumple la excepción sin código extra.
- «Crushing Blow» completo ([doc10-p102]): `tryMove` hace que el Troll Brute recorra el camino en línea recta; cada vez que entra en contacto de peana con un modelo le inflige el impacto F10 (jinete y montura si es Caballería); si lo mata continúa su movimiento, si no se detiene (como al cargar) y combatirá. Test (mata y sigue / no mata y se detiene). LIMITACIÓN: solo en movimientos normales en línea recta; en cargas sigue el flujo anterior (impacto al acabar en contacto con el objetivo) y el rodeo por terreno no se calcula.
- p.111: Khamûl el Oriental (Dol Guldur) corregido a 3 Ataques (Rhûnish Fury; sr limpio de basura OCR) y Angmar Arisen verificado (Might 3 ya en el perfil). Test en abilities.test.js.
- Royal Palanquin / Dragon Emperor of Rhûn ([doc16-p72-73] + FAQ 06-p34: cuenta como un solo modelo para el Punto de Ruptura, Black Dragons sustitutos, Fiery Lash arrastra al modelo entero): requiere un modelo compuesto (Emperador + Palanquín/Black Dragon) y leer las imágenes de doc16 p72-73; NO implementado (mecánica nueva grande). Merry/Pippin pasajeros: igual, pendiente.
- act21 (desde act18, +80 partidas con las reglas nuevas del Hobbit): vs act18 17-7-0 → adoptado como Difícil.
- act22 (desde act21, +80 partidas): vs act21 17-7-0 → adoptado como Difícil. Lista manual ~l.551: Pennant/Spectral Walk/We Will Die/Servant of Mordor/A Good Sort/Make Way doble ya implementados (líneas posteriores); no quedan allí pendientes modelables.
- act23 (desde act22, +80 partidas): vs act22 12-11-1 → no adoptado. Difícil sigue en act22.

## Resumen de estado (lote 59)
- Motor: reglas LotR + Hobbit con cita `[doc-página]`; todas las decisiones opcionales pasan por `S.decide` (IA de autoaprendizaje y futuros popups humanos). IA: 3 niveles en `ai/levels.json` (Difícil = act22, Medio/Fácil = act1 con temperaturas distintas). Entrenamiento por liga (self-play, vs aleatoria, vs checkpoint).
- Reglas Hobbit hechas en este bloque: Enchanting Song, Knife Fighters, Metal Gauntlets, Catapult + Area Effect, Crushing Blow completo, Mercenary Ambush (+reserva en install), Lord of the West, Rhûnish Fury, bonos Iron Hills / Army of Thror / Thorin's Company (+composición) / Goblin-town / Azog's Legion / Azog's Hunters.
- Pendiente grande: Royal Palanquin/Dragon Emperor (modelo compuesto), Merry/Pippin pasajeros, puntos y opciones de equipo Hobbit (releer imágenes), UI/popups en iPhone, oráculo de reglas (solo cuando el usuario lo decida), publicar artefacto (solo cuando el usuario lo diga).
- Prueba de robustez `test/stress.js` (fuerzas reales Hobbit: Thorin's Company, Iron Hills, Army of Thror, Goblin-town, Azog's Legion/Hunters con Catapult Troll y Troll Brute; decisiones aleatorias, 8 turnos): 34/34 partidas sin excepciones (semillas 1-3). Uso: node test/stress.js [partidas] [semilla]. Las decisiones aleatorias rara vez cargan (charge=0): para cubrir cargas conviene un decisor ávido.
- stress.js con decisor ávido (carga/avanza; incluye Halls of Thranduil con Centinelas y Guardabosques): semillas 4-6, 26 partidas, 0 fallos; cubre cargas (~400/lote), Crushing Blow (15), Enchanting Song (9), Catapult (siegeRoll). Sin cubrir aún: Madrigal movido, Mercenary Ambush llegada, Iron Hills/Lord of the West (no participan).
- act24 (desde act22, +80 partidas): vs act22 14-9-1 (<15/24): no adoptado. Difícil sigue en act22 (3.er intento seguido sin pasar el umbral).
- Bug hallado con stress: si toda una fuerza se quedaba en reserva (Mercenary Ambush) la partida acababa en el turno 1 por «sin modelos». Corregido: `checkEnd` cuenta las bandas de `S.ambush` como presentes (test en abilities.test.js). Con la reserva forzada: test del Capitán 1 llegada, partida de 6 turnos completa. stress.js ahora fuerza ambushReserve/ambushArrive=true.
- IA lote 60: act25 (80 partidas desde act22) vs act22 = 14-9-1 → no adoptado (umbral ≥15/24). Difícil sigue en act22. Stress (Rivendell + Mercenary Ambush forzado) limpio.
- IA lote 60: act26 (lr 0.05, semilla 26001, desde act22) vs act22 = 15-9-0 → ADOPTADO como Difícil (levels.json + weights_hard.json).
- IA lote 60: act27 (desde act26, lr 0.05) vs act26 = 16-7-1 → ADOPTADO como Difícil.
- IA lote 60: act28 (desde act27) vs act27 = 16-7-1 → ADOPTADO como Difícil.
- IA lote 60: act29 (desde act28) vs act28 = 17-5-2 → ADOPTADO como Difícil.
- IA lote 60: act30 (desde act29) vs act29 = 15-8-1 → ADOPTADO como Difícil.
- IA lote 60: act31 (desde act30) vs act30 = 13-11-0 → no adoptado. Difícil sigue en act30.
- IA lote 60: act32 (desde act30, otra semilla) vs act30 = 12-10-2 → no adoptado. Dos intentos seguidos sin mejora: se pausa el entrenamiento (rendimientos decrecientes); Difícil = act30. Vuelta a pendientes del motor.
- Motor lote 60: verificado que la política aprendida (act30) decide ambushReserve/ambushArrive con el featurizer genérico en una partida real con install(S) (Iron Hills vs Goblin-town, 6 turnos, sin errores). scenario.js usa modelos sintéticos, no necesita install.
- Motor lote 60: Iron Hills «Tronfoot has come!» ±1 también en la tirada de zona de despliegue (decisión ironHillsDeployMod, sólo el bando con ejército Iron Hills; empate tras modificar → se repite). Test añadido. Batería completa y stress OK.
- Motor lote 60: Eldamar Madrigal ya excluye por regla los movimientos que entran en Zona de Control enemiga (1" desde la peana) o atraviesan obstáculos/huecos que exigirían tirada D6 (madrigalSafe). Test añadido. Batería y stress OK. Pendiente: Madrigal no modela 'daño al modelo' (acantilados/terreno peligroso) porque el motor no tiene terreno peligroso aparte de los ya excluidos.
- Hobbit pts (lote 60): nuevo data/hobbit_points.json (clave doc|nombre → pts, options) leído de las imágenes y aplicado en registerHobbit. Hecho doc10 imágenes 038-040: Thorin KUtM 115 (Orcrist 10, War goat 10), Kili/Fili Campeón de Erebor 75 (War goat 10, Dwarf bow 5), Balin 60, Dwalin 115 (War goat 10). Siguiente: imagen 041 en adelante (doc10), luego docs 11,13,16,17. Ojo: las opciones Orcrist/War goat/Dwarf bow aún sin efecto de mecánica específica (classifyOption).
- Hobbit pts: añadidos doc10 imágenes 041-042: Bifur 65, Bofur 65, Bombur 60, Ori 55 (sin opciones). Siguiente: imagen 043 (Nori, Dori, Oin, Gloin…).
- Hobbit pts: añadidos doc10 imágenes 043-044: Nori 80, Dori 75, Óin 65, Glóin 90. Siguiente: imagen 045 en adelante.
- Hobbit pts: doc10 imágenes 045-046: Master of Lake-town 50 (045 es composición del ejército Lake-town; bonus Purse-strings ya existía). Siguiente: imagen 047 (Alfrid, Braga, Lake-town Guard Captain…).
- Hobbit pts: doc10 imágenes 047-049: Alfrid 20, Braga 50, Lake-town Guard Captain 40, Lake-town Guard 5 (arco 1, lanza 1). 049 = composición Survivors of Lake-town (bonus Bard Stand Fast!/Saviour 12"). Siguiente: imagen 050 (Bard, Bain, Sigrid, Percy, Hilda…).
- Hobbit pts: doc10 imágenes 050-052: Bard 140 (Windlance 75, Horse 10, Armour 5), Sigrid&Tilda 30 los dos (Tilda = 0 y Sigrid = 30 para sumar los 30 del par), Bain 40. Siguiente: 053+ (Percy, Hilda Bianca, Militia).
- Hobbit pts: doc10 imágenes 053-055: Percy 50, Hilda-Bianca 30, Bilbo Master Burglar 90, Lake-town Militia Captain 40 (escudo 5). Siguiente: imagen 056 (Lake-town Militia, luego Dale…).
- Hobbit pts: doc10 imágenes 056-057: Lake-town Militia 5 (arco 1, escudo 1, lanza 1); 057 = composición Garrison of Dale (bonus Sh 3+ ya existe). Registrados 'Army of Lake-town' y 'Survivors of Lake-town' (bando bueno). PENDIENTE motor Lake-town: Moneybags (Master, rango 6" → 12" con bonus del ejército), Dragon-sickness, Dubious Counsel (Alfrid), The Master's Puppet y Air of Self-importance (Braga), Saviour of Lake-town + Stand Fast!/Bard (bonus Survivors: afecta a otros Lake-town Hero y rango 12"), Black Arrow/Rapid Fire/Windlance (Bard), Da! Down Here!/Something to Fight for (Sigrid/Tilda), Family Bond (Bain), «Archers, This Way!» (Percy), Stand by our Men! (Hilda-Bianca), Onwards Men of Esgaroth (Militia): ninguna implementada aún (hobbit_abilities_pending.txt). Siguiente: imagen 058 en adelante (Garrison of Dale: Girion, Capitanes/Guerreros de Dale).
- Hobbit pts: doc10 imágenes 058-060 (Garrison of Dale): Girion 75 (Windlance 75, Great bow 5), Captain of Dale 50 (Esgaroth bow 5, escudo 5), Warrior of Dale 7 (War horn 30, Banner 25, Esgaroth bow 2, escudo 1, lanza 1). Siguiente: imagen 061 en adelante.
- Hobbit pts: doc10 imágenes 061-063 (Rivendell): Gil-galad 170 (caballo 10, escudo 5; Guardia del Rey +1/modelo), Elrond 170 (armadura pesada 10, caballo 10). Bonus Rivendell 'Tangado haid' ya existente?(comprobar). Siguiente: imagen 064 en adelante.
- Hobbit pts: doc10 imágenes 064-066: Glorfindel 145, Erestor 85, Arwen 60 (ya coinciden con los perfiles LotR existentes, sin cambios); Elladan&Elrohir 160 los dos (Elladan 160, Elrohir 0; opciones para ambos: caballos 20, arcos 10, capas 10, armadura pesada 10). Siguiente: imagen 067 (Lindir, Círdan, Gildor, Capitán/Stormcaller, Guerrero, Caballero de Rivendell).
- Hobbit pts: doc10 imágenes 067-069 (Rivendell): Lindir 65, Círdan 80, Gildor 70, High Elf Captain 75, Stormcaller 60, High Elf Warrior 9 — ya coinciden con los perfiles LotR existentes (sin cambios); Rivendell Knight 21 en el motor (comprobar en 070). Siguiente: imagen 070 en adelante.
- Hobbit pts: doc10 imágenes 070-072: Rivendell Knight 21 ya coincide; Thranduil 100 (espada adicional 30, Circlet of Kings 25, alce 20, armadura pesada 10, caballo 10, arco 5). 071 = composición Halls of Thranduil (bonus: Rangers no cuentan para el límite de arcos; +1 para herir a Palace Guard/Captains/Cavalry/Elves a 3" de Thranduil — comprobar BONUS). Siguiente: imagen 073 en adelante.
- Hobbit pts: doc10 imágenes 073-075 (Halls of Thranduil): Legolas 95 (capa 10, caballo 10, Orcrist 10; 1 Orcrist por ejército), Tauriel 85 (arco 5), Palace Guard Captain 75 (escudo 5), Mirkwood Captain 75. CORRECCIONES de datos: Tauriel faltaba en data/hobbit_10_profiles.jsonl → añadida (idx 208: Mv6 F6/3+ S4 D5 A3 W2 C6 M3/W2/F3, Hero of Fortitude); Legolas estaba como Hero of Legend, la imagen dice Hero of Valour → corregido. PENDIENTE: contrastar el jsonl completo con las imágenes (puede haber más perfiles omitidos o con rango de héroe mal). Batería completa OK. Siguiente: imagen 076 (Mirkwood Ranger Captain, Palace Guard, Elf, Cavalry, Ranger, Sentinel).
- Hobbit pts: doc10 imágenes 076-078 (Halls of Thranduil): Mirkwood Ranger Captain 75, Palace Guard 12 (cuerno 30, estandarte 25, escudo 1, lanza 1), Mirkwood Elf 9 (estandarte 25, arco 2, glaive 2, escudo 1), Mirkwood Cavalry 16 (estandarte 25, escudo 1), Mirkwood Ranger 14 (cuerno 30), Wood Elf Sentinel 25 ya coincide. Stats del jsonl verificados contra imagen: coinciden. Siguiente: imagen 079 (Elven-made glaive / Mirkwood Spider / otros) y siguiente ejército.
- Hobbit pts: doc10 imágenes 079-081 (Radagast's Alliance): Radagast 150 (Great Eagle 50 sustituyendo al bastón, Sleigh 45, caballo 10, Sebastian 5), Beorn 200 (forma Oso 0). Stats jsonl OK. Bonus 'The Eagles are coming!' (+1 Fuerza a Águilas que cargaron) — comprobar BONUS. Siguiente: imagen 082 en adelante (Gwaihir, Great Eagles en p83; luego otro ejército).
- Hobbit pts: doc10 imágenes 082-084 (Beorn the Bear p81, Misty Mountains p82-83: Gwaihir 150 / Great Eagle 100 ya existen como LotR, mismos pts). Corregido rango Gwaihir en jsonl a Hero of Legend. 'The Misty Mountains' ya registrado con hook eagleChargeStrength (bonus «The Eagles are coming!»). Radagast's Alliance no es ejército propio en el libro. Siguiente: imagen 085 en adelante.
- Hobbit pts: doc10 imágenes 085-090: Saruman 170 (Horse 10), Galadriel 130, Celeborn 130 (Heavy armour 10, Elven-made hand-and-a-half sword 5, Shield 5), Thráin the Broken 10 (stats verificados). 'The White Council' registrado + bonus «Are you in need of assistance?» (+1 a la tirada de Resistir con otro miembro a 6", hook whiteCouncilResist en magic.js, test en armybonus). PENDIENTE motor: composición White Council (solo Héroes, máx 10, una banda; Elrond/Gandalf/Radagast/Glorfindel cuentan Hero of Valour), Thráin Shattered Spirit (test de Valor cada Prioridad, control del rival), Wanderers in the Wild (alianzas de Thráin), Voice of Curunír, Consuming Rivalry, Lord of the Eagles. Siguiente: imagen 091 en adelante.
- Hobbit pts: doc10 imágenes 091-096 (91-92 portadas). Azog 165 (Signal Tower 200, The White Warg 50, Stone flail 20, Heavy armour 10), stats OK; 'Azog's Legion' ya registrado (azogLegionMoB). Corregido kw de The White Warg a Warg/Infantry/Hero. PENDIENTE motor: Signal Tower (4 partes, 7 Lugartenientes, destruir), White Warg Deadly Union/Raging Beast, Stone Flail (D3 heridas, Tumbado), General of the North, I am the Master. Siguiente: imagen 097 (Bolg).
- Hobbit pts: doc10 imágenes 097-100: Bolg 165 (Fell Warg 10, Orc bow 5), Gundabad Orc Captain 50 (Shield 5; añadido Hero of Fortitude al jsonl), Goblin Mercenary Captain 50, Gundabad Orc Warrior 8 (Banner 25, Shield 1, Spear 1), Gundabad Berserker 15 (Two-handed pick 1), Gundabad Troll 120; stats verificados. PENDIENTE motor: Bringer of Death, Morgul Arrows (Bolg → Hunter Orcs), Oblivious to Pain, Crushing Club/Scythe Gauntlets, Chittering Hordes. Siguiente: imagen 101 (Catapult Trolls, Troll Brutes, Ogres, War Bats, Goblin Mercenaries).
- Hobbit pts: doc10 imágenes 101-104 (Azog's Legion completo): Catapult Troll 180 (añadido Infantry al kw), Troll Brute 100, Ogre 60, War Bat 25, Goblin Mercenary 5; stats verificados. PENDIENTE motor: Catapult Troll (Volley 12-96", Area Effect, Goblin Crew, malfunction), Crushing Blow (Troll Brute), Relentless Advance (Ogre), Piercing Talons/Pluck (War Bat), Goblin Mercenary (solo con Captain). Siguiente: imagen 105 en adelante (siguiente ejército malvado).
- Añadido al jsonl el perfil omitido 'Goblin Mercenary' (idx 209, 5 pts, Mv5 F2/5+ S3 D4 A1 W1 C2). Tests OK.
- Hobbit pts: doc10 imágenes 105-108 (Azog's Hunters, ya registrado con bonus Shoot+1/50% arcos): Yazneg 45 (Fell Warg 10, Lance 5), Narzug 50 (Fell Warg 10), Fimbul 50 (Fell Warg 10), Hunter Orc Captain 45 (Fell Warg 10, Orc bow 5, Two-handed pick 5), Hunter Orc 8 (War horn 30, Banner 25, Fell Warg 8, Orc bow 1, Two-handed pick 1), Fell Warg 8; stats verificados. PENDIENTE motor: Price of Failure, Lethal Aim, Hunt Master, Many Blades (+1 A con Infantry), Fell Sight, restricciones Azog/Bolg en Hunters. Siguiente: imagen 109 en adelante.
- Hobbit pts: doc10 imágenes 109-112 (Dark Powers of Dol Guldur): añadido al jsonl el perfil omitido The Necromancer of Dol Guldur (idx 106, 250 pts, Mv6 F7/4+ S6 D8 A1 W1 C6 M3 Wi25, Hero of Legend); Nazgûl de Dol Guldur (7 variantes) 75 pts c/u y kw corregido a Hero/Hero of Valour (M2 W1 F0, Witch-king M3, Khamûl A3 ya existía). Tests OK. PENDIENTE: registrar 'Dark Powers of Dol Guldur' (registerArmy + bonus «His Spirit has lost none of its potency»: +1 dado gratis al lanzar del Nigromante si gasta ≥1 Voluntad) — NO registrado aún; motor: Drain Soul, Physical Form, Master of the Nazgûl, Unholy Resurrection (marcador, 3+ vuelve), One of Nine, Spiritual Displacement, Unnatural Speed, Executioner, Trident Spear, Deadly Strength; reglas adicionales (Nigromante+9 Nazgûl en una banda). Siguiente: imagen 113 (Keeper of the Dungeons, Castellan, Spiders…).
- 'Dark Powers of Dol Guldur' registrado (evil) + bonus necroFreeWill (+1 dado gratis del Nigromante al lanzar gastando ≥1 Voluntad; magic.js cast; test armybonus). Tests OK.
- Hobbit pts: doc10 imágenes 113-114: Keeper of the Dungeons 75 (kw Hero of Fortitude), Castellan of Dol Guldur 40 (Morgul blade 5); stats OK. PENDIENTE motor: Torturer, «You have something my Master wants!», Morgul Blade (1/partida, muerte automática), Automatons, Will of the Necromancer. Siguiente: imagen 115 (Mirkwood Spiders p116, resto Dol Guldur y siguientes ejércitos).
- Hobbit pts: doc10 imágenes 115-117 (Dark Denizens of Mirkwood, bonus Beasts of Mirkwood ya existente): Spider Queen 115 (kw Hero of Valour), Mirkwood Spider 20, Giant Spider 20, Broodling 0 (invocado); stats OK. PENDIENTE motor: Progeny (Broodlings con Voluntad), Spider Webs (Paralyse), Poisoned Fangs. Siguiente: imagen 118 (Bat Swarm, siguiente ejército).
- Hobbit pts: doc10 imágenes 118-121: añadido al jsonl Bat Swarm (idx 210, 35 pts, Mv3 F1/5+ S3 D3 A2 W4 C2); Goblin-town (bonus Down down down ya en armies.js): Goblin King 130 (kw Hero of Legend añadido), Grinnah 40, Goblin Scribe 50; stats OK. PENDIENTE motor: Blubbery Mass, Goblin Projectile, Relentless Advance (Goblin King), Swap with Me, Always more where they came from, Immobile, Blinding Swarm. Siguiente: imagen 122 (Gollum, Goblin Captain, Goblin Warrior…).
- Hobbit pts: doc10 imágenes 122-124 (Goblin-town completo): añadidos al jsonl Gollum (idx 212, 35 pts, Hero Independent, Mv5 F4/4+ S4 D4 A2 W2 C4 M1 W0 F1) y Goblin Captain (idx 211, 35 pts); Goblin Warrior 4 (Two-handed axe 1). PENDIENTE motor: The Precious, Strangler, Swap with Me. Siguiente: imagen 125 en adelante (siguiente sección/ejército).
- Hobbit pts: doc10 imágenes 125-128 (The Trolls): Bill 150 (Campfire 15; rango corregido a Hero of Valour), Bert 130 (Hero of Fortitude), Tom 120 (corregido a Hero of Valour); stats OK. 'The Trolls' registrado (evil) SIN bonus: PENDIENTE «Hold his toes over the fire» (Campfire gratis + cuenta como estandarte para los Trolls), Campfire (Resistant to Magic y +1 Valor a 6"), Keep 'em for Later, Mince 'em Fine, Roast 'em Slowly, Squash 'em to Jelly, Lingering Cold, Throw Stones. Siguiente: imagen 129 en adelante.
- Hobbit pts: doc10 imágenes 129-130 (Desolator of the North, sin bonus por libro): Smaug 700, stats OK; ejército registrado (evil). PENDIENTE motor: Breathe Fire, Desolator of the North (1 Voluntad gratis/turno, repite 1 vs Enanos), Immovable Object, Missing Scale, Unstoppable Momentum. Siguiente: imagen 131 en adelante (fin de la sección de ejércitos / resto de perfiles).
- Hobbit pts: doc10 COMPLETO en perfiles/pts (imágenes 038-130). 131-134 sin reglas (fotos Smaug, portada Scenarios). Siguiente: escenarios doc10 (p.133+, imágenes 135-161) — decidir si hay escenarios por implementar — y luego doc 11, 13, 16, 17 (puntos de perfiles Hobbit en esos docs, ver data/hobbit_*_profiles.jsonl).
- Hobbit pts PENDIENTES (perfiles hobbit con pts 0): doc10 imágenes 001-037 (Thorin's Company: Thorin Oakenshield, Kili, Fili, Balin, Dwalin, Bifur, Bofur, Bombur, Ori, Nori, Dori, Oin, Gloin, Thror, Thrain, Young Thorin/Balin/Dwalin, Grim Hammer Captain/Grim Hammer, Warrior of Erebor, Dain Ironfoot Lord of the Iron Hills, Murin, Iron Hills Captain/Dwarf/Chariot/Goat Rider/War Goat, Tilda, Elrohir, Azog's Lieutenant (0, parte de Signal Tower), The White Warg (0, opción de Azog), Broodling 0, Beorn the Bear 0 = ya correctos). Después doc11 (variantes; mirar si son duplicados de doc10 — usar el mismo pts), doc13 (Shire: Tolman Cotton, Rosie, Smallburrow, Gaffer, Baldo, Lotho, Sid, Rowan, Bill Ferny, Will Whitfoot, Folco, Holfoot, Ted Sandyman, Golfimbul), doc16 (Brand, Bard II, Knight of Dale, Dain King Under the Mountain, Thorin III, Orophin, Grimbeorn, Beorning, Dragon Emperor, Rutabi, Brorgir, Dragon Cult Acolyte, Rhunish War Drake, Razgush, Muzgur), doc17 (Barliman, Harry Goatleaf). Imágenes doc10: la imagen NNN = página NNN-1 del libro. Doc 11 imágenes NO coinciden con páginas.
- Hobbit pts (Thorin's Company, doc10 imágenes 011-014): Kili 50, Fili 50, Balin 40, Dwalin 95, Bifur 45, Bofur 45, Bombur 45, Ori 40 (todos Pony 5); stats OK. Faltan: imágenes 001-010 (Thorin Oakenshield, ...) y 015-037 (Nori, Dori, Oin, Gloin, Thror, Thrain, Young*, Grim Hammer, Erebor, Dain/Iron Hills...).
- Hobbit pts (Thorin's Company, doc10 imágenes 010,015,016): Thorin Oakenshield 100 (Orcrist 10, Pony 5, The Oakenshield 5), Nori 55, Dori 55, Oin 45, Gloin 85 (Pony 5); stats OK. Faltan: imágenes 017-037 (Thror, Thrain, Young*, Grim Hammer, Erebor, Dain/Iron Hills...).
- Hobbit pts (doc10 imágenes 017-021): Gandalf the Grey 170 (ya LotR), Bilbo Baggins de la Compañía de Thorin 60 (renombrado en jsonl a "Bilbo Baggins (Thorin's Company)" porque colisionaba con el Bilbo LotR de 40 pts; Pony 5, Sting 5, One Ring gratis), Thrór 120 (kw → Hero of Legend, Fate 1 corregidos), Thráin 120. 'Army of Thror' ya registrado (throrBanner). PENDIENTE motor: Arkenstone, Ring of Durin, Durin's Heir, Blood Feud, Guardians of the King (+1 pt, Fuerza 4), Sting/Glamdring/Orcrist/Oakenshield, Narya, Longbeard, Sword-mace, Combat Synergy, etc. Siguiente: imagen 022 en adelante (Young Thorin/Balin/Dwalin, Grim Hammer Captain/Grim Hammer, Captain of Erebor, Warrior of Erebor…).

## Hobbit pts doc10 imágenes 022-037 (hecho)
- Pts cargados: Young Thorin 100 (Oakenshield 5), Young Balin 55, Young Dwalin 85, Grim Hammer Captain 70, Captain of Erebor 60 (Escudo 5; PERFIL AÑADIDO idx 213, faltaba), Grim Hammer 11, Warrior of Erebor 8, Dáin 140 (War boar 20), Múrin 70 + Drár 70 (140 los dos), Iron Hills Captain 80 (war goat 10), Iron Hills Dwarf 11, Goat Rider 20, Chariot 175 (Capitán 75; Campeones 325).
- Rangos corregidos: Young Balin/Dwalin, Grim Hammer Captain, Múrin, Drár, Iron Hills Captain -> Hero of Fortitude. Drár idx 214 (duplicaba 24).
- PENDIENTE: Iron Hills Ballista (siege 90 pts; Engineer Captain 75, Superior Construction 15, crew extra 10) no está en jsonl; reglas Chariot/Ballista/Campeones como tripulación, Erebor Reclaimed (Du Bekâr!), Iron Hills "Ironfoot has come!" sin motor.

## Hobbit pts docs 13, 16, 17 (hecho)
- Doc 13 (Shire, texto+imagen p.59/63): Tolman 35, Rosie 15, Smallburrow 20, Gaffer 30, Baldo 40, Lotho 30, Sid 45, Rowan 45, Bill Ferny 40, Whitfoot 30, Folco 20, Holfoot 30, Ted Sandyman 20, Golfimbul 40.
- Doc 16: Brand 110, Bard II 100, Knight of Dale 11, Dáin Rey 130, Thorin III 110, Orophin 85, Grimbeorn 200 (ambas entradas), Beorning 20, Dragon Emperor 170, Rutabi 110, Brórgír 80, Acolyte 11, War Drake 20, Razgûsh 110, Muzgúr 70; Beorn the Bear 200 (doc10). Doc 17: Butterbur 40, Goatleaf 40.
- Sin opciones cargadas para doc16 (solo las visibles en listas de ejército; Easterling/Dale warriors no son perfiles registrados).
- PENDIENTE: doc 11 es una transcripción duplicada/antigua del libro de Thorin's Company con 54 perfiles registrados a 0 pts (variantes "Champion of Erebor (75pts)", "Orc hero (p088 a)", Dain Ironfoot, Azog the Defiler...). Decidir: excluirlos del registro (doc10 manda; son duplicados/placeholders) o asignar pts. Tilda/Elrohir se compran en pareja (pts ya en pareja).

## Doc 11 resuelto
- registerHobbit ya NO registra el doc 11 (transcripción duplicada con 16 placeholders a 0 pts: Champion of Erebor (75pts)…, Orc hero (p088 a), Dain Ironfoot, Azog the Defiler…). El doc 10 cubre esas unidades con pts. Batería OK.
- Siguiente: revisar escenarios doc10 (imágenes 135-161) y empezar reglas Hobbit pendientes.

## Escenarios del libro Hobbit (doc10 págs. imágenes 135-161) — PLAN, ninguno implementado
135-136 Destruction of Dale; 137-138 Battle of Azanulbizar; 139-140 Roast Mutton; 141-142 Hunting Party (+Elrond); 143-144 Escape from Goblin-town; 145-146 Out of the Frying Pan, and into the Fire; 147-148 Flies and Spiders; 149-150 Fire and Water; 151-152 The Fall of the Necromancer; 153-154 Battle of the Five Armies; 155-156 Battle for Dale; 157-160 Allies (alianzas: ya hay hobbitPairLevel); 161 cierre.
Orden: leer cada par de imágenes, implementar en engine/scenarios.js con test, anotar aquí.

### Scenario 1 Destruction of Dale [doc10-p134-135] (leído, NO implementado)
Tablero 4'x4', Windlance (sobre la torre más alta, en el centro). Buenos: Girion, 2 Captains of Dale, 30 Warriors of Dale (despliegan en cualquier sitio ≥6" de borde y ≥6" de la Windlance). Malos: Smaug (no se despliega). Smaug llega al final de la 1ª Move del Mal: D6, 1-3 elige borde el Bueno, 4+ el Mal. Smaug sin Missing Scale. Girion supera todos los Courage y puede repetir 1 D6 por turno. Gana quien aniquile al otro.
PRERREQUISITOS del motor: perfil/reglas Smaug (Breathe Fire, Immovable Object, Unstoppable Momentum, Desolator), Windlance (siege, Black Arrow), Girion. Hacerlos antes que los escenarios.

## Smaug implementado (motor) [doc10-p129]
- Perfil: sr completo (Ancient Evil, Fearless, Fly, Resistant to Magic, Terror, Immovable Object, Missing Scale, Desolator, Breathe Fire, Unstoppable Momentum) + poderes Transfix 3+/Compel 4+/Instill Fear 5+/Sap Will 5+.
- Objeto Inamovible: knockProne=false, nunca retrocede ni Atrapado, sus oponentes retroceden aunque ganen. Escama Perdida (S.noMissingScale lo desactiva para escenarios): 6 natural a impactar y herir ⇒ Heridas = Fuerza del proyectil. Aliento de Fuego: arco 18" F10, 1 Voluntad (Desolador: 1 gratis por turno), el blanco y todo modelo (amigo o enemigo, salvo Smaug) a 2" sufre impacto F10, cualquier Herida mata (Destino normal), jinete y montura, y queda ardiendo. Desolator: repite 1s al Herir contra Enanos. Impulso Imparable: si carga y gana, oponentes Derribados (salvo Mumak/Carro) y Embestida con impacto F9 a los que retroceden.
- Test: test/smaug.test.js. Pendiente: Aliento como acción elegible por la IA (aparece como misil 'Breathe Fire' si Smaug no tiene otro), popups futuros.
- SUPUESTO documentado: Smaug no se golpea a sí mismo con su Aliento.

## Windlance, Black Arrow, Rapid Fire [doc10-p49,p57]
- engine/siege.js: SG.armWindlance(modelo,tripulante): máquina pequeña (F10, D10, 3 Heridas, 1 tripulante Héroe: Bard/Girion, `windlanceCrew` puede gastar Poder), Accurate (dispersión 3"), Flecha Negra de Bard (1 vez/partida, decisión 'blackArrow': repite Impactar y En medio fallidos, sin dispersión = Dead On!). 
- engine/game.js: Rapid Fire (decisión 'rapidFireTarget', máx. 3 disparos, blanco a 3" del anterior) para Bard y Girion; sr añadidas a Bard (Rapid Fire, The Black Arrow, Saviour of Lake-town) y Girion (Windlance Trained, Rapid Fire). Tests en test/smaug.test.js.
- PENDIENTE: montar la Windlance desde la lista (opción 'Windlance' 75 pts: crear el modelo máquina junto al héroe), Saviour of Lake-town (Stand Fast 6", +1 Lucha a Bain/Percy/Hilda/Capitanes y Milicia a 6"), Girion (Courage auto + repetir 1 D6/turno) en el escenario, 'Barge' etc.

## Escenario 1 Destruction of Dale IMPLEMENTADO [doc10-p134-135]
- engine/scenarios.js SC/HOOK destructionOfDale: Smaug en reserva, llega tras la 1ª Movimiento del Mal (D6: 1-3 borde a elección del Bueno, 4+ del Malo; decisión 'smaugEdge'), S.noMissingScale, Girion supera Valor (special.autoPass vía hook autoCourage), gana quien aniquile al otro. Test en test/scenarios.test.js.
- ASUNCIÓN documentada: «Girion puede repetir un D6 por turno» se aplica a su tirada de Impactar (arco y Windlance); el resto de tiradas suyas (Herir, Duelo) no tienen repetición aún.
- Las decisiones nuevas (smaugEdge, girionReroll, blackArrow, rapidFireTarget) usan el featurizer genérico de la IA: reentrenar al final.
- Pendiente de este escenario: colocación inicial (despliegue ≥6" de borde y Windlance), edificios/tablero 4'x4' con la torre central.

## Escenario 2 Battle of Azanulbizar IMPLEMENTADO [doc10-p136-137]
- SC/HOOK azanulbizar: victoria Mala inmediata si caen todos los Héroes Buenos; victoria Buena al final de turno con Azog abatido y ≥12 Buenos a 6" de la Puerta de Dimrill (S.dimrillGate, borde O centro); el Mal no puede Romperse (S.noBreak, matched.broken); Hordes without End (guerreros Malos abatidos se apartan; tras cada Movimiento del Mal D6 3+ entran por la Puerta o el Punto de Refuerzo N/S, decisión 'hordeEntry'; se detiene si muere Azog); There was one I could follow (con Thrór y Thráin muertos y Young Thorin ganando un Duelo, todos los Enanos cuentan en rango de estandarte hasta fin de turno; ganchos nuevos scenarioHooks.onDeath/afterDuel).
- PENDIENTE: Long live the King! (Thráin sin Blood Feud mientras viva Thrór; Thrór sin Arkenstone) requiere implementar Army of Thror (Arkenstone, Blood Feud); despliegue (12" de bordes, Azog a 3" de la Puerta); To Arms! de Young Thorin.

## Escenario 3 Roast Mutton IMPLEMENTADO [doc10-p138-139]
- SC/HOOK roastMutton (tablero 24"x24"): Bilbo y Kíli en mesa, resto de la Compañía en reserva (D6 3+ entra por el punto de Kíli tras la 1ª Move Buena; todos en la 2ª); Trolls sin Golpear a Bilbo hasta el turno 3 o hasta que Bilbo cargue (gancho nuevo scenarioHooks.cannotStrike en la asignación de Golpes); amanecer: desde el turno 7 D6 4+ (Trolls petrificados, S.sunRose); victoria Buena si caen los 3 Trolls (empate si Bilbo muere), Mala si toda la Compañía muerta o en sacos (m.sacked), empate al amanecer.
- PENDIENTE: reglas de los Trolls (Keep 'em for Later = sacos, Campfire, Mince/Roast/Squash, Lingering Cold, Throw Stones), sin Orcrist/Sting ni Anillo en este escenario, despliegue (Trolls a 3" de la hoguera, Bilbo a 3" de Bill, Kíli tocando el centro de un borde: S.kiliEdge).

## Reglas de los Trolls implementadas [doc10-p125-127]
- Bill/Bert/Tom: sr Terror, Throw Stones (12", F8), Keep 'em for Later; Bill Mince 'em Fine; Bert Roast 'em Slowly; Tom Lingering Cold (hecho: decisión lingeringCold, F a la mitad redondeando arriba, solo para el Duelo), Squash 'em to Jelly. Ataques de Poder Brutal nuevos en brutalOptions/brutal: 'keep' (modelo tamaño Hombre o menor → saco: m.sacked + paralysed), 'mince' (D6+F cada uno, Heridas = diferencia, Destino normal), 'roast' (solo a ≤6" de un fuego S.campfire/S.fires; lo coloca junto al fuego y Set Ablaze), 'squash' (F6 a todo enemigo del Combate sin apoyos, supervivientes Tumbados).
- Campfire: S.campfire={x,y,r}; Bill/Tom/Bert Resistente a la Magia y +1 Valor a ≤6" (magic.resist, special.courageMod). Army bonus «Hold his toes over the fire»: hoguera gratis (puntos: pendiente de aplicar en assembleForce) y cuenta como estandarte (armybonus.trollCampfireBanner).
- PENDIENTE: Lingering Cold (Tom: gasta Voluntad antes del duelo para reducir a la mitad la Lucha de un enemigo en contacto), colocar la Campfire en el despliegue, coste 0 de la Campfire para The Trolls, liberar a los ensacados (si el Troll muere/ ¿regla?), IA.
- Lingering Cold HECHO [doc10-p127].
- Escenario 4 Hunting Party HECHO (SC/HOOK huntingParty, hook priority nuevo en priorityPhaseX). Siguiente: escenario 5 Escape from Goblin-town (img 143-144).
- Escenario 5 Goblin-town HECHO (SC/HOOK goblinTown; hook cannotMove nuevo en movePhase; decisiones escapeEdge, gandalfEdge, goblinReturn, goblinEdge). Siguiente: escenario 6 (img 145-146).
- Escenario 6 Frying Pan HECHO (SC/HOOK fryingPan; exitModel llama hook onExit). PENDIENTE: Thorin's Wrath (mover lo más cerca posible de Azog/cargar), Bilbo entra en base de un combatiente al inicio de Lucha, 5 árboles nominados al inicio y colocación de marcadores, Águilas sin Poder Brutal con enanos, Águila cargando no puede luchar. Siguiente: escenario 7 Flies and Spiders (img 147-148).
- Escenario 7 Flies and Spiders HECHO (SC/HOOK fliesSpiders; hazed limita dados de Duelo a 1 en duelRoll). Siguiente: escenario 8 Fire and Water (149-150).
- Escenario 8 Fire and Water HECHO parcial (SC/HOOK fireWater; hooks dragonShot: Buenos disparan a Smaug trabado, sin riesgo de amigos y -1 acumulable; stalk para Héroes Buenos). PENDIENTE: torres (pierden Sigilo; Bard+portador en la misma torre dispara la Flecha Negra), traspaso de la Flecha Negra de Bain (Objeto Ligero), aguas del Lago apagan Ablaze, despliegue. Siguiente: escenario 9 Fall of the Necromancer (151-152).
- Escenario 9 Fall of the Necromancer HECHO (SC/HOOK necromancerFall) + Magical Power Banishment [01-p96] añadido a magic.js (solo Espíritus; Galadriel puede apuntar al Guardián; Canalizado D3). PENDIENTE: Saruman/Elrond hasta 2 Poderes el turno que llegan, Gandalf como Objeto Pesado/pasajero del Trineo, Nazgûl+Nigromante despliegue. Siguiente: escenario 10 Battle of the Five Armies (153-154).
- Escenario 10 Five Armies HECHO (SC/HOOK fiveArmies, 5 objetivos). PENDIENTE: Beorn como pasajero de Águila (mover y cargar al desmontar, no se transforma montado), despliegue y listas, Azog Signal Tower. Siguiente: escenario 11 Battle for Dale (155-156).
- Escenario 11 Battle for Dale HECHO (SC/HOOK battleForDale; marcadores medidos del mapa; hooks castCheck (Báculo de Radagast: Gandalf D6 antes de lanzar, 1-2 falla) y noDubious (Alfid) nuevos). Siguiente: escenario 12 Aliados y matriz de alianzas (157-160, hobbitPairLevel).
- Escenario 12 / aliados: matriz (data/alliances.json, 'verified') y reglas (nivel más bajo, Imposibles sin Bonus/Acciones Heroicas, Límite de arcos por contingente) ya implementadas; revisada la matriz Buena visualmente (fila Compañía de Thorin OK). Siguiente: reglas de Azog/Bolg/White Warg (Azog's Legion).
- Azog HECHO [doc10-p93]: Stone Flail (opción 'stoneflail' en applyNamed; F-1; Remolino sin reducir Lucha; D3 Heridas tras Destino y derriba), General of the North (Mantened firmes 12" a Héroes Orcos), I am the Master (herir Héroes ≤3+ tras ganar; ctx.cap en rollToWound), Burly. PENDIENTE Azog: White Warg (mount, Pack Master) y Signal Tower (4 partes, Lugartenientes, Destruir la torre), Bolg, Oblivious to Pain, Crushing Club/Scythe Gauntlets, etc.
- White Warg HECHO [doc10-p95]: opción 'thewhitewarg' (applyNamed exportado): montura Héroe, Unión Mortal (accesores might/will/fate con decisión deadlyUnion), Raging Beast (se queda automático al desmontar; pasa Valor), Pack Master (Mantened firmes solo Wargs una vez separado). PENDIENTE: Acciones Heroicas del Warg solo para Wargs, Signal Tower, Bolg.
- Bolg HECHO [doc10-p96]: Burly, Ancient Enemies, Bringer of Death (Terror 2, Harbinger 5, Mighty Hero 10 bajas), Flechas de Morgul (Orcos Cazadores si hay Bolg; D6 al inicio de turno, 1 = Herida). PENDIENTE: Signal Tower (img 095), Lugartenientes, Gundabad Orc Captain/Hunter Orc revisión, Berserkers, War Bats, Trolls/Ogros/Catapult Troll.
- Signal Tower HECHO [doc10-p94] (engine/tower.js; partes como siege.static D10/3H, Lugartenientes ×7 que las tripulan; Dol Guldur banner, Gundabad Marcha gratis, Angmar 6 ignora Herida, Cuerno = War horn y -1 Valor enemigo; desactivar por contacto reutiliza siege.endTurn). La coloca playTurn si Azog tiene sr 'Signal Tower' (opción 'signaltower'). PENDIENTE: 24 Guerreros en banda de Azog / despliegue a 12", colocación antes del despliegue, ver imágenes 098-100: Berserkers, Trolls, Ogres, War Bats, Catapult Troll.
- Berserker Oblivious to Pain HECHO [doc10-p98] (6, o 5+ con Estandarte de Angmar; no acumulable con Angmar: una sola tirada en TW.angmarSave); Ancient Enemies en Orcos de Gundabad/Capitán/Berserker. Goblin Mercenary Captain (Chittering Hordes, Mercenary Ambush) ya existían. Siguiente: leer img 100,101 (págs. 099-100): Trolls Gundabad, Troll Brute, Ogros, War Bats, Catapult Troll.
- Gundabad Troll HECHO [doc10-p99]: Crushing Club (D3 Heridas y Tumbado con 3+ si sobrevive), Scythe Gauntlets (+1 herir), elección de arma por decisión gundabadTrollWeapon al empezar, Ancient Enemies, Terror. Siguiente: img 101,102 (págs. 100-101): Catapult Troll, Troll Brute, Ogre, War Bat.
- Ogre Relentless Advance HECHO [doc10-p102] (tryMove envuelto: carga a través de Orcos/Trasgos/Murciélagos amigos, impacto F3 a cada atravesado, baja automática al que queda bajo la peana). Catapult Troll, Troll Brute (Crushing Blow) ya existían. Siguiente: War Bat (img 103) y revisar resto de Azog's Legion (Lugartenientes, Hunters, etc.).
- War Bat HECHO [doc10-p103]: Pluck (decisión pluckTarget al final del Movimiento: 4+ F4, si sobrevive 4+ derriba; solo Hombre o menor no trabado sobrevolado) y Piercing Talons (-2 Def al cargado y contracargadores; m.chargedAt). Azog's Legion completa salvo: 24 Guerreros/despliegue 12" con Torre, Acciones Heroicas del Warg, Lugartenientes como parte de la torre. Siguiente: revisar PENDIENTE restante: White Council (Voice of Curunír, Consuming Rivalry, Lord of the Eagles), Thráin the Broken, Dol Guldur (Nazgûl variantes, Keeper, Castellan), Spiders, Bat Swarm, Goblin-town, Army of Thror, Thorin's Company, Lake-town.
- White Council parcial HECHO: Saruman [doc10-p85] (Voice of Curunír vía sfOf, Consuming Rivalry en heroicBenefit y Strengthen Will, Lord of the Istari repite dado al Lanzar/Resistir) y Galadriel [doc10-p86] (Nenya repite Destino, Luz de Eärendil: solo 6 al disparar a ella o a 6", Dama de Lothlórien 1 Voluntad gratis/turno, Aspecto de Guerra -1 Valor 6" y nunca desarmada). CORREGIDO: Crushing Club determina D3 Heridas ANTES del Destino (n×Hurt), Stone Flail DESPUÉS. Siguiente: img 088,089 (págs. 087-088): Gandalf el Gris, Elrond, Radagast (Lord of the Eagles...).
- LISTA DE HABILIDADES HOBBIT SIN IMPLEMENTAR (calculada por nombre vs engine; OCR): Air of Self, Angmar Arisen, Dwarven Fury, Family Rivalry, Goblin Projectile, Head Shirriff, High King of the Elves, Hunt Master, Impressive Girth, Let 'em have It!, Lethal Aim, Lord of the Eagles, Many Blades, Mayor of Hobbiton, Moneybags, One of Nine, Onwards Men of Esgaroth, Powers of Nature, Shattered Spirit, Twin Elven Blades, Unholy Resurrection, Wise Council, Crushing Strength, Deadly Strength, Bifur's axe, Song to Elbereth(?). Ir resolviendo por páginas con imagen.
- Gandalf el Gris HECHO: Glamdring (+1 F en Golpes) [doc10-p16], Narya (repite Destino), Staff of Power (1 Voluntad/turno gratis, también Gandalf Blanco y Saruman). Batería+stress seed 55 OK. Siguiente: Elrond (img 062/063), Radagast (img 080/081), Thráin, Dol Guldur, Spiders, Bat Swarm, Goblin-town, Army of Thror, Thorin's Company, Lake-town. Pendientes por nombre: Lord of the Eagles(p84), Wise Council(p67), High King of the Elves(p62), Powers of Nature(p69), Twin Elven Blades(p66), Dwarven Fury(p23).
- Elrond HECHO: Hadhafang (+1 Herir vs Spirit, abilities.woundPlus), Vilya (repite Destino), Foresight of the Eldar (D6 puntos, decisión 'foresight' tras tirada de Prioridad, ±1 por punto). Batería+stress seed 57 OK. Pendiente de Elrond: Rivendell Knights no cuentan para Bow Limit; Heavy armour/Horse. Siguiente: Radagast (img 080/081), Glorfindel/Twin Elven Blades (p66), High King (p62 idx202), Wise Council p67, Powers of Nature p69, Lord of the Eagles p84.
- Lindir (Song to Elbereth: Rivendell a 6" Resistente a la Magia; Wise Council: Elrond +1 Voluntad gratis/turno, SOLO si le queda ≥1 de Voluntad: simplificación documentada) y Círdan (Shipwright's Power) HECHO [doc10-p66]; helper freeWillSrc en magic.js. Beorn Skin-changer ya existía. Siguiente: Radagast (img 080/086: Lord of the Eagles, Powers of Nature), Glorfindel (Twin Elven Blades), High King of the Elves.
- Glorfindel HECHO [doc10-p63]: Unbending Resolve (Fortify siempre: +2 dados al resistir, magic.js) y Armour of Gondolin (Monstruos no lo eligen para Poder Brutal, brutalOptions). Asfaloth Fleetfoot/12" sin verificar (comprobar). Batería+stress seed 61 OK. Siguiente: Gil-galad (High King of the Elves p62 idx202, img 065/066?), Radagast p80 (Lord of the Eagles, Powers of Nature), Twin Elven Blades(idx 62 → quizá Glorfindel/Lindir no; localizar).
- Gil-galad HECHO [doc10-p61]: Aiglos (+1 Herir en Golpes), High King of the Elves (Stand Fast 12", Héroes Elfos lo usan; armybonus.standFast). PENDIENTE Gil-galad: King's Guard (+1 pt, F6/3+), pérdida de Army Bonus / Impossible Allies con Arwen, Elladan&Elrohir, Lindir o Bilbo. PENDIENTE Elladan & Elrohir [doc10-p65] (Twin Elven Blades: 3 modos: una espada como a dos manos / dos espadas +1 Ataque / parar=Shielding; Unbreakable Bond al morir un hermano: +1F -1D, supera Valor, debe cargar/mover hacia el enemigo más cercano, Reto Heroico gratis al Héroe que lo mató). Batería+stress seed 63 OK. Siguiente: Radagast p80 (img 081-082 → Lord of the Eagles, Powers of Nature), luego Elladan&Elrohir.
- Radagast HECHO parcial [doc10-p79]: Staff of Power (Voluntad gratis), Master of Birds (LdV a cualquier punto en los.js; Águilas a 12" Resistentes a la Magia en magic.free), One with Nature (terreno difícil sin penalización siendo Infantry, terrain.js; Stalk Unseen). PENDIENTE Radagast: Sebastian (+1 Ataque F1 S1 sin Might, 5 pts), Great Eagle mount (+Courage auto al desmontar), Sleigh (montura Mv10 F3/6+ S2 D3 A4 W4 C2), Heavy lists. Batería+stress seed 65 OK. Beorn (Skin-changer/Berserk/Crushing Strength) ya existía. Siguiente: Elladan&Elrohir, luego Thráin, Dol Guldur...
- Elladan & Elrohir HECHO [doc10-p65]: Twin Elven Blades (decisión 'twinBlades': two=+1 Ataque / single=como a dos manos / parry=Escudo), Unbreakable bond (+1F -1D, pasa Valor, debe cargar, Reto Heroico gratis al Héroe que mató al hermano). LIMITACIÓN: 'debe mover lo más rápido posible hacia el enemigo más cercano' solo fuerza CARGAR si puede (sin movimiento dirigido; igual que Thorin's Wrath pendiente). Batería+stress seed 67 OK. Siguiente: Thráin the Broken, Dol Guldur...
- Thráin the Broken HECHO [doc10-p89]: Shattered Spirit (Valor sin modificar al inicio de Prioridad; doble = +2 F,S,A,C ese turno; fallo = el rival lo controla [side invertido hasta la siguiente Prioridad, origSide]; si era Bueno: no pueden dispararle, lanzarle Poderes de daño ni Golpearle). Limitación: durante el turno que lo controla el rival cuenta como modelo suyo (Ruptura/bajas por bando). Pendiente: aliados Históricos con Consejo Blanco/Gandalf y Dol Guldur/Necromancer; Impossible con el resto. Batería+stress seed 69 OK. Siguiente: Dol Guldur.
- !!! HALLAZGO GRAVE (corregido en parte): el motor NUNCA convertía el equipo (wargear/opción de arma) en m.weapon.kind/grip (m.weaponName no se leía): todos los modelos peleaban con 'espada simple' (sin lanza, sin dos manos, sin mano y media, sin élfica/forjada, sin Golpes Especiales por arma). CORREGIDO: armies.weaponFromText(texto) + build() usa la 1ª frase del wargear (LotR y Hobbit: p.rules.wargear ahora se registra) + applyOptions 'weapon' sustituye el arma; armas con nombre Hadhafang/Glamdring (hh élfica), Aiglos (lanza élfica); Deadly Strength sin -1 a dos manos. PENDIENTE: ~74 perfiles Hobbit sin texto de wargear en data/hobbit_rules.jsonl (Thorin, Bard, Gundabad Orc Warrior, Goblin Warrior, Legolas, Thranduil, Azog, Saruman, Radagast, Beorn, Gollum, arañas, Lake-town, etc.): leer su página (imagen) y fijarles arma a mano; además revisar perfiles LotR cuyo wargear dice 'sword o pick (a elegir)' (elección del jugador, no automática) y la opción 'swap' (sword->hammer: applySwap solo fija weaponName; mapear a weapon). Revisar también ataques dobles (dos hachas/dos espadas = 'Dual wield' no existe en MESBG; ok). Batería+stress seeds 71-75 OK.
- Armas: applySwap y opción 'weapon' ahora fijan m.weapon (weaponFromText); data/hobbit_wargear_ocr.json (42 perfiles Hobbit sin wargear en rules.jsonl: equipo extraído por OCR de las páginas; Goblin King pico 2 manos, Beorn hacha 2 manos, High Elf Warrior/Palace Guard mano y media élfica, Militia Captain lanza…) cargado en registerHobbit. PENDIENTE armas: ~32 perfiles sin texto (Thorin, Azog, Gundabad Orc Warrior si opción, Bard, Legolas, Saruman bastón, arañas/garras = sin arma propia, Troll Brute flails, Catapult Troll), verificar a mano con imagen Thorin/Bard/Legolas/Azog. Batería+stress seeds 77,79 OK. Siguiente: Dol Guldur Nazgûl (Unholy Resurrection etc.).
- Dol Guldur parte 1 HECHO [doc10-p109-111]: Unholy Resurrection (marcador al morir sin contar como baja; tras Prioridad D6: 3+ vuelve con 1 Herida a ≤6" (decisión 'urPlace', sin contacto enemigo); 1-2 desterrado (cuenta como baja); -1 si lo mató Poder Mágico (S.inCast) o arma élfica; +1 con Necromancer vivo = 'Master of the Nazgul'); el marcador cuenta como vivo en checkEnd; Necromancer: Drain Soul (herida del Nigromante en Lucha = muerte, Destino sí), Will as Fate (usa Voluntad como Destino), sr corregido. Variantes de Nazgûl comparten Terror/Harbinger/One of Nine/Servants/UR. PENDIENTE: máx 9 Ringwraiths (validateForce), Servants of Evil (cada Nazgûl 1 vez salvo Abyssal Knight/Slayer x2), Ringwraith con Anillo no invisible (One of Nine), fin de partida: marcador sin Nazgûl cuenta como baja para victoria, Keeper/Castellan/otros. Batería+stress seed 81 OK.
- Dol Guldur parte 2 HECHO [doc10-p112-113]: Keeper (Torturer: bajas→repite 1s / Terror a 3 / repite todo a 5; +1 Herir vs portador de Nenya/Narya/Vilya), Castellan (Terror, Will of Evil, Automatons: sin Stand Fast a Guerreros, Will as Fate, Morgul blade 1/partida: decisión 'morgulBlade' en strikeAttack, un único objetivo, herida = muerte salvo Destino). Batería+stress seed 83 OK. Siguiente: Dark Denizens of Mirkwood (p114 Beasts of Mirkwood bonus: guerreros sin Héroe), Spider Queen, Mirkwood Spiders, Giant Spiders, Bat Swarm, luego Goblin-town, Army of Thror, Thorin's Company, Lake-town; Dol Guldur pendiente: máx 9 Ringwraiths/Servants of Evil (validateForce) y composición.
- Mirkwood parte 1 HECHO [doc10-p115-117]: Poisoned Fangs (repite 1s, como Armas Envenenadas), Blinding Swarm (Lucha enemiga trabada con Bat Swarm a la mitad, m.blinded en resolveFight/fx). Ya existían Progeny, Spider Webs, Venom, Swift Movement, Monstrous Charge, Beasts of Mirkwood (verificar). Batería+stress seed 85 OK. Siguiente: verificar Progeny (Voluntad→Broodling ≤3" sin contacto, mueven y cargan, no cuentan para Ruptura) y Beasts of Mirkwood con test; Fell Wargs p107; luego Goblin-town (img 122-125), Army of Thror, Thorin's Company, Lake-town.
- Progeny: ahora también se puede invocar tras mover la Reina (cualquier momento de su Fase de Movimiento). Beasts of Mirkwood ya registrado (sin test dedicado).
- Goblin-town parte 1 HECHO [doc10-p121-122]: Gollum (The Precious: tiene el Anillo salvo otro portador; recupera el Anillo si mata al Portador en Lucha; Strangler: nunca desarmado), Goblin Captain (Cave Dweller, Chittering Hordes). Batería+stress seed 91 OK. Siguiente: Goblin King/Scribe/Grinnah/Goblin Warrior/Mercenaries (img 124-126), Goblin Projectile (p120 idx119), luego Army of Thror, Thorin's Company, Lake-town.
- Goblin-town parte 2 HECHO [doc10-p119-120]: Goblin King (Blubbery Mass, Goblin Projectile 12" S8 derriba, Relentless Advance solo Goblins), Escriba (refuerzos D3+margen, decisión scribeSummon/goblinEdge). Batería+stress seed 93 OK. Pendiente: Grinnah Swap with Me + Scourge arrojadiza, elección arma Goblin Warrior (espada/pico/maza/mayal), Trolls Campfire, luego Army of Thror, Thorin's Company, Lake-town.
- Grinnah HECHO [doc10-p120]: Scourge arrojadizo 2" F2, Swap with Me (decisión swapWithMe al inicio de la fase de Movimiento; simplificación: solo en Movimiento). Batería+stress 95 OK. Siguiente: arma elegible Goblin Warrior, Trolls Campfire, Army of Thror.
- Trolls HECHO [doc10-p125]: hoguera gratis colocada tras el despliegue (decisión campfirePlace; simplificación: cerca de los Trolls, más cerca de ellos que del enemigo), banner ya existía. Armas Goblin Warrior espada/pico/maza/mayal: sin diferencia mecánica (todas 1 mano), sin decisión. Siguiente: Army of Thror.
- Army of Thror HECHO [doc10-p18-24]: Arkenstone (Destino 3+, gratis con 4+), Anillo de Durin (Thror/Thráin, repite D6 de Prioridad una vez), Durin's Heir (Mantened firmes a todo Dwarf, sin LOS), Blood Feud (repite Herir vs Azog y su ejército), To Arms!, Oakenshield (escudo + Golpe único), Young Sage, Dwarven Fury (-D3 F, repite Herir), Sword-mace/Pick-hammer (Machacar/Perforar), Guardians of the King (+1pt, F4 -> S4). NUEVO: el escudo del equipo base ahora marca weapon.shield (sin sumar D, ya incluido en el perfil). Batería+stress 99/101 OK. Siguiente: Thorin's Company, Lake-town.
- Thorin's Company HECHO [doc10-p8-17]: sr faltantes de Balin (Longbeard, sword-mace), Dwalin (Burly, Fearless), Bifur (Embedded Axe-blade ahora conectado, Boar spear decisión lanza/hacha 2 manos, Throw Stones), Bofur (Mattock, Steadfast), Bombur (Lumbering), Dori, Gloin, Bilbo; opciones Orcrist (élfica hh, Bane+Terror Orcos/Trasgos/Uruk-hai), Sting (+1 F en Hobbit), The One Ring (m.ring; sin Voluntad de Sauron). Pendiente: Bilbo con Anillo último superviviente no es baja; Bifur Heroic Move sin gastar Poder tras quitar hacha; Thorin's Company warband de solo Héroes. Batería+stress 103 OK. Siguiente: Lake-town.
- Lake-town parte 1 HECHO [doc10-p45-51]: Master (Moneybags +1F/banner a 6"/12" con Purse-strings, Dragon-sickness con portador elegido por el rival), Braga (Master's Puppet 4+ gratis, Air of Self-importance), Bard (Saviour of Lake-town +1F/banner, Something to Fight for: rabia, Valor auto, carga al asesino), Da! Down Here! (+1/+2 F, Combate Heroico gratis con ambas), Bain Family Bond (+1 C). Pendiente: Sigrid&Tilda solo en banda de Bard/Bain (validateForce), Alfrid ya existía, resto Lake-town (Onwards Men of Esgaroth, Let 'em have It!, Lethal Aim, Many Blades, Hunt Master = Survivors/Militia pp 48-57), Iron Hills. Batería+stress 105 OK.
- Lake-town parte 2 HECHO [doc10-p52-55]: Percy (Archers This Way: repite 1s con arco, él y Milicia a 6"), Hilda Stand by our Men (ya existía), Milicia Onwards Men (sin prueba de Fuerza rota a 3" de Héroe Lake-town Trabado), Bilbo Master Burglar (Sting +1F élfica, Anillo puesto como portador, no despertó). Batería+stress 107 OK. Pendiente: Bilbo último superviviente con Anillo no es baja; Sigrid/Tilda en banda; Hunter Orcs (Lethal Aim, Hunt Master, Many Blades doc10 img 106-108), Iron Hills.

## Azog's Hunters + hallazgo de misiles (seed 113)
- HALLAZGO: los arcos/armas arrojadizas del equipo base nunca se asignaban a `m.missile` en `build()`; corregido con `missileFromText` (afecta al disparo de todos los ejércitos). Exención de arcos de Faramir's Rangers arreglada para nombres con `::`.
- Implementado [doc10-p105-107]: Many Blades (+1 A con Infantería), Lethal Aim (1 Poder gratis/turno con arco orco en Disparo), Hunt Master (ignora terreno difícil montado y conserva bonos de carga), The Price of Failure (decisión `priceOfFailure`: Yazneg se retira, Azog pasa y su ¡Aguantad! es global; Hunter Orcs/Capitanes/Fimbul/Narzug repiten Valor fallido mientras Azog viva). Test en hobbit.test.js.
- Decisión nueva sin entrenar: priceOfFailure.
- Siguiente: Iron Hills (Ballista, Chariot, «Ironfoot has come!»), Erebor Reclaimed.

## Iron Hills parte 1 (seed 115)
- Hecho [doc10-p27-30]: Dáin (Lord of the Iron Hills: Dwarves a 12" pasan Valor; Fiery Temper; Fearsome Charge (Terror al cargar); Headbutt tras ganar Duelo sin matar; War boar), Múrin (Kalazâl = Hatred Orc/Goblin/Uruk-hai, equipo corregido), Capitán (mattock/war goat), Dwarf (mattock/crossbow sustituyen escudo), Goat Rider (War goat integrado, Devastating Charge, Mountain Dweller). Monturas nuevas wargoat/warboar con `sr` heredado por el jinete.
- Pendiente: Iron Hills Chariot (p32), Iron Hills Ballista (p31: Old Twirly Whirlies, Tremendous Impact, Reliable), Erebor Reclaimed.

## Iron Hills Ballista (seed 117)
- HALLAZGO: las máquinas de asedio de las listas (Ballista, Trebuchet, etc.) no se ensamblaban como unidades; solo existían Windlance/Catapult Troll montados a mano. Añadido `mkSiege` en `assembleForce` (unidad con `siegeUnit` en el catálogo: máquina + tripulación en contacto de peana, Superior Construction +12", Engineer Captain, tripulación extra) y primera unidad: Iron Hills Ballista [doc10-p31].
- Implementado: Reliable (repite 1s), Tremendous Impact (catapultArea F4), The Old Twirly Whirlies (líneas `S.whirl`, F≤6 no puede apuntar a ≤3" ni cruzar; F7+ 5+ lo impide; se limpian en fase Final).
- Pendiente: «siempre Disparo Heroico» sin gastar Poder (sin efecto mecánico aún), colocar máquina+tripulación juntas en el despliegue (escenarios), resto de unidades de asedio de armies_siege.jsonl (Dwarf Ballista, Trebuchet, Bolt Thrower, Siege Bow, War Catapult, Assault Ballista, Windlance) por la misma vía, Carro (Iron Hills/Khandish).

## Máquinas de asedio como unidades de lista (seed 119)
- Tabla `SIEGE_UNITS` en armies.js (Iron Hills Ballista, Battlecry Trebuchet, Avenger Bolt Thrower, Siege Bow, War Catapult, Assault Ballista, Dwarf Ballista, Windlance): máquina + tripulación en contacto de peana, Veterano de Asedio (1 Poder/Voluntad/Destino, Héroe), Capitán Ingeniero, Superior Construction, Flaming Ammunition, Swift Reload, Severed Heads, Troll de tripulación (no cuenta como tripulación mínima; repite Impactar y Dispersión), tripulación extra y puntos.
- siege.js: Disparo Perforante (lanzamiento D6", Tumbado+F6 a los atravesados), Ráfaga del Bolt Thrower (D6 disparos, sin dispersión), Cabezas cortadas, Rompemuros (dos dados), Munición Incendiaria (repite 1s), área F5 (Trebuchet/Catapult).
- Pendiente: Raise the Ladders! (Assault Ballista), validar qué ejércitos pueden alistar cada máquina, Disparo Heroico gratuito de la Ballista de Iron Hills, despliegue a 6" del borde y máquina+tripulación juntas en escenarios, tripulación entrenada por familia (untrained crew) al asignar crew de otro ejército, Carro, Erebor Reclaimed.

## Carro de Iron Hills (seed 121)
- HALLAZGO: Bestias de Guerra (Mumak, Gran Bestia) tampoco se ensamblan desde las listas (solo tests). Pendiente aparte.
- Nuevo `engine/chariot.js` + `mkChariot` en armies.js: Carro = modelo con `warBeast={chariot:'ih',hits:3,str:6,crew}` (reusa infraestructura de Bestias: no cae, no retrocede, Carga Monstruosa → Ataque extra y Derribar). Opciones Capitán (75) y Campeones de Erebor (325; cuenta cuatro modelos). Tripulación `inHowdah`; `noCount` para el recuento de Punto de Ruptura.
- Movimiento: tramos rectos de 4" con giro de 45º (`chariotMove`), giro libre renunciando al avance, 3 impactos F6 al contactado (jinete y montura en Caballería), Carga Monstruosa si sobrevive.
- Combate: Lucha = la mayor de la tripulación; cada tripulante que no conduce suma Ataques al Duelo (tirados por separado); Golpes al Carro caen en la tripulación con 4+; En medio de disparos 1-4 Carro / 5-6 tripulante más cercano; destruido → tripulación perdida.
- PENDIENTE: ballesta de repetición (D6 disparos, arco de 45º) + Dwalin la maneja siempre; sustitución de tripulantes caídos (Dwarves que acaban en contacto); no Disparo/Heroic Combat desde el carro; Khandish Chariot (Defensive Bulwark, Chariot Charge 10"/3", Stable Platform, rotura de obstáculos); Magia sobre carro/tripulación; Campeones: Balin conduce siempre, Feint/Stab/Piercing individuales.
- Ballesta de repetición del Carro IH (seed 123): `CH.fireBolt` en la Fase de Disparo; D6 disparos, Ballesta, dispara tras mover y Trabada, sin En Medio de combate ni estorbo del propio carro; cada disparo elige objetivo. SUPUESTO documentado: "campo de 45º a izquierda o derecha" = cono de 45º centrado a ±90º del frente (decisión `boltSide` por turno; sin entrenar). Restan: sustitución de tripulantes y Carro de Khand.
- Carro de Khand (seed 125): modelo Carro aparte (Mv10 D7 W3, `warBeast.chariot='khandish'`, `noCount`) con el jinete dentro (miembro de la banda; Charioteer o héroe con opción Khandish Chariot). 3 tramos de 3" con giro 45º, 2 impactos F4; Defensive Bulwark: En medio 5+ jinete, Golpe 5+ puede elegir jinete, si no el Carro; el jinete lucha con su propia Lucha/Ataques. PENDIENTE: tabla de Jinete Derribado al destruir el Carro (ahora desmonta y se coloca en contacto sin tirada), Stable Platform (arco tras mover) no verificado en `canShoot` para jinete dentro del carro, 1 al cruzar arroyos destruye el Carro, magia sobre carro/tripulación, sustitución de tripulantes IH, puntos +30 de la opción en héroes (ya sumados por la opción).
- Bestias de Guerra en listas (seed 127): `mkOne` monta Comandante (conductor, capitán de banda) + Bestia + tripulación en el Howdah para "(War Mumak of Harad)" y "(Great Beast of Gorgoroth)"; spec `crew:[{name,options}]`, `beast`, `beastOptions`; valida capacidad (12/9) y tipos permitidos [02-p150,p198]; Gran Bestia lleva 9 Orcos con arco incluidos. Opciones de Mumak (Rocks, Sigils, Rappelling) ya estaban como flags pendientes. PENDIENTE: Howdah como entidad con D/W propios (D9 W5 / D8 W4), Mumak de Far Harad (comandante Mahûd Beastmaster, siempre Chieftain; Mahûd Warrior/Half-Troll en el Howdah), Mahûd Beastmaster Chieftain, bajada por Rappelling Lines, Rocks (disparo 8" F6), Sigils, banderas/tamaños de peana reales (r=2 supuesto).
- Opciones del Mumak (seed 129) [02-p199]: Tusk Weapons (4 impactos), Sigils of Defiance (Resistente a la Magia + ignorar Herida con 6 en el Howdah), Rocks (decisión `howdahRocks` por tripulante si la Bestia no se movió: 8", F6, 'thrown'). Notas: army "Haradrim" no existe en listas (solo Far Harad; "The Serpent Horde" en 02-p190 pendiente de registrar como ejército). PENDIENTE: Rappelling Lines (bajar tras mover, D6 1=caída), Mahûd Beastmaster Chieftain (perfil F4/3+ S5 D5 A2 W2 C5 M2 Wi2 Fa1? verificar), Howdah D/W propios, Foul Temperament (-1 a Valor al Estampida), registro de The Serpent Horde en listas.
- Rappelling Lines + The Serpent Horde (seed 131): el Mumak se prueba ya con el ejército "The Serpent Horde" (registrado en listas). Rappelling: tras el movimiento del bando, decisión `rappel` por tripulante (1 = caída, 2+ = a pie en contacto de peana en ángulo aleatorio). LIMITACIÓN: tras bajar no se les permite cargar ese turno (la regla lo permite). Pendiente: Mahûd Beastmaster Chieftain como comandante alternativo, Howdah D/W, Foul Temperament -1 Valor al Estampida, Mumak de Far Harad.
- Raise the Ladders! (Assault Ballista, 02-p183) NO implementable aún: el motor no tiene escaleras de asedio ni almenas (ni "ladder" en engine/). Depende de la infraestructura de escenario de muros (Helm's Deep/Minas Tirith). Queda como parte de los escenarios de asedio. «Ironfoot has come!» y Master of Battle 4+ de Dáin YA están (hook ironHillsReinf, matched.js).
- Tauriel (seed 133) [doc10-p74] estaba SIN reglas en el catálogo: añadido wargear (dagas élficas + capa élfica → Sigilo), Acciones Heroicas (Puntería, Golpe), Criatura del Bosque, Maestra de la Hoja (`bmA` fijado al inicio de cada Lucha: +1 Ataque por enemigo trabado tras el primero) y Furia Vengativa (si muere Kili Campeón de Erebor aliado: F5 D4 el resto de la partida). Revisión: los otros 4 perfiles Hobbit sin texto de equipo (Beorn the Bear, Gollum, Broodling, Goblin Captain) son formas sin arma (colmillos/garras) o escenario; su arma por defecto no tiene efecto mecánico. AUDITORÍA SUGERIDA: buscar otros perfiles Hobbit con `sr` vacío pese a tener reglas especiales en el libro.
- Thranduil (seed 135) [doc10-p72]: sr Expert Rider, Fleetfoot, Woodland Creature, Sigilo, Bladelord (+1 A con Infantería, +1 por enemigo trabado tras el primero, fijado al inicio de la Lucha); opción Additional Elven-made sword (A3, F7). PENDIENTE: Elk como montura (Strikes a F5 al cargar montado), Circlet of Kings (Aura of Dismay y Nature's Wrath una vez cada una, auto-lanzadas como 6), Heavy armour/Horse/Elf bow ya por clasificador.
- AUDITORÍA: 20 héroes Hobbit con `sr` vacío (posible regla sin implementar): Thorin Oakenshield (x2), Lake-town Guard/Militia Captain, Captain of Dale, Sigrid, Tilda, Legolas Prince of Mirkwood, Mirkwood Captain, Captain of Erebor, Tolman/Rosie Cotton, Robin Smallburrow, Gaffer Gamgee, Baldo Tulpenny, Bill Ferny, Folco Boffin, Ted Sandyman, Orophin. Revisar uno a uno contra su página.
- Legolas / Gimli (seed 137) [02-p17][doc10-p73][06-p11]: HALLAZGO GRAVE: Deadly Shot, Final Count 42, Axes of the Dwarves y "I myself am sitting pretty on 43" NO estaban en el motor. Añadidos: Deadly Shot (decisión `deadlyShot` 3 disparos a objetivos distintos / 1 disparo que impacta con 2+ sin modificadores, sin In The Way ni restricción de disparar a combate; jinete o montura a elección `deadlyShotPart`) también en Legolas Príncipe de Mirkwood; Final Count (Legolas con menos bajas que Gimli: Disparo -1; recuento por `S.killedBy`); Gimli: +1 a Herir con menos bajas que Legolas Greenleaf (no el Príncipe, FAQ); Axes of the Dwarves (decisión `gimliAxes` al inicio de cada Lucha: 3 Ataques con dos hachas o hacha a dos manos). Escenario Black Gate (Legolas no usa Deadly Shot contra combate) pendiente. Nuevas decisiones sin entrenar: deadlyShot, deadlyShotPart, gimliAxes.
- AVISO: puede haber más reglas de héroes de LotR sin motor (solo se auditaron los Hobbit). Candidato claro para el oráculo cuando el usuario lo decida.
- **BUG GRAVE corregido (seed 141): las Acciones Heroicas especiales (Golpe/Fuerza/Defensa/Puntería/Marcha/Resolución...) de TODOS los héroes del catálogo nunca se ofrecían**: el catálogo guarda 'Heroic Strike' y `heroicOptions` buscaba 'strike' (solo funcionaban Mover/Disparar/Combate/Desafío básicas). Ahora `heroicOptions` normaliza. Efecto: partidas IA y entrenamiento previo usaban un juego sin esas acciones → REENTRENAR al final.
- Acciones Heroicas que faltaban en el catálogo (OCR) añadidas con tabla `HEROIC_FIX` (Thorin TC, Gandalf el Gris, Thror, Thráin, Thorin KUM, Campeones de Erebor, Bard, Bilbo, Beorn, Azog, etc.). PENDIENTE de revisar en imagen: Elladan/Elrohir (Strike+Challenge?), Yazneg/Narzug, Thráin el Roto, White Warg, Nazgûl de Dol Guldur, Castellan, héroes de la Comarca (doc 13), Thorin III, Orophin, Dragon Emperor, Harry Goatleaf, Young Thorin (solo tiene Strength; el libro dice Strike, Strength, Defence, Challenge). 'Heroic Channelling' (Gandalf/Círdan) no existe en el motor: pendiente.
- Mirkwood Captain (doc10-p75): Criatura del Bosque, Marcha Heroica, glaive élfica con decisión `glaiveMode` por Lucha (lanza que apoya / mano y media) y Escudarse permitido; Palace Guard Captain «King's Guard» (+1 Pelea a 3" de Thranduil) sigue sin motor.
- Thorin KUM (seed 143) [doc10-p37]: A Score to Settle (repite Herir contra Azog) y Ancestral Fury (Combate Heroico gratis cada Lucha, `freeHA`). Young Thorin: 4 Acciones Heroicas (Strike, Strength, Defence, Challenge). Pendiente de Thorin: The Oakenshield ya existente.
- **BUG GRAVE 2 corregido (seed 149): ningún héroe del catálogo lanzaba Poderes Mágicos** (`m.powers` solo se asignaba a mano en tests). `armies.build` ahora convierte `CAT.powers` [nombre, alcance, lanzar] → {name,cast,range} con unificación Immobilise/Transfix, Command/Compel, Instil/Instill Fear, Fury(*), 'Your Staff Is Broken'. Pendiente: 'Collapse Rocks' no existe en el motor de magia (Gandalf el Gris); Heroic Channelling ya se ofrece como acción de Movimiento (`channelling`) si hay Poderes y Voluntad.
- Acciones heroicas completadas (seed 145): Elladan/Elrohir/Yazneg: Strike; Narzug: Accuracy; Orophin: Strength; Dragon Emperor: Resolve+Strike; Shire: Tolman, Will Whitfoot (Resolve), Holfoot, Robin (March), Baldo (Accuracy), Sid (Strength). Thráin el Roto, Nazgûl DG y Castellan: sin acciones (libro). Sin verificar: Gaffer Gamgee, Rowan, Lotho (sin acción por texto). King's Guard (Palace Guard +1 Pelea a 3" de Thranduil) hecho (seed 147).
- REENTRENAR la IA al final: ahora hay Acciones Heroicas y Poderes Mágicos que nunca estuvieron activos en las partidas de entrenamiento.
- Collapse Rocks implementado (seed 151) [01-p97]: objetivo enemigo dentro de terreno `rocks|ruin|building|cave|rockpile|stone` (solo existe `rocks` en el motor; ruinas/edificios no modelados → limitación), impacto F5; canalizado: también a todos a 2" del objetivo. Estado de poderes: todos los de POW tienen efecto (Nature's Wrath usa clave con comilla escapada; verificado).
- Thranduil (seed 153) [doc10-p72]: Alce (Mv10 F4 D5 W2 C4; `m.thrElk`; si carga, Golpes F5) y Círculo de Reyes (Aura of Dismay + Nature's Wrath, 1/partida cada uno, auto como 6, sin Voluntad; `pw.free/used` en magic.js, evento `circlet`). Pendiente: el Alce usa la Pelea de jinete 6/2+ del perfil (Pelea de montura no se suma); no se pregunta al jugador si usa el Círculo antes (entra como opción de lanzamiento normal).
- **AUDITORÍA de habilidades con nombre (seed 155)**: `data/abilities_missing.json` lista las ~193 habilidades del catálogo cuyo nombre no aparece en ningún `engine/*.js` (Horn of Gondor, Broken Mind, Stand Men of the West, Crown of Morgul, The Dark Lord, Palantír, Durin's Axe, Balrog, Watcher…). Se implementan por lotes (campo `done`), leyendo la página del libro de cada una. Algunas pueden estar implementadas bajo otro nombre (comprobar antes).
- Horn of Gondor (Boromir) hecho (seed 157): decisión 'hornOfGondor', prueba de Valor del enemigo de mayor C, gana la Lucha automáticamente si falla. Quedan 192 en data/abilities_missing.json.
- Lote 1 habilidades (seed 159): Blood of Numenor (+1 dado Resistir a 6" de Elendil/Isildur/Anárion), Stand Men/Home is the Hero/Official Meals (cuentan como estandarte), Elendil y Paladin Took Mantened firmes 12" (Paladin solo Hobbits), Furious Tirade, Frodo y Bill no cargan, Frodo sin Golpes al ganar, Pippin Against all Odds, Loyal to the Captains. Limitación: Only a Pony no restringe aún el Stand Fast ajeno; Second Breakfast pendiente.
- Lote 2 habilidades (seed 161): Pride of Dol Amroth (+1 Pelea a 3" Imrahil), banderas Dol Amroth 12" y Lamedon 6", Fearless de Lamedon (Angbor), Forlong rr1 Axemen, Hijos de Eorl +1 Ataque, Broadsword/Bladelord's Skill (6 natural sin penalización a dos manos), Théodred rr herir al cargar, Éomer +1 herir, cuerno de Erkenbrand +2 Rohan. LIMITACIONES: Théodred y Éomer 'deben cargar' NO forzado; Duinhir, Gamling (Might del estandarte), King's Huntsman, Cirion, Denethor Broken Mind, Éowyn (marcador de Théoden), Imrahil Lineage pendientes.
- Lote 3 (seed 163): Théodred/Éomer ahora DEBEN cargar (moveOptions); Powers of Nature, Swift Parry (decisión swiftParry), Haldir (banner/Fearless a 12" de Aragorn/Théoden + One Final Blow F4), Caras Galadhon/Wood Elf spear (pueden Cubrirse), Durin (hacha repite dado—decisión durinAxe, Corona 6 ignora herida, Cuerno+Terror, Anillo). Pendiente: Gwaihir heroicas restringidas, Galadriel Mirror, Floi, Herald/Vault Wardens.
- Lote 4 parcial (seed 165): Orcish Brawler (Gorbag +1 Pelea/Ataque en inferioridad), Chill Aura (Shade, decisión chillAura: -1 Duelo enemigos a 6"), For the Dark Lord! (Valor 6 con Ringwraith), Shieldbearer (Dwarf a 12" repiten Valor), banderas Commanding Presence (Khandish 6") / Bellow (Corsair 3"); Durbûrz/Thrydan/Packlord ya vía tabla de Mantened firmes.
- Lote 4b (seed 167): Sauron Unstoppable! (decisión unstoppable, impacto F8 a cada enemigo), Shelob Caught in a Web (Golpe F7 → Paralizado), Seeping Decay (Tainted), Gûlavhar (Ataques/Valor = Heridas, cura 1 por baja, máx 4), Palantír (decisión palantir, gana Prioridad 1/partida), Herald of Victory (3"; 6" al matar al líder NO implementado), Shield of Blades. Pendiente: Flames of Evil, Wormtongue (2 Might), Khamul, Knight of Umbar, Kardush.
- Lote 5 parcial (seed 169): Balrog Goblin Mastery (Moria Goblin a 12" pasan Valor), Dweller Murderous Power (cura 1 por baja), Ashrâk Death-touch (4+ Paralizado al herir/ser herido en Lucha).
- Lote 5b (seed 171): Wormtongue (Acciones Heroicas cuestan 2 Might con él a 6" de un Héroe enemigo; sin Might 2 no se ofrecen), Corona de Morgul (A3 + repetir un dado de Lanzar, decisión crownReroll; repetir al Resistir pendiente).
- Lote 6 (seed 173): Gamling Estandarte Real (banner sin -1 y +1 Might a Héroes Rohan a 3" al inicio de turno), Malbeth (5+ evita Herida a Arnor a 6"), Master Archer (Might al máximo al matar Héroe/Monster; 'In The Way solo falla con 1' NO implementado), Khamûl (Voluntad por Herida causada; gasto 1 Voluntad +1 F/S/A decisión essenceBoost).
- Lote 7 (seed 175): Pavise (+3 Defensa si no Trabado), Impervious to Bow-fire (Defensa 6 contra disparos). Quedan ~120 en data/abilities_missing.json (lista completa ordenada por héroe en el JSON; muchas son de monstruos/tambores/Kandish que requieren subsistemas).
- Lote 8 (seed 177): Cirion (+2 Valor al cargar Terror; el +2 contra Blades of the Dead pendiente), Combat Mimicry (decisión combatMimicry, copia F/S/A del oponente, revierte en Fase Final), Gaping Maw (decisión gapingMaw, 3+ traga; Destino salva), Heart of Darkness / Shadow Pawn (Kardûsh, decisiones heartOfDarkness/shadowPawn en Prioridad), Imrahil Lineage (ya vía tabla).
- Lote 9 (seed 179): Bludgeon (Treebeard/Ent; decisión bludgeon; desmontar al jinete simplificado a bajarlo de la montura), Herald's Duty (+1/+2 Defensa en contacto), Whip of the Masters (Taskmaster: 4+ Acción Heroica Move/March/Shoot gratis).
- Lote 10 (seed 181): Dragon Tough Hide (ya existía) y Wyrmtongue (1 Voluntad gratis/turno al lanzar), Duinhir Go for the Eyes (repite herir al disparar; D3 Heridas a Monsters). SUBSISTEMAS PENDIENTES GRANDES: Tambores de Moria (Drum como Objeto Pesado, 3 Heridas D10, jugar/destruir/relevar) y Watcher in the Water (despliegue desde el agua, Tentáculos, Arrastrar) — requieren unidades nuevas en listas.
- Lote 11 (seed 183): Dead-eye Shot (Blackroot Archer: repite herir con Disparo Heroico; marcador m.hsNow), Arvedui/King of the Dead ya vía tabla de Mantened firmes. (Mardin Torozûl desmarcada: pendiente).

## Lote 12 (seed 185)
- Awesome Presence (Mûmak de Harad/Far Harad, [02-p198/p206]): Haradrim/Mahûd amigos a 3" repiten un D6 del Duelo (decisión `awesomePresence`; cada dado solo una vez, se marca también en banner).
- Torozûl (Mardin [02-p102]): +1 a Herir contra Monstruos. SUPUESTO documentado: «Trollbane» no está definida en ningún libro disponible; no se aplica efecto adicional. Foe Spear de los Vault Wardens sigue pendiente.
- Miasmatic Presence (The Tainted [02-p129]): decisión `miasmatic` al inicio de Movimiento; Guerreros a 6" sin ¡Mantened la posición! ni Acciones Heroicas hasta fin de turno.

## Lote 13 (seed 187)
- The Undying: Arcana Leech (decisión `arcanaLeech`, +1 Voluntad por Poder lanzado con éxito por otro a 6") y Eternal Willpower (reutiliza Will as Fate) [02-p142].
- The Betrayer: Master of Poisons (decisión `masterPoisons`; repite todos los fallos de Herir con armas envenenadas de CaC a 6") [02-p144]. Limitación: no se aplica a disparos envenenados.

## Lote 14 (seed 189)
- Sharku, Riding Dagger [02-p174]: si un Héroe enemigo en contacto de peana falla Herir contra Sharku, Golpe inmediato de Fuerza 4 contra ese Héroe (en `strikeAttack`).

## Lote 15 (seed 191)
- Flói [02-p102]: The Living Lore (recupera 1 Voluntad cuando un Moria Dwarf amigo mata Héroe/Monstruo) y Loremaster (decisión `loremaster` al inicio del Movimiento; anula una regla especial enemiga visible hasta la fase Final). Limitación: solo reglas especiales (sr), no efectos de equipo.

## Lote 16 (seed 193)
- Sharkey Accursed [02-p213] (envoltorio de `strikeAttack`: Valor tras Golpear; si falla, impacto F4).
- Golden King Riches Beyond Renown [02-p196]: tras ver una tirada de Valor aprobada de un Héroe a 12", gasta la Voluntad justa para hacerla fallar (decisión `richesBeyondRenown`). Limitación: no se usa para bajar el Valor sin que el Héroe pase.
- Dark Marshal Rule Through Fear [02-p140] (estandarte virtual vía `srBanner`).
- Knight of Umbar Armour of the Sundered Land [02-p143]: Voluntad del Mal solo si pierde el Combate.

## Lote 17 (seed 195)
- Balrog [02-p155]: Flame of Udûn (6 tras Herida de sus Golpes → Set Ablaze; inmune al fuego), Demon of the Ancient World (Combate Heroico gratis; Drain Soul/Morgul solo mata la mitad de sus Heridas iniciales). Pendiente: Fiery lash (arma arrojadiza con arrastre).

## Lote 18 (seed 197)
- Éowyn «I Shall Kill You if You Touch Him» [02-p67]: marcador donde cae Théoden (`S.theodenMark`, guarda al asesino vía `m.lastBy`); movimiento obligatorio hacia el marcador y correa de 3"; a ≤3" Fearless, repite Herir fallidos y +1 Herir contra el asesino. Limitación: dentro de 3" se descartan las cargas.

## Lote 19 (seed 199)
- Denethor Broken Mind [02-p39]: Valor antes de Prioridad (reutiliza el control por bando de Thráin); con Boromir vivo pasa automático, con Boromir muerto falla automáticamente la siguiente vez; recupera el control en la fase Final. Pendiente: «The rule of Gondor…» (líder obligatorio en la lista).

## Lote 20 (seed 201)
- Líder obligatorio: Sauron [02-p117] y Denethor salvo con Aragorn Rey Elessar [02-p39] (`leaderCandidates` en `validateForce`). Pendiente: Sharkey/Worm (líder de banda y primer seguidor).

## Lote 21 (seed 203)
- The Dwimmerlaik Sap Fortitude [02-p130] (`sapFortitude`, decisión por punto): aplicado al gasto de Poder (`mightBoost0`) y Destino (`fateSave`). Limitación: no se aplica al gasto de Voluntad (muchos puntos de gasto dispersos) ni al gasto de Poder en Duelo/Combate Heroico (rutas propias).

## Lote 22 (seed 205)
- Tom Bombadil [02-p112]: gana siempre el Combate y nadie hace Golpes; él y amigos a 3" superan Valor; no es objetivo de Disparos ni de Poderes enemigos; se marcha a casa (Hey! Come Merry Dol!). Limitaciones: los Poderes de aliados contra Tom no se «resisten automáticamente» (simplemente no pueden apuntarle... solo se bloquean los enemigos); terreno/Jump/Swim, ZC de Tom, Hurled/Barged y no llevar objetivos pendientes.

## Lote 23 (seed 207)
- Balrog Fiery lash [02-p155]: arma arrojadiza 8" F7 (`T.MISSILE['Fiery Lash']`); el impactado que sobrevive es arrastrado a contacto de peana (`dragToBase`, sobre otros modelos; si no cabe no se mueve). Reutilizable para los Tentáculos del Watcher.

## Lote 24 (seed 209) — Watcher in the Water [02-p163]
- From the Deep: reserva fuera del tablero (`ABL.watcher`, tras Prioridad: anuncia → D6 3+; debe tirar cada fase hasta llegar), colocación en cualquier punto (candidatos: agua + rejilla; decisión `watcherPlace`), desplazamiento mínimo a 1" (turnos alternos, empieza su controlador), no carga el turno que llega. Cuenta como reserva en `checkEnd`.
- Tentacles (D6 disparos F3, 6", sin En medio, aun Trabado, arrastre con `dragToBase`), Water Dweller (Mv doble y Carga Monstruosa en agua), Many Tentacles (A≤3 con ≤3 Heridas), Dragged to the Depths (reemplaza Golpes en agua; si mata, vuelve a la reserva).
- Limitaciones: no se ignora la dificultad del agua al entrar (no existe tirada de Swim propia) y los candidatos de colocación son discretos.

## Lote 25 (seed 211) — Tambores de Moria [02-p165/p166]
- `engine/drums.js`: el Tambor es un Objeto Pesado (`carrying.drum`, D10, 3 Heridas) llevado por el segundo modelo de la unidad (Drummers: 2 modelos + Tambor, `assembleForce`). Suena (Goblin: un Tamborilero empezó el turno en contacto y sin Trabar y el Tambor no se movió; Blackshield: en contacto de peana), repetición de un D6 del Duelo a 18"/12" con un Moria Goblin amigo (no acumulable con estandarte), +1 Valor a Moria Goblin amigos / -1 a enemigos (no acumulable), destrucción por enemigo que pasa el turno en contacto sin hacer nada, relevo al morir (Take up the Drum).
- LIMITACIONES: el Tambor no puede ser disparado ni golpeado (aún no hay objetivos-objeto); sin relevo queda inservible (no se puede recoger); el Tambor no ocupa 2 plazas de banda a efectos de límites.

## Lote 26 (seed 213) — Vault Wardens [02-p108]
- Iron Shield (sin Barged/Hurled/Rend), Spear & Shield (-1 Duelo salvo apoyado por Foe Spear), Foe Spear (+1 Herir a Monstruos al apoyar a un Iron Shield). Los dos perfiles del equipo se eligen por separado en la lista (no se fuerza el par 1+1).

## Lote 27 (seed 215)
- Preternatural Agility (Hâsharin, Dalamyr) [02-p197,p209]: nunca Atrapados en pie. Erestor Noldorin Daggers [02-p80]: dagas arrojadizas y repite Herir fallidos al lanzarlas o golpear.

## Lote 28 (seed 217)
- Théoden Herugrim (Finta siempre) / Will of Men (Gríma a 6": F3 A1, sin Acciones Heroicas ni Poderes) / Stand Fast 12"; Suladân Serpent Banner (estandarte 6", sin -1) y Ascendant; Golden King Golden Throne (estandarte sin penalización); Watcher of Kârna Twin Blades (A2) y Steely Nerve (+2 Valor por cargar a Terror; vs Blades of the Dead pendiente).

## Lote 29 (seed 219)
- Dalamyr Smoke Bombs [02-p209]: lanzamiento F1 (decisión `smokeBombs` al disparar; con un 1 al impactar se agotan). Si el blanco sobrevive, gasta Voluntad (`smokeWill`) o queda Inmovilizado (Transfix canalizado).

## Lote 30 (seed 221)
- Corsair Reaver Mindless Killers [02-p210]: al inicio del Movimiento, si no hay Bo'sun a menos de 6" (y no está trabado) → prueba de Valor (decisión `reaverAutoFail` para fallar a propósito). Fallo: rampage del turno; carga al enemigo más cercano (empate: `reaverTarget`), si no puede, al aliado más cercano (queda sin mover), si no hay, 6" hacia el enemigo. +1 Herir y sin prueba de Terror al cargar. Limitación: el aliado cargado pelea por trabarse normal (sin forzar más).

## Lote 31 (seed 223)
- Espejo de Galadriel [02-p87]: objeto pesado D8 H3 colocado a ≤6" de Galadriel al inicio; lo recoge/suelta/pasa cualquier modelo amigo (`pickUp`); en la Fase Final un Héroe amigo a ≤6" restaura su Destino al valor inicial (`mirrorFate`). Limitación: el espejo aún no puede ser atacado ni destruido; la entrada por tablero en escenarios de entrada pendiente.

## Lote 32 (seed 225)
- Shieldbearer In Defence of the King [02-p106]: protege al Héroe Dwarf de mayor Tier (repartido entre Shieldbearers); si ese Héroe está trabado a ≤3" y el Shieldbearer también, Combate Heroico gratis y, si vence, su movimiento posterior es unirse al combate del protegido (`joinAlly`). Limitación: «siguiente movimiento» se aplica en el movimiento del propio Combate Heroico, no en la siguiente Fase de Movimiento.

## Lote 33 (seed 227)
- Uglúk Head Taker [02-p173]: con la fuerza rota, en vez de la prueba puede matar a un Guerrero amigo a ≤2" (`headTaker`, `headTakerVictim`); pasa automáticamente y su ¡Aguantad! es de 12" y afecta a Héroes.
- Buhrdûr Lead by Example [02-p131]: si mata a un Héroe/Monstruo, los Angmar Orc/Troll amigos a 6" cuentan como en rango de estandarte ese turno. Limitación: cuenta cualquier muerte causada por él (no distingue combate de otras).

## Lote 34 (seed 229)
- Worm When he Sneaks [02-p213]: si solo lo ven los modelos con los que pelea, F4 y A3 en esa pelea (restaura después).
- Worm Broken Loyalties [02-p213]: con Sharkey a 1 Herida y sin Destino cambia de bando (se comprueba al inicio del Movimiento); debe cargar a Sharkey o acercarse; al morir Sharkey vuelve. Limitación: solo se comprueba al inicio del Movimiento.
- Sharkey The Chief [02-p213]: validación: Líder de su banda y Worm primer seguidor.

## Lote 35 (seed 231)
- Khandish Charioteer [02-p193]: Defensive Bulwark ya estaba (Golpes: 1-4 al Carro, 5+ puede al jinete; En medio: 1-4 Carro, 5+ jinete). Stable Platform: el libro solo penaliza -1 al disparar tras mover, sin prohibir disparar con todo el movimiento, así que no hay restricción que quitar. The Chariot and Magic: Transfix/Compel sobre el Carro no lo frenan; sobre el Conductor sí (y Compel lo mueve); Blast/Call Winds no lo mueven ni tumban (ya). Limitación: poderes multiobjetivo dependen de `targetsFor` (Carro y tripulación como modelos separados).

## Lote 36 (seed 233)
- Gróblog Mithril Crown [02-p156]: al inicio de la Fase de Combate, 1D6; 4+ → Moria Goblin amigos a ≤3" (y él) +1 Pelea hasta la Fase Final.
- Cave Troll Troll Chain [02-p135]: arma arrojadiza 3" F5 (opción comprada).
- Shagrat Shield of Cirith Ungol [02-p146]: escudo (+1 D) y, si carga y gana, derriba como la Caballería (sin Ataque extra).

## Lote 37 (seed 235)
- Uruk-hai Berserker Blade [02-p180]: mano y media; si gana el Duelo usándola a dos manos puede (decisión `berserkerBlade`) en vez de asignar Golpes hacer 1 impacto F4 (+1 Herir) a todo modelo amigo o enemigo en contacto de peana implicado en el combate o apoyándolo. Contactos medidos al empezar el combate (antes de retroceder).

## Lote 38 (seed 237)
- Cave Drake Protect the Nest [02-p162]: marcador de Nido por Dragón (decisión `nestPlace` entre candidatos discretos: su posición y anillos de 6"/12"); a ≤3" del Nido pasa las pruebas de Valor (Fearless). Limitación: se coloca al inicio del primer Movimiento, no antes del despliegue; candidatos discretos.
- Khandish Horseman Dismounted [02-p192]: al desmontar suelta el arco o el hacha de mano y media (`dismountDrop`).

## Lote 39 (seed 239)
- Riders of the Dead Spectral Steed [02-p59]: antes iban a pie (Cavalry sin montura). Ahora llevan caballo (Mv 10) que es modelo Spirit con Defensa 6; el jinete conserva Mv 6 si desmonta. Revisar si otras unidades de Caballería con la montura solo en el equipo (no en opciones) tienen el mismo fallo.

## Lote 39b — fallo grave corregido (seed 243/245)
- La Caballería con la montura solo en el equipo base (Rider of Rohan, Knight of Minas Tirith, Son of Eorl, Rivendell/Galadhrim Knight, Warg Rider, Angmar Warg Riders, Morgul Knight, Kataphrakts, Khandish/Haradrim/Mahud/Serpent Rider, Bandobras, Riders of the Dead, Eorl) se construía SIN montura (a pie, Mv 6). Ahora `build` detecta caballo/caballo acorazado/Warg/camello/Corcel Espectral/Felaróf (Mv 12) en el wargear; el jinete conserva su Mv 6 (`riderMv`).
- IMPORTANTE para la IA: el autoaprendizaje previo se entrenó sin estas monturas, otro motivo para reentrenar al final.
- Pendiente de revisar: Khandish Charioteer (carro aparte, OK) y Fell Beast (Monstruo).

## Lote 40 (seed 247)
- Axeman of Lossarnach [02-p41]: al empezar el combate elige lanza o hacha a dos manos (`axeLossarnach`).
- Kataphrakts/Amdûr The Gleaming Horde [02-p185]: Shieldwall montado (+1 D con 2 aliados en contacto), también a la montura (`gleamBonus`).
- Ruffian At 'em Lads! [02-p117]: +1 Pelea contra Hobbits; en vez de Golpes puede atar a un Hobbit (D6 > su Fuerza → Paralizado) (`ruffianBind`).
- Amdûr Durtûz (espada élfica de mano y media) y The Lord of Blades [02-p185]: ante un Golpe Heroico enemigo en su combate copia gratis (o cambia su acción, sin recuperar Might) (`lordOfBlades`).

## Lote 41 (seed 249)
- Duinhir Lord of the Blackroot Vale: ya cubierto por `fiefShootRr1` (Fiefdoms: repetir 1 al disparar si no movió) — marcado hecho tras revisar.
- Lobelia The Umbrella is not Mightier than the Sword [02-p24]: si gana el combate no hace Golpes (literal).
- Sméagol Serve the Master of the Precious: validación, solo con Frodo en el ejército. (Número de página aproximado en la cita.)

## Lote 42 (seed 251)
- Dead Marsh Spectre A Fell Light is in Them [02-p56]: opción de movimiento `fellLight` (enemigo a ≤12" con LV, una vez por turno): prueba de Valor; si falla, movimiento completo elegido por el jugador del Spectre (`fellLightMove`), sin entrar en Zona de Control enemiga, ni cargar, desmontar o tumbar; después restaura su estado de movimiento. Limitación: «sin Activas el resto de la fase» se marca (`noActiveTurn`) pero aún no lo consultan las habilidades Activas.

## Lote 43 (seed 253)
- Rey Brujo / Espectro Might-Will-Fate [02-p118/p119]: ya estaba en `assembleForce` (`stats` M/Wi/Fa, +5 pts por punto, 150 y 110 máximos); verificado con test y marcado hecho.
- Lurtz Find the Halflings [02-p173]: en la tirada de refuerzos de su banda elige el resultado (`lurtzChoose`). Madril Master of Ambush [02-p42]: ±1 a la tirada de refuerzos de su banda, o de cualquier banda si está en el tablero (`madrilMod`). Limitación: solo en el escenario con `reinforce` (Reconnoitre/matched); la tirada de «dónde despliega» de otros escenarios no la modifica aún.

## Lote 44 (seed 255)
- Merry/Pippin "For the Shire!" [02-p14]: a ≤3" de Boromir gastan su Might en las Acciones Heroicas (`altPayer/payAlt`). Limitación: no cubre el Might gastado en tiradas/Duelo, solo Acciones Heroicas.
- Sam "Let him go or I'll have you, Longshanks!" [02-p13]: Combate Heroico gratis si Frodo está trabado a ≤6" (vía `freeJoin`: tras ganar su combate se une al de Frodo). Según el motor Sam debe estar trabado para declararlo.
- Eorl Legendary Hero [02-p70]: primer Might gastado cada turno, 4+ gratis (propiedad `might` con setter, activada al primer Movimiento).
- Balin Durin's axe [02-p101/103]: hacha a dos manos Master-forged + repetir un dado de Duelo.
- Heraldo The Life Guard [02-p105]: ante la tirada de Destino del King's Champion, los Heraldos en contacto prestan su Destino (se gasta primero el de ellos).

## Lote 45 (seed 257)
- Eorl the Young [02-p70]: con otro Héroe con nombre de Rohan pierde el Bonus; toda alianza Imposible salvo Minas Tirith sin Héroes con nombre (validateForce; "con nombre" = Héroe no genérico, `isNamedHero`). Gil-galad [02-p73] ya existía.
- Elrond [02-p78]: Rivendell Knights no cuentan para el Límite de Arcos.
- Dragon Knights [02-p186]: solo seguidores con Black Dragon.
- Great Beast Battle Platform [02-p150]: tripulación del Howdah `noBowLimit`.

## Lote 46 (seed 259)
- Bill the Pony Second Breakfast [02-p18]: al fin del Movimiento, un miembro de la Fellowship (por nombre) que movió y acabó en contacto con Bill puede intentar recuperar Might/Will/Fate gastado (D6 5+); una vez por turno y Bill. Decisiones: breakfastWho/Kind/Try. Limitación: Fellowship identificada por nombre del héroe.

## Lote 47 (seed 261)
- Maggot Grip, Fang and Wolf [02-p23]: `assembleForce` añade los 3 perros como primeros seguidores; usan el Valor de Maggot mientras viva (`borrowedC` en `courageTest`).
- Drûzhag Master of the Dark Wild [02-p157]: Bat/Warg/Spider a ≤12" usan su Valor si es mejor (se aplica el máximo; la elección es siempre ventajosa). Pendiente: Fury solo para sus criaturas y mezcla de listas (no hay validación de lista, ya es libre).
- Ashrâk Spider-kin [02-p158]: Stand Fast! y Shroud of Shadows solo a Spiders. Pendiente: Poison Blood (mejora Venom-back +2 pts) y Heroic Channelling restringido.

## Lote 48 (seed 263)
- Sauron The Flames of Evil [02-p117]: Ataque Brutal; un único Golpe (F de Sauron) contra un Infantry/Cavalry enzarzado; si sobrevive (aunque no sufra Herida) queda Set Ablaze (el impacto F9 lo aplica `setAblaze`). Decisión `flamesOfEvil` (no entrenada). Limitación: contra Cavalry el Golpe se resuelve con `hit3` sobre el modelo montado (sin separar jinete).

## Lote 49 (seed 265)
- Khandish Chariot Charge [02-p193]: ya cubierto por `chariotMove` (giro 45º, avance 10" en línea recta, 2 impactos F4 por contacto, Carga Monstruosa conservada); revisado, sin cambios.
- Gríma A Traitor Within [02-p172]: estado `traitorHidden` (`attachTraitor`): enemigos no le disparan ni estorba el disparo, sus Golpes se anulan (`traitorSpared`); se revela (`revealTraitor`) si Saruman muere, si Gríma carga o si hiere (aunque el Destino lo evite); decisión `traitorHold` (no golpear al ganar el Duelo). PENDIENTE: el despliegue en la banda enemiga (colocarlo al desplegar/entrar la banda) solo está disponible como función `attachTraitor`; falta la opción en el constructor de fuerzas/UI.

## Lote 50 (seed 267)
- Warg Marauder [02-p168]: `build` crea Cavalry (Warg, Mv10) con `marauder={n:3,shield,bows:2}`; Terror, +1 Valor y +1 Defensa (todas las partes) mientras viva el Goblin con escudo (`marauderLoss` baja D al caer); On the Hunt: dispara un tiro por cada Goblin con arco aun movido/Trabado (`canShoot`/`shootOne0`); Lethal Union: +1 Ataque por Goblin tras el primero si no disparó (`fx0`); cada Herida al jinete mata un Goblin (decisión `marauderLoss`, por defecto el arquero). Limitaciones: si la montura muere el jinete arrojado es el modelo base (los otros Goblins desaparecen); un Fate no aplica (Goblins sin Destino).

## Lote 51 (seed 269)
- Ashrâk Poison Blood [02-p158]: opción "Venom-back spider" (+2 pts) en Giant Spider (gana Venom); validación: requiere Ashrâk en la fuerza. La mezcla de listas en su banda ya es libre (el motor no valida pertenencia a lista).
- Lista `abilities_missing.json`: 0 pendientes. Siguiente fase: auditoría de héroes con `sr` vacío, huecos conocidos (Gríma en banda enemiga en el constructor, Mirror destructible, noActiveTurn, Drûzhag Fury, Ashrâk Heroic Channelling), reentrenar IA.

## Lote 52 (seed 271)
- Auditoría de héroes sin sr/abilities: 30 en el catálogo; casi todos son genéricos sin reglas propias. Revisados Gandalf el Blanco (Glamdring/Narya ya cubiertos) y Goldberry [02-p113], que no tenía nada: añadido `River-daughter` (inmune a disparos y a Poderes, también amigos; su bando gana todo Combate y nadie Golpea (misma ruta que Tom); ella y amigos a 6" pasan Valor; enemigos no entran en su ZC; no recoge objetivos; pierde 1 Voluntad al luchar y se marcha a 0 Voluntad o sin otros amigos aparte de ella y Tom; requiere a Tom en la fuerza).
- Corregido de paso: el filtro de Poderes sobre Tom comprobaba el contenedor {pw,target} en vez del objetivo (Tom no era inmune).
- Pendiente de Goldberry: modelos arrojados/empujados paran a 1" de ella; permiso del jugador para entrar en su ZC (ahora siempre prohibido a enemigos); Swim automático; Refreshing Song no verificado.

## Lote 53-54 (seed 273)
- noActiveTurn [02-p56]: el modelo afectado por A Fell Light is in Them no usa habilidades Activas (heal, raiseSpirits, fellLight) el resto de la fase de Movimiento; sí se mueve.
- Gríma A Traitor Within: spec `{name:'Grima Wormtongue',traitor:true}` marca `traitorPending`; `autoDeploy` lo coloca tras desplegar al enemigo, pegado a la banda elegida (decisión `traitorWarband`) y activa `traitorHidden`. Pendiente: UI para que el humano elija la banda enemiga y el punto exacto.
- Mirror of Galadriel destructible: el libro [02-p87] da Defensa 8 y 3 Heridas pero NO describe cómo atacarlo; no se inventa el procedimiento (queda documentado como silencio del libro; si el usuario lo pide, se aplica la filosofía de diseño: Golpes/disparo como contra un modelo).

## Lote 55 (seed 275)
- Drûzhag Fury [02-p157]: afecta a él y a Bat/Spider/Warg (`furyAny`); Ashrâk Fury (Spider): solo Spiders (`furyKw`). Antes `furyKw` nunca se asignaba (Fury afectaba a todos).
- Pendiente (Ashrâk): Heroic Channelling restringido a Spiders (verificar efecto en `heroicDeclare`).

## Reentrenamiento IA tras Lotes 29-55 (en curso)
- Motivo: el entrenamiento previo (act30) se hizo sin acciones heroicas especiales, sin Poderes Mágicos y sin monturas de equipo base en Caballería (bugs corregidos). Nuevas decisiones sin entrenar usan el featurizer genérico.
- Carpeta `ai/act_re` (arranca de act30, liga: autojuego / aleatoria / act30). Bloque 1: 688 partidas (total 748), ~0,6 s/partida.
- Criterio de adopción: >=15/24 contra act30 (`node ai/eval.js ai/act_re/weights_latest.json 24 0.25 ai/weights_act30.json`).
- Resultado: act33 (3836 partidas desde act30 con el motor corregido, liga vs act30) vs act30 = 18-6-0 (temp 0,25, 24 partidas) → ADOPTADO como Difícil (`ai/weights_act33.json`, `levels.json`). Fácil/Medio sin cambios (act1). Nota: las decisiones nuevas (smokeBombs, reaver*, flamesOfEvil, marauderLoss, traitorHold, breakfast*, etc.) aprenden con el featurizer genérico.

## Lote 56 (seed 279)
- Goldberry: el Arrojar (`hurl`) se detiene a 1" de ella sin efectos sobre ella [02-p113]. Pendiente: Empujar (barge) hacia ella (caso raro), Swim automático, Refreshing Song no verificada.
- Ashrâk Spider-kin: Heroic Channelling solo afecta a su propio lanzamiento (Poderes de Ashrâk: Fury (Spider), Shroud solo Spiders), por lo que no requiere restricción adicional.
- Revisión final de huecos documentados pendientes: Raise the Ladders (infraestructura de escalas), Mirror destructible (libro silente), UI del humano para Gríma (banda enemiga y punto).

## Lote 57 (seed 281) — Asalto a la fortaleza [01-p123..p124] (hueco en reglas base)
- Nuevo `engine/fortress.js`: Puertas (rasgo `S.terrain` con `gate={D,W,owner}`): en la Fase de Lucha todo modelo enemigo en contacto de peana (no Trabado ni Caballería) puede atacarla (decisión `attackGate`, gana automáticamente, hiere contra su Defensa; cada éxito = 1 Herida; a 0 se retira) [p123]; disparos de F5+ pueden dañarla (`shootGate`, no conectado aún a la selección de objetivo); Ariete: F = mayor portador +1 por cada otro (máx. 10; >10 repite fallos), 1 Ataque automático (`ramStrength/ramAttack`) [p124].
- Escalas de asedio: Objeto Pesado D8/2H (`newLadder`, `raise`); empujarlas en la Fase de Movimiento (`pushLadder`, D6 4+, +1 por ayudante, -1 por escalador, Monstruos ±3, gasta el movimiento) [p123]; perder un Combate en la escala: D6 1-3 cae con daño de caída y, por cada modelo debajo, D6 1-3 también cae (`ladderFall`, enganchado a `resolveFight` vía `S.fightWinner`).
- PENDIENTE de integración: cargar escalas/arietes (portadores múltiples, levantado automático al tocar el muro, ariete que debe acabar su movimiento en la puerta), trepar por ellas con el combate de Barrera, atacar escalas no portadas (D8, 2H, pierden Duelos), disparo contra puertas en `shootTargets`, y definir `gate` en los escenarios de asedio (Helm's Deep, Minas Tirith). Raise the Ladders! (Assault Ballista) depende de esto.

## Lote 58 (seed 283)
- Disparo contra puertas conectado: en `shootOne0` las puertas enemigas a alcance son objetivos válidos para armas de F5+ (`FT.gateTargets`, opción `{gate}` en `shootTarget`; el featurizer genérico la acepta, comprobado con act33). F4 o menos no pueden dañarlas [01-p123].
- Sigue pendiente (Lote 57): portadores múltiples de escalas/arietes, escalas no portadas atacables, trepar con combate de Barrera, `gate` en escenarios, Raise the Ladders!.

## Lote 59-60 (seed 287)
- Objetos Pesados de asedio con varios portadores (`carriers`, `FT.carryTogether`): dos o más se mueven sin penalización [01-p110]; la escala se alza sola al tocar un muro (`FT.afterMove` tras cada acción de movimiento) y los portadores la sueltan [01-p123]; el Ariete (`S.rams=[{carriers}]`) golpea automáticamente una vez por turno si todos los portadores tocan la puerta [01-p124]; escalas en el suelo sin portadores atacables (D8, 2 Heridas, decisión `attackLadder`) [01-p123].
- Raise the Ladders! [02-p183]: `SG.ladderTargets/raiseLadderShot`: la Assault Ballista nomina un punto del muro a alcance con una escala propia a 6" de su base; tirada de Impactar normal; al impactar la escala se alza, los portadores la sueltan y uno sube y cuenta como Carga; el defensor no recibe beneficio de la barrera ese turno (`barrier.defends`). Limitaciones: no se comprueba Línea de Visión al punto nominado; un punto por muro (el más cercano a la máquina).
- Sigue pendiente: trepar por escalas con el combate de Barrera (opción de movimiento `climbLadder` y `l.climbers`), `gate` y muros definidos en los escenarios de asedio (Helm's Deep, Minas Tirith), reglas de Torres de asedio ya existentes (`tower.js`) sin revisar contra p125+.

## Lote 61 (seed 289)
- Trepar escalas alzadas [01-p123][01-p30]: opción de movimiento `climbLadder` (modelo libre, no caballería, no portador; pie de la escala a 1" del muro, coste = distancia al pie + altura de la escala ≤ movimiento restante); `FT.climb` coloca al modelo arriba; si hay un defensor en contacto con lo alto es una Carga y el Combate se resuelve como Combate a través de Barrera (`barAtt`, `climbers`); si pierde, `ladderFall`. Limitación: no se comprueba que el punto de subida esté libre de otros modelos; la Zona de Control en la escala usa la barrera del muro.

## Lote 62 (seed 291)
- `FT.addGate(S,{a,b,D,W,owner})` y `FT.addRam(S,carriers)`: montaje de puertas y arietes para escenarios/tableros de asedio. Los escenarios actuales (Muralla del Abismo, Minas Tirith) no definen puertas destruibles propias: el reglamento de escenario no da Defensa/Heridas de puerta; no se asume ninguna. Se activan al montar el tablero con estos helpers.
- Pendiente: revisar torres de asedio (`tower.js`) frente a 01-p125+; UI para asignar portadores de escalas/arietes.

## Revisión de torres (tras Lote 62)
- `tower.js` implementa solo la Torre de Señales de Azog [doc10-p94]. El reglamento base (01) no contiene reglas de torres de asedio (el asedio acaba en 01-p124); no hay nada más que implementar. Motor de reglas de asedio completo respecto al texto disponible.
- Estado: 0 habilidades pendientes, batería y stress OK. Pendiente de decisión del usuario: publicar artefacto, oráculo de reglas (auditoría frase a frase), más entrenamiento de la IA.

## Lote 63 — Interfaz jugable (ui/)
- Bundle único `ui/dist/mesbg.html` (carátula cozy, ajustes, tablero canvas, popups arrastrables, dados animados, apilamiento estilo Combat Commander, deshacer, modo espectador, guardado local, service worker con aviso «Hay una versión nueva»).
- Decisiones humanas por *replay determinista*: el motor lanza `Pending`, la UI añade la elección y rejuega desde la semilla (memo de caminos en `geom.js`).
- Asedio: popup «portadores» para asignar escalas (izq./der.) y ariete; el motor ofrece destinos de contacto con muro/puerta (`FT.contactDests`).
- Corregido: el límite «objeto ligero se mueve una vez» bloqueaba al 2.º portador de escalas/ariete (ahora solo objetos no pesados).
- Límite conocido: los eventos se informan tras ocurrir; la tabla previa con el número necesario aún no sale antes de cada tirada automática.
- Los destinos ilegales se rechazan al aplicar (evento `moveDenied`).

## Lote 64 — Oráculo de reglas (fase 1)
- `audit/main_audit.js` + `audit/RULESAUDIT.md`: bloques PRI, WND, DUEL, COU, SHT, MOV/CZ/CHG; 0 violaciones reales tras corregir 3 fallos (eventos fantasma, datos de eventos, objetos pesados).
- Fases siguientes listadas en RULESAUDIT.md.
- Fase 2: tablas Saltar/Trepar, Retroceder, Destino, invariantes; corregido Infundir Miedo (magic.js).
- Fase 3: Golpes x2 contra Tumbado tras Bash corregido; bloques STK/MIGHT.
- Fase 4: En el Camino, desempate de Duelo, retroceso sin contacto.
- Fase 5: disparo (contra combate, trabado, tumbado), Lanzar/Resistir.
- Fase 6: terreno en el oráculo; corregido el teletransporte tras 6 en Saltar/Trepar.
- Fase 7: terreno difícil y Terror en el oráculo.
- Fase 8: dados del Duelo, Fuerza Rota; aviso sobre timeouts del oráculo.
- Fase 9: oráculo de barreras y caídas; corregido recorte de movimiento en terreno difícil tras 6 en Saltar/Trepar. Falta modelar huecos (Leap).
- Fase 10: Salto de hueco verificado (alcance, aterrizaje, caída por profundidad).
- Fase 11: cobertura de Poder ejercitada (0 violaciones).
- Fase 12: corregidos PV invertidos por Fuerza Rota en escenarios; oráculo VP; test/vp.test.js.
- Fase 13: corregidos PV invertidos en Luna y Campeones; test de tabla de Rotura en 12 escenarios.
- Fase 14: Jinete Derribado automático; oráculo Caballería x4 y Terror.
- Fase 15: Monstruos revisados; test exacto de Lanzar.
- Fase 16: BUG GRAVE: Monstruos reales no usaban Poder Brutal (isMonster); Rota al inicio de turno; War Beast sin Brutal.
- Fase 17: Armas envenenadas y Nervios de acero conectados; flags.js y unimpl.js.
- Fase 18: Pall of Darkness, Sauron Will gratis, fix solape Crushing Blow, oráculo courageBoost (local, sin subir).
- Fase 19: opción Merry & Pippin de Treebeard (local, sin subir).
- Fase 20: Stable Platform; Battle Platform y Defensive Bulwark verificados (local).
- Fase 21: escenarios 13-18 y Stand Fast de héroes verificados sin cambios (local).
- Fase 22: cierre; todo verificado (local, sin subir).
- Fase 23: Merry y Pippin pasajeros reales; Duelo de jinetes arrojados; avisos con OK y tiradas con tabla en la UI (local, publicado a petición del usuario).

## Fase 24 · Vista 3D (única)
- `ui/view3d.js` (Three.js r152 inline): tablero con césped, terreno (bosques con árboles, agua, colinas, muros/puertas/obstáculos), objetivos, escalas, miniaturas reales del mod (377 mallas simplificadas + texturas JPEG en `models3d.bin/json`, 11 MB), peana por bando, aro dorado en héroes, heridas, derribados tumbados, miniaturas giradas hacia el enemigo más cercano; aviso de respaldo (ficha con la imagen) si falta la malla.
- Cámara: arrastrar = mover, pellizco = zoom y giro, botones ↺ ↻ ◢ (girar/inclinar), ⛶ encuadra. Toques → rayo al plano del suelo (misma lógica de selección/apilado). 2D solo si el dispositivo no tiene WebGL.
- Pendiente de publicar: `dist/` necesita `models3d.*` junto al HTML.

## Fase 25 · Segundo oráculo independiente
`audit/second_oracle.js` (invariantes + contabilidad + tablas/estadística + estructura + determinismo). Corregidos 3 fallos reales (jinete desmontado encima de la montura, salida del tablero, montura muerta como separada). Detalle en `audit/RULESAUDIT.md` Fase 24. Sin publicar ni subir (pendiente de que lo pidas).

## Fase 26 · Tercer oráculo independiente
`audit/third_oracle.js`: fidelidad de datos (436 perfiles), cobertura de 258 reglas y 33 escenarios Monte Carlo contra probabilidades exactas. 0 violaciones; mutaciones detectadas. Sin cambios en el motor. Sin publicar (pendiente de que lo pidas).

## Fase 26b — Legiones completas
- Equipo de Demolición uruk-hai alineable en Assault upon Helm's Deep (engine/legions.js): 2 Guerreros + Berserker con antorcha + Carga. Eje D del 3.er oráculo: 204 unidades ensambladas, 0 violaciones. Corregido el falso hallazgo de los '63 perfiles no están en el motor' (los sirve legions.js). Pendiente: Publica.
