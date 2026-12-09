// Banco de Inglés B1 escrito para la plataforma. La primera opción es la correcta;
// la interfaz baraja el orden. t: i-gram (gramática y vocabulario) o i-read (comprensión).
const gram = [
  ['If I ___ more time, I would study every evening.', ['had', 'have', 'would have', 'will have'], 'Segundo condicional: if + pasado simple, would + infinitivo.'],
  ['She has lived in Zaragoza ___ 2019.', ['since', 'for', 'from', 'during'], '«Since» con un punto de partida; «for» con un periodo (for six years).'],
  ['By the time we arrived, the briefing ___.', ['had already started', 'has already started', 'already starts', 'was already start'], 'Pasado perfecto para una acción anterior a otra pasada.'],
  ['The bridge ___ by army engineers last year.', ['was built', 'built', 'has built', 'is building'], 'Pasiva en pasado: was/were + participio.'],
  ['You ___ wear a helmet on the shooting range. It is compulsory.', ['must', 'might', 'could', 'would'], '«Must» expresa obligación; «compulsory» lo confirma.'],
  ['I am not used to ___ up so early.', ['getting', 'get', 'got', 'have got'], '«Be used to» va seguido de -ing.'],
  ['This is the officer ___ trained our unit.', ['who', 'which', 'whose', 'whom'], 'Pronombre relativo de persona como sujeto: who.'],
  ['He asked me where ___.', ['I was going', 'was I going', 'am I going', 'I am go'], 'En estilo indirecto la pregunta pierde la inversión y retrocede un tiempo.'],
  ['There isn\'t ___ water left in the tank.', ['much', 'many', 'a few', 'few'], '«Water» es incontable: much en negativas.'],
  ['The new radio is ___ than the old one.', ['lighter', 'more light', 'lightest', 'the lighter'], 'Comparativo de adjetivo corto: -er + than.'],
  ['I look forward to ___ from you.', ['hearing', 'hear', 'heard', 'be hearing'], '«Look forward to» lleva -ing: «to» es preposición.'],
  ['We ___ the report when the alarm went off.', ['were writing', 'wrote', 'have written', 'are writing'], 'Pasado continuo interrumpido por un pasado simple.'],
  ['If it rains tomorrow, the exercise ___ cancelled.', ['will be', 'would be', 'is being', 'was'], 'Primer condicional: if + presente, will + infinitivo.'],
  ['She ___ to the academy three times this month.', ['has been', 'was', 'goes', 'had gone'], 'Presente perfecto con periodo no terminado (this month).'],
  ['The instructions were ___ confusing that nobody understood them.', ['so', 'such', 'too', 'very'], '«So» + adjetivo + that; «such» va con sustantivo.'],
  ['Neither the captain ___ the sergeant was available.', ['nor', 'or', 'and', 'but'], 'Correlativa: neither… nor.'],
  ['He suggested ___ a break.', ['taking', 'to take', 'take', 'took'], '«Suggest» va seguido de -ing (o de that + sujeto).'],
  ['I wish I ___ speak French.', ['could', 'can', 'will', 'should'], '«Wish» + pasado para deseos sobre el presente.'],
  ['The vehicle needs ___ before the mission.', ['checking', 'check', 'checked', 'to checking'], '«Need» + -ing tiene sentido pasivo: needs to be checked.'],
  ['You had better ___ now or you will miss the bus.', ['leave', 'to leave', 'leaving', 'left'], '«Had better» + infinitivo sin to.'],
  ['Choose the word closest in meaning to «accurate».', ['precise', 'quick', 'careful', 'expensive'], '«Accurate» significa exacto o preciso.'],
  ['Choose the opposite of «increase».', ['reduce', 'raise', 'extend', 'improve'], 'Lo contrario de aumentar es reducir.'],
  ['Please ___ the form and hand it in at reception.', ['fill in', 'fill up', 'fill on', 'fill at'], 'Phrasal verb: fill in a form, rellenar un formulario.'],
  ['The meeting has been ___ until next Monday.', ['put off', 'put on', 'put up', 'put out'], '«Put off» es aplazar.'],
  ['I can\'t ___ with this noise any longer.', ['put up', 'get up', 'make up', 'take up'], '«Put up with» es soportar.'],
  ['Which sentence is correct?', ['He doesn\'t like coffee.', 'He don\'t like coffee.', 'He not likes coffee.', 'He doesn\'t likes coffee.'], 'Tercera persona en negativa: doesn\'t + infinitivo sin -s.'],
  ['How ___ does the course last? Six weeks.', ['long', 'much', 'many', 'far'], 'Duración: how long.'],
  ['It\'s the ___ exam I have ever taken.', ['hardest', 'harder', 'most hard', 'more hard'], 'Superlativo con presente perfecto y «ever».'],
  ['We were tired, ___ we kept walking.', ['but', 'so', 'because', 'unless'], 'Contraste: but.'],
  ['The engineer, ___ car was damaged, took a taxi.', ['whose', 'who', 'which', 'that'], 'Posesión en relativo: whose.'],
  ['You ___ have seen him yesterday: he was in London.', ['can\'t', 'mustn\'t', 'shouldn\'t', 'needn\'t'], 'Deducción negativa en pasado: can\'t have + participio.'],
  ['A person who designs bridges and roads is a civil ___.', ['engineer', 'engine', 'engineering', 'mechanic'], 'Civil engineer: ingeniero de caminos.'],
  ['Turn ___ the lights when you leave the room.', ['off', 'out of', 'down to', 'away'], 'Turn off: apagar.'],
  ['She is interested ___ robotics.', ['in', 'on', 'at', 'for'], 'Interested in.'],
  ['I haven\'t finished the report ___.', ['yet', 'already', 'still', 'just'], '«Yet» al final en negativas e interrogativas.']
];

const read = [
  ['«Applicants must submit their documents before 15 May. Late applications will not be accepted.» What happens to an application sent on 20 May?', ['It will be rejected.', 'It will be accepted.', 'It will be reviewed later.', 'It must be sent again by post.'], 'Late applications will not be accepted: la solicitud fuera de plazo se rechaza.'],
  ['«The canteen opens at 07:00 on weekdays and at 08:30 at weekends.» When can you have breakfast at 07:30?', ['From Monday to Friday', 'Only on Saturday', 'Every day', 'Only on Sunday'], 'A las 07:30 solo está abierta de lunes a viernes (weekdays).'],
  ['«Due to strong winds, today\'s parachute training has been postponed.» What does the notice say?', ['The training will happen another day.', 'The training has been cancelled for ever.', 'The training will be indoors.', 'The training starts earlier.'], '«Postponed» significa aplazado, no cancelado.'],
  ['«Visitors are kindly requested to show their ID at the gate.» Visitors should…', ['identify themselves at the entrance.', 'leave their ID at home.', 'wait outside the gate.', 'ask for a visitor badge online.'], 'Mostrar la identificación en la puerta.'],
  ['«Laptops may be used in the library, but phones must be switched to silent.» Which is true?', ['You can work with a laptop there.', 'Phones are not allowed.', 'Laptops are forbidden.', 'You must switch off your laptop.'], 'Se permiten portátiles; los teléfonos en silencio, no prohibidos.'],
  ['Email: «Hi Ana, I can\'t make it to Friday\'s study group. Could we move it to Saturday morning? Luis» Why is Luis writing?', ['To change the day of a meeting', 'To cancel the study group for ever', 'To invite Ana to a party', 'To ask for Ana\'s notes'], 'Propone pasar la reunión del viernes al sábado.'],
  ['«This medicine may cause drowsiness. Do not drive after taking it.» The medicine can make you…', ['sleepy', 'hungry', 'nervous', 'stronger'], '«Drowsiness» es somnolencia.'],
  ['«The museum is free for students under 26 with a valid card.» A 24-year-old student with a card pays…', ['nothing', 'half price', 'the full price', 'a small fee'], 'Gratis para estudiantes menores de 26 con carné.'],
  ['«Water consumption has dropped by 20% since the new taps were installed.» The new taps…', ['help to save water', 'use more water', 'are more expensive', 'broke last week'], 'El consumo ha bajado un 20 %.'],
  ['«Trains to Madrid leave every half hour from platform 3.» How many trains leave in two hours?', ['Four', 'Two', 'Three', 'Six'], 'Cada media hora: 2 h × 2 = 4 trenes.'],
  ['«Although the test was difficult, most candidates passed.» Which is true?', ['Many people passed a hard test.', 'The test was easy.', 'Most candidates failed.', 'Nobody took the test.'], '«Although» introduce contraste: era difícil pero la mayoría aprobó.'],
  ['«Please keep this door closed at all times. Fire exit.» The door…', ['should never be left open', 'must be locked with a key', 'is only for staff', 'is out of order'], 'Debe permanecer cerrada siempre.'],
  ['«Course fee: 300 €. A 10% discount applies if you pay before 1 March.» How much do you pay on 20 February?', ['270 €', '300 €', '290 €', '30 €'], '300 − 10 % = 270 €.'],
  ['«The lecture, originally scheduled for Room 5, will now take place in the main hall.» What has changed?', ['The place', 'The time', 'The speaker', 'The topic'], 'Solo cambia el lugar: de la sala 5 al salón principal.'],
  ['«Candidates are not allowed to use dictionaries or electronic devices during the exam.» During the exam you can\'t use…', ['a dictionary', 'a pen', 'your own paper', 'your ID card'], 'Diccionarios y aparatos electrónicos prohibidos.']
];

const toQ = t => ([q, o, s], i) => ({id: `I${t === 'i-gram' ? 'g' : 'r'}${i}`, t, q, o, s});
export const INGLES = [...gram.map(toQ('i-gram')), ...read.map(toQ('i-read'))];
