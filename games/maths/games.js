// Games of the subject "Maths". How to add one: games/README.md
(window.GAMES ??= {}).maths = {
  // Whole numbers
  numbers: {
    champion: { id: 'titanstorm', title: { de: 'Titanensturm', en: 'Titan Storm' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: 'Felsfaust, Eisbart und Donnerkrone besiegt', en: 'Rockfist, Frostbeard and Thundercrown beaten' }, short: { de: 'Riesige Sturmtitanen steigen aus den Wolken. Flieg auf deinem Begleiter durch Blitzketten aus Zahlen und bring sie zu Fall.', en: 'Giant storm titans rise from the clouds. Ride your companion through lightning chains of numbers and bring them down.' }, goal: { de: 'Teiler und Vielfache finden, große Zahlen runden und in Primfaktoren zerlegen', en: 'Find factors and multiples, round big numbers and break them into prime factors' } },
    challengers: [
      { id: 'meteorcracker', title: { de: 'Meteorknacker', en: 'Meteor Cracker' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Meteore in einer Runde', en: '5, 10 and 15 meteors in one run' }, short: { de: 'Meteore rasen auf die Stadt zu. Zerlege ihre Zahlen mit Teiler-Lasern, bevor sie einschlagen.', en: 'Meteors are racing towards the city. Split their numbers with divider lasers before they hit.' }, goal: { de: 'Zahlen in Primfaktoren zerlegen', en: 'Break numbers into prime factors' } },
      { id: 'monsterarena', title: { de: 'Monster-Arena', en: 'Monster Arena' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '2, 5 und 9 besiegte Monster in einer Runde', en: '2, 5 and 9 beaten monsters in one run' }, short: { de: 'Kämpf mit deinen Pets gegen Zahlen-Monster. Jede genaue Rechnung ist ein Treffer.', en: 'Fight number monsters with your pets. Every exact sum is a hit.' }, goal: { de: 'Zahlen in Malaufgaben zerlegen und Rechenwege rückwärts denken', en: 'Split numbers into multiplications and think calculations backwards' } },
    ],
  },
  // Fractions
  fractions: {
    champion: { id: 'lavabridge', title: { de: 'Lavabrücke', en: 'Lava Bridge' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Brücken in einer Runde', en: '5, 10 and 15 bridges in one run' }, short: { de: 'Die Lava steigt. Bau aus Bruchstücken eine Brücke, die haargenau über den Abgrund passt. Zu kurz? Platsch.', en: 'The lava is rising. Build a bridge from fraction stones that fits the gap exactly. Too short? Splash.' }, goal: { de: 'Brüche addieren, bis die Summe genau stimmt', en: 'Add fractions until the sum is exactly right' } },
    challengers: [
      { id: 'pizzarush', title: { de: 'Pizza-Blitz', en: 'Pizza Rush' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Pizzen in einer Runde', en: '5, 10 and 15 pizzas in one run' }, short: { de: 'Die Gäste haben Hunger. Serviere genau den bestellten Teil der Pizza, auch wenn sie ganz anders geschnitten ist.', en: 'The guests are hungry. Serve exactly the share they ordered, even if the pizza is cut in a different way.' }, goal: { de: 'Brüche darstellen und erweitern', en: 'Show fractions and find equal ones' } },
      { id: 'ufolanding', title: { de: 'Ufo-Landung', en: 'UFO Landing' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Landungen in einer Runde', en: '5, 10 and 15 landings in one run' }, short: { de: 'Dein Ufo saust über den Zaun. Lande genau dort, wo der Bruch zwischen 0 und 1 liegt.', en: 'Your UFO zooms over the fence. Land exactly where the fraction sits between 0 and 1.' }, goal: { de: 'Brüche am Zahlenstrahl einordnen', en: 'Place fractions on the number line' } },
    ],
  },
  // Decimals
  decimals: {
    champion: { id: 'magicpotion', title: { de: 'Zaubertrank', en: 'Magic Potion' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Tränke in einer Runde', en: '5, 10 and 15 potions in one run' }, short: { de: 'Fülle den Kessel genau so voll, wie es im Rezept steht. Mal als Kommazahl, mal als Bruch, mal in Prozent.', en: 'Fill the cauldron exactly as the recipe says. Sometimes as a decimal, sometimes a fraction, sometimes per cent.' }, goal: { de: 'Zwischen Dezimalzahl, Bruch und Prozent wechseln', en: 'Switch between decimals, fractions and per cent' } },
  },
  // Units and measures
  measures: {
    champion: { id: 'freightexpress', title: { de: 'Fracht-Express', en: 'Freight Express' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Züge in einer Runde', en: '4, 8 and 12 trains in one run' }, short: { de: 'Kopple die Waggons der Größe nach an. Aber die Einheiten sind bunt gemischt, und der Zug fährt gleich ab.', en: 'Hook up the wagons in order of size. But the units are all mixed up and the train is about to leave.' }, goal: { de: 'Größen mit verschiedenen Einheiten vergleichen', en: 'Compare measures given in different units' } },
  },
  // Angles and symmetry
  angle: {
    champion: { id: 'fogcannon', title: { de: 'Nebelkanone', en: 'Fog Cannon' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Treffer in einer Runde', en: '5, 10 and 15 hits in one run' }, short: { de: 'Geisterschiffe im Nebel! Der Ausguck ruft den Winkel, du drehst die Kanone und feuerst.', en: 'Ghost ships in the fog! The lookout calls the angle, you turn the cannon and fire.' }, goal: { de: 'Winkel einstellen und an einer Achse spiegeln', en: 'Set angles and mirror them across a line' } },
  },
  // Rectangles and cuboids
  cuboids: {
    champion: { id: 'blockbase', title: { de: 'Block-Basis', en: 'Block Base' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Hallen in einer Runde', en: '4, 8 and 12 halls in one run' }, short: { de: 'Bau Hallen für die Mondbasis. Zieh sie auf dem Raster auf, bis alle Maße im Bauplan stimmen.', en: 'Build halls for the moon base. Drag them out on the grid until every measurement in the plan is right.' }, goal: { de: 'Fläche, Umfang, Volumen und Oberfläche von Quadern bestimmen', en: 'Work out area, perimeter, volume and surface of cuboids' } },
  },
  // Triangles and quadrilaterals
  triangles: {
    champion: { id: 'starshapes', title: { de: 'Sternbilder', en: 'Star Shapes' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Sternbilder in einer Runde', en: '4, 8 and 12 shapes in one run' }, short: { de: 'Verbinde Sterne am Nachthimmel zu genau dem Dreieck oder Viereck, das gesucht wird.', en: 'Connect stars in the night sky to make exactly the triangle or quadrilateral you are asked for.' }, goal: { de: 'Dreiecke und Vierecke an ihren Eigenschaften erkennen', en: 'Know triangles and quadrilaterals by their properties' } },
  },
  // Prisms
  prisms: {
    champion: { id: 'crystalfarm', title: { de: 'Kristallzucht', en: 'Crystal Farm' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Kristalle in einer Runde', en: '4, 8 and 12 crystals in one run' }, short: { de: 'Zieh leuchtende Kristalle in die Höhe, bis ihr Volumen genau stimmt. Sonst zerspringen sie.', en: 'Pull glowing crystals up until their volume is exactly right. Otherwise they shatter.' }, goal: { de: 'Volumen und Oberfläche von Prismen berechnen', en: 'Work out the volume and surface of prisms' } },
  },
  // Proportions
  proportions: {
    champion: { id: 'monstercanteen', title: { de: 'Monster-Mensa', en: 'Monster Canteen' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Schichten in einer Runde', en: '3, 6 and 10 shifts in one run' }, short: { de: 'Mehr Monster in der Mensa: Braucht es mehr, weniger oder gleich viel? Zieh die Balken auf die richtige Höhe.', en: 'More monsters in the canteen: does it take more, less or the same? Pull the bars to the right height.' }, goal: { de: 'Direkt, indirekt und nicht proportional unterscheiden', en: 'Tell direct, inverse and no proportion apart' } },
  },
  // Data and chance
  chance: {
    champion: { id: 'wheelworkshop', title: { de: 'Glücksrad-Werkstatt', en: 'Wheel Workshop' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Räder in einer Runde', en: '4, 8 and 12 wheels in one run' }, short: { de: 'Male Glücksräder so an, dass die Chancen stimmen. Dann wird 40-mal gedreht.', en: 'Paint wheels of fortune so that the chances are right. Then they get 40 spins.' }, goal: { de: 'Chancen als Bruch und Prozent verstehen und mit Häufigkeiten vergleichen', en: 'Understand chances as fractions and per cent and compare them with real results' } },
  },
};
