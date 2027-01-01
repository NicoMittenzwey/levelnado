// Games of the subject "Art". How to add one: games/README.md
(window.GAMES ??= {}).art = {
  // Colour wheel
  colorwheel: {
    champion: { id: 'colorwave', title: { de: 'Farbwelle', en: 'Colour Wave' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3 Kleckse, 6 Kleckse, Krakel leuchtet', en: '3 splats, 6 splats, Krakel glows' }, short: { de: 'Surfe auf flüssiger Farbe durch riesige Bilder, mische Farben und mach den schwarzen Riesenkraken bunt!', en: 'Surf on liquid paint through giant paintings, mix colours and make the black giant octopus colourful!' }, goal: { de: 'Farben mischen, aufhellen, abdunkeln und den Farbkreis bauen', en: 'Mix, lighten and darken colours and build the colour wheel' } },
    challengers: [
      { id: 'art-colorwheel', title: { de: 'Farben-Labor', en: 'Colour Lab' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Farben in einer Runde', en: '3, 6 and 10 colours in one go' }, short: { de: 'Mische aus wenigen Farbtöpfen genau die Farbe, die gesucht ist.', en: 'Mix exactly the colour you need from just a few paint pots.' }, goal: { de: 'Farben mischen und ihre Wirkung entdecken', en: 'Mix colours and discover their effect' } },
    ],
  },
  // Paint and draw
  pictures: {
    champion: { id: 'art-pictures', title: { de: 'Pixel-Maler', en: 'Pixel Painter' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Bilder in einer Runde', en: '3, 6 and 10 pictures in one go' }, short: { de: 'Vom Bild fehlen Teile. Schau auf die Vorlage und male sie richtig aus.', en: 'Parts of the picture are missing. Look at the model and paint them in.' }, goal: { de: 'Bilder gestalten und den Platz auf dem Blatt nutzen', en: 'Create pictures and use the space on the page' } },
  },
  // Printing and lettering
  printing: {
    champion: { id: 'art-printing', title: { de: 'Stempel-Druckerei', en: 'Stamp Print Shop' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Drucke in einer Runde', en: '3, 6 and 10 prints in one go' }, short: { de: 'Setz Muster mit Stempeln fort und finde den Stempel, der den Buchstaben richtig druckt.', en: 'Continue patterns with stamps and find the stamp that prints the letter the right way round.' }, goal: { de: 'Mit Stempeln, Mustern und Buchstaben gestalten', en: 'Design with stamps, patterns and letters' } },
  },
  // Model and build
  building: {
    champion: { id: 'art-building', title: { de: 'Würfel-Baumeister', en: 'Cube Builder' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Bauwerke in einer Runde', en: '3, 6 and 10 buildings in one go' }, short: { de: 'Baue Türme aus Würfeln genau so nach, wie der Bauplan es zeigt.', en: 'Build towers from cubes exactly as the plan shows.' }, goal: { de: 'Figuren, Räume und Gebäude entwerfen', en: 'Design figures, rooms and buildings' } },
  },
  // Shadow play and action
  shadow: {
    champion: { id: 'art-shadow', title: { de: 'Schatten-Theater', en: 'Shadow Theatre' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Vorstellungen in einer Runde', en: '3, 6 and 10 shows in one go' }, short: { de: 'Wer steckt hinter dem Schatten? Und wie wird ein Schatten größer?', en: 'Who is behind the shadow? And how do you make a shadow bigger?' }, goal: { de: 'Mit Licht, Schatten und dem eigenen Körper gestalten', en: 'Create with light, shadow and your own body' } },
  },
  // Art detectives
  artworks: {
    champion: { id: 'art-artworks', title: { de: 'Kunst-Fälscher', en: 'Art Forgers' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Fälle in einer Runde', en: '3, 6 and 10 cases in one go' }, short: { de: 'Ein Fälscher hat berühmte Bilder nachgemalt und Fehler gemacht. Finde sie!', en: 'A forger copied famous paintings and made mistakes. Find them!' }, goal: { de: 'Berühmte Kunstwerke genau anschauen und nachbauen', en: 'Look closely at famous works of art and rebuild them' } },
  },
};
