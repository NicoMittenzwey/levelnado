// Games of the subject "Biology". How to add one: games/README.md
(window.GAMES ??= {}).biology = {
  // Fish
  fish: {
    champion: { id: 'swarmheart', title: { de: 'Schwarmherz', en: 'Swarmheart' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: 'Schwarm gerufen, der Tiefsee entkommen, den Schlund besiegt', en: 'Swarm called, deep sea escaped, the Maw beaten' }, short: { de: 'Ein riesiger Schlund hat das Licht des Riffs verschluckt. Ruf mit deinem Begleiter tausend Fische zusammen und werdet ein einziger Riesenfisch.', en: 'A giant Maw has swallowed the light of the reef. Call a thousand fish together with your companion and become one single giant fish.' }, goal: { de: 'Fische erkennen, ihre Organe und deren Aufgaben kennen', en: 'Recognise fish and know their organs and what they do' } },
    challengers: [
      { id: 'fish', title: { de: 'Riff-Taucher', en: 'Reef Diver' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Riffe in einer Runde', en: '5, 10 and 15 reefs in one run' }, short: { de: 'Steuere deinen Fisch mit der Schwimmblase durch das Riff. Nur ein Loch ist das richtige.', en: 'Steer your fish through the reef with its swim bladder. Only one hole is right.' }, goal: { de: 'Körperbau und Leben der Fische kennen', en: 'Know how fish are built and how they live' } },
    ],
  },
  // Amphibians and reptiles
  amphibians: {
    champion: { id: 'amphibians', title: { de: 'Frosch-Fusion', en: 'Frog Fusion' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Tiere in einer Runde', en: '5, 10 and 15 animals in one run' }, short: { de: 'Schieb gleiche Tiere zusammen und lass aus Laich einen Frosch werden, bevor der Teich voll ist.', en: 'Slide matching animals together and turn spawn into a frog before the pond is full.' }, goal: { de: 'Die Entwicklung vom Laich zum Frosch kennen', en: 'Know the stages from spawn to frog' } },
  },
  // Birds
  birds: {
    champion: { id: 'birds', title: { de: 'Vogel-Labor', en: 'Bird Lab' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Vögel in einer Runde', en: '4, 8 and 12 birds in one run' }, short: { de: 'Bau Vögel aus Schnabel und Füßen. Nur wenn beides zum Leben des Vogels passt, hebt er ab.', en: 'Build birds from beaks and feet. They only take off if both fit the way the bird lives.' }, goal: { de: 'Schnabel und Füße als Anpassung verstehen', en: 'Understand beaks and feet as adaptations' } },
  },
  // Mammals
  mammals: {
    champion: { id: 'mammals', title: { de: 'Tierdetektiv', en: 'Animal Detective' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Fälle in einer Runde', en: '4, 8 and 12 cases in one run' }, short: { de: 'Wer hat das Picknick geklaut? Schließe mit jedem Hinweis Tiere aus, bis nur der Dieb übrig ist.', en: 'Who stole the picnic? Rule out animals with each clue until only the thief is left.' }, goal: { de: 'Säugetiere nach Merkmalen ordnen', en: 'Sort mammals by their features' } },
  },
  // Seed plants
  plants: {
    champion: { id: 'plants', title: { de: 'Bienen-Taxi', en: 'Bee Taxi' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Früchte in einer Runde', en: '5, 10 and 15 fruits in one run' }, short: { de: 'Flieg als Biene von Blüte zu Blüte und bring Pollen genau dorthin, wo er gebraucht wird. Vorsicht, Hornisse!', en: 'Fly from flower to flower as a bee and take pollen exactly where it is needed. Watch out for the hornet!' }, goal: { de: 'Bestäubung verstehen: Staubblatt, Pollen, Narbe', en: 'Understand pollination: stamen, pollen, stigma' } },
  },
  // Insects and invertebrates
  invertebrates: {
    champion: { id: 'invertebrates', title: { de: 'Schwänzeltanz', en: 'Waggle Dance' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Treffer in einer Runde', en: '5, 10 and 15 finds in one run' }, short: { de: 'Bienen verraten sich mit einem Tanz, wo Blumen blühen. Kannst du die Geheimsprache lesen?', en: 'Bees dance to tell each other where flowers bloom. Can you read their secret language?' }, goal: { de: 'Verstehen, wie Honigbienen sich verständigen', en: 'Understand how honeybees communicate' } },
  },
  // Forests and fungi
  forest: {
    champion: { id: 'forest', title: { de: 'Waldnetz', en: 'Forest Web' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Ketten in einer Runde', en: '4, 8 and 12 chains in one run' }, short: { de: 'Wer frisst wen? Verbinde Pflanzen, Pilze und Tiere zu Nahrungsketten, die wirklich stimmen.', en: 'Who eats whom? Link plants, fungi and animals into food chains that really work.' }, goal: { de: 'Nahrungsketten im Wald bilden', en: 'Build food chains in the forest' } },
  },
  // Cells and the microscope
  cells: {
    champion: { id: 'cells', title: { de: 'Mikro-Mission', en: 'Micro Mission' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Funde in einer Runde', en: '5, 10 and 15 finds in one run' }, short: { de: 'Stell das Mikroskop scharf, verschieb das Präparat und finde den gesuchten Teil der Zelle.', en: 'Focus the microscope, move the slide and find the right part of the cell.' }, goal: { de: 'Pflanzen- und Tierzelle unterscheiden und Zellteile kennen', en: 'Tell plant and animal cells apart and know their parts' } },
  },
};
