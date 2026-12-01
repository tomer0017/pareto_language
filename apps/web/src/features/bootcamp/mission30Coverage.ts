import type { CoverageLang } from './mission01Coverage.js';

/**
 * Mission 30 — A Complete Day Abroad Alone: COVERAGE OF THE CAPSTONE. Nothing here is TAUGHT (there is no such class):
 * every chunk is
 *   - prior-production  VERIFIED PRIOR — learner production: a line the learner says, learned whole (Missions 01–29) in
 *                       every language;
 *   - prior-answer      VERIFIED PRIOR — answer-driving NPC: the part of the other person's line that decides the answer;
 *   - transferable      TRANSFERABLE PRIOR: a learner line not learned as one line (in at least one language), every word
 *                       and part verified ("Stop here, please." + "Keep the change."; "The chicken." + EN "No onions,
 *                       please." — Mission 03's "Milk, no sugar." pattern + Mission 14's "onions"; "Yes" + "thank you");
 *   - wrapper           CONTEXTUAL WRAPPER: the rest of an answer-driving line — never what the answer depends on;
 *   - context           CONTEXT ONLY: a line nobody answers — the line each moment ends on, and the other person's line
 *                       before an acknowledgement ("There's a lot of traffic right now.");
 *   - acknowledgement   NON-DECISION ACKNOWLEDGEMENT: a learner line that plays by itself — part of the story, never a
 *                       choice ("Okay, thank you.", "No problem, thank you.", "Thank you. Good night!").
 * `mission30.test.ts` computes each class from the plan and `learnedBefore(lang, 30)` and compares. Not registered in
 * `MISSION_CONCEPTS`: the capstone adds nothing to what the learner is assumed to know.
 */
export type M30Class = 'prior-production' | 'prior-answer' | 'transferable' | 'wrapper' | 'context' | 'acknowledgement';
export interface M30Concept { id: string; chunk: Record<CoverageLang, string>; cls: M30Class }

const c = (id: string, cls: M30Class, en: string, fr: string, es: string): M30Concept => ({ id, cls, chunk: { en, fr, es } });

export const M30_CONCEPTS: readonly M30Concept[] = [
  // what the other person asks — the part that decides the answer
  c('your-key', 'prior-answer', 'Do you have your key', 'Vous avez votre clé', 'Tiene su llave'),
  c('need-anything', 'prior-answer', 'Do you need anything', 'Vous avez besoin de quelque chose', 'Necesita algo'),
  c('where-to', 'prior-answer', 'Where to', 'Où allez-vous', 'A dónde va'),
  c('how-long-here', 'prior-answer', 'How long are you here for', 'Vous êtes ici pour combien de temps', 'Cuánto tiempo está aquí'),
  c('is-here-okay', 'prior-answer', 'Is here okay', 'Ici, ça va', 'Aquí está bien'),
  c('a-reservation', 'prior-answer', 'Do you have a reservation', 'Vous avez une réservation', 'Tiene reserva'),
  c('ready-to-order', 'prior-answer', 'ready to order', 'prêts à commander', 'listos para pedir'),
  c('with-onions', 'prior-answer', 'with onions', 'avec des oignons', 'con cebolla'),
  c('what-did-you-order', 'prior-answer', 'What did you order', 'Qu’avez-vous commandé', 'Qué pidió'),
  c('everything-okay', 'prior-answer', 'Is everything okay', 'Tout va bien', 'Va todo bien'),
  c('from-here-and-you', 'prior-answer', "I'm from here. And you", 'Je suis d’ici. Et toi', 'Soy de aquí. ¿Y tú'),
  c('what-did-you-do', 'prior-answer', 'What did you do today', 'Tu as fait quoi aujourd’hui', 'Qué hiciste hoy'),
  c('did-you-like-it', 'prior-answer', 'Did you like it', 'Tu as aimé', 'Te gustó'),
  c('where-next', 'prior-answer', 'where are you going next', 'tu vas où après', 'a dónde vas después'),
  c('how-long-there', 'prior-answer', 'How long will you be there', 'Tu restes combien de temps', 'Cuánto tiempo vas a estar allí'),
  c('too-far', 'prior-answer', 'I think Vietnam is too far', 'je pense que le Vietnam, c’est trop loin', 'Yo creo que Vietnam está muy lejos'),
  c('thats-true', 'prior-answer', "That's true", 'C’est vrai', 'Es verdad'),
  c('room-breakfast', 'prior-answer', 'Is everything okay with your room? And breakfast tomorrow — is seven okay for you', 'Tout va bien avec votre chambre ? Et le petit-déjeuner demain — sept heures, ça va', 'Va todo bien con su habitación? ¿Y el desayuno mañana — a las siete está bien'),
  c('how-was-your-day', 'prior-answer', 'how was your day', 'c’était comment, votre journée', 'cómo estuvo su día'),
  // what the learner says — learned whole, in every language
  c('i-have-my-key', 'prior-production', 'Yes, I have my key.', 'Oui, j’ai ma clé.', 'Sí, tengo mi llave.'),
  c('a-map', 'prior-production', 'Do you have a map?', 'Vous avez une carte ?', '¿Tiene un mapa?'),
  c('to-address', 'prior-production', 'To this address, please.', 'À cette adresse, s’il vous plaît.', 'A esta dirección, por favor.'),
  c('two-weeks', 'prior-production', 'For two weeks.', 'Pour deux semaines.', 'Dos semanas.'),
  c('table-for-two', 'prior-production', 'No — a table for two, please.', 'Non — une table pour deux, s’il vous plaît.', 'No — una mesa para dos, por favor.'),
  c('chicken-without-onions', 'prior-production', "I'll have the chicken, without onions, please.", 'Je vais prendre le poulet, sans oignons, s’il vous plaît.', 'Voy a tomar el pollo, sin cebolla, por favor.'),
  c('not-ordered', 'prior-production', "This isn't what I ordered.", 'Ce n’est pas ce que j’ai commandé.', 'Esto no es lo que pedí.'),
  c('delicious-bill', 'prior-production', 'Yes, that was delicious! The bill, please.', 'Oui, c’était délicieux ! L’addition, s’il vous plaît.', '¡Sí, estaba delicioso! La cuenta, por favor.'),
  c('from-israel', 'prior-production', "I'm from Israel.", 'Je viens d’Israël.', 'Soy de Israel.'),
  c('old-town', 'prior-production', 'I went to the old town.', 'Je suis allé dans la vieille ville.', 'Fui al casco antiguo.'),
  c('it-was-great', 'prior-production', 'Yes, it was great!', 'Oui, c’était super !', '¡Sí, estuvo genial!'),
  c('vietnam', 'prior-production', "I'm going to Vietnam.", 'Je vais au Vietnam.', 'Voy a Vietnam.'),
  // Mission 21's own line, word for word, in every language.
  c('there-two-weeks', 'prior-production', "I'll be there for two weeks.", 'Je vais rester deux semaines.', 'Voy a estar allí dos semanas.'),
  c('dont-think-so', 'prior-production', "I don't think so.", 'Je ne crois pas.', 'No lo creo.'),
  c('ask-back', 'prior-production', 'And you? Where are you going next?', 'Et toi ? Tu vas où après ?', '¿Y tú? ¿A dónde vas después?'),
  c('it-was-good', 'prior-production', 'It was good.', 'C’était bien.', 'Estuvo bien.'),
  // offered only as lines that do not fit
  c('reservation', 'prior-production', 'I have a reservation.', 'J’ai une réservation.', 'Tengo una reserva.'),
  c('i-know', 'prior-production', 'Yes, I know.', 'Oui, je sais.', 'Sí, lo sé.'),
  c('one-ticket', 'prior-production', 'One ticket to the centre, please.', 'Un billet pour le centre, s’il vous plaît.', 'Un billete para el centro, por favor.'),
  c('at-hotel', 'prior-production', 'At a hotel in the city centre.', 'Dans un hôtel dans le centre-ville.', 'En un hotel en el centro.'),
  c('delicious', 'prior-production', 'That was delicious!', 'C’était délicieux !', '¡Estaba delicioso!'),
  c('hostel', 'prior-production', 'I stayed in a hostel.', 'J’ai logé dans une auberge.', 'Me quedé en un hostal.'),
  c('after-that', 'prior-production', "After that I'm going to Thailand.", 'Après ça, je vais en Thaïlande.', 'Después de eso voy a Tailandia.'),
  c('tomorrow', 'prior-production', "Tomorrow morning I'm going to the airport.", 'Demain matin, je vais à l’aéroport.', 'Mañana por la mañana voy al aeropuerto.'),
  // what the learner says — not one learned line (in at least one language), every part verified
  c('stop-keep', 'transferable', 'Stop here, please. Keep the change.', 'Arrêtez-vous ici, s’il vous plaît. Gardez la monnaie.', 'Pare aquí, por favor. Quédese con el cambio.'),
  c('no-onions', 'transferable', 'The chicken. No onions, please.', 'Le poulet. Sans oignons, s’il vous plaît.', 'El pollo. Sin cebolla, por favor.'),
  c('yes-thanks', 'transferable', 'Yes, thank you.', 'Oui, merci.', 'Sí, gracias.'),
  // the acknowledgements — the learner's line, played by itself: never a decision, never a tap
  c('okay-thanks', 'acknowledgement', 'Okay, thank you.', 'D’accord, merci.', 'De acuerdo, gracias.'),
  c('no-problem-thanks', 'acknowledgement', 'No problem, thank you.', 'Pas de problème, merci.', 'No pasa nada, gracias.'),
  c('thanks-good-night', 'acknowledgement', 'Thank you. Good night!', 'Merci. Bonne nuit !', 'Gracias. ¡Buenas noches!'),
  // contextual wrappers — around an answer-driving core
  c('good-morning', 'wrapper', 'Good morning', 'Bonjour', 'Buenos días'),
  c('almost-there', 'wrapper', 'We are almost there', 'On est presque arrivés', 'Ya casi llegamos'),
  c('heres-your-chicken', 'wrapper', "Here's your chicken", 'Voici votre poulet', 'Aquí tiene su pollo'),
  c('so-sorry', 'wrapper', "I'm so sorry", 'je suis vraiment désolé', 'lo siento muchísimo'),
  c('nice', 'wrapper', 'Nice', 'Sympa', 'Qué bien'),
  c('wow', 'wrapper', 'Wow', 'Waouh', 'Guau'),
  c('really', 'wrapper', 'Really', 'Vraiment', 'De verdad'),
  c('good-evening', 'wrapper', 'Good evening', 'Bonsoir', 'Buenas noches'),
  c('perfect', 'wrapper', 'Perfect', 'Parfait', 'Perfecto'),
  // context only — nobody answers these
  c('have-a-great-day', 'context', 'Have a great day', 'Bonne journée', 'Que tenga un buen día'),
  c('fifteen-euros', 'context', "It's about fifteen euros", 'C’est environ quinze euros', 'Son unos quince euros'),
  c('traffic', 'context', "There's a lot of traffic right now", 'Il y a beaucoup de circulation en ce moment', 'Hay mucho tráfico ahora mismo'),
  c('enjoy-your-day', 'context', 'Enjoy your day', 'Bonne journée', 'Que tenga un buen día'),
  c('right-one-right-away', 'context', "I'll bring the right one right away", 'je vous apporte le bon tout de suite', 'le traigo el correcto enseguida'),
  c('so-glad-you-enjoyed-it', 'context', 'So glad you enjoyed it', 'Ravi que ça vous ait plu', 'Me alegro de que les gustara'),
  c('going-home', 'context', "I'm going home. Have a great trip", 'Je rentre chez moi. Bon voyage', 'Me voy a casa. ¡Buen viaje'),
  c('so-glad-good-night', 'context', 'So glad! Good night', 'Ravi ! Bonne nuit', '¡Me alegro! Buenas noches'),
  c('see-you-tomorrow', 'context', 'See you tomorrow', 'À demain', 'Nos vemos mañana'),
];
