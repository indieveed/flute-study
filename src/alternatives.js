// Selected concert-flute alternatives from the Woodwind Fingering Guide.
// Each combination is a complete set of contacts, including its thumb and foot key.
const byPitch = {};
function add(pitches, pattern, [label, tip], [deLabel, deTip], [itLabel, itTip], [ruLabel, ruTip]) {
  const fingering = {
    label, tip, keys: pattern.split(' '),
    de: { label: deLabel, tip: deTip }, it: { label: itLabel, tip: itTip }, ru: { label: ruLabel, tip: ruTip }
  };
  for (const pitch of pitches.split(' ')) (byPitch[pitch] ??= []).push(fingering);
}

add('F♯4 F♯5', 'thumb l1 l2 l3 r2 eb',
  ['Middle-finger F♯', 'Use the right middle finger for a quick slur between E and F♯.'],
  ['Fis mit Mittelfinger', 'Für schnelle Bindungen zwischen E und Fis den rechten Mittelfinger verwenden.'],
  ['Fa♯ con il medio', 'Usa il medio destro per legare rapidamente Mi e Fa♯.'],
  ['Фа♯ средним пальцем', 'Для быстрого легато между ми и фа♯ возьмите фа♯ средним пальцем правой руки.']);
add('A4', 'thumb l1 l2 r1 r2 r3',
  ['Slur with D', 'Keep the right-hand D fingering in place for a quick slur. This A tends to sound flat.'],
  ['Bindung mit D', 'Die rechte Hand bleibt beim Wechsel in der D-Griffposition. Dieses A klingt oft etwas zu tief.'],
  ['Legato con Re', 'Per legare La e Re, mantieni la mano destra nella posizione del Re. Il La tende a calare.'],
  ['Легато с ре', 'Для быстрого перехода оставьте правую руку в положении для ре. При такой аппликатуре ля может звучать низковато.']);
add('A4', 'thumb l1 l2 r1 eb',
  ['Slur with F', 'Leave the right index down as you move between F and A.'],
  ['Bindung mit F', 'Beim Wechsel zwischen F und A den rechten Zeigefinger liegen lassen.'],
  ['Legato con Fa', 'Tieni abbassato l’indice destro nel passaggio tra Fa e La.'],
  ['Легато с фа', 'При переходе между фа и ля держите указательный палец правой руки нажатым.']);
add('A♯4 A♯5', 'thumbBb l1 eb',
  ['Thumb B♭', 'Use the B♭ side of the left thumb key and lift the right index. This suits passages without B natural.'],
  ['B-Daumengriff', 'Die B-Daumenklappe drücken und den rechten Zeigefinger heben. Das eignet sich für Passagen ohne H.'],
  ['Si♭ col pollice', 'Premi la chiave del Si♭ con il pollice sinistro e solleva l’indice destro. È utile nei passaggi senza Si naturale.'],
  ['Си♭ большим пальцем', 'Нажмите клапан си♭ большим пальцем левой руки и поднимите указательный палец правой. Подходит для пассажей без си-бекара.']);
add('A♯4 A♯5', 'thumb l1 leverBb eb',
  ['B♭ lever', 'Press the small B♭ lever with the right index to alternate quickly with B natural.'],
  ['B-Hebel', 'Für schnelle Wechsel mit H den kleinen B-Hebel mit dem rechten Zeigefinger drücken.'],
  ['Leva del Si♭', 'Premi la leva del Si♭ con l’indice destro per alternare rapidamente Si♭ e Si naturale.'],
  ['Рычаг си♭', 'Для быстрого чередования си♭ и си-бекара нажимайте малый рычаг си♭ указательным пальцем правой руки.']);
add('B4', 'thumb l1 r3 eb',
  ['Slur with F♯', 'Keep the right ring finger down when moving to or from F♯.'],
  ['Bindung mit Fis', 'Beim Wechsel zwischen H und Fis den rechten Ringfinger liegen lassen.'],
  ['Legato con Fa♯', 'Tieni abbassato l’anulare destro nel passaggio tra Si e Fa♯.'],
  ['Легато с фа♯', 'При переходе между си и фа♯ оставьте безымянный палец правой руки на клапане.']);
add('C5', 'l1 r1 r2 r3',
  ['Slur with D', 'Leave the three main right-hand keys down for a quick change to D.'],
  ['Bindung mit D', 'Für einen schnellen Wechsel zum D die drei Hauptklappen der rechten Hand gedrückt halten.'],
  ['Legato con Re', 'Tieni premute le tre chiavi principali della mano destra per passare rapidamente al Re.'],
  ['Легато с ре', 'Для быстрого перехода к ре держите нажатыми три основных клапана правой руки.']);
add('C♯5', 'r1 r2 eb',
  ['Slur with E', 'Keep the right index and middle fingers down as you slur between C♯ and E.'],
  ['Bindung mit E', 'Bei der Bindung zwischen Cis und E den rechten Zeige- und Mittelfinger liegen lassen.'],
  ['Legato con Mi', 'Tieni abbassati indice e medio della mano destra per legare Do♯ e Mi.'],
  ['Легато с ми', 'При переходе легато между до♯ и ми держите нажатыми указательный и средний пальцы правой руки.']);
add('D5', 'thumb l1 l2 l3 r1 r2 r3',
  ['D4 harmonic', 'Finger low D and direct the air stream into the next register.'],
  ['Oberton von d′', 'Das tiefe D greifen und in die nächste Oktave überblasen.'],
  ['Armonico di Re4', 'Usa la diteggiatura del Re grave e aumenta la velocità del soffio per ottenere il Re dell’ottava superiore.'],
  ['Обертон от ре4', 'Возьмите нижнее ре и передуйте его на октаву вверх.']);
add('E5', 'thumb l1 l2 l3 r1 r2 trillDs eb',
  ['D♯ trill vent', 'Add the D♯ trill key with the right ring finger to help the note speak cleanly.'],
  ['Dis-Trillerklappe', 'Die Dis-Trillerklappe zusätzlich mit dem rechten Ringfinger drücken, damit das E leichter anspricht.'],
  ['Trillo del Re♯', 'Aggiungi la chiave del trillo del Re♯ con l’anulare destro per facilitare l’attacco del Mi.'],
  ['Трельный клапан ре♯', 'Дополнительно нажмите трельный клапан ре♯ безымянным пальцем правой руки, чтобы ми прозвучало чётче.']);
add('G5', 'thumb l1 l2 l3 r1 r2 r3 lowc',
  ['Low C harmonic', 'Use the low C fingering and overblow to G.'],
  ['Oberton von c′', 'Das tiefe C greifen und zum G überblasen.'],
  ['Armonico di Do4', 'Usa la diteggiatura del Do grave e aumenta la velocità del soffio fino a ottenere il Sol.'],
  ['Обертон от до4', 'Возьмите нижнее до и передуйте его до ноты соль.']);
add('G♯5', 'thumb l1 l2 l3 gsharp r1 r2 r3 csharp',
  ['Quiet harmonic', 'Use this low C♯-based fingering for a soft G♯. Keep the left little finger on G♯.'],
  ['Leiser Oberton', 'Für ein leises Gis vom tiefen Cis-Griff ausgehen. Der linke kleine Finger bleibt auf dem Gis-Hebel.'],
  ['Armonico in piano', 'Per un Sol♯ in piano, parti dalla diteggiatura del Do♯ grave. Tieni il mignolo sinistro sulla leva del Sol♯.'],
  ['Тихий обертон', 'Для тихого соль♯ используйте эту аппликатуру на основе нижнего до♯. Оставьте мизинец левой руки на рычаге соль♯.']);
add('A5', 'thumb l1 l2 r1 r2 r3',
  ['Slur with D5', 'Keep the right-hand D shape for the slur and aim the air stream at A.'],
  ['Bindung mit d″', 'Beim Binden rechts den D-Griff beibehalten und den Luftstrom auf das A ausrichten.'],
  ['Legato con Re5', 'Per legare Re e La, mantieni la mano destra nella posizione del Re e orienta il soffio per ottenere il La.'],
  ['Легато с ре5', 'При переходе легато оставьте правую руку в положении для ре и направьте струю воздуха так, чтобы прозвучало ля.']);
add('B5', 'thumb l1 l3 r1 r2 eb',
  ['Soft harmonic', 'Try this E-based fingering for a quiet entrance on B.'],
  ['Leiser Einsatz', 'Für einen leisen Einsatz auf H diesen vom E abgeleiteten Griff ausprobieren.'],
  ['Attacco in piano', 'Per attaccare il Si in piano, prova questa diteggiatura derivata dal Mi.'],
  ['Тихое вступление', 'Чтобы тихо вступить на си, попробуйте эту аппликатуру на основе ми.']);
add('C6', 'thumb l1 l2 l3 r1 eb',
  ['F4 harmonic', 'Overblow the low F fingering to reach C.'],
  ['Oberton von f′', 'Das tiefe F greifen und zum C überblasen.'],
  ['Armonico di Fa4', 'Usa la diteggiatura del Fa grave e aumenta la velocità del soffio fino a ottenere il Do.'],
  ['Обертон от фа4', 'Возьмите нижнее фа и передуйте его до ноты до.']);
add('C♯6', 'r1 r2 r3',
  ['Lower the pitch', 'Press all three main right-hand keys and lift the little finger if the standard C♯ sounds sharp.'],
  ['Ton tiefer stimmen', 'Klingt Cis mit dem Standardgriff zu hoch, rechts alle drei Hauptklappen drücken und den kleinen Finger heben.'],
  ['Abbassa il Do♯', 'Se il Do♯ con la diteggiatura standard è crescente, premi le tre chiavi principali della mano destra e solleva il mignolo.'],
  ['Понижение тона', 'Если до♯ с основной аппликатурой звучит высоко, нажмите три основных клапана правой руки и поднимите мизинец.']);
add('D6', 'thumb l1 l2 l3 eb',
  ['G4 harmonic', 'Finger low G and overblow to D.'],
  ['Oberton von g′', 'Das tiefe G greifen und zum D überblasen.'],
  ['Armonico di Sol4', 'Usa la diteggiatura del Sol grave e aumenta la velocità del soffio fino a ottenere il Re.'],
  ['Обертон от соль4', 'Возьмите нижнее соль и передуйте его до ноты ре.']);
add('D♯6', 'thumb l2 l3 gsharp eb',
  ['Slur from D6', 'Add the left little finger to the standard high D shape. Check the pitch, which tends to fall.'],
  ['Bindung von d‴', 'Zum Griff für das hohe D den linken kleinen Finger hinzunehmen. Auf die Intonation achten: Der Ton wird oft zu tief.'],
  ['Legato da Re6', 'Alla diteggiatura del Re acuto aggiungi il mignolo sinistro. Controlla l’intonazione: la nota tende a calare.'],
  ['Легато от ре6', 'К обычной аппликатуре верхнего ре добавьте мизинец левой руки. Следите за высотой звука: нота может звучать низковато.']);
add('E6', 'thumb l1 l2 r1 r2',
  ['Firm attack', 'Release the E♭ key for a firm entrance. Listen for a flatter pitch.'],
  ['Deutlicher Ansatz', 'Für einen deutlichen Einsatz die Es-Klappe loslassen. Der Ton kann dadurch tiefer werden.'],
  ['Attacco deciso', 'Rilascia la chiave del Mi♭ per un attacco deciso. La nota può risultare calante.'],
  ['Чёткая атака', 'Для чёткой атаки отпустите клапан ми♭. Следите за интонацией: звук может стать ниже.']);
add('F6', 'thumb l1 l3 r1 r3 eb',
  ['Lower the pitch', 'Add the right ring finger to lower a sharp F.'],
  ['Ton tiefer stimmen', 'Klingt das F zu hoch, zusätzlich den rechten Ringfinger aufsetzen.'],
  ['Abbassa il Fa', 'Se il Fa è crescente, aggiungi l’anulare destro per abbassarlo.'],
  ['Понижение тона', 'Если фа звучит высоко, дополнительно нажмите клапан безымянным пальцем правой руки.']);
add('F♯6', 'thumb l1 l3 r2 eb',
  ['Slur with E6', 'Use the right middle finger for the F♯ and keep the thumb on B natural.'],
  ['Bindung mit e‴', 'Das Fis mit dem rechten Mittelfinger greifen. Der Daumen bleibt auf der H-Daumenklappe.'],
  ['Legato con Mi6', 'Per il Fa♯ usa il medio destro e tieni il pollice sulla chiave del Si naturale.'],
  ['Легато с ми6', 'Возьмите фа♯ средним пальцем правой руки, оставив большой палец левой на клапане си-бекара.']);
add('G6', 'l1 eb',
  ['C5 harmonic', 'Overblow the middle C fingering to reach G. Watch for a flat pitch.'],
  ['Oberton von c″', 'Das mittlere C greifen und zum G überblasen. Darauf achten, dass das G nicht zu tief klingt.'],
  ['Armonico di Do5', 'Usa la diteggiatura del Do5 e aumenta la velocità del soffio fino a ottenere il Sol. Fai attenzione a non calare.'],
  ['Обертон от до5', 'Возьмите до5 и передуйте его до ноты соль. Следите, чтобы соль не звучало слишком низко.']);
add('G♯6', 'l2 l3 gsharp r2 r3 eb',
  ['Loud passage', 'Add the right middle and ring fingers to lower the pitch when playing loudly.'],
  ['Laute Passage', 'Beim lauten Spiel zusätzlich den rechten Mittel- und Ringfinger aufsetzen, um den Ton zu senken.'],
  ['Passaggi in forte', 'Quando suoni forte, aggiungi medio e anulare della mano destra per abbassare l’intonazione.'],
  ['Пассаж на форте', 'При игре на форте добавьте средний и безымянный пальцы правой руки, чтобы понизить звук.']);
add('A6', 'thumb l2 r1 r3 csharp',
  ['Slur to F or F♯', 'Use the low C♯ lever and the right ring finger for the change.'],
  ['Bindung zu F oder Fis', 'Für den Wechsel den Hebel für das tiefe Cis und den rechten Ringfinger verwenden.'],
  ['Legato a Fa o Fa♯', 'Per questo passaggio usa la leva del Do♯ grave e l’anulare destro.'],
  ['Легато к фа или фа♯', 'При переходе нажмите рычаг нижнего до♯ и клапан под безымянным пальцем правой руки.']);
add('A♯6', 'thumb l1 r1 trillD',
  ['Slur with F or A', 'Add the left index finger to the usual D-trill fingering.'],
  ['Bindung mit F oder A', 'Zum üblichen Griff mit der D-Trillerklappe den linken Zeigefinger hinzunehmen.'],
  ['Legato con Fa o La', 'Alla consueta diteggiatura con la chiave del trillo del Re aggiungi l’indice sinistro.'],
  ['Легато с фа или ля', 'Возьмите обычную аппликатуру с трельным клапаном ре и дополнительно нажмите клапан указательным пальцем левой руки.']);
add('B6', 'thumb r1 trillD trillDs',
  ['Lower the pitch', 'Use both trill keys with the right index on its main key. Check the resulting pitch.'],
  ['Ton tiefer stimmen', 'Beide Trillerklappen drücken. Der rechte Zeigefinger bleibt auf seiner Hauptklappe. Die Tonhöhe prüfen.'],
  ['Abbassa il Si', 'Usa entrambe le chiavi dei trilli e tieni l’indice destro sulla sua chiave principale. Controlla l’intonazione.'],
  ['Понижение тона', 'Нажмите оба трельных клапана, оставив указательный палец правой руки на основном клапане. Проверьте высоту звука.']);
add('C7', 'l1 l2 l3 gsharp r1 r3',
  ['Extra support', 'Keep the right ring finger down to help balance the flute.'],
  ['Mehr Halt', 'Den rechten Ringfinger aufgesetzt lassen, um die Flöte zu stabilisieren.'],
  ['Più sostegno', 'Tieni abbassato l’anulare destro per sostenere meglio il flauto.'],
  ['Дополнительная опора', 'Оставьте безымянный палец правой руки на клапане, чтобы устойчивее держать флейту.']);
add('C7', 'thumb l1 l2 l3 gsharp r1',
  ['Add B thumb', 'The B thumb key can improve the pitch, though the tone may feel less open.'],
  ['Daumen auf H', 'Die H-Daumenklappe kann die Intonation verbessern. Der Klang kann dabei etwas gedeckter werden.'],
  ['Pollice sul Si', 'Premere la chiave del Si col pollice può migliorare l’intonazione, anche se il timbro può risultare meno aperto.'],
  ['Большой палец на си', 'Клапан си под большим пальцем помогает уточнить интонацию, хотя тембр может стать более приглушённым.']);

export function fingeringsFor(title, keys) {
  const options = [{ label: 'Standard', keys, tip: '', de: { label: 'Standardgriff', tip: '' }, it: { label: 'Standard', tip: '' }, ru: { label: 'Основная', tip: '' } }, ...(byPitch[title] ?? [])];
  // The guide's T symbol permits either thumb key where another finger already
  // closes the B-flat pad. Keep the dedicated thumb-only B-flat shape above.
  if (!title.startsWith('A♯') && keys.includes('thumb') && (keys.includes('l2') || keys.includes('r1'))) {
    options.push({ label: 'B♭ thumb position', tip: 'You can leave your thumb on B♭ through this note in a B♭ passage.',
      de: { label: 'Daumen auf B', tip: 'In einer Passage mit B kann der Daumen bei diesem Ton auf der B-Daumenklappe bleiben.' },
      it: { label: 'Pollice sul Si♭', tip: 'Nei passaggi con il Si♭ puoi lasciare il pollice sulla chiave del Si♭ anche per questa nota.' },
      ru: { label: 'Большой палец на си♭', tip: 'В пассаже с си♭ при игре этой ноты можно оставить большой палец на клапане си♭.' },
      keys: keys.map(key => key === 'thumb' ? 'thumbBb' : key) });
  }
  return options;
}
