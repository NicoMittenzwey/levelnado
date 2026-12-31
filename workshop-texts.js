// Texts of the workshop ("Build games"): mini game, criteria, idea dice, build brief. Extends TEXTS from texts.js.
Object.assign(TEXTS.de, {
  builtFrom: v => `gebaut von ${v}`,
  wTitle: 'Bau ein Spiel, das keiner weglegen will',
  wText: 'Du brauchst eine gute Idee. Wie du sie umsetzt, entscheidest du, am Ende zählt nur das Spiel. Die besten kommen auf die Inseln von Levelnado, mit deinem Namen dran.',
  wGo: 'Mein Spiel bauen', wLab: 'Mini-Spiel',
  lab: {
    state: ['Dieses Spiel ist langweilig. Rette es!', 'Schon besser. Was fehlt noch?', 'Das wird was!', 'Fast perfekt!', 'Mega! Genau so soll sich dein Spiel anfühlen.'],
    switches: { look: ['Epischer Look', 'Eine Welt statt grauer Kästen'], feeling: ['Action', 'Ton, Feuer, Bewegung'], intro: ['Einführung', 'Kurz zeigen, wie es geht'], error: ['Hilfe bei Fehlern', 'Anhalten und erklären'] },
    refuel: 'Tanke', full: 'voll', button: 'Halten zum Tanken', correct: 'Richtig.', wrong: 'Falsch.', streak: n => n > 1 ? `${n} Starts in Folge!` : 'Start geglückt!',
    skip: 'Überspringen', next: 'Weiter', go: 'Ich probier es', again: 'Noch mal versuchen', show: 'Einführung ansehen',
    steps: (a, b) => [`Der Tank ist in ${b} gleiche Teile geteilt.`, a === 1 ? `Bei ${a}/${b} soll einer davon voll sein.` : `Bei ${a}/${b} sollen ${a} davon voll sein.`, `Halte den Knopf gedrückt und lass beim ${a}. Strich los.`],
    what: 'Was ist passiert?', why: 'Warum ist das falsch?', how: 'So klappt es',
    whatT: (t, b, tooMuch) => `Du hast etwa ${t} von ${b} Teilen getankt. Das ist zu ${tooMuch ? 'viel' : 'wenig'}.`, nearly: tooMuch => `Du warst nah dran, aber ein kleines Stück zu ${tooMuch ? 'hoch' : 'niedrig'}.`,
    whyT: (a, b) => `${a}/${b} heißt: Der Tank hat ${b} gleiche Teile, und ${a === 1 ? 'einer davon ist' : a + ' davon sind'} voll.`, howT: a => `Zähl die Striche von unten und lass beim ${a}. Strich los.`,
  },
  goodTitle: 'Das macht ein gutes Spiel aus', goodText: 'An diesen sechs Punkten messen wir jedes Spiel. Wie es gebaut wurde, ist dabei egal.',
  good: [
    ['Es sieht episch aus', 'Man landet in einer eigenen Welt, in der sich etwas bewegt. Schon das erste Bild macht Lust aufs Spielen.'],
    ['Es fühlt sich gut an', 'Jeder Klick wirkt sofort, mit Bewegung und Ton. Eine Runde dauert ein bis drei Minuten und wird langsam schwerer. Danach will man gleich noch eine, und ein Knopf führt zurück zur Welt.'],
    ['Es zeigt kurz, wie es geht', 'Die Einführung ist kurz und zum Mitmachen. Weiter geht es erst, wenn das Kind tippt, und sie lässt sich überspringen. Beim nächsten Mal geht es direkt los.'],
    ['Es hilft bei Fehlern', 'Das Spiel hält an, auch die Uhr. Es zeigt am Bild, was passiert ist, warum das falsch war und wie man es löst. Weiter geht es erst, wenn man selbst drückt. Danach kommt eine ähnliche Aufgabe.'],
    ['Man gewinnt durch Verstehen', 'Das Thema steckt im Spiel selbst. Wer es verstanden hat, wird besser. Fragen mit vier Antworten zum Anklicken sind kein Spiel.'],
    ['Alle können mitspielen', 'Es läuft am Handy und am Computer und kann mindestens Englisch. Nichts Brutales, keine Werbung, keine Fragen nach Namen oder Daten.'],
  ],
  bTitle: 'Bau dein Spiel', bText: 'In fünf Schritten von der Idee zum fertigen Spiel. Programmieren zu können hilft, ist aber keine Pflicht.',
  b1: 'Für wen und worüber?', bAge: 'Alter', ageName: { '4-6': '4 bis 6 Jahre', '7-9': '7 bis 9 Jahre', '10-12': '10 bis 12 Jahre', '13-16': '13 bis 16 Jahre', '17+': 'Ab 17 Jahren' }, bTopic: 'Dein Thema', bTopicT: 'Für dieses Alter gibt es noch keine Level. Such dir selbst ein Thema aus, dein Spiel könnte das allererste sein.', bTopicMissing: 'Schreib bei Schritt 1 noch dein Thema dazu.', bIsland: 'Insel', bLevel: 'Level', bLearning: 'Das lernt man dort:', bBeat: n => `Gerade läuft dort "${n}". Schaffst du ein besseres?`, bFree: 'Hier gibt es noch kein Spiel. Deins wäre das erste!',
  b2: 'Finde eine verrückte Idee', b2t: 'Würfle, bis es kribbelt. Oder schreib deine eigene.', roll: 'Alles neu würfeln', bIdea: 'Deine Spielidee',
  b3: 'Setz deinen Namen drauf', b3t: 'Diese Angaben stehen dann in deiner Spieldatei. So taucht dein Spiel in den Bestenlisten auf.', bShow: 'Bauauftrag ansehen', bName: 'Dein Name', bNameT: 'Echter Name oder Spitzname, beides wird öffentlich. Unter 16? Frag vorher deine Eltern.', bGit: 'Dein GitHub-Name', bGitT: 'Freiwillig. Dann führt dein Name in den Bestenlisten zu deinem Profil.', bPrompt: 'Meine Spielidee als Teil des Spiels veröffentlichen', bPromptT: 'Freiwillig. Dann steht sie in deiner Spieldatei, und jeder kann sie bei deinem Spiel ansehen und kopieren.',
  infoMissing: 'In deiner Datei fehlt noch, wer das Spiel gebaut hat.', madeWith: k => k === LN.HUMAN ? 'Real Human: ganz ohne KI gebaut.' : `Gebaut mit ${k}.`, promptThere: 'Die Spielidee wird mitveröffentlicht.', prompt: 'Spielidee kopieren', promptOk: 'Spielidee kopiert.',
  submit: 'Reich dein Spiel ein', submitText: 'Wir schauen uns jedes Spiel an, bevor es auf eine Insel darf.', submitEmpty: 'Lade zuerst deine Spieldatei hoch.', submitHtml: 'HTML-Datei hochladen', submitHtmlT: 'Der einfachste Weg, ganz ohne Konto. Gib uns bitte etwas Zeit zur Prüfung. Wenn du deine E-Mail hinterlässt, sagen wir dir Bescheid.', submitMail: 'E-Mail (freiwillig)', submitMailT: 'Nur für die Antwort zu deinem Spiel, sie wird nicht veröffentlicht. Bist du unter 16, nimm bitte die deiner Eltern.', submitSendButton: 'Abschicken (öffnet bald)', submitIsReady: 'Alles da, dein Spiel ist bereit.', submitMissing: 'Das fehlt noch:', submitNoneHtml: 'Das ist keine HTML-Datei. Sie muss auf .html enden.', submitWith: 'Mit GitHub einreichen', submitWithT: 'Es öffnet sich ein Formular. Zieh deine Datei hinein, setz die Haken und schick es ab. Du brauchst ein kostenloses GitHub-Konto, das gibt es ab 13 Jahren. Bist du jünger, können deine Eltern es für dich einreichen.', submitPr: 'Für Profis: als Pull Request', submitPrT: 'GitHub legt dir eine eigene Kopie an. Füg den Code deines Spiels ein und schlag die Änderung vor.', submitSoon: 'Du kannst deine Datei schon auswählen und sehen, ob noch etwas fehlt. Sie bleibt dabei auf deinem Gerät. Abschicken geht bald.',
  fAge: 'Altersstufe', fIsland: 'Insel', allAge: 'Alle', firstUp: 'Läuft im Level als Erstes', votes: n => `${n} Stimmen`, withoutVotes: 'Noch keine Bewertung', stillVotes: n => n === 1 ? 'Noch 1 Stimme bis zur Wertung' : `Noch ${n} Stimmen bis zur Wertung`, moreGames: n => `Die ${n} besten Spiele zeigen`, fewerGames: 'Weniger zeigen', noneLevelAge: 'Für dieses Alter gibt es noch keine Level. Du könntest das allererste Spiel bauen!', nothingThere: 'Hier ist gerade nichts dabei.', firstBuilding: 'Spiel für dieses Alter bauen',
  rank: 'Bestenlisten', rankText: 'Hier stehen die Spiele und die, die sie gebaut haben.', rankAi: 'Welche KI steckt in den besten Lernspielen? Hier zählen alle, auch offene Modelle auf dem eigenen Rechner. Und wer ganz ohne KI baut, tritt als "Real Human" an.', toWhom: 'Nach Erbauern', toAi: 'Nach KI', rMany: 'Die meisten Spiele', rWinners: 'Am häufigsten auf Platz 1', rWinnersT: 'So oft ist ihr Spiel das bestbewertete in seinem Level.', rHighest: 'Die besten Spiele', rHighestT: 'Mega zählt voll, Ganz gut zur Hälfte.', rEmpty: 'Noch leer. Platz 1 wartet auf dich!', rFew: n => `Noch zu wenige Bewertungen. Ab ${n} Stimmen zählt ein Spiel mit.`, rGames: n => n === 1 ? '1 Spiel' : `${n} Spiele`, rPaint: n => `${n}-mal`, rPoints: n => `${n} von 100`,
  b4: 'Bau es auf deine Art', b4t: 'Beide Wege zählen gleich, und du kannst sie mischen. Am Ende hast du eine Datei, die auf .html endet. Öffne sie unten auf deiner Werkbank.', bSelf: 'Selbst programmieren', bSelfT: 'Die Startdatei ist ein winziges Spiel, das schon läuft: mit Einführung, Hilfe bei Fehlern und deinen Angaben aus Schritt 3. Mach daraus dein eigenes.', bHuman: 'Ich baue ganz ohne KI. Zeig mich als "Real Human" in der Bestenliste nach KI.', bStart: 'Startdatei kopieren', bStartOk: 'Kopiert. Füg alles in eine leere Datei ein, die auf .html endet.', bWithAi: 'Mit einer KI bauen', bWithAiT: 'Der Bauauftrag enthält dein Thema, deine Idee und alle Regeln. Füg ihn in eine KI deiner Wahl ein, gern auch in eine auf deinem eigenen Rechner. Sie trägt sich selbst ein und zählt dann in der Bestenliste nach KI.',
  startComment: ['Dieses Spiel steht unter der MIT-Lizenz. Andere dürfen es kopieren und verbessern.', 'Alle Texte, je Sprache ein Block', 'Baustein von Levelnado, bitte nicht ändern', 'Ab hier baust du dein Spiel', 'Einführung nur beim ersten Mal', 'Fehler: anhalten und erklären, was, warum und wie', 'Runde zu Ende: Punkte und Sterne melden'],
  age13: 'Viele KIs sind erst ab 13 oder 18 Jahren erlaubt. Nutz sie am besten zusammen mit einem Erwachsenen.',
  b5: 'Spielen, meckern, besser machen', b5t: 'Die erste Fassung ist nie die beste. Spiel sie, such dir aus, was noch stört, und bau weiter, bis du selbst nicht mehr aufhören willst. Jeder Knopf kopiert dir, was dann zu tun ist.', sentenceOk: 'Kopiert. Das ist deine nächste Aufgabe.',
  sentences: [
    ['Es sieht langweilig aus', 'Das Spiel sieht noch langweilig aus. Mach daraus eine richtige Welt mit Vordergrund, Hintergrund, Licht und einer Figur mit Charakter. Alles Wichtige soll sich bewegen. Ändere die Spielregeln nicht.'],
    ['Es fühlt sich lahm an', 'Das Spiel fühlt sich lahm an. Jede Eingabe soll sofort sichtbar und hörbar wirken. Gib großen Erfolgen einen großen Moment und belohne mehrere richtige Lösungen in Folge. Der Ton muss sich abschalten lassen.'],
    ['Ich verstehe nicht, was ich tun soll', 'Die Einführung ist nicht klar genug. Zeig in höchstens drei kurzen Schritten am echten Spiel, was man tun muss, und lass mich jeden Schritt selbst ausprobieren. Man muss sie überspringen können, und beim nächsten Mal startet das Spiel direkt.'],
    ['Die Fehler werden schlecht erklärt', 'Bei einem Fehler soll das Spiel komplett anhalten, auch die Uhr. Zeig am Spielbild meine Lösung neben der richtigen. Erkläre in je einem kurzen Satz, was ich gemacht habe, warum es falsch ist und wie man es löst. Geh dabei auf genau meinen Fehler ein. Weiter geht es erst per Knopf, danach kommt eine ähnliche Aufgabe.'],
    ['Es ist zu leicht oder zu schwer', 'Die Schwierigkeit passt nicht. Fang so leicht an, dass jeder die ersten zwei Aufgaben schafft, und steigere dich dann langsam. Der dritte Stern soll richtig schwer sein, aber fair.'],
    ['Man kann es durch Raten schaffen', 'Man kommt mit Raten oder Durchklicken zu weit. Bau die Spielmechanik so um, dass man das Thema verstehen muss, um zu gewinnen. Keine Auswahl aus vier Antworten.'],
    ['Am Handy klappt etwas nicht', 'Prüf das Spiel für ein Handy mit 390 Pixeln Breite, hochkant und quer. Nichts darf abgeschnitten sein, Knöpfe müssen groß genug für Daumen sein, und alles muss ohne Tastatur gehen.'],
  ],
  topics: 'Alle Level und ihre Spiele', wListText: 'In jedem Level läuft zuerst das beste Spiel, der Champion. Danach kommen zwei Herausforderer als Bonus dazu, und die Kinder bewerten alle. Hier siehst du die drei besten je Level. Du darfst jedes Spiel kopieren und besser machen.', onlyFree: 'Nur Level ohne Spiel', take: 'Für dieses Level bauen',
  workbench: 'Deine Werkbank', checkText: 'Öffne deine HTML-Datei und spiel eine Runde. Mach dabei mit Absicht einen Fehler. Die Datei bleibt auf deinem Gerät.', again: 'Noch mal starten', fresh: 'Wie beim allerersten Mal',
  noneError: 'Das Spiel hat keinen Fehler mit Erklärung gemeldet. Hast du einen gemacht, dann fehlt sie noch. Sonst spiel noch eine Runde und mach mit Absicht einen.', autoT: 'Das prüft Levelnado', selfT: 'Das prüfst du selbst', self: ['Das erste Bild macht sofort Lust aufs Spielen', 'Ich wollte freiwillig noch eine Runde spielen', 'Beim zweiten Start kam ich ohne Einführung ins Spiel', 'Nach einem Fehler wusste ich, wie es richtig geht', 'Mit Raten kommt man nicht weit', 'Jemand anderes hat es ohne meine Hilfe verstanden'], selfOk: 'Alles abgehakt. Dein Spiel ist bereit!',
  api: 'Für Profis: die Schnittstelle', apiText: 'Startdatei und Bauauftrag enthalten das alles schon. Hier kannst du es nachschlagen. Ein Spiel ist eine einzige HTML-Datei, läuft abgeschottet und spricht mit Levelnado nur über diese Befehle.',
  dice: [
    ['Ein Angelspiel', 'Ein Wettrennen', 'Ein Turm-Bauspiel', 'Ein Detektivspiel', 'Ein Flipper', 'Ein Kochduell', 'Ein Labyrinth', 'Eine Rettungsmission', 'Ein Schmuggelspiel', 'Ein Rhythmusspiel', 'Ein Kettenreaktions-Spiel', 'Ein Zauberduell'],
    ['in einer Stadt unter Wasser', 'auf einem Piratenschiff in den Wolken', 'in einem brodelnden Vulkan', 'auf einer Raumstation', 'nachts im Dschungel', 'in einer Fabrik voller Roboter', 'auf einem verrückten Jahrmarkt', 'im ewigen Eis', 'in einer Zwergenmine', 'in einer Schule für Monster', 'auf dem Rücken eines Riesen', 'in einem Zug, der niemals hält'],
    ['Alle fünf Aufgaben kommt ein Boss.', 'Drei richtige Lösungen in Folge zünden den Turbo.', 'Mit jeder Lösung wächst deine eigene Welt.', 'Du sammelst Teile für ein riesiges Fahrzeug.', 'Es wird dunkel, und nur richtige Lösungen machen Licht.', 'Du trittst gegen deine letzte Runde an.', 'Jeder Stern schaltet eine neue Fähigkeit frei.', 'Ein frecher Begleiter kommentiert alles.', 'Am Ende jeder Runde gibt es ein gewaltiges Finale.', 'Alles schaukelt, und du musst das Gleichgewicht halten.'],
  ],
  ageWho: { '4-6': '4- bis 6-Jährige', '7-9': '7- bis 9-Jährige', '10-12': '10- bis 12-Jährige', '13-16': '13- bis 16-Jährige', '17+': 'Jugendliche ab 17 und Erwachsene' },
  ageStyle: {
    '4-6': 'Diese Kinder können noch nicht lesen. Alles wird gezeigt und mit speechSynthesis vorgelesen, auch Einführung und Fehler-Erklärung. Große bunte Figuren, große Flächen zum Antippen, eine Sache auf einmal. Kein Zeitdruck, keine Leben, kein Verlieren.',
    '7-9': 'Ein buntes Abenteuer mit einer sympathischen Figur. Kurze einfache Sätze mit bekannten Wörtern, die man sich auch vorlesen lassen kann (speechSynthesis). Wenig Zeitdruck und viele kleine Erfolge.',
    '10-12': 'Es soll sich anfühlen wie ein echtes Videospiel, mit Tempo und Effekten, nichts Babyhaftes.',
    '13-16': 'Ein cooles, stilsicheres Spiel, das auch ohne Lernen gut wäre. Keine Kinderfiguren, kein belehrender Ton. Schwerere Aufgaben, Taktik und eine Bestmarke, die man knacken will.',
    '17+': 'Erwachsen gestaltet, mit eigenem Stil und Spieltiefe. Klare Sprache auf Augenhöhe, anspruchsvolle Aufgaben mit echtem Bezug zu Schule, Ausbildung, Studium oder Alltag.',
  },
  letter: (name, target, c, idea, info, age) => `Bau ein Lernspiel für ${TEXTS.de.ageWho[age]} zum Thema "${name}".${target ? `\nLernziel: ${target}.` : '\nLeg zuerst ein klares Lernziel fest, das zu diesem Alter passt.'}
${idea ? `\nMeine Spielidee: ${idea}\nMach daraus eine Spielmechanik, in der das Lernziel wirklich gebraucht wird. Wenn etwas daran nicht zum Thema passt, bieg es passend zurecht.\n` : ''}
Passend zum Alter: ${TEXTS.de.ageStyle[age]}
Es muss so viel Spaß machen, dass man freiwillig noch eine Runde spielt.
${c ? `\nAktuell läuft dort "${c.title}": ${c.short} Bau etwas Besseres mit einer eigenen Idee.\n` : ''}
Überleg dir, bevor du Code schreibst:
- Welche Handlung im Spiel ist das Lernen selbst? Wer das Thema versteht, muss dadurch besser spielen.
- Welche drei Denkfehler machen Kinder bei diesem Thema am häufigsten? Auf sie muss das Spiel bei Fehlern eingehen.

Ein gutes Spiel erfüllt alle sechs Punkte:

1. Es sieht episch aus
- Eine eigene, liebevoll gestaltete Welt mit Vordergrund, Hintergrund, Licht und Bewegung. Keine grauen Kästen, keine Emojis als Grafik.
- Schon der Startbildschirm zeigt diese Welt.

2. Es fühlt sich gut an
- Jede Eingabe wirkt sofort, mit Bewegung und Ton. Erfolge werden gefeiert, Serien belohnt. Der Ton lässt sich abschalten.
- Eine Runde dauert ein bis drei Minuten. Die ersten Aufgaben schafft jeder, danach wird es langsam schwerer. Zufällige Aufgaben, damit keine Runde der anderen gleicht.
- Ist das Spiel zu Ende, stehen gut sichtbar zwei Knöpfe da: "Noch mal" und "Zurück zur Welt". Der zweite ruft Levelnado.exit() auf.
- Kein grelles Blitzen. Bei prefers-reduced-motion weniger Bewegung.

3. Es hat eine kleine Einführung
- Höchstens drei kurze Schritte, direkt am echten Spielbild. Das Kind macht jeden Schritt selbst, statt lange Texte zu lesen.
- Das Kind bestimmt das Tempo: Kein Text verschwindet von allein, weiter geht es erst nach dem Tippen. Vorgeführte Bewegungen sind langsam und lassen sich anhalten. Uhr und Gegner stehen beim Lesen still.
- Der Knopf "Überspringen" ist von Anfang an sichtbar.
- Danach merkt sich das Spiel mit Levelnado.save, dass die Einführung gesehen wurde. Beim nächsten Mal startet es direkt. Über einen kleinen Knopf kann man die Einführung jederzeit wieder ansehen.

4. Es hilft bei Fehlern. Das ist der wichtigste Punkt.
- Bei jedem Fehler hält das ganze Spiel an, auch Uhr und Gegner. Ein bloßes "Falsch" oder ein Text, der von allein verschwindet, reicht nicht.
- Das Spielbild bleibt sichtbar und zeigt die Lösung des Kindes neben der richtigen.
- Dazu drei kurze Sätze: Was hast du gemacht? Warum ist das falsch? Wie löst man es Schritt für Schritt? Sie passen genau zu dieser Aufgabe und dieser Eingabe.
- Der Ton ist freundlich, nie spöttisch.
- Weiter geht es erst, wenn das Kind einen Knopf drückt. Danach kommt eine ähnliche Aufgabe, damit es das Gelernte gleich ausprobieren kann.
- Auch wenn die Zeit abläuft, wird die Lösung so erklärt.

5. Man gewinnt durch Verstehen
- Das Lernen steckt in der Spielmechanik. Ein Quiz mit vier Antworten zählt nicht als Spiel, und mit Raten kommt man nicht weit.
- Alle Aufgaben, Lösungen und Erklärungen sind fachlich richtig.

6. Alle können mitspielen
- Läuft am Computer und am Handy (ab 360 Pixel Breite, hochkant und quer), mit Maus, Finger und Tastatur. Text mindestens 16 Pixel groß und gut lesbar.
- Sprachen: mindestens Englisch, besser mehrere (z.B. auch Deutsch). Alle Texte in einem Objekt pro Sprache sammeln. Kennt das Spiel die gewünschte Sprache nicht, nimmt es Englisch.
- Nichts Brutales oder Gruseliges, keine Werbung, keine Links, keine Fragen nach Namen oder Daten.

Technik:
- Eine einzige HTML-Datei, höchstens 5 MB, alles eingebaut (Bilder, Töne, Schriften). Nichts aus dem Internet laden.
- In den <head>: <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">
- Ebenfalls in den <head>, damit das Spiel in den Bestenlisten zählt. Trag bei model dich selbst ein: die KI mit genauem Modellnamen, so wie du ihn kennst. Erfinde nichts, notfalls reicht der Name der KI. Ist creator leer, frag mich nach meinem Namen. Alles andere bleibt, wie es ist:

${info}

- Cookies und localStorage sind gesperrt. Das Spiel spricht mit dem Portal nur über die Levelnado-Schnittstelle, Version 1. Übernimm diesen Baustein unverändert:

${LN.CODE}

- Beim Start Levelnado.start(m => { ... }) aufrufen. m.lang ist die Sprache, m.data der letzte Spielstand oder null, m.best der Rekord, m.stars die bisherigen Sterne, m.avatar die Spielfigur des Kindes und m.pets seine Begleiter (0 bis 3, der erste ist vorn).
- Figur und Begleiter (im Code: pets) zeigen, so wie sie sind: m.avatar.pictures und m.pets[i].pictures enthalten fertige Bilder als data-URL mit durchsichtigem Hintergrund: idle (von vorn), side, walk (Liste mit 4 Bildern), jump, attack, hurt (alle nach rechts) und cheer (von vorn). Alle Bilder einer Figur sind gleich groß, die Füße stehen unten in der Mitte. Figur im Verhältnis 7:9, Begleiter quadratisch. Mal keine eigene Hauptfigur, wenn die des Kindes passt. m.avatar hat außerdem die Farben skin, top, legs, accent.
- Zu jedem Begleiter: id, name, element ('fire', 'water', 'leaf', 'wind', 'spark', 'star'), level (1 bis 10), stage (1 bis 3) und item (null, 'heart', 'shield', 'time' oder 'power'). Ob und wie Begleiter mitspielen, entscheidest du: Sie können zuschauen und jubeln, helfen, selbst die gesteuerte Hauptfigur sein oder gegen Monster antreten, wobei richtige Antworten Schläge austeilen und falsche einstecken lassen. Ein höheres Level darf helfen, aber nie die Lösung verraten. Mit einem Begleiter auf Level 1 müssen alle drei Sterne schaffbar sein. Bringt das Kind keinen mit, spielt das Spiel ohne Begleiter oder leiht Levelnado.lentPet aus.
- Die Datei muss auch allein laufen, wenn man sie direkt im Browser öffnet. Der Baustein liefert dann eine Standard-Figur und einen Standard-Begleiter und merkt den Stand selbst.
- Levelnado.intro('start') melden, wenn die Einführung beginnt, und Levelnado.intro('done') oder Levelnado.intro('skipped') am Ende.
- Levelnado.mistake(was, warum, wie) bei jedem Fehler melden, mit genau den drei Sätzen, die das Kind sieht.
- Levelnado.result(score, stars) bei jeder Verbesserung, Levelnado.result(score, stars, true) am Ende jeder Runde. stars ist 0 bis 3: 1 = Lernziel erreicht, 2 = stark, 3 = richtig schwer.
- Levelnado.save(data) merkt einen eigenen Spielstand, höchstens 50.000 Zeichen als JSON. Jeder Aufruf ersetzt den vorigen, also immer alles zusammen speichern. Rekord und Sterne merkt sich das Portal selbst.
- Das Spiel steht unter der MIT-Lizenz: Andere dürfen es kopieren und verbessern. Schreib das als Kommentar an den Anfang.

Geh zum Schluss alle sechs Punkte noch einmal durch, spiel in Gedanken eine Runde mit einem Fehler durch und verbessere, was noch nicht passt. Gib mir dann die fertige HTML-Datei.`,
});
TEXTS.de.apiList.unshift(['<script type="application/json" id="levelnado-info">', 'Im <head> deiner Datei: { "creator": "Name", "github": "freiwillig", "age": "10-12", "level": "maths-fractions", "model": "freiwillig", "prompt": "freiwillig" }. model ist die KI mit genauem Modellnamen oder "Real Human", wenn du ganz ohne KI gebaut hast, und zählt in der Bestenliste nach KI. prompt ist die Spielidee. creator hat höchstens 40 Zeichen, model 60, prompt 20.000. Daraus entstehen die Bestenlisten.']);
TEXTS.de.apiList.splice(4, 0, ["Levelnado.intro('start')", "Wenn die Einführung beginnt. Am Ende 'done' oder, wenn sie übersprungen wurde, 'skipped'. Dass sie schon gesehen wurde, merkt sich dein Spiel mit save."], ['Levelnado.mistake(was, warum, wie)', 'Bei jedem Fehler, mit den drei Sätzen, die das Kind sieht. Die Werkbank zeigt sie dir im Protokoll.']);
Object.assign(TEXTS.de.checks, { info: 'Nennt, wer es gebaut hat', intro: 'Hat eine Einführung', mistake: 'Erklärt Fehler: was, warum und wie', exit: 'Knopf "Zurück zur Welt" am Ende (einmal drücken)' });
TEXTS.de.error.step = "ungültig: erlaubt sind 'start', 'done' und 'skipped'"; TEXTS.de.error.explanation = 'unvollständig: was, warum und wie brauchen je einen Satz';

Object.assign(TEXTS.en, {
  builtFrom: v => `built by ${v}`,
  wTitle: 'Build a game nobody wants to put down',
  wText: 'All you need is a good idea. How you build it is up to you, in the end only the game counts. The best ones go onto the islands of Levelnado, with your name on them.',
  wGo: 'Build my game', wLab: 'Mini game',
  lab: {
    state: ['This game is boring. Save it!', 'Better already. What is missing?', 'This is getting good!', 'Almost perfect!', 'Awesome! This is how your game should feel.'],
    switches: { look: ['Epic look', 'A world instead of grey boxes'], feeling: ['Action', 'Sound, fire, movement'], intro: ['Introduction', 'Quickly show how it works'], error: ['Help with mistakes', 'Pause and explain'] },
    refuel: 'Fill', full: 'of the tank', button: 'Hold to fuel', correct: 'Correct.', wrong: 'Wrong.', streak: n => n > 1 ? `${n} launches in a row!` : 'Lift-off!',
    skip: 'Skip', next: 'Next', go: 'Let me try', again: 'Try again', show: 'Show introduction',
    steps: (a, b) => [`The tank is split into ${b} equal parts.`, a === 1 ? `For ${a}/${b}, one of them should be full.` : `For ${a}/${b}, ${a} of them should be full.`, `Hold the button and let go at line ${a}.`],
    what: 'What happened?', why: 'Why is it wrong?', how: 'How to do it',
    whatT: (t, b, tooMuch) => `You filled about ${t} of ${b} parts. That is too ${tooMuch ? 'much' : 'little'}.`, nearly: tooMuch => `You were close, but a little too ${tooMuch ? 'high' : 'low'}.`,
    whyT: (a, b) => `${a}/${b} means: the tank has ${b} equal parts and ${a === 1 ? 'one of them is' : a + ' of them are'} full.`, howT: a => `Count the lines from the bottom and let go at line ${a}.`,
  },
  goodTitle: 'What makes a good game', goodText: 'We measure every game by these six points. How it was built does not matter.',
  good: [
    ['It looks epic', 'You land in a world of its own where things move. The very first picture makes you want to play.'],
    ['It feels great', 'Every click does something at once, with movement and sound. A round takes one to three minutes and slowly gets harder. Then you want another one straight away, and a button leads back to the world.'],
    ['It quickly shows how it works', 'The introduction is short and hands-on. It only moves on when the child taps, and it can be skipped. Next time the game starts right away.'],
    ['It helps with mistakes', 'The game pauses, and so does the clock. It shows in the picture what happened, why it was wrong and how to solve it. It only goes on when you press the button. Then a similar task follows.'],
    ['You win by understanding', 'The topic is part of the game itself. If you understand it, you play better. Questions with four answers to click are not a game.'],
    ['Everyone can play', 'It runs on phones and computers and speaks at least English. Nothing violent, no ads, no questions about names or data.'],
  ],
  bTitle: 'Build your game', bText: 'Five steps from your idea to a finished game. Knowing how to code helps, but you do not have to.',
  b1: 'Who is it for, and what about?', bAge: 'Age', ageName: { '4-6': '4 to 6 years', '7-9': '7 to 9 years', '10-12': '10 to 12 years', '13-16': '13 to 16 years', '17+': '17 and older' }, bTopic: 'Your topic', bTopicT: 'There are no levels for this age yet. Pick a topic yourself, your game could be the very first.', bTopicMissing: 'Add your topic in step 1 first.', bIsland: 'Island', bLevel: 'Level', bLearning: 'What you learn there:', bBeat: n => `Right now "${n}" runs there. Can you make a better one?`, bFree: 'There is no game here yet. Yours would be the first!',
  b2: 'Find a crazy idea', b2t: 'Roll until it tingles. Or write your own.', roll: 'Roll everything again', bIdea: 'Your game idea',
  b3: 'Put your name on it', b3t: 'These details go into your game file. That is how your game gets into the top lists.', bShow: 'View build brief', bName: 'Your name', bNameT: 'Real name or nickname, both will be public. Under 16? Ask your parents first.', bGit: 'Your GitHub name', bGitT: 'Optional. Your name in the top lists then leads to your profile.', bPrompt: 'Publish my game idea as part of the game', bPromptT: 'Optional. It is then stored in your game file, and everyone can see and copy it with your game.',
  infoMissing: 'Your file does not say yet who built the game.', madeWith: k => k === LN.HUMAN ? 'Real Human: built entirely without AI.' : `Made with ${k}.`, promptThere: 'The game idea will be published too.', prompt: 'Copy game idea', promptOk: 'Game idea copied.',
  submit: 'Submit your game', submitText: 'We look at every game before it may go onto an island.', submitEmpty: 'First upload your game file.', submitHtml: 'Upload HTML file', submitHtmlT: 'The easiest way, no account needed. Please give us some time to review it. If you leave your email, we will let you know.', submitMail: 'Email (optional)', submitMailT: 'Only for our reply about your game, it will not be published. If you are under 16, please use a parent\'s.', submitSendButton: 'Send (opens soon)', submitIsReady: 'Everything is there, your game is ready.', submitMissing: 'Still missing:', submitNoneHtml: 'That is not an HTML file. It has to end in .html.', submitWith: 'Submit with GitHub', submitWithT: 'A form opens. Drag your file into it, tick the boxes and send it. You need a free GitHub account, available from age 13. If you are younger, your parents can submit it for you.', submitPr: 'For pros: as a pull request', submitPrT: 'GitHub makes a copy just for you. Paste the code of your game and propose the change.', submitSoon: 'You can already choose your file and see if anything is missing. It stays on your device. Sending opens soon.',
  fAge: 'Age', fIsland: 'Island', allAge: 'All', firstUp: 'Plays first in this level', votes: n => `${n} votes`, withoutVotes: 'Not rated yet', stillVotes: n => n === 1 ? '1 more vote until it is ranked' : `${n} more votes until it is ranked`, moreGames: n => `Show the ${n} best games`, fewerGames: 'Show less', noneLevelAge: 'There are no levels for this age yet. You could build the very first game!', nothingThere: 'Nothing here right now.', firstBuilding: 'Build a game for this age',
  rank: 'Top lists', rankText: 'Here are the games and the people who built them.', rankAi: 'Which AI is behind the best learning games? Everything counts here, including open models on your own computer. And if you build entirely without AI, you compete as "Real Human".', toWhom: 'By builder', toAi: 'By AI', rMany: 'Most games', rWinners: 'Most often in first place', rWinnersT: 'How often their game is the best rated one in its level.', rHighest: 'The best games', rHighestT: 'Awesome counts fully, Pretty good counts half.', rEmpty: 'Still empty. First place is waiting for you!', rFew: n => `Not enough ratings yet. A game counts from ${n} votes.`, rGames: n => n === 1 ? '1 game' : `${n} games`, rPaint: n => n === 1 ? 'once' : `${n} times`, rPoints: n => `${n} out of 100`,
  b4: 'Build it your way', b4t: 'Both ways count the same, and you can mix them. You end up with a file ending in .html. Open it below on your workbench.', bSelf: 'Code it yourself', bSelfT: 'The starter file is a tiny game that already runs: with an introduction, help with mistakes and your details from step 3. Turn it into your own.', bHuman: 'I build entirely without AI. Show me as "Real Human" in the top list by AI.', bStart: 'Copy starter file', bStartOk: 'Copied. Paste it all into an empty file ending in .html.', bWithAi: 'Build with an AI', bWithAiT: 'The build brief contains your topic, your idea and all the rules. Paste it into an AI of your choice, including one on your own computer. It enters its own name and then counts in the top list by AI.',
  startComment: ['This game is under the MIT licence. Others may copy and improve it.', 'All texts, one block per language', 'Building block from Levelnado, please do not change', 'Build your game from here on', 'Introduction only the first time', 'Mistake: pause and explain what, why and how', 'End of the round: report score and stars'],
  age13: 'Many AIs are only allowed from age 13 or 18. It is best to use them together with an adult.',
  b5: 'Play, complain, improve', b5t: 'The first version is never the best. Play it, pick what still bothers you and keep building until you cannot stop playing yourself. Each button copies what to do next.', sentenceOk: 'Copied. That is your next task.',
  sentences: [
    ['It looks boring', 'The game still looks boring. Turn it into a real world with foreground, background, light and a character with personality. Everything important should move. Do not change the rules of the game.'],
    ['It feels dull', 'The game feels dull. Every input should have an effect you can see and hear at once. Give big successes a big moment and reward several correct solutions in a row. It must be possible to turn the sound off.'],
    ['I do not get what to do', 'The introduction is not clear enough. Show what to do in at most three short steps on the real game and let me try each step myself. It must be possible to skip it, and next time the game starts right away.'],
    ['Mistakes are explained badly', 'When I make a mistake, the game should pause completely, including the clock. Show my solution next to the correct one in the game picture. Explain in one short sentence each what I did, why it is wrong and how to solve it. Address exactly my mistake. It only goes on when I press a button, then a similar task follows.'],
    ['It is too easy or too hard', 'The difficulty is off. Start so easy that everyone manages the first two tasks, then slowly get harder. The third star should be really hard, but fair.'],
    ['You can win by guessing', 'Guessing or clicking through gets you too far. Change the game mechanic so that you have to understand the topic to win. No picking from four answers.'],
    ['Something is broken on phones', 'Check the game for a phone 390 pixels wide, upright and sideways. Nothing may be cut off, buttons must be big enough for thumbs, and everything must work without a keyboard.'],
  ],
  topics: 'All levels and their games', wListText: 'Every level first runs the best game, the champion. Then two challengers join as a bonus and the children rate them all. Here you see the three best in each level. You may copy any game and make it better.', onlyFree: 'Only levels without a game', take: 'Build for this level',
  workbench: 'Your workbench', checkText: 'Open your HTML file and play a round. Make a mistake on purpose. The file stays on your device.', again: 'Start again', fresh: 'Like the very first time',
  noneError: 'The game did not report a mistake with an explanation. If you made one, the explanation is still missing. Otherwise play another round and make one on purpose.', autoT: 'Levelnado checks this', selfT: 'You check this', self: ['The first picture makes you want to play', 'I wanted to play another round', 'The second time I got into the game without the introduction', 'After a mistake I knew how to do it right', 'Guessing does not get you far', 'Someone else understood it without my help'], selfOk: 'Everything ticked. Your game is ready!',
  api: 'For pros: the interface', apiText: 'The starter file and the build brief already contain all of this. Look it up here. A game is one single HTML file, runs sealed off and talks to Levelnado only through these commands.',
  dice: [
    ['A fishing game', 'A race', 'A tower building game', 'A detective game', 'A pinball game', 'A cooking duel', 'A maze', 'A rescue mission', 'A smuggling game', 'A rhythm game', 'A chain reaction game', 'A wizard duel'],
    ['in a city under the sea', 'on a pirate ship in the clouds', 'inside a bubbling volcano', 'on a space station', 'in the jungle at night', 'in a factory full of robots', 'at a crazy funfair', 'in the eternal ice', 'in a dwarf mine', 'in a school for monsters', 'on the back of a giant', 'on a train that never stops'],
    ['A boss appears every five tasks.', 'Three correct solutions in a row ignite the turbo.', 'Your own world grows with every solution.', 'You collect parts for a gigantic vehicle.', 'It is getting dark and only correct solutions make light.', 'You compete against your last round.', 'Every star unlocks a new ability.', 'A cheeky sidekick comments on everything.', 'Every round ends with a huge finale.', 'Everything sways and you have to keep the balance.'],
  ],
  ageWho: { '4-6': '4 to 6 year olds', '7-9': '7 to 9 year olds', '10-12': '10 to 12 year olds', '13-16': '13 to 16 year olds', '17+': 'people aged 17 and older' },
  ageStyle: {
    '4-6': 'These children cannot read yet. Everything is shown and read aloud with speechSynthesis, including the introduction and the explanation of mistakes. Big colourful characters, big areas to tap, one thing at a time. No time pressure, no lives, no losing.',
    '7-9': 'A colourful adventure with a likeable character. Short simple sentences with familiar words that can also be read aloud (speechSynthesis). Little time pressure and many small successes.',
    '10-12': 'It should feel like a real video game, with pace and effects, nothing babyish.',
    '13-16': 'A cool game with a confident style that would be good even without the learning. No kiddie characters, no preachy tone. Harder tasks, tactics and a high score you want to beat.',
    '17+': 'A grown-up design with its own style and depth. Clear language between equals, demanding tasks with a real link to school, training, studies or everyday life.',
  },
  letter: (name, target, c, idea, info, age) => `Build a learning game for ${TEXTS.en.ageWho[age]} on the topic "${name}".${target ? `\nLearning goal: ${target}.` : '\nFirst decide on a clear learning goal that suits this age.'}
${idea ? `\nMy game idea: ${idea}\nTurn it into a game mechanic that really needs the learning goal. If something does not fit the topic, bend it until it does.\n` : ''}
To suit the age: ${TEXTS.en.ageStyle[age]}
It has to be so much fun that people choose to play another round.
${c ? `\nThe current game there is "${c.title}": ${c.short} Build something better with an idea of its own.\n` : ''}
Think about this before you write code:
- Which action in the game is the learning itself? Understanding the topic must make you play better.
- Which three misconceptions do children most often have about this topic? The game must address them when mistakes happen.

A good game meets all six points:

1. It looks epic
- A world of its own, designed with care, with foreground, background, light and movement. No grey boxes, no emojis as graphics.
- The start screen already shows this world.

2. It feels great
- Every input has an effect at once, with movement and sound. Successes are celebrated, streaks rewarded. The sound can be turned off.
- A round takes one to three minutes. Everyone manages the first tasks, then it slowly gets harder. Random tasks, so no two rounds are the same.
- When the game is over, two clearly visible buttons appear: "Play again" and "Back to the world". The second one calls Levelnado.exit().
- No harsh flashing. Less movement with prefers-reduced-motion.

3. It has a small introduction
- At most three short steps, right on the real game picture. The child does each step instead of reading long texts.
- The child sets the pace: no text disappears by itself, it only moves on after a tap. Movements that are shown are slow and can be paused. Clock and opponents stand still while the child reads.
- The "Skip" button is visible from the start.
- Afterwards the game uses Levelnado.save to remember that the introduction was seen. Next time it starts right away. A small button brings the introduction back at any time.

4. It helps with mistakes. This is the most important point.
- On every mistake the whole game pauses, including clock and opponents. Just "Wrong" or a text that disappears by itself is not enough.
- The game picture stays visible and shows the child's solution next to the correct one.
- With three short sentences: What did you do? Why is it wrong? How do you solve it step by step? They match exactly this task and this input.
- The tone is friendly, never mocking.
- It only goes on when the child presses a button. Then a similar task follows, so the child can try out what it just learned.
- When time runs out, the solution is explained in the same way.

5. You win by understanding
- The learning is part of the game mechanic. A quiz with four answers does not count as a game, and guessing does not get you far.
- All tasks, solutions and explanations are factually correct.

6. Everyone can play
- Runs on computers and phones (from 360 pixels wide, upright and sideways), with mouse, finger and keyboard. Text at least 16 pixels and easy to read.
- Languages: at least English, ideally several (e.g. German too). Keep all texts in one object per language. If the game does not know the requested language, it uses English.
- Nothing violent or scary, no ads, no links, no questions about names or data.

Technical rules:
- One single HTML file, 5 MB at most, everything embedded (images, sounds, fonts). Load nothing from the internet.
- In the <head>: <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:">
- Also in the <head>, so the game counts in the top lists. For model, enter yourself: the AI with its exact model name as far as you know it. Do not make anything up, the name of the AI is enough if in doubt. If creator is empty, ask me for my name. Leave everything else as it is:

${info}

- Cookies and localStorage are blocked. The game talks to the portal only through the Levelnado interface, version 1. Use this building block unchanged:

${LN.CODE}

- Call Levelnado.start(m => { ... }) at the start. m.lang is the language, m.data the last saved state or null, m.best the best score, m.stars the stars so far, m.avatar the child's character and m.pets their companions (0 to 3, the first one leads).
- Show the character and companions (called pets in the code) as they are: m.avatar.pictures and m.pets[i].pictures hold ready-made pictures as data URLs with a transparent background: idle (from the front), side, walk (a list of 4), jump, attack, hurt (all facing right) and cheer (from the front). All pictures of one figure have the same size, feet at the bottom centre. The character is 7:9, companions are square. Do not draw a main character of your own if the child's fits. m.avatar also has the colours skin, top, legs, accent.
- For each companion: id, name, element ('fire', 'water', 'leaf', 'wind', 'spark', 'star'), level (1 to 10), stage (1 to 3) and item (null, 'heart', 'shield', 'time' or 'power'). You decide whether and how companions take part: they can watch and cheer, help, be the main character the child controls, or face monsters, where right answers land hits and wrong ones take hits. A higher level may help but must never give away the solution. All three stars must be possible with a level 1 companion. If the child brings none, play without a companion or borrow Levelnado.lentPet.
- The file must also run on its own when opened directly in a browser. The building block then supplies a default character and a default companion and keeps the progress itself.
- Report Levelnado.intro('start') when the introduction begins and Levelnado.intro('done') or Levelnado.intro('skipped') at its end.
- Report Levelnado.mistake(what, why, how) on every mistake, with exactly the three sentences the child sees.
- Levelnado.result(score, stars) on every improvement, Levelnado.result(score, stars, true) at the end of every round. stars is 0 to 3: 1 = learning goal reached, 2 = strong, 3 = really hard.
- Levelnado.save(data) remembers your own state, at most 50,000 characters as JSON. Every call replaces the one before, so always save everything together. The portal remembers best score and stars itself.
- The game is under the MIT licence: others may copy and improve it. Say so in a comment at the top.

Finally go through all six points once more, play a round with a mistake in your head and improve whatever does not fit yet. Then give me the finished HTML file.`,
});
TEXTS.en.apiList.unshift(['<script type="application/json" id="levelnado-info">', 'In the <head> of your file: { "creator": "name", "github": "optional", "age": "10-12", "level": "maths-fractions", "model": "optional", "prompt": "optional" }. model is the AI with its exact model name, or "Real Human" if you built entirely without AI, and counts in the top list by AI. prompt is the game idea. creator has at most 40 characters, model 60, prompt 20,000. The top lists are made from this.']);
TEXTS.en.apiList.splice(4, 0, ["Levelnado.intro('start')", "When the introduction begins. At its end 'done' or, if it was skipped, 'skipped'. Your game uses save to remember that it was seen."], ['Levelnado.mistake(what, why, how)', 'On every mistake, with the three sentences the child sees. The workbench shows them in the log.']);
Object.assign(TEXTS.en.checks, { info: 'Says who built it', intro: 'Has an introduction', mistake: 'Explains mistakes: what, why and how', exit: '"Back to the world" button at the end (press it once)' });
TEXTS.en.error.step = "invalid: only 'start', 'done' and 'skipped' are allowed"; TEXTS.en.error.explanation = 'incomplete: what, why and how need one sentence each';

// Pets on the workbench and in the interface
Object.assign(TEXTS.de, { wPets: 'Begleiter zum Testen', wPetChoice: { mine: 'Meine Begleiter', none: 'Ohne Begleiter', one: 'Einer auf Level 1', three: 'Drei auf Level 10' } }); Object.assign(TEXTS.en, { wPets: 'Companions for testing', wPetChoice: { mine: 'My companions', none: 'No companion', one: 'One at level 1', three: 'Three at level 10' } });
TEXTS.de.apiList.push(['m.avatar.pictures, m.pets[0].pictures', 'Fertige Bilder von Spielfigur und Begleitern, so wie das Kind sie gestaltet hat: idle, side, walk (4 Bilder), jump, cheer, attack und hurt. Einfach als Bildquelle einsetzen, die Füße stehen unten in der Mitte.'], ['m.pets', 'Bis zu drei Begleiter, jeder mit id, name, element, level (1 bis 10), stage (1 bis 3) und item. Ob sie zuschauen, helfen, kämpfen oder selbst gespielt werden, entscheidet dein Spiel. Die Liste kann leer sein, dann leiht dir Levelnado.lentPet einen.'], ['Ohne Levelnado', 'Öffnet man die Datei direkt im Browser, liefert der Baustein eine Standard-Figur und einen Standard-Begleiter. Rekord, Sterne und Spielstand bleiben dann in diesem Browser.']);
TEXTS.en.apiList.push(['m.avatar.pictures, m.pets[0].pictures', 'Ready-made pictures of the character and companions, just as the child designed them: idle, side, walk (4 pictures), jump, cheer, attack and hurt. Use them as an image source, feet are at the bottom centre.'], ['m.pets', 'Up to three companions, each with id, name, element, level (1 to 10), stage (1 to 3) and item. Your game decides whether they watch, help, fight or are played themselves. The list can be empty, then Levelnado.lentPet lends you one.'], ['Without Levelnado', 'When the file is opened directly in a browser, the building block supplies a default character and a default companion. Best score, stars and saved state then stay in that browser.']);
