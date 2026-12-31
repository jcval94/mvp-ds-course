// Lo que dice cada personaje de la Calle del puesto (calle jugable, pedido del autor el 31 dic 2026).
// Al tocarlo (clic, toque, o Enter con Paco enfrente): 1.ª vez su frase, 2.ª vez la segunda frase con un guiño al
// tema, 3.ª vez la página baja a la lección. Al pasar Paco por enfrente, el personaje reacciona (r).
// Las claves son los id de labs-calle-fondos.js («nivel/tema», o «1/canaca» y «1/senora») y los de los paseantes
// que dibuja labs-calle-juego.js. Todas las frases son propias; los textos visibles los decide el autor.
// n: nombre para el lector de pantalla · f: dos frases · g: guiño al tema · r: reacción al pasar.
(function () {
  window.TADS_CALLE_DIALOGOS = {
    puesto: { n: "Don Juan en su puesto", f: ["¿Qué te sirvo, Paco? ¿Pastor o suadero?", "Primero el encargo, luego los tacos. Así es la chamba."], g: "Cada farol es un encargo: Delegar, Verificar y Firmar.", r: "¡Órale, Paco, a trabajar!" },

    // Nivel 1
    "1/canaca": { n: "Casa con el letrero de Canaca", f: ["¿Que si soy el hijo del dueño? Pregúntele a mi papá.", "Sí, es el 6630-6-71-3333."], g: "¿Le crees? Antes de usar un dato, verifica la fuente.", r: "¡Yo conozco al dueño, joven!" },
    "1/senora": { n: "Señora de los tacos de canasta", f: ["¡Tacos de canasta! Papa, frijol y chicharrón.", "¿De cuál? El de chicharrón vuela, el de papa siempre sobra."], g: "Papa, frijol y chicharrón: tres valores de una variable categórica.", r: "¡Sudaditos, joven!" },
    "1/alfabetizacion": { n: "Puesto de revistas", f: ["¡Lleve el periódico, la revista, el crucigrama!", "Esa portada dice «¡se duplicó!», pero la gráfica empieza en 98."], g: "Antes de creerle a una gráfica, mira dónde empieza el eje.", r: "¡Las noticias de hoy, calientitas!" },
    "1/calidad-datos": { n: "Camioneta del fierro viejo", f: ["¡Fierro viejo que vendan! Colchones, refrigeradores, estufas…", "¿Una base de datos con duplicados y celdas vacías? También se compra."], g: "Lo que unos tiran como basura, otros lo limpian: calidad de datos.", r: "¡Se compraaa…!" },

    // Nivel 2
    "2/resumen-numerico": { n: "Báscula del mercado", f: ["¡Kilo de a kilo, marchanta!", "Este «kilo» pesa 940 gramos. Pero el promedio de la semana sí da un kilo."], g: "Una báscula honesta en promedio puede fallar en cada bolsa: mira también la dispersión.", r: "¿Qué le damos, güero?" },
    "2/distribuciones": { n: "Fruta apilada", f: ["¡Pásele, pásele, que se acaba!", "Las acomodé por tamaño y me salió una campana. ¿Usted cree?"], g: "Apilar por tamaño es hacer un histograma.", r: "¡Pruebe la mandarina!" },
    "2/comparacion-visual": { n: "Tienda de modas", f: ["El maniquí no se decide: ¿azul o blanco?", "Ponlos lado a lado y con la misma luz. Así sí se compara."], g: "Para comparar, misma escala y mismo fondo.", r: "¡Nueva temporada!" },
    "2/valores-atipicos": { n: "Luchador", f: ["¡Yo no soy de este barrio!", "Mido el doble que todos aquí. ¿Soy un error o el campeón?"], g: "Un dato atípico no se borra sin preguntar por qué está ahí.", r: "¡Aquí se respeta al enmascarado!" },
    "2/silla": { n: "Señor en silla de ruedas", f: ["Me estoy yendo por la banqueta.", "Con permiso, joven, que voy por mi carril."], g: "Cada quien a su paso: la media de velocidades no describe a nadie.", r: "¡Buenas, joven!" },

    // Nivel 3
    "3/probabilidad-basica": { n: "Lotería", f: ["¡Corre y se va corriendo! ¡El que le cantó a San Pedro!", "Llevo tres juegos esperando el gallo. Ya me toca, ¿verdad?"], g: "No «ya te toca»: cada carta sale con probabilidad 1 de 54, siempre.", r: "¡Una carta, una carta!" },
    "3/muestreo": { n: "Señora de las probaditas", f: ["¿Le doy a probar, güerito?", "Una probadita del borde de la olla no le dice cómo está el fondo."], g: "Una muestra sirve si representa a toda la olla, no solo a la orillita.", r: "¡Pruébele sin compromiso!" },
    "3/incertidumbre": { n: "Camión del gas", f: ["¡El gaaas!", "Paso entre las 9 y las 11. Bueno, entre las 8 y las 2."], g: "Un intervalo honesto dice qué tan seguro estás de la hora.", r: "¡Gaaas, gaaas!" },
    "3/pruebas-hipotesis": { n: "Puesto de tres por diez", f: ["¡Tres por diez, tres por diez!", "Antes eran a tres pesos cada uno. ¿Oferta o puro cuento?"], g: "Una prueba de hipótesis pregunta si la diferencia es real o es suerte.", r: "¡Aproveche, aproveche!" },
    "3/miedo": { n: "Señor rodeado de policías", f: ["Tengo miedo.", "¡Ya les dije que yo nomás venía por las tortillas!"], g: "Se supone inocente hasta que la evidencia diga otra cosa: así empieza una prueba de hipótesis.", r: "¡Joven, usted me vio!" },

    // Nivel 4
    "4/relacion-visual": { n: "Tendedero", f: ["La ropa baila con el viento.", "Entre más viento, más se mueve. Lo ves sin hacer cuentas."], g: "Una buena gráfica muestra la relación antes que cualquier número.", r: "¡Fush, fush!" },
    "4/correlacion": { n: "Carrito del camotero", f: ["¡Fiiiiu!", "Cada vez que silbo, hace frío. ¿Mi silbato enfría la calle?"], g: "Que dos cosas pasen juntas no quiere decir que una cause la otra.", r: "¡Camotes calientitos!" },
    "4/confusion": { n: "Aguas frescas", f: ["¿De jamaica, horchata o limón?", "Cuando vendo más aguas también se venden más helados. Ni nos conocemos."], g: "El calor mueve las dos ventas: es la variable que confunde.", r: "¡Bien fría, joven!" },
    "4/tablas-cruzadas": { n: "Jugadores de dominó", f: ["¡Capicúa!", "Anota cuántas ganó cada quien y con qué ficha cerró."], g: "Contar por jugador y por ficha es una tabla cruzada.", r: "¡Ahorcado el seis!" },

    // Nivel 5
    "5/sql-preguntas": { n: "Ciber", f: ["¿Cuánto por hora? Quince pesos, joven.", "Máquina 2 libre. Bueno, eso dice la libreta."], g: "Preguntarle bien a una tabla es pedir solo lo que necesitas.", r: "¡Ciber abierto!" },
    "5/relaciones-joins": { n: "Tamalera", f: ["¡Tamales oaxaqueños, calientitos!", "¿Torta de tamal? Es un tamal unido a un bolillo."], g: "La guajolota: dos tablas unidas por una llave. Eso es un JOIN.", r: "¡Hay de verde y de rajas!" },
    "5/sql-analitico": { n: "Torre del reloj", f: ["¡Dong!", "Cada hora doy una campanada y resumo lo que pasó en la plaza."], g: "Un resumen por ventana de tiempo: funciones de ventana.", r: "Tic, tac…" },
    "5/calidad-procedencia": { n: "Diablero con cajas", f: ["¡Ahí va el golpe!", "¿De qué bodega viene esta caja? Si nadie lo anotó, ni yo sé."], g: "Saber de dónde viene cada dato es su procedencia.", r: "¡Con permiso, con permiso!" },

    // Nivel 6
    "6/regresion-lineal": { n: "Pirámide", f: ["Cada escalón sube lo mismo.", "Si sabes cuántos escalones subiste, sabes qué tan alto vas."], g: "Subir parejo es una recta: eso es una regresión lineal.", r: "Uff, cuántos escalones." },
    "6/regresion-multiple": { n: "Tortería", f: ["¿Con todo, joven?", "El precio sube con el jamón, el queso y el aguacate. Todo junto."], g: "Varias variables explican el precio: regresión múltiple.", r: "¡Tortas de la casa!" },
    "6/modelos-interpretables": { n: "Organillero", f: ["¿Una cooperación para la música?", "Aquí todo se ve: giro la manivela y sale la canción."], g: "Un modelo interpretable deja ver cómo llega a su respuesta.", r: "La-la-ri-la…" },
    "6/preparacion-variables": { n: "Carrito de elotes", f: ["¿Con mayonesa, queso y chile?", "El mismo elote cambia según cómo lo preparas."], g: "Preparar variables: cada ingrediente transforma el dato.", r: "¡Elotes, esquites!" },

    // Nivel 7
    "7/particion-datos": { n: "Panadería", f: ["¡Pan calientito!", "Unos panes los pruebo yo, otros los vendo. Nunca los mismos."], g: "Lo que pruebas no se vende: entrenamiento y prueba separados.", r: "¡Salió la concha!" },
    "7/matriz-confusion": { n: "Cartel de lucha libre", f: ["¡Técnico contra rudo, esta noche!", "El réferi dijo que el rudo era técnico. Error tipo… ¿cuál?"], g: "Contar aciertos y confusiones por tipo es la matriz de confusión.", r: "¡Lucha, lucha!" },
    "7/curvas-calibracion": { n: "Voladores", f: ["Bajamos girando: trece vueltas cada uno.", "Cuatro voladores por trece vueltas: cincuenta y dos. Si no, algo salió mal."], g: "Calibrar es que lo que prometes coincida con lo que pasa.", r: "¡Fiu, fiu, fiu!" },
    "7/generalizacion": { n: "Mariachis", f: ["¿Le tocamos una, joven?", "Esa no la ensayamos, pero ahí va."], g: "Generalizar es tocar bien la canción que no ensayaste.", r: "¡Ay, ay, ay, ay!" },

    // Nivel 8
    "8/clustering": { n: "Puestos del tianguis", f: ["¡Lleve, lleve!", "Yo acomodé lo rojo aquí y lo claro allá. Nadie me dijo cómo."], g: "Agrupar lo parecido sin etiquetas es clustering.", r: "¡Barato, barato!" },
    "8/reduccion-dimensional": { n: "Alebrije", f: ["¿Soy perro, gallo o lagartija?", "Tengo de todo, pero con verme una vez ya me reconoces."], g: "Resumir muchas variables en pocas sin perder la forma: reducción de dimensiones.", r: "Grrr… cocorocó." },
    "8/deteccion-anomalias": { n: "Tele de noticias", f: ["¡Avistamiento extraño en la colonia!", "Puede ser un ovni… o una mosca en la cámara."], g: "Una anomalía primero se revisa: ¿es real o es falla del sensor?", r: "Última hora…" },

    // Nivel 9
    "9/series-tiempo": { n: "Volcán", f: ["Fuuu… una fumarola.", "Exhalo a ratos. Si me miras todos los días, ves mi ritmo."], g: "Lo que cambia con el tiempo se lee en orden: serie de tiempo.", r: "Fuuu…" },
    "9/validacion-temporal": { n: "Ofrenda", f: ["Una vela por cada año.", "No pongas la foto del año que viene; todavía no pasa."], g: "Para validar en el tiempo, nunca uses el futuro para adivinar el pasado.", r: "Huele a cempasúchil." },
    "9/ab-testing": { n: "Dos fondas", f: ["¡Comida corrida, setenta y cinco!", "La de al lado cobra ochenta y tiene más gente. ¿Será el precio o la suerte?"], g: "Compara con clientes repartidos al azar: así es una prueba A/B.", r: "¡Pásele a comer!" },
    "9/experimentacion": { n: "Piñata", f: ["¡Dale, dale, dale!", "Con los ojos tapados y vueltas al azar, nadie hace trampa."], g: "Asignar al azar quita la trampa: así se experimenta.", r: "¡No pierdas el tino!" },

    // Nivel 11
    "11/etica-sesgo": { n: "Puerta con catrina", f: ["Todos somos calaveras.", "Debajo del sombrero, todos iguales. Arriba, ya no tanto."], g: "El sesgo se esconde en lo que decides medir.", r: "Je, je, je." },
    "11/comunicacion": { n: "Sonidero", f: ["¡Saludos a toda la banda del Nivel 11!", "Si no te oyen al fondo, no importa qué tan buena sea la canción."], g: "Comunicar es hablarle a quien te escucha, no a ti.", r: "¡Pum, pum, pum!" },
    "11/reproducibilidad": { n: "Abuelita con molcajete", f: ["Mijo, la receta se escribe.", "«Un poquito de sal» no lo repite nadie. Dos pizcas, sí."], g: "Si no se escribe con precisión, no se repite: reproducibilidad.", r: "¿Ya comiste, mijo?" },
    "11/mini-proyecto": { n: "Kermés", f: ["¡Pásele a la kermés!", "Cada puesto, un juego. Tu proyecto, igual: una pieza a la vez."], g: "Un mini proyecto junta todo lo del nivel.", r: "¡Canicas, aros, lotería!" },

    // Nivel 12
    "12/apis-servicio": { n: "Taquera", f: ["¡Dos de pastor!", "Tú pides, yo sirvo. No necesitas saber cómo gira el trompo."], g: "Pides y te sirven sin ver la cocina: eso es una API.", r: "¿Con todo?" },
    "12/empaquetado": { n: "Diablito con cajas", f: ["¡Con permiso, con permiso!", "Todo bien empacado llega igual a cualquier colonia."], g: "Empaquetar es que tu código llegue igual a cualquier máquina.", r: "¡Golpe, golpe!" },
    "12/integracion-entrega": { n: "Microbús Ruta 4", f: ["¡Súbale, súbale, hay lugares!", "No arranco hasta que todos pagaron y se sentaron."], g: "Integrar y entregar: se sale solo cuando todas las pruebas pasan.", r: "¡Bajan, bajan!" },
    "12/operabilidad-minima": { n: "Castillo de fuegos", f: ["¡Ahí va la rueda!", "Si una rueda no prende, ¿quién se entera antes de que se acabe la fiesta?"], g: "Operar un sistema es enterarte de la falla antes que tu cliente.", r: "¡Pshhh!" },

    // Nivel 13
    "13/modelo-sistema": { n: "Escenario de feria", f: ["¡Bienvenidos a la feria!", "El cantante es bueno, pero sin luces, sonido y escenario no hay show."], g: "El modelo es el cantante; el sistema es todo lo demás.", r: "¡Probando, probando!" },
    "13/contexto-conocimiento": { n: "La Llorona", f: ["¡Ay, mis hijos!", "¿Dónde los dejé? Nadie me dio contexto."], g: "Sin contexto, hasta la mejor respuesta se pierde.", r: "Ayyy…" },
    "13/loops-estado": { n: "Tele con el partido", f: ["¡GOOOL!", "La ola: cada quien se para cuando le toca y le pasa el turno al de al lado."], g: "Repetir pasos guardando en qué vas: un loop con estado.", r: "¡Uuuh!" },
    "13/harness-entorno": { n: "Charro con su reata", f: ["Con la reata se guía al caballo, no se le carga.", "Sin reata, el caballo hace lo que quiere."], g: "El arnés guía al agente: le da límites y herramientas.", r: "¡Ajúa!" },

    // Nivel 14
    "14/readiness-operativo": { n: "Casa con tinacos", f: ["¿Hay agua?", "Antes de abrir la llave, revisa el tinaco."], g: "Antes de operar, revisa que todo esté listo.", r: "Glu, glu." },
    "14/monitoreo": { n: "Poste de altavoces", f: ["Prueba de altavoces. Uno, dos.", "Si nadie revisa que suenen, el día que se necesiten no van a sonar."], g: "Monitorear es revisar antes de que haga falta.", r: "Uno, dos…" },
    "14/incidentes": { n: "Patrulla", f: ["¡Fiu! Reporte de incidente.", "¿Quién atiende, en cuánto tiempo y quién avisa al vecino?"], g: "Un incidente se atiende con dueños y tiempos claros.", r: "¡Circulando, circulando!" },
    "14/entrega-responsable": { n: "Señora de los tacos", f: ["¡Ya se acabaron!", "Mejor aviso que no hay, a vender tacos fríos."], g: "Entregar responsable: avisar a tiempo lo que no se puede.", r: "¡Mañana hay más!", final: "¡Ya se acabaron!… menos estos dos, que te guardé." },
  };
})();
