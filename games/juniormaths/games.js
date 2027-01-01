// Games of the subject "Maths". How to add one: games/README.md
(window.GAMES ??= {}).juniormaths = {
  // Numbers to 100
  to100: {
    champion: { id: 'captainboing', title: { de: 'Käpt’n Boing', en: 'Captain Boing' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3 Schiffe, 6 Schiffe, Riesenkrake', en: '3 ships, 6 ships, giant octopus' }, short: { de: 'Schieß deinen Begleiter mit der Boing-Kanone übers Meer: große Sprünge für Zehner, kleine für Einer. Hol den Schatz zurück!', en: 'Fire your companion across the sea with the boing cannon: big jumps for tens, small ones for ones. Win back the treasure!' }, goal: { de: 'Zahlen vergleichen, ordnen und in Zehner und Einer zerlegen', en: 'Compare and order numbers and split them into tens and ones' } },
    challengers: [
      { id: 'juniormaths-to100', title: { de: 'Zahlen-Hafen', en: 'Number Harbour' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Schiffe in einer Runde', en: '3, 6 and 10 ships in one go' }, short: { de: 'Belade die Schiffe mit Zehnerstangen und Einerwürfeln, bis die Zahl stimmt.', en: 'Load the ships with rods of ten and single cubes until the number is right.' }, goal: { de: 'Zahlen vergleichen, ordnen und in Zehner und Einer zerlegen', en: 'Compare and order numbers and split them into tens and ones' } },
    ],
  },
  // Plus and minus
  plusminus: {
    champion: { id: 'juniormaths-plusminus', title: { de: 'Frosch-Sprung', en: 'Frog Jump' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Sprünge in einer Runde', en: '3, 6 and 10 jumps in one go' }, short: { de: 'Lass den Frosch auf dem Zahlenstrahl zum richtigen Ergebnis hüpfen.', en: 'Make the frog hop along the number line to the right answer.' }, goal: { de: 'Bis 100 sicher addieren und subtrahieren', en: 'Add and subtract confidently up to 100' } },
  },
  // Times tables
  timestables: {
    champion: { id: 'juniormaths-timestables', title: { de: 'Perlentaucher', en: 'Pearl Diver' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Tauchgänge in einer Runde', en: '3, 6 and 10 dives in one go' }, short: { de: 'Fang im Meer alle Blasen, deren Aufgabe das gesuchte Ergebnis hat.', en: 'Catch all the bubbles whose sum gives the number you need.' }, goal: { de: 'Malaufgaben und Geteiltaufgaben im Kopf lösen', en: 'Solve times and division tasks in your head' } },
    challengers: [
      { id: 'monsterarena-7', file: 'games/maths/numbers/monsterarena.html', title: { de: 'Monster-Arena', en: 'Monster Arena' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '2, 5 und 9 besiegte Monster in einer Runde', en: '2, 5 and 9 beaten monsters in one run' }, short: { de: 'Kämpf mit deinen Pets gegen Zahlen-Monster. Jede genaue Rechnung ist ein Treffer.', en: 'Fight number monsters with your pets. Every exact sum is a hit.' }, goal: { de: 'Zahlen in Malaufgaben zerlegen und Rechenwege rückwärts denken', en: 'Split numbers into multiplications and think calculations backwards' } },
    ],
  },
  // Shapes and solids
  shapes: {
    champion: { id: 'juniormaths-shapes', title: { de: 'Formen-Hafen', en: 'Shape Harbour' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Ladungen in einer Runde', en: '3, 6 and 10 loads in one go' }, short: { de: 'Sortiere Formen und Körper in die richtigen Boote.', en: 'Sort shapes and solids into the right boats.' }, goal: { de: 'Flächen und Körper erkennen und Würfelnetze falten', en: 'Recognise shapes and solids and fold cube nets' } },
  },
  // Money
  money: {
    champion: { id: 'juniormaths-money', title: { de: 'Strandkiosk', en: 'Beach Kiosk' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Einkäufe in einer Runde', en: '3, 6 and 10 purchases in one go' }, short: { de: 'Kauf am Kiosk ein und leg genau das richtige Geld auf den Tisch.', en: 'Buy things at the kiosk and put exactly the right money on the table.' }, goal: { de: 'Mit Euro und Cent bezahlen und Wechselgeld berechnen', en: 'Pay with euros and cents and work out change' } },
  },
  // Clock and calendar
  clock: {
    champion: { id: 'juniormaths-clock', title: { de: 'Leuchtturm-Uhr', en: 'Lighthouse Clock' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Uhrzeiten in einer Runde', en: '3, 6 and 10 times in one go' }, short: { de: 'Stell die Uhr am Leuchtturm, damit alle Schiffe pünktlich ankommen.', en: 'Set the lighthouse clock so that all ships arrive on time.' }, goal: { de: 'Uhrzeiten ablesen und Zeitspannen berechnen', en: 'Read the time and work out how long things take' } },
  },
  // Mirrors and patterns
  symmetry: {
    champion: { id: 'juniormaths-symmetry', title: { de: 'Spiegel-See', en: 'Mirror Lake' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Spiegelbilder in einer Runde', en: '3, 6 and 10 mirror images in one go' }, short: { de: 'Male die zweite Hälfte so, dass ein perfektes Spiegelbild entsteht.', en: 'Paint the second half to make a perfect mirror image.' }, goal: { de: 'Spiegelachsen finden und Muster fortsetzen', en: 'Find mirror lines and continue patterns' } },
  },
  // Numbers to a million
  million: {
    champion: { id: 'juniormaths-million', title: { de: 'Millionen-Turm', en: 'Million Tower' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Zahlen in einer Runde', en: '3, 6 and 10 numbers in one go' }, short: { de: 'Baue riesige Zahlen aus Hunderttausendern, Tausendern, Hundertern und Einern.', en: 'Build huge numbers from hundred thousands, thousands, hundreds and ones.' }, goal: { de: 'Große Zahlen lesen, runden und schriftlich rechnen', en: 'Read and round big numbers and use written methods' } },
  },
  // Length, weight, volume
  measuring: {
    champion: { id: 'juniormaths-measuring', title: { de: 'Hafenwaage', en: 'Harbour Scales' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Aufgaben in einer Runde', en: '3, 6 and 10 tasks in one go' }, short: { de: 'Wiege Fracht mit Gewichten ab und bring Längen und Mengen in die richtige Reihenfolge.', en: 'Weigh cargo and put lengths and amounts in the right order.' }, goal: { de: 'Messen, schätzen und Einheiten umrechnen', en: 'Measure, estimate and convert units' } },
  },
  // Data and chance
  chance: {
    champion: { id: 'juniormaths-chance', title: { de: 'Glücks-Angeln', en: 'Lucky Fishing' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Fänge in einer Runde', en: '3, 6 and 10 catches in one go' }, short: { de: 'Schau in den Eimer: Was ist sicher, möglich oder unmöglich? Und lies Diagramme.', en: 'Look into the bucket: what is certain, possible or impossible? And read charts.' }, goal: { de: 'Diagramme lesen und Chancen einschätzen', en: 'Read charts and judge chances' } },
  },
};
