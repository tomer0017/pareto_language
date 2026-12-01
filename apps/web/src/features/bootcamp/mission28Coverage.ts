import type { CoverageLang } from './mission01Coverage.js';

/**
 * Mission 28 — No Subtitles: COVERAGE OF A PERFORMANCE. Nothing here is TAUGHT (there is no such class): every chunk is
 *   - prior-answer      VERIFIED PRIOR — answer-driving: the part of the other person's line that decides the answer;
 *   - prior-production  VERIFIED PRIOR — learner production: a line the learner may say (a sentence of Missions 01–27);
 *   - wrapper           CONTEXTUAL WRAPPER: the rest of an answer-driving line — the answer never depends on it (one is
 *                       new: "how many people");
 *   - context           CONTEXT ONLY: the line a scene ends on — heard, never answered, never tested;
 *   - transfer          TRANSFER ONLY: a Quick Mix rewording — verified-prior words in a new combination, never learned.
 * The class is the brief's; `mission28.test.ts` computes each one from the plan and `learnedBefore(lang, 28)` and compares.
 * Not registered in `MISSION_CONCEPTS`: a performance adds nothing to what later missions may assume.
 */
export type M28Class = 'prior-answer' | 'prior-production' | 'wrapper' | 'context' | 'transfer';
export interface M28Concept { id: string; chunk: Record<CoverageLang, string>; cls: M28Class }

const c = (id: string, cls: M28Class, en: string, fr: string, es: string): M28Concept => ({ id, cls, chunk: { en, fr, es } });

export const M28_CONCEPTS: readonly M28Concept[] = [
  // 🚉 answer-driving
  c('where-to', 'prior-answer', 'Where to', 'Où allez-vous', 'A dónde va'),
  c('single-or-return', 'prior-answer', 'Single or return', 'Aller simple ou aller-retour', 'Solo ida o ida y vuelta'),
  c('cash-or-card', 'prior-answer', 'Cash or card', 'Espèces ou carte', 'Efectivo o tarjeta'),
  c('platform-two', 'prior-answer', 'Platform two', 'Quai numéro deux', 'Andén número dos'),
  // 🍽️ answer-driving
  c('table-for', 'prior-answer', 'a table for', 'une table pour', 'una mesa para'),
  c('anything-to-drink', 'prior-answer', 'Anything to drink', 'Quelque chose à boire', 'Algo de beber'),
  c('ready-to-order', 'prior-answer', 'ready to order', 'prêts à commander', 'listos para pedir'),
  c('everything-okay', 'prior-answer', 'Is everything okay', 'Tout va bien', 'Va todo bien'),
  // 🌇 answer-driving
  c('beautiful-view', 'prior-answer', 'Beautiful view', 'Belle vue', 'Bonita vista'),
  c('first-time-q', 'prior-answer', 'your first time here', 'votre première fois ici', 'su primera vez aquí'),
  c('old-town', 'prior-answer', 'the old town', 'la vieille ville', 'el casco antiguo'),
  c('try-mama-rosa', 'prior-answer', "try 'Mama Rosa'", 'essayez', 'pruebe'),
  // the learner's lines (every one a sentence of Missions 01–27)
  c('one-ticket', 'prior-production', 'One ticket to the centre, please.', 'Un billet pour le centre, s’il vous plaît.', 'Un billete para el centro, por favor.'),
  c('single', 'prior-production', 'Single, please.', 'Aller simple, s’il vous plaît.', 'Solo ida, por favor.'),
  c('by-card', 'prior-production', 'By card, please.', 'Par carte, s’il vous plaît.', 'Con tarjeta, por favor.'),
  c('does-stop', 'prior-production', 'Does this stop at the museum?', 'Ça s’arrête au musée ?', '¿Para en el museo?'),
  c('table-two', 'prior-production', 'A table for two, please.', 'Une table pour deux, s’il vous plaît.', 'Una mesa para dos, por favor.'),
  c('water', 'prior-production', 'A bottle of water, please.', 'Une bouteille d’eau, s’il vous plaît.', 'Una botella de agua, por favor.'),
  // Never taught as one line: "I'll have" (Mission 14) + "the pasta" (Mission 22) — every word verified prior.
  c('ill-have-pasta', 'prior-production', "I'll have the pasta, please.", 'Je vais prendre les pâtes, s’il vous plaît.', 'Voy a tomar la pasta, por favor.'),
  c('delicious-bill', 'prior-production', 'Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.'),
  c('beautiful-place', 'prior-production', 'This place is beautiful.', 'Cet endroit est magnifique.', 'Este lugar es precioso.'),
  c('first-time', 'prior-production', "Yes, it's my first time here.", 'Oui, c’est ma première fois ici.', 'Sí, es mi primera vez aquí.'),
  c('recommend-place', 'prior-production', 'Can you recommend a place?', 'Vous pouvez recommander un endroit ?', '¿Me puede recomendar un sitio?'),
  c('nice-talking', 'prior-production', 'Thank you! It was nice talking to you.', 'Merci ! C’était sympa de discuter avec vous.', '¡Gracias! Ha sido un placer hablar con usted.'),
  // offered only as lines that do not fit
  c('which-platform', 'prior-production', 'Which platform?', 'Quel quai ?', '¿Qué andén?'),
  c('the-bill', 'prior-production', 'The bill, please.', 'L’addition, s’il vous plaît.', 'La cuenta, por favor.'),
  c('delicious', 'prior-production', 'That was delicious!', 'C’était délicieux !', '¡Estaba delicioso!'),
  // contextual wrappers — around an answer-driving core, never needed for the answer
  c('hello', 'wrapper', 'Hello', 'Bonjour', 'Hola'),
  c('three-euros', 'wrapper', "That's three euros", 'Ça fait trois euros', 'Son tres euros'),
  c('every-ten-minutes', 'wrapper', 'It leaves every ten minutes', 'Ça part toutes les dix minutes', 'Sale cada diez minutos'),
  c('good-evening', 'wrapper', 'Good evening', 'Bonsoir', 'Buenas noches'),
  c('how-many-people', 'wrapper', 'how many people', 'combien de personnes', 'cuántas personas'),
  c('follow-me-menus', 'wrapper', 'Perfect, follow me. Here are your menus', 'Parfait, suivez-moi. Voici vos menus', 'Perfecto, sígame. Aquí tienen las cartas'),
  c('isnt-it', 'wrapper', "isn't it", 'n’est-ce pas', 'verdad'),
  c('it-really-is', 'wrapper', 'It really is', 'C’est vrai', 'Es verdad'),
  c('welcome', 'wrapper', 'Welcome', 'Bienvenue', 'Bienvenido'),
  c('is-beautiful', 'wrapper', 'is beautiful', 'est magnifique', 'es precioso'),
  c('of-course', 'wrapper', 'Of course', 'Bien sûr', 'Claro'),
  c('very-good', 'wrapper', "It's very good", 'C’est très bon', 'Es muy bueno'),
  // context only — the lines the scenes end on
  c('three-stops', 'context', "it's three stops", 'c’est à trois arrêts', 'son tres paradas'),
  c('tell-you-when', 'context', "I'll tell you when", 'Je vous dirai quand', 'Le aviso cuándo'),
  c('glad-you-enjoyed', 'context', 'So glad you enjoyed it', 'Ravi que ça vous ait plu', 'Me alegro de que les gustara'),
  c('lovely-evening', 'context', 'have a lovely evening', 'passez une bonne soirée', 'que pasen buena noche'),
  c('you-too', 'context', 'You too', 'Vous aussi', 'Igualmente'),
  c('enjoy-the-rest', 'context', 'Enjoy the rest of your trip', 'Profitez bien du reste de votre voyage', 'Que disfrute del resto del viaje'),
  // transfer only — the Quick Mix rewordings
  c('ten-euros', 'transfer', "That's ten euros", 'Ça fait dix euros', 'Son diez euros'),
  c('card-or-cash', 'transfer', 'Card or cash', 'Carte ou espèces', 'Tarjeta o efectivo'),
  c('and-to-drink', 'transfer', 'And to drink', 'Et à boire', 'Y para beber'),
  c('first-time-short', 'transfer', 'Hi! First time here', 'Bonjour ! Première fois ici', '¡Hola! ¿Primera vez aquí'),
  c('okay-with-pasta', 'transfer', 'Is everything okay with the pasta', 'Tout va bien avec les pâtes', 'Todo bien con la pasta'),
];

export const M28_CLASS: Readonly<Record<string, M28Class>> = Object.fromEntries(M28_CONCEPTS.map((x) => [x.id, x.cls]));
