// Games of the subject "Geography". How to add one: games/README.md
(window.GAMES ??= {}).geography = {
  // Planet Earth
  earth: {
    champion: { id: 'standstill', title: { de: 'Stillstand', en: 'Standstill' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: 'Sieben Kontinente entzündet, fünf Ozeane befreit, die Erde dreht sich wieder', en: 'Seven continents lit, five oceans freed, the Earth is turning again' }, short: { de: 'Ein riesiger Krake hält die Erde fest. Flieg um die ganze Welt, entzünde die Kontinente und bring die Erde wieder zum Drehen.', en: 'A giant kraken is holding on to the Earth. Fly around the whole world, light up the continents and get the Earth turning again.' }, goal: { de: 'Kontinente, Ozeane und Himmelsrichtungen kennen und verstehen, wie Tag und Nacht entstehen', en: 'Know the continents, oceans and compass directions and understand what makes day and night' } },
    challengers: [
      { id: 'earth', title: { de: 'Erd-Dreher', en: 'Earth Spinner' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Städte in einer Runde', en: '5, 10 and 15 cities in one run' }, short: { de: 'Dreh die Erde unter der Sonne, bis in Tokio Mittag oder in New York Mitternacht ist.', en: 'Spin the Earth under the sun until it is noon in Tokyo or midnight in New York.' }, goal: { de: 'Verstehen, wie Tag, Nacht und Uhrzeiten entstehen', en: 'Understand what makes day, night and time zones' } },
    ],
  },
  // Discover Germany
  germany: {
    champion: { id: 'germany', title: { de: 'Länder-Puzzle', en: 'State Puzzle' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 16 Länder in einer Runde', en: '5, 10 and 16 states in one run' }, short: { de: 'Deutschland ist auseinandergefallen. Setz alle 16 Bundesländer wieder an ihren Platz.', en: 'Germany has fallen apart. Put all 16 federal states back in place.' }, goal: { de: 'Bundesländer und ihre Hauptstädte kennen', en: 'Know the federal states and their capitals' } },
  },
  // Coast and sea
  coast: {
    champion: { id: 'coast', title: { de: 'Wattwanderung', en: 'Mudflat Walk' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Touren in einer Runde', en: '4, 8 and 12 tours in one run' }, short: { de: 'Zu Fuß übers Meer zur Insel? Das geht nur bei Ebbe. Plane deinen Start gut, sonst kommt die Flut.', en: 'Walk across the sea to the island? Only at low tide. Plan your start well or the water will catch you.' }, goal: { de: 'Ebbe und Flut verstehen und mit Zeiten rechnen', en: 'Understand the tides and calculate with times' } },
  },
  // Lowlands and uplands
  landscapes: {
    champion: { id: 'landscapes', title: { de: 'Flussbauer', en: 'River Builder' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Flüsse in einer Runde', en: '4, 8 and 12 rivers in one run' }, short: { de: 'Grab dem Fluss einen Weg vom Gebirge bis ins Meer. Wasser fließt immer bergab, und das Dorf muss trocken bleiben.', en: 'Dig a way for the river from the mountains to the sea. Water always flows downhill, and the village must stay dry.' }, goal: { de: 'Höhenzahlen lesen und verstehen, wie Flüsse fließen', en: 'Read heights and understand how rivers flow' } },
  },
  // Europe and its big cities
  capitals: {
    champion: { id: 'capitals', title: { de: 'Paket-Pilot', en: 'Parcel Pilot' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Pakete in einer Runde', en: '5, 10 and 15 parcels in one run' }, short: { de: 'Flieg Pakete in die Hauptstädte Europas. Wie nah kommst du ans Ziel?', en: 'Fly parcels to the capitals of Europe. How close can you get?' }, goal: { de: 'Länder und Hauptstädte Europas finden', en: 'Find the countries and capitals of Europe' } },
  },
  // Climate and Northern Europe
  arctic: {
    champion: { id: 'arctic', title: { de: 'Klima-Funk', en: 'Climate Radio' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Stationen in einer Runde', en: '4, 8 and 12 stations in one run' }, short: { de: 'Eine Station funkt ihr Klima, aber nicht ihren Namen. Lies das Diagramm und finde sie auf der Karte.', en: 'A station sends its climate but not its name. Read the chart and find it on the map.' }, goal: { de: 'Klimadiagramme lesen und Orten zuordnen', en: 'Read climate charts and match them to places' } },
  },
  // The Alps
  alps: {
    champion: { id: 'alps', title: { de: 'Gipfel-Gondel', en: 'Summit Gondola' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Fahrten in einer Runde', en: '5, 10 and 15 rides in one run' }, short: { de: 'Bring Bergsteiger, Kühe und Schneemänner auf die Höhe, in die sie gehören. Oben ist es kalt!', en: 'Take climbers, cows and snowmen to the height where they belong. It is cold up there!' }, goal: { de: 'Höhenstufen der Alpen und die Temperatur in der Höhe verstehen', en: 'Understand altitude zones and temperature in the Alps' } },
  },
  // Volcanoes and Southern Europe
  volcanoes: {
    champion: { id: 'volcanoes', title: { de: 'Beben-Alarm', en: 'Quake Alert' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Beben in einer Runde', en: '5, 10 and 15 quakes in one run' }, short: { de: 'Die Erde bebt am Mittelmeer. Finde mit drei Messstationen heraus, wo genau.', en: 'The ground is shaking around the Mediterranean. Use three stations to find out exactly where.' }, goal: { de: 'Ein Epizentrum mit drei Entfernungen bestimmen', en: 'Locate an epicentre from three distances' } },
  },
};
