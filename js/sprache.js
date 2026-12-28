// Sprachen der Seite: Englisch steht im HTML, die anderen hier. Vorgabe ist die Sprache des Browsers, gespeichert wird nichts.
// data-t = Textinhalt, data-t-label = aria-label, data-t-alt = Bildbeschreibung. Texte nur als Text einsetzen, nie als HTML.
var NW = window.NW || {};
window.NW = NW;

NW.texte = {
  de: {
    titel: 'NEOWARD: Tower Defense für die Meta Quest 3',
    sprung: 'Zum Inhalt', sprache: 'Sprache',
    nav_trailer: 'Trailer', nav_welten: 'Welten', nav_takt: 'Türme', nav_bosse: 'Bosse', nav_bilder: 'Bilder',
    store: 'Im Store ansehen', store_kurz: 'Zum Store', trailer_an: 'Trailer ansehen',
    h1: 'Tower Defense in Lebensgröße',
    held: 'Du stehst selbst im Level, baust Türme neben die Bahn und schießt mit. 20 Missionen, sechs Türme, fünf Bosse.',
    fuer: 'Für Meta Quest 3 und 3S',
    welten_h: 'Vier Welten',
    welten_p: 'Aus jeder Welt ein Augenblick aus dem Spiel. Zieh am Bild, um dich umzusehen.',
    rund_hilfe: 'Rundblick aus dem Spiel. Mit Ziehen oder den Pfeiltasten umsehen.',
    w1: 'Horizont', w1_p: 'Mission 1 bis 5. Hier lernst du bauen und schießen. Der erste Boss kommt in Mission 3.',
    w2: 'Nexus', w2_p: 'Mission 6 bis 10. Die Bahnen laufen übereinander und enden meist an zwei verschiedenen Stellen.',
    w3: 'Abgrund', w3_p: 'Mission 11 bis 15. Die Bahnen laufen an den Wänden entlang oder fallen senkrecht nach unten.',
    w4: 'Zenit', w4_p: 'Mission 16 bis 20. Die Bahnen drehen sich auf den Kopf und laufen über dich hinweg.',
    takt_h: 'Die Türme schießen im Takt',
    takt_p: 'Im Spiel läuft immer Musik, und die Türme schießen passend zum Beat. Hier kannst du es ausprobieren: Ton an und ein paar Türme einschalten. Helle Felder sind Schüsse. Ab vier Türmen hörst du das ganze Stück. Wenn du auf die Discs klickst, schießt du selbst.',
    buehne_bild: 'Ein Level aus dem Spiel. Discs fliegen über die Bahn, Türme auf beiden Seiten schießen auf sie.',
    ton_an: 'Ton einschalten', ton_aus: 'Ton ausschalten', ton_laedt: 'Ton lädt …', ton_fehlt: 'Ton lässt sich hier nicht laden',
    pult_tipp: 'Klick auf die Felder, um den Rhythmus zu ändern.', musik_laut: 'Musiklautstärke',
    musik: 'Stück', pult_neu: 'Zurücksetzen', schritt: 'Schritt', an: 'an', aus: 'aus',
    t_arrow: 'Gatling', t_ice: 'Kryo-Blaster', t_fire: 'Plasmawerfer', t_chain: 'Tesla-Spule', t_sniper: 'Railgun', t_mortar: 'Raketenwerfer',
    kampf_h: 'Du schießt selbst mit',
    kampf_p: 'Du stehst direkt neben der Bahn. Am Anfang hast du eine Pistole, später kommen Gewehr und Granatwerfer dazu. Die meisten normalen Gegner schaffen deine Türme allein. Kümmere dich lieber um die Anführer, das sind die mit dem weißen Ring. Erwischst du einen davon, wird seine Gruppe kurz langsamer.',
    k1: 'Türme überladen', k1_p: 'Schieß etwa eine Sekunde lang auf einen eigenen Turm. Danach feuert er sechs Sekunden lang schneller und macht mehr Schaden.',
    k2: 'Kombos', k2_p: 'Viele Abschüsse kurz hintereinander zählen als Kombo und bringen extra Essenz. Damit baust du weiter.',
    k3: 'Von oben bauen', k3_p: 'Wenn dir unten der Überblick fehlt, wechselst du nach oben und baust von dort.',
    fallen_h: 'Drei Fallen für die Bahn',
    f1: 'Laserzaun', f1_p: 'Macht Schaden und bremst alles, was durchfliegt.',
    f2: 'Stoßplatte', f2_p: 'Wirft Gegner ein Stück zurück. Du kannst sie auch mit einem Schuss auslösen.',
    f3: 'Pulsmine', f3_p: 'Explodiert, wenn Gegner darüberfliegen. Zündest du sie selbst mit einem Schuss, macht sie 50 % mehr Schaden.',
    boss_h: 'Fünf Bosse',
    boss_p: 'Ein Boss besteht aus 64 bis 136 Discs, die um einen Kern fliegen. Schieß ein Loch in den Schwarm und dann auf den Kern. Hier kannst du es ausprobieren.',
    boss_los: 'Klicken oder tippen zum Schießen', boss_tot: 'ist besiegt', boss_von: 'Boss {n} von 5', boss_alle: 'Alle fünf Bosse besiegt',
    puls: 'Pulsar', vey: 'Rotor', kael: 'Polaris', orun: 'Mahlstrom', kern: 'Argus',
    bilder_h: 'Screenshots', zurueck: 'Zurück', weiter: 'Weiter', zu: 'Schließen', gross: 'Bild groß ansehen',
    fakten_h: 'Das ist drin',
    a1: 'Kampagne', a1_p: '20 Missionen in vier Welten',
    a2: 'Türme', a2_p: 'Gatling, Kryo-Blaster, Plasmawerfer, Tesla-Spule, Railgun und Raketenwerfer. Voll ausgebaut wählst du für jeden eine von zwei Spezialisierungen.',
    a3: 'Ausbau', a3_p: 'Skillbäume für jeden Turm und jede Falle. Manche Fähigkeiten wirken stärker, wenn zwei Türme zusammenarbeiten.',
    a4: 'Wertung', a4_p: 'Punkte, Bestwert und bis zu drei Sterne für jede Mission',
    a5: 'Sprachen', a5_p: 'Texte auf Deutsch, Englisch, Französisch und Spanisch, Stimmen auf Deutsch und Englisch',
    a6: 'Brille', a6_p: 'Meta Quest 3 und 3S, mit Touch-Controllern',
    ende_h: 'Erhältlich im Meta Horizon Store', ende_p: 'Für Meta Quest 3 und 3S.',
    solo: 'NEOWARD wird von einem Solo-Entwickler gemacht. Fragen, Fehler und Wünsche sind willkommen.',
    kontakt: 'Kontakt', datenschutz: 'Datenschutz', impressum: 'Impressum',
    alt_glut: 'Blick über das Gewehr auf eine volle Bahn in Welt IV',
    alt_turm: 'Der Lichtturm am Ende der Bahn. Jeder Ring steht für ein Leben.',
    b_visier: 'Welt II, der Laser auf einem Schwarm vor dem Portal',
    b_flut: 'Welt II, zwei Portale und ein Schwarm auf der Bahn',
    b_reihe: 'Welt I, Türme neben der Rampe',
    b_falle: 'Discs im Laserzaun',
    b_fall: 'Welt III, eine Disc wird zerschnitten',
    b_boss: 'Polaris, der Boss von Welt II',
    b_glut: 'Welt IV, der Lichtturm und die größte Welle des Spiels',
    b_steil: 'Welt III, Portal und zwei senkrechte Bahnen',
    b_kugel: 'Der letzte Boss',
    b_rampe: 'Welt I, Discs direkt vor der Plattform',
    b_turm: 'Ein Raketenwerfer neben der Bahn',
    b_licht: 'Der Lichtturm in Welt I'
  },
  fr: {
    titel: 'NEOWARD : tower defense pour Meta Quest 3',
    sprung: 'Aller au contenu', sprache: 'Langue',
    nav_trailer: 'Bande-annonce', nav_welten: 'Mondes', nav_takt: 'Tours', nav_bosse: 'Boss', nav_bilder: 'Images',
    store: 'Voir dans le Store', store_kurz: 'Le jeu', trailer_an: 'Voir la bande-annonce',
    h1: 'Un tower defense grandeur nature',
    held: 'Tu es debout dans le niveau, tu construis des tours au bord de la voie et tu tires toi aussi. 20 missions, six tours, cinq boss.',
    fuer: 'Pour Meta Quest 3 et 3S',
    welten_h: 'Quatre mondes',
    welten_p: 'Un instant du jeu dans chaque monde. Fais glisser l’image pour regarder autour de toi.',
    rund_hilfe: 'Panorama du jeu. Fais glisser ou utilise les flèches pour regarder autour de toi.',
    w1: 'Horizon', w1_p: 'Missions 1 à 5. Tu y apprends à construire et à tirer. Le premier boss arrive dans la mission 3.',
    w2: 'Nexus', w2_p: 'Missions 6 à 10. Les voies passent les unes au-dessus des autres et finissent le plus souvent à deux endroits différents.',
    w3: 'Abîme', w3_p: 'Missions 11 à 15. Les voies longent les murs ou tombent à la verticale.',
    w4: 'Zénith', w4_p: 'Missions 16 à 20. Les voies se retournent et passent au-dessus de ta tête.',
    takt_h: 'Les tours tirent en rythme',
    takt_p: 'Il y a toujours de la musique dans le jeu, et les tours tirent en rythme. Tu peux essayer ici : active le son et allume quelques tours. Les cases claires sont des tirs. À partir de quatre tours, tu entends le morceau en entier. Si tu cliques sur les disques, c’est toi qui tires.',
    buehne_bild: 'Un niveau du jeu. Des disques filent sur la voie, des tours leur tirent dessus des deux côtés.',
    ton_an: 'Activer le son', ton_aus: 'Couper le son', ton_laedt: 'Chargement du son…', ton_fehlt: 'Impossible de charger le son ici',
    pult_tipp: 'Clique sur les cases pour changer le rythme.', musik_laut: 'Volume de la musique',
    musik: 'Morceau', pult_neu: 'Réinitialiser', schritt: 'Pas', an: 'activé', aus: 'désactivé',
    t_arrow: 'Gatling', t_ice: 'Blaster cryo', t_fire: 'Lance-plasma', t_chain: 'Bobine Tesla', t_sniper: 'Railgun', t_mortar: 'Lance-roquettes',
    kampf_h: 'Toi aussi, tu tires',
    kampf_p: 'Tu es juste à côté de la voie. Tu commences avec un pistolet, le fusil et le lance-grenades arrivent plus tard. Tes tours s’en sortent seules avec la plupart des ennemis normaux. Occupe-toi plutôt des meneurs, ceux qui ont un anneau blanc. Si tu en abats un, son groupe ralentit un instant.',
    k1: 'Surcharger une tour', k1_p: 'Tire environ une seconde sur une de tes tours. Pendant six secondes, elle tire plus vite et fait plus de dégâts.',
    k2: 'Combos', k2_p: 'Beaucoup d’ennemis abattus en peu de temps, ça compte comme un combo et ça rapporte de l’essence en plus. Elle te sert à construire.',
    k3: 'Construire d’en haut', k3_p: 'Si tu n’y vois pas assez d’en bas, passe à la vue d’en haut et construis de là.',
    fallen_h: 'Trois pièges pour la voie',
    f1: 'Clôture laser', f1_p: 'Fait des dégâts et ralentit tout ce qui passe.',
    f2: 'Plaque de poussée', f2_p: 'Renvoie les ennemis en arrière. Tu peux aussi la déclencher d’un tir.',
    f3: 'Mine à impulsion', f3_p: 'Explose quand des ennemis passent dessus. Si tu la fais sauter toi-même d’un tir, elle fait 50 % de dégâts en plus.',
    boss_h: 'Cinq boss',
    boss_p: 'Un boss, c’est 64 à 136 disques qui volent autour d’un noyau. Fais un trou dans l’essaim, puis vise le noyau. Tu peux essayer ici.',
    boss_los: 'Clique ou touche pour tirer', boss_tot: 'est vaincu', boss_von: 'Boss {n} sur 5', boss_alle: 'Les cinq boss sont vaincus',
    puls: 'Pulsar', vey: 'Rotor', kael: 'Polaris', orun: 'Maelström', kern: 'Argus',
    bilder_h: 'Captures d’écran', zurueck: 'Précédent', weiter: 'Suivant', zu: 'Fermer', gross: 'Agrandir l’image',
    fakten_h: 'Contenu du jeu',
    a1: 'Campagne', a1_p: '20 missions dans quatre mondes',
    a2: 'Tours', a2_p: 'Gatling, Blaster cryo, Lance-plasma, Bobine Tesla, Railgun et Lance-roquettes. Au niveau maximal, tu choisis pour chacune une spécialisation parmi deux.',
    a3: 'Améliorations', a3_p: 'Un arbre de compétences pour chaque tour et chaque piège. Certaines compétences sont plus fortes quand deux tours agissent ensemble.',
    a4: 'Score', a4_p: 'Des points, un record et jusqu\'à trois étoiles pour chaque mission',
    a5: 'Langues', a5_p: 'Textes en français, anglais, allemand et espagnol, voix en anglais et en allemand',
    a6: 'Casque', a6_p: 'Meta Quest 3 et 3S, avec les manettes Touch',
    ende_h: 'Disponible sur le Meta Horizon Store', ende_p: 'Pour Meta Quest 3 et 3S.',
    solo: 'NEOWARD est fait par un développeur solo. Questions, bugs et demandes sont les bienvenus.',
    kontakt: 'Contact', datenschutz: 'Confidentialité', impressum: 'Mentions légales',
    alt_glut: 'Vue par-dessus le fusil sur une voie pleine de disques dans le monde IV',
    alt_turm: 'La tour de lumière au bout de la voie. Chaque anneau est une vie.',
    b_visier: 'Monde II, le laser sur un essaim devant le portail',
    b_flut: 'Monde II, deux portails et un essaim sur la voie',
    b_reihe: 'Monde I, des tours à côté de la rampe',
    b_falle: 'Des disques dans la clôture laser',
    b_fall: 'Monde III, un disque coupé en deux',
    b_boss: 'Polaris, le boss du monde II',
    b_glut: 'Monde IV, la tour de lumière et la plus grande vague du jeu',
    b_steil: 'Monde III, le portail et deux voies verticales',
    b_kugel: 'Le dernier boss',
    b_rampe: 'Monde I, des disques juste devant la plateforme',
    b_turm: 'Un lance-roquettes à côté de la voie',
    b_licht: 'La tour de lumière du monde I'
  },
  es: {
    titel: 'NEOWARD: tower defense para Meta Quest 3',
    sprung: 'Ir al contenido', sprache: 'Idioma',
    nav_trailer: 'Tráiler', nav_welten: 'Mundos', nav_takt: 'Torres', nav_bosse: 'Jefes', nav_bilder: 'Imágenes',
    store: 'Ver en la tienda', store_kurz: 'El juego', trailer_an: 'Ver el tráiler',
    h1: 'Tower defense a tamaño real',
    held: 'Estás de pie dentro del nivel, construyes torres junto a la vía y tú también disparas. 20 misiones, seis torres, cinco jefes.',
    fuer: 'Para Meta Quest 3 y 3S',
    welten_h: 'Cuatro mundos',
    welten_p: 'Un momento del juego en cada mundo. Arrastra la imagen para mirar alrededor.',
    rund_hilfe: 'Panorama del juego. Arrastra o usa las flechas para mirar a tu alrededor.',
    w1: 'Horizonte', w1_p: 'Misiones 1 a 5. Aquí aprendes a construir y a disparar. El primer jefe llega en la misión 3.',
    w2: 'Nexo', w2_p: 'Misiones 6 a 10. Las vías pasan unas por encima de otras y casi siempre acaban en dos sitios distintos.',
    w3: 'Abismo', w3_p: 'Misiones 11 a 15. Las vías van por las paredes o caen en vertical.',
    w4: 'Cenit', w4_p: 'Misiones 16 a 20. Las vías se ponen boca abajo y pasan por encima de ti.',
    takt_h: 'Las torres disparan al ritmo',
    takt_p: 'En el juego siempre suena música y las torres disparan al ritmo. Puedes probarlo aquí: activa el sonido y enciende unas cuantas torres. Las casillas claras son disparos. Con cuatro torres se oye el tema entero. Si haces clic en los discos, disparas tú.',
    buehne_bild: 'Un nivel del juego. Los discos vuelan por la vía y las torres les disparan desde los dos lados.',
    ton_an: 'Activar el sonido', ton_aus: 'Quitar el sonido', ton_laedt: 'Cargando el sonido…', ton_fehlt: 'Aquí no se puede cargar el sonido',
    pult_tipp: 'Haz clic en las casillas para cambiar el ritmo.', musik_laut: 'Volumen de la música',
    musik: 'Tema', pult_neu: 'Restablecer', schritt: 'Paso', an: 'activado', aus: 'desactivado',
    t_arrow: 'Gatling', t_ice: 'Bláster crio', t_fire: 'Lanzaplasma', t_chain: 'Bobina Tesla', t_sniper: 'Railgun', t_mortar: 'Lanzacohetes',
    kampf_h: 'Tú también disparas',
    kampf_p: 'Estás justo al lado de la vía. Empiezas con una pistola; el rifle y el lanzagranadas llegan más tarde. Tus torres pueden solas con casi todos los enemigos normales. Tú encárgate de los líderes, los que llevan un anillo blanco. Si derribas a uno, su grupo va más lento durante un momento.',
    k1: 'Sobrecargar torres', k1_p: 'Dispara más o menos un segundo a una de tus torres. Durante seis segundos dispara más rápido y hace más daño.',
    k2: 'Combos', k2_p: 'Muchas bajas seguidas cuentan como combo y te dan esencia extra. Con ella sigues construyendo.',
    k3: 'Construir desde arriba', k3_p: 'Si desde abajo no ves lo suficiente, cambia a la vista desde arriba y construye desde allí.',
    fallen_h: 'Tres trampas para la vía',
    f1: 'Valla láser', f1_p: 'Hace daño y frena todo lo que la atraviesa.',
    f2: 'Placa de empuje', f2_p: 'Lanza a los enemigos hacia atrás. También puedes activarla de un disparo.',
    f3: 'Mina de pulso', f3_p: 'Explota cuando los enemigos pasan por encima. Si la detonas tú de un disparo, hace un 50 % más de daño.',
    boss_h: 'Cinco jefes',
    boss_p: 'Un jefe son de 64 a 136 discos que vuelan alrededor de un núcleo. Abre un hueco en el enjambre y dispara al núcleo. Puedes probarlo aquí.',
    boss_los: 'Haz clic o toca para disparar', boss_tot: 'ha caído', boss_von: 'Jefe {n} de 5', boss_alle: 'Los cinco jefes han caído',
    puls: 'Púlsar', vey: 'Rotor', kael: 'Polaris', orun: 'Vorágine', kern: 'Argos',
    bilder_h: 'Capturas de pantalla', zurueck: 'Anterior', weiter: 'Siguiente', zu: 'Cerrar', gross: 'Ampliar imagen',
    fakten_h: 'Qué incluye',
    a1: 'Campaña', a1_p: '20 misiones en cuatro mundos',
    a2: 'Torres', a2_p: 'Gatling, Bláster crio, Lanzaplasma, Bobina Tesla, Railgun y Lanzacohetes. Al nivel máximo eliges para cada una entre dos especializaciones.',
    a3: 'Mejoras', a3_p: 'Un árbol de habilidades para cada torre y cada trampa. Algunas habilidades son más fuertes cuando dos torres trabajan juntas.',
    a4: 'Puntuación', a4_p: 'Puntos, récord y hasta tres estrellas en cada misión',
    a5: 'Idiomas', a5_p: 'Textos en español, inglés, alemán y francés, voces en inglés y alemán',
    a6: 'Visor', a6_p: 'Meta Quest 3 y 3S, con los mandos Touch',
    ende_h: 'Disponible en la Meta Horizon Store', ende_p: 'Para Meta Quest 3 y 3S.',
    solo: 'NEOWARD lo hace un desarrollador en solitario. Preguntas, errores y peticiones son bienvenidos.',
    kontakt: 'Contacto', datenschutz: 'Privacidad', impressum: 'Aviso legal',
    alt_glut: 'Vista por encima del rifle hacia una vía llena de discos en el mundo IV',
    alt_turm: 'La torre de luz al final de la vía. Cada anillo es una vida.',
    b_visier: 'Mundo II, el láser sobre un enjambre delante del portal',
    b_flut: 'Mundo II, dos portales y un enjambre en la vía',
    b_reihe: 'Mundo I, torres junto a la rampa',
    b_falle: 'Discos en la valla láser',
    b_fall: 'Mundo III, un disco partido en dos',
    b_boss: 'Polaris, el jefe del mundo II',
    b_glut: 'Mundo IV, la torre de luz y la oleada más grande del juego',
    b_steil: 'Mundo III, el portal y dos vías verticales',
    b_kugel: 'El último jefe',
    b_rampe: 'Mundo I, discos justo delante de la plataforma',
    b_turm: 'Un lanzacohetes junto a la vía',
    b_licht: 'La torre de luz del mundo I'
  }
};

// Englische Fassung der Texte, die nicht im HTML stehen
NW.texte.en = {
  titel: document.title,
  ton_an: 'Turn sound on', ton_aus: 'Turn sound off', ton_laedt: 'Loading sound…', ton_fehlt: 'Sound cannot be loaded here',
  schritt: 'Step', an: 'on', aus: 'off',
  t_arrow: 'Gatling', t_ice: 'Cryo Blaster', t_fire: 'Plasma Launcher', t_chain: 'Tesla Coil', t_sniper: 'Railgun', t_mortar: 'Rocket Launcher',
  boss_los: 'Click or tap to shoot', boss_tot: 'is down', boss_von: 'Boss {n} of 5', boss_alle: 'All five bosses are down',
  puls: 'Pulsar', vey: 'Rotor', kael: 'Polaris', orun: 'Maelstrom', kern: 'Argus',
  gross: 'View picture full size',
  b_visier: 'World II, the laser on a swarm in front of the portal',
  b_flut: 'World II, two portals and a swarm on the track',
  b_reihe: 'World I, towers next to the ramp',
  b_falle: 'Discs in the laser fence',
  b_fall: 'World III, a disc being cut in half',
  b_boss: 'Polaris, the boss of World II',
  b_glut: 'World IV, the light tower and the biggest wave in the game',
  b_steil: 'World III, portal and two vertical tracks',
  b_kugel: 'The last boss',
  b_rampe: 'World I, discs right in front of the platform',
  b_turm: 'A rocket launcher next to the track',
  b_licht: 'The light tower in World I'
};

(function () {
  var store = { en: '', de: 'de-de/', fr: 'fr-fr/', es: 'es-es/' };
  document.querySelectorAll('[data-t]').forEach(function (e) { NW.texte.en[e.dataset.t] = NW.texte.en[e.dataset.t] || e.textContent; });
  document.querySelectorAll('[data-t-label]').forEach(function (e) { NW.texte.en[e.dataset.tLabel] = NW.texte.en[e.dataset.tLabel] || e.getAttribute('aria-label'); });
  document.querySelectorAll('[data-t-alt]').forEach(function (e) { NW.texte.en[e.dataset.tAlt] = NW.texte.en[e.dataset.tAlt] || e.getAttribute('alt'); });

  NW.sprache = 'en';
  NW.t = function (k) { return NW.texte[NW.sprache][k] || NW.texte.en[k] || k; };
  NW.stelleSprache = function (s) {
    NW.sprache = NW.texte[s] ? s : 'en';
    document.documentElement.lang = NW.sprache;
    document.title = NW.t('titel');
    document.querySelectorAll('[data-t]').forEach(function (e) { e.textContent = NW.t(e.dataset.t); });
    document.querySelectorAll('[data-t-label]').forEach(function (e) { e.setAttribute('aria-label', NW.t(e.dataset.tLabel)); });
    document.querySelectorAll('[data-t-alt]').forEach(function (e) { e.setAttribute('alt', NW.t(e.dataset.tAlt)); });
    document.querySelectorAll('a[href*="meta.com/"]').forEach(function (a) {
      a.href = a.href.replace(/meta\.com\/(?:[a-z]{2}-[a-z]{2}\/)?/, 'meta.com/' + store[NW.sprache]);
    });
    document.dispatchEvent(new CustomEvent('sprache'));
  };

  var wahl = document.getElementById('sprache');
  var wunsch = 'en';
  (navigator.languages || [navigator.language || 'en']).some(function (l) {
    var k = String(l).slice(0, 2).toLowerCase();
    if (NW.texte[k]) { wunsch = k; return true; }
    return false;
  });
  var adresse = /[?&]lang=(en|de|fr|es)\b/.exec(location.search);
  if (adresse) wunsch = adresse[1];
  if (wahl) {
    wahl.value = wunsch;
    wahl.addEventListener('change', function () { NW.stelleSprache(wahl.value); });
  }
  NW.stelleSprache(wunsch);
})();
