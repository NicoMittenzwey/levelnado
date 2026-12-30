// The worlds of the age groups: underwater world (kindergarten), island world (grades 1 to 4), sky world (grades 5 and 6, in topics.js), outer space (grades 7 to 10).
// Every line is a level: id | name de | en | grades | curriculum | build | goal de | en. The games of the island world are in island-games.js, those of the underwater world in kindergarten-games.js.
// New game: add it to GAMES below under "subject-level", fields like champion in topics.js, and append the address to the end of PLACES in transfer.js.
// Curriculum: "g" Gymnasium, "o" Oberschule, otherwise primary school. "7.2" = grade 7, learning area 2. R/H = Realschule/Hauptschule track.
{
  const GAMES = { ...window.ISLAND_GAMES, ...window.KINDERGARTEN_GAMES }; // 'juniormaths-to100': { champion: {...}, challengers: [...] }
  // Monster Arena (battle game with pets) is also a bonus game for the times tables, with easier numbers there
  if (GAMES['juniormaths-timestables']) GAMES['juniormaths-timestables'].challengers = [{ id: 'monsterarena-7', title: { de: 'Monster-Arena', en: 'Monster Arena' }, file: 'games/monsterarena.html', picture: 'games/monsterarena.jpg', from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '2, 5 und 9 besiegte Monster in einer Runde', en: '2, 5 and 9 beaten monsters in one run' },
            short: { de: 'Kämpf mit deinen Pets gegen Zahlen-Monster. Jede genaue Rechnung ist ein Treffer.', en: 'Fight number monsters with your pets. Every exact sum is a hit.' },
            goal: { de: 'Zahlen in Malaufgaben zerlegen und Rechenwege rückwärts denken', en: 'Split numbers into multiplications and think calculations backwards' } }];
  // Maps: per level x, z and the numbers of the predecessors
  const MAPS = {
    6: [[0, 11], [-11, 5, 0], [11, 4.5, 0], [0, -2.5, 0], [-9.5, -9, 1], [8.5, -10.5, 2, 3]],
    7: [[0, 13], [-11, 7, 0], [11, 6.5, 0], [0, .5, 0], [-12.5, -6, 1], [11.5, -7, 2], [0, -13, 3, 4]],
    8: [[-6, 13], [6, 12, 0], [14, 3, 1], [3, 1, 2], [-9, 2.5, 0], [-14, -8, 4], [-2.5, -11, 5, 3], [9.5, -12, 6]],
    9: [[0, 13], [-11, 7, 0], [0, 1.5, 0], [11.5, 7, 0], [-16, -4, 1], [14.5, -4.5, 3], [0, -10, 2], [-10.5, -14.5, 4], [10.5, -15, 5, 6]],
  };
  MAPS[10] = [...MAPS[9], [0, -21, 7]];
  const f = (h, deep, fog, cloud, light, stars) => ({ sky: h, deep, fog, cloud, light, stars });
  // Short colour rows: top, middle, horizon, panel, haze, accent
  const DEEP = [['#5fe3e0', '#0f9dbd', '#0a5f94', '#07406b', '#1492b8', '#ffb3c9'], ['#7ff0d0', '#12a79b', '#0a6a78', '#064550', '#16a49c', '#ffd98a'], ['#8fd9ff', '#2f86d6', '#214f9f', '#152f6e', '#357fcb', '#c9b3ff'], ['#ffc7e0', '#7f7fd8', '#2f4f9f', '#28306f', '#6f7ccb', '#ff9ad0'], ['#c8f59a', '#25ab86', '#0c6b6b', '#07484a', '#2ba58c', '#d8f28a'], ['#ffe0a0', '#38aec0', '#0f6a94', '#0a4569', '#3aa6bb', '#ffc46a']];
  const SEA = [['#1277c4', '#58c0ee', '#e4f8ff', '#0a3f70', '#bfe9f7', '#ffffff'], ['#0f86b8', '#4fd0d8', '#fff0c4', '#08425e', '#c4eee6', '#fff7e4'], ['#1a6fd0', '#7cc4ff', '#ffe4d0', '#0f3a7c', '#cfe4fa', '#ffffff'], ['#2a5fb8', '#f29ab0', '#ffe2ae', '#1f3673', '#f7cdc4', '#ffe9dc'], ['#0c7f9c', '#6fdcc0', '#f4ffd0', '#074552', '#cdf2dc', '#ffffff'], ['#3b52b4', '#b48ae8', '#ffd7c9', '#2a2f74', '#dcc3ee', '#ffeef8'], ['#0f6fae', '#ffb26a', '#ffefb8', '#0c3c63', '#ffdcae', '#fff3dc']];
  const ALL = [['#02030f', '#0a1440', '#1d3a8a'], ['#05020f', '#241048', '#6a2f9a'], ['#010b12', '#04303c', '#0f7c86'], ['#0c0310', '#3a0d38', '#a53468'], ['#030a06', '#0b3326', '#2a8a5a'], ['#0a0502', '#3a1a10', '#b0582c']];
  const deepsea = i => { const [a, b, c, t, n, w] = DEEP[i % 6]; return f([a, b, c], t, n, w, '#f0fff8'); }, sea = i => { const [a, b, c, t, n, w] = SEA[i % 7]; return f([a, b, c], t, n, w, '#fff2d4'); }, all = i => { const [a, b, c] = ALL[i % 6]; return f([a, a, b], b, a, c, '#fff6e6', true); };

  // worlds whose map is mirrored, for variety
  const MIRRORED = 'juniormaths juniorgerman music art ethics naturereef soundreef bodyreef friendsreef seniorenglish seniorbiology seniorchemistry seniorphysics seniorhistory computing'.split(' ');
  const PLAN = {
    kindergarten: r => ({ de: `Sächsischer Bildungsplan für Kitas, ${r}`, en: `Saxony education plan for nurseries, ${r}` }),
    primary: (subject, r) => ({ de: `Lehrplan Sachsen, Grundschule ${subject.de}: ${r.split(' ').map(x => { const [k, n] = x.split('.'); return `Klasse ${k === '12' ? '1/2' : k} Lernbereich ${n}`; }).join(', ')}`, en: `Saxony curriculum, primary school ${subject.en}: ${r.split(' ').map(x => { const [k, n] = x.split('.'); return `grade ${k === '12' ? '1/2' : k} area ${n}`; }).join(', ')}` }),
    secondary: (subject, r) => { const t = (kind, s, k, l) => { const x = r.split(' ').filter(y => y[0] === kind).map(y => { const [, a, n, z] = y.match(/^.([\d/]+)\.([\d+]+)([RH]?)$/); return `${k} ${a} ${l} ${n.replace('+', '/')}${z ? ` (${z === 'R' ? 'Realschule' : 'Hauptschule'})` : ''}`; }); return x.length ? `${s}: ${x.join(', ')}` : ''; };
      return { de: `Lehrplan Sachsen, ${subject.de} - ` + [t('g', 'Gymnasium', 'Klasse', 'Lernbereich'), t('o', 'Oberschule', 'Klasse', 'Lernbereich')].filter(Boolean).join('. '), en: `Saxony curriculum, ${subject.en} - ` + [t('g', 'Gymnasium', 'grade', 'area'), t('o', 'Oberschule', 'grade', 'area')].filter(Boolean).join('. ') }; },
  };
  function subject(age, kind, colors, id, build, de, en, base, text) {
    const lines = text.trim().split('\n').map(z => z.split('|').map(x => x.trim())), map = MAPS[lines.length], s = MIRRORED.includes(id) ? -1 : 1, name = { de, en };
    const paths = Object.fromEntries(lines.map(([t], i) => { const [x, z, ...v] = map[i]; return [t, [x * s, z, ...v.map(n => lines[n][0])]]; }));
    return { id, build, name, colors, base, paths, topics: lines.map(([t, nde, nen, kl, lp, b, zde, zen]) => ({ id: t, build: b, age, name: { de: nde, en: nen }, grades: kl === '-' ? [] : kl.split(',').map(Number), gym: [], os: [], plan: kind === 'kindergarten' ? PLAN.kindergarten(lp) : PLAN[kind](name, lp), target: { de: zde, en: zen }, champion: null, challengers: [], former: [], ...GAMES[`${id}-${t}`] })) };
  }
  const K = (i, ...a) => subject('4-6', 'kindergarten', deepsea(i), ...a), G = (i, ...a) => subject('7-9', 'primary', sea(i), ...a), W = (i, ...a) => subject('13-16', 'secondary', all(i), ...a);

  // The six areas of the Saxony education plan
  const KINDERGARTEN = [
    K(0, 'numberreef', 'tower', 'Zahlen und Formen', 'Numbers and shapes', 'reef', `
      counting|Zählen bis 10|Count to 10|-|Mathematische Bildung|tower|Dinge zählen und Mengen bis 10 erkennen|Count things and recognise amounts up to 10
      shapes|Formen|Shapes|-|Mathematische Bildung|shapes|Kreis, Dreieck und Viereck finden und benennen|Find and name circles, triangles and squares
      pattern|Muster|Patterns|-|Mathematische Bildung|pearls|Muster erkennen und weiterlegen|Spot patterns and continue them
      sorting|Sortieren|Sorting|-|Mathematische Bildung|shopping|Dinge nach Farbe, Form und Größe ordnen|Sort things by colour, shape and size
      comparing|Groß und klein|Big and small|-|Mathematische Bildung|measures|Länger, schwerer oder mehr: Dinge vergleichen|Longer, heavier or more: compare things
      space|Oben und unten|Up and down|-|Mathematische Bildung|cuboids|Sich im Raum zurechtfinden: oben, unten, davor, dahinter|Find your way in space: up, down, in front, behind`),
    K(1, 'languagereef', 'speechBubbles', 'Sprache', 'Language', 'reef', `
      rhymes|Reime|Rhymes|-|Kommunikative Bildung|speechBubbles|Hören, welche Wörter sich reimen|Hear which words rhyme
      syllables|Silben klatschen|Clap syllables|-|Kommunikative Bildung|drum|Wörter in Silben zerlegen und klatschen|Split words into syllables and clap them
      firstsounds|Anfangslaute|First sounds|-|Kommunikative Bildung|letters|Hören, mit welchem Laut ein Wort beginnt|Hear which sound a word starts with
      stories|Geschichten|Stories|-|Kommunikative Bildung|book|Zuhören und erzählen, was in einer Geschichte passiert|Listen and tell what happens in a story
      signs|Zeichen und Schilder|Signs and symbols|-|Kommunikative Bildung|trafficLight|Bilder, Schilder und den eigenen Namen erkennen|Recognise pictures, signs and your own name
      words|Neue Wörter|New words|-|Kommunikative Bildung|zoo|Tiere, Dinge und Farben benennen|Name animals, things and colours`),
    K(4, 'naturereef', 'plants', 'Natur und Technik', 'Nature and technology', 'reef', `
      animals|Tiere|Animals|-|Naturwissenschaftliche Bildung|mammals|Tiere kennen und wissen, wo sie wohnen|Know animals and where they live
      garden|Pflanzen|Plants|-|Naturwissenschaftliche Bildung|plants|Beobachten, wie aus einem Samen eine Blume wird|Watch a seed grow into a flower
      weather|Wetter|Weather|-|Naturwissenschaftliche Bildung|weather|Sonne, Regen, Wind und Schnee unterscheiden|Tell sun, rain, wind and snow apart
      water|Schwimmt es?|Does it float?|-|Naturwissenschaftliche Bildung|coast|Ausprobieren, was schwimmt und was untergeht|Try out what floats and what sinks
      technology|Räder und Maschinen|Wheels and machines|-|Naturwissenschaftliche Bildung|gears|Entdecken, wie Räder, Hebel und Magnete funktionieren|Discover how wheels, levers and magnets work
      environment|Müll trennen|Sort rubbish|-|Naturwissenschaftliche Bildung|forest|Lernen, was in welche Tonne gehört und warum|Learn what goes in which bin and why`),
    K(3, 'soundreef', 'palette', 'Musik und Kunst', 'Music and art', 'reef', `
      colors|Farben mischen|Mix colours|-|Ästhetische Bildung|palette|Farben kennen und neue Farben mischen|Know colours and mix new ones
      painting|Malen und Basteln|Paint and craft|-|Ästhetische Bildung|pen|Eigene Bilder und Figuren gestalten|Make your own pictures and figures
      sounds|Geräusche|Sounds|-|Ästhetische Bildung|media|Geräusche erkennen: laut, leise, hoch und tief|Recognise sounds: loud, quiet, high and low
      rhythm|Trommeln|Drumming|-|Ästhetische Bildung|drum|Einen Rhythmus nachspielen|Play a rhythm back
      songs|Lieder|Songs|-|Ästhetische Bildung|notes|Lieder erkennen und mitsingen|Recognise songs and sing along
      theater|Tanz und Theater|Dance and theatre|-|Ästhetische Bildung|theater|In Rollen schlüpfen und zu Musik tanzen|Play roles and dance to music`),
    K(5, 'bodyreef', 'balls', 'Körper und Bewegung', 'Body and movement', 'reef', `
      body|Mein Körper|My body|-|Somatische Bildung|turner|Körperteile benennen und wissen, was sie können|Name body parts and know what they do
      senses|Fünf Sinne|Five senses|-|Somatische Bildung|eye|Sehen, hören, riechen, schmecken und fühlen|See, hear, smell, taste and touch
      food|Gesund essen|Healthy food|-|Somatische Bildung|fruit|Obst, Gemüse und gesunde Mahlzeiten kennen|Know fruit, vegetables and healthy meals
      teeth|Waschen und Zähne putzen|Washing and brushing teeth|-|Somatische Bildung|tooth|Wissen, wie man Hände und Zähne richtig putzt|Know how to clean hands and teeth properly
      moving|Hüpfen und Balancieren|Jump and balance|-|Somatische Bildung|balls|Geschickt werden und schnell reagieren|Get skilful and react quickly
      safe|Sicher unterwegs|Stay safe|-|Somatische Bildung|trafficLight|Sicher über die Straße gehen und Hilfe holen|Cross the road safely and get help`),
    K(2, 'friendsreef', 'faces', 'Ich und die anderen', 'Me and others', 'reef', `
      feelings|Gefühle|Feelings|-|Soziale Bildung|faces|Erkennen, wie es mir und anderen geht|Recognise how I and others feel
      family|Familie|Family|-|Soziale Bildung|family|Über Familie reden und sehen, wie verschieden Familien sind|Talk about family and see how different families are
      friends|Freunde|Friends|-|Soziale Bildung|heart|Teilen, trösten und zusammen spielen|Share, comfort and play together
      rules|Regeln und Streit|Rules and arguments|-|Soziale Bildung|scales|Regeln verstehen und sich wieder vertragen|Understand rules and make up again
      festivals|Feste|Celebrations|-|Soziale Bildung|presents|Feste aus verschiedenen Ländern kennenlernen|Get to know celebrations from different countries
      joiningin|Mitbestimmen|Have a say|-|Soziale Bildung|megaphone|Sagen, was man möchte, und gemeinsam entscheiden|Say what you want and decide together`),
  ];

  const BASE = [
    G(0, 'juniorgerman', 'book', 'Deutsch', 'German', 'grass', `
      letters|Buchstaben und Laute|Letters and sounds|1,2|12.2|letters|Laute hören und den richtigen Buchstaben zuordnen|Hear sounds and match the right letter
      syllables|Silben und erste Wörter|Syllables and first words|1,2|12.3|drum|Aus Silben Wörter bauen und lesen|Build and read words from syllables
      sentences|Sätze bauen|Build sentences|1,2|12.5 3.5|school|Aussage, Frage und Ausruf bilden und das richtige Satzzeichen setzen|Form statements, questions and commands with the right punctuation
      storytelling|Erzählen und Märchen|Stories and fairy tales|1,2,3|12.1 12.4 3.1|castle|Geschichten verstehen, ordnen und spannend erzählen|Understand, order and tell exciting stories
      wordtypes|Wortarten|Word classes|1,2,3|12.5 3.5|speechBubbles|Nomen, Verben, Adjektive und Pronomen erkennen|Recognise nouns, verbs, adjectives and pronouns
      spelling|Rechtschreibung|Spelling|3,4|3.2 4.2|pen|Doppelte Mitlaute, ie, ck und tz richtig schreiben und Wörter ableiten|Spell double consonants, ie, ck and tz and derive words
      reading|Leseprofi|Reading pro|3,4|3.3 4.3|book|Texte flüssig lesen und wichtige Informationen finden|Read fluently and find key information
      sentenceparts|Satzglieder und Zeiten|Sentence parts and tenses|3,4|3.5 4.5|gears|Subjekt und Prädikat finden und Verben in die richtige Zeit setzen|Find subject and predicate and put verbs in the right tense
      texts|Eigene Texte|Your own texts|3,4|3.2 4.2|letter|Briefe, Anleitungen und Geschichten schreiben und verbessern|Write and improve letters, instructions and stories
      media|Wahr oder falsch?|True or fake?|4|4.4|media|Prüfen, ob eine Nachricht stimmt, und mit Medien umgehen|Check whether news is true and handle media well`),
    G(1, 'juniormaths', 'maths', 'Mathe', 'Maths', 'grass', `
      to100|Zahlen bis 100|Numbers to 100|1,2|12.2|numbers|Zahlen vergleichen, ordnen und in Zehner und Einer zerlegen|Compare and order numbers and split them into tens and ones
      plusminus|Plus und Minus|Plus and minus|1,2|12.2|tower|Bis 100 sicher addieren und subtrahieren|Add and subtract confidently up to 100
      timestables|Einmaleins|Times tables|1,2,3|12.2 3.2|pearls|Malaufgaben und Geteiltaufgaben im Kopf lösen|Solve times and division tasks in your head
      shapes|Formen und Körper|Shapes and solids|1,2,3|12.1 3.1|shapes|Flächen und Körper erkennen und Würfelnetze falten|Recognise shapes and solids and fold cube nets
      money|Geld|Money|1,2,3|12.3 3.3|coins|Mit Euro und Cent bezahlen und Wechselgeld berechnen|Pay with euros and cents and work out change
      clock|Uhr und Kalender|Clock and calendar|1,2,3|12.3 3.3|clock|Uhrzeiten ablesen und Zeitspannen berechnen|Read the time and work out how long things take
      symmetry|Spiegeln und Muster|Mirrors and patterns|1,2,3|12.1 3.1|angle|Spiegelachsen finden und Muster fortsetzen|Find mirror lines and continue patterns
      million|Zahlen bis zur Million|Numbers to a million|3,4|3.2 4.2|decimals|Große Zahlen lesen, runden und schriftlich rechnen|Read and round big numbers and use written methods
      measuring|Länge, Gewicht, Volumen|Length, weight, volume|3,4|3.3 4.3|measures|Messen, schätzen und Einheiten umrechnen|Measure, estimate and convert units
      chance|Daten und Zufall|Data and chance|3,4|12.4 3.4 4.4|chance|Diagramme lesen und Chancen einschätzen|Read charts and judge chances`),
    G(4, 'juniorscience', 'windmill', 'Sachunterricht', 'Science and society', 'grass', `
      healthy|Mein Körper|My body|1,2,3,4|12.2 3.2 4.2|turner|Sinne, Atmung und Ernährung verstehen und gesund bleiben|Understand senses, breathing and food and stay healthy
      seasons|Bäume und Jahreszeiten|Trees and seasons|1,2|12.3|forest|Laub- und Nadelbäume erkennen und das Jahr verfolgen|Recognise trees and follow the year
      pets|Haustiere und Vögel|Pets and birds|1,2|12.3|birds|Tiere kennen und wissen, was sie brauchen|Know animals and what they need
      meadow|Wiese, Wald und Teich|Meadow, forest and pond|3,4|3.3 4.3|amphibians|Lebensräume erkunden und verstehen, wer dort zusammenlebt|Explore habitats and see who lives there together
      air|Luft, Licht und Wetter|Air, light and weather|1,2,3|12.4 3.4|weather|Schatten, Wind und Wetter erforschen|Explore shadows, wind and weather
      water|Wasserkreislauf|Water cycle|3|3.4|waterCycle|Dem Weg des Wassers folgen: verdunsten, regnen, fließen|Follow water as it evaporates, rains and flows
      fire|Feuer und Wärme|Fire and heat|4|4.4|fire|Verstehen, was Feuer braucht und wie man es löscht|Understand what fire needs and how to put it out
      traffic|Sicher im Verkehr|Road safety|1,2,3,4|12.5 3.5 4.5|trafficLight|Schilder kennen und zu Fuß und mit dem Rad sicher ankommen|Know road signs and travel safely on foot and by bike
      map|Karte und Kompass|Map and compass|3,4|3.5 4.5|compass|Himmelsrichtungen finden, Karten lesen und Sachsen entdecken|Find directions, read maps and discover Saxony
      longago|Früher und heute|Then and now|3,4|3.1 4.1|stoneage|Vergleichen, wie Menschen früher gelebt und gelernt haben|Compare how people used to live and learn`),
    G(6, 'juniorenglish', 'english', 'Englisch', 'English', 'grass', `
      me|Me and my family|Me and my family|3,4|3.1 4.1|family|Sich auf Englisch vorstellen und über die Familie reden|Introduce yourself and talk about your family
      body|Body and clothes|Body and clothes|3,4|3.2 4.2|turner|Körperteile, Farben und Kleidung benennen|Name body parts, colours and clothes
      home|At home|At home|3,4|3.3 4.3|houses|Zimmer und Möbel kennen und sagen, wo etwas ist|Know rooms and furniture and say where things are
      food|Food and drink|Food and drink|3,4|3.4 4.4|food|Essen und Trinken bestellen|Order food and drinks
      shopping|Let's go shopping|Let's go shopping|3,4|3.5 4.5|shopping|Nach Preisen fragen und einkaufen|Ask for prices and go shopping
      school|At school|At school|3,4|3.6 4.6|school|Schulsachen, Wochentage und Uhrzeiten sagen|Say school things, weekdays and times
      hobbies|My hobbies|My hobbies|3,4|3.7 4.7|balls|Über Sport, Spiele und Hobbys sprechen|Talk about sports, games and hobbies
      animals|Animals|Animals|3,4|3.8 4.8|zoo|Tiere auf Englisch kennen und beschreiben|Know and describe animals
      daytrip|Let's go on a trip|Let's go on a trip|3,4|3.9 4.9|sailingShip|Verkehrsmittel und Ausflugsziele kennen|Know ways to travel and places to visit
      festivals|Around the year|Around the year|3,4|3.10 4.10|presents|Monate, Jahreszeiten und Feste kennen|Know months, seasons and festivals`),
    G(3, 'music', 'notes', 'Musik', 'Music', 'grass', `
      voice|Stimme und Singen|Voice and singing|1,2,3,4|12.1 3.1 4.1|speechBubbles|Melodien nachsingen und die eigene Stimme entdecken|Sing tunes back and discover your voice
      rhythm|Rhythmus|Rhythm|1,2,3,4|12.2 3.2 4.2|drum|Einen Grundschlag halten und Rhythmen nachspielen|Keep a beat and play rhythms back
      instruments|Instrumente|Instruments|1,2,3|12.4 3.4|piano|Instrumente am Klang und am Aussehen erkennen|Recognise instruments by sound and look
      notes|Noten lesen|Reading music|3,4|3.2 4.2|notes|Notenwerte kennen und einfache Melodien lesen|Know note values and read simple tunes
      dance|Tänze der Welt|Dances of the world|1,2,3,4|12.3 3.3 4.3|theater|Musik in Bewegung umsetzen und Tänze kennenlernen|Turn music into movement and get to know dances
      composers|Komponisten und Oper|Composers and opera|3,4|3.4 4.4|media|Berühmte Musik hören und ihre Geschichten verstehen|Listen to famous music and understand its stories`),
    G(5, 'art', 'palette', 'Kunst', 'Art', 'grass', `
      colorwheel|Farbkreis|Colour wheel|1,2|12.1|palette|Farben mischen und ihre Wirkung entdecken|Mix colours and discover their effect
      pictures|Malen und Zeichnen|Paint and draw|1,2,3,4|12.1 3.1 4.1|pen|Bilder gestalten und den Platz auf dem Blatt nutzen|Create pictures and use the space on the page
      printing|Drucken und Schrift|Printing and lettering|1,2,3,4|12.1 3.1 4.1|letters|Mit Stempeln, Mustern und Buchstaben gestalten|Design with stamps, patterns and letters
      building|Formen und Bauen|Model and build|1,2,3,4|12.2 3.2 4.2|cuboids|Figuren, Räume und Gebäude entwerfen|Design figures, rooms and buildings
      shadow|Schattenspiel und Aktion|Shadow play and action|1,2,3,4|12.3 3.3 4.3|light|Mit Licht, Schatten und dem eigenen Körper gestalten|Create with light, shadow and your own body
      artworks|Kunstdetektive|Art detectives|1,2,3,4|12.3 3.3 4.3|pictureFrame|Berühmte Kunstwerke genau anschauen und nachbauen|Look closely at famous works of art and rebuild them`),
    G(2, 'ethics', 'heart', 'Ethik', 'Ethics', 'grass', `
      me|Ich bin ich|I am me|1,2,3,4|12.1 3.1 4.1|faces|Eigene Gefühle, Stärken und Wünsche kennen|Know your own feelings, strengths and wishes
      friendship|Freundschaft und Streit|Friendship and arguments|1,2,3|12.2 3.2|heart|Streit fair lösen und Freundschaft pflegen|Solve arguments fairly and care for friends
      truth|Wahrheit und Lüge|Truth and lies|3|3.2|theater|Überlegen, warum Ehrlichkeit wichtig ist|Think about why honesty matters
      celebrations|Feste und Religionen|Festivals and religions|1,2,3,4|12.3 3.3 4.3|religions|Feste im Christentum, Judentum und Islam kennen|Know Christian, Jewish and Muslim festivals
      childrensrights|Kinderrechte|Children's rights|4|4.4|megaphone|Eigene Rechte kennen und für Gerechtigkeit eintreten|Know your rights and stand up for fairness
      wonder|Fragen an die Welt|Questions about the world|1,2,3,4|12.4 3.4 4.4|solarSystem|Über Natur, Zeit und Glück nachdenken|Think about nature, time and happiness`),
  ];

  const SPACE_SUBJECTS = [
    W(0, 'seniormaths', 'func', 'Mathe', 'Maths', 'deck', `
      rational|Rationale Zahlen|Rational numbers|7|g7.2 o7.3|temperature|Mit negativen Zahlen und Brüchen rechnen|Calculate with negative numbers and fractions
      percent|Prozente und Zinsen|Per cent and interest|7,8,10|o7.1R o7.2H o8.1H g10.5|coins|Rabatte, Anteile und Zinsen berechnen|Work out discounts, shares and interest
      equations|Terme und Gleichungen|Terms and equations|8|g8.1 o8.1R o8.2H|measures|Gleichungen aufstellen und Schritt für Schritt lösen|Set up equations and solve them step by step
      linear|Lineare Funktionen|Linear functions|8|g8.3 o8.2R|func|Geraden zeichnen, deuten und ihren Schnittpunkt finden|Draw and read lines and find where they cross
      pythagoras|Pythagoras und Winkel|Pythagoras and angles|9|g9.3 o9.1|triangles|Seiten und Winkel in rechtwinkligen Dreiecken berechnen|Work out sides and angles in right-angled triangles
      circle|Kreis und Zylinder|Circles and cylinders|8,9|g9.2 o8.3R o8.4H|gears|Umfang, Fläche und Volumen mit Pi bestimmen|Use pi for circumference, area and volume
      body|Pyramide, Kegel, Kugel|Pyramid, cone, sphere|7,9|g7.3 g9.2 o9.2|shapes|Körper darstellen und ihr Volumen berechnen|Draw solids and work out their volume
      quadratic|Quadratische Funktionen|Quadratic functions|9|g9.1 o9.3R|proportions|Parabeln verstehen und quadratische Gleichungen lösen|Understand parabolas and solve quadratic equations
      probability|Zufall und Statistik|Chance and statistics|8,9,10|g8.2 g9.4 g10.2 o9.4R o10.3|chance|Wahrscheinlichkeiten berechnen und Daten auswerten|Work out probabilities and analyse data
      growth|Wachstum und Schwingung|Growth and waves|10|g10.1 g10.4 o10.2|wave|Exponential- und Sinusfunktionen auf echte Vorgänge anwenden|Use exponential and sine functions for real processes`),
    W(3, 'seniorgerman', 'book', 'Deutsch', 'German', 'deck', `
      reporting|Berichten und beschreiben|Reports and descriptions|7|g7.2 o7.1|newspaper|Berichte, Reportagen und Inhaltsangaben schreiben|Write reports, features and summaries
      ballads|Balladen und Gedichte|Ballads and poems|7,8|g7.3 g8.3 o7.6|castle|Balladen erleben und sprachliche Bilder deuten|Experience ballads and read their imagery
      commas|Kommas und Satzbau|Commas and syntax|7,8|g7.4 g8.4 o7.2 o8.2|gears|Nebensätze erkennen und Kommas sicher setzen|Spot subordinate clauses and place commas
      discussing|Argumentieren|Arguing a case|7,8,9|g7.2 g8.2 g9.2|megaphone|Thesen aufstellen, begründen und Einwände entkräften|Make claims, back them up and answer objections
      shortstories|Kurzgeschichten|Short stories|7,8,10|g7.3 g10.3 o8.5|book|Kurze Erzähltexte und Krimis deuten|Interpret short stories and crime fiction
      drama|Drama und Theater|Drama and theatre|9,10|g9.3 g10.5 o9.5R|theater|Konflikte im Drama verstehen und Szenen umsetzen|Understand conflict in drama and stage scenes
      media|Medien und Werbung|Media and advertising|7,8,9|g7.3 o8.4 o9.4|media|Durchschauen, wie Nachrichten und Werbung wirken|See through how news and advertising work
      language|Sprache unter der Lupe|Language up close|9,10|g9.4 g10.6|speechBubbles|Wortbedeutung, Stil und Manipulation durch Sprache erkennen|Recognise meaning, style and manipulation in language`),
    W(5, 'seniorenglish', 'skyline', 'Englisch', 'English', 'deck', `
      teenage|Teenage life|Teenage life|7,8|g7/8.3 o7/8.1|faces|Über Freundschaft, Konflikte und sich selbst sprechen|Talk about friendship, conflict and yourself
      tenses|Tense Machine|Tense Machine|7,8|g7/8.2|clock|Alle wichtigen Zeitformen sicher verwenden|Use all the important tenses confidently
      ifclauses|If and passive|If and passive|7,8|g7/8.2|gears|Bedingungssätze, Passiv und indirekte Rede bilden|Form conditionals, passive and reported speech
      world|English around the world|English around the world|7,8,9,10|g7/8.3 g9/10.3 o7/8.8|globe|USA, Commonwealth und ihre Kulturen entdecken|Discover the USA, the Commonwealth and their cultures
      environment|Life on Earth|Life on Earth|7,8|g7/8.3 o7/8.3|forest|Über Umwelt, Klima und Natur diskutieren|Discuss environment, climate and nature
      jobs|Education and work|Education and work|9,10|g9/10.3 o9/10.4|letter|Bewerbung und Lebenslauf auf Englisch schreiben|Write an application and a CV
      media|Media and arts|Media and arts|7,8,9,10|g7/8.3 g9/10.3 o9/10.7|media|Filme, Songs und soziale Netzwerke beschreiben und bewerten|Describe and judge films, songs and social networks
      history|Past, present and future|Past, present and future|7,8,9,10|g7/8.3 g9/10.3 o9/10.10|rocket|Geschichte und Zukunft der englischsprachigen Welt verstehen|Understand the past and future of the English-speaking world`),
    W(4, 'seniorbiology', 'dna', 'Biologie', 'Biology', 'deck', `
      viruses|Bakterien und Viren|Bacteria and viruses|7|g7.1|virus|Krankheitserreger unterscheiden und sich schützen|Tell germs apart and protect yourself
      immune|Blut und Immunsystem|Blood and immune system|7|g7.2 o7.1|heart|Verstehen, wie Herz, Blut und Abwehr zusammenarbeiten|Understand how heart, blood and defences work together
      digestion|Ernährung und Verdauung|Food and digestion|7|g7.3 o7.1|fruit|Den Weg der Nahrung durch den Körper verfolgen|Follow food on its way through the body
      skeleton|Skelett und Muskeln|Skeleton and muscles|7,8|g7.4 o8.1|turner|Knochen, Gelenke und Muskeln kennen|Know bones, joints and muscles
      nerves|Sinne, Nerven, Hormone|Senses, nerves, hormones|8|g8.1 o8.1|eye|Vom Reiz zur Reaktion: wie der Körper Signale verarbeitet|From stimulus to reaction: how the body handles signals
      puberty|Erwachsen werden|Growing up|8|g8.2 o8.1|family|Veränderungen in der Pubertät verstehen und Verantwortung übernehmen|Understand puberty and take responsibility
      ecosystem|Pflanzen und Ökosysteme|Plants and ecosystems|9|g9.1 g9.2 o9.1|forest|Fotosynthese und Stoffkreisläufe im Ökosystem erklären|Explain photosynthesis and cycles in ecosystems
      genetics|Genetik|Genetics|9,10|g10.1 o9.2 o10.1|dna|DNA, Vererbung und Mutationen verstehen|Understand DNA, heredity and mutations
      evolution|Evolution|Evolution|10|g10.2 g10.3 o10.2|stoneage|Verstehen, wie neue Arten und der Mensch entstanden sind|Understand how new species and humans came about`),
    W(2, 'seniorchemistry', 'flask', 'Chemie', 'Chemistry', 'deck', `
      substances|Stoffe untersuchen|Testing substances|7,8|g7.1 o8.2|flask|Stoffe an ihren Eigenschaften erkennen und trennen|Identify and separate substances by their properties
      metals|Metalle|Metals|7,8|g7.2 g8.4 o8.1|crystal|Eigenschaften und Aufbau von Metallen verstehen|Understand the properties and structure of metals
      reaction|Chemische Reaktionen|Chemical reactions|7,8|g7.3 o8.3|fire|Reaktionen erkennen und Gleichungen ausgleichen|Recognise reactions and balance equations
      airwater|Luft und Wasser|Air and water|8|g8.1 g8.2 o8.1|molecule|Zusammensetzung von Luft und Wasser untersuchen|Examine what air and water are made of
      salts|Salze und Ionen|Salts and ions|8,9|g8.3 o9.1|prisms|Verstehen, wie Atome zu Ionen und Salzen werden|Understand how atoms become ions and salts
      acids|Säuren und Basen|Acids and bases|8,9|g8.5 g9.1 o9.1|temperature|pH-Werte bestimmen und Lösungen neutralisieren|Find pH values and neutralise solutions
      carbon|Kohlenstoff, Erdöl, Alkohol|Carbon, oil, alcohol|9|g9.2 g9.3 g9.4 o9.2|oilPump|Organische Stoffe und Energieträger kennen|Know organic substances and fuels
      plastics|Lebensmittel und Kunststoffe|Food and plastics|9,10|g10.2 g10.4 o9.4 o10.1|atom|Große Moleküle in Nahrung und Werkstoffen untersuchen|Examine large molecules in food and materials`),
    W(1, 'seniorphysics', 'atom', 'Physik', 'Physics', 'deck', `
      forces|Kräfte|Forces|7|g7.1 o7.1|magnet|Kräfte messen, darstellen und Hebel nutzen|Measure and draw forces and use levers
      electricity|Spannung und Strom|Voltage and current|7,8|g7.2 g8.3 o7.3 o8.1|electricity|Stromkreise bauen und Widerstände berechnen|Build circuits and work out resistance
      energy|Energie und Kraftwerke|Energy and power plants|7,9,10|g7.3 g9.2 o7.2 o10.1R|windmill|Energie umwandeln und Kraftwerke vergleichen|Transform energy and compare power plants
      pressure|Druck und Auftrieb|Pressure and buoyancy|8|g8.1 o8.2|coast|Verstehen, warum Schiffe schwimmen und Flugzeuge fliegen|Understand why ships float and planes fly
      heat|Wärme und Klima|Heat and climate|8|g8.2 o8.3|temperature|Wärme übertragen, Motoren verstehen und Klima erklären|Transfer heat, understand engines and explain climate
      electronics|Elektronik|Electronics|9|g9.1 o9.1|chip|Halbleiter, Dioden und Solarzellen einsetzen|Use semiconductors, diodes and solar cells
      motion|Bewegung und Newton|Motion and Newton|9,10|g9.3 g10.1 o9.4R o9.5H|motion|Bewegungen berechnen und Newtons Gesetze anwenden|Calculate motion and use Newton's laws
      waves|Schwingungen und Wellen|Oscillations and waves|10|g10.2 g10.4 o10.3R|wave|Schall, Licht und Wellen beschreiben|Describe sound, light and waves
      cosmos|Kosmos|Cosmos|9,10|g10.3 o9.3R o9.4H|solarSystem|Planeten, Sterne und die Entstehung des Weltalls erforschen|Explore planets, stars and how the universe began
      nuclear|Kernphysik|Nuclear physics|9|o9.2R o9.3H|atom|Radioaktivität verstehen und Nutzen und Gefahren abwägen|Understand radioactivity and weigh up uses and dangers`),
    W(2, 'seniorgeography', 'globe', 'Geografie', 'Geography', 'deck', `
      plates|Aufbau der Erde|Structure of the Earth|7|g7.1|volcanoes|Plattentektonik, Vulkane und Erdbeben erklären|Explain plate tectonics, volcanoes and earthquakes
      africa|Afrika|Africa|7|g7.2 g7.3 g7.4 o7.1 o7.2 o7.3|mammals|Klimazonen, Wüsten und Leben in Afrika verstehen|Understand climate zones, deserts and life in Africa
      orient|Arabischer Raum|The Arab world|7|g7.5|oilPump|Oasen, Erdöl und Städte in der Wüste erkunden|Explore oases, oil and desert cities
      asia|Asien|Asia|8,9|g8.1 g8.2 g8.3 g8.4 o9.1 o9.3|pagoda|Indien, China und den Pazifikraum vergleichen|Compare India, China and the Pacific region
      america|Amerika|The Americas|8,9|g9.1 g9.2 o8.2 o8.3|skyline|Landschaften, Megastädte und den Regenwald entdecken|Discover landscapes, megacities and the rainforest
      poles|Australien und Pole|Australia and the poles|7|o7.4|arctic|Leben unter extremen Bedingungen verstehen|Understand life in extreme conditions
      oceans|Das Weltmeer|The world ocean|7,10|g10.1 o7.5|fish|Meeresströmungen, El Niño und Nutzung der Meere erklären|Explain ocean currents, El Niño and how we use the seas
      saxony|Sachsen und Europa|Saxony and Europe|10|g10.2 g10.3 g10.4 o10.1 o10.2|landscapes|Naturräume, Wirtschaft und Wandel vor der Haustür untersuchen|Examine landscapes, economy and change close to home`),
    W(5, 'seniorhistory', 'steamEngine', 'Geschichte', 'History', 'deck', `
      explorers|Entdecker und Reformation|Explorers and Reformation|7|g7.1 o7.1 o7.2|sailingShip|Verstehen, wie sich das Weltbild um 1500 verändert hat|Understand how the view of the world changed around 1500
      absolutism|Absolutismus und Aufklärung|Absolutism and Enlightenment|7|g7.2|crown|Die Macht der Könige und die Ideen der Aufklärung vergleichen|Compare royal power with Enlightenment ideas
      revolution|Revolutionen|Revolutions|7|g7.3 o7.3|megaphone|Die Revolutionen in Amerika und Frankreich verstehen|Understand the American and French revolutions
      unification|Einheit und Freiheit|Unity and freedom|7,8|g8.1 o7.4|parliament|Den Weg von 1815 bis zum Kaiserreich verfolgen|Follow the path from 1815 to the German Empire
      industry|Industrialisierung|Industrialisation|7,8|g8.2 g8.3 o7.5|steamEngine|Sehen, wie Maschinen Arbeit und Alltag verändert haben|See how machines changed work and daily life
      worldwar1|Erster Weltkrieg|First World War|8|g8.4 o8.1|candle|Ursachen, Verlauf und Folgen des Krieges kennen|Know the causes, course and results of the war
      weimar|Weimarer Republik|Weimar Republic|8,9|g9.1 g9.2 o8.2 o8.3|newspaper|Verstehen, woran die erste deutsche Demokratie gescheitert ist|Understand why the first German democracy failed
      ns|NS-Zeit und Holocaust|Nazi era and Holocaust|8,9|g9.3 o8.4 o8.5|candle|Wissen, was geschehen ist, und Verantwortung daraus ziehen|Know what happened and draw responsibility from it
      wall|Kalter Krieg und Mauer|Cold War and the Wall|9,10|g10.1 g10.2 o9.1 o10.1|wall|Das geteilte Deutschland zwischen Ost und West verstehen|Understand divided Germany between East and West
      europe|Einheit und Europa|Reunification and Europe|9,10|g10.3 o9.2|europe|Die Friedliche Revolution und das Zusammenwachsen Europas verstehen|Understand the Peaceful Revolution and how Europe grew together`),
    W(0, 'computing', 'chip', 'Informatik', 'Computer science', 'deck', `
      data|Bits und Daten|Bits and data|7|g7.1 o7.2|chip|Binär zählen und verstehen, wie Bilder und Texte gespeichert werden|Count in binary and see how pictures and text are stored
      computer|Computer von innen|Inside a computer|7|g7.2 o7.1|robot|Bauteile kennen und ihr Zusammenspiel verstehen|Know the parts and how they work together
      algorithms|Algorithmen|Algorithms|7,8|g7.3 g8.1 o8.1|codeblocks|Abläufe mit Schleifen und Verzweigungen programmieren|Program sequences with loops and branches
      networks|Internet und Netzwerke|Internet and networks|8,9|g8.2 g9.3 o8.2|network|Dem Weg eines Datenpakets durch das Netz folgen|Follow a data packet through the network
      security|Sicherheit und Verschlüsselung|Security and encryption|8,9|g8.2 g9.3|lock|Passwörter schützen, Phishing erkennen und Nachrichten verschlüsseln|Protect passwords, spot phishing and encrypt messages
      databases|Datenbanken|Databases|9|g9.1 o9.1|cells|Daten ordnen, abfragen und schützen|Organise, query and protect data
      ai|Künstliche Intelligenz|Artificial intelligence|9|g9.2|robot|Verstehen, wie Maschinen aus Beispielen lernen|Understand how machines learn from examples
      web|Programmieren und Web|Coding and the web|10|g10.1 g10.2 o10.1|codeblocks|Eigene Programme und Webseiten entwickeln|Develop your own programs and websites`),
    W(1, 'politics', 'parliament', 'Politik und Wirtschaft', 'Politics and economy', 'deck', `
      society|Zusammenleben|Living together|7|g7.1 o7.1|faces|Konflikte untersuchen und in der Schule mitbestimmen|Analyse conflicts and have a say at school
      localgovernment|Meine Stadt|My town|7,8|g7.2 o8.1|houses|Verstehen, wer in der Gemeinde entscheidet und wie man mitmacht|Understand who decides locally and how to take part
      market|Geld und Märkte|Money and markets|8|g8.1|coins|Angebot, Nachfrage und Preise verstehen und klug einkaufen|Understand supply, demand and prices and shop wisely
      onlineworld|Medien und Meinung|Media and opinion|8|g8.2|network|Fake News erkennen und die eigenen Daten schützen|Spot fake news and protect your data
      democracy|Demokratie und Grundgesetz|Democracy and the constitution|9|g9.1 o9.1|parliament|Grundrechte, Wahlen und Gesetzgebung verstehen|Understand basic rights, elections and law-making
      law|Recht und Gericht|Law and courts|7,8,9|g9.2 o7.2 o8.2 o9.2|scales|Rechte und Pflichten kennen und Fälle beurteilen|Know rights and duties and judge cases
      economy|Soziale Marktwirtschaft|Social market economy|10|g10.1 o10.1|gears|Den Wirtschaftskreislauf und die Rolle des Staates verstehen|Understand the economic cycle and the role of the state
      world|Europa und die Welt|Europe and the world|8,9,10|g10.2 o8.3 o9.3 o10.2|europe|EU, UNO und globale Herausforderungen verstehen|Understand the EU, the UN and global challenges`),
  ];

  // kind: environment in environment.js. From bottom to top, the way the worlds also lie on top of each other in the picture.
  PORTAL.worlds = [
    { id: 'deepsea', age: '4-6', kind: 'deepsea', name: { de: 'Unterwasserwelt', en: 'Underwater world' }, target: { de: 'Kindergarten', en: 'Nursery' }, subjects: KINDERGARTEN },
    { id: 'islands', age: '7-9', kind: 'sea', name: { de: 'Inselwelt', en: 'Island world' }, target: { de: 'Klasse 1 bis 4', en: 'Grades 1 to 4' }, subjects: BASE },
    { id: 'sky', age: '10-12', kind: 'sky', name: { de: 'Himmelswelt', en: 'Sky world' }, target: { de: 'Klasse 5 und 6', en: 'Grades 5 and 6' }, subjects: PORTAL.subjects },
    { id: 'outerspace', age: '13-16', kind: 'outerspace', name: { de: 'Weltall', en: 'Outer space' }, target: { de: 'Klasse 7 bis 10', en: 'Grades 7 to 10' }, subjects: SPACE_SUBJECTS },
  ];
  PORTAL.allSubjects = PORTAL.worlds.flatMap(x => x.subjects);
  PORTAL.worldFrom = subjectId => PORTAL.worlds.find(x => x.subjects.some(y => y.id === subjectId));
}
