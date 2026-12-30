// Die Welten der Altersstufen: Unterwasserwelt (Kindergarten), Inselwelt (Klasse 1 bis 4), Himmelswelt (Klasse 5 und 6, steht in themen.js), Weltall (Klasse 7 bis 10).
// Jede Zeile ist ein Level: id | Name de | en | Klassen | Lehrplan | bau | Lernziel de | en. Die Spiele der Inselwelt stehen in inselspiele.js, die der Unterwasserwelt in kitaspiele.js.
// Neues Spiel: unten in SPIELE unter "fach-level" eintragen, Felder wie champion in themen.js, und die Adresse in umzug.js bei ORTE hinten anhaengen.
// Lehrplan: "g" Gymnasium, "o" Oberschule, sonst Grundschule. "7.2" = Klasse 7, Lernbereich 2. R/H = Realschul-/Hauptschulbildungsgang.
{
  const SPIELE = { ...window.INSELSPIELE, ...window.KITASPIELE }; // 'gsmathe-bis100': { champion: {...}, herausforderer: [...] }
  // Monster-Arena (Kampfspiel mit Pets) auch als Bonus-Spiel beim Einmaleins, dort mit leichteren Zahlen
  if (SPIELE['gsmathe-einmaleins']) SPIELE['gsmathe-einmaleins'].herausforderer = [{ id: 'monsterarena-7', titel: { de: 'Monster-Arena', en: 'Monster Arena' }, datei: 'spiele/monsterarena.html', bild: 'spiele/monsterarena.jpg', von: 'Levelnado', ki: 'Claude', stufe: '7-9', sprachen: ['de', 'en'], sterne: { de: '2, 5 und 9 besiegte Monster in einer Runde', en: '2, 5 and 9 beaten monsters in one run' },
            kurz: { de: 'Kämpf mit deinen Pets gegen Zahlen-Monster. Jede genaue Rechnung ist ein Treffer.', en: 'Fight number monsters with your pets. Every exact sum is a hit.' },
            lernziel: { de: 'Zahlen in Malaufgaben zerlegen und Rechenwege rückwärts denken', en: 'Split numbers into multiplications and think calculations backwards' } }];
  // Karten: je Level x, z und die Nummern der Vorgaenger
  const KARTEN = {
    6: [[0, 11], [-11, 5, 0], [11, 4.5, 0], [0, -2.5, 0], [-9.5, -9, 1], [8.5, -10.5, 2, 3]],
    7: [[0, 13], [-11, 7, 0], [11, 6.5, 0], [0, .5, 0], [-12.5, -6, 1], [11.5, -7, 2], [0, -13, 3, 4]],
    8: [[-6, 13], [6, 12, 0], [14, 3, 1], [3, 1, 2], [-9, 2.5, 0], [-14, -8, 4], [-2.5, -11, 5, 3], [9.5, -12, 6]],
    9: [[0, 13], [-11, 7, 0], [0, 1.5, 0], [11.5, 7, 0], [-16, -4, 1], [14.5, -4.5, 3], [0, -10, 2], [-10.5, -14.5, 4], [10.5, -15, 5, 6]],
  };
  KARTEN[10] = [...KARTEN[9], [0, -21, 7]];
  const f = (h, tief, nebel, wolke, licht, sterne) => ({ himmel: h, tief, nebel, wolke, licht, sterne });
  // Kurze Farbreihen: oben, Mitte, Horizont, Tafel, Dunst, Akzent
  const TIEF = [['#5fe3e0', '#0f9dbd', '#0a5f94', '#07406b', '#1492b8', '#ffb3c9'], ['#7ff0d0', '#12a79b', '#0a6a78', '#064550', '#16a49c', '#ffd98a'], ['#8fd9ff', '#2f86d6', '#214f9f', '#152f6e', '#357fcb', '#c9b3ff'], ['#ffc7e0', '#7f7fd8', '#2f4f9f', '#28306f', '#6f7ccb', '#ff9ad0'], ['#c8f59a', '#25ab86', '#0c6b6b', '#07484a', '#2ba58c', '#d8f28a'], ['#ffe0a0', '#38aec0', '#0f6a94', '#0a4569', '#3aa6bb', '#ffc46a']];
  const MEER = [['#1277c4', '#58c0ee', '#e4f8ff', '#0a3f70', '#bfe9f7', '#ffffff'], ['#0f86b8', '#4fd0d8', '#fff0c4', '#08425e', '#c4eee6', '#fff7e4'], ['#1a6fd0', '#7cc4ff', '#ffe4d0', '#0f3a7c', '#cfe4fa', '#ffffff'], ['#2a5fb8', '#f29ab0', '#ffe2ae', '#1f3673', '#f7cdc4', '#ffe9dc'], ['#0c7f9c', '#6fdcc0', '#f4ffd0', '#074552', '#cdf2dc', '#ffffff'], ['#3b52b4', '#b48ae8', '#ffd7c9', '#2a2f74', '#dcc3ee', '#ffeef8'], ['#0f6fae', '#ffb26a', '#ffefb8', '#0c3c63', '#ffdcae', '#fff3dc']];
  const ALL = [['#02030f', '#0a1440', '#1d3a8a'], ['#05020f', '#241048', '#6a2f9a'], ['#010b12', '#04303c', '#0f7c86'], ['#0c0310', '#3a0d38', '#a53468'], ['#030a06', '#0b3326', '#2a8a5a'], ['#0a0502', '#3a1a10', '#b0582c']];
  const tiefsee = i => { const [a, b, c, t, n, w] = TIEF[i % 6]; return f([a, b, c], t, n, w, '#f0fff8'); }, meer = i => { const [a, b, c, t, n, w] = MEER[i % 7]; return f([a, b, c], t, n, w, '#fff2d4'); }, all = i => { const [a, b, c] = ALL[i % 6]; return f([a, a, b], b, a, c, '#fff6e6', true); };

  const PLAN = {
    kita: r => ({ de: `Sächsischer Bildungsplan für Kitas, ${r}`, en: `Saxony education plan for nurseries, ${r}` }),
    gs: (fach, r) => ({ de: `Lehrplan Sachsen, Grundschule ${fach.de}: ${r.split(' ').map(x => { const [k, n] = x.split('.'); return `Klasse ${k === '12' ? '1/2' : k} Lernbereich ${n}`; }).join(', ')}`, en: `Saxony curriculum, primary school ${fach.en}: ${r.split(' ').map(x => { const [k, n] = x.split('.'); return `grade ${k === '12' ? '1/2' : k} area ${n}`; }).join(', ')}` }),
    sek: (fach, r) => { const t = (art, s, k, l) => { const x = r.split(' ').filter(y => y[0] === art).map(y => { const [, a, n, z] = y.match(/^.([\d/]+)\.([\d+]+)([RH]?)$/); return `${k} ${a} ${l} ${n.replace('+', '/')}${z ? ` (${z === 'R' ? 'Realschule' : 'Hauptschule'})` : ''}`; }); return x.length ? `${s}: ${x.join(', ')}` : ''; };
      return { de: `Lehrplan Sachsen, ${fach.de} - ` + [t('g', 'Gymnasium', 'Klasse', 'Lernbereich'), t('o', 'Oberschule', 'Klasse', 'Lernbereich')].filter(Boolean).join('. '), en: `Saxony curriculum, ${fach.en} - ` + [t('g', 'Gymnasium', 'grade', 'area'), t('o', 'Oberschule', 'grade', 'area')].filter(Boolean).join('. ') }; },
  };
  function fach(alter, art, farben, id, bau, de, en, grund, text) {
    const zeilen = text.trim().split('\n').map(z => z.split('|').map(x => x.trim())), karte = KARTEN[zeilen.length], s = id.length % 2 ? -1 : 1, name = { de, en };
    const wege = Object.fromEntries(zeilen.map(([t], i) => { const [x, z, ...v] = karte[i]; return [t, [x * s, z, ...v.map(n => zeilen[n][0])]]; }));
    return { id, bau, name, farben, grund, wege, themen: zeilen.map(([t, nde, nen, kl, lp, b, zde, zen]) => ({ id: t, bau: b, alter, name: { de: nde, en: nen }, klassen: kl === '-' ? [] : kl.split(',').map(Number), gym: [], os: [], plan: art === 'kita' ? PLAN.kita(lp) : PLAN[art](name, lp), ziel: { de: zde, en: zen }, champion: null, herausforderer: [], frueher: [], ...SPIELE[`${id}-${t}`] })) };
  }
  const K = (i, ...a) => fach('4-6', 'kita', tiefsee(i), ...a), G = (i, ...a) => fach('7-9', 'gs', meer(i), ...a), W = (i, ...a) => fach('13-16', 'sek', all(i), ...a);

  // Die sechs Bildungsbereiche des Saechsischen Bildungsplans
  const KITA = [
    K(0, 'zahlenriff', 'turm', 'Zahlen und Formen', 'Numbers and shapes', 'riff', `
      zaehlen|Zählen bis 10|Count to 10|-|Mathematische Bildung|turm|Dinge zählen und Mengen bis 10 erkennen|Count things and recognise amounts up to 10
      formen|Formen|Shapes|-|Mathematische Bildung|formen|Kreis, Dreieck und Viereck finden und benennen|Find and name circles, triangles and squares
      muster|Muster|Patterns|-|Mathematische Bildung|perlen|Muster erkennen und weiterlegen|Spot patterns and continue them
      sortieren|Sortieren|Sorting|-|Mathematische Bildung|einkaufen|Dinge nach Farbe, Form und Größe ordnen|Sort things by colour, shape and size
      vergleichen|Groß und klein|Big and small|-|Mathematische Bildung|groessen|Länger, schwerer oder mehr: Dinge vergleichen|Longer, heavier or more: compare things
      raum|Oben und unten|Up and down|-|Mathematische Bildung|quader|Sich im Raum zurechtfinden: oben, unten, davor, dahinter|Find your way in space: up, down, in front, behind`),
    K(1, 'sprachriff', 'sprechblasen', 'Sprache', 'Language', 'riff', `
      reime|Reime|Rhymes|-|Kommunikative Bildung|sprechblasen|Hören, welche Wörter sich reimen|Hear which words rhyme
      silben|Silben klatschen|Clap syllables|-|Kommunikative Bildung|trommel|Wörter in Silben zerlegen und klatschen|Split words into syllables and clap them
      anlaute|Anfangslaute|First sounds|-|Kommunikative Bildung|buchstaben|Hören, mit welchem Laut ein Wort beginnt|Hear which sound a word starts with
      geschichten|Geschichten|Stories|-|Kommunikative Bildung|buch|Zuhören und erzählen, was in einer Geschichte passiert|Listen and tell what happens in a story
      zeichen|Zeichen und Schilder|Signs and symbols|-|Kommunikative Bildung|ampel|Bilder, Schilder und den eigenen Namen erkennen|Recognise pictures, signs and your own name
      woerter|Neue Wörter|New words|-|Kommunikative Bildung|zoo|Tiere, Dinge und Farben benennen|Name animals, things and colours`),
    K(4, 'naturriff', 'pflanzen', 'Natur und Technik', 'Nature and technology', 'riff', `
      tiere|Tiere|Animals|-|Naturwissenschaftliche Bildung|saeugetiere|Tiere kennen und wissen, wo sie wohnen|Know animals and where they live
      garten|Pflanzen|Plants|-|Naturwissenschaftliche Bildung|pflanzen|Beobachten, wie aus einem Samen eine Blume wird|Watch a seed grow into a flower
      wetter|Wetter|Weather|-|Naturwissenschaftliche Bildung|wetter|Sonne, Regen, Wind und Schnee unterscheiden|Tell sun, rain, wind and snow apart
      wasser|Schwimmt es?|Does it float?|-|Naturwissenschaftliche Bildung|kueste|Ausprobieren, was schwimmt und was untergeht|Try out what floats and what sinks
      technik|Räder und Maschinen|Wheels and machines|-|Naturwissenschaftliche Bildung|zahnraeder|Entdecken, wie Räder, Hebel und Magnete funktionieren|Discover how wheels, levers and magnets work
      umwelt|Müll trennen|Sort rubbish|-|Naturwissenschaftliche Bildung|wald|Lernen, was in welche Tonne gehört und warum|Learn what goes in which bin and why`),
    K(3, 'klangriff', 'palette', 'Musik und Kunst', 'Music and art', 'riff', `
      farben|Farben mischen|Mix colours|-|Ästhetische Bildung|palette|Farben kennen und neue Farben mischen|Know colours and mix new ones
      malen|Malen und Basteln|Paint and craft|-|Ästhetische Bildung|stift|Eigene Bilder und Figuren gestalten|Make your own pictures and figures
      klaenge|Geräusche|Sounds|-|Ästhetische Bildung|medien|Geräusche erkennen: laut, leise, hoch und tief|Recognise sounds: loud, quiet, high and low
      rhythmus|Trommeln|Drumming|-|Ästhetische Bildung|trommel|Einen Rhythmus nachspielen|Play a rhythm back
      lieder|Lieder|Songs|-|Ästhetische Bildung|noten|Lieder erkennen und mitsingen|Recognise songs and sing along
      theater|Tanz und Theater|Dance and theatre|-|Ästhetische Bildung|theater|In Rollen schlüpfen und zu Musik tanzen|Play roles and dance to music`),
    K(5, 'koerperriff', 'baelle', 'Körper und Bewegung', 'Body and movement', 'riff', `
      koerper|Mein Körper|My body|-|Somatische Bildung|turner|Körperteile benennen und wissen, was sie können|Name body parts and know what they do
      sinne|Fünf Sinne|Five senses|-|Somatische Bildung|auge|Sehen, hören, riechen, schmecken und fühlen|See, hear, smell, taste and touch
      essen|Gesund essen|Healthy food|-|Somatische Bildung|obst|Obst, Gemüse und gesunde Mahlzeiten kennen|Know fruit, vegetables and healthy meals
      zaehne|Waschen und Zähne putzen|Washing and brushing teeth|-|Somatische Bildung|zahn|Wissen, wie man Hände und Zähne richtig putzt|Know how to clean hands and teeth properly
      bewegen|Hüpfen und Balancieren|Jump and balance|-|Somatische Bildung|baelle|Geschickt werden und schnell reagieren|Get skilful and react quickly
      sicher|Sicher unterwegs|Stay safe|-|Somatische Bildung|ampel|Sicher über die Straße gehen und Hilfe holen|Cross the road safely and get help`),
    K(2, 'freunderiff', 'gesichter', 'Ich und die anderen', 'Me and others', 'riff', `
      gefuehle|Gefühle|Feelings|-|Soziale Bildung|gesichter|Erkennen, wie es mir und anderen geht|Recognise how I and others feel
      familie|Familie|Family|-|Soziale Bildung|familie|Über Familie reden und sehen, wie verschieden Familien sind|Talk about family and see how different families are
      freunde|Freunde|Friends|-|Soziale Bildung|herz|Teilen, trösten und zusammen spielen|Share, comfort and play together
      regeln|Regeln und Streit|Rules and arguments|-|Soziale Bildung|waage|Regeln verstehen und sich wieder vertragen|Understand rules and make up again
      feste|Feste|Celebrations|-|Soziale Bildung|geschenke|Feste aus verschiedenen Ländern kennenlernen|Get to know celebrations from different countries
      mitmachen|Mitbestimmen|Have a say|-|Soziale Bildung|megafon|Sagen, was man möchte, und gemeinsam entscheiden|Say what you want and decide together`),
  ];

  const GRUND = [
    G(0, 'gsdeutsch', 'buch', 'Deutsch', 'German', 'gras', `
      buchstaben|Buchstaben und Laute|Letters and sounds|1,2|12.2|buchstaben|Laute hören und den richtigen Buchstaben zuordnen|Hear sounds and match the right letter
      silben|Silben und erste Wörter|Syllables and first words|1,2|12.3|trommel|Aus Silben Wörter bauen und lesen|Build and read words from syllables
      saetze|Sätze bauen|Build sentences|1,2|12.5 3.5|schule|Aussage, Frage und Ausruf bilden und das richtige Satzzeichen setzen|Form statements, questions and commands with the right punctuation
      erzaehlen|Erzählen und Märchen|Stories and fairy tales|1,2,3|12.1 12.4 3.1|burg|Geschichten verstehen, ordnen und spannend erzählen|Understand, order and tell exciting stories
      wortarten|Wortarten|Word classes|1,2,3|12.5 3.5|sprechblasen|Nomen, Verben, Adjektive und Pronomen erkennen|Recognise nouns, verbs, adjectives and pronouns
      rechtschreiben|Rechtschreibung|Spelling|3,4|3.2 4.2|stift|Doppelte Mitlaute, ie, ck und tz richtig schreiben und Wörter ableiten|Spell double consonants, ie, ck and tz and derive words
      lesen|Leseprofi|Reading pro|3,4|3.3 4.3|buch|Texte flüssig lesen und wichtige Informationen finden|Read fluently and find key information
      satzglieder|Satzglieder und Zeiten|Sentence parts and tenses|3,4|3.5 4.5|zahnraeder|Subjekt und Prädikat finden und Verben in die richtige Zeit setzen|Find subject and predicate and put verbs in the right tense
      texte|Eigene Texte|Your own texts|3,4|3.2 4.2|brief|Briefe, Anleitungen und Geschichten schreiben und verbessern|Write and improve letters, instructions and stories
      medien|Wahr oder falsch?|True or fake?|4|4.4|medien|Prüfen, ob eine Nachricht stimmt, und mit Medien umgehen|Check whether news is true and handle media well`),
    G(1, 'gsmathe', 'mathe', 'Mathe', 'Maths', 'gras', `
      bis100|Zahlen bis 100|Numbers to 100|1,2|12.2|zahlen|Zahlen vergleichen, ordnen und in Zehner und Einer zerlegen|Compare and order numbers and split them into tens and ones
      plusminus|Plus und Minus|Plus and minus|1,2|12.2|turm|Bis 100 sicher addieren und subtrahieren|Add and subtract confidently up to 100
      einmaleins|Einmaleins|Times tables|1,2,3|12.2 3.2|perlen|Malaufgaben und Geteiltaufgaben im Kopf lösen|Solve times and division tasks in your head
      formen|Formen und Körper|Shapes and solids|1,2,3|12.1 3.1|formen|Flächen und Körper erkennen und Würfelnetze falten|Recognise shapes and solids and fold cube nets
      geld|Geld|Money|1,2,3|12.3 3.3|muenzen|Mit Euro und Cent bezahlen und Wechselgeld berechnen|Pay with euros and cents and work out change
      uhr|Uhr und Kalender|Clock and calendar|1,2,3|12.3 3.3|uhr|Uhrzeiten ablesen und Zeitspannen berechnen|Read the time and work out how long things take
      symmetrie|Spiegeln und Muster|Mirrors and patterns|1,2,3|12.1 3.1|winkel|Spiegelachsen finden und Muster fortsetzen|Find mirror lines and continue patterns
      million|Zahlen bis zur Million|Numbers to a million|3,4|3.2 4.2|dezimal|Große Zahlen lesen, runden und schriftlich rechnen|Read and round big numbers and use written methods
      messen|Länge, Gewicht, Volumen|Length, weight, volume|3,4|3.3 4.3|groessen|Messen, schätzen und Einheiten umrechnen|Measure, estimate and convert units
      zufall|Daten und Zufall|Data and chance|3,4|12.4 3.4 4.4|zufall|Diagramme lesen und Chancen einschätzen|Read charts and judge chances`),
    G(4, 'sach', 'windmuehle', 'Sachunterricht', 'Science and society', 'gras', `
      gesund|Mein Körper|My body|1,2,3,4|12.2 3.2 4.2|turner|Sinne, Atmung und Ernährung verstehen und gesund bleiben|Understand senses, breathing and food and stay healthy
      jahreszeiten|Bäume und Jahreszeiten|Trees and seasons|1,2|12.3|wald|Laub- und Nadelbäume erkennen und das Jahr verfolgen|Recognise trees and follow the year
      haustiere|Haustiere und Vögel|Pets and birds|1,2|12.3|voegel|Tiere kennen und wissen, was sie brauchen|Know animals and what they need
      wiese|Wiese, Wald und Teich|Meadow, forest and pond|3,4|3.3 4.3|lurche|Lebensräume erkunden und verstehen, wer dort zusammenlebt|Explore habitats and see who lives there together
      luft|Luft, Licht und Wetter|Air, light and weather|1,2,3|12.4 3.4|wetter|Schatten, Wind und Wetter erforschen|Explore shadows, wind and weather
      wasser|Wasserkreislauf|Water cycle|3|3.4|wasserkreis|Dem Weg des Wassers folgen: verdunsten, regnen, fließen|Follow water as it evaporates, rains and flows
      feuer|Feuer und Wärme|Fire and heat|4|4.4|feuer|Verstehen, was Feuer braucht und wie man es löscht|Understand what fire needs and how to put it out
      verkehr|Sicher im Verkehr|Road safety|1,2,3,4|12.5 3.5 4.5|ampel|Schilder kennen und zu Fuß und mit dem Rad sicher ankommen|Know road signs and travel safely on foot and by bike
      karte|Karte und Kompass|Map and compass|3,4|3.5 4.5|kompass|Himmelsrichtungen finden, Karten lesen und Sachsen entdecken|Find directions, read maps and discover Saxony
      frueher|Früher und heute|Then and now|3,4|3.1 4.1|steinzeit|Vergleichen, wie Menschen früher gelebt und gelernt haben|Compare how people used to live and learn`),
    G(6, 'gsenglisch', 'englisch', 'Englisch', 'English', 'gras', `
      ich|Me and my family|Me and my family|3,4|3.1 4.1|familie|Sich auf Englisch vorstellen und über die Familie reden|Introduce yourself and talk about your family
      koerper|Body and clothes|Body and clothes|3,4|3.2 4.2|turner|Körperteile, Farben und Kleidung benennen|Name body parts, colours and clothes
      zuhause|At home|At home|3,4|3.3 4.3|haeuser|Zimmer und Möbel kennen und sagen, wo etwas ist|Know rooms and furniture and say where things are
      essen|Food and drink|Food and drink|3,4|3.4 4.4|essen|Essen und Trinken bestellen|Order food and drinks
      einkaufen|Let's go shopping|Let's go shopping|3,4|3.5 4.5|einkaufen|Nach Preisen fragen und einkaufen|Ask for prices and go shopping
      schule|At school|At school|3,4|3.6 4.6|schule|Schulsachen, Wochentage und Uhrzeiten sagen|Say school things, weekdays and times
      hobbys|My hobbies|My hobbies|3,4|3.7 4.7|baelle|Über Sport, Spiele und Hobbys sprechen|Talk about sports, games and hobbies
      tiere|Animals|Animals|3,4|3.8 4.8|zoo|Tiere auf Englisch kennen und beschreiben|Know and describe animals
      ausflug|Let's go on a trip|Let's go on a trip|3,4|3.9 4.9|segelschiff|Verkehrsmittel und Ausflugsziele kennen|Know ways to travel and places to visit
      feste|Around the year|Around the year|3,4|3.10 4.10|geschenke|Monate, Jahreszeiten und Feste kennen|Know months, seasons and festivals`),
    G(3, 'musik', 'noten', 'Musik', 'Music', 'gras', `
      stimme|Stimme und Singen|Voice and singing|1,2,3,4|12.1 3.1 4.1|sprechblasen|Melodien nachsingen und die eigene Stimme entdecken|Sing tunes back and discover your voice
      rhythmus|Rhythmus|Rhythm|1,2,3,4|12.2 3.2 4.2|trommel|Einen Grundschlag halten und Rhythmen nachspielen|Keep a beat and play rhythms back
      instrumente|Instrumente|Instruments|1,2,3|12.4 3.4|klavier|Instrumente am Klang und am Aussehen erkennen|Recognise instruments by sound and look
      noten|Noten lesen|Reading music|3,4|3.2 4.2|noten|Notenwerte kennen und einfache Melodien lesen|Know note values and read simple tunes
      tanz|Tänze der Welt|Dances of the world|1,2,3,4|12.3 3.3 4.3|theater|Musik in Bewegung umsetzen und Tänze kennenlernen|Turn music into movement and get to know dances
      komponisten|Komponisten und Oper|Composers and opera|3,4|3.4 4.4|medien|Berühmte Musik hören und ihre Geschichten verstehen|Listen to famous music and understand its stories`),
    G(5, 'kunst', 'palette', 'Kunst', 'Art', 'gras', `
      farbkreis|Farbkreis|Colour wheel|1,2|12.1|palette|Farben mischen und ihre Wirkung entdecken|Mix colours and discover their effect
      bilder|Malen und Zeichnen|Paint and draw|1,2,3,4|12.1 3.1 4.1|stift|Bilder gestalten und den Platz auf dem Blatt nutzen|Create pictures and use the space on the page
      drucken|Drucken und Schrift|Printing and lettering|1,2,3,4|12.1 3.1 4.1|buchstaben|Mit Stempeln, Mustern und Buchstaben gestalten|Design with stamps, patterns and letters
      bauen|Formen und Bauen|Model and build|1,2,3,4|12.2 3.2 4.2|quader|Figuren, Räume und Gebäude entwerfen|Design figures, rooms and buildings
      schatten|Schattenspiel und Aktion|Shadow play and action|1,2,3,4|12.3 3.3 4.3|licht|Mit Licht, Schatten und dem eigenen Körper gestalten|Create with light, shadow and your own body
      kunstwerke|Kunstdetektive|Art detectives|1,2,3,4|12.3 3.3 4.3|bilderrahmen|Berühmte Kunstwerke genau anschauen und nachbauen|Look closely at famous works of art and rebuild them`),
    G(2, 'ethik', 'herz', 'Ethik', 'Ethics', 'gras', `
      ich|Ich bin ich|I am me|1,2,3,4|12.1 3.1 4.1|gesichter|Eigene Gefühle, Stärken und Wünsche kennen|Know your own feelings, strengths and wishes
      freundschaft|Freundschaft und Streit|Friendship and arguments|1,2,3|12.2 3.2|herz|Streit fair lösen und Freundschaft pflegen|Solve arguments fairly and care for friends
      wahrheit|Wahrheit und Lüge|Truth and lies|3|3.2|theater|Überlegen, warum Ehrlichkeit wichtig ist|Think about why honesty matters
      festzeit|Feste und Religionen|Festivals and religions|1,2,3,4|12.3 3.3 4.3|religionen|Feste im Christentum, Judentum und Islam kennen|Know Christian, Jewish and Muslim festivals
      kinderrechte|Kinderrechte|Children's rights|4|4.4|megafon|Eigene Rechte kennen und für Gerechtigkeit eintreten|Know your rights and stand up for fairness
      staunen|Fragen an die Welt|Questions about the world|1,2,3,4|12.4 3.4 4.4|sonnensystem|Über Natur, Zeit und Glück nachdenken|Think about nature, time and happiness`),
  ];

  const ALLFAECHER = [
    W(0, 'wmathe', 'funktion', 'Mathe', 'Maths', 'deck', `
      rational|Rationale Zahlen|Rational numbers|7|g7.2 o7.3|temperatur|Mit negativen Zahlen und Brüchen rechnen|Calculate with negative numbers and fractions
      prozent|Prozente und Zinsen|Per cent and interest|7,8,10|o7.1R o7.2H o8.1H g10.5|muenzen|Rabatte, Anteile und Zinsen berechnen|Work out discounts, shares and interest
      gleichungen|Terme und Gleichungen|Terms and equations|8|g8.1 o8.1R o8.2H|groessen|Gleichungen aufstellen und Schritt für Schritt lösen|Set up equations and solve them step by step
      linear|Lineare Funktionen|Linear functions|8|g8.3 o8.2R|funktion|Geraden zeichnen, deuten und ihren Schnittpunkt finden|Draw and read lines and find where they cross
      pythagoras|Pythagoras und Winkel|Pythagoras and angles|9|g9.3 o9.1|dreiecke|Seiten und Winkel in rechtwinkligen Dreiecken berechnen|Work out sides and angles in right-angled triangles
      kreis|Kreis und Zylinder|Circles and cylinders|8,9|g9.2 o8.3R o8.4H|zahnraeder|Umfang, Fläche und Volumen mit Pi bestimmen|Use pi for circumference, area and volume
      koerper|Pyramide, Kegel, Kugel|Pyramid, cone, sphere|7,9|g7.3 g9.2 o9.2|formen|Körper darstellen und ihr Volumen berechnen|Draw solids and work out their volume
      quadratisch|Quadratische Funktionen|Quadratic functions|9|g9.1 o9.3R|zuordnungen|Parabeln verstehen und quadratische Gleichungen lösen|Understand parabolas and solve quadratic equations
      wahrscheinlich|Zufall und Statistik|Chance and statistics|8,9,10|g8.2 g9.4 g10.2 o9.4R o10.3|zufall|Wahrscheinlichkeiten berechnen und Daten auswerten|Work out probabilities and analyse data
      wachstum|Wachstum und Schwingung|Growth and waves|10|g10.1 g10.4 o10.2|welle|Exponential- und Sinusfunktionen auf echte Vorgänge anwenden|Use exponential and sine functions for real processes`),
    W(3, 'wdeutsch', 'buch', 'Deutsch', 'German', 'deck', `
      berichten|Berichten und beschreiben|Reports and descriptions|7|g7.2 o7.1|zeitung|Berichte, Reportagen und Inhaltsangaben schreiben|Write reports, features and summaries
      balladen|Balladen und Gedichte|Ballads and poems|7,8|g7.3 g8.3 o7.6|burg|Balladen erleben und sprachliche Bilder deuten|Experience ballads and read their imagery
      kommas|Kommas und Satzbau|Commas and syntax|7,8|g7.4 g8.4 o7.2 o8.2|zahnraeder|Nebensätze erkennen und Kommas sicher setzen|Spot subordinate clauses and place commas
      eroertern|Argumentieren|Arguing a case|7,8,9|g7.2 g8.2 g9.2|megafon|Thesen aufstellen, begründen und Einwände entkräften|Make claims, back them up and answer objections
      kurzgeschichten|Kurzgeschichten|Short stories|7,8,10|g7.3 g10.3 o8.5|buch|Kurze Erzähltexte und Krimis deuten|Interpret short stories and crime fiction
      drama|Drama und Theater|Drama and theatre|9,10|g9.3 g10.5 o9.5R|theater|Konflikte im Drama verstehen und Szenen umsetzen|Understand conflict in drama and stage scenes
      medien|Medien und Werbung|Media and advertising|7,8,9|g7.3 o8.4 o9.4|medien|Durchschauen, wie Nachrichten und Werbung wirken|See through how news and advertising work
      sprache|Sprache unter der Lupe|Language up close|9,10|g9.4 g10.6|sprechblasen|Wortbedeutung, Stil und Manipulation durch Sprache erkennen|Recognise meaning, style and manipulation in language`),
    W(5, 'wenglisch', 'skyline', 'Englisch', 'English', 'deck', `
      teenage|Teenage life|Teenage life|7,8|g7/8.3 o7/8.1|gesichter|Über Freundschaft, Konflikte und sich selbst sprechen|Talk about friendship, conflict and yourself
      tenses|Tense Machine|Tense Machine|7,8|g7/8.2|uhr|Alle wichtigen Zeitformen sicher verwenden|Use all the important tenses confidently
      ifclauses|If and passive|If and passive|7,8|g7/8.2|zahnraeder|Bedingungssätze, Passiv und indirekte Rede bilden|Form conditionals, passive and reported speech
      world|English around the world|English around the world|7,8,9,10|g7/8.3 g9/10.3 o7/8.8|globus|USA, Commonwealth und ihre Kulturen entdecken|Discover the USA, the Commonwealth and their cultures
      environment|Life on Earth|Life on Earth|7,8|g7/8.3 o7/8.3|wald|Über Umwelt, Klima und Natur diskutieren|Discuss environment, climate and nature
      jobs|Education and work|Education and work|9,10|g9/10.3 o9/10.4|brief|Bewerbung und Lebenslauf auf Englisch schreiben|Write an application and a CV
      media|Media and arts|Media and arts|7,8,9,10|g7/8.3 g9/10.3 o9/10.7|medien|Filme, Songs und soziale Netzwerke beschreiben und bewerten|Describe and judge films, songs and social networks
      history|Past, present and future|Past, present and future|7,8,9,10|g7/8.3 g9/10.3 o9/10.10|rakete|Geschichte und Zukunft der englischsprachigen Welt verstehen|Understand the past and future of the English-speaking world`),
    W(4, 'wbiologie', 'dna', 'Biologie', 'Biology', 'deck', `
      viren|Bakterien und Viren|Bacteria and viruses|7|g7.1|virus|Krankheitserreger unterscheiden und sich schützen|Tell germs apart and protect yourself
      immun|Blut und Immunsystem|Blood and immune system|7|g7.2 o7.1|herz|Verstehen, wie Herz, Blut und Abwehr zusammenarbeiten|Understand how heart, blood and defences work together
      verdauung|Ernährung und Verdauung|Food and digestion|7|g7.3 o7.1|obst|Den Weg der Nahrung durch den Körper verfolgen|Follow food on its way through the body
      skelett|Skelett und Muskeln|Skeleton and muscles|7,8|g7.4 o8.1|turner|Knochen, Gelenke und Muskeln kennen|Know bones, joints and muscles
      nerven|Sinne, Nerven, Hormone|Senses, nerves, hormones|8|g8.1 o8.1|auge|Vom Reiz zur Reaktion: wie der Körper Signale verarbeitet|From stimulus to reaction: how the body handles signals
      pubertaet|Erwachsen werden|Growing up|8|g8.2 o8.1|familie|Veränderungen in der Pubertät verstehen und Verantwortung übernehmen|Understand puberty and take responsibility
      oekosystem|Pflanzen und Ökosysteme|Plants and ecosystems|9|g9.1 g9.2 o9.1|wald|Fotosynthese und Stoffkreisläufe im Ökosystem erklären|Explain photosynthesis and cycles in ecosystems
      genetik|Genetik|Genetics|9,10|g10.1 o9.2 o10.1|dna|DNA, Vererbung und Mutationen verstehen|Understand DNA, heredity and mutations
      evolution|Evolution|Evolution|10|g10.2 g10.3 o10.2|steinzeit|Verstehen, wie neue Arten und der Mensch entstanden sind|Understand how new species and humans came about`),
    W(2, 'wchemie', 'kolben', 'Chemie', 'Chemistry', 'deck', `
      stoffe|Stoffe untersuchen|Testing substances|7,8|g7.1 o8.2|kolben|Stoffe an ihren Eigenschaften erkennen und trennen|Identify and separate substances by their properties
      metalle|Metalle|Metals|7,8|g7.2 g8.4 o8.1|kristall|Eigenschaften und Aufbau von Metallen verstehen|Understand the properties and structure of metals
      reaktion|Chemische Reaktionen|Chemical reactions|7,8|g7.3 o8.3|feuer|Reaktionen erkennen und Gleichungen ausgleichen|Recognise reactions and balance equations
      luftwasser|Luft und Wasser|Air and water|8|g8.1 g8.2 o8.1|molekuel|Zusammensetzung von Luft und Wasser untersuchen|Examine what air and water are made of
      salze|Salze und Ionen|Salts and ions|8,9|g8.3 o9.1|prismen|Verstehen, wie Atome zu Ionen und Salzen werden|Understand how atoms become ions and salts
      saeuren|Säuren und Basen|Acids and bases|8,9|g8.5 g9.1 o9.1|temperatur|pH-Werte bestimmen und Lösungen neutralisieren|Find pH values and neutralise solutions
      kohlenstoff|Kohlenstoff, Erdöl, Alkohol|Carbon, oil, alcohol|9|g9.2 g9.3 g9.4 o9.2|oelpumpe|Organische Stoffe und Energieträger kennen|Know organic substances and fuels
      kunststoff|Lebensmittel und Kunststoffe|Food and plastics|9,10|g10.2 g10.4 o9.4 o10.1|atom|Große Moleküle in Nahrung und Werkstoffen untersuchen|Examine large molecules in food and materials`),
    W(1, 'wphysik', 'atom', 'Physik', 'Physics', 'deck', `
      kraefte|Kräfte|Forces|7|g7.1 o7.1|magnet|Kräfte messen, darstellen und Hebel nutzen|Measure and draw forces and use levers
      strom|Spannung und Strom|Voltage and current|7,8|g7.2 g8.3 o7.3 o8.1|strom|Stromkreise bauen und Widerstände berechnen|Build circuits and work out resistance
      energie|Energie und Kraftwerke|Energy and power plants|7,9,10|g7.3 g9.2 o7.2 o10.1R|windmuehle|Energie umwandeln und Kraftwerke vergleichen|Transform energy and compare power plants
      druck|Druck und Auftrieb|Pressure and buoyancy|8|g8.1 o8.2|kueste|Verstehen, warum Schiffe schwimmen und Flugzeuge fliegen|Understand why ships float and planes fly
      waerme|Wärme und Klima|Heat and climate|8|g8.2 o8.3|temperatur|Wärme übertragen, Motoren verstehen und Klima erklären|Transfer heat, understand engines and explain climate
      elektronik|Elektronik|Electronics|9|g9.1 o9.1|chip|Halbleiter, Dioden und Solarzellen einsetzen|Use semiconductors, diodes and solar cells
      bewegung|Bewegung und Newton|Motion and Newton|9,10|g9.3 g10.1 o9.4R o9.5H|bewegung|Bewegungen berechnen und Newtons Gesetze anwenden|Calculate motion and use Newton's laws
      wellen|Schwingungen und Wellen|Oscillations and waves|10|g10.2 g10.4 o10.3R|welle|Schall, Licht und Wellen beschreiben|Describe sound, light and waves
      kosmos|Kosmos|Cosmos|9,10|g10.3 o9.3R o9.4H|sonnensystem|Planeten, Sterne und die Entstehung des Weltalls erforschen|Explore planets, stars and how the universe began
      kern|Kernphysik|Nuclear physics|9|o9.2R o9.3H|atom|Radioaktivität verstehen und Nutzen und Gefahren abwägen|Understand radioactivity and weigh up uses and dangers`),
    W(2, 'wgeografie', 'globus', 'Geografie', 'Geography', 'deck', `
      platten|Aufbau der Erde|Structure of the Earth|7|g7.1|vulkane|Plattentektonik, Vulkane und Erdbeben erklären|Explain plate tectonics, volcanoes and earthquakes
      afrika|Afrika|Africa|7|g7.2 g7.3 g7.4 o7.1 o7.2 o7.3|saeugetiere|Klimazonen, Wüsten und Leben in Afrika verstehen|Understand climate zones, deserts and life in Africa
      orient|Arabischer Raum|The Arab world|7|g7.5|oelpumpe|Oasen, Erdöl und Städte in der Wüste erkunden|Explore oases, oil and desert cities
      asien|Asien|Asia|8,9|g8.1 g8.2 g8.3 g8.4 o9.1 o9.3|pagode|Indien, China und den Pazifikraum vergleichen|Compare India, China and the Pacific region
      amerika|Amerika|The Americas|8,9|g9.1 g9.2 o8.2 o8.3|skyline|Landschaften, Megastädte und den Regenwald entdecken|Discover landscapes, megacities and the rainforest
      pole|Australien und Pole|Australia and the poles|7|o7.4|norden|Leben unter extremen Bedingungen verstehen|Understand life in extreme conditions
      weltmeer|Das Weltmeer|The world ocean|7,10|g10.1 o7.5|fische|Meeresströmungen, El Niño und Nutzung der Meere erklären|Explain ocean currents, El Niño and how we use the seas
      sachsen|Sachsen und Europa|Saxony and Europe|10|g10.2 g10.3 g10.4 o10.1 o10.2|landschaften|Naturräume, Wirtschaft und Wandel vor der Haustür untersuchen|Examine landscapes, economy and change close to home`),
    W(5, 'wgeschichte', 'dampflok', 'Geschichte', 'History', 'deck', `
      entdecker|Entdecker und Reformation|Explorers and Reformation|7|g7.1 o7.1 o7.2|segelschiff|Verstehen, wie sich das Weltbild um 1500 verändert hat|Understand how the view of the world changed around 1500
      absolutismus|Absolutismus und Aufklärung|Absolutism and Enlightenment|7|g7.2|krone|Die Macht der Könige und die Ideen der Aufklärung vergleichen|Compare royal power with Enlightenment ideas
      revolution|Revolutionen|Revolutions|7|g7.3 o7.3|megafon|Die Revolutionen in Amerika und Frankreich verstehen|Understand the American and French revolutions
      einheit|Einheit und Freiheit|Unity and freedom|7,8|g8.1 o7.4|parlament|Den Weg von 1815 bis zum Kaiserreich verfolgen|Follow the path from 1815 to the German Empire
      industrie|Industrialisierung|Industrialisation|7,8|g8.2 g8.3 o7.5|dampflok|Sehen, wie Maschinen Arbeit und Alltag verändert haben|See how machines changed work and daily life
      weltkrieg1|Erster Weltkrieg|First World War|8|g8.4 o8.1|kerze|Ursachen, Verlauf und Folgen des Krieges kennen|Know the causes, course and results of the war
      weimar|Weimarer Republik|Weimar Republic|8,9|g9.1 g9.2 o8.2 o8.3|zeitung|Verstehen, woran die erste deutsche Demokratie gescheitert ist|Understand why the first German democracy failed
      ns|NS-Zeit und Holocaust|Nazi era and Holocaust|8,9|g9.3 o8.4 o8.5|kerze|Wissen, was geschehen ist, und Verantwortung daraus ziehen|Know what happened and draw responsibility from it
      mauer|Kalter Krieg und Mauer|Cold War and the Wall|9,10|g10.1 g10.2 o9.1 o10.1|mauer|Das geteilte Deutschland zwischen Ost und West verstehen|Understand divided Germany between East and West
      europa|Einheit und Europa|Reunification and Europe|9,10|g10.3 o9.2|europa|Die Friedliche Revolution und das Zusammenwachsen Europas verstehen|Understand the Peaceful Revolution and how Europe grew together`),
    W(0, 'winformatik', 'chip', 'Informatik', 'Computer science', 'deck', `
      daten|Bits und Daten|Bits and data|7|g7.1 o7.2|chip|Binär zählen und verstehen, wie Bilder und Texte gespeichert werden|Count in binary and see how pictures and text are stored
      computer|Computer von innen|Inside a computer|7|g7.2 o7.1|roboter|Bauteile kennen und ihr Zusammenspiel verstehen|Know the parts and how they work together
      algorithmen|Algorithmen|Algorithms|7,8|g7.3 g8.1 o8.1|codebloecke|Abläufe mit Schleifen und Verzweigungen programmieren|Program sequences with loops and branches
      netze|Internet und Netzwerke|Internet and networks|8,9|g8.2 g9.3 o8.2|netzwerk|Dem Weg eines Datenpakets durch das Netz folgen|Follow a data packet through the network
      sicherheit|Sicherheit und Verschlüsselung|Security and encryption|8,9|g8.2 g9.3|schloss|Passwörter schützen, Phishing erkennen und Nachrichten verschlüsseln|Protect passwords, spot phishing and encrypt messages
      datenbanken|Datenbanken|Databases|9|g9.1 o9.1|zellen|Daten ordnen, abfragen und schützen|Organise, query and protect data
      ki|Künstliche Intelligenz|Artificial intelligence|9|g9.2|roboter|Verstehen, wie Maschinen aus Beispielen lernen|Understand how machines learn from examples
      web|Programmieren und Web|Coding and the web|10|g10.1 g10.2 o10.1|codebloecke|Eigene Programme und Webseiten entwickeln|Develop your own programs and websites`),
    W(1, 'wpolitik', 'parlament', 'Politik und Wirtschaft', 'Politics and economy', 'deck', `
      gesellschaft|Zusammenleben|Living together|7|g7.1 o7.1|gesichter|Konflikte untersuchen und in der Schule mitbestimmen|Analyse conflicts and have a say at school
      kommune|Meine Stadt|My town|7,8|g7.2 o8.1|haeuser|Verstehen, wer in der Gemeinde entscheidet und wie man mitmacht|Understand who decides locally and how to take part
      markt|Geld und Märkte|Money and markets|8|g8.1|muenzen|Angebot, Nachfrage und Preise verstehen und klug einkaufen|Understand supply, demand and prices and shop wisely
      netzwelt|Medien und Meinung|Media and opinion|8|g8.2|netzwerk|Fake News erkennen und die eigenen Daten schützen|Spot fake news and protect your data
      demokratie|Demokratie und Grundgesetz|Democracy and the constitution|9|g9.1 o9.1|parlament|Grundrechte, Wahlen und Gesetzgebung verstehen|Understand basic rights, elections and law-making
      recht|Recht und Gericht|Law and courts|7,8,9|g9.2 o7.2 o8.2 o9.2|waage|Rechte und Pflichten kennen und Fälle beurteilen|Know rights and duties and judge cases
      wirtschaft|Soziale Marktwirtschaft|Social market economy|10|g10.1 o10.1|zahnraeder|Den Wirtschaftskreislauf und die Rolle des Staates verstehen|Understand the economic cycle and the role of the state
      welt|Europa und die Welt|Europe and the world|8,9,10|g10.2 o8.3 o9.3 o10.2|europa|EU, UNO und globale Herausforderungen verstehen|Understand the EU, the UN and global challenges`),
  ];

  // art: Umgebung in umwelt.js. Von unten nach oben, so liegen die Welten auch im Bild uebereinander.
  PORTAL.welten = [
    { id: 'tiefsee', alter: '4-6', art: 'tiefsee', name: { de: 'Unterwasserwelt', en: 'Underwater world' }, fuer: { de: 'Kindergarten', en: 'Nursery' }, faecher: KITA },
    { id: 'inselwelt', alter: '7-9', art: 'meer', name: { de: 'Inselwelt', en: 'Island world' }, fuer: { de: 'Klasse 1 bis 4', en: 'Grades 1 to 4' }, faecher: GRUND },
    { id: 'himmel', alter: '10-12', art: 'himmel', name: { de: 'Himmelswelt', en: 'Sky world' }, fuer: { de: 'Klasse 5 und 6', en: 'Grades 5 and 6' }, faecher: PORTAL.faecher },
    { id: 'weltall', alter: '13-16', art: 'weltall', name: { de: 'Weltall', en: 'Outer space' }, fuer: { de: 'Klasse 7 bis 10', en: 'Grades 7 to 10' }, faecher: ALLFAECHER },
  ];
  PORTAL.alleFaecher = PORTAL.welten.flatMap(x => x.faecher);
  PORTAL.weltVon = fachId => PORTAL.welten.find(x => x.faecher.some(y => y.id === fachId));
}
