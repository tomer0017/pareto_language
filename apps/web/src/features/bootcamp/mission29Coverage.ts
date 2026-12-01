import type { CoverageLang } from './mission01Coverage.js';

/**
 * Mission 29 — Dress Rehearsal: COVERAGE OF A REHEARSAL. Nothing here is TAUGHT (there is no such class): every chunk is
 *   - prior-production  VERIFIED PRIOR — learner production: a line the learner says, learned whole (Missions 01–28);
 *   - prior-answer      VERIFIED PRIOR — answer-driving NPC: the part of the other person's line that decides the answer;
 *   - transferable      TRANSFERABLE PRIOR: a learner line never learned as one line, every word and part verified
 *                       ("I'll have" + "the pasta"; "Stop here, please." + "Keep the change."; "No problem" + "thank you");
 *   - wrapper           CONTEXTUAL WRAPPER: the rest of an answer-driving line — never what the answer depends on;
 *   - context           CONTEXT ONLY: the line a moment ends on — heard and read, never answered.
 * `mission29.test.ts` computes each class from the plan and `learnedBefore(lang, 29)` and compares. Not registered in
 * `MISSION_CONCEPTS`: a rehearsal adds nothing to what Mission 30 may assume.
 */
export type M29Class = 'prior-production' | 'prior-answer' | 'transferable' | 'wrapper' | 'context';
export interface M29Concept { id: string; chunk: Record<CoverageLang, string>; cls: M29Class }

const c = (id: string, cls: M29Class, en: string, fr: string, es: string): M29Concept => ({ id, cls, chunk: { en, fr, es } });

export const M29_CONCEPTS: readonly M29Concept[] = [
  // what the other person asks — the part that decides the answer
  c('where-to', 'prior-answer', 'Where to', 'Où allez-vous', 'A dónde va'),
  c('first-time-q', 'prior-answer', 'First time', 'votre première fois', 'su primera vez'),
  c('is-here-okay', 'prior-answer', 'Is here okay', 'Ici, ça va', 'Aquí está bien'),
  c('table-for', 'prior-answer', 'a table for', 'une table pour', 'una mesa para'),
  c('ready-to-order', 'prior-answer', 'ready to order', 'prêts à commander', 'listos para pedir'),
  c('anything-to-drink', 'prior-answer', 'Anything to drink', 'Quelque chose à boire', 'Algo de beber'),
  c('anything-else', 'prior-answer', 'Anything else', 'Autre chose', 'Algo más'),
  c('one-steak', 'prior-answer', 'one steak', 'un steak', 'un filete'),
  c('what-did-you-order', 'prior-answer', 'What did you order', 'Qu’avez-vous commandé', 'Qué pidió'),
  c('bring-the-right-one', 'prior-answer', "I'll bring the right one", 'je vous apporte le bon', 'le traigo el correcto'),
  c('everything-okay', 'prior-answer', 'Is everything okay', 'Tout va bien', 'Va todo bien'),
  c('cash-or-card', 'prior-answer', 'Cash or card', 'Espèces ou carte', 'Efectivo o tarjeta'),
  c('receipt', 'prior-answer', 'Would you like the receipt', 'Vous voulez le ticket', 'Quiere el recibo'),
  // what the learner says — learned whole
  c('to-address', 'prior-production', 'To this address, please.', 'À cette adresse, s’il vous plaît.', 'A esta dirección, por favor.'),
  c('first-time', 'prior-production', "Yes, it's my first time here.", 'Oui, c’est ma première fois ici.', 'Sí, es mi primera vez aquí.'),
  c('table-two', 'prior-production', 'A table for two, please.', 'Une table pour deux, s’il vous plaît.', 'Una mesa para dos, por favor.'),
  c('water', 'prior-production', 'A bottle of water, please.', 'Une bouteille d’eau, s’il vous plaît.', 'Una botella de agua, por favor.'),
  c('thats-all', 'prior-production', "That's all, thanks.", 'C’est tout, merci.', 'Eso es todo, gracias.'),
  c('not-ordered', 'prior-production', "This isn't what I ordered.", 'Ce n’est pas ce que j’ai commandé.', 'Esto no es lo que pedí.'),
  c('i-ordered', 'prior-production', 'I ordered the pasta.', 'J’ai commandé les pâtes.', 'Pedí la pasta.'),
  c('delicious-bill', 'prior-production', 'Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.'),
  c('by-card', 'prior-production', 'By card, please.', 'Par carte, s’il vous plaît.', 'Con tarjeta, por favor.'),
  c('yes-please', 'prior-production', 'Yes, please.', 'Oui, s’il vous plaît.', 'Sí, por favor.'),
  // offered only as lines that do not fit
  c('from-israel', 'prior-production', "I'm from Israel.", 'Je viens d’Israël.', 'Soy de Israel.'),
  c('delicious', 'prior-production', 'That was delicious!', 'C’était délicieux !', '¡Estaba delicioso!'),
  c('how-much', 'prior-production', 'How much is it?', 'C’est combien ?', '¿Cuánto es?'),
  // what the learner says — never one learned line, every part verified
  c('stop-keep', 'transferable', 'Stop here, please. Keep the change.', 'Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.', 'Pare aquí, por favor. Quédese con el cambio.'),
  c('ill-have-pasta', 'transferable', "I'll have the pasta, please.", 'Je vais prendre les pâtes, s’il vous plaît.', 'Voy a tomar la pasta, por favor.'),
  c('no-problem-thanks', 'transferable', 'No problem, thank you.', 'Pas de problème, merci.', 'No pasa nada, gracias.'),
  // contextual wrappers — around an answer-driving core
  c('good-evening', 'wrapper', 'Good evening', 'Bonsoir', 'Buenas noches'),
  c('no-problem', 'wrapper', 'No problem', 'Pas de problème', 'Sin problema'),
  c('in-the-city', 'wrapper', 'in the city', 'dans la ville', 'en la ciudad'),
  c('almost-there', 'wrapper', 'We are almost there', 'On est presque arrivés', 'Ya casi llegamos'),
  c('welcome', 'wrapper', 'Welcome', 'Bienvenue', 'Bienvenido'),
  c('how-many-people', 'wrapper', 'how many people', 'combien de personnes', 'cuántas personas'),
  c('follow-me', 'wrapper', 'Perfect, follow me', 'Parfait, suivez-moi', 'Perfecto, sígame'),
  c('of-course', 'wrapper', 'Of course', 'Bien sûr', 'Claro'),
  c('heres-your-meal', 'wrapper', "Here's your meal", 'Voici votre plat', 'Aquí tiene su plato'),
  c('so-sorry', 'wrapper', "I'm so sorry", 'je suis vraiment désolé', 'lo siento muchísimo'),
  c('right-away', 'wrapper', 'right away', 'tout de suite', 'enseguida'),
  c('heres-your-bill', 'wrapper', "Here's your bill", 'Voici l’addition', 'Aquí tiene la cuenta'),
  c('twenty-euros', 'wrapper', "That's twenty euros", 'Ça fait vingt euros', 'Son veinte euros'),
  c('insert-your-card', 'wrapper', 'Insert your card here', 'Insérez votre carte ici', 'Inserte su tarjeta aquí'),
  c('all-done', 'wrapper', 'all done', 'c’est bon', 'listo'),
  // context only — the line each moment ends on
  c('thank-you-very-much', 'context', 'Thank you very much', 'Merci beaucoup', 'Muchas gracias'),
  c('coming-right-up', 'context', 'Coming right up', 'Ça arrive tout de suite', 'Enseguida se lo traigo'),
  c('your-patience', 'context', 'Thank you for your patience', 'Merci de votre patience', 'Gracias por su paciencia'),
  c('heres-your-pasta', 'context', "Here's your pasta", 'Voici vos pâtes', 'Aquí tiene su pasta'),
];
