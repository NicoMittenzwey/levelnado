// Games of the subject "History". How to add one: games/README.md
(window.GAMES ??= {}).history = {
  // Stone Age
  stoneage: {
    champion: { id: 'lastspark', title: { de: 'Der letzte Funke', en: 'The Last Spark' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: 'Eiszeit, Urwald und erstes Dorf geschafft', en: 'Ice age, wild forest and first village completed' }, short: { de: 'Der Urfrost will das Feuer der Menschen löschen. Renn mit deinem Begleiter durch die Steinzeit, bau Speer, Boot und Dorf und besiege das Mammut aus Eis.', en: 'The Great Frost wants to put out humanity\'s fire. Run through the Stone Age with your companion, build a spear, a boat and a village, and beat the mammoth of ice.' }, goal: { de: 'Alt- und Jungsteinzeit unterscheiden: vom Jagen und Sammeln zu Ackerbau und festen Häusern', en: 'Tell the Old and New Stone Age apart: from hunting and gathering to farming and solid houses' } },
    challengers: [
      { id: 'stoneage', title: { de: 'Grabungsfieber', en: 'Dig Fever' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Grabungen in einer Runde', en: '4, 8 and 12 digs in one run' }, short: { de: 'Wisch die Erde weg und finde alte Schätze. Jäger, Bauer oder viel jünger: Wem gehörte das?', en: 'Wipe the soil away and find old treasures. Hunter, farmer or much younger: whose was it?' }, goal: { de: 'Funde der Alt- und Jungsteinzeit zuordnen', en: 'Sort finds from the Old and New Stone Age' } },
    ],
  },
  // Ancient Egypt
  egypt: {
    champion: { id: 'egypt', title: { de: 'Schreiber des Pharao', en: 'Scribe of the Pharaoh' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '5, 10 und 15 Papyri in einer Runde', en: '5, 10 and 15 papyri in one run' }, short: { de: 'Zähl die Ernte für den Pharao und schreib die Zahlen in echten Hieroglyphen.', en: 'Count the harvest for the pharaoh and write the numbers in real hieroglyphs.' }, goal: { de: 'Ägyptische Zahlzeichen lesen und die Aufgabe der Schreiber kennen', en: 'Read Egyptian numerals and know what scribes did' } },
  },
  // Ancient Greece
  greece: {
    champion: { id: 'greece', title: { de: 'Olymp-Notruf', en: 'Olympus Hotline' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Bitten in einer Runde', en: '4, 8 and 12 prayers in one run' }, short: { de: 'Sturm, Liebeskummer, schiefe Lieder: Schick jeden Griechen zum richtigen Gott, bevor es Ärger gibt.', en: 'Storms, broken hearts, bad songs: send every Greek to the right god before there is trouble.' }, goal: { de: 'Die griechischen Götter und ihre Aufgaben kennen', en: 'Know the Greek gods and what they stood for' } },
  },
  // Roman Empire
  rome: {
    champion: { id: 'rome', title: { de: 'Aquädukt', en: 'Aqueduct' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Aquädukte in einer Runde', en: '4, 8 and 12 aqueducts in one run' }, short: { de: 'Rom hat Durst. Bau eine Wasserleitung mit perfektem Gefälle quer durchs Tal.', en: 'Rome is thirsty. Build a water channel with a perfect slope right across the valley.' }, goal: { de: 'Verstehen, wie römische Wasserleitungen funktionierten', en: 'Understand how Roman aqueducts worked' } },
  },
  // Knights and castles
  castle: {
    champion: { id: 'castle', title: { de: 'Burgwache', en: 'Castle Watch' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '6, 12 und 18 Meldungen in einer Runde', en: '6, 12 and 18 messages in one run' }, short: { de: 'Angriff! Zugbrücke, Pechnase oder Fallgitter: Was rettet die Burg jetzt?', en: 'Attack! Drawbridge, arrow slit or portcullis: what will save the castle now?' }, goal: { de: 'Teile einer Burg und ihre Aufgaben kennen', en: 'Know the parts of a castle and what they were for' } },
  },
  // The medieval town
  town: {
    champion: { id: 'town', title: { de: 'Zunft-Lauf', en: 'Guild Run' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Aufträge in einer Runde', en: '4, 8 and 12 orders in one run' }, short: { de: 'Vom Schaf zum Umhang, vom Korn zum Brot: Lauf durch die Stadt und finde die richtigen Werkstätten.', en: 'From sheep to cloak, from grain to bread: run through town and find the right workshops.' }, goal: { de: 'Handwerk und Zünfte in der mittelalterlichen Stadt verstehen', en: 'Understand crafts and guilds in a medieval town' } },
  },
  // Religions meet
  religions: {
    champion: { id: 'religions', title: { de: 'Drei Häuser', en: 'Three Houses' }, from: 'Levelnado', ai: 'Claude', stage: '10-12', languages: ['de', 'en'], stars: { de: '4, 8 und 12 Runden in einer Runde', en: '4, 8 and 12 rounds in one run' }, short: { de: 'Synagoge, Kirche, Moschee: Was gehört wohin, und was haben alle drei gemeinsam?', en: 'Synagogue, church, mosque: what belongs where, and what do all three share?' }, goal: { de: 'Judentum, Christentum und Islam vergleichen', en: 'Compare Judaism, Christianity and Islam' } },
  },
};
