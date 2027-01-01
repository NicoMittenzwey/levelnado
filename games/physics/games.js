// Games of the subject "Physics". How to add one: games/README.md
(window.GAMES ??= {}).physics = {
  // Light and shadow
  light: {
    champion: { id: 'dragoneclipse', title: { de: 'Drachenfinsternis', en: 'Dragon Eclipse' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: 'Spiegel, Schatten und Mond gemeistert', en: 'Mirrors, shadows and the moon mastered' }, short: { de: 'Der Finsterdrache hat die Sonne geraubt. Lenk das letzte Licht mit Spiegeln, versteck dich im Schatten und schieb den Mond vor die Sonne.', en: 'The Dark Dragon has stolen the sun. Steer the last light with mirrors, hide in the shadow and push the moon in front of the sun.' }, goal: { de: 'Verstehen, wie Spiegel und Linsen Licht lenken und wie Schatten, Mondphasen und Finsternisse entstehen', en: 'Understand how mirrors and lenses steer light and how shadows, moon phases and eclipses come about' } },
    challengers: [
      { id: 'light', title: { de: 'Laser-Labyrinth', en: 'Laser Maze' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Tore in einer Runde', en: '5, 10 and 15 gates in one run' }, short: { de: 'Dreh die Spiegel und lenke den Laser durch leuchtende Kristalle bis ins Tor.', en: 'Turn the mirrors and guide the laser through glowing crystals into the gate.' }, goal: { de: 'Verstehen, wie Spiegel Licht zurückwerfen', en: 'Understand how mirrors reflect light' } },
    ],
  },
  // Motion and density
  motion: {
    champion: { id: 'motion', title: { de: 'Brückensprung', en: 'Bridge Jump' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Sprünge in einer Runde', en: '5, 10 and 15 jumps in one run' }, short: { de: 'Die Zugbrücke ist nur eine Sekunde unten. Berechne das richtige Tempo, sonst landest du im Wasser.', en: 'The drawbridge is only down for a second. Work out the right speed or you will land in the water.' }, goal: { de: 'Mit Weg, Zeit und Geschwindigkeit rechnen', en: 'Calculate with distance, time and speed' } },
  },
  // Temperature
  temperature: {
    champion: { id: 'temperature', title: { de: 'Schmelz-Labor', en: 'Melting Lab' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Versuche in einer Runde', en: '4, 8 and 12 tests in one run' }, short: { de: 'Quecksilber flüssig, Blei fest, Alkohol als Gas: Bei welcher Temperatur klappt alles gleichzeitig?', en: 'Liquid mercury, solid lead, alcohol as a gas: which temperature makes it all happen at once?' }, goal: { de: 'Schmelz- und Siedepunkte und die drei Zustände verstehen', en: 'Understand melting and boiling points and the three states' } },
  },
  // Electric circuits
  electricity: {
    champion: { id: 'electricity', title: { de: 'Kabelsalat', en: 'Wire Tangle' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Lampen in einer Runde', en: '4, 8 and 12 lamps in one run' }, short: { de: 'Entwirre die Kabel, finde einen Stoff, der Strom leitet, und bring die Lampe zum Leuchten.', en: 'Untangle the wires, find a material that conducts, and light up the lamp.' }, goal: { de: 'Geschlossene Stromkreise bauen, Leiter und Isolatoren kennen', en: 'Build closed circuits, know conductors and insulators' } },
  },
};
