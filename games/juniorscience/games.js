// Games of the subject "Science and society". How to add one: games/README.md
(window.GAMES ??= {}).juniorscience = {
  // My body
  healthy: {
    champion: { id: 'insidegiant', title: { de: 'Riesenreise', en: 'Inside the Giant' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: 'Herz schlägt, König Rotz besiegt, Riese wach', en: 'Heart beats, King Snot beaten, giant awake' }, short: { de: 'Schrumpfe, flieg durch den Körper des Riesen Rumbo und wecke ihn auf.', en: 'Shrink, fly through the body of Rumbo the giant and wake him up.' }, goal: { de: 'Sinne, Atmung, Herz und Ernährung verstehen und gesund bleiben', en: 'Understand senses, breathing, the heart and food and stay healthy' } },
    challengers: [
      { id: 'juniorscience-healthy', title: { de: 'Körper-Werkstatt', en: 'Body Workshop' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Aufgaben in einer Runde', en: '3, 6 and 10 tasks in one go' }, short: { de: 'Finde heraus, mit welchem Sinn du etwas merkst und was deinem Körper guttut.', en: 'Find out which sense you use and what is good for your body.' }, goal: { de: 'Sinne, Atmung und Ernährung verstehen und gesund bleiben', en: 'Understand senses, breathing and food and stay healthy' } },
    ],
  },
  // Trees and seasons
  seasons: {
    champion: { id: 'juniorscience-seasons', title: { de: 'Jahreszeiten-Karussell', en: 'Season Carousel' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Runden in einer Runde', en: '3, 6 and 10 rounds in one go' }, short: { de: 'Bring Bäume, Früchte und Wetter in die richtige Jahreszeit.', en: 'Put trees, fruit and weather in the right season.' }, goal: { de: 'Laub- und Nadelbäume erkennen und das Jahr verfolgen', en: 'Recognise trees and follow the year' } },
  },
  // Pets and birds
  pets: {
    champion: { id: 'juniorscience-pets', title: { de: 'Tier-Pension', en: 'Pet Hotel' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Runden in einer Runde', en: '3, 6 and 10 rounds in one go' }, short: { de: 'Kümmere dich um alle Gäste: Was braucht welches Tier?', en: 'Look after all the guests: what does each animal need?' }, goal: { de: 'Tiere kennen und wissen, was sie brauchen', en: 'Know animals and what they need' } },
  },
  // Meadow, forest and pond
  meadow: {
    champion: { id: 'juniorscience-meadow', title: { de: 'Lebensraum-Forscher', en: 'Habitat Explorer' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Forschungen in einer Runde', en: '3, 6 and 10 studies in one go' }, short: { de: 'Wer wohnt auf der Wiese, im Wald oder am Teich? Und wer frisst wen?', en: 'Who lives in the meadow, forest or pond? And who eats whom?' }, goal: { de: 'Lebensräume erkunden und verstehen, wer dort zusammenlebt', en: 'Explore habitats and see who lives there together' } },
  },
  // Air, light and weather
  air: {
    champion: { id: 'juniorscience-air', title: { de: 'Schatten-Fänger', en: 'Shadow Catcher' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Runden in einer Runde', en: '3, 6 and 10 rounds in one go' }, short: { de: 'Wo fällt der Schatten hin? Was leuchtet selbst? Und wie stark weht der Wind?', en: 'Where does the shadow fall? What shines by itself? And how strong is the wind?' }, goal: { de: 'Schatten, Wind und Wetter erforschen', en: 'Explore shadows, wind and weather' } },
  },
  // Water cycle
  water: {
    champion: { id: 'juniorscience-water', title: { de: 'Die Reise des Tropfens', en: 'The Drop’s Journey' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Reisen in einer Runde', en: '3, 6 and 10 journeys in one go' }, short: { de: 'Begleite einen Wassertropfen vom Meer in die Wolken und wieder zurück.', en: 'Follow a drop of water from the sea to the clouds and back again.' }, goal: { de: 'Dem Weg des Wassers folgen: verdunsten, regnen, fließen', en: 'Follow water as it evaporates, rains and flows' } },
  },
  // Fire and heat
  fire: {
    champion: { id: 'juniorscience-fire', title: { de: 'Feuerwehr-Training', en: 'Firefighter Training' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Einsätze in einer Runde', en: '3, 6 and 10 missions in one go' }, short: { de: 'Werde Feuerwehrprofi: Was brennt, was löscht und was tust du im Notfall?', en: 'Become a fire expert: what burns, what puts fires out and what do you do in an emergency?' }, goal: { de: 'Verstehen, was Feuer braucht und wie man es löscht', en: 'Understand what fire needs and how to put it out' } },
  },
  // Road safety
  traffic: {
    champion: { id: 'juniorscience-traffic', title: { de: 'Schulweg-Profi', en: 'Way-to-School Pro' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Wege in einer Runde', en: '3, 6 and 10 trips in one go' }, short: { de: 'Lerne die Schilder und komm zu Fuß und mit dem Rad sicher ans Ziel.', en: 'Learn the signs and travel safely on foot and by bike.' }, goal: { de: 'Schilder kennen und zu Fuß und mit dem Rad sicher ankommen', en: 'Know road signs and travel safely on foot and by bike' } },
  },
  // Map and compass
  map: {
    champion: { id: 'juniorscience-map', title: { de: 'Schatzinsel', en: 'Treasure Island' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Schätze in einer Runde', en: '3, 6 and 10 treasures in one go' }, short: { de: 'Folge dem Kompass zum Schatz und entdecke Sachsen.', en: 'Follow the compass to the treasure and discover Saxony.' }, goal: { de: 'Himmelsrichtungen finden, Karten lesen und Sachsen entdecken', en: 'Find directions, read maps and discover Saxony' } },
  },
  // Then and now
  longago: {
    champion: { id: 'juniorscience-longago', title: { de: 'Zeitmaschine', en: 'Time Machine' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Zeitreisen in einer Runde', en: '3, 6 and 10 time trips in one go' }, short: { de: 'Reise durch die Zeit: Was gab es früher, was gibt es erst heute?', en: 'Travel through time: what did people use long ago, and what only today?' }, goal: { de: 'Vergleichen, wie Menschen früher gelebt und gelernt haben', en: 'Compare how people used to live and learn' } },
  },
};
