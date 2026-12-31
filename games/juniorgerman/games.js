// Games of the subject "German". How to add one: games/README.md
(window.GAMES ??= {}).juniorgerman = {
  // Letters and sounds
  letters: {
    champion: { id: 'magicpen', title: { de: 'Zauberstift', en: 'Magic Pen' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3 Buchstaben, 6 Buchstaben, Drache geweckt', en: '3 letters, 6 letters, dragon awake' }, short: { de: 'Schreib den ersten Buchstaben mit dem Zauberstift, und das Ding wird lebendig. Weck den Drachen und bring die Farben zurück!', en: 'Write the first letter of a German word with the magic pen and the thing comes alive. Wake the dragon and bring back the colours!' }, goal: { de: 'Laute hören, den richtigen Buchstaben finden und schreiben', en: 'Hear the first sound, find the right letter and write it' } },
    challengers: [
      { id: 'juniorgerman-letters', title: { de: 'Laut-Ballons', en: 'Sound Balloons' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Runden in einer Runde', en: '3, 6 and 10 rounds in one go' }, short: { de: 'Lass alle Ballons platzen, deren Bild mit dem gesuchten Buchstaben anfängt.', en: 'Pop all balloons whose picture starts with the right letter in German.' }, goal: { de: 'Laute hören und den richtigen Buchstaben zuordnen', en: 'Hear sounds and match the right letter' } },
    ],
  },
  // Syllables and first words
  syllables: {
    champion: { id: 'juniorgerman-syllables', title: { de: 'Silben-Zug', en: 'Syllable Train' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Wörter in einer Runde', en: '3, 6 and 10 words in one go' }, short: { de: 'Kopple die Silben-Waggons in der richtigen Reihenfolge an.', en: 'Hook up the syllable wagons in the right order to build German words.' }, goal: { de: 'Aus Silben Wörter bauen und lesen', en: 'Build and read words from syllables' } },
  },
  // Build sentences
  sentences: {
    champion: { id: 'juniorgerman-sentences', title: { de: 'Satz-Brücke', en: 'Sentence Bridge' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Brücken in einer Runde', en: '3, 6 and 10 bridges in one go' }, short: { de: 'Baue eine Brücke aus Wörtern und setz am Ende das richtige Satzzeichen.', en: 'Build a bridge of German words and add the right punctuation mark at the end.' }, goal: { de: 'Aussage, Frage und Ausruf bilden und das richtige Satzzeichen setzen', en: 'Form statements, questions and commands with the right punctuation' } },
  },
  // Stories and fairy tales
  storytelling: {
    champion: { id: 'juniorgerman-storytelling', title: { de: 'Märchen-Theater', en: 'Fairy Tale Theatre' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Geschichten in einer Runde', en: '3, 6 and 10 stories in one go' }, short: { de: 'Die Bilder der Märchen sind durcheinandergeraten. Bring sie in die richtige Reihenfolge!', en: 'The fairy tale pictures are mixed up. Put them in the right order!' }, goal: { de: 'Geschichten verstehen, ordnen und spannend erzählen', en: 'Understand, order and tell exciting stories' } },
  },
  // Word classes
  wordtypes: {
    champion: { id: 'juniorgerman-wordtypes', title: { de: 'Wörter-Fähre', en: 'Word Ferry' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Fahrten in einer Runde', en: '3, 6 and 10 trips in one go' }, short: { de: 'Schick jedes Wort auf die richtige Fähre: Nomen, Verb, Adjektiv oder Pronomen.', en: 'Put every German word on the right ferry: noun, verb, adjective or pronoun.' }, goal: { de: 'Nomen, Verben, Adjektive und Pronomen erkennen', en: 'Recognise nouns, verbs, adjectives and pronouns' } },
  },
  // Spelling
  spelling: {
    champion: { id: 'juniorgerman-spelling', title: { de: 'Buchstaben-Schmiede', en: 'Letter Forge' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Wörter in einer Runde', en: '3, 6 and 10 words in one go' }, short: { de: 'Schmiede Wörter aus Teilen. Aber Vorsicht, ein paar falsche Teile liegen dabei!', en: 'Forge German words from pieces. Careful, some wrong pieces are in the pile!' }, goal: { de: 'Doppelte Mitlaute, ie, ck und tz richtig schreiben und Wörter ableiten', en: 'Spell double consonants, ie, ck and tz and derive words' } },
  },
  // Reading pro
  reading: {
    champion: { id: 'juniorgerman-reading', title: { de: 'Monster-Steckbrief', en: 'Monster Profile' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Monster in einer Runde', en: '3, 6 and 10 monsters in one go' }, short: { de: 'Lies den Steckbrief genau und finde das gesuchte Monster.', en: 'Read the German profile carefully and find the right monster.' }, goal: { de: 'Texte flüssig lesen und wichtige Informationen finden', en: 'Read fluently and find key information' } },
  },
  // Sentence parts and tenses
  sentenceparts: {
    champion: { id: 'juniorgerman-sentenceparts', title: { de: 'Satz-Detektiv', en: 'Sentence Detective' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Fälle in einer Runde', en: '3, 6 and 10 cases in one go' }, short: { de: 'Finde Subjekt und Prädikat und ordne Sätze in die richtige Zeit.', en: 'Find subject and predicate in German sentences and sort them by tense.' }, goal: { de: 'Subjekt und Prädikat finden und Verben in die richtige Zeit setzen', en: 'Find subject and predicate and put verbs in the right tense' } },
  },
  // Your own texts
  texts: {
    champion: { id: 'juniorgerman-texts', title: { de: 'Flaschenpost', en: 'Message in a Bottle' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Texte in einer Runde', en: '3, 6 and 10 texts in one go' }, short: { de: 'Der Wind hat die Texte zerrissen. Setz Briefe, Anleitungen und Geschichten wieder zusammen.', en: 'The wind tore the German texts apart. Put letters, instructions and stories back together.' }, goal: { de: 'Briefe, Anleitungen und Geschichten schreiben und verbessern', en: 'Write and improve letters, instructions and stories' } },
  },
  // True or fake?
  media: {
    champion: { id: 'juniorgerman-media', title: { de: 'Fake-Filter', en: 'Fake Filter' }, from: 'Levelnado', ai: 'Claude', stage: '7-9', languages: ['de', 'en'], stars: { de: '3, 6 und 10 Nachrichten-Runden in einer Runde', en: '3, 6 and 10 news rounds in one go' }, short: { de: 'Prüfe Nachrichten: Klingt das glaubwürdig oder ist Vorsicht angesagt?', en: 'Check messages: do they sound trustworthy or should you be careful?' }, goal: { de: 'Prüfen, ob eine Nachricht stimmt, und mit Medien umgehen', en: 'Check whether news is true and handle media well' } },
  },
};
