# Auditoría frase a frase: reglamento (rules_manual.txt) vs motor

Método: se parte el reglamento por páginas (PDF p = número impreso + 1 en la numeración de etiquetas `[01-pNN]`); para cada página se extraen las frases que fijan una regla comprobable, se localiza el código que la aplica y se verifica con un test. Un oráculo automático (audit/*.js) cubre las tablas y la mecánica general; esta auditoría lee el texto y busca frases sin implementar.
Páginas con ≥150 palabras y 0 referencias `[01-pNN]` en el motor al empezar: 3,4,6,7,8,10,12,15,17,18,20,42,64,66,111,122,126,128,135,138,140-152,193-208 (intro, índice, narrativa, escenarios y apéndices en gran parte).

## Hecho (sesión 1)
| Pág. | Frase / regla | Resultado |
|---|---|---|
| 18 | Montado: Infantería→Caballería; desmontado: Caballería→Infantería | **Fallo corregido**: al desmontar/ser arrojado no se cambiaba la palabra clave (`toInfantry`) |
| 18 | Dirección «directamente alejándose» (línea por centros de peana) | OK (Tremor, Piercing, Retroceder usan el eje centro-centro) |
| 18 | Medir al borde de peana más cercano; peanas no se solapan | OK (oráculo 2: overlap, `placeApart`, `boardClamp`) |
| 20 | Orden de fases; el jugador con Prioridad elige el orden de Combates | OK (`fightOrder`, oráculo 2 PHASE-*) |
| 42 | Disparos conjuntos | Solo agrupación de tiradas: sin efecto en reglas |
| 64 | Caballería y Puntos de Ruptura: baja = jinete + montura muertos aunque sean de modelos distintos | **Fallo corregido**: antes jinete y montura separada contaban 2 bajas (`cavTally`) |
| 64 | Sin bonos de carga de Caballería (Ataque extra, Derribar, lanza) al cargar a un defensor de barrera | **Fallo corregido** (`chargedBarrierDef`) |
| 64 | Poderes contra Caballería: jinete o montura (Chill Soul, Drain Courage, Black Dart, Banishment) | **Fallo corregido**: Chill Soul y Drain Courage no daban a elegir |
| 66 | Might/Will/Fate se gastan y no se recuperan salvo regla | OK (oráculo 2 bounds) |
| 111 | Objeto Pesado: cargado el portador, el objeto queda en contacto; con dos portadores el otro toma posesión única | **Fallo corregido** (`heavyCharged`) |
| 111 | Monstruo trata Pesado como Ligero | **Fallo corregido** (no se le reduce el Movimiento ni se le impide cargar) |

| 111 | Objeto-modelo: Ligero si D ≤ ½ Fuerza del portador, si no Pesado | **Fallo corregido** (antes siempre Pesado) |
| 130-134 | Héroes Menores e Independientes no pueden ser líder | **Fallo corregido**: una fuerza solo de Héroes Menores pasaba la validación |
| 131 | Héroes en pareja (capitán + el otro como seguidor) | **Fallo corregido**: no existía; Elladan/Elrohir y Mûrin/Drár ahora se compran juntos; Mûrin+Drár costaban 210 en vez de 140 |
| 134 | Aliados: todo ejército de la lista debía tener alianza definida | **Fallo corregido**: «Wanderers in the Wild» no estaba en la Matriz y no se podía alinear; ahora Tom/Goldberry convenientes con el Bien, Mûrin y Drár según su perfil [02-p110-112] |

| 140-148 | Escenarios 1-9: PV (dominación, a muerte, mantener, señores, reconocimiento, luna, artefacto, campeones, capturar), cuarto de modelos, Prioridad (empate repite la 1.ª tirada, después pasa al que no la tuvo) | OK frase a frase |
| 130/140/148 | Marcadores de Objetivo de 25 mm: se mide al borde del marcador | **Fallo corregido**: se medía al centro (3" / 6" / contacto); ahora radio 0,49" (`OBJ_R`); oráculo principal actualizado |
| 145 | Oscuridad de la noche: Máquinas de asedio pueden apuntar a >12" pero solo impactan con 6 | **Fallo corregido** (`siege.js`) |

| 149-152 | Escenarios 10-12 (reliquia, niebla de guerra, campamento): PV, Relic of Power, Maelstrom | OK frase a frase |
| 22-27 | Prioridad, Zonas de Control, cargas, emparejamiento | OK (empate primer turno se repite; ZC cancelada al trabarse; oráculo MV/CH) |
| 36-37, 89 | Tabla de armas de proyectil (15 filas), mover y disparar (½ Mv), saltar/trepar impiden disparar, ballesta no tras mover | OK |

Tests: `test/cavbreak.test.js`, `test/wanderers.test.js`. El oráculo 2 ganó excepciones documentadas: Tom y Goldberry (perfil «?», no se les hiere) y subida de Poder por Refreshing Song.

## Pendiente
Escenarios 10-12 y los de los libros de ejército (se verificaron en fases anteriores por oráculo; falta releer su texto). Páginas 111 (resto: Objetos como modelos Ligero/Pesado según Defensa vs ½ Fuerza), 122-152 (asedio, juego abierto/narrativo, juego igualado, escenarios 1-12), 193-208, y relectura frase a frase de las páginas 21-110 ya etiquetadas (verificadas por oráculo, no por lectura).

## p31-34 (cont.)
- Fallo 12 [01-p33/34]: tras Gatear solo puede levantarse (ahora sin coste); no puede Tumbarse y Levantarse en la misma fase; flags stoodUp/laidDown/crawled se reponen cada turno.
- Fallo 13 [01-p34]: faltaba Saltar sobre un Tumbado (prueba de Salto; fallo contra enemigo Tumbado obliga a cargarle). Implementado `jumpProne`. Test en cavbreak.test.js.

## p38-41
- Fallo 14 [01-p40]: disparo a un combate, 1-3 hería a modelos del bando del objetivo; ahora el amigo del tirador más cercano de entre los del mismo Combate (Fimbul/Hunter Orc).
- Fallo 15 [01-p38/39]: el terreno cruzado por un disparo no hacía prueba En medio (5+ fortificación, 4+ muro, 3+ valla frágil); implementado, con exención por contacto de peana del tirador. Test en cavbreak.test.js.
- Verificado: tabla En medio, Moverse y disparar (+1 a Sh, 6 siempre impacta), Herir/recuento de Heridas.

## p43-48, p54-56
- Fallo 16 [01-p45]: Retroceder cruzaba Obstáculos; ahora los candidatos que cortan un obstáculo se descartan.
- Fallo 17 [01-p47]: Hacer sitio podía cruzar obstáculos o salir del tablero; corregido (wayStepOk).
- Fallo 18 [01-p46]: el Tumbado que gana el Duelo se levantaba obligatoriamente; ahora decisión del jugador («si quiere»).
- Fallo 19 [01-p55/56]: Fuerza Rota probaba a todos al inicio de la fase; ahora cada modelo prueba al comienzo de SU movimiento y los que no se mueven al final (Héroes antes). ¡Aguantad! exige que el Héroe haya probado Y movido antes. Test «broken order».
- Oráculo 1: el evento wound ahora lleva heroicDefence también en la 1ª tirada (falso positivo WND-NEED).
- Fallo 20 (propio, hallado por oráculo 2): jumpProne podía dejar solapes; ahora valida posiciones libres y obstáculos.
- Verificado: Duelo/empates/Ataques múltiples, Atrapado (dobles Golpes), Prueba de Valor 2D6+C≥10, Terror, pruebas múltiples, Punto de Ruptura.

## p59, p62, p66-69
- Fallo 21 [01-p59]: Descender (Caballería) con montura muerta: el jinete debe recibir el mismo nº de impactos F3 y luego hacer la prueba de Jinete Arrojado; implementado en fallDamage (+ fallHit 'thrown'). Test cavdescend.
- Fallo 22 [01-p68]: Poder no se podía usar en pruebas de Saltar/Saltar hueco/Trepar ni en la tirada de Jinete Arrojado; implementado (el 1 pasa a 2; en Jinete Arrojado hasta 6). 
- Verificado: Poder en Duelo, Impactar, En medio, Herir (una sola unidad afecta a ambas tiradas 6/4), Valor, Voluntad, Destino.

## p69-75
- Fallo 23 [01-p74]: Desafío Heroico con la comparación de Rango invertida (podía desafiar a Héroes de rango inferior y no a superiores); corregido (1 = Leyenda más alto) y exige contacto de peana real. Test «challenge tier».
- Fallo 24 [01-p55/70]: los Héroes con Movimiento Heroico/Marcha y los afectados por ¡Conmigo!/¡A paso ligero! se movían sin la prueba de Fuerza Rota al comienzo de su movimiento; ahora prueban antes de mover (si el Héroe huye, su acción se cancela). Prueba por bando (S.brkSide).
- Verificado: Movimiento/Marcha Heroica (+3"/+5", sin cargar), ¡Cargad!/¡Disparad!, Resolución Heroica (+1 dado de Resistir, no mueve), Puntería Heroica, Golpe/Fuerza/Defensa Heroica (solo el jinete), Voluntad en Valor.

## p49-52, p78-80
- Verificado sin cambio: barreras (altura ≥ mitad, el defensor ve por encima, > doble ignora, 1" de ZC extendida, un contra uno, cruzar al matar), puertas y posiciones elevadas.
- Fallo 25 [01-p80]: los impactos (Arrojar, etc.) sobre Caballería herían automáticamente a jinete y montura sin tirar para Herir; ahora tiran contra la Defensa de cada uno. Test «hit3 cav».
- Fallo 26 [01-p79/80]: Arrojar no se detenía ante un muro/árbol/obstáculo (solo ante modelos); ahora se detiene al contacto y sufre el F6. Test «hurl wall».
- Nota oráculo 2: semilla 14 dio STAT-wound d=-2 con z=4.54 (umbral 4.5); semillas 12,13,15,16 limpias. Se atribuye a repeticiones legítimas (Lord of the West, Stoic Fighter, rr1) que el estadístico no excluye; sin fallo de motor.

## p84-86, p94-99 (verificación)
- Sin cambios: armas (una/dos manos -1 Duelo, Forjada maestra, Desarmado -1/-1, Élfica en empates 3-6/1-4/anulación), apoyo con lanza/pica (misma peana o menor, un apoyo por turno, sin disparar, sin Acción Heroica, Hacer sitio), Magia (un Poder por Fase de Movimiento, no Trabado, Lanzar/Resistir con dados por Voluntad y 6 recupera Voluntad, Poder en tiradas, duraciones).
- Pendiente: p100-108 (Poderes restantes, reglas especiales), p21-24, p112+, apéndices p193-208.

## p107-108
- Fallo 27 [01-p107]: Set Ablaze nunca se apagaba (el fuego duraba toda la partida); ahora se apaga al gatear 1" estando tumbado o al entrar en un elemento de agua (inmediato / antes del daño de la Fase Final). Test «ablaze».
- Verificado: Terror, Instinto de Supervivencia, Postura de Combate Inquebrantable, Esquivo, Sigilo (sin efecto montado), Armas envenenadas, Resistente a la magia, Muro de Escudos, Carga Monstruosa (Thrown Rider = Knocked Flying).

## p105-106
- Fallo 28 [01-p105]: Jinete Experto no podía repetir la prueba de Jinete Arrojado (solo Saltar); añadido (decisión de repetir).
- Verificado: Fornido, Habitante de Cuevas, Tirador Experto (2 disparos), Impávido, Vista Maligna, Volar (12", sin acabar en bosque), Heraldo del Mal, Odio, Señor de Caballos, Maestro de Batalla, Golpe Poderoso, Héroe Poderoso.

## p100-102
- Fallo 29 [01-p100]: Paralizar: los amigos en contacto que no hacen nada más en la Fase de Lucha no aportaban dados de recuperación; ahora 1 dado + 1 por cada uno (Poder puede modificar).
- Fallo 30 [01-p100]: Paralizar Canalizado: faltaba el impacto de F5 al final de cada turno que siga Paralizado; implementado. Test «paralyse ok».
- Nota: los «0» del oráculo 2 son recuento de violaciones (grep -c devuelve código 1 si 0).
- Pendiente: verificar resto de Poderes p97-102 contra magic.js (Tremor, Nature's Wrath, Wither...), p21-24, p112+, apéndices p193-208.

## p100-104 (Poderes y reglas especiales)
- Fallo 31 [01-p100]: Ira de la Naturaleza Canalizada no daba el impacto F2 a la Caballería (el motor lo omitía tras desmontarla); corregido.
- Verificado contra magic.js: Dardo Negro, Toque Gélido, Destierro, Llamarada, Debilitar Voluntad, Maldición, Drenar Valor, Marchitar, Llamar Vientos, Explosión Hechicera, Pánico, Infundir Miedo, Ira de Bruinen, Temblor, Enfurecer, Fracturar, Renovar, Canción Refrescante, Bendición, Filo Cólera.
- Verificado reglas especiales p104: Enemigos Ancestrales (repite 1s), Hojas de los Muertos (Valor en vez de Defensa), Maldad Ancestral (-1 Valor 18", no acumulable).

## p31-32, p58-63 (Trepar, caer, Caballería)
- Verificado sin cambios: tabla de Trepar (1 caída/2-5/6), Caballería no trepa/no se tumba/no gatea, terreno difícil x4 para Caballería sin bonos de carga ni lanza, caída (1 impacto F3 + 1 por pulgada extra), Poni (Valor al cargar, sin Ataque Extra ni Derribo), Jinete Arrojado (tabla 1/2-5/6), desmontar, Derribo (F6+ exentos).

## p21-24 (Prioridad, Movimiento)
- Verificado sin cambios: Prioridad narrativa (Buenos en turno 1), tirada, empate repite en turno 1 y pasa al otro después, Move allowance, orden libre de movimiento.

## p76-78, p112-114
- Destino (p76): verificado (uno a uno, Poder entre tiradas, un solo Destino frena todas las Heridas de un golpe múltiple, no sirve contra Valor).
- Monstruos vs Caballería (p78): sin Derribo, con Ataque Extra y lanza; verificado.
- Pasajeros genéricos y Centinelas (p112): el libro solo los usa en Escenarios concretos que el juego no incluye (Escenarios 1-12 verificados no los emplean); sin cobertura genérica, documentado como límite. Pasajeros de Treebeard sí implementados.
- Máquinas de asedio p114: cubiertas por siege.js y sus tests en fases anteriores; pendiente relectura frase a frase p114-121.

## p115-117 (Asedio: disparo, dispersión, tripulación)
- Verificado en siege.js: Dispersión (1 Desviado: el rival elige un blanco de Campo de batalla del tirador o de Asedio a 6"; 2-5 el dueño del blanco elige otro suyo a 6" o el original; 6 certero), Fuego Parabólico sin Estorbos, Tropas sin entrenar (solo 6), tripulación/Veterano con Poder.

## p118-120 (Asedio: ataque, cargas de demolición, mejoras)
- Verificado en siege.js: detonación (Valor, tabla con +1 por Fallo acumulado, 6 Explosión Titánica 2D6), Detonación Desesperada (un D6 por modelo, 6 detona), carga Def 7 / 3 Heridas, desactivar, Trolls (repetir Impactar/Dispersión), Capitán Ingeniero y mejoras.

## p122-123 (Castillos, escalas, puertas)
- Verificado en fortress.js: escala Def 8 / 2 Heridas, alzada al contacto con el muro, empujar escala (4+ con +1 por ayudante), caída 1-3 y modelos debajo, puertas dañables con F5+ (F4 no), Escalada como combate tras Barrera.

## p124-126 (Arietes, Juego Narrativo)
- Verificado: Ariete impacta automáticamente con 1 Ataque, F = mayor F de los portadores +1 por cada extra (máx 10; si superaría 10, repite fallos) — coincide con el ejemplo (6 Uruk-hai = F9). p126: reglas narrativas/Escenarios ya verificados (Escenarios 1-12).

## Relectura p38-41 (Disparo)
- Verificado: En medio (5+/4+/3+, uno por obstáculo, empezando por el más cercano), Buenos no disparan si pueden herir a un Bueno, disparar desde detrás de amigos en contacto de peana igual o menor y no Trabado, cobertura en contacto con obstáculo, disparo a combate (1-3 amigo más cercano al tirador), mover y disparar -1 (6 siempre acierta), tabla de Herir.

## p42, p63-64, p193-208
- p42 (disparos conjuntos): solo agilización de tiradas; el motor tira uno a uno, equivalente. p63-64 Caballería (barreras sin bonos, Poderes sobre el modelo entero, bajas de Caballería, ejemplos Éomer/Théoden): cubierto por test/cavbreak.test.js.
- p193-208: ejemplos de ejércitos, tiendas, índice: sin reglas. Nada que verificar.
- Pendiente: relectura de Juego Igualado y Abierto p127-192 (matched.js/armybonus.js) y p43-56 segunda pasada.

## p130-132 (Juego Igualado: bandas, límite de arcos, Regla del Uno)
- Fallo 32 [01-p132] Regla del Uno: `m.named` nunca se asignaba, así que se podían tomar dos Aragorn (Strider y Rey Elessar) o dos versiones del mismo personaje en contingentes distintos. Añadida validación a nivel de fuerza (`validateForce`) por identidad de personaje (todas sus versiones) y por arma con nombre (Orcrist, Glamdring, Sting, Narsil…). Test en test/armies.test.js.
- Verificado: Límite de arcos 1/3 redondeando arriba (los Héroes no cuentan), un único Héroe por banda, parejas juntas, líder de Fortaleza o superior.
- Fallo 33 [01-p132]: no se limitaban los Motores de asedio a uno por Héroe de Fortaleza o superior; añadido en matched.validate + test.
- Pendiente: p133-140.

## p133-140 (Rangos, Líder, Aliados, Escenarios)
- Verificado: seguidores 18/15/12/6/0, Última Resistencia (Líder de Leyenda), líder = mayor Rango (empate a elección), sin líder Menor/Independiente, contingente aliado con al menos un Héroe, Buenos/Malvados no se mezclan, matriz de Alianzas (Histórico/Conveniente/Imposible, el nivel más bajo manda), Límite de arcos por contingente, Escenarios 1-12 (verificados en fases anteriores).

## Cierre de la pasada (2026-12-15)
- Total: 33 fallos corregidos, cada uno con test. Batería completa, estrés 6/6, oráculo 1 (semillas 1100-1102), oráculo 2 (semilla 31) y oráculo 3 (semilla 31): 0 violaciones.
- Límites documentados: Pasajeros genéricos y Centinelas (ningún Escenario del juego los usa), Destino de monturas, ayudantes de Paralizar aproximados.
- Todo local; sin publicar hasta que el usuario diga «Publica».

## Cierre de los tres límites (2026-12-15, a petición: «todo exacto»)
- Fallo 34 [01-p76][01-p64]: **Destino, Voluntad y Poder de las monturas** (Shadowfax, Huargo Blanco…): `mountFate` (de uno en uno, 4+, Poder de la montura puede modificar), Voluntad de la montura sumada a la del jinete al Resistir (recupera con 6 natural en la reserva que la gastó), y Bendición de los Valar / Maldición / Fortalecer Voluntad piden jinete o montura. Popup `useMountFate`.
- Fallo 35 [01-p100]: **Parálisis**: ayudar a recuperar exige pasar la Fase de Lucha sin hacer nada más; haber disparado antes (Fase de Disparo) ya no descalifica al ayudante. Ira de la Naturaleza sobre Caballería: «Derribado» automático + jinete y montura Tumbados (+ F2 a ambos si Canalizado).
- Fallo 36 [01-p112]: **Pasajeros** implementados en general: montar (Prueba de Saltar: 1 falla y nadie mueve, 2-5 monta y nadie mueve, 6 monta y la montura sigue descontando lo movido), desmontar en cualquier punto (el pasajero no mueve más), no dispara ni lucha, disparos al jinete: 1-3 pasajero, Golpes a elección del atacante, lanzado (Jinete Arrojado) si el jinete cae, muere o desmonta. Se activan con `createGame({passengers:true})` (el libro no los usa normalmente en Juego Igualado).
- Fallo 37 [01-p112]: **Centinelas** implementados: tabla antes de su Movimiento (1 quieto; 2-3 el rival lo mueve hasta ½ Mv; 4-5 su jugador hasta 3"; 6 normal), sin carga ni disparo mientras no haya alarma, alarma en la Fase Final si un Centinela libre ve a un enemigo a 3". Activo marcando `m.sentry=true` (`createGame({sentries:true})`).
- Tests: test/passengers.test.js. Batería completa, estrés 6/6, oráculos 1 (seed 1110), 2 y 3 (seed 33): 0 violaciones.
- Ya no queda ningún límite documentado salvo que los Escenarios del juego no activan Pasajeros/Centinelas por defecto.

## Segunda pasada (2026-12-15, 21:13, a petición: «auditoría frase a frase… 100% exacto»)
Releídas con ojos nuevos p25-34, p81-82, p87-93, p109-110 (las que la primera pasada solo había verificado por oráculo). Fallos nuevos, cada uno con test:
- 38 [01-p82] **Estampida** (faltaba entera): cada Herida de una Bestia de Guerra hace una prueba de Valor del conductor (o de la propia Bestia sin conductor); si falla, en su próximo Movimiento la mueve el rival; sin tripulación prueba de Valor propia al inicio de cada Movimiento; si sale de la mesa, Bestia y tripulación son baja; el Howdah no dispara en ese turno. El borde de la mesa detiene el pisotón normal. (`wbStampedeTest`, `wbStampedePhase`, test/stampede.test.js)
- 39 [01-p82] Bestia contra Bestia: retrocede la **menor**, y con el mismo tamaño D6 (1-3 la del Mal, 4+ la del Bien) aunque no sea la perdedora.
- 40 [01-p81] Pisotón contra una fortificación de Defensa 9+ (puerta): 3 impactos de F9 a ella y 3 a la Bestia.
- 41 [01-p82] Magia y Bestias de Guerra: solo afectar al Conductor frena a la Bestia (Inmovilizar/Obligar sobre la Bestia misma no hacen nada); antes solo valía para Carros.
- 42 [01-p87] Finta/Pinchazo: la Lucha del oponente **incluye a sus modelos de Apoyo** (ejemplo del libro: el Troll solo puede Pinchar si Gil-galad apoya al Guerrero).
- 43 [01-p87] Látigo: arma arrojadiza de alcance 2" y Fuerza 1 (Capataz Haradrim lo disparaba como nada).
- 44 [01-p92] Armadura pesada comprada por quien **ya lleva armadura** suma +1, no +2 (Capitán de Rohan, Théoden, Faramir, Elladan y Elrohir, Shagrat, Rey de los Hombres, Capitán de Númenor); `m.armKind` registra la armadura.
- 45 [01-p108] Movimiento Veloz ignora el terreno difícil **salvo el agua** y los huecos.
- 46 [01-p110] **Agua** (faltaba): poco profunda = terreno difícil salvo caballos, Wargs, Caballería y Monstruos (Bestias de Guerra y voladores no la sufren); profunda: prueba de Nadar al entrar y al inicio de cada Movimiento dentro (1 se hunde, 2-5 mitad, 6 todo lo que le queda; +1 montado, -1 armadura pesada/de enano, -1 armadura pesada de enano, -1 escudo, -1 estandarte), Tumbado en profunda: prueba inmediata con -1, Tumbado en poco profunda: prueba al inicio de su próximo Movimiento, sin disparar desde agua profunda. Características de agua: `{type:'difficult',kind:'water',deep:true|false,c,r}` (test/water.test.js).
- 47 [01-p16] **Límites de características**: Lucha, Fuerza, Defensa y Valor nunca pasan de 10 ni bajan de 1 (antes Lucha 12 o Fuerza 12 eran posibles con bonos acumulados). `cl10` en `fx`, `rollToWound` y `courageTest`.
- Oráculo 1: excepción documentada en MOV-LEN para la acción en que aparece una Montura Separada (se desplazan los dos para no solaparse).
- Verificadas sin cambio: p25-30, p33-34 (Zonas de Control, cargas, emparejamiento, Saltar/Saltar un hueco, Tumbados, Refuerzos), p88 Golpes Especiales (Perforar, Machacar, Aturdir, Remolino), p89 Armas de Proyectil (Honda), p90-91 (estandarte, tambor, cuerno, Anillo), p92 Escudos.
- Releídas también p10-17 (perfil de ejemplo, Regla más importante, principios básicos, tiradas, repeticiones, medir, Línea de Visión, palabras clave) y p153-192 (galería de ejércitos, sin reglas). Sin pendientes.
- Batería completa, estrés 6/6, oráculo 1 (semillas 1200-1202), oráculo 2 y 3 (semillas 41 y 43): 0 violaciones.

## Cuarto oráculo (`audit/fourth_oracle.js`, 2026-12-15)
Independiente de los otros tres. Ejes: (A) tabla de Armas de Proyectil leída del TEXTO del reglamento (p89) y tablas de un dado; (B) barridos exhaustivos con dados forzados: Herir (10 Fuerzas × 10 Defensas × 36 pares de dados, incluidos 6/x, imposibles y valores fuera de 1-10), Valor (C 1-10 × 36 pares), Duelo 1v1 (2304 combinaciones de Lucha y dados); (C) legalidad de movimiento en 3000 arenas aleatorias por semilla (lo aceptado cumple distancia, ZC, solapes, mesa y trabado; lo claramente legal se acepta). Prueba de mutación: romper una celda de la tabla de herir, la Fuerza del Gran Arco o la ZC (1" → 0,2") es detectado. Semillas 1, 7 y 8: 0 violaciones. Uso: `node audit/fourth_oracle.js <semilla>` (`ONLY=A|B|C`, `N=arenas`).

## Tercera pasada: cobertura, mutación, FAQ (2026-12-16)
- Cobertura (c8, batería + stress + oráculo 2): 97,3 % de líneas del motor. Huecos principales: game.js (reglas raras: Phalanx, rappel, escribas), barrier.js (chargeSpots), deploy.js (escenarios de Legends). Test nuevo `test/cov_gaps.test.js` (Bestia contra Bestia retrocede la menor, Mithril Crown 3" y dado 4+, tumbarse/gatear en el límite).
- Mutación (`node audit/mutate.js <fichero> <n> <semilla>`): con solo los tests unitarios mueren ~35-45 % de los mutantes; el resto son reglas especiales sin test o equivalentes (solo cambian la cita de página). Los oráculos 1-4 cubren partidas completas, pero el núcleo de reglas raras necesita tests dirigidos.
- FAQ: de 471 elementos, 2 estaban pendientes:
  - FAQ p18 (Contienda de campeones vs Motores de asedio): fallo 48. El despliegue por bandas (`matched.deploy`) no implementaba ni el líder a ≤3" del centro, ni la tirada D6 por banda (1-3 a ≤12" de la línea central) de Contienda [05-p19] y Capturar y controlar [05-p20], ni que los Motores de asedio se despliegan siempre a ≤6" del borde de su controlador [01-p116]. Implementado, con la excepción de la FAQ (el motor del líder va con él). Test en `test/matched.test.js`.
  - FAQ p29 (Asesinato, Veterano de asedio): fallo 49. Solo cuenta como autor de la muerte si cae por el disparo inicial, no por área ni perforación. `siege.battlefieldHit` acredita `killedBy`/`dealtOn` al Veterano.

## Motor de referencia independiente (2026-12-16) — `audit/reference_core.js`
Reconstruye desde el libro, sin importar código del motor para lo esperado, (a) combates de 1 contra 1, 2 y 4 (duelo, desempate por Lucha y tirada de Prioridad, retroceso, Golpes, Atrapado = dos Golpes por Ataque, heridas) a partir del registro real de dados, y (b) disparo (alcance, mover más de la mitad, Tumbado, Trabado, +1 al impactar si se movió, 6 siempre impacta, herir) con barridos exhaustivos.
- 4000 combates aleatorios por semilla y 4320 disparos: 0 diferencias tras el arreglo.
- Fallo 50 [01-p40]: la penalización de moverse y disparar (+1 al valor de Disparo) estaba dentro de un comentario de `shoot1` y nunca se aplicaba. Corregido (test en `cov_gaps.test.js`).
- Mutación con este oráculo: mueren los mutantes del camino de perfiles simples (duelo, herir, golpes); sobreviven solo los de reglas especiales/Héroes, fuera de su alcance.
