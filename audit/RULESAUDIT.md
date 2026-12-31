# Oráculo de reglas MESBG (auditoría frase a frase)
Ejecutar: `node audit/main_audit.js <partidas Hobbit> <semilla>` (env `RUNS=n` partidas del runner con 25 ejércitos, `NORUN=1` sin runner, `DUMP=1` muestra eventos, `TRACE=id`).
Independiente del motor: recalcula desde el texto del reglamento (rulesapp/rules_manual.txt) lo que debía ocurrir y compara con los eventos.

## Cubierto (bloques)
- TAB-WOUND / WND-TABLE / WND-NEED / WND-RESULT / WND-IMPOSSIBLE [01-p41]: Tabla de Herir (100 casillas por fórmula independiente), dado + Might + bonos ≥ número requerido.
- PRI-WIN [01-p22]: mayor tirada; empate → quien no tuvo Prioridad (excepto Previsión).
- DUEL-RANGE/WIN [01-p44-45]: mejor dado, desempate por Pelea.
- COU-SUM / COU-PASS [01-p53]: 2D6 + Valor ≥ 10.
- SHT-HIT / SHT-RANGE / SHT-MOVEHALF [01-p37, p40, p88]: 6 siempre impacta, alcance de arcos, mover ≤ mitad.
- MOV-LEN / MOV-MAX / MOV-OVERLAP / CHG-CONTACT / CZ-ENTER [01-p23-26]: recorrido, solapes, carga acaba en contacto, no entrar en ZC sin cargar (Trabado/Tumbado/Invisible no tienen ZC).
- JLC-TABLE [01-p29-31] Saltar/Salto de hueco/Trepar; BACK-DIST/BACK-MOVED [01-p45]; CRAWL-DIST [01-p33]; FATE-4 [01-p76]; INV-WOUNDS/INV-RES/INV-POS (invariantes de estado).
- Mutaciones probadas: Valor ≥11 → COU-PASS; invertir ganador del Duelo → DUEL-WIN.

## Corregido por la auditoría
- Las pruebas de carga del motor emitían eventos fantasma (ahora `S.spec`).
- Eventos `wound`, `shootRoll`, `courage` no llevaban los datos de modificadores (Might, bonos, Valor prestado): añadidos.
- Se dejó de aplicar el límite «objeto ligero mueve una vez» a objetos pesados con varios portadores.

- Fase 2: corregido Infundir Miedo (Instill Fear) que se rompía con ReferenceError porque un comentario se tragaba el código de las tiradas (magic.js).

- Fase 3: STK-* (un Golpe por Ataque, x2 contra Atrapado/Tumbado [01-p46-48], sin golpear aliados, Tumbado ganador no golpea), MIGHT-*, FATE con Might. Corregido: tras un Empujón (Bash) el objetivo Tumbado ahora cuenta como Atrapado (Golpes x2) en el mismo combate.
- Fase 4: ITW-* En el Camino [01-p38] (el motor ahora informa umbral y Might), DUEL-TIE desempate 1-3 Malvados / 4-6 Buenos [01-p45] (mutación detectada), BACK-CONTACT [01-p45].
- Fase 5: SHT-INTO-COMBAT/ENGAGED/PRONE/FRIEND [01-p37, p40]; CAST-*/RES-* Lanzar y Resistir [01-p95-96] (eventos con Might). El informe imprime la cobertura de eventos comprobados.
- Limitación: las partidas del oráculo no tienen terreno ni muchos Héroes, así que Saltar/Trepar/Might tienen poca o ninguna cobertura real; falta añadir escenarios con terreno (siguiente fase).
- Fase 6: partidas con terreno (muros bajos/altos, roca, bosques; `NOTERRAIN=1` lo desactiva). MOV-LEN detectó un fallo real: tras sacar 6 en Saltar/Trepar el motor colocaba al modelo en el destino completo aunque superase su Movimiento (teletransporte de hasta 15"). Corregido: se recorta el destino a su Movimiento restante [01-p29]; una carga que no llega con su Movimiento es ilegal.
- Fase 7: MOV-DIFFICULT (terreno difícil cuenta doble [01-p26]; cubierto además por test/terrain.test.js) y TERROR-NOTEST (cargar a un modelo con Terror exige antes superar Valor [01-p108]). Sin violaciones.
- Fase 8: DUEL-DICE-COUNT (un dado por Ataque, el motor informa los participantes), BRK-NOTBROKEN/BRK-ENGAGED Fuerza Rota [01-p55-56]. Descartado FIGHT-MEMBERS: esta edición usa Emparejamiento [01-p27], un modelo puede tocar enemigos de otro Combate.
- AVISO de uso: con terreno las partidas del runner son lentas; si el `timeout` mata el proceso el informe sale parcial (aviso INTERRUMPIDO). Usar RUNS=3 y timeout >= 560 s, con salida a fichero. Las ejecuciones de las fases 6-8 que acabaron sin salida no cuentan como limpias; se repitieron (b171, b181).

## Pendiente de auditar (siguientes fases)
terreno difícil, Hacerse a un lado, número de Golpes (Ataques, Trabado ×2), combate múltiple y Apoyo, barreras, Disparo contra combate, En el Camino, Héroes (Might/Will/Fate), Magia, Monstruos, Caballería, Terror, Fuerza rota y victoria, escenarios, habilidades de héroes/ejércitos (por doc).

## Fase 9 (barreras, caídas)
- Nuevos bloques: FALL-HITS/FALL-H/FALL-PRONE [01-p32] (impactos F3 = 1 + 1" extra sobre su altura; Tumbado), BAR-ITW/BAR-ITW-DEF [01-p49] (el atacante que vence sobre una barrera hace «En medio» en cada Golpe; el defensor no).
- Bug real corregido: tras un 6 en Saltar/Trepar con movimiento insuficiente el destino se recortaba sin contar el terreno difícil doble [01-p26] (MOV-DIFFICULT). Ahora el recorte usa el coste real.
- Ejecución limpia: RUNS=3 sem. 977 (0 violaciones, sin INTERRUMPIDO); tests y estrés 6/6 verdes.
- PENDIENTE GRANDE: el Salto de hueco (Leap, p30) NO existe en el motor: el mapa no modela huecos/abismos (leapTest=0). Requiere terreno «hueco» + prueba de Salto + caída.
- Siguen sin cubrir: escenarios y victoria, Caballería/Monstruos, habilidades por héroe/ejército, Poder, Terror.

## Fase 10 (Salto de hueco)
- El motor ya tenía 'gap'; el mapa de auditoría no lo generaba. Ahora sí (2 huecos): leapTest cobertura 12-23.
- Corregido: el hueco debe caber en el Movimiento máximo (LEAP-REACH), se gasta su ancho, aterriza al otro lado (antes quedaba pegado al borde) y al caer sufre daño según la profundidad [01-p30-32].
- Nuevos bloques LEAP-WIDTH (≤2×altura) y LEAP-REACH. Dos ejecuciones completas (sem. 977 y 978): 0 violaciones.

## Fase 11 (Poder, Destino)
- El Poder tenía cobertura 0: la IA gastaba todo en Acciones Heroicas antes de poder impulsar tiradas. El oráculo ahora reserva Poder (decider) → might=9-24 eventos, 0 violaciones (MIGHT-SPENT/LEFT/MAX).
- Falso positivo del oráculo corregido: Arkenstone da Destino con 3+ [doc10-p19].
- Ejecución completa sem. 991: 0 violaciones, sin INTERRUMPIDO; tests y estrés verdes.
- Sin cubrir aún: escenarios y victoria, Caballería/Monstruos, habilidades por héroe/ejército, Terror.

## Fase 12 (Puntos de Victoria de escenarios)
- BUG REAL corregido (engine/matched.js, leaderBroken): al estar Roto el enemigo, los PV por tener la propia fuerza sin romper estaban invertidos (daba 3 PV con la propia Rota y 1 con la propia entera). Afectaba a los escenarios que usan el bloque común (Mantener el terreno, Señores de la batalla, Reconocimiento, Aferrar, Reliquia, Niebla, Campamento, etc.). Regla: 1 PV; 3 PV (o el valor de cada escenario) si la propia no está Rota. Test de regresión: test/vp.test.js.
- Oráculo: VP-DOMINATION y VP-HOLDGROUND recalculan los PV (objetivos a 3"/6", 3/5/7, líder herido/muerto, Rotura) desde el texto. Cobertura vp=2 en partidas completas (los escenarios acaban casi siempre por límite de turnos).
- Sin verificar aún los PV de escenarios 4-12 y los de los libros de ejército (usan el mismo bloque, ya corregido), Caballería/Monstruos, Terror, habilidades por héroe/ejército.

## Fase 13 (PV escenarios 4-12)
- Leídos frase a frase los PV de los escenarios 4-12 contra engine/matched.js. Otros dos bugs reales corregidos: Combate a la luz de la luna (Rota enemiga: 3 PV; 5 si la propia no está Rota — estaba invertido) y Contienda de campeones (1 PV; 2 si la propia no está Rota — invertido). Niebla, Campamento, Reliquia, Señores, Reconocimiento, Aferrar y Capturar estaban bien tras el arreglo de la fase 12.
- test/vp.test.js: tabla de PV por Rotura de los 12 escenarios. Ejecución completa sem. 997: 0 violaciones.
- Pendiente: Caballería/Monstruos, Terror, habilidades por héroe/ejército; escenarios de libros de ejército (13-18) y condiciones de fin.

## Fase 14 (Caballería, Terror)
- Leídas p58-62 frase a frase. Bug real corregido: un modelo de Caballería derribado (Bash, Barge, hechizos, etc.) debía sufrir automáticamente «Derribado» de la tabla del Jinete Arrojado [01-p60]; solo ocurría en 3 hechizos. Ahora lo hace knockProne centralmente (y los hechizos no lo duplican). Test en cavalry.test.js.
- Ya correctos: x4 en terreno difícil, sin bonos de carga en terreno difícil, mejor característica jinete/montura, montura separada (Valor; automática si A o C =0), fallo de Salto/Salto de hueco → D6 (1 = Jinete Arrojado).
- Oráculo: MOV-DIFFICULT-CAV (x4), TERROR-FAILMOVE (tras fallar Terror no se carga ese turno); cobertura terrorFail=2 (EVILARMY='Mordor|Angmar|Moria'). 0 violaciones, sin INTERRUMPIDO.
- Nuevas variables: GOODARMY/EVILARMY (regex) para forzar ejércitos.
- Pendiente: Monstruos (p76+), habilidades por héroe/ejército, libros de ejército 13-18.

## Fase 15 (Monstruos: Lanzar, Empujar, Bestias de guerra)
- Leídas p79-82. Lanzar (D3 + diferencia de Fuerza, F3 por modelo atravesado, F6 final, bloqueo por Fuerza ≥6 u obstáculo), Empujar (retroceso 3", D6") e Inamovible/Fuerza Irresistible de las Bestias de guerra coinciden con el motor. Nuevo test exacto de impactos del Lanzar (monster.test.js).
- Oráculo: HURL-D3/HURL-DIST/HURL-STR y BARGE-D6 (cobertura 0: ningún ejército con monstruos eligió Poder Brutal en las partidas; la IA los usa poco con estos ejércitos). Pendiente: forzar Poder Brutal en el decider.

## Fase 16 (Monstruos reales, Rota al inicio de turno)
- BUG GRAVE corregido: isMonster solo miraba m.monster, que ningún ejército real fijaba (solo los tests). Trolls, Fell Beasts, etc. NUNCA usaban Poder Brutal (Desgarrar, Arrojar, Empujar…) ni los hooks de Monstruo. Ahora isMonster también reconoce la palabra clave 'Monster'. Cobertura tras el arreglo: brutal=76, hurl=48, barge=14 en 40 partidas, 0 violaciones.
- Bestias de guerra: ya no usan Poder Brutal salvo los de su perfil [01-p81] (oráculo BRUTAL-WARBEAST).
- Rota: ahora se decide AL COMIENZO DEL TURNO [01-p55] (S.brkAtTurn); antes las bajas durante la Fase de Movimiento del rival forzaban pruebas el mismo turno.
- Oráculo: Empujar permite retroceso de 3" (BACK-DIST/BACK-MOVED). Ambigüedad documentada [01-p62]: modelos inertes (Jinete Arrojado) no tiran dados en el Duelo.
- Pendiente: habilidades por héroe/ejército y escenarios de libros 13-18.

## Fase 17 (flags de tests vs ejércitos reales; habilidades sin conectar)
- audit/flags.js: ensambla los 25+25 ejércitos y valida invariantes palabra clave→bandera (Hero/Cavalry/War Beast/Siege/mount). Resultado: solo el Carro Khandish (tripulación con 'Cavalry' sin m.cav: esperado). Tras el fallo de isMonster no hay más flags de tests sin fijar.
- audit/unimpl.js: habilidades del catálogo cuyo nombre no aparece en el motor (39 nombres). La mayoría están implementadas por otro nombre (Mantened firmes 12" por regex, Tough Hide→opción, Doom! Doom!→drums.js, Carro…). REALES sin conectar y corregidas: Armas Envenenadas de Serpent Guard/Serpent Rider/Suladân (Poisoned Spear/War Spear/Sword → repetir 1s al herir [01-p107]) y Nervios de acero de los Watchers of Kârna (+2 Valor al cargar contra Terror; +2 Valor frente a Espadas de los Muertos [02-p202]). Test: test/abil17.test.js.
- Pendiente de revisar a mano: Stable Platform, Battle Platform (Howdah fuera del límite de arcos), Defensive Bulwark (texto del catálogo ambiguo: «1-4 debe golpear al jinete»), escenarios de libros 13-18, habilidades por héroe frase a frase.

## Fase 18
- Implementado: Pall of Darkness (Señor de las Sombras: 1 Voluntad al inicio del Movimiento; disparos contra él o a 6" solo impactan con 6 hasta la fase Final) y The Lord of the Rings (Sauron: 1 Voluntad gratis por turno, `freeWillSrc`). Test en `test/abil17.test.js`.
- Bug real: Crushing Blow (Troll) atravesaba modelos ya en contacto → solape de peanas. Ahora el movimiento normal decide.
- Oráculo: `courageBoost` (Valor superado con Voluntad) cuenta como prueba pasada ante Terror.
- Pendiente: Merry y Pippin sobre Treebeard; Stable/Battle Platform; Defensive Bulwark; escenarios libros 13–18.

## Fase 19
- Implementado: opción Merry & Pippin de Treebeard (Lanzar Piedras 8" F1 aun tras mover, sin -1; pasajeros no son objetivo). Pendiente: desmontar/volver a montar.
- Pendiente: Stable/Battle Platform, Defensive Bulwark, héroes uno a uno, escenarios libros 13–18.

## Fase 20
- Stable Platform (Carro Khandish): el jinete dispara el arco tras mover entero (canShoot). Test en abil17.
- Verificados sin cambios: Battle Platform (noBowLimit en Howdah), Defensive Bulwark (En medio 5+ jinete, Golpear 5+: `crewHit`/`chariotInTheWay`).
- Pendiente: héroes uno a uno contra catálogo, escenarios libros 13–18, desmontar Merry y Pippin.

## Fase 21
- Escenarios 13–18 [05-p25..p30] releídos frase a frase contra `engine/matched.js` (VP, fin de partida, tabla Maelstrom 1–6): sin discrepancias.
- Habilidades de `audit/unimpl.js` con nombre propio (Théoden, Gwaihir, Durburz, Suladân, Thrydan, Imrahil, Arvedui, Celeborn, Rey de los Muertos, Wild Warg Chieftain): implementadas en `armybonus.js` tabla `SF` (rango/beneficiarios de Stand Fast!). Sin cambios.
- Pendiente: Merry y Pippin desmontar; revisión héroe a héroe del resto del catálogo (cobertura parcial por oráculo).

## Fase 22 (cierre de esta tanda)
- Verificadas contra su texto del catálogo y ya implementadas (sin cambios): Voice of Curunír, The Palantír, Whoever Strikes me shall be Accursed, The Ring of Durin, The Honour of Lamedon, Destroying the Drum / Doom! Doom! (drums.js), Chariot Charge / The Chariot and Magic, Stand Fast! de héroes.
- Limitaciones conocidas: Merry y Pippin no pueden desmontar; Tambor destruido/perdido no se puede recoger (el reglamento tampoco lo permite); popup previo a acciones automáticas y tablas antes de tirar no completos en la UI; Dados de duelo de modelos inertes (ambigüedad).
- Estado: tests, stress y oráculo (RUNS=3) sin violaciones. Nada publicado ni subido desde el commit 1b0472e.

## Fase 23 (limitaciones resueltas a petición del usuario)
- **Merry y Pippin (Treebeard, [02-p95])**: ahora son dos modelos Pasajeros reales (`passengers`, `riding`): no son objetivo de disparos ni ataques (`enemies()` los excluye), lanzan piedras con su F y alcance sin -1 por mover Treebeard, pueden desmontar al inicio de su Movimiento (decisión `mpDismount`) y volver a montar al entrar en contacto de peana (`mpRemount`). Si Treebeard muere, son lanzados (Tabla de Jinete Arrojado, regla de Pasajeros [01-p112]). Test en `test/abil17.test.js`.
- **Dados de duelo de modelos inertes ([01-p62])**: el texto de «Se levanta del polvo» solo veta mover, disparar, Golpear y Poderes; el Duelo no está en la lista, y con 1 «lucha como un modelo Tumbado». Los jinetes arrojados (1-5) tiran sus dados de Duelo (`thrownInert`); no Golpean. Oráculo adaptado (evento `thrownRider`).
- **Interfaz: avisos y tiradas**: cada acción automática del motor (Golpe Aplastante, Avance Implacable, Maldito, Retirada, Terror…) y cada tirada (herir, disparo, En medio, Valor, Destino, Duelo, Poderes, tabla de Jinete Arrojado…) se anuncia al jugador humano con un popup arrastrable: explicación + tabla (fila Fuerza/Defensa en Herir) + número a sacar; el botón «Tirar» hace rodar los dados y muestra el resultado; después «OK». Mecánica: `S.announce` (engine/game.js `emit`) → Pending `ack` (ui/runner.js) → `presentAck` (ui/app.js); filtros en `ui/announce.js`. Opción `cfg.avisos=false` los desactiva. Test: `test/ui_ack.test.js`.
- Limitación restante: el resultado de la tirada ya está determinado por la semilla cuando se muestra la tabla (el motor es determinista y se repite desde el principio en cada decisión); el jugador no puede alterarlo, solo verlo rodar.

## Fase 24 · Segundo oráculo independiente (`audit/second_oracle.js`)
Diseño distinto de `main_audit.js` (que recalcula reglas evento a evento): este audita por **otros cuatro ejes**, con partidas IA vs IA del runner real (los 25 ejércitos, 120–500 pts, 4 escenarios):
1. **Invariantes de estado tras cada evento**: heridas 0<w≤W, Poder/Voluntad/Destino ≥0 y ≤ máximo, posiciones finitas, dentro del tablero (libre: 48×48 centrado; igualada: 0..W), sin solape de peanas, sin resurrecciones ni muertos que se muevan.
2. **Contabilidad por diferencia de instantáneas**: toda herida/baja/subida de Poder o Destino debe venir de un evento que la explique.
3. **Tablas recalculadas** (herir F–D, Destino 4+, Valor 2D6+C≥10, lanzar/resistir, disparo 1/6 naturales, ganador del Duelo) y **contraste estadístico** (χ² de uniformidad de todos los dados; z≤4,5 observado vs esperado por categoría de tirada).
4. **Estructura**: orden de turnos/fases, acciones en su fase (disparo, Duelo, carga), contacto de peana en cada Duelo, determinismo (misma semilla ⇒ mismo estado final).
Mutaciones comprobadas (el oráculo las detecta): Destino 3+, Valor 9+, tabla de herir alterada, dados sesgados, recolocación de jinete desactivada, borde del tablero desactivado.

**Fallos reales del motor encontrados y corregidos**
- **Desmontar / jinete arrojado** [01-p61, p62]: el jinete quedaba exactamente encima de su montura (solape 0,98"). Ahora se coloca en contacto de peana con la montura (`placeApart`, lado opuesto al enemigo; nunca desmonta hacia el combate).
- **Borde del tablero**: en partida libre un modelo podía salir del tablero al mover. Ahora el movimiento se detiene en el borde (`boardClamp`; en Partida Igualada solo borde lateral, porque los portadores pueden salir por el borde rival).
- **Montura ya muerta**: si el mismo Golpeo mataba la montura y luego al jinete, quedaba una Montura Separada con 0 heridas viva. `separatedMount` ignora monturas sin heridas.

**Falsos positivos del oráculo (documentados)**: Destino 3+ con Arkenstone o tras gastar Poder; Poder devuelto por Acción Heroica gratuita (Látigo, Marioneta) y Sangre y Gloria; disparo en fase de Movimiento con arma arrojadiza al cargar o Disparo Heroico; carga en la fase de Lucha por Combate Heroico o Embestida de Monstruo; Defensa Heroica (solo hiere un 6); eventos del motor emitidos un instante antes de aplicar el daño/recolocar.
Resultado final: seeds 7, 8, 9, 10 × 384–400 partidas (25/25 ejércitos): 0 violaciones; χ² de dados 8,8 (crítico 25,7). Batería de tests + `stress` + `main_audit` (seed 1060): verdes. Test rápido: `test/oracle2.test.js`.
No cubre aún: reglas por escenario (PV), 3D y habilidades concretas de héroes con efectos no registrados en eventos (las cubre `main_audit.js`).

### Fase 24b · Reglas evento a evento en el segundo oráculo
Se añadieron al segundo oráculo (independiente del motor) las comprobaciones por evento: recorrido ≤ 2×Mv y recta ≤ recorrido, carga a enemigo y acabando en contacto (o a 1" con arma arrojadiza), Golpes (nº, aliados, ×2 contra Tumbado), Disparo (enemigo, alcance, dificultad ≥ Disparo del modelo).
Fallo real corregido: **arrastrarse** [01-p33] iba siempre 1" al este y podía solaparse con modelos o entrar en contacto con enemigos; ahora elige entre 8 direcciones válidas (`crawlDests`) y `crawl` rechaza el solape.
Falsos positivos documentados: Poder ganado al vencer un Desafío (D3) y desfase de instantánea tras recolocar jinetes.
Resultado: seeds 11–14 × 300 partidas, 0 violaciones; tests, stress y `main_audit` (seed 1070) verdes.

## Fase 25 · Tercer oráculo independiente (`audit/third_oracle.js`)
Distinto de los dos anteriores (que auditan partidas libres): este audita **por tres ejes sin partidas**.
- **A · Fidelidad de datos**: 436 perfiles del motor (Mv, Pelea, Disparo, F, D, A, H, V, P, Vol, D, puntos, palabras clave) contra el libro de ejércitos y los perfiles Hobbit. 0 discrepancias reales. Excepciones documentadas: Khamul (Dol Guldur) 3 Ataques por Furia Rhûnish [doc10-p111]; línea mal leída «Braga, Captain of the Guard» del doc 11 (su texto, p.41, coincide con el motor); rangos «0-3», «10-20» y «?» (Tom Bombadil, Nazgûl variables).
- **B · Cobertura de reglas**: 258 reglas especiales, habilidades, acciones heroicas y poderes distintos del libro. Todas están referenciadas en el motor (26 por expresión regular/otro nombre, comprobadas a mano: Aguantad firmes de 12", restricciones de beneficiarios de Gwaihir, Wild Warg Chieftain y Rey de los Muertos, Feudos, Honra de Lamedon, Tambores, Carro…).
- **C · Monte Carlo controlado**: 33 escenarios mínimos (Duelos 1v1 con distintos Ataques/Pelea, tabla de herir S×D, Disparo Sh2–Sh6 + herida con arco F2, Destino con 1–3 puntos) resueltos por el motor miles de veces y comparados con probabilidades **exactas** calculadas aquí; z ≤ 4,5. Seeds 1–5, N hasta 5000: 0 violaciones.
Mutaciones detectadas: tabla de herir alterada, Destino 3+, Duelo invertido.
Corrección: los 63 perfiles de los archivos suplementarios (Ingold, Irolas, Hurin el Alto, Elfhelm, Deorwine, Guritz, Zagdush, Quickbeam…) SÍ están en el motor: se sirven desde las Legendary Legions (`engine/legions.js`, `unresolved()` = []). Un informe anterior afirmó lo contrario por error.
Test rápido: `test/oracle3.test.js`.


### Fase 26 — eje D del 3.er oráculo (Legiones)
Cada unidad de cada Legión se ensambla de verdad con `assembleLegion` y su perfil se compara con el libro: 204 unidades, 0 fallos. Excepciones documentadas: Mv de caballería (velocidad de montura) y Mv 8 de Uglúk/Capitán/Tambor de Uglúk's Scouts (regla de legión "Their Pace has Quickened"). Hallazgo real corregido: el Equipo de Demolición uruk-hai [doc15-p182] no se podía alinear en Asalto a Cuernavilla; ahora se monta como 2 Guerreros + Berserker con antorcha + Carga de demolición (D7, 3 Heridas), 80 pts.
## Fase 27 · Quinto oráculo independiente (`audit/fifth_oracle.js`): terreno, movimiento y línea de visión
No importa nada de `engine/geom`, `terrain` ni `los`: toda la geometría está escrita aparte, desde el texto del Manual (pp.16, 26-31, 37, 58) y la FAQ p.142, y solo lee los datos de los mapas.
Uso: `RUNS=8 node audit/fifth_oracle.js <semilla>` (`MAPS=id,id` elige mapas; `NOPROBES=1` solo partidas; `RUNS=0` solo sondeos).
- A) Partidas IA vs IA en los mapas reales: cada `move` (nunca más corto que la recta; coste = recorrido + terreno difícil ×2, Caballería ×4, ≤ Mv; sin atravesar muros infranqueables ni obstáculos ≥ ½ altura sin tirada; sin acabar en zona roja ni solapado con un muro), cada disparo (alguna de 117 líneas de vista de ojo sin tapar), y el despliegue (región alcanzable por el rival, rejilla propia).
- B) Sondeos de movimiento sobre el terreno real de los 39 mapas (infantería y Caballería): llega/no llega y coste exacto.
- C) Sondeos de LdV sobre los 39 mapas: motor contra vista de ojo calculada aparte.
- D) Obstáculos aislados con dado forzado (saltar: libre bajo ½, 1/2-5/6, contacto con el obstáculo).
- E) Huecos con dado forzado (ancho ≤ 2× altura, caber entero al otro lado) y la Caballería no trepa.
Defectos del motor encontrados y corregidos:
1. LdV: los estorbos de vista (follaje) y los obstáculos se probaban a alturas de blanco distintas; ahora una misma línea debe esquivar todo a la vez.
2. LdV: el recorte de estorbos fallaba con polígonos casi colineales tras el redondeo (veía a través de ellos); ahora usa cruces de aristas.
3. Salto de hueco: el motor permitía saltar un hueco aunque el modelo no cupiera ENTERO al otro lado (hasta 2 radios de peana de más); [01-p30] lo exige.
Pruebas de mutación del oráculo: sobre `los.js` y `terrain.js`/`game.js` (movimiento) detecta los mutantes que cambian el comportamiento; los supervivientes son comparaciones de borde equivalentes o mecánicas que este oráculo no ejerce (cargas, Aplastar, Hija del Río, dados de caída).
Ampliación (ejes F y G): trepar con dado forzado (coste 2 por pulgada, progreso entre turnos, 1 = cae Tumbado sin daño desde el suelo, 2-5 acaba, 6 sigue), daño por caída (1 impacto F3 + 1 por pulgada de más), Zonas de Control (no acabar en ZC sin cargar; Alejarse sin acercarse más en ningún punto del trayecto) y cargas (contacto de peana si llega con su Mv).
Defectos adicionales corregidos: 4) dentro de una ZC enemiga el motor solo miraba el punto final: ahora ningún punto del trayecto puede acercarse más al enemigo que el origen [01-p25]; 5) el rodeo de peanas con octógono alargaba el camino hasta un 8%: ahora se refina a 48 lados los círculos rodeados.
Eje H (a petición del usuario): Tabla de Nadar completa (384 combinaciones de armadura, montura, escudo, estandarte y dado), entrada en agua profunda al mover y al cargar (1 ahoga, 2-5 mitad y 6 todo lo que queda), carga con terreno difícil (×2, Caballería ×4) y carga saltando obstáculos (1 no carga, 2-5 solo si cae tocando al objetivo, 6 sigue). Mutaciones comprobadas: cambiar la mitad por todo y el umbral de hundirse son detectados.

### Fase 28 · Quinto oráculo: Retroceder, Atrapado y posiciones defendidas
- EJE I (`backProbes`, 600 casos): con cualquier mezcla de peanas aliadas/enemigas y obstáculos alrededor, el que pierde retrocede 1" completa si existe alguna dirección libre (rejilla de 1440 direcciones), menos si no (Atrapado), sin acercarse al ganador, sin cruzar obstáculos [p45], sin solapar peanas ni tocar enemigos.
- Defecto real corregido: el motor probaba solo 16 direcciones y daba por Atrapado (0,5"–0,75") a modelos que sí tenían hueco de 1" entre otras peanas. Ahora, si las 16 no valen, prueba rejilla fina (`backCands`).
- EJE J (`barrierProbes`, 800 casos): quién defiende una barrera [p49] (atacante cargó, lado opuesto, ≥½ altura del atacante, defensor ve por encima, ≤1" de hueco) y la ZC extendida de 1" al cruzar. 0 discrepancias. Mutación comprobada (quitar «el defensor ve por encima»: DEF-EXTRA ×145). La regla «más del doble» equivale a «menos de ½» (mutante equivalente).
- Pendiente: golpes tras cruzar barrera con «En medio» [p49], Tumbado siempre Atrapado [p46], Make Way [p47], caída al retroceder en un borde [p45], Combates múltiples [p48].

### Fase 29 · EJE K (Hacer Sitio, p.47) y precisión del rodeo
- `makeWayProbes` (300 casos por semilla; 2500 en pruebas largas): un amigo (no trabado en combate, ≤1", sin cruzar obstáculos ni tocar enemigo) puede hacer sitio; si ninguno puede, el modelo queda Atrapado. 0 discrepancias en el motor.
- Ajustes del oráculo (no del motor): el ganador también cuenta como enemigo al retroceder (sin acabar en contacto), destino en el borde del disco de «Alejarse» = ambiguo.
- Defecto del motor corregido: el rodeo de «Alejarse» desde un punto justo sobre el borde de la zona de control alargaba el camino hasta un 3,6% (polígono de 48 lados; el paso entre vértices llegaba a 0,18"). Ahora 144 lados (≤0,06").
- Sigue pendiente: golpes tras cruzar barrera con «En medio» (p.49), Tumbado siempre Atrapado (p.46), caída al retroceder por un borde (p.45), combates múltiples (p.48).

### Fase 30 · Ejes L, M, N (Tumbado, barreras en combate, combates múltiples)
- EJE L (`proneProbes`): Tumbado que gana no golpea y puede levantarse; Tumbado que pierde retrocede Tumbado; contra un Tumbado cada Ataque son 2 Golpes (siempre Atrapado); ambos Tumbados: solo se levanta el ganador [p46]. 0 discrepancias (la mutación «quitar Tumbado=Atrapado» es equivalente: el motor lo aplica también al elegir el número de Golpes).
- EJE M (`barrierFightProbes`): combate a través de barrera: tabla «En medio» (fortificación 5+, muro 4+, endeble 3+), una prueba por Golpe solo si gana el atacante, un Golpe fallido no hiere, y si el defensor sobrevive retrocede siempre el atacante [p49]. Mutación comprobada (muro 4→3: BARFIGHT-ITW-NEED ×18).
- EJE N (`multiProbes`): combate múltiple: cuenta solo el mejor dado de cada bando; si gana el solitario retroceden todos; si gana el grupo retrocede el solitario; un Golpe por Ataque (doble si Atrapado) [p48].
- No aplicable: «caer al retroceder por un borde» [p45]: los mapas no tienen desniveles verticales ni acantilados (el motor es 2D); el único desnivel con regla es la posición elevada, ya cubierta por la caída [p52].
- Aproximaciones declaradas: las vallas del mod (`fence`, 708 piezas) se tratan como «valla resistente» 4+; no hay datos para distinguir «endeble».

### Fase 31 · Vallas endebles identificadas desde la geometría del mod
- Antes: las 708 vallas (`fence`) eran solo «muros de ≤1,2" de alto», todas con «En medio» 4+. Ahora `tools/make_terrain.py` mide la silueta frontal de cada pieza (fracción de superficie ocupada, grosor, altura): hueca (<60%), delgada (<0,4") y de ≤1,3" de alto = valla endeble (listones/barras) → `kind:'flimsy'`, «En medio» 3+ [p38]. El resto de vallas son «resistentes» (`fence`, 4+).
- Resultado: 36 tramos endebles (los 20 objetos «Fence 2», 15 vallas de listones sin nombre y 3 piezas de escenario) frente a 693 resistentes y 1.884 muros. Se revisaron las siluetas a ojo (valla de dos barras en X, valla de tres listones).
- Límite: el umbral (60% / 0,4" / 1,3") es mío; el mod no etiqueta la resistencia. Setos y cultivos no existen como barreras en los mapas.
- Verificado: tests, `maps_valar` (39 mapas, 0 problemas; 741 s), EJE M con `fence` y `flimsy`.

## Fase 32 · Sexto oráculo independiente (`audit/sixth_oracle.js`): Héroes, Might, Voluntad, Destino y Acciones Heroicas [p65-75]
Distinto de los cinco anteriores: fuerza los dados del motor en escenarios mínimos y compara con lo que dice el TEXTO (tablas y topes escritos aparte). Ejes:
- A · Fase de Lucha: Golpe Heroico (+D6 Pelea, tope 10, usado en el Duelo, cuesta 1 Might), Fuerza Heroica (+D3, tope 10, el herir usa esa Fuerza), Defensa Heroica (solo hiere un 6 natural; con 6/4+, 6/5+ y 6/6 ambos dados naturales: 108 casos), solo trabado, una vez por fase, sin Might no se ofrece.
- B · Orden de declaración: empieza quien NO tiene Prioridad, una por Héroe y fase, 1 Might cada una.
- C · Marcha Heroica (+3"/+5" caballería o volador), ¡A la carrera! (amigos a ≤6" sí, a 9" no) y sin carga para ellos; prueba de control (a 5,5" el Héroe sí puede cargar, a 8,6" no) para que no sea vacuo.
- D · Disparo y Puntería Heroica: no si está trabado; sí si está libre.
- E · Destino (todas las secuencias de dados con 1–3 puntos, con y sin gastar Might): 4+ salva, un punto cada vez, Might decidido antes de la siguiente tirada (2.064 casos).
- F · Valor con Voluntad y Poder: opciones exactas Voluntad/Poder para llegar a 10 (1.512 casos).
- G · Pujas de Poder en el Duelo [p67]: pierde primero, puja mínima, tope 6, vuelve a pujar el rival (600 casos).
- H · Resolución Heroica (+1 dado de Resistir a ≤6°, también el Héroe; no a 9"; Resistente a la Magia suma otro) y Puntería Heroica (¡Apuntad! solo a ≤6").
- I · Partidas IA vs IA: fase correcta de cada acción, una por Héroe y fase, no trabado para disparar, trabado para Golpe/Defensa/Fuerza, coste de 1 Might.
Mutaciones comprobadas: Destino 3+, Valor 9+, tope del Golpe Heroico 11, D3+1, orden de declaración, Resolución +2, ¡Apuntad! a todos, Defensa Heroica 6/x−1 y sin Defensa Heroica. Mutante equivalente: tope de 6 de la puja (el motor ya lo recorta al comparar).
Nota de método: la primera versión de la Defensa Heroica era vacua (el Héroe ganaba el Duelo) y se corrigió con dados forzados que le hacen perder; se comprobó con mutación.
No cubierto: Combate Heroico (mover/volver a cargar), Desafío Heroico, Canalización Heroica, Gritar «¡Soltad!», escenarios de libros 13–18.

## Fase 33 — Sexto oráculo, cobertura ampliada (orden de Acciones Heroicas)
- Hallazgo real: el orden de resolución con Acciones Heroicas de ambos bandos usaba un criterio propio (umbral 4+ del bando con Prioridad). El libro [01-p69] dice: el jugador con Prioridad tira un D6, 1-3 empieza el Malvado, 4-6 el Bueno. Know All Paths [doc15-p91]: el Bueno gana con 3+ / el Malvado con 1-4 (se anulan si ambos). Corregido en `runHeroicMoves`.
- Hallazgo real: dos Combates Heroicos opuestos en el mismo Combate se decidían con dos dados que se repetían en empate; el libro [01-p69] usa el mismo D6 (1-3 Malvado, 4-6 Bueno). Corregido (`hcRollOff`).
- Oráculo: EJE J `orderRollProbes` (48 + 12 casos). Mutación (umbral 4→5 del Combate Heroico) detectada.

## Fase 34 — Desafío Heroico [01-p74]
- Hallazgo real 1: con Desafío aceptado, los modelos sin pareja se unían al duelo de los dos Héroes (tiraban dados y daban Fuerza de Combate). El libro dice que los demás modelos del combate no tiran dados, no dan Fuerza ni golpean. Corregido en `buildFights` (no se unen a un duelo de Desafío).
- Hallazgo real 2: faltaba «ambos Héroes deben Cargarse entre sí si pueden hasta que uno muera» y «otros modelos no pueden Cargar a ninguno de los dos». Añadido en `moveOptions`.
- Verificado sin defecto: Rango Heroico (mismo o superior), D3 Might al matar (puede superar el nivel inicial), Desafío rechazado.
- Oráculo: EJE K `challengeProbes`. Mutaciones detectadas: quitar el filtro de carga, quitar el aislamiento del duelo, D3→D6.
- Pendiente de cubrir: Combate Heroico (nuevo movimiento tras matar), Conmigo!/Movimiento Heroico cancelado al ser cargado, Loose!, Channelling.

## Fase 35 — Acciones Heroicas restantes (cierre de «Cúbrelo»)
- Hallazgo real 3: «Si un Héroe declara un Movimiento Heroico pero es Cargado antes de poder realizarlo, se cancela y el Might gastado se pierde» [01-p70] no estaba implementado (el Héroe cargado seguía moviendo a sus amigos con ¡Conmigo!). Añadida la marca «cargado este turno» y la cancelación; aviso en el registro de la interfaz.
- Hallazgo real 4: con ¡Disparad! el Héroe «no necesita disparar primero» [01-p70]; el motor lo forzaba. Ahora se pregunta el orden al jugador (`looseOrder`, popup).
- Verificado sin defecto: Combate Heroico (se resuelve primero; si mueren todos los enemigos, el Héroe y sus amigos del mismo Combate mueven otra vez, incluida carga, y luchan después; solo si tiene éxito; una vez por modelo), ¡Conmigo! (rango de 6" desde el punto de partida y final a 6" del Héroe, quien no mueve renuncia), ¡Disparad! (amigos a 6" disparan; fuera de rango no), Canalización Heroica (disponibilidad con Will y Poderes; Renew canalizado D3 frente a 1; gasta 1 Might).
- Oráculo: EJES L (Combate Heroico), M (Mov. Heroico cancelado y ¡Conmigo!), N (¡Disparad!), O (Canalización). Mutaciones detectadas: Combate Heroico a todos los amigos / sin condición de éxito, cancelación por carga, ¡Conmigo! a todo amigo, Renew canalizado. Mutante equivalente: `shotDone` del seguidor (el motor ya lo marca al salir del bucle).
- Sin verificar: efecto Canalizado de cada uno de los ~20 Poderes (solo Renew sondeado); sería un oráculo de magia aparte. Libros 13-18: no cubiertos por este oráculo.

## Fase 36 — Oráculo de magia: versiones Canalizadas [01-p97..p101]
- Hallazgos reales (el motor ignoraba la versión Canalizada): Hojas Encantadas (+1 a Herir, acumulable con arma a dos manos), Fury (cada Herida se ignora con 6 si hay un amigo con Fury a 6"), Resplandor Cegador (duración Agotamiento), Manto de Sombras (el enemigo trabado con el objetivo reduce a la mitad su Lucha en el Duelo). Corregidos en `magic.js`, `special.js`, `ring.js`, `game.js`.
- Verificados sin defecto (normal y Canalizado, dados 1-6): Banishment, Black Dart, Blessing of the Valar, Curse, Drain Courage, Sap Will, Refreshing Song, Renew, Call Winds, Enrage Beast, Collapse Rocks (todos a 2", amigos y enemigos, no más lejos), Shatter, Flameburst, Paralyse, Immobilise/Transfix, Aura of Command/Dismay (6"/12").
- Oráculo: EJE P `channelledPowers`. Mutaciones (versión anterior de las cuatro correcciones) detectadas.
- Sin verificar: Canalizado de Chill Soul (+6" de alcance), Protection of the Valar (amigos a 3"), Panic Steed (enemigos a 3" del objetivo), Instill Fear (3D6 descartando el más alto), Sorcerous Blast, Nature's Wrath, Fortify Spirit (se prueban solo en la elección de objetivos/lanzamiento, no con efecto directo).

## Fase 37 — Oráculo de magia, resto de Poderes (Protection, Panic Steed, Chill Soul, Instill Fear, Sorcerous Blast, Call Winds, Nature's Wrath, Fortify Spirit)
- Hallazgos reales corregidos:
  - Protection of the Valar Canalizado: ahora afecta a todos los amigos a 3" (incl. lanzador).
  - Panic Steed Canalizado: también lanza a los Jinetes enemigos a 3" del objetivo; resiste uno solo [01-p96].
  - Chill Soul Canalizado: alcance +6" (antes siempre 12").
  - Instill Fear: **no movía a nadie** (solo marcaba un indicador que además bloqueaba para siempre al modelo). Ahora: prueba de Valor normal del motor (3D6 descartando el más alto si Canalizado), orden elegido por el lanzador (`instillNext`), el que falla mueve su Movimiento máximo directamente lejos del lanzador (se detiene sin contacto de peana, en el borde o por el terreno que impida el movimiento) y no mueve más ese turno.
  - Sorcerous Blast / Call Winds: ahora se detienen ante terreno (Obstáculos), los modelos F6+ solo detienen y hacen sufrir un impacto F3 al objetivo, y el objetivo Trabado derriba a todo su Combate (con impacto F3/F4 a los demás en Blast).
- Verificados sin defecto: Nature's Wrath (6", impacto F2 Canalizado), Fortify Spirit (+2 dados sin gastar Voluntad, +1 Canalizado).
- Oráculo: EJE Q `powersMore`. Con el motor anterior detecta 13 de las infracciones.

## Fase 38 — Libros 13-17 (escenarios): lote 1 del libro 13 «Scouring of the Shire»
Hallazgo: los libros 13-17 traen ~119 escenarios y el motor solo tenía los 22 del libro 02. Se construyó la infraestructura y se empezó por el libro 13.
- Nuevo `engine/scen13.js` (escenarios + despliegue), `engine/scenroster.js` (participantes impresos → modelos), `audit/scen_play.js` (partida IA vs IA de un escenario) y `audit/seventh_oracle.js` (séptimo oráculo: PARTICIPANTES del texto vs motor, sondas de objetivos y de reglas especiales).
- Ganchos nuevos de motor: `woundPlus`, `mustCharge`, `shootNeed`, `moveStart`, `endPhase`, `sentryRange`, `hit3T`.
- Hechos (9/18): Skirmish in Bree, The Ruffians Arrive, Maggot's Farm, The Old Mill, The Mayor's Arrest, The Death of Lotho (SIN los 4 marcadores de Worm), Burning of Woody End, Uprooting of Bagshot Row, Arrest of Folco Boffin.
- PENDIENTE: marcadores de Worm (p21), río Brandywine (Hobbits no nadan), Lotho «Considerable Wealth»; escenarios 10-18 del libro 13 (Old Storehouse, Bounders Strike Back, Brockenborings, Lockholes, Tuckborough, Old Cotton's Farm, Bywater ya está) y los libros 14-17 (~100 escenarios).
- Oráculo: 93 comprobaciones, 0 violaciones; mutaciones detectadas (prender 5+, arresto 4+, Will inmóvil T1, umbral 25%).

## Fase 39 — Libro 13, lote 2 + Trampas
- Nuevo `engine/traps.js` [13-p64-67]: marcadores Tripwire/Snare/Pitfall/Dummy boca abajo; se detiene a 1" (borde a borde) de una Trampa enemiga, se revela y se tira (2+; Caballería 4+; Monstruos no se ven afectados ni se detienen); Cepo: Tumbado + Fuerza 1, no se mueve, D6 ≤ Fuerza en la Fase Final; Foso: cae, 4+ sale por la mitad del Movimiento; Falsa: solo detiene. Colocación: a ≥3" de otra Trampa y fuera de Zonas de Control enemigas.
- Escenarios añadidos (7): Old Storehouse, Bounders Strike Back, Brockenborings, The Lockholes, Attack on Tuckborough, Old Cotton's Farm, Battle of Bywater (versión del libro 13, `bywater13`). Libro 13 completo salvo las dos asunciones de abajo.
- Ganchos nuevos: `noCharge`, `fightRr1`, `afterDeploy`. `slain()` ya no cuenta como abatido a un modelo en reserva (Sharkey en Bywater, Sauron en la Última Alianza).
- Roster: Battlin' Brandybucks (Militia F... Fuerza 3) y Tookish Hunters (Archers Pelea 3/3+) según Merry/Pippin; opciones «with shield / on pony».
- PENDIENTE/ASUNCIÓN: Worm y marcadores (p21); Brandywine (Hobbits no nadan); «Throw Stones» prohibido en Folco y para prisioneros del Lockhole (gancho `noThrow` registrado, no aplicado); Caballería «Knocked Flying» de las Trampas; posiciones de las 5 casas-agujero de Woody End, Posada de Bree y puntos de Trampas elegidos por el motor (mapa no legible); Cotton Farm: 10 Guerreros Buenos repartidos 5+5 (el texto dice 6+6 para 10 modelos).
- Oráculo 7: 190 comprobaciones, 0 violaciones; mutaciones detectadas: fin Tuckborough 1-2, llegada Lockhole 4+, Sharkey turno 4, radio de Trampa 1", Caballería 4+, Cepo ≤Fuerza, Rufianes Bywater 6.

## Fase 40 — Libros 14-17: preparación
- `engine/scenroster.js` ampliado: grupos con equipo («12 Warriors of Minas Tirith: 4 with shield, 4 with spear & shield…»), alias de nombres (Mordor Orc→Orc Warrior, etc.), «War Mumakil of Harad each with N Haradrim Warriors with bow» (comandante + bestia + tripulación vía assembleForce, con ids remapeados).
- Hallazgo: el texto OCR del libro 14 mezcla las dos columnas (los PARTICIPANTES salen intercalados con otros apartados) y no es fiable para extraer listas automáticamente; los libros 15-17 conservan el diseño en columnas como el 13. Para el 14 hay que transcribir de las imágenes de página.
- Pendiente: escenarios del libro 14 (~30), 15 (~25), 16 (~23), 17 (~28), más la campaña/apéndices de cada libro.

## Fase 41 — Libro 14 «Gondor at War», lote 1 (engine/scen14.js)
- Escenarios: Defensa de Osgiliath [p10] (Hordas de Mordor 4+, Faramir carga, objetivos destruidos en la Fase Final por un modelo que no luchó), Reconquista de Osgiliath [p12] (repetir heridas contra Boromir/Faramir, ¡Por Gondor! +1 herir), Emboscada en Ithilien [p14] (Cazadores ocultos: Sigilo + repetir 1s los 3 primeros turnos; Mûmakil salen por el este), Huida de Osgiliath [p18] (33% por el oeste, Hordas sin fin 4+ por E/O, Nazgûl 3+).
- Fallo real corregido en el motor: «Bow with poisoned arrows» (Haradrim) no existía en T.MISSILE y rompía el disparo → ahora es Bow + repetir 1s al herir (Poisoned Arrows [02-p202]). Y los perfiles del libro 14 (Guritz, Enforcer de Gothmog…) ahora se registran en el constructor de ejércitos.
- Oráculo VII: 225 comprobaciones, 0 violaciones; mutaciones detectadas: Hordas 3+, objetivo con lucha, Sigilo turno 4, radio de ¡Por Gondor!.
- ASUNCIONES: posiciones de objetivos/puntos de refuerzo («como muestra el mapa») simétricas; Nazgûl objetivo elegido por decisión; «acción gratuita de disparo» de Cazadores ocultos solo anunciada si el motor expone S.freeShoot.
- Pendiente del libro 14: Pelargir (edificios en llamas), resto (~25 escenarios).

## Fase 42 — Libro 14, lote 2
- El Jinete Blanco [p19-20]: Prioridad Buena automática el turno 1, Nazgûl (3 en Bestia Vil, 2 Poder/14 Voluntad/2 Destino) entran por el este al final del primer Movimiento Malvado, solo se sale por las puertas (ASUNCIÓN: 6" de ancho en el centro del borde oeste); Faramir fuera = Bien (empate si Gandalf cayó), Faramir abatido = Malvado.
- La carga de Faramir [p21-22]: Volley Fire (Rastreadores 18"→36", más allá de 18" solo 6), Lethal Shot (+1 herir ≤12"); fin al aniquilar un bando.
- Motor: nuevos ganchos `rangeBonus` (alcance extra de disparo) y `shootWoundPlus` (+herir al disparar); roster acepta «on horse/Shadowfax/Fell Beast» y «with N Might, N Will and N Fate».
- Oráculo VII: 249 comprobaciones; mutaciones detectadas (alcance, 18", +herir 12", prioridad, puertas).
- Límite conocido: la IA no persigue el objetivo de salida (partidas IA vs IA acaban en tablas por límite de turnos).

## Fase 43 — Libro 14, lote 3
- Pelargir: huida de los Corsarios [p23-24]: fin cuando no quedan Héroes Corsarios; ≥3 salen por el punto X incluyendo Dalamyr/Delgamar = Mal; ≥3 con ambos muertos = empate; resto Bien. El Rey de los Muertos: -1 Valor a Corsarios a ≤6".
- Sobre las murallas [p25-26]: 30 Orcos abatidos = Bien, Gandalf abatido = Mal, ambos = empate; Gandalf debe cargar y los Guerreros de Gondor a ≤12" cuentan como en rango de estandarte si cargó; Hordas (Guerreros Orcos abatidos vuelven por el este cada Movimiento Malvado).
- Motor: gancho `courageMod` de escenario en las pruebas de Valor.
- LÍMITES honestos: (1) **Harbarad** (Pelargir) no tiene perfil en los datos entregados: no se inventa y queda fuera del reparto (oráculo LIMIT-HARBARAD). (2) «Zagdish» del texto es «Zagdush» en los perfiles transcritos. (3) Murallas: tablero y rampas por suposición (24"x24"; la medida de 9"/3" del texto es ambigua); el empuje/caída de las murallas y la regla de que un modelo empujado desde la torre muere NO están implementados. (4) Punto X: pasarela de 3" centrada.
- Oráculo VII: 278 comprobaciones; mutaciones detectadas (punto X, radio del Rey, 30 Orcos, 12" de Gandalf, mínimo de 3 fugitivos).

## Fase 44 — Libro 14, lote 4
- El patio de Minas Tirith [p27-28]: 8 turnos, gana quien tenga más modelos a ≤6" del centro (Gandalf abatido: como mucho tablas); Hordas por el centro del borde este; «¡Mantendréis vuestra posición!»: los Buenos no hacen prueba de Valor para cargar a un Trol de Mordor.
- Las calles de Minas Tirith [p29-30]: Pippin con capa élfica y los Malvados solo le cargan con un 6 natural (una tirada por modelo y turno); Gandalf no entra en la mitad oeste hasta que Pippin lo alcance; Pippin monta como pasajero en la Fase Final; ambos por el oeste el mismo turno = Bien; Bien ≤25% = Mal; ambos o ninguno = tablas.
- Motor: gancho `chargeTargetOk(S,m,target)` en las opciones de movimiento.
- ASUNCIONES: secciones A/B/C de las calles = tres franjas este-oeste (el mapa no está en el texto); los 3 Troles de las calles no tienen sección en el texto, se reparten uno por sección; la fuente del patio (agua poco profunda, 3") no se modela como terreno.
- Oráculo VII: 303 comprobaciones; mutaciones detectadas (6" del centro, 6 natural, 25%, mismo turno, mitad oeste).

## Fase 45 — Libro 14, lote 5
- Minijuego «Gandalf contra el Rey Brujo» [p31] (`engine/minigame31.js`, reglas propias, fuera del motor de batalla): rejilla de Corazones con adyacencia diagonal, 20 fichas de Poder, efectos de las 13 cartas, Q (Gandalf ignora efectos), reglas extra (mitad de fichas al coincidir, Pippin muere, Tréboles), victoria inmediata a 0. Oráculo `MINI-*` (≈40 comprobaciones; mutaciones detectadas: adyacencia, redondeo, Q, +3, 6 con 3+, disparo repetido de la mitad).
  - ASUNCIONES (el libro no las fija): la mitad se redondea hacia arriba; la carta jugada sale de la mano; con la mano vacía no se juega carta; las reglas extra disparan al cambiar a cumplirse; Q se aplica literalmente («Gandalf ignora…») aunque la juegue el Mal; el Bien aplica antes que el Mal.
  - Pendiente: interfaz del minijuego en la app (por ahora solo motor + oráculo + partidas aleatorias de prueba).
- La carga de los Rohirrim [p33-34]: Prioridad siempre del Bien, Buenos deben cargar, Gothmog huye por el sur con <50% de la fuerza, Bien gana con <25%, Mal gana con Théoden y Eomer abatidos, empate si ambos el mismo turno o si Gothmog escapó y el Bien cumple.
- Datos: perfil de Dernhelm leído de la imagen (p84) y opciones de Elfhelm/Déorwine/Dernhelm añadidas; perfiles del doc 14 ahora registrados.
- LÍMITE: Dernhelm se modela como un solo modelo con Resistente a la Magia y A3; Merry como pasajero separado (gastar Poder, morir o desmontar reduciendo A a 2) NO está modelado.
- Oráculo VII: 355 comprobaciones, 0 violaciones.

## Fase 46 — Libro 14, lote 6
- La locura de Denethor [p35-36]: Faramir inconsciente como Objeto Pesado (no es enemigo atacable ni traba); solo un Bueno en contacto con la pira lo retira y no se mueve más ese turno; un portador Malvado en contacto con la pira puede dejarlo Tumbado encima (sin más movimiento); Denethor inmóvil hasta que se retire; Terreno Sagrado (el Bien no dispara ni Golpea); Gandalf sin Bastón de Poder y con 1/1/1; Pippin pasajero de Sombragrís; pasillo de muros infranqueables; victoria a 1" de la pira al final del turno 8.
  - ASUNCIONES: pira = círculo de radio 1,5" (el texto no da tamaño); tablero 48x48; N = y alto; un Malvado no puede coger a Faramir de la pira (solo el Bien lo «retira»); «hasta que se retire» se aplica una sola vez (permanente).
- Bestias de guerra del sur [p37-38]: ¡Muerte! (los Buenos superan el Valor para cargar a un Mûmak), fin al 25% del Bien o aniquilación del Mal, recuento de Mûmakil (0 Bien / ≥2 Mal / 1 empate), si cae el War Leader lo mejor para el Mal es empate. Catálogo: «The Mumak War Leader» (Royal War Mûmak = Mûmak de Far Harad) y «Mahûd Beastmaster» como comandante de Mûmak de Harad; 12 Haradrim en cada Howdah.
  - ASUNCIONES: Théoden en el centro de su zona; el texto no limita turnos (tope 40; al tope se aplica el recuento); «reducido al 25%» = igual o menos.
- El caballo y la serpiente [p39-40]: Duelo de Reyes (Théoden y Suladan deben cargarse mutuamente si pueden: hook `restrictCharges` + `mustCharge`), Raza elige dos objetivos para El Arma de la Serpiente (selección en secreto por autoaprendizaje, +2 de Pelea al Trabarse con su objetivo; reglas de Raza añadidas a los datos: Bane of Kings, Sworn Protector (Suladan)); «Haradrim Captain» = Haradrim Chieftain del catálogo.
  - ASUNCIONES: Suladan/Théoden en el centro de su zona; sin límite de turnos en el texto (tope 40: empate).
- MOTOR (fallo encontrado por las partidas): en los escenarios del libro los modelos podían salir por los bordes norte/sur (solo se limitaba x). Ahora el tablero del libro está cerrado por los cuatro bordes (las salidas son solo por las reglas del escenario). Comprobado con mutación.
- Oráculo VII: 401 comprobaciones, 0 violaciones; mutaciones (9) detectadas.

## Fase 47 — Libro 14, lote 7 (p41-43)
- La muerte del Rey [p41-42]: el Rey Brujo (Corona de Morgul, Fell Beast, 2/14/2) empieza en reserva; al final de cada turno D6 + nº de turno ≥ 7 → llega el turno siguiente al final del Movimiento Malvado, por el borde que elija el Mal, y puede cargar ese turno; «El Rey de Rohan»: al abatir un enemigo Théoden recupera un punto gastado de Poder, Voluntad o Destino (a elegir, nunca por encima del inicial); termina al final del turno en que cae Théoden o el Rey Brujo (ambos = empate). Un Rey Brujo aún en reserva no cuenta como abatido. Catálogo: «The Witch-king of Angmar with Crown of Morgul, Fell Beast, 2 Might, 14 Will and 2 Fate».
  - ASUNCIONES: sin límite de turnos en el texto (tope 40, empate); la llegada es un movimiento propio con carga permitida.
- Minijuego «El destino final del Rey Brujo» [p43] (`engine/minigame43.js`): corona de 12 Corazones (A…Q) con la K en el centro, Picas A-Q para el Mal, Éowyn (tirada completa) y Merry (1 a la tirada) en el As, ficha que no se puede atravesar, Herida si ataca su carta (o una adyacente con 4+), Merry en la opuesta con 4+ hiere al Rey Brujo, 3 Heridas a cualquiera termina; descartes se recogen al agotar la mano.
  - ASUNCIONES: adyacente/opuesta sobre la corona (opuesta = a 6 cartas); se puede terminar sobre la ficha pero no atravesarla; Merry se mueve al menos 1; sin ficha el primer turno; las 3 Heridas de Éowyn terminan antes de mover Merry.
  - Pendiente: interfaz de ambos minijuegos en la app.
- Oráculo VII: 746 comprobaciones, 0 violaciones; 13 mutaciones detectadas.

## Fase 48 — Libro 14, lote 7b (p44-45)
- La cabalgata de los Feudos [p44-45]: 30 Malvados abatidos = Bien; Imrahil abatido = empate; Mal = Imrahil+Húrin+Forlong abatidos; Orcos de Morannon abatidos reentran por E/N/S (N/S solo en la mitad este); Imrahil con Movimiento Heroico gratuito (gancho `freeHeroicMove`) y obligado a cargar.
- Húrin el Alto: «En defensa del Rey» (repite el dado de Duelo, Intrépido junto a Denethor/Aragorn), «Línea de mando» (sin +3 PV por abatir a su líder Bueno) y Espada del Guardián; datos añadidos al manual y a los puntos.
- Roster: soporta «with X and Y» y lanza. ASUNCIONES: posiciones «como en el mapa» = mitades del tablero a 12" del centro, Malvados a ≥6" de los Buenos; tope 40 turnos (empate).
- Oráculo VII: 771 comprobaciones, 0 violaciones.

## Fase 49 — Libro 14, lote 8 (p47-48)
- La pena de Éomer [p47-48]: Furia de Éomer (carga obligatoria; repite heridas fallidas solo en la Fase de Lucha); el resto del Bien (Imrahil, Húrin, 12 Caballeros) se aparta y entra al final del primer Movimiento Bueno por el centro del borde oeste; Bien gana con el Mal en ≤25% (≤9 de 39), Mal con Éomer abatido, ambos = empate.
  - ASUNCIONES: sin límite de turnos (tope 40: empate); entradas libres a ±12" del centro del borde oeste, una por modelo; Malvados a >6" de los bordes y ≥6" de Éomer.
- Oráculo VII: 792 comprobaciones, 0 violaciones; 7 mutaciones (6 detectadas, 2 afinadas con sondeos nuevos 3c/4e).

## Fase 50 — Libro 14, lote 9 (p49-56)
- Defender la puerta [p49-50]: La última defensa (los Buenos repiten heridas fallidas en la Fase de Lucha a ≤12" de las puertas, medido al segmento de 6" del borde oeste), Muerte a los Capitanes (Goroth recupera su Poder inicial al abatir a un Héroe Bueno), fin a los 12 turnos (<10 Bien, >10 Mal, 10 empate; solo cuentan salidas por las puertas).
  - Roster: «War Mumak of Harad with N Haradrim Warriors: k with bow, k with spear» (+ comandante Haradrim necesario para el Mûmak, no impreso: asunción).
- Los muelles de Harlond [p51-52]: El heredero de Isildur (Buenos a 6" de Aragorn en rango de estandarte), salida solo por el hueco de 6" del borde norte; gana el Bien si salen Aragorn y Legolas o Gimli; empate si cae al menos la mitad de los Héroes con nombre; Mal en cualquier otro caso. ASUNCIONES: acaba en cuanto Aragorn sale o cae; «Héroes con nombre» = Aragorn, Legolas, Gimli, Rey de los Muertos; Guritz = «Master of Reserves» (alias).
- La muerte de Gothmog [p53-54]: Eowyn Tumbada y sin poder levantarse (NUEVO gancho `cannotStand` en motor: opciones de movimiento, victoria de Duelo y terrain.standUp), Gothmog 1/1/1 y Movimiento 3", solo Gothmog puede cargar a Eowyn, fin inmediato; tablero 24"x24"; Aragorn y Gimli tocando el borde sur (posición del mapa: asunción).
- Minijuego «¡Eso solo cuenta como uno!» [p54-56] (`engine/minigame55.js`): AP, niveles, disparo/lucha con las estadísticas impresas, Agilidad Élfica, arco/lanza envenenados, Veneno letal, herida ignorada al disparar hacia arriba; 4 turnos.
  - ASUNCIONES (sin medidas en el texto): geometría del Howdah (elipse 3"x4,5", A=(0,0), B=(0,4), X=(0,8), 3 niveles por anillos), peanas de 1", «a 1"» = hueco entre peanas, todos se ven, «repite todas» = repite las fallidas, llegar al frente = a ≤1" de X en el nivel 1.
  - Pendiente: interfaz del minijuego.
- Oráculo VII: 907 comprobaciones, 0 violaciones; mutaciones (≈45) detectadas tras afinar sondeos.

## Fase 51 — Libro 14, lote 10 (p57-61)
- La llegada de los Muertos [p57-58]: Marcha de los Muertos (el Rey de los Muertos llama un Combate Heroico por turno SIN gastar Poder; MOTOR: la regla de escenario `freeHeroicCombat` ahora se aplica aunque el héroe tenga Poder —antes solo sin Poder—, lo que corrige también La carga de los Rohirrim), fin al 25% de modelos (Bien ≤5 de 23, Mal ≤13 de 52), ambos = empate. Roster: «N War Mumaks of Harad, each with 12 Haradrim Warriors: k with bow, k with spear».
- La batalla de los campos del Pelennor [p58-61] (tablero 96"x72", 366 modelos): 5 objetivos (Héroes del Oeste, Servidores del Señor Oscuro, Mûmakil, Puertas a ≤12", Pelennor 4 marcadores a ≤3"), Carga de los Rohirrim, ¡Dol Amroth por Gondor! (primer Movimiento Bueno, por las Puertas), Hombres del Sur (5.º Movimiento Malvado, borde sur), Rey Brujo (7.º, borde norte). Despliegue exacto de Mordor/Easterlings y Khand/Compañía Gris/Rohan.
  - Roster nuevo: Éomer, Gamling, Déorwine, Halbarad (estandarte de Arwen), Rey de Khand en Carro y Aurigas (Carros como modelos aparte vía assembleForce), Guardia de Abrakhân, «Guritz, Master of the Reserves».
  - ASUNCIONES: Blackroot Vale Archers sin número impreso = 12; la duración (12 turnos) la fijan los jugadores en el libro; marcadores en las esquinas de la zona Mordor; los modelos aún en reserva cuentan como vivos para los objetivos; entradas por punto libre más cercano a un ancla y sin poder cargar; comandante Haradrim de cada Mûmak.
- Oráculo VII: 985 comprobaciones, 0 violaciones; ≈40 mutaciones detectadas (los supervivientes eran equivalentes o dieron sondeos nuevos 2g/3g/3h/5f-5j).

## Fase 52 — Libro 14, lote 11 (p16-17, p62-73)
- La Puerta Negra [p62-63] (película), La Puerta Negra: la colina izquierda [p64-65] y la colina derecha [p66-67]:
  - Principal (48"x48", 55 Buenos / 53 Malvados): Mantened la posición (los Buenos no se alejan voluntariamente a >12" del centro; hook `canEnter`), Hordas incontables (los Orcos de Morannon rasos abatidos se apartan y el Mal puede devolverlos por el borde este ±6" al final de cada Movimiento Malvado; decisión del jugador `teemingReturn`), Las hordas de Mordor (+1 para herir si superan en número en el Combate, solo los modelos del Combate, hook `woundPlus` + `S.curFight`), Trol Jefe de Mordor (+1 Poder/Voluntad/Destino, Intrépido), Gandalf sin Bastón; 15 turnos: ≥10 Buenos = Bien; <10 con Aragorn vivo = empate; <10 sin Aragorn = Mal.
  - Colinas: Buenos sobre la colina (a ≤3" del centro contando la peana), Malvados a >6"; Heráldica inspiradora +3" a los estandartes Buenos (hook nuevo `bannerRangeBonus` en `AB.bannerRange`); fin al terminar el turno con el Bien <25%: Mal <50% = Bien; Mal >50% = Mal (50% exacto = empate, asunción).
  - Roster nuevo: Meriadoc «Knight of the Mark», Peregrin «Guard of the Citadel», «12 Knights ... : 1 with banner» (los no mencionados van sin opciones).
- La incursión en Pelargir [p16-17] (¡faltaba!): 5 edificios elegidos alternando (el Mal primero) en la mitad oeste, Incendiar (6+, un intento por Corsario y turno, en contacto de peana), Flechas incendiarias (los arcos y ballestas Corsarias disparan a edificios, Defensa 8, sin En medio; herido = arde; MOTOR: hooks `buildingTargets`/`shootBuilding` en `shootOne0`), ¡Apagad el fuego! (6 apaga, 1 consume), 10 turnos: gana quien tenga más edificios seleccionados sin arder / ardiendo.
- Campaña Gondor at War [p68-73] (`engine/campaign14.js`): 25 escenarios en orden, 50 bonus/penalizaciones (tabla reescrita independientemente en el oráculo CAMP-1). Uso: `S.campaign={results:{<n|id>:'good'|'evil'},notes:{slayerOfGothmog}}`. MOTOR: hooks nuevos `freeHeroicAny` (una Acción Heroica gratis por turno, aunque el Héroe tenga 0 Poder), `shootHitBonus` (+1 impactar, también con Volley Fire), `castBonus`/`castRr` (+1 Lanzar; repetir un D6 al fallar), `noDeadlyOnFight`, Prioridad tomada una vez, los minijuegos (17 de Poder de Gandalf, Merry +2, Rey Brujo 5+, 7 PA de Legolas) reciben opciones de campaña.
  - ASUNCIONES: los bonus «in the Black Gate Scenario» valen para las tres versiones; los 12 Orcos extra de los Muelles se reparten como el resto; el que abatió a Gothmog se indica en `notes.slayerOfGothmog`; el Mal elige el Héroe del bonus de La Llegada de los Muertos (`campFreeHero`).
- Oráculo VII: batch14k (Puerta Negra), batch14l (Pelargir), batch14m (campaña: tabla + 50 efectos con el motor); mutaciones detectadas salvo equivalentes (≥25% exacto con enteros; empate de 5 edificios imposible).

## Fase 53 — Libro 15 (La Guerra en Rohan), lote 1
Westfold ardiendo, Vados del Isen (1.ª y 2.ª batalla), Emboscada nocturna y minijuego del Mago Blanco (duelo de ingenios). Oráculo: lotes 15a-15d (1295 comprobaciones, 0 violaciones); mutaciones detectadas.
Asunciones documentadas: perfil provisional de Elfhelm (Capitán de Rohan; no hay perfil en los archivos), «en el vado» = cualquier parte de la peana sobre el vado, Helmingas 12/12, mitades 8/9 en la Emboscada, tope de 15 turnos en la Emboscada, hoguera de radio 1", el Mal no se despliega a menos de 3" de los Hobbits.
Pendiente: El fin de Grishnákh, Ataque de Wargos, Alzad las escalas y siguientes; libros 16-18; hechizos Canalizados; UI de los minijuegos.

## Fase 54 — Libro 15, lote 2
- Minijuego "El fin de Grishnákh" (engine/minigame15a.js, oráculo 15e), "Ataque de Wargos" (15f), "Alzad las escalas" (15g; fortress.js: need por escala, noDef, ladderRaiseRange/afterRaise; game.js: hook noHeroic).
- Mutaciones: todas detectadas (con sondas añadidas para zonas de despliegue, need por defecto y tripulación de escalas).
- Suposiciones a señalar: tablero 48x48 donde el libro no da tamaño, muro de 4" y tripulaciones de escalas, el As vale 1, Bárbol dormido no lucha, perfil de Elfhelm provisional.
- Pendiente: UI de minijuegos/campañas, Murallas de Helm's Deep, Plant the Charges y resto del libro 15, libros 16-18, hechizos (Protección de los Valar, Panic Steed, Chill Soul, versiones Canalizadas).

## Fase 55 — Libro 15, lote 3: Las Murallas de Helm's Deep
- Escenario wallsHelms (scen15.js; oráculo 15h, 1012 comprobaciones, todas las mutaciones detectadas): tablero 12x24, jugable hasta las almenas (x=9), 5 escalas (y=4..20, asunción por mapa), Numbers Beyond Count (Guerreros abatidos vuelven al final del Movimiento Malvado y pueden mover/cargar), caída desde las almenas = baja, 35 bajas para el Bien (Aragorn muerto => empate).
- Asunciones: los modelos que no caben a ≤1" de las escalas esperan aparte y entran igual; hueco de llegada a ≤2" de la escala y hasta 3 filas.
- Motor: hook afterHurl (game.js); caminos más rápidos (geom.js: descarte por caja y sqrt) y memoria de «¿puede cargar?» en ai/features.js; legalCharges admite modo «alguna».
- Medido del mapa de Plant the Charges (aún sin implementar): tablero 48x48, Muralla a ≤6" del borde oeste, 5 escalas en y≈3.5, 13, 19, 35, 41.5 (x≈6.5), culvert en el centro (y=24), Bien en el recuadro y 12..36 de la Muralla, Equipos de Demolición a ≤12" del borde este. El motor no tiene Carga de demolición transportable como Objeto Pesado: hay que añadirla.

## Fase 56 — Libro 15, lote 4: Plantad las cargas (Plant the Charges)
- Escenario plantCharges (oráculo 15i, ~1026 comprobaciones, todas las mutaciones detectadas): tablero 48x48, Muralla a ≤6" del borde oeste (obstáculo elevado), 5 escalas medidas del mapa (y=3.5, 13, 19, 35, 41.5), Bien en el recuadro de 12" del centro, 3 Equipos de Demolición (2 Guerreros + Berserker con antorcha + Carga) a ≤12" del borde este, +1 en la tabla de Detonación para el Mal, Numbers Beyond Count (los Berserkers con antorcha no se apartan).
- Motor nuevo: Carga de demolición transportable como Objeto Pesado (recoger por contacto, 2+ portadores sin penalización, soltar, cae si muere el portador y el Bien no puede llevarla); regla general «soltar el Objeto Pesado antes de cargar» [01-p111] (game.js); hooks detonationBonus/onDetonate (siege.js).
- Asunciones: culvert en la cara exterior de la Muralla (6,24); «a ≤1" del culvert» medido desde el borde de la Carga; el libro no fija límite de turnos: 20, empate; una Carga llevada no puede ser disparada; el Bien gana al abatir a los 3 Berserkers con antorcha, pero el Mal gana si la explosión los mata a la vez.
- El séptimo oráculo completo con las partidas IA vs IA de los escenarios nuevos tarda más de 10 minutos: correr con NOGAME15=1 y las partidas aparte (ONLY).
- Siguiente: La Muralla del Abismo ha sido rota (Deeping Wall Breached, PDF p32): tablero 2'x2', muralla al este de 3" con hueco de 4", agua poco profunda, Legion of the White Hand (D6+2 modelos entran), Fate 0 para los Héroes del Bien, Legolas desliza por la escalera, 10 turnos y Puntos de Victoria.

## Fase 57 — Libro 15, lote 5: Retirada al Hornburg (Retreat to the Hornburg, [15-p34-35])
- Escenario retreatHornburg (scen15.js; oráculo 15j, ~30 comprobaciones propias, todas las mutaciones detectadas tras añadir sondas de límite exacto: 10 modelos / 2 Héroes posibles): tablero 12x24 jugable hasta las almenas (x=9), 5 escalas medidas del mapa (y=4.3, 8.3, 12, 15.2, 20), Bien a ≤6" del borde sur, Mal a ≤6" del borde norte, ambos sobre las almenas.
- Reglas: Numbers Beyond Count (Guerreros abatidos aparte, entran al final del Movimiento Malvado y pueden cargar), Leave None Alive (el Mal repite las Heridas fallidas en la Fase de Lucha), victoria del Bien con 10+ modelos incluidos 2 Héroes por el borde norte (empate si Aragorn ha muerto), victoria del Mal cuando el Bien ya no puede lograrlo.
- Asunciones: el libro no fija límite de turnos: 15 y empate; escalas medidas del mapa (sin cotas); el Mal no sale del tablero.
- Siguiente: La Muralla del Abismo ha sido rota (Deeping Wall Breached), texto 032-033.

## Fase 58 — Libro 15, lote 6: La Calzada (The Causeway, [15-p36-37]) y salidas sin objeto
- La Muralla del Abismo ha sido rota (libro 15, p32-33): el texto coincide palabra por palabra con el escenario del libro base [02-p228-229] (solo cambia la orientación del tablero: muralla al este, Bien al oeste), así que lo cubre el escenario deepingWall ya existente.
- Escenario causeway (scen15.js; oráculo 15k, todas las mutaciones detectadas tras añadir sondas de zona): tablero jugable = calzada 12x6 (el resto es precipicio: quien cae muere), Puerta D8 con 1 Herida (fortress.addGate), Numbers Beyond Count por el borde este, 12 turnos, victoria del Mal con ambos héroes muertos o 10 salidas por las puertas rotas; el Bien gana resistiendo, empate si cae uno.
- Motor: HALLAZGO — los modelos sin objeto nunca podían salir del tablero (exitOptions exigía llevar un objeto): afectaba a escenarios de los libros 13/14 con salida de Héroes/tropas y a retreatHornburg. Corregido (objects.js exitOptions/applyExit, game.js moveOptions0): si el escenario declara exitEdges, el modelo recibe la opción exitBoard y queda registrado (exitEdge).
- Asunciones: el precipicio equivale al borde del tablero (los arrojados fuera mueren); el Mal puede entrar por cualquier punto libre del borde este.

## Fase 59 — Libro 15, lote 7: Retirada al torreón (Fall Back to the Keep, [15-p38-39])
- Escenario fallBackKeep (scen15.js; oráculo 15l, ~35 comprobaciones propias, todas las mutaciones detectadas salvo la equivalente «y1 de la escalera», irrelevante en la mitad sur): tablero 24x24, puertas en el centro del borde oeste (6" de ancho, y 9–15, medido del mapa) con escalera 3"x6" delante; Théoden a pie con armadura pesada y escudo (nueva entrada en scenroster.js); Bien: Théoden, Gamling y 12 Guerreros de Rohan (tipos a elección del Bien) en la escalera, el resto a ≤6" de la esquina noreste; Mal en la mitad sur y a ≥6" de la escalera.
- Reglas: Numbers Beyond Count (los Guerreros abatidos entran por el centro del borde sur), We Stand Together (Théoden y Gamling no salen hasta que salga uno de Aragorn, Legolas o Gimli), victoria del Bien con tres Héroes fuera por las puertas, victoria del Mal cuando ya no puede.
- Motor: hook de escenario exitOk(S,m,borde) (objects.js) para limitar por dónde del borde se puede salir.
- Asunciones: el libro no da límite de turnos (20; gana el Mal si no se logra); los muros interiores del mapa no se modelan (solo el borde del tablero); Gamling cuenta como Héroe.

## Fase 60 — Libro 15, lote 8: Cabalgad (Ride Out, [15-p40-41])
- Escenario rideOut (scen15.js; oráculo 15m, ~25 comprobaciones propias, todas las mutaciones detectadas tras añadir sondas): tablero 48x48, calzada = triángulo de 6" en la esquina noroeste donde se despliega todo el Bien (Aragorn y Legolas con armadura y caballo —entradas nuevas en scenroster.js—, Théoden con caballo acorazado, armadura pesada y escudo, Gamling con el Estandarte Real, 4 Guardias Reales a caballo con lanzas arrojadizas), Mal a ≤6" del centro; gana quien aniquile al otro.
- Motor: hook chargeStrPlus (armybonus.js) para For Death or Glory: Caballería amiga +1 de Fuerza en el turno en que carga (también los Guardias, no solo los Héroes).
- Asunciones: el libro no pone límite de turnos (20, empate); la calzada se modela como triángulo de catetos 6" (el mapa la dibuja como franja diagonal en la esquina); «a ≤6" del centro» medido hasta la peana.

## Fase 61 — Libro 15, lote 9: El regreso de Éomer (Éomer's Return, [15-p42-43])
- Escenario eomersReturn (scen15.js; oráculo 15n, ~45 comprobaciones propias, todas las mutaciones detectadas salvo la equivalente «sunTurn>=turn»): tablero 24x48, paredes de roca a ≤3" de los bordes este y oeste en la mitad sur (canEnter), Bien a ≤3" del borde sur con Éomer a 3" del centro, Mal a ≤12" del borde norte; victoria del Bien con el 75% de bajas (25 de 33), del Mal con dos Héroes Buenos abatidos, empate si ambos en el mismo turno (solo se evalúa al final del turno).
- Reglas: To The King! (Caballería de Rohan amiga a ≤12" de Éomer: +1 Fuerza al cargar; hook chargeStrPlus), Look to the Sun (una vez por batalla, decisión del Bien al inicio de su Movimiento con Gandalf vivo; -1 a los dados de Duelo de los enemigos del combate de la Caballería que cargó; nuevo hook duelPlus en game.js).
- Asunciones: el libro no pone límite de turnos (20, empate); «Engaged o apoyando»: todo enemigo del mismo Duelo que la Caballería que cargó; las paredes de roca bloquean el destino (no el trazado) y solo en la mitad sur.

## Fase 62 — Libro 15, lote 10: La Batalla de Helm's Deep (The Battle of Helm's Deep, [15-p43-46])
- Escenario helmsDeep (scen15.js; oráculo 15o, ~60 comprobaciones propias): tablero 48x48; Muralla en x=24 (y 0-24, pasarela de 6" x 18-24) con la sección extraíble del culvert (y 9-15); Hornburg = cuadrado 24x24 del noroeste con puertas (D8/W1, asunción) en la cara este (y 33-39) y la Calzada como tira de 12"x6" delante de ellas (medidas del mapa; asunciones).
- Participantes: Bien 110 modelos (11 Héroes; Defensores del Hornburg 27 dentro del torreón; Defensores de la Muralla 56 sobre la pasarela; Fuerza de Socorro de 27 aparte); Mal 125 + 5 Cargas (98 Guerreros = 85 + 10 de los 5 Equipos de Demolición + 3 de la tripulación de la Ballista, 21 Berserkers = 16 + 5, 5 Capitanes, Ballista de Asalto y 10 Escalas de 4 portadores) a ≤12" del borde este.
- Reglas: 5 objetivos (Théoden vivo, Muralla íntegra, Hornburg y Calzada por mayoría de modelos —empate: nadie—, Héroes de Helm's Deep más vivos que abatidos); gana quien tenga más al acabar (20 turnos, asunción: el libro deja la duración a los jugadores). Bomba de asedio a ≤3" del culvert: se retira la sección y los modelos encima sufren un impacto de F9 y daño por caída. Look to my Coming: al final del Movimiento del Bien del turno 10 entra la Fuerza de Socorro por el borde sur (mitad este) y puede Cargar. Ride Out: desde el turno 8, cada Héroe Bueno a ≤6" de las puertas que pudiera ir a caballo decide (popup) si monta.
- Límite honesto: una partida completa IA vs IA con ~250 modelos no cabe en tiempo razonable (la búsqueda de caminos del motor es O(n²·m) con cientos de peanas: ~10 s por Héroe montado); se verificó la arrancada (hasta el turno 9) y las reglas por sondas. Se probó una rejilla espacial y una poda elíptica en geom.js: sin mejora suficiente, revertidas.

## Fase 63 — Libro 15, lote 11: La Defensa de Edoras (The Defence of Edoras, [15-p47-48])
- Escenario edoras (scen15.js; oráculo 15p, ~40 comprobaciones propias; mutaciones detectadas salvo las equivalentes: las dos comprobaciones de bando de fightRr1 son redundantes entre sí y el 25% estricto no se distingue con 39 modelos): Muralla E-O en y=24 con abertura de 6" en el centro, Bien a ≤12" del borde norte (dentro de la ciudad), Mal a ≤12" del borde sur; hasta 4 escalas (decisión del Mal por autoaprendizaje, 4 portadores cada una).
- Reglas: Defend Edoras (hook fightRr1: el Bien repite las Heridas de 1 contra Malvados totalmente dentro de las murallas); fin al acabar el turno en que un bando queda al 25% o menos (40 y 39 modelos; ambos = empate); la montura sin jinete no cuenta como modelo.
- Asunciones: tablero 48x48 y casas de Rohan/atalaya omitidas (el libro no da medidas ni obligatoriedad); sin límite de turnos en el libro: 20 (empate); «totalmente dentro» = al norte de la Muralla tratada como línea; portadores de escalas: Hombres Salvajes y luego Dunlendings.
- Límite: la partida completa IA vs IA (Jinetes de Warg y búsqueda de caminos) no terminó en 15 minutos con el IA aleatorio; verificado por sondas y arranque.

## Fase 64 — Libro 15, lote 12: La Última Marcha de los Ents (Last March of the Ents, [15-p49-50])
- El texto coincide con el escenario del libro básico [02-p230-231] (Flechas ardientes, Derribarlos, Liberar el río, mapa y despliegue); solo cambia la lista de participantes. Se reutilizan SC/HOOK/DEPLOY de `ents` como `entsWar` y se añade el roster: Treebeard con Merry y Pippin (pasajeros reales vía assembleForce, nueva entrada en scenroster.js), Quickbeam, Beechbone y 3 Ents contra 4 Capitanes Orcos y 48 Orcos. Oráculo 15q (10 comprobaciones; las 5 mutaciones detectadas).
- Asunciones heredadas: radio de la presa 2" en el centro del borde oeste; golpes contra la presa aciertan automáticamente; sin límite de turnos (la partida queda sin resultado si ninguno cumple su objetivo).

## Fase 65 — Libro 15, lote 13: La retirada de los Uruk-hai (The Uruk-hai Retreat, [15-p51-52])
- Escenario urukRetreat (scen15.js; oráculo 15r, ~25 comprobaciones; mutaciones detectadas): 3 Ents a ≤6" del borde oeste; 2 Capitanes y 20 Guerreros Uruk-hai entran por el borde oeste al final del primer Movimiento Malvado (Refuerzos, sin Cargar); salen por el borde este; el Mal gana con 8 o más escapados, el Bien en cuanto ya no pueden llegar 8 o al acabar el turno 10. Restless Trees: en la Fase Final cada Uruk-hai a ≤2" de un árbol sufre un impacto de F4.
- Asunciones: tablero 48x48; 36 árboles de copa r=1,5 en rejilla de 8" con desplazamientos fijos (terreno difícil); «a ≤2" de un árbol» medido desde la copa; los Refuerzos ocupan el borde oeste de abajo arriba.
- Partidas IA aleatoria: terminan en 5-7 turnos (gana el Bien).

## Fase 66 — Libro 15, lote 14: Sendas de los Drúedain (Paths of the Drúadan, [15-p53-54])
- Escenario druadanWar (scen15.js; oráculo 15s, ~30 comprobaciones; mutaciones detectadas): mismas reglas que el escenario del libro básico [02-p232-233], pero con roster propio y con los fallos latentes del básico corregidos: el escenario básico no tenía hook exitEdges (los Rohirrim no podían salir) ni límite de turnos ni victoria final del Mal, y Fleetfoot/Woodland Creature no se retiraban al desmontar. Ahora: Rohirrim (16 modelos, todos montados) salen por el borde sur; ≥ la mitad = gana el Bien (empate si Théoden cayó); el Mal gana al acabar el turno 12 (asunción) o en cuanto no pueden salir la mitad; el Mal no se mueve el turno 1 (cannotMove); Fleetfoot y Woodland Creature solo mientras montan.
- Nuevas entradas en scenroster: Éomer con caballo acorazado y escudo, Éowyn con armadura, escudo y caballo, Gamling montado.
- Pendiente de corregir en el escenario básico `druadan` (libro 02): mismo hook exitEdges (se deja como está: el libro 15 lo sustituye).

## Fase 67 — Libro 15, lote 15: campaña «War in Rohan» [15-p56-59]
- `engine/campaign15.js`: 18 escenarios enlazados en orden (Westfold ardiendo → … → Uruk-hai Retreat), 34 bonus/penalizaciones (17 escenarios origen x 2 resultados). Uso: `S.campaign={kind:'rohan',results:{<n|id>:'good'|'evil'}}` (el `kind` distingue esta campaña de «Gondor at War»; `scenarios.js` instala una u otra). Empate o sin resultado: sin efecto.
- Efectos implementados en el motor/escenarios: Elfhelm ±1 (fords1), Caballería Buena después del Mal y Prioridad Malvada el turno 1 (fords2), entrada de Wargos con 2+ y Théoden con 1 Poder (wargAttack), Ents a ≤9" del este y Barbol con 1 Poder (entsWar), repetir un D6 / -1 al Lanzar de Gandalf (eomersReturn), repetición del D6 al derribar escalas por Aragorn/Legolas/Gimli (`fortress.pushDown`) y Aragorn con 1 Poder (raiseLadders), 30/40 abatidos (wallsHelms), Demoliciones a ≤6" y Legolas con 1 Poder (plantCharges), Destino 1 de los Héroes y Tumbados solo se levantan el turno 1 sin mover más (deepingWall; hooks nuevos `cannotStand`/`standEndsMove`), 8/12 fuera (retreatHornburg), puerta con 2 Heridas / Malos repiten 1 (causeway), Aragorn y Gimli repiten 1 / con 1 Poder (fallBackKeep), Combate Heroico gratis de Théoden una vez (hook nuevo `freeUsed`) y Prioridad automática una vez por partida (rideOut, eomersReturn), 10 Uruk-hai / Mal a ≤3" del oeste / árboles a F5 / Ents con 2 Heridas (urukRetreat).
- Minijuego Grishnákh: Merry y Pippin (Bien) o Grishnákh (Mal) descartan una carta y roban otra, una vez por partida (`minigame15a.create(seed,decider,opts)`; decisión `miniRedraw`, la IA descarta movimientos de ≤2").
- ASUNCIONES: cada bloque de efectos se lee bajo el nombre del escenario origen (el texto extraído trae el título antes de sus efectos); los efectos de «Last March of the Ents» y de «Éomer's Return» van al Uruk-hai Retreat; «Ents con 2 Heridas» afecta a Ents de cualquier nombre (Treebeard, Quickbeam, Beechbone); «Tumbados» = los Buenos que empiezan Tumbados (el escenario de la Muralla del libro base: Aragorn, Gimli, Haldir, Legolas y Guerreros de Rohan); el escenario del libro base de la Muralla no tiene PART: el oráculo usa una lista de prueba.
- Oráculo VII: batch15t (CAMP15-1..6 tabla reescrita independientemente + sondeos de comportamiento, minijuego incluido; 1767 comprobaciones, 0 violaciones). 21 mutaciones detectadas (3 supervivientes iniciales dieron los sondeos 5d, 7d y 9c).
- Pendiente: apéndice del libro 15, libros 16, 17 y 18; hechizos Canalizados; UI de campaña y minijuegos.

## Fase 68 — Libro 15, lote 16: apéndice (p122-131)
- Field of Celebrant [p124-125] (`celebrant`): 48"x48" (asunción), Anduin de 6" N-S con el vado (≤3" del centro) en Agua Poco Profunda y el resto en Agua Profunda; Gondor al oeste del río y a ≤6" del centro; Mal a ≤12" del borde este; los 19 Rohirrim (Eorl, 12 Jinetes, 6 Hijos de Eorl) apartados y entran por el borde norte al final del cuarto Movimiento del Bien (Refuerzos). Gana el Bien con el Mal al ≤25% al final de cualquier turno; el Mal gana al instante si cae Cirion («King of Men»); empate a los 15 turnos (asunción).
- Assault on Edoras [p126-127] (`assaultEdoras`): 48"x48"; Salón Dorado 10"x12" con puerta de 2" al sur (muros bloquean); las 4 casas son solo referencia de despliegue (sin muros: ver rendimiento); Bien en tres secciones a ≤3" del Salón y de las dos casas más al norte (asunción); Mal a ≤12" del borde sur. Death to the Forgoil! (Odio Rohan), Dunlending War Cry (una vez por partida, nuevo hook `fightStart` en game.js; +1 Herir a ≤12" vía `warCryTurn`), The Golden Hall (acción de escenario junto a la puerta; el modelo sale del tablero sin contar como abatido; 5 con un Héroe = victoria Malvada; empate si coincide con el 25%).
- Birth of Helm's Deep [p128-129] (`birthHelms`): calzada 12"x9" desde el borde oeste (Bien, Helm al frente), Mal en la mitad este; Helm: Combate Heroico gratis cada turno; el Mal gana si cae Helm; el Bien con el Mal al ≤25%.
- Helm's Guard [p130-131]: ya cubierto por `armybonus` (kingOfRohan: Combate Heroico gratis; Mighty Hero).
- Motor: `King of Men with heavy armour, shield and horse` (SPECIAL), opción `swapbow` (Khandish Warriors cambian el hacha por arco), «Khandish Chieftain on Chariot», `armies.normMissile` (nombres de proyectil sin distinguir mayúsculas: antes `bow` rompía `canShoot`).
- Oráculo VII: batch15u (1026 comprobaciones, 0 violaciones con NOGAME15=1). Partidas IA vs IA completas: Celebrant y Birth of Helm's Deep terminan; Assault on Edoras NO termina en 15 min (el cálculo de rutas con los muros del Salón Dorado es inviable; sin muros 1,8 s): limitación de rendimiento documentada, como Helm's Deep y Edoras.

## Fase 69 — Libro 16 «Defence of the North» (escenarios 1-9, pp.8-25)
- **Escenarios** (`engine/scen16.js`, lote 16a/16b del séptimo oráculo): Crossing of the River Carnen, The Hosts Clash, Plains of Erebor, Death of Brand, Dáin's Last Stand, Retreat to Erebor, Siege of Erebor, The Tide Turns, Gollum's Escape. Participantes comprobados contra el texto del libro (PAGES), despliegue, condiciones de victoria y cada regla especial.
- **Mecánicas nuevas del motor**: puntos por modelo (`ptsBase`+`ptsOpt`, para «puntos de modelos abatidos»); `bondForged`/`heirsKingdoms` como reglas de escenario (Combate Heroico gratis si el aliado estaría Atrapado); `easterlingDuelRr` (Héroes de los Easterlings); `freeMarch` (Marcha Heroica gratis, Fall Back!); `alwaysBroken` (fuerza Rota por regla de escenario); `banner` (rango de estandarte por escenario); `isBrokenT` exportado.
- **Equipo**: Black Dragons (Guerrero Easterling mejorado, Pelea 4 y Valor 4), Capitán Easterling montado, arco de Esgaroth, ballesta y mattock de los Enanos de las Colinas de Hierro («may swap shield for …») ya se aplican al armar el reparto.
- **Asunciones documentadas**: tablero 48"x48" salvo Siege of Erebor (24"x9", solo las almenas; 5 escalas repartidas por igual); límites de turnos que el libro no fija (15); «llegar a la orilla oeste» = base en la orilla oeste fuera del río; las mitades del Mal en Retreat to Erebor se reparten alternando.
- **Rendimiento**: la partida IA de Siege of Erebor tarda ~95 s (tablero minúsculo con ~70 modelos; `shortestPath0`), por eso solo se prueba con sondas, no con partida completa. Se añadió el atajo exacto «línea recta libre» a `shortestPath0`.
- **Mutaciones**: 16 sobre scen16 (umbrales 33%/10/35/75%, radios 3", puertas, tiradas repetidas, Rota, Gollum…); todas detectadas salvo una equivalente (33% vs 34% con 28 modelos).

## Fase 70 — Libro 16, escenarios 10-11 (An Uneasy Alliance, Attack on the Beornings)
- `engine/scen16.js`: `uneasyAlliance` (4 Nidos de 6" que solo son terreno difícil para el Mal —nuevo atributo `only` en rasgos `difficult`, respetado por `terrain.difficultExtra`, `game.inDifficult` y `warbeast`—; Arañas abatidas aparte y reentrada D6 5+ por un Nido, 2ª D6 1-3 elige el Mal / 4+ el Bien, en `turnStart` antes de la Prioridad; prueba de Valor de la Reina con ≤2 Heridas en la Fase Final sin Poder ni Voluntad, tercer fallo = gana el Mal; Reina muerta = empate inmediato; Bien gana con el Mal al 25%) y `attackBeornings` (Grimbeorn aparte; desde el turno 2 D6+turno ≥8 entra por el centro del borde elegido, ya en forma de oso; repite todas las heridas fallidas; 10 turnos, ≥4 Beornings, Grimbeorn muerto = empate).
- Asunciones: sin límite de turnos en Uneasy Alliance → 15 (empate); Nidos de exactamente 6" de diámetro; «Beornings» = los 12 Beornings (Grimbeorn aparte); con <4 Beornings el Mal gana al instante; sin hueco en el Nido la araña sigue aparte.
- Oráculo: `batch16c` (1054 comprobaciones, 0 violaciones, incluidas 2 partidas IA completas). Mutaciones: 15 detectadas; equivalentes: turno ≥1 vs ≥2 (1+6=7<8) y el radio de colocación en Nido libre.

## Fase 71 — Libro 16, escenarios 12-13 (Burning of Mirkwood, Battle under the Trees)
- `burningMirkwood`: 5 árboles grandes equidistantes (x=8,16,24,32,40, y=24; radio 1,5" asumido; terreno difícil); en cada Fase Final, cada Orco (no montura) en contacto de peana con un árbol, que no luchó/apoyó/disparó y no está Derribado, tira D6: 5+ lo destruye. Caída (D6: 1 elige el Mal, 2 S, 3 E, 4 O, 5 N, 6 elige el Bien): línea de 6" desde el centro; todo modelo bajo la línea sufre impacto F8 y queda Derribado; el árbol se retira. Mal gana con ≥3 destruidos, Bien con ≥3 en pie tras 10 turnos.
- `battleTrees`: Criatura del Bosque y Odio (Elfo) al Mal; Razgûsh +1 Combate trabado con un Elfo; los Elfos repiten 1 para Herir en la Fase de Lucha (`fightRr1`); 25% por bando, empate si ambos. Límite 15 turnos (asunción, empate). SPECIAL de roster para Thranduil con armadura pesada y espada élfica adicional.
- Oráculo `batch16d` (1056/0, incluye 2 partidas IA completas); normalización de guiones partidos en el texto del libro. Mutaciones: 20 detectadas.
- Pendiente de IA: el objetivo de talar árboles no lo dirige la IA genérica (autoaprendizaje futuro).

## Fase 72 — Libro 16, escenario 14 (Crossing of the Anduin)
- `crossingAnduin`: río de 6" de agua profunda con vado de 6" (reutiliza `carnenRiver`), Nadar con -1 adicional (nuevo hook `swimMod` en `terrain.swimTest`), Bien sin alejarse voluntariamente a >12" del borde oeste (`canEnter`) y obligado a intentar volver si empieza su Movimiento fuera (nuevo hook `mustMoveBack` en `game.moveOptions`: filtra a movimientos permitidos si existe alguno), el Mal sale por el oeste; gana el Mal con 10 salidas, el Bien cuando es imposible. Límite 15 turnos (asunción). Bosque «denso» de Lórien: solo decoración (el libro no da posiciones).
- SPECIAL de roster `Wood Elf Captain with Elf bow`. Oráculo `batch16e` (1044/0). Mutaciones: 9 detectadas.

## Fase 73 — Libro 16, escenarios 15-17 (Attack on Lórien, Trapped on both Sides, Final Assault on Lothlórien)
- `attackLorien`: árbol Mallorn como objetivo fuera de `S.models` (`S.mallornM`: D10, 10 Heridas, tronco 3", siempre Atrapado); nuevo hook `fightPhaseEnd` (al final de la Fase de Lucha): los Malvados en contacto de peana, sin estar/haber estado en Lucha, sin disparar y no Derribados luchan contra él (con apoyo de lanzas, Golpes resueltos por `strikeAttack`); poder Decay de Muzgúr y el Chamán Orco (4+, 6", Herida + Defensa -1) con punto de Voluntad gratuito por turno exclusivo de Decay (`m.decayWill`, parche en `magic.js`: `POW.Decay`, `targetsFor0`, `castOptions`, `cast0`). 10 turnos; el Mal gana al instante si cae.
- `trappedBoth` y `finalLorien`: noche (`S.darkNight`, visibilidad 12", +1 herir a los disparos, Moradores de las Cuevas exentos: mecánica ya existente), Dark Magics del Mal (`darkMagicsEvil`, `legionCastReroll`), Valor automático del Bien (`autoCourage`). `trappedBoth`: 12 turnos, gana quien tenga más modelos totalmente a ≤6" del centro; `finalLorien`: 25% por bando; Galadriel muerta = victoria inmediata del Mal; espejo marcado a 12" del centro del borde norte (marcador; sin regla propia). Límite 15 turnos en `finalLorien` (asunción).
- Roster: Galadriel con espejo, Celeborn con armadura/escudo/espada, Moria Goblins (arco de Goblin = arco Orco), Venom-back Spiders (Giant Spider mejorada), Warg Marauders.
- LIMITACIÓN: «habilidades especiales» no pueden elegir objetivos a >12" de noche solo está cubierto para disparos y Poderes (no hay un motor genérico de habilidades dirigidas).
- Oráculo `batch16f` (1081/0, con 3 partidas IA). Mutaciones: 18 detectadas.

## Fase 74 — Libro 16, escenario 18 (Fall of Dol Guldur)
- Siete ruinas (`S.dgRuins`, pseudo-modelos de 6" de diámetro, repartidas 3+4, ninguna a ≤6" del borde sur) creadas en el despliegue. El Mal: un Castellano en cada ruina (6 Castellanos para 7 ruinas: una ruina queda sin Castellano, asunción) y el resto repartido por igual (diferencia ≤1); el Bien a ≤6" del sur.
- Nuevo Poder `Break Stone` (magic.js, tipo de objetivo `ruin`): solo Galadriel, 4+, alcance 3" hasta el borde de la ruina; destruye la ruina al instante y todo modelo dentro o a ≤1" (de cualquier bando) sufre un impacto de Fuerza 8. Galadriel solo puede lanzar este Poder (setup). «Weary from War»: cada Héroe Bueno empieza con 1 punto de Poder menos.
- Victoria: Bien al instante con las 7 ruinas destruidas; Mal al instante si muere Galadriel. El libro no pone límite de turnos: tope de seguridad de 15 turnos con empate (asunción).
- Roster: «Castellans of Dol Guldur» (alias plural), opción «with Morgul Blade».
- LIMITACIONES: la IA genérica no persigue el objetivo (no se acerca a las ruinas para lanzar Break Stone): lo cubre el autoaprendizaje futuro; terreno de ruinas/escombros solo decorativo.
- Oráculo `batch16g` (1062/0, con 1 partida IA). Mutaciones: 15 detectadas; equivalente: el valor por defecto del alcance (`||3`), siempre se pasa el alcance del Poder.

## Fase 75 — Libro 16, campaña «Defence of the North» [16-p46-49] (`engine/campaign16.js`)
- 18 escenarios en tres campañas cortas (Batalla de Dale 1-8, Defensa de Mirkwood 9-13, Asalto a Lothlórien 14-18); 30 bonus/penalizaciones (15 pares): el ganador del escenario origen decide el bonus del destino. Uso: `S.campaign={kind:'north',results:{<n|id>:'good'|'evil'|'draw'}}`; composición con `campaign16.partFor` (Mal gana «Death of Brand»: 9 Enanos con lanza; Bien gana «Attack on the Beornings»: Grimbeorn).
- Reglas de empate de campaña: en la campaña de Mirkwood (9-13) un escenario empatado cuenta como ganado por quien ganó «The Tide Turns»; en la de Lothlórien (14-18), por quien ganó «Battle under the Trees» (`fixDraw`, aplicado en `scenarios.register`).
- Ganchos nuevos del motor: `fateRr` (repetir Destino fallido: Brand), `mightFree` (cada Poder gastado es gratis con 5+: Dáin), `courageRr` (repetir Valor: Emperador del Dragón), `castRr(S,m,pw)` (ahora con el Poder; solo Decay / solo Break Stone de Galadriel), `m.campHold` (Bard y Thorin no se mueven ese turno si fallan el Valor), `seNeed` (30/40 bajas en el Asedio), `campTie` (empate en el objetivo de Llanuras de Erebor con al menos uno de cada bando), `bmDirRr` (repetir la dirección de caída del árbol), `campEnd11` (el Bien puede acabar «Trapped on both Sides» en el turno 11), prioridad una vez por partida, y despliegue a 15" en Retirada a Erebor.
- ASUNCIONES: cada bloque de bonus está bajo el escenario ORIGEN; Grimbeorn entra por el borde que elija el Bien al inicio de su 4.ª Fase de Movimiento Buena (el libro no fija borde); un empate fuera de las reglas de empate no da bonus; las pruebas de Valor de Bard/Thorin siempre se tiran (sin Valor automático).
- Oráculo `batch16h` (1103/0, con 3 partidas IA con campaña). Mutaciones: 28 detectadas; equivalente: umbral del Destino (`th`, solo cambia con el Arkenstone, que Brand no lleva).

## Fase 76 — Libro 16, apéndice: «The High Pass» [16-p108-109] (`engine/scen16app.js`)
- Despliegue: el Mal a ≤12" del centro del borde oeste; Beorn tocando el centro del borde norte; Grimbeorn tocando el centro del borde sur; los 12 Beornings (8 con hacha a una mano y media, 4 con gran arco) a ≤12" del centro del borde este.
- Victoria: el Mal al instante con 12 o más escapados por el borde este; el Bien cuando ya no pueden escapar 12 (escapados + vivos < 12). El libro no pone límite de turnos: tope de seguridad de 15 turnos con empate (asunción).
- Niebla espesa (`S.fog`, `fogSees` en game.js): no se ve nada a más de 12" (ni disparo, ni carga, ni Poderes: tope de 12" en magic.js); a más de 6" hace falta un D6 de 4+, una tirada por tirador, objetivo, tipo de acción (disparar/cargar) y turno (equivale a que el jugador pruebe cada objetivo).
- Arreglos: el gran arco sustituye al arma cuerpo a cuerpo (queda daga) y solo los 4 Beornings indicados lo llevan; `optsOf` ya no parte «hand-and-a-half» por la «and» interior; nueva opción «Swap hand-and-a-half axe for great bow» del Beorning.
- Oráculo `batch16i` (1071/0, con 1 partida IA). Mutaciones de niebla: 12 detectadas (umbrales 6"/12", dado 4+, caché por tirador/objetivo/tipo/turno, tope de magia) tras añadir sondas de frontera.
- Pendiente del apéndice: Destruction of Dale, Battle for Dale, Battle of Five Armies.

## Fase 77 — Libro 16, apéndice: «Destruction of Dale» y «Battle for Dale» [16-p102-104]
- «Destruction of Dale» (`PART/DEPLOY` en scen16app.js; SC/HOOK ya existían desde [doc10-p134-135]): Girion con la Windlance (nuevo SPECIAL de roster: máquina pequeña de F10/D10/3 Heridas con Girion como única tripulación, en contacto de peana), 2 Capitanes, 30 Guerreros (9 escudo, 12 lanza y escudo, 9 arco de Esgaroth). Windlance sobre la torre del centro (snap exacto, nuevo campo `snap` en `deploy.js`), el resto a ≥6" de todo borde y de la Windlance; Smaug no se despliega (reserva) y llega al final de la 1.ª Fase de Movimiento del Mal (D6 1-3 elige el Bien, 4+ el Mal; la decisión ahora lleva `side`). Girion supera todo Valor y repite un D6 por turno; Smaug sin Escama Perdida. Victoria: Smaug muerto (Bien) o Hombres de Dale aniquilados (la máquina sola no cuenta, asunción); tope de 15 turnos con empate (asunción).
- FALLO CORREGIDO: `armWindlance` daba alcance 48" pero la Windlance sigue las reglas de máquina de asedio con Superior Construction [doc10-p49]: 48" [01-p115] + 12" [01-p120] = 60".
- «Battle for Dale» (SC/HOOK ya existían desde [doc10-p155-156], mismas reglas): se añaden `PART/DEPLOY`: Bard con armadura, Bain, Sigrid y Tilda (dos modelos), Percy, Hilda Bianca, Alfrid, Gandalf el Gris, Bilbo, Thranduil, Capitán de Mirkwood, 36 Milicia, 24 Elfos de Mirkwood vs 4 Capitanes de Gundabad, 48 Orcos de Gundabad y 4 Ogros. Despliegue: el Bien (menos los Elfos) con la base entera a ≤12" del norte; el Mal, mitad a ≤12" del sur y mitad entre 12" y 24". Cinco marcadores en (12,36), (36,36), (12,24), (24,24), (36,24) leídos del mapa; fin al quedar una fuerza en el 25% (cuenta a los Elfos apartados); gana quien capture más marcadores (más modelos a ≤3" de la peana; empate = nadie); si caen Thranduil y Bard, como mucho empate; The Elven Host al final de la 2.ª Fase de Movimiento del Bien por el centro del borde sur.
- FALLOS CORREGIDOS en el legado: (1) `noDubious` buscaba «Alfid» (errata): Alfrid sí podía usar Dubious Counsel (el test legado tenía la misma errata); (2) la reserva de Elfos buscaba «Mirkwood Elf» y no cogía «Mirkwood Elves» (plural del roster) ni «Mirkwood Captain»: ahora aparta a Thranduil, el Capitán y los 24 Elfos.
- ASUNCIONES: «los Elfos» = Thranduil, el Capitán de Mirkwood y los 24 Elfos (la hueste de Thranduil entra junta); tope de 15 turnos con el mismo recuento; las zonas de despliegue se cumplen con la base entera dentro (válido con cualquier lectura); mitad del Mal alternando por id.
- Roster: «Mirkwood Elf Captain», «Gundabad Orcs», «Sigrid & Tilda», «Girion, Lord of Dale with Windlance».
- Oráculo `batch16j` (1074/0) y `batch16k` (1076/0) con 1 partida IA cada uno. Mutaciones: 20 (Dale-Destruction) + 17 (Battle for Dale) detectadas (las de zonas de despliegue tras añadir sondas directas de frontera; solo el texto de un mensaje es equivalente).
- LIMITACIÓN: la IA genérica no mantiene a Girion junto a la Windlance (no la dispara): lo cubre el autoaprendizaje futuro; la lógica de la máquina se verifica con sondas directas.
- Pendiente del apéndice: Battle of Five Armies.

## Fase 78 — Libro 16, apéndice: «Battle of Five Armies» [16-p105-108]
- SC/HOOK legados (scenarios.js, [doc10-p152-155]) + nuevos `PART/DEPLOY` en scen16app.js: Compañía de Thorin (Thorin + 12 Campeones de Erebor), Colinas de Hierro (Dáin en jabalí, 2 Capitanes —uno con piqueta—, 36 Enanos 12/12/12, Carro), Thranduil en alce, 2 Capitanes y 36 Elfos 12/12/12, Beorn, Radagast en Gran Águila, Gwaihir y 4 Grandes Águilas; Azog con armadura pesada, maza de piedra y Torre de Señales, Bolg, 5 Capitanes Orcos, 2 Capitanes Goblin, 60 Orcos 30/30, 4 Trolls (2 maza, 2 guanteletes), Troll Bruto, 6 Ogros, 24 Berserkers, 24 Mercenarios Goblin, 6 Murciélagos y Troll Catapulta.
- Despliegue [16-p106]: Legión entre 12" y 36" del borde oeste; Colinas de Hierro en la mitad este a ≤12" del centro; Elfos entre 12" y 24" del borde este; Compañía a ≤6" de las puertas (72,24); Azog y la Torre en la esquina noroeste (el motor ya no la coloca solo). Zonas con la base entera dentro, verificadas con sondas directas de frontera.
- Refuerzos [16-p107]: Mal al final de su 5.ª Fase de Movimiento por el norte a <36" del oeste; Bien (Águilas) al final de su 7.ª. Beorn entra ahora como PASAJERO de un Gran Águila (no Gwaihir ni la de Radagast); sin transformarse mientras va montado, mueve y carga el turno que desmonta y se transforma en oso al desmontar (nuevos `paxCarrier/paxFreeMove/dismountBear`). Thranduil puede salir por el borde oeste (objetivo 3).
- FALLOS DE MOTOR CORREGIDOS: (1) elegir «Scythe Gauntlets» dejaba activos los efectos del «Crushing Club» (armas del Troll ahora exclusivas); (2) los jinetes de Fell Beast y Gran Águila no volaban 12" [01-p105]; (3) Radagast sobre Gran Águila no tenía montura (nuevo caso `greateagle`); (4) la partida contaba las cuatro partes de la Torre como miembros de la fuerza al final pero no al principio (el 25% quedaba descuadrado): ahora no cuentan, los 7 Lugartenientes sí y `S.start` se fija con ellos.
- ASUNCIONES: los 2 Capitanes Goblin llegan con los Mercenarios; posición de la Torre leída del mapa; tope 15 turnos.
- Oráculo `batch16l` (1085/0). Mutaciones: 20; detectadas 18; supervivientes equivalentes: `!x.passengers` (un solo Beorn) y el límite ≤/< del 25% (no hay frontera entera con 103/142 modelos).
- LIMITACIÓN: la IA genérica no persigue los objetivos (Torre, centro, salida de Thranduil); queda al autoaprendizaje.
- Pendiente: libros 17 y 18; hechizos canalizados.

## Fase 79 — Libro 17 «Quest of the Ringbearer» (`engine/scen17.js`), escenario 1: «Farmer Maggot's Crop» [17-p10-11]
- Nuevo archivo `scen17.js` (PART/SC/HOOK/DEPLOY) cableado en scenarios.js y deploy.js. Nuevos ganchos genéricos del motor: `onCharge(S,m,objetivo)`, `noSpecialStrike(S,m)`, `noTarget(S,m,n)` (disparo/piedras).
- Maggot (llega al final de la Fase de Movimiento del Bien, D6 3+, tocando su casa, sin cargar ese turno y actuando con normalidad), Grip/Fang/Wolf (Terror; una Herida → perrera, sin actuar hasta que Maggot la toque; alerta a Maggot), 4 Hobbits con 3 Heridas sin Poder/Voluntad/Destino (huyen con 3), Frodo sin Anillo, Fichas de Botín (Objeto Ligero: se ganan en el campo en la Fase Final si no se luchó ni disparó; se sueltan al cargar/ser cargado; solo se sueltan voluntariamente en contacto con el Alijo), 5 fichas en el Alijo = victoria inmediata del «Mal»; todos huyen = Bien.
- ASUNCIONES: posiciones de casa, perrera y campo leídas del mapa [17-p11]; campo con dos salidas de 2" (este y oeste); sin tope de turnos impreso: 15 y empate; los Hobbits sí pueden golpear a los perros (el libro solo prohíbe golpear a Maggot); la variante para cinco jugadores no se implementa.
- Oráculo `batch17a` (1080/0): 21 mutaciones detectadas (2 supervivientes iniciales cubiertos con sondas de zona y perfil base). `/tmp/full2.sh`: 2367/0.

### Fase 79 (cont.) — escenarios 2 y 3: «Short Cuts make Long Delays» [17-p13-14] y «Buckleberry Ferry» [17-p15-16]
- Short Cuts: seto N-S a 12" del oeste, bosque denso (copas leídas del mapa), 3 Espectros Centinelas sin Poder/Voluntad/Destino adicionales (perfil base) tocando el centro de los bordes N, S y O; Hobbits en contacto con el seto; Gildor tocando el centro del este; todos los Buenos con Acechar sin ser visto; Frodo con el Anillo (al ponérselo: alarma inmediata y cada Espectro mueve hasta 6" hacia él); «Perdidos en el bosque» (Valor de cada Hobbit al inicio de su movimiento hasta la alarma: si falla, lo mueve el Mal, reutilizando el control del Anillo); «Cry of the Nazgûl» (una vez por partida, tras la Prioridad, con la alarma dada: Valor −3 a los Buenos hasta fin de turno; decisión del Mal por autoaprendizaje). Gana el Bien si Frodo sale por el este o caen los tres Espectros; el Mal si Frodo cae.
- Buckleberry Ferry: Brandywine de agua profunda a 6" del este y 6" de ancho; Transbordador en el centro de la orilla oeste, que remar D6" (una vez por turno, con ≥1 modelo a bordo, rumbo elegido por el jugador; los de a bordo se mueven con él y no pueden moverse solos; el bote no sale del río); a bordo no se está «en el agua» (`onBoat`); los Nazgûl no entran ni cruzan el agua (`canEnter` recibe ahora el origen); Valor antes de la tirada de Nadar y, si falla, el modelo nada hacia la orilla más cercana el resto de su movimiento (`swimCourage/swimBank/forceSwim`). Gana el Bien solo si Frodo sale por el este.
- Cambios de motor: `onRingOn`, `canEnter(S,m,dest,from)`, `swimCourage/swimBank`, `m.onBoat` en `ignoresWater`, `swimPhaseT`. Compartidos: `ringAlarm`, `cryStart`, `cryMod`.
- ASUNCIONES: radio del transbordador 2"; tamaño de copas 1,5"; sin tope de turnos impreso (15, empate).
- Oráculo `batch17b` (1076/0, 19 mutaciones detectadas tras una sonda de 6" exactos) y `batch17c` (1088/0, 17 mutaciones detectadas tras sondas de frontera y de rumbo).

### Fase 80 — libro 17, escenario 4: «The Old Forest» [17-p17-18]
- Tablero de 2'x2' (24"). Participantes: Bien = Frodo, Sam, Merry y Pippin; Mal = «None. No, really!» (el oráculo lee el texto y comprueba que no hay lista del Mal). Los únicos modelos del Mal son los Árboles de «The Trees are Alive!» (perfil impreso 6" 2/5+ 3 3 1 1 2; sin Zona de Control).
- Despliegue: los Hobbits tocan el borde oeste «lo más cerca posible del centro» (y = 12 ± r, 12 ± 3r).
- Árboles vivos: al principio de cada turno el Mal tira un D6 = número máximo de Árboles que puede mover; cada Árbol elegido se mueve D6" (por autoaprendizaje/decisión `treeMove`); los demás no se mueven (`cannotMove`).
- Heridas del Árbol: no muere; por cada Herida retrocede 1" de su atacante (o del enemigo más cercano si no hay atacante identificado). Además retrocede como cualquier perdedor de un combate y «hace sitio» como cualquier modelo [01-p46-47].
- Inconsciente: la última Herida de un Hobbit lo deja Paralizado (y Tumbado) con 1 Herida; se recupera con la regla de Paralizar de siempre.
- Victoria: Bien si los cuatro Hobbits salen por el este en el mismo turno (se anota `exitTurn`); Mal si al final de cualquier turno los cuatro están inconscientes. Sin tope de turnos en el libro: empate a 15 (asunción).
- Motor: nueva bandera `noZoC` (sin Zona de Control de movimiento, pero sí traba en combate por contacto de peana).
- ASUNCIONES: 37 Árboles leídos del mapa (los solapados se descartan); peana de 50 mm; el retroceso por Herida es inmediato (no al final del combate); un Hobbit que sale antes que los demás hace imposible la victoria del Bien (lectura literal de «in the same turn»).
- Oráculo `batch17d` (1091/0): 24 mutaciones del escenario detectadas (tras sondas de escala del mapa y de `exitTurn`).

### Fase 81 — libro 17, escenario 5: «Fog on the Barrow-downs» [17-p19-20]
- Tablero 4'x4'. Participantes: Bien = 4 Hobbits, Tom Bombadil y Goldberry (estos dos fuera del tablero al inicio); Mal = 4 Barrow-wights.
- Túmulos: cuatro, a 12" de una esquina cada uno (mapa: (12,12), (36,12), (12,36), (36,36)); huella circular sólida asumida de 2,5" (16 lados que la circunscriben). Cada Barrow-wight se despliega tocando un Túmulo distinto; los Hobbits entre 12" y 24" del borde oeste (base entera, fuera de los Túmulos).
- Niebla: los Hobbits solo ven a 6" (carga: nuevo gancho `cannotSee`; disparo: `noTarget`). Antes de mover cada Hobbit: D6; con 1 lo mueve el Mal y sin poder hacerle cargar (nuevo gancho `beforeMove`; el Poder no influye).
- «Ho! Tom Bombadil!»: un Hobbit que ha visto a un Barrow-wight (≤6" con línea de visión) puede llamar (también trabado; una vez por Hobbit y turno; decisión `callTom`); 5+ y Tom entra por el oeste al comienzo de la PRÓXIMA Fase de Movimiento del Bien (punto elegido por el jugador); al entrar se levanta la niebla. Al final de cada turno desde que llega Tom, un 6 natural trae a Goldberry igual.
- Sacrificio: la última Herida de un Hobbit lo deja paralizado; un Barrow-wight que empieza su movimiento en contacto con un Túmulo y un Hobbit paralizado (también arrastrado) puede intentar sacrificarlo: 4+ y es baja. Puede arrastrarlo a velocidad normal (objeto ligero, el Hobbit pasa a «objeto» sin ser objetivo), lo suelta si lo cargan o muere, y si el Hobbit se recupera arrastrado, el Bien lo coloca a ≤1" (decisión `placeRecovered`).
- «The Barrow»: a ≤3" de un Túmulo el Barrow-wight tiene 1 punto de Voluntad por turno gratis (gancho `willFree` en `freeWillSrc`, comparte el límite 1/turno con la Dama de Lothlórien).
- Victoria: Bien con 3 Hobbits (Frodo incluido) fuera por el este; Mal con 2 sacrificados o Frodo sacrificado. Sin tope de turnos en el libro: empate a 15 (asunción).
- Oráculo `batch17e` (1139/0): 36 mutaciones detectadas (tras sondas de «solo los Barrow-wights» y de la carga sin visión).
- ASUNCIONES: huella de Túmulo; la llamada no cuesta movimiento; un intento de sacrificio por Barrow-wight y movimiento (al inicio de la Fase de Movimiento del Mal); el decorado del borde oeste (árboles, rocas) no tiene efecto de juego.

## Fase 82 — Libro 17, escenario 6 «Nazgûl in Bree» [17-p21-22]
- Reglas cubiertas (batch17f, 1119 comprobaciones / 0): reparto (Harry a 3" del centro del borde oeste; el resto dentro del Pony), salida del Pony por la puerta de 2" solo en la 1ª Fase de Movimiento del Bien, entrada de los 4 Espectros a caballo por la puerta en la 1ª del Mal (pueden cargar), sin Marcha Heroica para el Bien (`noMarch`), tirada de caza D6 por Espectro desde el turno 2 (1-3 Mal, 4+ Bien) hasta ser avistados, avistamiento (LOS a 12" tras mover ambos bandos; obstruida: 5+; Harry excluido), Lure of the Ring (−1 por Espectro a 12" tras el primero, +1 por amigo en contacto; si falla, Anillo puesto, avistados y cada Espectro puede perseguir), victoria (Frodo, Aragorn y 2 Hobbits más por el este / Frodo abatido), salidas.
- Correcciones del motor: los modelos salían del Pony al lado equivocado del umbral (`freeSpot` con predicado); Frodo dentro del Pony contaba como abatido.
- Mutación: 27 mutantes, 2 supervivientes cerrados con sondas (entrada de Espectros solo en el turno 1; Aragorn solo por el este).
- Asunciones: muro a x=12 según el texto (el mapa lo dibuja a ~18,6); huellas de casas leídas del mapa; tirada de caza/avistamiento por pareja; persecución opcional; límite de 15 turnos con empate. Limitación: la IA genérica no escolta objetivos.

## Fase 83 — Libro 17, escenario 7 «Weathertop» [17-p23-24]
- Reglas cubiertas (batch17g, 1125 comprobaciones / 0): tablero 2'x2' con Amon Sûl (Ø12") en el centro; Frodo en el centro y los Hobbits a su alrededor; Rey Brujo y 4 Espectros tocando el borde; Aragorn fuera del tablero; antorchas (Sam, Merry, Pippin, Aragorn); Aragorn llega desde el turno 2 al final de la Fase de Movimiento del Bien con 4+ (en contacto con el borde, no carga, el jugador elige el lado); Grito de los Nazgûl (una vez, −3 al Valor de los Buenos hasta fin de turno; si Aragorn no ha llegado, llega automáticamente el turno siguiente); Espectro (incl. Rey Brujo) que pierde el Duelo contra un modelo con antorcha en contacto retrocede D6" en línea recta y no recibe Golpes (motor: hook `retreatInstead`); antorcha arrojadiza de Aragorn (6", sin Herir, Prender fuego = golpe F9; una sola vez); victoria (Frodo abatido → Mal; los 5 Espectros abatidos → Bien).
- Motor: nuevo arma 'Flaming brand' (tables.js), hook `retreatInstead` en el retroceso del perdedor y rama `brand` en el disparo; alias de roster ", each with no additional…".
- Mutación: 33 mutantes + 2 reforzados con sondas; todos detectados salvo equivalentes.
- Asunciones: el libro no da alcance a la antorcha (se usa 6", el de las armas arrojadizas); sin terreno extra (los "montones de escombros, árboles y setos" son opcionales); Amon Sûl sin reglas de terreno; Aragorn llega fuera del círculo; límite de 15 turnos con empate; el Grito se decide al inicio de cada turno (decisión de la IA por autoaprendizaje).

## Fase 84 — Libro 17, escenario 8 «Flight to the Ford» [17-p25-26]
- Reglas cubiertas (batch17h, 1147 comprobaciones / 0): tablero 4'x4'; Bruinen de 6" de ancho a 6" del borde este (agua profunda) con el vado de 6" en el centro (terreno abierto; la Caballería a mitad de velocidad); Arwen sobre Asfaloth a 6" del borde oeste con Frodo de Pasajero; Rey Brujo + 4 Espectros a 6" del borde oeste y a >1" de Arwen; los otros 4 Espectros llegan después; Sam, Merry, Pippin y Aragorn entran por el borde oeste en el primer turno; Frodo/Sam/Aragorn sin Poder, Frodo sin Destino; Voluntad 3 (Espectros) y 5 (Rey Brujo); Arwen sin «Ira del Bruinen»; caballos exhaustos (D6+4" por turno; con un 6 se desploma tras mover y el jinete hace la prueba de Jinete Arrojado); llegada de Espectros desde el turno 2 (4+ entra por N/S sin pisar el Bruinen ni el este; un 1 = baja); Ira del Bruinen (tras pisar el río, D6 al inicio de cada turno siguiente, 4+; el Bien la suelta en cualquier momento de su Movimiento: todos los modelos del río, buenos y malos, son bajas; después el río es infranqueable y el vado terreno difícil); Protección de Imladris (orilla este = Fortificar el Espíritu aunque tengan 0 de Voluntad); victoria (nueve Espectros abatidos → Bien; Frodo abatido → Mal; ambos el mismo turno → empate).
- Motor: `thrownRiderT` exportado; terreno `cavOnly` (difícil solo para Caballería); hook `fortified` en la prueba de Resistir; alias de roster «Arwen Undómiel on Asfaloth» y «8 Ringwraiths on horse, each with…».
- Mutación: 41 mutantes; 5 supervivientes cerrados con sondas (borde este de la Protección, un 5 no desploma, puntos de entrada, zona de Arwen, Asfaloth); equivalentes: Merry ya tiene 0 de Poder.
- Asunciones: el vado cuenta como «en el río» para la Ira del Bruinen; los cuatro Espectros desplegados son fijos (indistinguibles); posición de los árboles aproximada desde el mapa; el caballo desplomado sigue las reglas del Jinete Arrojado (queda como montura separada); la Ira se ofrece al inicio de la Fase de Movimiento, tras cada acción y al final; sin variante de Glorfindel; la IA genérica no cruza el río.

## Fase 85 — Libro 17, escenario 9 «The Pass of Caradhras» (minijuego de cartas)
- `engine/minigame27.js`: 26 cartas (filas 6/7/7/6), Mal coloca carta, Bien mueve (Legolas 2), reveal con heridas (Hobbits 2, resto 3), enterrar por columna, 5 fuera = Bien, 5 enterrados = Mal, tope 40 turnos = empate (supuesto documentado).
- Oráculo batch17i: 1229 comprobaciones, 0 violaciones; mutación 8/8 detectados (1 superviviente cerrado: tope de turnos). Batería completa 2937/0.
- Supuestos: diagonales incluidas; salida solo desde la columna oriental (Legolas desde x=5); miembros pueden compartir carta.

## Fase 86 — Libro 17, escenario 10 «Wargs in the Night» [17-p29-30]
- `scen17.js`: despliegue (Bien a 3" del centro; Jefe Warg tocando el centro de un borde; 6 Wargs en cada borde N/E/O), Fearless para todo el Mal, «Never-ending Pack» (los Guerreros Warg abatidos antes del turno reentran al final de la Fase de Movimiento del Mal por el borde que elige el jugador con Prioridad, opcional, una elección por Warg), fin inmediato si la Prioridad se empata desde el turno 11 (`priorityDrawn` en `game.js`; `playTurn` corta tras la Prioridad), victoria del Mal con 5 bajas, Frodo muerto = empate como mucho.
- Oráculo batch17j: 1126 comprobaciones, 0 violaciones; mutación 19 (17 detectados, 1 equivalente [borde S cae en la rama O], 2 supervivientes cerrados con sondas). Batería completa 2997/0.
- Supuestos: Bill el Poni cuenta como miembro de la Compañía; sin tope de turnos en el libro (tope 30 = victoria del Bien); terreno libre («varied terrain») sin colocar; el Jefe Warg (Héroe) no reentra («Warrior models»).

## Fase 87 — Libro 17, escenario 11 «The Gates of Moria» [17-p31-32]
- `scen17.js`: tablero 2'x2'; estanque SO (aguas poco profundas, polígono leído del mapa); despliegue (Watcher a 6" de la esquina SO, Frodo tocando el estanque, Hobbits a 6" de Frodo fuera del estanque, resto tocando las puertas); Prioridad del Mal el turno 1; sin Poderes Mágicos ni Movimiento/Disparo Heroico del Bien el turno 1 (hooks `noMagic` en `magic.js`, `noHeroic(S,h,ph)` en `game.js`); tirada de estanque al empezar el Movimiento (1 Tumbado sin mover ni cargar, 2-5 terreno difícil vía `needFlag` en `terrain.js`, 6 normal; Legolas +1); Watcher sin Arrastrado a las Profundidades; «It won't Die!»: cada Herida (`afterWound` nuevo en `game.js`) lo hace retroceder D3" (dirección elegida por su controlador, `backAwayDir`), Heridas por Disparo en combate lo sacan del combate, la última Herida no se sufre (`finalWound`): retrocede D6"; salida solo por las puertas (`exitOk`).
- Victoria: cinco miembros fuera incluido Frodo → Bien; Frodo abatido o cinco modelos del Bien abatidos → Mal; el tope de turnos (30) = empate (asunción).
- Oráculo batch17k: 1160 comprobaciones, 0 violaciones; mutación 45 (equivalentes: `ph!=='fight'`, `_wInit` redundante con el borrado de «From the Deep», `afterWound` sin `wounds>0` pues `finalWound` ya retorna; el resto detectados o cerrados con sondas). Batería completa 3088/0.
- Supuestos: puertas de 8" de ancho en el centro del borde este; «6" away» de los Hobbits = como máximo 6"; árboles aproximados del mapa; Bill no participa.

## Fase 88 — Libro 17, escenario 12 «Balin's Tomb» (p.33-34)
- Tablero 2'x2', 10 turnos; Compañía a 6" del centro, Trasgos a 6" de la puerta; Trol de las Cavernas en reserva.
- Marea de Trasgos (solo Guerreros abatidos; trampillas 1+1, pozo 2, puerta sin límite; trampilla bloqueada con un modelo del Bien encima; opcional) y llegada del Trol en el turno 4 con avance a través de Trasgos amigos (`raOf` en el motor: impacto F3, baja si acaba encima).
- Victoria: Frodo abatido o 5 bajas del Bien → Mal; a los 10 turnos con ≥5 vivos y Frodo → Bien.
- Oráculo batch17l: 1128 comprobaciones, 0 violaciones; mutaciones cerradas; batería total 3148/0.
- Asunciones: pozo en (12,15) según el texto; tumba escalable; pilares como cuadrados de igual área; martillo del Trol = hand-and-a-half; Capitanes y Trol no reentran.

## Fase 89 — Libro 17, escenario 13 «Escape from Dwarrowdelf» (p.35)
- Tablero 3'x2' (36x24), 6 pasarelas de 2" leídas del mapa; el Bien en dos filas dentro de 6" del borde oeste; el Mal no despliega.
- Persecución de Trasgos (D6 de presupuesto; Capitán = 3, Trol = 5; D6 de borde: 1 oeste, 2-5 este, 6 pasarela sin Bien elegida por el Mal), Reino Inestable (caída = baja automática salvo quien escapa) y Marcas de Abismo en empates de Prioridad (1" de ancho, no sobre modelos ni a menos de 3"; un 1 al saltarlas = baja; nuevo flag `chasm` en `tryMove`).
- Victoria: 5 escapan por el este con Frodo → Bien; 5 bajas o Frodo abatido → Mal; tope de 30 turnos = empate (asunción, el libro no da tope).
- IA: nuevo rasgo `hazard` en `fMove` (destino mortal) para que el autoaprendizaje evite caer.
- Oráculo batch17m: 1152 comprobaciones, 0 violaciones; 18 mutaciones (3 supervivientes cerrados con sondas, 1 equivalente: rango Y de exitOk); batería total 0 violaciones.
- Asunciones: geometría de las pasarelas tomada del mapa (no a escala exacta); «no en juego» incluye abatidos y sin llegar; la Persecución no es opcional y llena el presupuesto; Marca en el centro de la franja.

## Fase 90 — Libro 17, escenario 14 «The Bridge of Khazad-dûm» (p.37-38)
- Tablero 4'x4'; abismo de 6" (x=36..42) infranqueable salvo por el puente de 2" (muros de colisión); Bien entre 6" y 12" del borde oeste y a 18" de N/S; Trasgos en dos mitades iguales a 12" de N y S sin pasar el abismo.
- El Balrog (peana de 60 mm) llega al final de la Fase de Movimiento del Mal con D6 ≤ turno por el centro del borde oeste. Explosión Hechicera de Gandalf sobre el puente (nuevo hook `magicTargets`/`castAtTarget` en `magic.js`): tabla D6 con modificador acumulativo, sin Might; destruido = baja de todos los modelos sobre el puente y cierre del abismo.
- Victoria: 5 escapan por las escaleras con Frodo + puente destruido → Bien; 5 escapan con el puente en pie, 5 bajas o Frodo abatido → Mal; sin tope en el libro: 30 turnos = empate (asunción).
- Oráculo batch17n: 1136 comprobaciones, 0 violaciones; 17 mutaciones (supervivientes cerrados con sondas; equivalentes: tirada +0 y la zona de despliegue de 14"); batería total 3286/0.
- Asunciones: escaleras = 6" meridionales del borde este; apertura de colisión de 2,4" para la peana del Balrog; Capitán en cada mitad; sin rocas ni pilares (el libro no da medidas).

## Fase 91 — Libro 17, escenario 15 «Lothlórien» (p.39-40)
- Tablero 4'x4'; río de 6" (x=6..12) con vado poco profundo de 4" en el centro (resto, agua profunda); Compañía a 6" de la orilla este, Trasgos al oeste; Wargos y Elfos aparte.
- Elfos ocultos: 6 marcadores a más de 6" entre sí en la mitad este (los coloca el Bien); al acercarse cualquier modelo a 12" del borde este, D6 → Haldir y 6 Elfos Silvanos a 6" del marcador, sin cargar ese turno. Wargos: al final de cada Fase de Movimiento del Mal entran D6 Wargos (Chieftain incluido) por el borde que elija el jugador con Prioridad, distinto por Warg y opcionales. Sin Marcha Heroica para el Bien (hook `noMarch`).
- Victoria: 4 de la Compañía con Frodo por el borde este → Bien; 4 bajas de la Compañía (no Elfos) o Frodo abatido → Mal; sin tope en el libro: 30 turnos = empate (asunción).
- Roster: nuevo «N X with Elf bow» y «Haldir with Elf bow» en `scenroster.js`; `btEnter` sirve a ambos bandos.
- Oráculo batch17o: 1137 comprobaciones, 0 violaciones; 21 mutaciones (todos los reales cerrados con sondas; equivalentes: radios de colocación sin aglomeración); batería total 3349/0.
- Asunciones: posiciones de árboles/rocas no modeladas; vado = agua poco profunda; «Warg models» incluye al Chieftain; las llegadas de Wargos cuentan como movimiento para activar a los Elfos.

## Fase 92 — Libro 17, escenario 16 «Aragorn's Stand» (p.41-42)
- Tablero 2'x4' (24x48); Trono de Amon Hen a 6" del centro del borde norte (obstáculo escalable); Frodo y Aragorn en contacto de peana con él; Lurtz y 12 Exploradores a 3" del borde norte; Capitán y otros 12 Exploradores aparte; capa élfica (Sigilo) para todo el Bien.
- Al rescate: al final de cada Fase de Movimiento del Bien, D6 + turno ≥ 10 → Legolas y Gimli entran por el borde que elija el Bien (opcional; una vez llegados, no se vuelve a tirar). Uruk-hai Exploradores: al final de cada Fase de Movimiento del Mal, D6 por cada Uruk-hai fuera del tablero (Capitán incluido; Guerreros abatidos vuelven; Lurtz y el Capitán abatidos no); 4+ → puede entrar por el borde que elija el jugador con Prioridad.
- Victoria: Frodo sale por el sur con Aragorn vivo → Bien; Frodo o Aragorn abatidos → Mal; sin tope en el libro: 30 turnos = empate (asunción).
- MOTOR (error real hallado por el oráculo): los refuerzos que entran con el centro en el borde podían moverse FUERA del tablero (`boardClamp` los trataba como «ya fuera»); corregido: recién llegados quedan sujetos al tablero. Afecta a todos los escenarios con refuerzos; batería total sin regresiones.
- Oráculo: la comparación de participantes ignora ahora la frase «All Good models have…»; batch17p: 1125 comprobaciones, 0 violaciones; 17 mutaciones (cerrados con sondas; equivalente: Frodo sale con Aragorn muerto, ya decidido antes por «Aragorn abatido»); batería total 3399/0.
- Asunciones: colina, árboles y arbustos no modelados; Trono 2"x3"; los Exploradores iniciales son los 12 primeros por id.

## Fase 93 — Libro 17, escenario 17 «Boromir's Redemption» (p.43-44)
- Tablero 4'x4'; Boromir en el centro, Merry y Pippin a ≤3" de él; todo el Mal (Capitán Uruk-hai con arma a dos manos + 18 Exploradores: 6 escudo, 6 arco, 6 sin equipo) a ≤3" del borde norte u oeste; Capa élfica para todo el Bien.
- Longitud aleatoria: desde el turno 11, empate de Prioridad = fin inmediato (en campaña se usaría la duración de Aragorn's Stand; la campaña no se juega por escenarios sueltos → no aplicada, documentado). Tope de 30 turnos (asunción).
- ¡Encontrad a los Medianos!: el Mal no puede disparar a un Hobbit (`noTarget`); un Hobbit que pierde su última Herida queda inconsciente (1 Herida, Paralizado, tumbado), no abatido; los Uruk-hai los tratan como Objetos Ligeros (opcional, solo inconscientes, en contacto de peana; los sueltan al ser cargados o abatidos; si el Hobbit se recupera se recoloca a ≤1").
- Victoria: los dos Hobbits sacados del tablero por cualquier borde (el portador sale con ellos) → Mal; solo uno → empate; en cualquier otro caso → Bien. Si no queda Mal en pie, se resuelve de inmediato.
- Oráculo: batch17q 1132 comprobaciones, 0 violaciones; 29 mutaciones (equivalentes: `noTarget` sin comprobar bando, ya que el Bien no apunta a sus Hobbits; `exitEdges` sin comprobar bando, ya que solo los Uruk-hai los llevan). Batería total 3452/0.
- Asunciones: bosque/arbustos/rocas no modelados; un Hobbit consciente no se puede recoger.

## Fase 94 — Libro 17, escenario 18 «Breaking of the Fellowship» (p.45-46)
- Tablero 4'x4'; Boromir a 6" del centro del borde oeste (semicírculo de 6"); Aragorn, Legolas y Gimli a 6" del borde este; Lurtz en el centro; Capitán y 9 Exploradores (3 de cada tipo) a 12" de Boromir; los otros 15 a 12" de Aragorn/Legolas/Gimli (a 12" de cualquiera de los tres, asunción); Capa élfica para todo el Bien.
- Last Stand: Boromir con 3 de Poder y 1 Herida (sin Destino); repite cualquier dado de Duelo (nuevo gancho `duelRrAny` en el motor: decisión opcional por dado, una vez cada uno) y de Herir (`woundReroll`).
- Shield Throw (mecánica nueva del motor, `sr['Shield Throw']`, válida también para la Legión Legendaria de Lurtz): una vez por partida, en la Fase de Disparo, en lugar de su arco, F4; todo modelo de tamaño Hombre o menor (peana ≤25 mm, sin caballería ni bestias de guerra) impactado queda Derribado automáticamente; Lurtz pierde el escudo pero su Defensa no baja (7 = 6 + escudo). Se consume al lanzarlo, acierte o no. ASUNCIÓN: el texto no da alcance; se usa 6" (el mínimo de las armas arrojadizas).
- Victoria: la partida dura hasta que una fuerza es aniquilada; si los Uruk-hai caen con ≥2 Héroes Buenos vivos gana el Bien; si quedan <2 Héroes Buenos el Bien ya no puede cumplirlo → Mal (se resuelve en el acto); tope de 30 turnos = empate (asunción).
- Oráculo: batch17r 1179 comprobaciones, 0 violaciones; 31 mutaciones cerradas (equivalentes: `!shieldThrown` redundante porque sin escudo no se puede volver a lanzar; `d.rr` en la repetición de Duelo, nada lo marca antes).
- MOTOR (error real hallado por las partidas del oráculo): `crawlDests` no comprobaba límites cuando hay tablero de escenario, así que un modelo Tumbado podía gatear fuera del tablero; corregido (probe RULE-BF-26). Batería total 3509/0.

## Fase 95 — Libro 17, escenario 19 «Ambush at Amon Hen» (p.47-48)
- Escenario nuevo `ambushAmonHen` con el despliegue exacto del libro 17 (prevalece sobre la versión antigua `amonHen` del libro de El Retorno del Rey, que usaba posiciones aproximadas): Asiento de la Vista (obstáculo ≈5,5"x3,5" medido del mapa, mitad este) con Aragorn y Frodo en contacto de peana; Legolas y Gimli a 6" de la esquina noreste; Boromir entre 6" y 12" de los botes (dos botes en el punto X del borde oeste); Merry y Pippin igual y a ≤1" entre sí y de Boromir; Capitán y 12 Exploradores (4 de cada tipo) a 6" del Asiento; Lurtz y los otros 12 entre 6" y 12" de Boromir; Sam al final a ≥12" de cualquier otro miembro.
- Reglas heredadas y ahora verificadas por el oráculo (la versión antigua no tenía ninguna sonda): Hobbit con su última Herida → 1 Herida e inconsciente (Paralizado), ahora también si ya lo estaba (el libro no dice que muera nunca); Objeto Pesado; captura saliendo por N/E/S, no por el oeste; revive al terminar un Bueno su movimiento en contacto (empieza Tumbado); Legiones de Isengard (4+ por Guerrero abatido, no por Héroes; entran por N/E/S con todas sus Heridas); Frodo gana tocando los botes; empate reclamable si hay dos Hobbits capturados.
- Oráculo: batch17s 1234 comprobaciones, 0 violaciones; mutaciones cerradas (equivalentes: los botes también se fijan en `setup`, la salida por el oeste solo la ofrece `moveOptions` a Frodo). Batería total 3570/0.
- Asunciones: tope de 30 turnos = empate; el reparto de Exploradores entre el Asiento y Lurtz es 4+4+4 por tipo; el árbol/follaje no se modela.

## Fase 96 — Escenario 20 «The Taming of Sméagol» (libro 17, p.49-50)
- Tablero 24x24; Frodo (Sting, Cota de mithril, Capa élfica) y Sam (Capa élfica) en el centro; Sméagol tocando el borde este (perfil Sméagol; asunción documentada).
- Hobbits dormidos (Tumbados, sin mover). D6 antes de que mueva Gollum: despiertan con 6 o si supera la distancia; atacar/contacto también los despierta.
- Última Herida de Gollum lo somete (no lo abate). Sting: cada Combate perdido contra Frodo → prueba de Valor; si falla, sometido.
- Victoria: sometido → Bien; Frodo muerto → Mal; sometido con Sam muerto → empate; tope de turnos = empate (asunción).
- batch17t (1304 comprobaciones), mutaciones cerradas (supervivientes equivalentes: onCharge sin comprobar bando de Gollum). Completo 3624/0.

## Fase 97 — Escenario 21 «The Dead Marshes» (libro 17, p.51-52)
- Tablero 48x48; 6 pantanos (elipses medidas del mapa, `S.marsh`), un Espectro en el centro de cada uno; Frodo, Sam y Sméagol tocando el centro del borde oeste; Nazgûl (0 Poder, 10 Voluntad, 0 Destino) tocando el centro del borde este. Hierbas, setos y rocas no modelados.
- Hunt the Ringbearer: todos los Malos Centinelas; nuevo `HOOK.alertOne` en `sentryAlarm` (game.js): quien ve a un Bueno queda alertado solo él, sin alarma general.
- Don't follow the Lights: nuevo hook `afterFellLight`; si el Espectro mueve a un Bueno DENTRO del pantano (asunción: «into» = entra desde fuera), D6; 1-2 cae (Tumbado, paralizado). Rescate: un amigo que acaba su Movimiento en contacto. Baja si sigue en el pantano en la Fase Final del turno siguiente.
- Call of the Ring: Frodo se pone el Anillo → el Nazgûl deja de ser Centinela.
- Victoria: Frodo sale por el este → Bien; Frodo muerto → Mal; límite de turnos = empate (asunción).
- batch17u (1378 comprobaciones), mutaciones cerradas (superviviente equivalente: el chequeo `paralysed` en la baja, redundante con `succumbed`). Completo 3691/0. Nota: la IA no suele cruzar el tablero (12/12 partidas empatadas); es calidad de IA, no de reglas.

## Fase 98 — Escenario 22 «Ambush at Ithilien» (libro 17, p.53-54) + Anborn, Mablung y Birdcalls
- Nueva versión `ambushIthilien17` (con Frodo, Sam, Sméagol, Anborn y Mablung; la del libro 14 `ambushIthilien` se mantiene). Tablero 48x48; Mûmakil tocando el borde oeste en y 26,4 / 21,3 (medido del mapa); resto de Malos a 6" de un Mûmak; mitad de Faramir (Faramir + 12 Rangers) con toda la peana a 6" del borde sur, el resto al norte. Los Haradrim no se despliegan en ninguna otra zona (el despliegue del libro 14 permitía «cualquier sitio»: no se toca).
- Unseen Hunters: disparo libre de cada Bueno antes de la primera Prioridad. **Fallo real corregido**: el gancho del libro 14 (`ambushIthilien`) llamaba a `S.freeShoot`, que no existe, y nunca disparaba; ahora usa `api.shootOne`. Acechar y repetir 1 para herir los 3 primeros turnos.
- Perfiles nuevos en `data/catalog.json`: Anborn (Lethal Aim, ya existente) y Mablung (Birdcalls); 6" 4/3+ 4 5 1 1 4 1 1 1 [17-p83-84].
- Birdcalls (nuevo, `armybonus.birdNear`, `los.js`, `shootTargets` con `{shoot:true}`): Mablung y los Rangers de Gondor (incl. héroes) a 6" ganan Acechar; sus objetivos no se benefician de Acechar al ser disparados por ellos (FAQ: pueden elegirlos a más de 6"). Siempre activa (asunción: sin coste de activación).
- Victoria: ambos Mûmakil abatidos → Bien; ambos salen por el este → Mal; uno y uno → empate.
- batch17v (1390 comprobaciones), mutaciones cerradas (equivalentes: exitEdges sin comprobar bando; `c===m` en birdNear). Completo 3751/0.

## Fase 99 — Libro 17, escenario 23 «Osgiliath» (`osgiliath17`)
- Tres edificios medidos del mapa; control = más modelos vivos con la peana entera dentro. Frodo (Anillo prohibido: baja si se lo pone), Nazgûl en reserva que llega al final del 3.er Movimiento Malvado por el borde O, chillido opcional una vez (−3 Valor al Bien hasta fin de turno), refuerzos de Guerreros (D6: 1-3 fuera, 4+ reentra tras su siguiente Movimiento; Héroes excluidos), Sméagol sin Acciones Heroicas.
- Oráculo batch17w: 1456 comprobaciones sin partidas; mutaciones cerradas (3 equivalentes: guardas redundantes). Full 3831/0.
- Asunciones: centro (12,12) con tolerancia 2,5"; fin de turnos sin escape = empate o Mal si controla más edificios.

## Fase 100 — Libro 17, escenario 24 «Sméagol's Treachery» (minijuego de cartas, `engine/minigame57.js`)
- Camino de 13 Corazones boca abajo, baraja de 39 (otras tres palas), 5 cartas por mano, tirada de salida sin empates; Sam a la izquierda y Gollum a la derecha, Frodo en la carta central. Intentar mover (carta jugada ≥ carta del Camino: se gira y se mueve, otra jugada; si es menor: vuelve boca abajo y termina el turno), descartar mano y robar cinco, robar con la mano vacía (ambos terminan el turno). Gana quien llegue a Frodo.
- Oráculo mini57: 25 comprobaciones + 200 partidas. Mutaciones: 26 de 26 detectadas. Full 3856/0.
- Asunciones: A=1 y K=13; la carta jugada siempre se descarta; «llegar a Frodo» = mover sobre la carta central (7 pasos cada uno); baraja agotada → se baraja el descarte; tope 400 turnos = empate.

## Fase 101 — Libro 17, escenario 25 «Shelob's Lair» (`shelobsLair`)
- Tablero 4'x4'; rocas infranqueables medidas del mapa (2 crestas, 2 riscos de esquina, 8 pilas). Frodo en el centro, Sam tocando el centro del borde oeste, Shelob tocando el centro del sur, Sméagol a ≥12" de todos y fuera de las rocas.
- Reglas: Sam supera todas las pruebas de Valor y causa Terror (Phial); Frodo no puede ponerse el Anillo (nuevo gancho `noRing` en `ring.js`); Shelob no gasta Voluntad en pruebas de Valor (gancho `noWillCourage` en `courageTest`); los Golpes de Sting hieren automáticamente a Shelob (gancho `strikeAutoWound` en `strikeAttack`); si cae Frodo, marcador de 25 mm que Sam recoge al moverse a contacto de peana (empuña Sting, +1 Fuerza). Gana el Bien si Shelob es abatida o huye (Instinto de Supervivencia la retira); el Mal si caen los dos Hobbits.
- Oráculo batch17x: 1542 comprobaciones; mutaciones cerradas (3 equivalentes: Sméagol sin Voluntad, Sting sin comprobar bando, guarda redundante). Full 3925/0.
- Asunciones: peana de 25 mm para Shelob (el libro no la da); empate al límite de turnos; la IA actual casi no combate en este escenario (empates), no es un fallo de reglas.

## Fase 102 — Cirith Ungol (escenario 26, libro 17 p.61-62)
- `cirithUngol`: Shagrat + 15 Uruk-hai de Mordor (Bien) contra Gorbag + 24 Orcos (Mal); Sam como modelo extra controlado por quien tenga la Prioridad. Tablero 24" x 24".
- Motor: gancho nuevo `restrictMove` (movimiento obligado de Sam: todo su Movimiento, siempre más cerca de Frodo, sin acabar en la Zona de Control de los suyos); puertas y trampillas como opciones `scenarioAct`; Cota de mithril como Objeto Ligero que Sam nunca lleva; fin al acabar el turno siguiente a que Sam entre en la torre o al morir Sam; gana quien posea la Cota.
- Oráculo batch17y (1581 comprobaciones). Mutaciones: todas detectadas o cerradas con sondas; ninguna equivalente salvo el signo del margen de ZC (cubierto por RULE-CU-5b).
- Asunciones documentadas: muralla interior modelada a nivel de suelo con bordes escalables y huecos de escalera; puerta del recinto como hueco en la esquina SO; despliegue alternado no soportado (el Mal se coloca primero, se alternan en orden); si Sam no tiene destino legal se queda; Sam cuenta en el bando Bien en el listado (el libro lo lista entre los extras del Mal) pero no para la Fuerza Rota; límite de turnos = posesión de la Cota.
- Completo: 3964 comprobaciones / 0 violaciones.

## Fase 103 — Plateau of Gorgoroth (escenario 27, libro 17 p.63-64)
- `plateauGorgoroth`: Frodo y Sam (armadura orca: Defensa +1) tocando el centro del borde oeste; el Mal (Capit\u00e1n con escudo, Capataz, 24 Orcos) a 6" del centro del borde sur. Tablero 24" x 24", 10 turnos.
- Reglas: Frodo no se pone el Anillo; los Hobbits atraviesan enemigos (sin acabar en contacto de peana) hasta ser descubiertos; los Orcos no cargan y mueven al menos 2" al norte, y escapan al tocar el borde norte; el Capataz puede detener la marcha una vez por partida tras la Prioridad (ning\u00fan modelo Malvado se mueve ese turno); en la Fase Final, si un Hobbit est\u00e1 a 6" o menos de un enemigo se tira un D6 (6 = descubiertos); cargar o Lanzar Piedras contra un enemigo los descubre al instante. Gana el Bien si Frodo sale por el este y el Mal si Frodo muere.
- Motor: ganchos nuevos `moveThroughEnemy` (atravesar enemigos «como si no estuvieran», tambi\u00e9n sin su Zona de Control) y `onShoot`. La carga se detecta en `afterAction` (el gancho `onCharge` se dispara tambi\u00e9n al simular cargas al listar opciones).
- Or\u00e1culo batch17z (1625 comprobaciones); mutaciones: 22 probadas, todas detectadas o cerradas con sondas.
- Asunciones: pasados 10 turnos sin resultado = empate (el libro no lo dice); \u00abal menos 2" hacia el norte\u00bb se mide como avance neto en el eje norte; la pausa del Capataz se decide al comienzo del Movimiento del Mal; Defensa +1 acumulada a la del perfil.
- Completo: 4009 comprobaciones / 0 violaciones (una ejecuci\u00f3n aislada mostr\u00f3 una violaci\u00f3n esporádica en una partida de Dead Marshes, no reproducible en dos repeticiones; sin relaci\u00f3n con este escenario).

## Fase 104 — The End of all Things (escenario 28, libro 17 p.65-67)
- `endAllThings`: dos campos en un solo espacio de coordenadas (Puerta Negra 48"x48" en x 0..48 con muro infranqueable al este; Grieta del Destino 24"x24" desplazada 100" al este, con ladera de lava, puerta de la montaña, pasarela y precipicio medidos del mapa). Frodo y Sam en la esquina SO de la Grieta; 57 modelos del Bien a 6" del centro de la Puerta; 55 del Mal (sin Gollum) a 6" o más del Bien.
- Reglas: Poder del Anillo antes de la Prioridad (Agotamiento 3+: prueba de Valor por pulgada, el fallo deja a Frodo Tumbado, Sam puede llevarlo como Objeto Pesado; Corrupci\u00f3n 4+: D6 contra su Valor, si iguala o supera Valor -1, a 0 gana el Mal; Atracci\u00f3n 5+: Gollum a contacto del Portador, combate y se esconde al acabar el turno, no se repite si muere); combate de voluntades en el precipicio (tres victorias seguidas, empates repetidos, Poder de Frodo); Bast\u00f3n de Gandalf anulado; Jefe Troll Impert\u00e9rrito +1 Poder/Voluntad/Destino; Mantened vuestra posici\u00f3n (12" del centro); Hordas incesantes (los Orcos de Mordor muertos vuelven por la Puerta Negra al final del Movimiento del Mal).
- Motor: sin cambios de reglas; `geom.shortestPath0` poda por caja envolvente (mismo resultado, m\u00e1s r\u00e1pido).
- Oráculo batch17aa (1688 comprobaciones); 34 mutaciones, todas detectadas o cerradas con sondas (equivalente: `g>=2` en el cierre del combate, imposible por la regla de racha).
- Asunciones: el precipicio es el extremo de la pasarela; el combate de voluntades se resuelve entero al tocar Frodo el precipicio por s\u00ed mismo; el Capit\u00e1n Orco de Mordor cuenta como \u00abMordor Orc\u00bb y al volver restaura Heridas, Poder, Voluntad y Destino y deja de contar como baja; la entrada por la Puerta Negra es por cualquier punto del borde este; si Gollum aparece con Frodo en brazos, Sam lo suelta; sin tope de turnos el libro: empate al l\u00edmite (40).
- Rendimiento: con 115 modelos, una partida IA completa es muy lenta (los caminos en multitudes dominan el tiempo); este escenario se audita con sondas y no con partidas IA completas. Pendiente: acelerar `legalCharges`.
- Completo: 4071 comprobaciones / 0 violaciones.

## Fase 105 — Campaña «The Journey of the Ringbearer» (libro 17 p.68-76)
- `engine/campaign17.js` (`kind:'journey'`): orden de los 27 escenarios (con «Ambush at Amon Hen» como alternativa a los tres anteriores), tabla de 54 bonos del ganador de cada escenario para el siguiente (`T`), `fxFor`/`has`/`partFor`/`install`, tabla de heridas de campa\u00f1a (`injury`: 1 muerto, 2-3 herido, 4+ recuperado, +1 si gan\u00f3 el Bien, el Poder restante puede alterar la tirada) y Recuperar Fuerzas (`recover`: Valiente Compa\u00f1ero D6, Compa\u00f1ero de Aventuras D3, Tonto de un Took, repetici\u00f3n si sobrevivi\u00f3, puntos de descanso Crickhollow/Tom Bombadil/Rivendell/Lothl\u00f3rien/Ithilien).
- Cableado: `scenarios.js setup()` y `audit/scen_play.js` despachan `kind:'journey'`; `scen17.js` lee los bonos con `CX(S,clave)`.
- Efectos de despliegue (envoltorio sobre `DEPLOY`): Gildor a 3", Hobbits junto al seto (lado oeste), Hobbits 6"-15", a 3" del centro del borde oeste, el resto del Bien a 3" de las puertas de Moria, Frodo/Sam/Sm\u00e9agol a 6" (Dead Marshes), Espectro a 6" del borde este, Sam a 6" (Shelob). Efectos de tirada: Tom 4+, sacrificio 3+, repetici\u00f3n del primer Lure, Aragorn 3+/5+, Rey Brujo 4 de Voluntad, repetici\u00f3n del D6 del caballo, Balrog -1, repetici\u00f3n/forzado del D6 de los Elfos, Legolas y Gimli \u00b11, Boromir 2 Heridas/2 Poder, escudo de Boromir (elecci\u00f3n del jugador), Gollum ignora el primer 6, descubrimiento 5+, Agotamiento 2+, refuerzos de Osgiliath 3+ (cada bando el suyo), Prioridad autom\u00e1tica una vez (sin Movimiento Heroico del Bien), sin Marcas de Abismo cuatro turnos / Marca del Mal a \u22656", Mûmak con movimiento libre, Sam/Gollum primer turno, Frodo ignora la primera Herida / 6 ignora Herida, carta enterrada en la columna oeste (minijuegos 27 y 57 con `applyCampaign`/`opts.first`).
- Motor: hooks nuevos `woundReroll(S,wm,tgt)`, `shootHitRr`, `shootWoundRrC`.
- Or\u00e1culo batch17ab (2020 comprobaciones): 54 bonos \u00d7 3 (ganador, perdedor, empate), tabla de heridas, recuperaci\u00f3n, zonas de despliegue con l\u00edmites, cada tirada en el borde, minijuegos. 45 mutaciones, todas detectadas o cerradas con sondas.
- Asunciones: el bloque de bonus est\u00e1 bajo el escenario origen; un empate no da bonus; Amon Hen sustituye a Aragorn's Stand + Boromir's Redemption + Breaking of the Fellowship; la carta enterrada de Caradhras no sale de la mano y marca la columna oeste como enterrada; el Poder restante de un Héroe abatido sube/baja la tirada de heridas 1 por punto (el libro dice solo «alter the result»); Heroic Move del Bien prohibido = solo el Movimiento Heroico.
- Pendiente: men\u00fa de campa\u00f1a en la interfaz (ninguna de las campa\u00f1as 14-17 tiene todav\u00eda), arrastre de H\u00e9roes entre partidas en la UI.
- Completo: 4404 comprobaciones / 0 violaciones.

## Fase 106 — Libro 17 «Armies» (p.76-91): Wanderers in the Wild, Fellowship
- Barliman Butterbur: At Your Service (contacto de peana con Héroe amigo herido, gasta 1 Voluntad, 4+ Fellowship / 5+ resto, recupera 1 Herida sin superar las iniciales), Second Breakfast y Official Meals (estandarte a 3"), Bill the Pony a 10 pts en su banda (25 en otro caso).
- Harry Goatleaf: Gatekeeper (Voluntad, Infante enemigo a 6" con LOS, 3+ con Poder opcional, no mueve ese turno), Lantern sin consumidor (sin mecánica de noche); Héroe Menor como Bueno, Héroe de Fortaleza como Malo (Sharkey's Rogues).
- wanderersLevel: aliados históricos/convenientes/imposibles por perfil (Barliman, Harry, Tom, Goldberry, Múrin).
- Batch17ac: 2084 comprobaciones del batch + completo 4468 / 0 violaciones.
- Pendiente: mutaciones de 17ac; Legendary Legions (92-105), Fantasy Fellowship, Weathertop, libro 18.

## Fase 107 — Libro 17 Legendary Legions (Breaking of the Fellowship, Rangers of Ithilien, Lurtz's Scouts, Depths of Moria, The Black Riders, Cirith Ungol)
- Datos: `data/legions.jsonl` pasa a 26 legiones (Rangers sustituida por la versión del libro 17, con Anborn y Mablung; 5 nuevas).
- Motor: Dones de Galadriel (Breaking), Vínculo de la Comunidad, Lurtz (Mv 8, A Worthy Foe, Shield Throw), Balrog (Dominion, sombra, llama), tambores de Moria, Black Riders (Terror in the Night, Will of Sauron, Hunt for the Ringbearer, Inmovilizar/Transfix canalizado), Cirith Ungol (Animosity, Rivals for Power, Shelob Sweeter/Always Hungry/feed).
- Oráculo: batch17ad (~2227 comprobaciones, 0 violaciones), con sondas de frontera a 3" y 6".
- Mutación: 26/26 detectadas (4 supervivientes iniciales cerrados con sondas de frontera).
- Excepción documentada en third_oracle: Mv 8 de Lurtz's Scouts. test/legions.test.js ajustado a 26 legiones.
- Sin verificar: inclusión obligatoria (Shagrat+Gorbag) y la Linterna de Harry sin consumidor.

## Fase 108 — Libro 17 Fantasy Fellowship (p.106-121)
- Módulo nuevo `engine/fantasy.js` (enganchado en `scenarios.setup` con `S.campaign.kind==='fantasy'`): `validate`, `newCampaign`, `participants`, `bonuses`, `install`, `afterGame`, `profileFor`, `captainFor`.
- Selección: Portador (Frodo / Bilbo Thorin's Company / Bilbo Shire / Sméagol), Compañero (Hobbit, no Viajeros; con Bilbo de Thorin's Company, un miembro de Thorin's Company de <60 pts), Merry/Pippin ≤50 pts con equipo, Gandalf sustituido solo por la lista de Magos (Gríma solo con Saruman), 750 pts máx., solo Bien, sin monturas, Infantry, Regla de Uno, prohibidos (Tom Bombadil, Goldberry, Gandalf el Blanco, Galadriel Lady of Light), parejas = dos plazas. El ejemplo del libro suma exactamente 750.
- Campaña: 23 escenarios en orden, participantes y 8 puntos de descanso contrastados con el texto impreso (p.113-116). Tabla de heridas (1 muerto, 2-3 herido, 4+ recuperado; +1 si gana el Bien; Poder restante altera la tirada; Portador muerto = fin), Valiente Compañero D6, Compañero de Aventuras D3, Tonto de Took, repetición de tirada solo para quien sobrevivió.
- Bonus de campaña: Rivendell (Sting + Cota / Sméagol +1 Poder y Destino), Lothlórien (capas + regalos por plaza), armadura de los Tres Cazadores en Helm's Deep, armadura de Merry y Pippin desde el escenario 18, Cirith Ungol (Frodo pierde Sting, Cota y Redoma; Sam lleva Sting), Black Gate (Aragorn, King Elessar o Andúril), Gandalf (cae en el Puente, vuelve restaurado en Éomer's Return con +1 Casting hasta 2+ y +1 Ataque hasta 2; Gandalf the Grey → Gandalf the White; Galadriel → Lady of Light), Boromir condenado tras Amon Hen, Sorcerous Blast en el Puente, montura en Éomer's Return, pasajero de Éowyn en Charge of the Rohirrim, solo el Portador elegido lleva el Anillo.
- Oráculo: batch17ae + batch17af (2.463 comprobaciones, 0 violaciones). Mutaciones: detectadas todas salvo 5 equivalentes (límite 751 pts sin combinación posible en los datos; `<=60` sin miembro de 60 pts; `n<=13` sin armadura definida en Éomer's Return; topes Casting 2+/Ataques 2 protegidos por una guarda previa).
- ASUNCIONES: «Battle of Helm's Deep» = los dos escenarios de Helm's Deep; la Redoma es la «Light of Earendil»; Gríma ocupa una plaza 6-9; en una pareja, cada modelo representa una de las dos plazas (Legolas/Gimli).
- Sin verificar: elegir las partidas jugadas de los escenarios de otros libros con participantes sustituidos por Capitanes dentro del motor (solo se devuelve el Capitán adecuado); falta el menú de UI de Fantasy Fellowship.

## Fase 109 — Weathertop Masterclass (sin reglas) y libros 18-20 (Drawn Combat: probabilidades exactas)
- Libro 17 p.122-128 (Weathertop Masterclass) es una guía de pintura sin reglas: comprobado en el oráculo (`D17-WEATHERTOP-NORULES`).
- Libros 18/19/20 son hojas de probabilidades (Drawn Combat); 19 es copia del 18 y 20 la versión italiana. Se usan como oráculo matemático exacto, sin reutilizar código del motor:
  - Duelo: probabilidad exacta de ganar con 1-3 dados contra 1-3 dados (mayor Fuerza de Combate gana empates, empate de Combate se resuelve con D6 ≥4 Bien); enumeración completa de dados contra `duelRoll`, simetría y antisimetría, valores impresos legibles (39.0, 47.2, 35.2, 40.3, 31.5 %).
  - Herir: las 100 parejas Fuerza/Defensa, objetivos compuestos (6/4…) y al menos una Herida con 1-4 Ataques = 1-(1-p)^n; valores impresos 33.3 / 55.6 %.
  - Valor: Valor 1-7 enumerando 36 resultados de 2D6 contra `courageTest` (27.8 … 97.2 %).
- Motor: Cirith Ungol ahora valida la inclusión obligatoria de Shagrat y Gorbag y que Shagrat sea el líder [17-p106]; sondas `LL-CU-6a..d`.
- Linterna de Harry [17-p88]: verificada en el oráculo (`LL-LAN-1..3`): su pasiva no anula reglas que impiden ver (Stalk Unseen en Bree, Niebla); no existe otro escenario con visibilidad limitada por oscuridad que la use, así que no hay consumidor adicional que implementar.
- Mutaciones: umbral de Valor 10→9 y eliminación de la comprobación de Gorbag, ambas detectadas.
- Sin verificar: Captain sustituido dentro de escenarios de otros libros; menú de interfaz de campañas 14-17 y Fantasy Fellowship.

## Fase 110 — Hechizos Canalizados [01-p98-101] dentro del oráculo (sixth_oracle)
- Releído el texto de Protection of the Valar (todos los amigos a 3"), Panic Steed (también los Jinetes enemigos a 3" del objetivo), Chill Soul (+6" de alcance), Instill Fear (3D6 descartando el más alto), Sorcerous Blast (F6 al objetivo, F4 a los demás), Nature's Wrath (impacto F2 tras caer Tumbado) y Fortify Spirit (+1 al dado más alto): el motor coincide con el texto.
- Mutaciones que sobrevivían (F6/F4 del Sorcerous Blast Canalizado y la frontera de 3" de Panic Steed) cerradas con sondas nuevas `POW-BLAST-S6`, `POW-BLAST-S4` y `POW-PANIC-EDGE` (a ±0.05" del límite). Las 4 mutaciones se detectan; Chill Soul +6" y Protection 3" ya se detectaban.

## Fase 111 — Partidas completas IA vs IA de todos los escenarios de los libros 13-17
- La pasada normal (`full2.sh`) usa `NOGAME15=1` y salta las partidas completas por tiempo. Se ejecutó el oráculo sin esa variable (`NOMUTGAME=1 node audit/seventh_oracle.js`, ~1 h): todas las partidas IA vs IA terminan y se evalúan; resultado «comprobaciones 4826 violaciones 0».
- Aviso: una pasada con dos oráculos concurrentes dio una línea espuria `RULE-OF-8-3` (no se reproduce: 2 pasadas completas y 6 de batch17d limpias). No lanzar dos oráculos a la vez.

## Fase 112 — Capitanes sustituidos [17-p113] y menú de escenarios/campañas (libros 14-17 + Fantasy Fellowship)
- Motor: si un escenario lista un Héroe que está en tu Comunidad Fantasy y no es uno de los sustituidos por ella, se reemplaza por el Capitán adecuado (Éomer → Captain of Rohan, Faramir → Captain of Minas Tirith…), en la misma posición, con el mismo montado y con aviso (popup) ANTES de sustituir. No se sustituyen héroes muertos ni ausentes (`fantasy.substituteCaptains`, sondas `FF-CAPS-0..8`).
- Motor: faltaban los PARTICIPANTS de «La Muralla del Abismo es Rota» [02-p229] (28 Buenos, 31 Malos; el Capitán Uruk-hai ya lleva armadura pesada de serie, así que «heavy armour & shield» = con escudo). Sin ellos no se podía jugar desde el menú ni en la campaña de Rohan/Fantasy. Sondas `UI-DW-1/2`.
- Interfaz: nueva pantalla «Escenarios y campañas» (escenario suelto, campañas 14, 15, 16, 17 y Fantasy Fellowship con selector de Comunidad). Los minijuegos de campaña los resuelve la IA contra la IA (`engine/miniauto.js`, con las bonificaciones de campaña) y se anuncian con popup. La lista libre solo ofrece escenarios con participantes impresos (112).
- Arreglo: con jugador humano nulo, un Pending lanzado en la preparación (p. ej. `wargChoice`) rompía la construcción de `wargAttack` y `fallBackKeep` (side nulo = humano nulo). Corregido en `ui/runner.js`; sondas `UI-BUILD`, `UI-WIRE-3`.
- Oráculo: batch17ah (`UI-ORD-*`, `UI-FAN-ORD`, `UI-FAN-PART`, `UI-BUILD`, `UI-MINI-1/2`, `UI-WIRE-1..3`): todo escenario de las campañas y de la Fantasy tiene participantes o es minijuego; los 112 se construyen y despliegan; minijuegos válidos y deterministas; cableado de la interfaz. Total del oráculo rápido 2550/0.
- Mutaciones detectadas: quitar `hs&&` (UI-BUILD, UI-WIRE-3), 7 Berserkers en vez de 8 (UI-DW-1/2), lista libre sin filtro PART (UI-WIRE-2), más las de Capitanes (FF-CAPS-3/5/8).
- Límites registrados en el oráculo: los minijuegos de campaña son IA vs IA (sin interfaz humana); la campaña del Viaje (17) guarda solo resultados; la Comunidad de la Comarca no tiene Capitán propio (usa Captain of Minas Tirith); 18 ids de `SC` sin participantes impresos (stubs de hooks) no se ofrecen en el menú.

## Fase 113 — Los cuatro límites cerrados (escenarios sin participantes, Capitán genérico, estado del Viaje, minijuegos con humano)

- **18 escenarios con participantes impresos** (`engine/scenold.js`): lastAlliance, khazadDum, arnor, amonHen, ithilien, ents, druadan, blackShips, bywater [02-p218-239]; azanulbizar, roastMutton, huntingParty, goblinTown, fryingPan, fliesSpiders, fireWater, necromancerFall [10-p136-152]; pelennor [02-p236] con fuerzas etiquetadas (Minas Tirith, Rohan, Compañía Gris, Mordor, Easterling, Khand, Harad), 4 puntos de salida y Merry de pasajero de Éowyn. Ya se ofrecen los 130 escenarios en el menú; todos se construyen (UI-BUILD) y los recuentos de modelos por bando coinciden con las listas impresas (OLD-CNT-*).
- **Fallo real corregido**: La caída del Nigromante terminaba en el turno 1 con victoria del Mal porque el Consejo en reserva contaba como abatido (OLD-NEC-RES).
- **Capitán genérico**: cuando el ejército no tiene Capitán propio (Comarca, Dúnedain, Comunidad…) el jugador elige quién sustituye al Héroe (popup `fantasyCaptain`), ya no se usa el Capitán de Minas Tirith por defecto (OLD-CAP).
- **Campaña del Viaje [17-p69-70,111-113]**: estado persistente de los Héroes (Poder, Voluntad, Destino, Heridas), tabla de heridas con gasto de Poder, recuperación con Valiente Compañero / Tonto de Took, descanso en Crickhollow, Héroes muertos fuera de las siguientes partidas y Frodo muerto = fin de campaña (JOUR-*). La cosecha de Maggot no deja estado.
- **Minijuegos con humano** (`engine/minihuman.js`, `ui/app.js` miniHuman): los siete minijuegos (31, 43, 55, 15a, 15b, 27, 57) se juegan por el bando elegido; cada decisión del humano sale como popup con el estado visible y las tiradas nuevas; el contrario lo lleva la IA. Se reproduce desde el principio con la misma semilla (MINIH-RES/DET/SIDE/ASK/HIDE, UI-MINIH).
- Mutaciones: preguntar al bando contrario (56 violaciones), contar la reserva como abatida, quitar `scenold` (el oráculo cae) y quitar el popup del Capitán: todas detectadas.
- **Límites registrados en el oráculo** (LIM-*): equipo dominante de los Héroes de Rohan en el Pelennor (la elección «puede llevar armadura y escudo» no es popup); en Grishnákh's End las decisiones del motor de batalla sin bando declarado las toma la IA; druadan y blackShips sin turno límite impreso (corte de la app en 12 turnos).
- Observación: un fallo `backCands` de goblinTown apareció solo al encadenar partidas en un mismo proceso (no reproducible aislado); queda anotado.

## Fase 114 — Octavo oráculo independiente (`audit/eighth_oracle.js`)

Validador de trazas que no reutiliza código del motor: cada partida de escenario (semilla fija, un proceso hijo por partida) se vigila evento a evento y se recalcula desde el texto del libro.

**Bloques verificados** (con cita): tabla de Herir [01-p41] (WND-TABLE/NEED/OK/IMP, Defensa Heroica [01-p73]); Duelo [01-p44-45] (mejor dado, desempate por Pelea, D6 de empate con evento obligatorio); Prioridad [01-p22] (+ Presciencia [doc10-p62]); Disparo [01-p37-40, p88-89] (alcance, bando, movimiento, penalización de mover, 6 natural, Tumbado); Movimiento (longitud, máximo, tablero, por fase); Carga (bando, contacto, Tumbado [01-p46]); Retroceso 1" [01-p45]; Valor 2D6+C≥10 [01-p54]; Destino 4+ y descuento [01-p76]; Poder [01-p67]; recursos sin subida salvo regla; todo Trabado lucha [01-p44]; estado final (Heridas, solapes, ganador).

**Fallos reales del motor hallados y corregidos**
1. La Locura de Denethor [14-p36]: Faramir inconsciente es un Objeto Pesado, pero luchaba y lanzaba Desafíos Heroicos. Ahora `touchEng`/`barrierFoes` ignoran a todo `objectModel` (también acarreados en escenarios de Hobbits).
2. Refuerzos [01-p33-34]: varios modelos entraban apilados en el mismo punto (solapados). `enter` coloca en el hueco libre más próximo dentro del tablero.
3. `placeApart` (jinete desmontado) usaba un tablero centrado en el origen: en escenarios (origen en la esquina) podía dejar al jinete fuera de la mesa. Ahora usa los mismos límites que el movimiento.

**Falsos positivos del oráculo, cerrados con texto**: Volley Fire 36" y 6 a >18" [14-p22]; Estabilidad del Carro [02-p193]; retrocesos de escenario [17-p32, 17-p24]; reentrada de la Mano Blanca [02-p229]; Presciencia [doc10-p62]; Piedra del Arca/Nenya/Voluntad como Destino; lanzar al cargar sin penalización [01-p89]; tripulación de nave escapada fuera de la mesa [02-p234]. Los tests del 7.º oráculo que exigían la entrada exacta en el borde se relajaron a "cerca del borde" (los refuerzos se reparten sin solaparse).

**Prueba de mutación (9/9 detectadas)**: Valor 9+ (COU-PASS), Destino 3+ (FATE-4), mover sin penalización al disparar (SHOOT-MOVEPEN), tabla de Herir S3/D4 (WND-TABLE/NEED/OK), empate de Duelo sin D6 (DUEL-TIE-D6), empate de Prioridad (PRIO-TIE), Orc bow 30" (SHOOT-RANGE), arco tras mover de más (SHOOT-MOVED), Destino que no se gasta (FATE-LEFT).

**Límites (también impresos por el propio oráculo)**: solo escenarios con IA semillada (no partidas libres, Matched ni campaña); 19 escenarios grandes se cortan a 60 s y se auditan hasta ahí (ambushAmonHen, assaultEdoras, balinTomb, battleForDale, blackGate*, edoras, endAllThings, fiveArmies, helmsDeep, pelennorFields, plantCharges, raiseLadders, rideFiefdoms, siegeErebor, streetsMT, wallsHelms); `pelennor` omitido; no recalcula poderes mágicos ni reglas de ejército; los INFO (MOVE-OVER, RES-UP, SHOOT-NEED-DIFF) se cuentan, no se juzgan.

Regresión: sexto oráculo 0, séptimo 5006 comprobaciones 0 violaciones.

## Fase 115 — Noveno oráculo independiente (`audit/ninth_oracle.js`)

Validador de trazas con estado sombra propio (recuento de bajas, Terror, disparos) y bloques distintos de los oráculos 6º-8º. 129 partidas de escenario con IA semillada, 70 317 eventos, 15 535 comprobaciones, **0 violaciones**.

**Bloques (con cita)**: Fuerza Rota [01-p55] (recuento propio de bajas, los Trabados no prueban, retirada tras fallar salvo Voluntad/Poder [01-p75]); Terror [01-p107] (cargas sin prueba previa contadas como INFO); Fuerza de proyectil [01-p89] (tabla completa); En medio [01-p38] (tirada ≥ número, dado 1-6); Saltar [01-p29] (1 falla, 2-5 éxito, 6 brinca, con +1 Habitante de Cuevas y +2 Agilidad Suprema); Golpes [01-p46-47] (solo el bando ganador, nunca contra amigos, cantidad en rango); Acciones Heroicas [01-p68-72] (solo Héroes, Poder restante coherente).

**Resultado del triaje**: 16 avisos iniciales, todos falsos positivos del oráculo (Voluntad tras fallar Fuerza Rota; modificadores de Saltar; Poder restante en el evento). 0 fallos del motor: no hubo cambios de motor en esta fase.

**Mutaciones (7/7 detectadas)**: Saltar 2 falla, Elf bow F2, En medio con `>`, Fuerza Rota sin retirada, Trabados que prueban (azanulbizar), más las del 8º oráculo. Archivos restaurados con `cmp`.

**Límites (impresos por el oráculo)**: solo escenarios con IA semillada; 17 partidas grandes se cortan a 60 s; tideTurns (Malvados siempre Rotos [16-p23]) y bonos de disparo de escenario se cuentan como INFO; reparto exacto de Golpes y poderes mágicos no se recalculan aquí (los cubren oráculos anteriores).

## Fase 116 — Décimo oráculo independiente (`audit/tenth_oracle.js`)

Validador de trazas con estado sombra propio y bloques distintos de 6º-9º. 129 partidas de escenario con IA semillada, 62 296 eventos, 224 154 comprobaciones, **0 violaciones** tras los arreglos.

**Bloques (con cita)**: orden de turnos y fases [01-p22]; Prioridad (una tirada salvo empate o repetición por objeto, ganador = mayor dado con Presciencia); movimiento (desplazamiento ≤ longitud declarada, Trabados no mueven [01-p25]); cargas (no desde Trabado, acaban en contacto, nunca contra amigos salvo la Furia de los Corsarios [02-p210]) [01-p24]; actores muertos; Duelo [01-p44] (todos Trabados con un enemigo, apoyo de lanza a 2"); Poder/Voluntad/Destino nunca negativos; Heridas de un modelo vivo > 0; bajas sin repetir; todos los modelos dentro de la mesa [01-p20].

**Fallos reales del motor hallados y corregidos**
1. La Legión de la Mano Blanca (deepingWall) esparcía a los modelos desde el agujero hacia fuera de la mesa (`spreadFrom` sin límite de tablero).
2. Tras trepar/saltar un obstáculo junto al borde (cirithUngol) el modelo podía aterrizar fuera de la mesa: ahora se queda ante el obstáculo (`moveFailed`) y `tryMove` recoloca dentro de la mesa.
3. Refuerzos con un punto de entrada fuera de la mesa (helmsDeep, x=50,2 en mesa de 48") entraban fuera: `enter` fija el punto dentro de la mesa.
4. Refuerzos que volvían con 0 Heridas (goblinTown): `enter` restaura las Heridas iniciales.

**Falsos positivos del oráculo cerrados**: repetición de Prioridad por Anillo de Durin/Joven Sabio/Presciencia [doc10-p19, p62]; modelos sin Heridas (Tom Bombadil); Sigrid un evento a 0 Heridas antes de retirarla; baja por accidente en el viaje de una reserva; desmontar recoloca al jinete [01-p61]; carga amiga por Furia [02-p210]; apoyo de lanza.

**Mutaciones (5/5 detectadas)**: Prioridad invertida (38), esparcido sin límite de mesa, refuerzo sin Heridas, entrada sin recolocar, sin ajuste de mesa en el movimiento; archivos restaurados con `cmp`.

**Regresión**: tests OK, sexto oráculo 0; séptimo oráculo 0 (RULE-WR-4 relajada a ≥W-3 porque los refuerzos ahora se reparten dentro de la mesa).

**Límites (impresos por el oráculo)**: solo escenarios con IA semillada; 19 partidas grandes cortadas a 60 s; Movimiento máximo, Poder/Voluntad sobre el inicial y revivir sin `arrive` solo se cuentan como INFO; no verifica orden de movimiento entre bandos ni línea de visión.

## Fase 117 — Oráculo 11 independiente (`audit/eleventh_oracle.js`)

Validador de trazas con bloques nuevos (disparo, magia, Golpe Heroico, levantarse). 129 partidas de escenario con IA semillada, 62 360 eventos, 26 545 comprobaciones; los 8 avisos iniciales eran falsos positivos del oráculo y están cerrados. **0 fallos del motor, sin cambios de motor.**

**Bloques (con cita)**: Disparo [01-p36-37] (dado 1-6, valor 2+..6+, acierta con ≥ valor, 1 falla / 6 acierta, Poder solo de Héroes, modelo Trabado no dispara); Lanzar [01-p94-95] (un D6 por Voluntad gastada, vale el mejor dado + Poder ≥ valor, solo en la fase de Movimiento); Resistir [01-p96] (mejor dado + Poder ≥ tirada de lanzamiento); Golpe Heroico [01-p73] (solo Héroes, +D6 a Pelea con tope 10); Tumbado/levantarse [01-p33-34].

**Falsos positivos cerrados**: los Tentáculos del Watcher disparan aun Trabado [02-p163]; el estado Tumbado se pone a veces sin evento propio (se cuenta como INFO).

**Mutaciones (4/4 detectadas)**: impactar con valor−1, lanzar con valor−1, Resistir con valor−1, Golpe Heroico sin tope 10; archivos restaurados con `cmp`.

**Límites (impresos por el oráculo)**: solo escenarios con IA semillada; 17 partidas grandes cortadas a 60 s; no recalcula modificadores de dificultad del disparo ni el valor de lanzamiento de cada poder; Resistir con bonos y Pelea con bonos cuentan como INFO; disparos/lanzamientos repetidos en un turno cuentan como INFO.

## Fase 118 — Oráculo 12 independiente (`audit/twelfth_oracle.js`)

**Hallazgo principal (fallo real del motor)**: 8 escenarios del libro de El Hobbit (Azanulbizar, Carne de cordero asada, Partida de caza, Escape de Goblin-town, De la sartén al fuego, Moscas y arañas, Fuego y agua, La caída del Nigromante) **no tenían despliegue** (`DEPLOY` ausente): todos sus modelos empezaban apilados en (0,0). Los oráculos 8-11 los daban por buenos porque jugaban partidas degeneradas. Corregido en `engine/deploy.js` según las frases del libro [10-p138, 139, 141, 143, 145, 147, 149, 151]: zonas de borde, distancias a la Hoguera/Bill/Gandalf/Puerta de Dimrill, ≥10" / ≥3" entre bandos, tropas "aparte" fuera de la mesa, y contacto exacto con el borde (con `snap`).

**Bloques del oráculo (con cita)**: cobertura de la Lucha [01-p44] (todo modelo Trabado combate), Embestida [01-p88] (cae Tumbado si total ≥), Aturdir (5+, 6+ Monstruo), Perforar (pierde D3 de Defensa, solo el perdedor), Estocada (retroceso solo si pierde), Nadar [01-p110] (tabla y modificadores), disparo desde agua profunda, y **despliegue de El Hobbit** (frases impresas de cada escenario).

**Resultado**: 129 partidas de escenario, 61 235 eventos, 0 violaciones tras la corrección. Mutaciones 6/6 detectadas: Embestida invertida (forzando Embestida), Aturdir 2+, Perforar D6 en vez de D3, Estocada también al ganador, Nadar hunde con 2, y despliegue con distancia 4" en vez de 10". Oráculos 9, 10 y 11 re-ejecutados en los 8 escenarios: 0 violaciones.

**Límites (impresos por el oráculo)**: lo que el libro solo da en mapa (zona de Goblin-town, claro de Moscas y arañas, posición de Smaug, trono, árbol de Thorin: el texto dice oeste pero la disposición pone los árboles al este) se aproxima; la contabilidad de bajas propia difiere ±1 en parejas que se anulan (INFO, temporización); en Azanulbizar la IA sin entrenar no llega al combate en 12 turnos.

## Fase 119 — Oráculo 13 independiente (`audit/thirteenth_oracle.js`)

**Bloques (con cita)**: solapes de peanas [01-p20] (al cambiar de fase, sobre todo el tablero); despliegue de TODOS los escenarios (ningún modelo vivo sin desplegar, ninguno apilado en un punto); movimiento denegado «sin camino» [01-p24-25] (solo se acusa si el trayecto recto está libre, sin ZC, dentro de la mesa y del movimiento restante); fin de partida (ganador válido, límite de turnos, exterminio del perdedor); y La muerte de Lotho [13-p21] (Worm solo entra tras un marcador que carga a Lotho, 5+ lo revela, tres fallos revelan al último).

**Fallos reales del motor corregidos (6)**:
1. La Muralla del Abismo de Helm [02-p229]: los 12 Guerreros de Rohan no se desplegaban (regex `Warrior of Rohan` no casaba con «Warriors») y el resto de Uruk-hai quedaba vivo en (0,0); ahora esperan fuera y entran por el agujero (Legión de la Mano Blanca).
2. Delagua [02-p238]: Worm quedaba vivo en (0,0) (solo Sharkey esperaba fuera); ahora Sharkey y Worm entran juntos con 5+.
3. La muerte de Lotho [13-p21]: no existía la regla de Worm (modelo vivo en (0,0)). Implementados los 4 marcadores (uno en el centro de cada borde, 6", solo cargan a Lotho, D6 5+, tres fallos → el último es Worm), con tabla y popup en el motor de decisiones.
4. Refuerzos por el borde [01-p33]: el modelo se quedaba encima de otro si el borde estaba saturado (la espiral de huecos se agotaba); ampliada la búsqueda.
5. Trepar [01-p31]: una subida parcial dejaba la peana solapada con otro modelo tendido; ahora retrocede por el trayecto hasta un hueco libre.
6. Legión de la Mano Blanca: los modelos que entran por el agujero podían apilarse; la búsqueda de hueco se amplía a toda la mesa.

**Resultado**: 129 partidas, 65 824 eventos, 55 441 comprobaciones; tras las correcciones, 0 violaciones en las partidas afectadas y 0 en el resto salvo falsos positivos cerrados (Zona de Control a lo largo del trayecto, voladores como obstáculo, montas/carros/Mumakil apilados por diseño). Mutaciones 6/7 detectadas (solapes de entrada, despliegue ausente, «sin camino» falso, Worm vivo desde el inicio, …); la inversión del ganador por exterminio no se detecta porque casi ninguna partida termina así (límite impreso).

**Límites (impresos por el oráculo)**: solapes medidos por fase; exenciones de montura/Volador; victorias por objetivos del libro solo contadas (END-BOOK-INFO); marcadores de Worm en 8 rumbos; la IA sin entrenar apenas carga con ellos.

### Fase 119 — addendum
- Fix 7: `enter()` (Refuerzos [01-p33]) desliza el punto de entrada por el borde y, si no cabe, deja al modelo en reserva (`arrivalBlocked`) en vez de apilarlo.
- Battle of Dale: los Elfos entran por el único punto "centro del borde sur" [10-p156]; se ocupa el hueco libre más próximo dentro del Movimiento.
- Resultado final: tests OK, 6.º oráculo 0 violaciones, 7.º oráculo 5007 comprobaciones / 0 violaciones.

## Fase 120 — Oráculo 14 independiente (`audit/fourteenth_oracle.js`)

**Bloques (con cita)**: Acciones Heroicas [01-p69-72] (coste de 1 Poder, fase correcta, una por Héroe y fase, orden D6 1-3 Mal / 4-6 Bien con umbral 3-5 por Conocer Todos los Caminos, Marcha +3"/+5" y sin Cargar, Disparo/Precisión no Trabado, Combate Heroico Trabado, Objetos no actúan); Poder gastado [01-p67] (libro de cuentas, nunca sube salvo Estandarte Real [02-p68] 0→1, Consejo Dudoso [doc10-p47] ±1 y devolución de Látigo/Marioneta); Refuerzos [01-p33] (llega solo quien supera la tirada, con total); Tumbarse/Gatear/Levantarse [01-p33-34] (fase, estado, Trabado, Caballería, exclusión mutua, 1" o `crawlDist`, tras gatear solo levantarse); Retroceder [01-p45] (1", 3" en Empujar [01-p79], árbol de Old Forest [17-p18]); estado global (Heridas > 0, Poder/Voluntad/Destino enteros ≥ 0, posiciones finitas).

**Fallos reales del motor corregidos (3)**
1. Faramir inconsciente (La Locura de Denethor [14-p36], Objeto Pesado) declaraba Acciones Heroicas (`heroicOptions` ahora ignora Objetos).
2. Ese mismo Objeto podía gatear/levantarse por sí mismo (`moveOptions0` ahora solo devuelve «quedarse» para un Objeto).
3. Khazad-dûm [02-p221] «Desde las profundidades»: los Trasgos revividos reaparecían sin evento `arrive` (ahora se emite, y el oráculo comprueba la tirada).
Además `backAway` emite `want` (distancia pedida) para distinguir Retroceder (1"), Empujar (3") y Retirada de Brand.

**Resultado**: 129 partidas, 60 922 eventos, 806 387 comprobaciones, **0 violaciones** (tras cerrar los falsos positivos: Látigo de los Amos, Estandarte Real, Consejo Dudoso, `crawlDist`, Reforzar con total, Empujar 3", árbol de Old Forest, Retos y Fuerza Heroicos). Mutaciones **5/5 detectadas** (Acción Heroica sin coste, orden invertido, gatear 3", retroceder 2", gatear Trabado); restauración verificada con `cmp`. Regresión: tests OK, 6.º oráculo 0, 7.º 5007 comprobaciones 0.

**Límites (impresos por el oráculo)**: radios de 6" de «Conmigo»/«Al doble»/«¡Fuego!»/«¡Apuntad!» sin recalcular; refuerzos con tirada fuera del Movimiento (p. ej. Osgiliath [17-p55]) solo contra llegadas anticipadas; coste de Movimiento de Tumbarse/Levantarse no recalculado; dirección de Retroceder no verificada; 18 partidas grandes cortadas a 60 s.

## Fase 121 — Oráculo 15 independiente (`audit/fifteenth_oracle.js`)

**Bloques (con cita)**: Obstáculos lineales [01-p28-31] (clasificación propia: < ½ altura libre, ≤ altura Saltar, mayor Trepar, no escalable infranqueable; un cruce en línea recta exige la prueba correcta y jamás Trepar/Saltar un obstáculo no escalable); Terreno difícil [01-p27, p58] (coste exacto = recorrido + tramo dentro, unión de rasgos solapados, ×4 Caballería; exenciones de Movimiento Veloz, Maestro de Caza, Uno con la Naturaleza, Criatura del Bosque, Habitante de Montaña); Caballería [01-p60-62] (prueba de Valor de la montura 2D6+Valor ≥ 10, huida/permanencia, Jinete Arrojado D6, nunca se vuelve a montar). Además un **sondeo activo** (400 intentos de movimiento por escenario con terreno, dirigidos a cruzar cada rasgo, porque la IA casi nunca los cruza).

**Fallo real del motor corregido (1)**: `separatedMount` emitía dos veces `mountFlees` cuando la montura huía automáticamente (caballos y ponis, Valor o Ataques 0 [01-p60]); ahora un único evento.

**Resultado**: 129 partidas, 60 016 eventos, 24 173 comprobaciones + 5 913 intentos del sondeo, **0 violaciones**. Mutaciones **5/5 detectadas** (obstáculo siempre libre, obstáculo no escalable trepable, terreno difícil ×2, terreno difícil gratis, prueba de montura con 8+); archivos restaurados con `cmp`. Regresión: tests OK, 6.º oráculo 0, 7.º 5006 comprobaciones 0.

**Límites (impresos por el oráculo)**: solo obstáculos lineales y terreno difícil circular (polígonos, agua profunda, huecos y escaleras fuera); altura de cada modelo tomada del motor; cruces con rodeo no se acusan; el sondeo evita enemigos a ≤3" y no cubre cargas; valores de Valor/Ataques de monturas y efectos exactos del Jinete Arrojado no se recalculan.

## Fase 122 — Oráculo 16 independiente (`audit/sixteenth_oracle.js`)

**Bloques (con cita)**: Línea de Visión [01-p16] con un muestreo 3D propio (ojo a 0,9·altura, peana completa y cuerpo entero, rayos contra obstáculos lineales, bloques circulares y polígonos de vista) comparado con `LOS.seen` en 7 522 pares reubicados alrededor de rasgos de terreno (LOS-GHOST: el motor ve y ningún rayo pasa; LOS-BLIND: el motor no ve y ≥50 % de los rayos al núcleo están libres); disparo [01-p36-37] (dado, sin disparar tras Saltar/Salto largo/Trepar/Nadar en el Movimiento, LdV independiente al disparar); «En medio» [01-p38-40] (solo tras impacto, umbral 4+ modelos y 5/4/3+ terreno, pase = dado + Poder ≥ umbral, orden de cercanía al tirador, geometría de la trayectoria, Buenos sin amigo En medio salvo Smaug en Defensa de Lake-town [doc10-p150], En medio de combate [01-p40]); sondeo dirigido de disparo a través de obstáculos de terreno (120 disparos por escenario).

**Fallos reales del motor**: ninguno. Los 12 avisos iniciales fueron falsos positivos del oráculo (el Poder gastado en «En medio» suma al dado; la excepción de Smaug [doc10-p150]); el sondeo añadió además comprobaciones de umbral de terreno.

**Resultado**: 128 partidas, 59 538 eventos, 37 038 comprobaciones + 7 522 pares de LdV, **0 violaciones**. Mutaciones **7/7 detectadas** (umbral de modelo 3+, Buenos disparan con amigo En medio, pase invertido, LdV siempre/nunca, umbral de terreno −1, pase de terreno invertido); restauración verificada con `cmp`.

**Límites (impresos por el oráculo)**: LdV comprobada en un solo sentido con banda de tolerancia; Sigilo >6" no recalculado; no se verifica la elección de ruta 1-3/4+ ni la herida del modelo golpeado; terrenos sin umbral en la tabla (asiento, torre, tumba, pozo, túmulo) quedan como INFO (el motor usa 4+); mover y disparar (mitad de Movimiento) se cubre en el 8.º oráculo.

## Fase 123 — Oráculo 17 independiente (`audit/seventeenth_oracle.js`)

**Bloques (con cita)**: Tumbado y Línea de Visión [01-p33] (muestreo de rayos propio con la MITAD de altura para observador y blanco Tumbados, con muros bajos sintéticos de 0,55-0,95 donde cambia el resultado; 7 909 pares); Caídas [01-p31-32] (sondeo dirigido: impactos de F3 = 1 + ⌊caída − altura⌋ si la caída supera la altura, ninguno si no, queda Tumbado; 5 120 caídas + eventos de partida); Saltar sobre un Tumbado [01-p34] (tirada previa, 2-6 cruza, 1 contra un ENEMIGO obliga a cargar, contra un amigo solo falla; modificadores de Habitante de Cuevas +1 / Agilidad Suprema +2 [01-p105]; 23 429 saltos dirigidos); un Tumbado no carga sin levantarse y no dispara.

**Fallos reales del motor corregidos (2)**
1. La Línea de Visión ignoraba que un Tumbado cuenta como de la mitad de su altura [01-p33] (`engine/los.js`: ahora vale para observador y blanco).
2. Con una obligación de movimiento sin salida (Furia «Algo por lo que luchar» con el modelo Tumbado, o carga obligada al retado en un escenario sin cargas) `moveOptions` devolvía una lista vacía y la IA se caía (`fireWater`, `gollumEscape`, semilla 57). Ahora el modelo conserva levantarse/gatear/quedarse o el resto de acciones.
Además se exporta `jumpProneT` para el sondeo.

**Resultado**: 129 partidas, 59 890 eventos, 125 185 comprobaciones, **0 violaciones**. Mutaciones **8/8 detectadas** (LdV sin mitad de altura, impactos de caída F4 / uno extra / umbral de caída ×2, caída sin Tumbado, amigo obligado a cargar al saltar sobre un Tumbado, aterrizaje 2" más lejos, y la caída del bloque de movimiento vacío); restauración verificada con `cmp`.

**Límites (impresos por el oráculo)**: LdV en un solo sentido con banda de tolerancia; sin comprobar la tirada de herir de cada impacto de caída ni el reparto jinete/montura (15.º oráculo); aterrizaje exacto tras saltar sobre un Tumbado y ausencia de Zona de Control del Tumbado sin recálculo independiente; gatear/levantarse en el 14.º.

## Fase 124 — Oráculo 18 independiente (`audit/eighteenth_oracle.js`)

**Bloques (con cita)**: Ataques de Poder Brutal [01-p78-82]: una por Monstruo y turno, solo en Combate, Bestias de guerra no; Arrojar (D3 + F Monstruo − F objetivo, solo Fuerza menor, línea recta, parada ante Obstáculo/F≥6, F3 por modelo recorrido, F6 final, Tumbado, nadie bajo la posición final), Empujar (3" o Tumbado, avance D6") y Desgarrar (todos los Ataques con Fuerza contra Fuerza). Sondeos dirigidos sobre `brutalT`/`brutalOptions`.

**Fallos reales del motor corregidos (2)**
1. La Carga de demolición inerte de Helm's Deep (y cargas/ingenios) podía ser objetivo de Arrojar (`brutalOptions` ahora excluye inertes, cargas e ingenios).
2. El Arrojado podía terminar encima de un modelo recorrido; ahora esos modelos se apartan lo mínimo [01-p80]; además la peana del Arrojado barre la línea con su radio real.

**Resultado**: 128 partidas, 57 492 eventos, 252 590 comprobaciones, **0 violaciones**. Mutaciones detectadas: distancia D3−dif, F3 de menos, Desgarrar contra Defensa, un solo Ataque, sin F6 final, sin Tumbado final, Empujar D6+1, Bestias de guerra con Brutal. Dos mutaciones no discriminadas por el sondeo (Empujar sin Tumbado cuando no puede retroceder, Arrojar a Fuerza igual) quedaron cubiertas tras corregir el sondeo de opciones, que antes era vacuo.

**Límites (impresos por el oráculo)**: ver bloque LÍMITES (sin Poderes Brutales propios de modelos concretos; terreno vacío en sondeos; anchura lateral; Empujar sin comprobar orden).

## Fase 125 — Oráculo 19 independiente (`audit/nineteenth_oracle.js`)

**Bloques (con cita)**: Bestias de Guerra [01-p81-82]: Pisotón (línea recta, ≤ Movimiento, nunca desde Trabada/Tumbada, impactos del perfil a Fuerza de la Bestia —jinete y montura en Caballería—, se detiene ante quien sobrevive y sigue si muere, amigo: pisar o parar), choque con otra Bestia (3+3 impactos F9), choque con fortificación D9+, Fuerza Irresistible, Objeto Inamovible (nunca Tumbada, no retrocede salvo ante otra Bestia), Estampida (una prueba de Valor por Herida con el Valor del conductor, arma la Estampida si falla, la mueve el rival, vuelve a su dueño, borde de mesa = baja con su tripulación, sin tripulación prueba propia, Howdah sin disparar), el conductor no dispara, tripulación sin bajar del Howdah, Fuerza Rota automática, nada de Saltar/Trepar/Nadar y caída de la tripulación al abatir la Bestia. Partidas de los 7 escenarios con Mumakil (4 semillas) más sondeos dirigidos.

**Fallos reales del motor corregidos (4)**
0. **Soplo Hechicero contra el Howdah** [01-p82]: con 4+ el modelo caía Tumbado con daño de caída pero seguía «dentro» del Howdah y en la tripulación; ahora cae de la Bestia (fuera del Howdah, colocado junto a ella).
1. **Bestia abatida**: la tripulación seguía «en el Howdah» de la Bestia muerta, sin daño de caída ni Tumbada [01-p82]. Ahora cada jinete sufre un impacto F3 de caída, baja del Howdah, se coloca junto a la Bestia y, si sobrevive, queda Tumbado.
2. **El conductor disparaba** [01-p81: «Any model driving a War Beast may not make Shooting attacks»]: `canShoot` lo impide ahora.
3. **Choque de Bestias**: tras morir una, la otra seguía tirando impactos contra la muerta (y seguía el bucle de 3); ahora cada tirada exige que el blanco siga vivo.

**Resultado**: 28 partidas, 26 614 eventos, 1 590 781 comprobaciones, **0 violaciones**. Mutaciones **10/10 detectadas** (el modelo que cae del Howdah sigue dentro, impactos N−1, Bestia que se puede Tumbar, sin daño de caída de la tripulación, la tripulación no queda Tumbada, el conductor dispara, sin prueba de Estampida por Herida, choque con 2 impactos, la Estampida la mueve su dueño, sin Valor automático por Fuerza Rota).

**Límites (impresos por el oráculo)**: solo Mumakil (los Carros tienen reglas propias); pisotón sondeado en tablero vacío (sin obstáculos >2", terreno difícil ni agua); Fuerza Irresistible y retroceso del rival solo por la traza; Llamar a los Vientos y Transfixiar/Compeler a Bestias, sustitución del conductor y Acciones Heroicas del Comandante sin verificar; altura de caída del Howdah no está en el perfil (un impacto F3 por jinete).

## Fase 126 — Oráculo 20: Carros (Iron Hills Chariot [doc10-p32-34], Khandish Chariot [02-p189,p193], FAQ)
`node audit/twentieth_oracle.js [semillas] [escenarios]` (fiveArmies, pelennorFields, celebrant; pelennor omitido). Resultado: 12 partidas, 343 874 comprobaciones, **0 violaciones**.

Bloques: traza (CH-NOPRONE, NODISMOUNT, EMPTY, ORPHAN, DRIVER; tramos LEGS/PIVOT0/PIVOT/FULLLEG/LASTLEG/STRAIGHT/MV; contacto HITS-N/ROLLS/ALL; NOCLASH, NOIRR, IH-NOBACK, NOHEROICCOMBAT; ballesta D6/N/ARC; dados del Duelo) y sondeos sintéticos (opciones de movimiento vs. enumeración, 16 giros + hacia cada enemigo, contacto, muros/puertas/terreno difícil/huecos, En Medio, Golpes, ballesta ocupada, Pelea/Ataques, Máquina de Guerra Grande, destrucción/jinete lanzado, conductor, Prone, magia).

Fallos reales del motor corregidos: la tripulación hacía de «En medio» de su propio Carro; el artillero de la ballesta nunca quedaba ocupado al disparar Trabado; el Carro se trataba como Bestia de guerra (choques, puertas, Fuerza Irresistible, retroceso del rival); cruzaba obstáculos y terreno difícil prohibidos; el Khandish no se podía Derribar (FAQ) y no retrocedía; Máquina de Guerra Grande Derriba S<6 no Monstruo (como Caballería); jinete Khandish no lanzado al morir el Carro; Transfix al conductor; 4 tramos Khandish; giros solo en 8 direcciones; Blast derribaba a la tripulación; **un Carro IH sin tripulación seguía en juego** (debe retirarse como baja [doc10-p32]).

Mutaciones detectadas: choque de bestias, tripulación En Medio, artillero ocupado, Pelea del artillero, Derribo del IH, umbral Derribo Gran Máquina, obstáculos, ballesta ocupada, kmax. Límites impresos dentro del oráculo (LÍMITES).

## Fase 127 — Oráculo 21: Asedio y Objetos [01-p109-111, p122-124]
`audit/twentyfirst_oracle.js`. Trazas en 15 escenarios con fortaleza (21 358 + 3 182 comprobaciones, 0 violaciones) y 14 bloques de sondeo (3 251 comprobaciones): puertas (melé, disparo, paso), arietes, escalas (ataque, levantar, empujar, caída), escaleras, Objetos Pesados y Ligeros.
Fallos reales del motor corregidos:
- Los atacantes atravesaban puertas intactas (`terrain.obstacleKind`: los defensores dueños pasan libres; los demás no).
- Los portadores de ariete atacaban además la puerta individualmente.
- Un portador de Objeto Pesado no podía cargar nunca (ahora lo suelta antes, con Movimiento completo).
- Escaleras sin implementar (`engine/stairs.js`): D6 1-3 resbala y cae Tumbado al retroceder escaleras abajo.
- La Caballería no podía atacar puertas/escalas.
- Cualquier modelo (incluso del bando de la escala) podía empujarla; ahora solo los defensores.
Mutaciones detectadas: 8/9 (la restante es equivalente). Límites impresos dentro del propio oráculo.

## Fase 128 — Oráculo 22: Armas y equipo [01-p84-p92]
`audit/twentysecond_oracle.js`. Traza de 130 escenarios (Duelo: modificadores de arma por modelo, dados lanzados, mejor dado y ganador; Cubrirse; datos de armas) y 9 bloques de sondeo con `resolveFight` y dados controlados: modificadores al Duelo (dos manos −1 salvo Forjada por Maestros, mano y media a una/dos manos, Desarmado, estandarte, pica con escudo/arco, desempate con arma Élfica Buenos 3-6 / Malvados 1-4), modificadores a Herir (dos manos +1 en ambas tiradas, Desarmado −1, lanza de caballería +1 si cargó y no en terreno difícil, también contra Caballería, Ataque extra y Derribo de la carga), Apoyo de lanzas y picas (misma base o mayor, no Trabado/Tumbado/disparó/montado/Cubriéndose, una lanza a la vez, dos picas, una lanza por turno), Escudos (Cubrirse: todos los amigos con escudo, sin Caballería, sin arma a dos manos; dados ×2; quien gana cubriéndose no Golpea), Engorrosa (mano y media a dos manos con escudo −1 Defensa), mejoras de Armadura (tabla completa) y arma arrojadiza al cargar (sin −1, contacto final).
Fallos reales del motor corregidos:
- Un modelo con arma a dos manos y escudo podía Cubrirse (el libro: «no puede usar el escudo a la vez»). Ahora no.
- El Capitán de las Colinas de Hierro con mattock (a dos manos) conservaba el +1 de Defensa del escudo (Engorrosa); ahora pierde 1 (`armies.js applyOptions`).
- El jinete desmontado conservaba la lanza (sin efecto en Herir, pero sin Golpes Especiales con espada); ahora la abandona y usa espada (`toInfantry`).
Mutaciones detectadas: 22/22 (las 2 equivalentes —no-op— descartadas); archivos restaurados con `cmp`. Límites impresos dentro del propio oráculo.

## Fase 129 — Oráculo 23: Reglas Especiales comunes [01-p102-p108, p14; FAQ p16]
`audit/twentythird_oracle.js`. Traza de 130 escenarios (Postura Inquebrantable 4+, Sangre y Gloria ≤ máximo, Voluntad del Mal, Prendido; datos de Odio/Enemigos Ancestrales/Bane/Muro de Escudos) y 17 bloques de sondeo (2 900 comprobaciones): Odio, Traicioneros (Atrapado = Tumbado), Golpe Poderoso, a dos manos acumulado, repeticiones de Herir (Enemigos Ancestrales, Armas Envenenadas, Bane of Kings/Venom, una repetición por dado), Bane (D3), Espadas de los Muertos (Valor en vez de Defensa), Sangre y Gloria, Valor (Imperturbable, Mal Antiguo 18", Heraldo 12", no acumulables), Guardaespaldas, Protector Jurado, Terror (X), Muro de Escudos, Postura Inquebrantable, Instinto de Supervivencia, Voluntad del Mal, Prendido (F9 y F5), Robusto.
Fallos reales del motor corregidos:
- Un dado de Herir podía repetirse dos veces al combinar reglas (Enemigos Ancestrales/Veneno + Bane of Kings): el libro y la FAQ prohíben repetir una repetición (`rollToWound`, también Lord of the West y Stoic Fighter).
- Guardaespaldas: al morir el Héroe de mayor Rango pasaba a proteger al siguiente; ahora la regla solo vale mientras viva el Héroe de mayor Rango de la lista (`special.autoPass`).
- Voluntad del Mal: seguía perdiendo Voluntad al combatir contra el portador del Anillo (también en Combate múltiple) y el portador era invisible para él; ahora no pierde Voluntad y lo ve (LdV, carga, Combate -1 de Lucha, paso, Poderes).
- Postura Inquebrantable: el jinete que superaba la tirada seguía montado; ahora se separa de la montura sin penalización («Salta a la acción»).
- Un Combate sin ganadores vivos lanzaba excepción en `backAway` (guarda).
Mutaciones detectadas: 27/28 (la restante es equivalente: `m.bodyguard` no se asigna nunca); archivos restaurados con `cmp`. Límites impresos dentro del propio oráculo (reglas p102-108 aún sin sondear: Experto en Monta, Disparo Experto, Señor de Caballos, Maestro de Batalla, Héroe Poderoso, Carga Monstruosa, Lanzar Piedras; Muro de Escudos cuenta modelos de cualquier bando).

## Fase 130 — Oráculo 24: Reglas Especiales restantes [01-p105-p108]
`audit/twentyfourth_oracle.js`. Traza de 130 escenarios (Señor de Caballos 4+, Héroe Poderoso, Maestro de Batalla N+; datos de reglas con argumento) y 11 bloques de sondeo (≈2 500 comprobaciones): Carga Monstruosa (Ataque extra, Derribar por Fuerza menor, jinete Volando), Señor de Caballos (Destino propio por la montura), Héroe Poderoso (1 Poder gratis por turno, reinicio), Tirador Experto / Lanzar Piedras (nº de disparos), Habitante de Cuevas / Morador de Montaña / Jinete Experto (pruebas de Saltar, Brincar, Trepar), Jinete Experto Nadando, terreno (Criatura del Bosque, Paso Ligero, Movimiento Veloz, Morador de Montaña), Pasos Sigilosos y Vista Maligna, Resistente a la Magia.
Fallos reales del motor corregidos:
- Jinete Experto no podía repetir la prueba de Nadar montado (`terrain.swimTest`).
- Paso Ligero (Fleetfoot) no hacía que la montura tratara el bosque como terreno abierto (`terrain.difficultExtra`).
- Pasos Sigilosos solo miraba la línea centro-a-centro: un obstáculo que tapa solo parte del blanco no lo ocultaba a más de 6" (`los.seen(…,all)`: vista completamente despejada).
- Vista Maligna no permitía apuntar sin penalización a modelos con Pasos Sigilosos (`armybonus.ignoresStalk`).
Falso positivo del 23º (datos): Muro de Escudos sin escudo es legítimo (el bonus exige escudo); comprobación retirada.
Mutaciones detectadas: 16/18 (las 2 restantes son equivalentes: la caída del jinete ya la hace `knockProne`; Lanzar Piedras tras mover ya lo impide `canShoot`); archivos restaurados con `cmp`. Límites impresos dentro del propio oráculo.

## Fase 131 — Oráculo 25: límites del 24º (Maestro de Batalla, Carga Monstruosa «En medio», Escudo con arco, Robusto, Volar) [01-p92,p104-p106,p110]
`audit/twentyfifth_oracle.js`. Traza de 130 escenarios (dado de Señor de Caballos, Héroe Poderoso, Maestro de Batalla; tirada de «En medio» de la Caballería en disparos y Golpes) y 8 bloques de sondeo (≈2 270 comprobaciones): Maestro de Batalla (distancia 6", D6 N+, mismo bando, gratis), Carga Monstruosa de Caballería (tirada 5-6 jinete / 1-4 montura en Golpes y disparos; Ataque extra y Derribar aunque lo carguen después), Escudo con arco/ballesta/pica/dos manos (todas las unidades del catálogo con Escudo; persistencia de la Defensa comprada; Jinete Experto), Robusto con Objeto Pesado, Volar (12", muro/terreno/enemigo en medio, no acabar en bosque ni en Zona de Control, mover andando a un bosque).
Fallos reales del motor corregidos:
- El Escudo o la Armadura COMPRADOS sumaban la Defensa solo a la ficha del turno 1: el reinicio de cada turno (`P=P0`) la perdía (`armies.applyOptions` ahora sincroniza `P0.D`).
- Escudo comprado con arco/ballesta/pica no debe dar +1 de Defensa [01-p92]; el Jinete Experto montado lo conserva y lo pierde al desmontar [01-p104] (`applyOptions`, `build`, `toInfantry`).
- Carga Monstruosa de Caballería: la montura está «En medio» del jinete, que solo recibe el Golpe o el disparo con 5-6 [01-p106] (nuevo evento `mcInWay`; `cavHit` con 1-4 montura).
- Robusto (Burly) lleva un Objeto Pesado y se mueve su distancia completa [01-p104] (`moveOptions`).
- Volar: el modelo puede elegir mover andando (Movimiento normal, sin los beneficios de Volar) para entrar en un bosque, donde no puede acabar volando [01-p105] (opción `walk`).
Mutaciones detectadas: 16/16; archivos restaurados con `cmp`. Límites impresos dentro del propio oráculo.

## Fase 132 — Oráculo 26 (coherencia P/P0)
- `audit/twentysixth_oracle.js`: bloque `p0` (P0-SYNC): tras una Fase Final desde el estado inicial, el Perfil (F/S/D/A/C/W/Sh/Mv) de todos los modelos de los 130 escenarios no cambia (endPhase restaura P desde P0).
- Fallo real corregido (`engine/armies.js`): los Enanos de las Colinas de Hierro sin escudo (roster de `fiveArmies`), las tripulaciones y la permuta de escudo bajaban P.D pero no P0.D, y recuperaban D7 en el turno 2. Ahora P0 se sincroniza.
- Mutación detectada (P0-SYNC×4). Regresión: oráculos 6, 7 (5007/0), 19, 20, 21 y traza = 0 violaciones.
- Límites: ver el bloque LÍMITES impreso por el oráculo (modelos creados a mitad de partida y efectos temporales multi-turno no auditados; el resto de límites del 25º siguen vigentes).

## Fase 133 — Oráculo 27 (Maestro de Batalla total, Volar tras bosque, P0 en traza)
- `audit/twentyseventh_oracle.js`: `mob2` (Maestro de Batalla con Mov., Marcha, Resolución, Disparo, Puntería, Combate, Golpe, Defensa y Fuerza: copia la MISMA Acción gratis, D6 N+, una por fase, fallo permite declarar con Poder); `flyexit`/`FLY-EXIT-OPT` (Volar no se recupera hasta salir por completo del bosque); `P0-TURN` en la traza (P==P0 al empezar cada turno).
- Fallos reales corregidos (`engine/game.js`): (1) tras salir andando de un bosque el modelo no podía volar en su siguiente movimiento (la bandera `inWood` se limpiaba después de decidir si volaba); (2) las opciones de movimiento de un volador solo llegaban a su Mv, no a 12".
- Mutaciones 6/6 detectadas. Regresión (oráculos 6, 7, 19, 20, 21, traza y sondas 22-25) = 0.
- Límites: ver bloque LÍMITES del oráculo.

## Fase 134 — Oráculo 28 (Oscuridad de la Noche, Habitante de Cuevas, Volar + Ordenar/Compeler)
- `audit/twentyeighth_oracle.js`: `dark` (alcance de disparo 12", +1 a Herir salvo contra Habitante de Cuevas, tirador Habitante de Cuevas ve a >12"), `darkmagic` (Poderes a >12" de noche), `cavedw` (+1 a Saltar/Brincar/Trepar con topes 1 y 6), `flycmd` (Volar movido por Ordenar/Compeler: 6", FAQ p.97/p.104).
- Fallo real corregido (`engine/game.js`): un volador movido por Ordenar/Compeler podía moverse 12" en vez de 6" (tryMove y opciones).
- Decisión documentada: las Máquinas de Asedio no ganan el +1 a Herir de noche (el libro distingue «shooting» de «Siege Engine shots»).
- Mutaciones 5/5 detectadas. Regresión (oráculos 6, 7 = 5007/0, 19, 20, 21, traza y sondas 22-25) = 0.

## Fase 135 — Oráculo 29 (reglas de Héroe del catálogo sin implementar)
- `audit/twentyninth_oracle.js`: barrido catálogo↔motor (`catscan`): 42 nombres de reglas sin referencia fuera de armies/escenarios (INFO, mayoría ilegibles por OCR) y comprobación de nombres exactos; `xbane`, `girth`, `famriv`.
- Reglas reales implementadas: **Elfbane** (Razgush; generalizado a «Xbane»: D3 Heridas por Golpe contra el keyword X) en `engine/special.js`; **Impressive Girth** (Golfimbul: cada Herida no mágica se ignora con 5+) en `engine/game.js`; **Family Rivalry** (Lotho: no participa en Acciones Heroicas de Bilbo/Frodo) en `engine/armybonus.js` + nombre del catálogo corregido (`engine/armies.js`).
- Mutaciones 5/5 detectadas. Regresión (oráculos 6, 7 = 5005/0, 19, 20, 21, traza y sondas 22-25) = 0.
- Pendiente documentado en LÍMITES: Let 'em have It! (Rowan), Find the Halflings (Lurtz), Line of Command (Hurin), Head Shirriff (Holfoot).

## Fase 136 — Oráculo 30 (Let 'em have It!, Head Shirriff, Find the Halflings)
- **Let 'em have It! (Rowan Thistlewood)**: al inicio de la Fase de Lucha puede declarar un Combate Heroico gratis (sin Poder) cargando a un Héroe Hobbit enemigo; si no hay ninguno alcanzable, no usa la regla. Función `letEmHaveIt` en `engine/game.js`; decisión `letEmHaveIt` (popup/IA). Texto ilegible por OCR: decisión documentada.
- **Head Shirriff**: Holfoot Bracegirdle y los Shirriffs Hobbit a 3" de él no sufren el -1 de Duelo de la maza de mano y media a dos manos (`headShirriff` en `duelMod`).
- **Find the Halflings (Lurtz)**: ya existía en Refuerzos; ahora también en Maelstrom (la banda no tira, Lurtz elige).
- **Line of Command**: ya estaba en `matched.js`.
- Oráculo `audit/thirtieth_oracle.js`: sondeos `rowan`, `shirriff`, `lurtz`; mutaciones 4/4 detectadas; regresión 0 violaciones (traza a/b, fases 6-7 = 5006/0, o19, o20, o21, sondeos 22-25 `{}`). LÍMITES incluidos en el propio oráculo.

## Fase 137 — Oráculo 31 (reglas básicas del libro sin sondeo propio)
- Nuevo `audit/thirtyfirst_oracle.js` con sondeos sobre el libro: Estandartes [01-p90] (una repetición por Duelo, 3", de pie, -1 al portador, relevo al morir), Tambor de guerra (+3"/+5", 12", sin Carga), Cuerno de guerra (+1 Valor), Sigilo/Capa élfica (LdV a >6" con ocultación parcial, sin efecto montado), Mal Antiguo (-1 Valor a 18", no acumulable), Tripulación sin entrenar y Cabezas Cortadas.
- Motor: solo se añadió el export `movePhaseT` (sin cambios de reglas): todas las reglas sondeadas eran correctas.
- Mutaciones 9/9 detectadas; regresión 0 violaciones (trazas a/b, fases 6-7 = 5006/0, o19, o20, o21, sondeos 22-25 `{}`). LÍMITES dentro del oráculo.

## Fase 138 — Oráculo 32 (Protector Jurado, Tirador Experto, Señor de Caballos, Poder de asedio)
- **Fallo real corregido (`engine/special.js`)**: Protector Jurado (X) hacía pasar el Valor si existía cualquier modelo vivo con ese nombre, aunque fuera un homónimo enemigo o estuviera en reserva (fuera del campo). Ahora exige mismo bando, vivo y en el campo de batalla (no `reserve`/`exited`, ni en `S.reserve`).
- Sondeos nuevos en `audit/thirtysecond_oracle.js`: `sworn`, `expert` (2 disparos), `horselord` (Destino 4+ por la montura), `sigevet` (solo Veteranos/Capitanes Ingenieros gastan Poder en Máquinas). El oráculo 23 se ajustó (limpia la marca de reserva del modelo protegido).
- Mutaciones 6/6 detectadas (+ variantes de reserva y bando); regresión 0 violaciones (trazas a/b, fases 6-7 = 5006/0, o19-o21, sondeos 22-25 `{}`). LÍMITES dentro del oráculo.

## Fase 139 — Oráculo 33 (Valor no acumulable, Jinete Experto, Traicioneros)
- **Fallo real corregido (`engine/game.js`, `engine/drums.js`, `engine/special.js`)**: el -1 de Valor del Tambor de Trasgos enemigo se SUMABA al de Mal Antiguo / Heraldo del Mal, y se mezclaba con el +1 del Tambor amigo (un Moria Goblin entre dos Tambores acababa con -1 en vez de 0). El libro [01-p103,p106] dice que no son acumulables. Ahora `courageSimilar` aplica la mayor (Mal Antiguo/Heraldo/Aspecto de Guerra, Tambor enemigo, Gorgoroth) y el +1 del Tambor amigo es independiente (`DR.courageParts`).
- Jinete Arrojado: la repetición del Jinete Experto solo si está montado.
- Sondeos nuevos: `noncum`, `expertrider` (Nadar/Saltar/Jinete Arrojado), `backstab`. Mutaciones 7/7 detectadas; regresión 0 violaciones (trazas a/b, fases 6-7 = 5007/0, o19-o21, sondeos 22-25 `{}`). LÍMITES dentro del oráculo.

## Fase 140 — Oráculo 34
- Sin cambios de motor. Sondeos nuevos: `terror` (Terror en la Noche, Jinetes Negros: 1-9 Heraldos a 12", incluido el borde y la legión), `gorgoroth` (Cuerno de la torre: +1 propio / -1 enemigo, no acumulable con Mal Antiguo/Tambor) y `twodrums` (dos Tambores amigos = +1 y Aspecto de Guerra a 6").
- Mutaciones 9/9 detectadas (incluido el borde de 12" de Terror, que obligó a añadir el caso del borde).
- LÍMITES de los tres bloques incluidos dentro del propio oráculo.
- Regresión: tr34a/b, o19, o20, o21 = 0 violaciones; oráculo 7 = 5007/0; sondeos 22-25 `{}`.

## Fase 141 — Oráculo 35
- Sin cambios de motor. Sondeos nuevos: `swarm` (Enjambre Cegador, Lucha a la mitad hacia abajo solo del Trabado), `instinct` (Instinto de Supervivencia: prueba de Valor por Herida, huida como baja) y `riches` (Rey Dorado: Voluntad gastada tras ver la tirada, 12", solo Héroes enemigos).
- Mutaciones: 8 detectadas; 1 equivalente (la Lucha mínima 1 ya la fija cl10 tras la división).
- LÍMITES de los tres bloques dentro del oráculo; Swift Parry de Rúmil queda sin fuente de texto en los datos, anotado en LÍMITES.
- Motor idéntico al de la Fase 140 (regresión de ese commit sigue vigente); partida completa del oráculo 35: 0 violaciones.

## Fase 142 — Oráculo 36
- **Fallo real corregido:** Hoja Morgul [doc10-p113]: un jinete montado que usa la hoja debe usar el Ataque y la Fuerza del jinete; el motor tomaba el máximo jinete/montura. `fx0` en `engine/game.js` usa ahora A y F del jinete con `mbActive` (la Lucha sigue siendo la mejor).
- Sondeos nuevos: `morgulfx` (Ataque/Fuerza del jinete) y `morgulkill` (cada Herida mata salvo Destino superado, una tirada por Herida; sin hoja solo se pierde 1 Herida).
- Mutaciones 5/5 detectadas.
- Fallo del oráculo 35 corregido: sus sondeos `swarm`/`instinct` fallaban en la partida completa por restos de los sondeos de asedio (`siege`, `siegeOf`, `crewFamily`); `clearAll` los restablece ahora (oráculos 35 y 36). Lección: ejecutar siempre TODOS los sondeos juntos (`PROBEONLY=1` sin `PT`) además de uno a uno.
- LÍMITES de Hoja Morgul dentro del oráculo (una vez por partida y objetivo único solo por la decisión del motor).
- Regresión: tr36a/b, o19, o20, o21 = 0 violaciones; oráculo 7 = 5006/0; sondeos 22-25 `{}`.

## Fase 143 — Oráculo 37
- Sin cambios de motor. Cubre los límites del 36: Hoja Morgul una sola vez por partida y Golpes contra un único objetivo (`morgulonce`), y Espadas de los Muertos (`blades`): Herir contra el Valor del oponente (+2 Nervios de Acero) en vez de la Defensa, sin Golpes Especiales.
- Mutaciones 6/6 detectadas. Detalle de método: el sondeo del objetivo único comparaba ids de forma que no podía fallar; se rehízo midiendo qué modelos quedan heridos, y solo entonces la mutación salta.
- Swift Parry (Rúmil) sigue sin fuente de texto: queda como LÍMITE dentro del oráculo.
- Todos los sondeos juntos (`PROBEONLY=1` sin `PT`) limpios; tr37a/b = 0 violaciones.

## Fase 144 — Oráculo 38
- Sin cambios de motor. Sondeos nuevos: `crushstr` (Fuerza Aplastante, Ataque de Poder Brutal: oferta solo con perdedor trabado y sin Armadura de Gondolin; cadena de impactos F10 hasta muerte o fallo) y `crushblow` (Golpe Aplastante del Troll Brute: impacto F10 al contacto, jinete y montura en caballería, sigue si mata y se detiene en contacto si no).
- Mutaciones 6/6 detectadas. Dos sobrevivían al principio por defectos del sondeo (la Armadura de Gondolin nunca coincidía con la regla; no se comprobaba la marca de «detenido»); se corrigieron y saltan.
- LÍMITES dentro del oráculo, incluido que unas ~80 reglas de ejército no tienen texto en los datos para auditarse frase a frase.
- tr38a/b = 0 violaciones; todos los sondeos juntos limpios.

## Fase 145 — Oráculo 39
- Sin cambios de motor. Cubre límites del 38: Fuerza Aplastante contra un Héroe con Destino (`crushfate`): cada Herida puede evitarse gastando Destino repetidamente hasta superar la tirada (4+) o agotarlo, y la cadena continúa tras un Destino superado hasta muerte o fallo de la tirada para Herir.
- Mutaciones 4/4 detectadas (una por bucle infinito al no consumir Destino). Una primera versión del sondeo asumía un solo intento de Destino por Herida; el motor repite hasta agotar los puntos, que es lo correcto, y se corrigió el modelo del oráculo. Otra mutación (umbral 3+ en lugar de 4+) sobrevivía hasta añadir tiradas de 3 y 4.
- LÍMITES dentro del oráculo (Poder/Voluntad durante la cadena, anillos élficos, Estandarte de Angmar, caballería; secuencia de dos Monstruos en un mismo combate).
- tr39a/b = 0 violaciones; todos los sondeos juntos limpios.

## Fase 146 — Oráculo 40
- **Fallo real 1 (`cavBonus`, `engine/game.js`) [01-p63, 01-p78]:** Ataque extra y Derribar de la Caballería se concedían contra cualquier modelo no Caballería. El libro exige haber cargado solo Infantería y estar en contacto exclusivamente con Infantería; un Monstruo solo cuenta si tiene la palabra clave Infantería (un Mûmak no). Corregido (también se mira el blanco de la carga, `m.chargedAt`); exportado `cavBonusT`. Sondeo `cavcharge`.
- **Fallo real 2 (`marauderLoss`) [02-p168]:** al perder el escudo un Warg Marauder cuya montura ya no existía fallaba con TypeError (partida finalLorien#107). Ahora solo baja la Defensa de la montura si sigue. Sondeo `marauder`.
- Mutaciones: cavcharge 4/4, marauder 3/3 detectadas (una de cavcharge sobrevivía hasta añadir el caso del blanco de la carga ya separado).
- LÍMITES dentro del oráculo (varios blancos de carga, Carga Monstruosa, elección arco/escudo del Marauder).
- Regresión completa tras ambos cambios: tr40a/b, o19, o20, o21 = 0 violaciones; oráculo 7 = 5006/0 (full2 = 0); sondeos 22-25 `{}`.

## Fase 147 — Oráculo 41
- **Fallo real (`resolveFight`, Poder Brutal) [01-p77]:** con dos Monstruos del mismo bando en el mismo Combate, si el primero elegía Desgarrar/Aplastar y el segundo Lanzar o Empujar, el Desgarrar nominado se perdía (nunca se resolvía) y quedaba pendiente en `rendNow` para un combate posterior. Ahora el Ataque ya nominado se resuelve antes de Lanzar/Empujar, y el segundo solo actúa si su objetivo sigue vivo.
- Sondeo `brutal2` (72 casos): primero resuelto, Lanzar/Empujar acaban el combate, Desgarrar+Desgarrar, un Ataque Brutal por Monstruo y turno, sin fugas de `rendNow`. Mutaciones 3/3 detectadas (la 4ª es equivalente).
- LÍMITES dentro del oráculo: el jugador no NOMBRA el orden de los Monstruos (sigue el orden de la lista); Monstruos de apoyo; objetivo muerto por el primero (solo revisión de código).
- Regresión completa: tr41a/b, o19, o20, o21 = 0 violaciones; oráculo 7 = 0; sondeos 22-25 `{}`; todos los sondeos juntos solo INFO.

## Fase 148 — Oráculo 42
- **Libertad del jugador implementada [01-p77]:** con 2+ Monstruos del mismo bando con Ataque Brutal disponible, el jugador NOMBRA cuál va primero (decisión/popup `brutalFirst`, con texto en la interfaz; la IA usa la rama genérica de autoaprendizaje). Antes el motor usaba el orden de la lista.
- **Fallo real:** los Desgarrar/Aplastar nominados se resolvían en el orden de la lista y no en el nombrado. Corregido (`border`).
- Sondeos `brutal3` (48 casos: pregunta solo con 2+, lista, primero resuelto, Lanzar acaba el combate, Desgarrar del otro) y `brutal2` actualizado. Mutaciones 4/4 detectadas.
- LÍMITES dentro del oráculo: 3+ Monstruos (por código), texto del popup, decisión de la IA.
- Regresión completa: tr42a/b, o19, o20, o21 = 0; oráculo 7 = 0; sondeos 22-25 `{}`; todos los sondeos solo INFO.

## Fase 149 — Oráculo 43
- **Warg Marauder [02-p168]:** sondeo `marauder2` (96 casos): el jugador elige arco o escudo (solo se pregunta si hay ambos), varias Heridas a la vez, la última Herida mata, Defensa de jinete y montura. Mutaciones 3/3 detectadas.
- **Fallo menor corregido:** con Goblins sin arco ni escudo el contador de arcos bajaba de 0 (negativo). Ahora se protege.
- LÍMITES dentro del oráculo: disparo con los arcos restantes, texto del popup, efecto en el Punto de Ruptura.
- Regresión completa: tr43a/b, o19, o20, o21 = 0; oráculo 7 = 0; sondeos 22-25 `{}`; todos los sondeos solo INFO.

## Fase 150 — Oráculo 44
- **Fallo real (Marcha Heroica + Tambor de guerra) [FAQ p.70/p.89]:** la FAQ confirma que un modelo puede beneficiarse de ambos el mismo turno; el motor hacía que la Marcha SOBRESCRIBIERA el bono del Tambor (Infantería 9" en vez de 12"; Caballería/Volar 11" en vez de 16"). Ahora los bonos se suman (`drumBonus`, también para los seguidores de ¡A paso ligero!), y varios Tambores siguen sin acumularse.
- Sondeo `marchdrum` (48 casos, con `DRUM-STACK` para dos Tambores). Mutaciones 3/3 detectadas.
- LÍMITES dentro del oráculo: seguidor con Tambor solo sintético, Bestia de guerra con Tambor (+3" FAQ) y Caballería real con montura.
- Regresión completa: tr44a/b, o19, o20, o21 = 0; oráculo 7 = 0; sondeos 22-25 `{}`; todos los sondeos solo INFO.

## Fase 151 — Oráculo 45
- **Fallo real (Bestia de guerra) [01-p80, FAQ p.80]:** «mientras el Comandante vive, sus Movimientos o Marchas Heroicos también afectan a la Bestia». El motor solo cambiaba el Movimiento del Comandante dentro del howdah y la Bestia no se movía. Ahora quien se mueve es la Bestia (+3" por Marcha, más el Tambor si lo tiene, sin Cargar en Marcha) y no vuelve a moverse ese turno.
- Sondeo `wbmarch` con el Mûmak de Far Harad del escenario (16 casos: Movimiento/Marcha, con y sin Tambor). Mutaciones 4/4 detectadas (la versión anterior del motor falla 16/16).
- LÍMITES dentro del oráculo: relevo de conductor, Carros, ¡Conmigo! desde la Bestia, Marcha con Pisotear.
- Regresión completa: tr45a/b, o19, o20, o21 = 0; oráculo 7 = 0; sondeos 22-25 `{}`; todos los sondeos solo INFO.

## Fase 152 (oráculo 46) — Marcha Heroica y Ordenar/Compeler
- FAQ p.70/97: un modelo que declaró una Marcha Heroica no puede cargar ese turno, ni siquiera movido por otro modelo.
- FALLO REAL: `commandMove` borraba `marchDeclared`, permitiendo cargar. Corregido (se conserva; `noCharge` del tambor sigue limpiándose).
- Sonda `cmdmarch` (CMD-MARCH, CMD-NOMARCH-CHARGE); mutaciones 3/3 detectadas. Se exporta `commandMoveT`.
- LÍMITES: Infundir Miedo (fearRun) también borra marchDeclared pero no carga; Marcha con Poderes de varios turnos y obligado a cargar sin verificar.
- Regresión completa: 0 violaciones.

## Fase 153 (oráculo 47) — Nature's Wrath / Wrath of Bruinen: alcance 3"
- FAQ p.99/101: «all enemy models within 3" of the caster are knocked Prone». FALLO REAL: el motor usaba 6". Corregido en `engine/magic.js`.
- Sonda `wrath3` (WR3-RANGE); mutaciones 3/3 detectadas.
- Pruebas antiguas actualizadas: `sixth_oracle` (alcance 3"), `test/hobbit` (blanco a 2"), `test/monster` (sin bonificación de Caballería vs Monstruo desde la Fase 146; el test estaba obsoleto y el fallo no se contaba en full2).
- LÍMITES: Derribado de Caballería/Ents, Voluntad del Mal con el último punto (FAQ p.107), Desafío rehusado sin Mantener la Posición (p.73), Golpe Heroico sin Might (p.72) sin verificar.
- Regresión completa: 0 violaciones y todos los tests en verde.

## Fase 154 (oráculo 48) — Desafío Heroico rehusado
- FAQ p.73: el Héroe que rehúsa un Desafío Heroico no puede usar ¡Mantened firmes! el resto de la partida. FALLO REAL: el motor no lo aplicaba. Corregido (`noStandFast` en game.js, comprobado en `AB.standFast`); también el Desafío por Vínculo Inquebrantable.
- Sonda `declchal` (DCL-NOSF, DCL-ACC); mutaciones 3/3 detectadas.
- LÍMITES: Voluntad del Mal con el último punto (p.107), Terror en Desafío (p.73) sin sonda; Golpe Heroico sin Might conforme por lectura.
- Regresión completa: 0 violaciones, 0 tests fallidos.

## Fase 155 (oráculo 49) — Voluntad del Mal y último punto de Voluntad
- FAQ p.107: un modelo con Voluntad del Mal no puede usar su último punto de Voluntad para lanzar un Poder Mágico y quedar eliminado. FALLO REAL: el motor lo permitía. Corregido en `engine/magic.js` (castOptions exige ≥2 de Voluntad y cast limita el gasto a Voluntad−1; los Poderes gratuitos no cambian).
- Sonda `woelast` (WOE-LAST-OPT/MAX/ALIVE); mutaciones 4/4 detectadas.
- LÍMITES: Terror en Desafío Heroico (p.73) y barrido FAQ p.80-134 (Bestias de Guerra, Asedio, Aliados) pendientes.
- Regresión completa: 0 violaciones, 0 tests fallidos.

## Fase 156 (oráculo 50) — Alianza Imposible: Fuerza Rota por sección
- FAQ p.134: en una Alianza Imposible cada sección es un ejército aparte para estar Rota (Punto de Ruptura propio); solo prueban Valor los modelos de la parte Rota; si cualquier parte está Rota la fuerza concede los PV por Rota. FALLO REAL: el motor contaba el ejército entero. Implementado (`armyKey/armyCasInc/anyArmyBroken/armySnapshot` en armybonus.js; isBroken, brokenTests, cavTally, matched.js).
- Sonda `impbreak` (IMP-BROKEN, IMP-TESTS); mutaciones 5/5 detectadas.
- Terror en Desafío (p.73): conforme (Might/Voluntad es opcional en courageBoost).
- LÍMITES: sección con Caballería/monturas, bajas restadas por escenario, PV por Rota por escenario, banderines de Alianza Imposible y FAQ p.80-131 (Bestias de Guerra, Asedio) sin sonda.
- Regresión completa: 0 violaciones, 0 tests fallidos.

## Fase 157 (oráculo 51) — Asedio [FAQ p.117-118]
- FALLO REAL: una Carga de demolición detonaba sin condición; ahora solo si la explosión afecta a ≥2 modelos enemigos o a una Máquina de asedio enemiga a ≤2" (FAQ p.118).
- FALLO REAL: la Máquina de asedio a 0 Heridas permanecía viva (inutilizada); ahora se retira del juego y la dotación actúa con normalidad (FAQ p.117).
- Sondeos `demolish` y `sgdead`; mutaciones DEM-NOCOND, DEM-GE1, DEM-NOSIEGE, DEM-R1, DEM-R3, SG-KEEP detectadas (SG-EARLY equivalente).
- Tests antiguos de siege actualizados. Límites: ver bloque LÍMITES del oráculo 51.

## Fase 158 (oráculo 52) — Centinelas [FAQ p.111]
- FALLO REAL: un Centinela alcanzado por un disparo y no eliminado ahora da la alarma en la Fase Final (solo se daba por proximidad).
- Sondeo `sentryshot`; mutaciones SEN-OFF, SEN-DEAD, SEN-ANY detectadas. Límites: ver bloque LÍMITES del oráculo 52.

## Fase 159 (oráculo 53) — Repetir 1s al herir (Finta) [FAQ p.83/87]
- CONFORME, sin cambios de motor. Sondeo `feint1`; mutaciones FNT-NORR y FNT-2 detectadas (FNT-RRALL equivalente).
- Verificado por lectura: Estandarte una repetición por combate (p.89), arma arrojadiza una vez por turno y sin arco después (p.88), Set Ablaze separado Bestia/Howdah/tripulación (p.194), modificadores del Duelo al repetir (p.83). Límites en el bloque LÍMITES del oráculo 53.

## Fase 160 (oráculo 54) — Resistir [FAQ p.95]
- FALLO REAL: un 6 natural en la repetición (Señor de los Istari) de una prueba de Resistir no recuperaba la Voluntad gastada; ahora sí (solo dados gastados, no gratuitos).
- Sondeo `resist6`; mutaciones RES6-OFF, RES6-ANY, RES6-TWICE detectadas. Límites en el bloque LÍMITES del oráculo 54.

## Fase 161 (oráculo 55) — Paralizar [FAQ p.99]
- FALLO REAL: un modelo con Resurrección Impía que moría Paralizado volvía Paralizado; ahora vuelve libre.
- Sondeo `urpara`; mutación URP-OFF detectada (URP-PC equivalente). Verificado por lectura: Paralizado no prueba Valor, no da ¡Mantened firmes!, no aporta Pelea ni cuerno. Límites en el bloque LÍMITES del oráculo 55.

## Fase 162 (oráculo 56) — Fuego en Bestias/Carros [FAQ p.106]
- FALLO REAL: una Bestia de Guerra o Carro en llamas se apagaba al tumbarse y gatear; ahora solo se apaga en agua.
- Sondeo `ablcrawl`; mutaciones ABL-OFF y ABL-NOEXT detectadas. Verificado por lectura: Máquina de asedio Buena no apunta si el Área daña a un amigo (p.115). Límites en el bloque LÍMITES del oráculo 56.

## Fase 163 (oráculo 57)
- FAQ p.134: en Alianza Imposible el dado de fin de partida solo se tira si la fuerza ENTERA está bajo la mitad (regresión de la Fase 156). Nuevo `matched.brokenWhole`, usado en `checkEnd`. Sondeo `impend` (IMP-END), mutaciones 2/2 detectadas.
- Regresión completa: 0 violaciones, 0 TESTFAIL.

## Fase 164 (oráculo 58)
- FAQ p.142/146: en Señores de la batalla y Contienda de campeones el Poder se recupera aunque supere el inicial si se ganó antes y se gastó. Nuevo `mightPeak` (Consejo Dudoso); tope = max(inicial, pico). Sondeo `mightrg` (MIGHT-RG), mutación detectada.
- Conformes por lectura: Fury no suma a la Cuenta de Heridas (p.142); escapados en Reconocimiento cuentan en el tablero (p.143).
- Regresión completa: 0 violaciones, 0 TESTFAIL.

## Fase 165 (oráculo 59)
- FAQ p.106: los Golpes en combate contra un jinete con Carga Monstruosa NO tiran «En medio» (solo los disparos, 1-4 montura). Eliminada la tirada en `strikeAttack0`. Sondeo `mcinway` (MC-INWAY), mutación detectada. Los sondeos MC-STRIKE de oráculos anteriores codificaban el comportamiento erróneo y se actualizaron.
- Conformes por lectura: derribo a todos los del combate (p.106), Fuerza Heroica no evita el derribo (p.73).
- Regresión completa: 0 violaciones, 0 TESTFAIL.

## Fase 166 (oráculo 60)
- FAQ p.100: el lanzador de Explosión Sobrenatural puede gastar Poder para Herir al objetivo inicial (antes no se le ofrecía). `engine/magic.js` pasa `by:m` en la tirada de Herir del objetivo inicial; los demás derribados no. Sondeo `sbmight` (SB-MIGHT), mutación detectada.
- Conformes por lectura: Protección de los Valar no protege de Pisotón/Carga de Carro/Demolición (p.99), Infundir Miedo auto-supera a quien no se mueve (p.99), Romper una sola pieza (p.100).
- Regresión completa: 0 violaciones, 0 TESTFAIL.

## Fase 167 (oráculo 61)
- Barrido de la FAQ cerrado. Conformes por lectura, sin cambios de motor: catapulta contra Bestia de Guerra tira En medio del Howdah (p.114); dispersión de asedio fuera de alcance/visión solo con Fuego en Volea (p.115); Buenos no disparan a combates (p.115); Escudo no se usa Inmovilizado/Paralizado (p.91); arma élfica no cuenta al cubrirse (p.85); Luz Cegadora usa línea de visión (p.96).
- Sin sondeo propio: volador aterriza para lanzar (p.93), Sigilo con objetos (p.110), Valar como objetivo (p.99). Pasada tr61a/b: 0 violaciones.

## Fase 168 (oráculo 62)
- FAQ p.110: Sigilo trata máquinas de asedio y cargas como terreno. El motor ya era conforme; sondeo `stalkobj` (STALK-OBJ, 16 casos) y mutación detectada. Pasada tr62a/b: 0 violaciones.
- Límites que quedan: volador debe aterrizar para lanzar (p.93; el motor es 2D sin altura) y Protección de los Valar como objetivo elegible (p.99; el motor lo excluye como objetivo).

## Fase 169 (oráculo 63)
- Libro p.99: Protección de los Valar impide ser objetivo de Poderes Y reglas especiales enemigas (A Fell Light is in Them, Riches Beyond Renown). `engine/game.js`: Luz Funesta no se ofrece sobre un modelo con Valar; Riquezas Más Allá de la Fama no actúa sobre él. Sondeo `valarsr` (VALAR-SR, con control), mutación detectada.
- FAQ p.99 conformes: auras que no apuntan directamente afectan como siempre.
- Regresión completa: 0 violaciones, 0 TESTFAIL (tr63b repetida tras robustecer el sondeo).

## Fase 170 (oráculo 64) — Inmovilizar/Transfixiar y Paralizar [Libro p.98, FAQ p.99]
- FALLO REAL corregido: un modelo Inmovilizado/Paralizado podía disparar (`canShoot`), declarar Acciones Heroicas (`heroicOptions`), llamar ¡Mantened firmes! (`standFast`) y el Inmovilizado Golpeaba al ganar un Duelo.
- Sondeo `trfx` (control + caso); 3 mutaciones detectadas. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límites (en el LÍMITES del oráculo): habilidades Activas del Inmovilizado, mitad de Lucha/Ataques al Canalizar (transfixHalf sin consumidor verificado), Compeler.

## Fase 171 (oráculo 65) — Mitad de Lucha y Ataques bajo Inmovilizar canalizado [Libro p.98]
- FALLO REAL corregido: `transfixHalf` se fijaba pero nada lo consumía; `fx` ahora aplica ceil(F/2) y ceil(A/2) mientras el modelo está Inmovilizado y el poder se canalizó.
- Sondeo `trfxh` (plain/half/end); mutación detectada (11 violaciones). Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límite restante (en el oráculo): el Inmovilizado no use habilidades Activas.

## Fase 172 (oráculo 66) — Habilidades Activas bajo Inmovilizar/Paralizar [Libro p.103]
- FALLO REAL corregido: Swift Parry (Rúmil, Activa) se usaba estando Inmovilizado; ahora se excluye (`!m.transfixed`, ya excluía Paralizado).
- Sondeo `actv`; mutación detectada. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límite (en el oráculo): el resto de habilidades Activas bajo Inmovilizar no se audita; Ancient Enemies es irrelevante (el Inmovilizado no Golpea).

## Fase 173 (oráculo 67) — Renew contra Caballería [Libro p.101]
- FALLO REAL corregido: Renew solo curaba al jinete; ahora el lanzador elige jinete o montura (`cavPart`), y si solo uno está herido, ese. Canalizado D3 sobre la parte elegida.
- Sondeo `renewcav` (12 casos); mutación detectada. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límites (en el oráculo): Refreshing Song vs Caballería (el libro no precisa), Panic Steed / Nature's Wrath conformes por lectura.

## Fase 174 (oráculo 68) — Wither y Sap Will contra Caballería [Libro p.102]
- FALLOS REALES corregidos: Wither (Fuerza) y Sap Will (Voluntad) solo afectaban al jinete; ahora el lanzador elige jinete o montura (`cavPart`).
- Sondeo `cavpick` (16 casos); dos mutaciones detectadas. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límites (en el oráculo): Shatter, Terrifying Aura canalizado (3D6), Wrath of Bruinen en agua, Valar canalizado.

## Fase 175 (oráculo 69) — Shatter / Your Staff Is Broken [Libro p.102]
- FALLO REAL corregido: el arma destruida conservaba `elven`/`lance`; ahora pierde todas sus reglas asociadas (élfica, lanza, forjada).
- Sondeo `shatter` (4 casos efectivos de Shatter); mutación detectada. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límite (en el oráculo): Your Staff Is Broken corregido igual pero sin sondeo (sin opciones de lanzamiento en el escenario de pruebas); Shatter sobre escudo/arco/estandarte.

## Fase 176 (oráculo 70) — Enrage Beast temporal [Libro p.99]
- FALLO REAL corregido: los bonificadores de Lucha/Ataques/Fuerza/Valor (+2, +3 canalizado) eran permanentes; ahora se retiran en la Fase Final (`enrageN`) antes del impacto F10.
- Sondeo `enrage` (8 casos, ENRAGE-UP/END); mutación detectada. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Pendiente (oráculo 71): comprobar que los demás efectos temporales de magia expiran (Blinding Light, Enchanted Blades, Shroud of Shadows, Fury).

## Fase 177 (oráculo 71) — Los efectos Temporales terminan si el lanzador cae [Libro p.96]
- FALLO REAL corregido: Inmovilizar/Compeler, Enchanted Blades, Shroud of Shadows y Protection of the Valar persistían tras morir o salir el lanzador. Nuevo `casterGone` (magic.js, registra `tmpFx` en cada lanzamiento Temporal) con gancho en `removeModel` (game.js); no deshace si otro lanzador vivo mantiene el mismo efecto.
- Sondeo `castergone` (16 casos, KEEP/END); mutación detectada. Regresión completa: 0 violaciones, 0 TESTFAIL.
- Límites (en el oráculo): Bladewrath y Enrage Beast no se deshacen; los de Agotamiento sobre otros (Fury, Auras) conformes por lectura.

## Fase 178 — Oráculo 72: pruebas múltiples de Valor [Libro p.55]
- Fallo real: si un modelo pasaba una prueba de Valor por una regla (Terror, A Fell Light is in Them), el motor le hacía repetirla en cada carga/uso posterior del mismo turno. El libro: pasa automáticamente las siguientes por la misma regla ese turno (ej. Aragorn y los dos Nazgûl).
- Corrección (`engine/game.js`): marcas `terrPassT`/`auraPassT`/`fellPassT` = turno; la carga contra Terror y Fell Light las respetan.
- Sondeo `multicourage` (8 casos, con control sin marca); mutación detectada. Regresión completa 0 violaciones, 0 TESTFAIL. Sonda sr-terror del oráculo 23 reinicia la marca (objetos reutilizados del pool).
- Conforme por lectura: Ruptura (Punto de Ruptura, Valor al inicio del movimiento, ¡Mantened firmes! solo Héroes que ya pasaron y movieron, Héroes trabados no prueban), Desafío Heroico (D3 Poder al matar, rango, rechazo).
- LÍMITE: solo Terror y Fell Light auditados para «pasa una, pasa todas»; otras reglas que provocan Valor sin sondeo.

## Fase 179 — Caballería (lectura, sin cambios de motor) [Libro p.56-64]
Leído frase a frase y conforme con el motor: Monturas Separadas (Valor de la montura, A/C = 0 huye, sin remontar), desmontar (automático, sin entrar en combate, la montura no mueve más), disparos (D6 1-3 montura), Carga de Caballería (Ataque extra/Derribar solo contra Infantería, no vs Barrera), Magia sobre Caballería, Puntos de Ruptura (jinete + montura = 1 baja), terreno difícil x4 sin bonos de carga, saltos/saltos largos (D6=1 jinete derribado), descenso (impactos F3 y Jinete Arrojado), Tabla de Jinete Arrojado, poni (Valor para cargar), Caballería derribada = Derribado. Sin discrepancias.
LÍMITE: escaleras/puertas/agua para Caballería dependen de acuerdo entre jugadores (no modelado); Nadar de Caballería (p.109) no revisado aún.

## Fase 180 — Nadar, Objetos, Pasajeros, Centinelas (lectura, sin cambios) [Libro p.109-112]
Conformes con el motor: Tabla de Nadar y modificadores (montado +1, armadura pesada/enana -1, pesada enana -2, escudo -1, estandarte -1), agua somera/profunda, Tumbado en agua (somera: prueba al inicio del siguiente Movimiento; profunda: inmediata con -1), Objetos Ligeros/Pesados (Defensa ≤ ½ Fuerza del portador), Pesado = mitad de Movimiento salvo 2+ portadores, soltar antes de cargar, Caballería solo Jinete Experto recoge ligeros, Monstruos tratan Pesados como Ligeros, Pasajeros (Arrojado automático), Tabla de Centinelas y alarma.
LÍMITE: Tumbado en agua somera de un Warg/Monstruo no tiene sondeo propio; Pasajeros y Centinelas con sondeos de oráculos anteriores.

## Fase 181 — Máquinas de Asedio (lectura, sin cambios) [Libro p.113-116]
Conformes: movimiento (3 modelos, 2 = mitad, Monstruo = 3), disparo (2 tripulantes sin trabar, pequeña 1), alcance 48", Fuego Indirecto (Volley), Tabla de Dispersión (1 Wide: modelos del propio tirador/Asedio a 6"; 2-5 Slight: elige el rival entre sus modelos a 6"; 6 exacto), En medio, herida de Campo (Tumbado + muerte directa, Destino único, D10/H10 mitad de Heridas), Veterano de Asedio (Poder en impactar/herir/dispersión), Tripulación sin entrenar (solo 6).
LÍMITE: «Heridas a mitad de Heridas para objetivo D10/W≥10» y «tripulación sin entrenar» sin sondeo dedicado en este oráculo (probados en oráculos anteriores).

## Fase 182 — Asalto a la fortaleza (lectura, sin cambios) [Libro p.122-123]
Conformes: atacar puertas (solo F≥5 al disparar), escalas (objeto pesado, se alzan solas al tocar el muro, D8/2H, pierden Duelos), combate en escala como a través de Barrera, caída 1-3 y modelos de abajo 1-3, empujar escalas (4+, +1 ayudante, -1 por modelo en la escala, Monstruo ±3, gasta el movimiento), ariete (1 Ataque automático, F = mayor + 1 por portador adicional, máx 10, repite herir si >10).
Con esto queda recorrido todo el reglamento (Fases 140-182). Pendiente solo lo listado como LÍMITE en el oráculo (reglas de escenario concretas, poderes no probados, acuerdos entre jugadores).

## Fase 183 — Oráculo 73: Desafío Heroico, Shatter, Your Staff Is Broken [Libro p.73, p.102]
- Sin cambios de motor: tres sondeos nuevos, todos conformes y con mutación detectada.
  - `chalwin`: el Desafío solo contra Héroe del mismo Rango o superior (48 casos); D3 de Poder (puede superar el inicial) solo para quien da el golpe final al rival del Desafío; otro Héroe o sin Desafío no gana nada.
  - `shatpick`: Shatter sobre escudo (-1 Defensa), arco y estandarte destruye solo ese objeto y el arma sigue.
  - `ysib`: Your Staff Is Broken deja el bastón desarmado y sin reglas especiales; Guanteletes Metálicos lo protegen.
- LÍMITE (en el oráculo): Shatter sobre armadura no se modela; Desafío «deben cargarse entre sí / otros no pueden cargarlos» sin sondeo en partida; Valor múltiple solo Terror y Fell Light.
- Regresión completa 0 violaciones, 0 TESTFAIL.

## Fase 184 — Oráculo 74: Valor múltiple generalizado y Desafío Heroico [Libro p.54, p.73]
- Fallo real (generalización de la Fase 178): solo Terror y Fell Light respetaban «si pasa una prueba por una regla especial, pasa automáticamente las siguientes por la misma regla ese turno». Ahora `courageTest` lo aplica a Eldamar Madrigal, Maldito, Mindless Killers, cargar contra invisible, Broken Mind, Dragon-sickness, Always more where they came from, Horn of Gondor y poni; Instinto de Supervivencia (excepción expresa del libro) y la prueba de Ruptura quedan fuera.
- Sondeos nuevos: `multicourage2` (11 reglas × control; mutaciones detectadas) y `chalcharge` (ningún otro modelo puede cargar a un Héroe del Desafío; control sin Desafío sí; mutación detectada).
- LÍMITE (en el oráculo): Valor múltiple sin cubrir en quitarse el Anillo, asedio (detonar, cabezas cortadas) y estampida; «deben cargarse entre sí» sin sondeo en partida.
- Regresión completa 0 violaciones, 0 TESTFAIL.

## Fase 185 — Oráculo 75: Valor múltiple en Anillo/asedio/estampida y Desafío «deben cargarse» [Libro p.54, p.73, p.82]
- Corrección: `MULTI_COURAGE` ampliada a estampida (con y sin tripulación), quitarse el Anillo, detonar carga y detonación desesperada (el libro no declara excepción; la de Instinto de Supervivencia sigue fuera).
- Sondeos: `multicourage2` pasa a 16 reglas (32 casos con control; mutación detectada) y `chalmust` nuevo (con Desafío y rival al alcance solo cargar al rival; sin Desafío o fuera de alcance, otras acciones; mutación detectada).
- LÍMITE (en el oráculo): Valor múltiple de «cabezas cortadas» (asedio) sin sondeo; Shatter sobre armadura no se modela.
- Regresión completa 0 violaciones, 0 TESTFAIL.
