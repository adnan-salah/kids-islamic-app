/* =========================================================
   Game: Story Time
   Read-to-me picture stories about everyday good character,
   with Noor the turtle. Each page is read aloud; a few easy
   questions at the end. Same player as Prophet Stories.
   ========================================================= */
import { storyGame } from './stories.js';

export const TALES = [
  {
    id: 'share', title: 'Noor Shares the Strawberries', emoji: '🍓',
    pages: [
      ['🐢🍓', 'Noor the turtle found a big basket of strawberries.'],
      ['🐢😋', 'They looked so yummy! Noor wanted to eat them all.'],
      ['🐠🦀🐙', 'Then Noor saw her friends. They looked hungry too.'],
      ['🐢🍓🐠', 'Noor said: let’s share! One for you, one for you, and one for me.'],
      ['😊😊😊', 'Everyone ate together. Sharing made the strawberries taste even better.'],
    ],
    questions: [
      { prompt: 'What did Noor find?', options: ['🍓 Strawberries', '🍌 Bananas', '🍪 Cookies'], answer: '🍓 Strawberries' },
      { prompt: 'What did Noor do with them?', options: ['She shared them', 'She hid them', 'She threw them away'], answer: 'She shared them' },
      { prompt: 'How did sharing make everyone feel?', options: ['Happy', 'Angry', 'Sleepy'], answer: 'Happy' },
    ],
  },
  {
    id: 'truth', title: 'The Broken Shell', emoji: '🐚',
    pages: [
      ['🐢🐚', 'Noor was playing with Grandma’s shiny shell.'],
      ['💥🐚', 'Oops! The shell fell and cracked.'],
      ['🐢😟', 'Noor felt scared. Maybe nobody would know.'],
      ['🐢🗣️', 'But Noor went to Grandma and said: I am sorry, I broke your shell.'],
      ['🤗', 'Grandma hugged her. Thank you for telling the truth. Being honest is very brave.'],
    ],
    questions: [
      { prompt: 'What broke?', options: ['🐚 A shell', '🪟 A window', '🍽️ A plate'], answer: '🐚 A shell' },
      { prompt: 'What did Noor do?', options: ['She told the truth', 'She hid it', 'She blamed a friend'], answer: 'She told the truth' },
      { prompt: 'Grandma said being honest is…', options: ['Very brave', 'Very silly', 'Very slow'], answer: 'Very brave' },
    ],
  },
  {
    id: 'bismillah', title: 'Bismillah at Dinner', emoji: '🍽️',
    pages: [
      ['🍲🐢', 'It was dinner time. Noor was very hungry.'],
      ['🥄', 'She picked up her spoon to start eating.'],
      ['🐢💭', 'Then she remembered! Before we eat, we say Bismillah.'],
      ['🤲', 'Noor said Bismillah, and ate with her right hand.'],
      ['😋🤲', 'When she finished, she said Alhamdulillah, thanking Allah for her food.'],
    ],
    questions: [
      { prompt: 'What do we say before we eat?', options: ['Bismillah', 'Goodbye', 'Good night'], answer: 'Bismillah' },
      { prompt: 'Which hand did Noor eat with?', options: ['✋ Her right hand', '🤚 Her left hand', '🦶 Her foot'], answer: '✋ Her right hand' },
      { prompt: 'What do we say after we eat?', options: ['Alhamdulillah', 'Bismillah', 'Hello'], answer: 'Alhamdulillah' },
    ],
  },
  {
    id: 'kind', title: 'The Little Lost Crab', emoji: '🦀',
    pages: [
      ['🦀😢', 'On the beach, a little crab was crying.'],
      ['🐢❓', 'Noor asked: what is wrong, little crab?'],
      ['🦀🏠', 'I can’t find my way home, said the crab.'],
      ['🐢🦀🏖️', 'Noor said: I will help you. They looked and looked together.'],
      ['🦀🦀🦀🎉', 'There was the crab’s family! Helping others is a kind thing to do.'],
    ],
    questions: [
      { prompt: 'Who was crying?', options: ['🦀 A little crab', '🐟 A fish', '🐦 A bird'], answer: '🦀 A little crab' },
      { prompt: 'What did Noor do?', options: ['She helped', 'She walked away', 'She laughed'], answer: 'She helped' },
      { prompt: 'What does this story teach us?', options: ['Be kind and help others', 'Stay away from crabs', 'Never go to the beach'], answer: 'Be kind and help others' },
    ],
  },
  {
    id: 'tryagain', title: 'Noor Tries Again', emoji: '🧱',
    pages: [
      ['🐢🧱', 'Noor wanted to build a tall sand tower.'],
      ['💥', 'Whoosh! It fell down.'],
      ['🐢😤', 'Noor felt cross. She wanted to give up.'],
      ['🐢💪', 'Then she took a deep breath and tried again, slowly and carefully.'],
      ['🏰🎉', 'This time the tower stood tall! When something is hard, keep trying.'],
    ],
    questions: [
      { prompt: 'What was Noor building?', options: ['🏰 A sand tower', '🚗 A car', '🛶 A boat'], answer: '🏰 A sand tower' },
      { prompt: 'What did Noor do when it fell?', options: ['She tried again', 'She gave up', 'She cried all day'], answer: 'She tried again' },
      { prompt: 'When something is hard, we should…', options: ['Keep trying', 'Stop straight away', 'Get angry'], answer: 'Keep trying' },
    ],
  },
  {
    id: 'mum', title: 'A Surprise for Mum', emoji: '💐',
    pages: [
      ['🏡🧺', 'Mum was very tired after a long, busy day.'],
      ['🐢💡', 'Noor had an idea. I will help Mum!'],
      ['🧸🧹', 'She tidied her toys and swept the floor.'],
      ['🍽️✨', 'She set the table, nice and neat.'],
      ['💐😊🐢', 'Mum smiled a big smile. Being good to our parents makes Allah happy too.'],
    ],
    questions: [
      { prompt: 'How was Mum feeling?', options: ['Tired', 'Silly', 'Cold'], answer: 'Tired' },
      { prompt: 'What did Noor do?', options: ['She helped at home', 'She made a mess', 'She went to sleep'], answer: 'She helped at home' },
      { prompt: 'Being good to our parents…', options: ['Makes Allah happy', 'Is not important', 'Is only for adults'], answer: 'Makes Allah happy' },
    ],
  },
];

export default storyGame({ id: 'storytime', title: 'Story Time', emoji: '📖', noRun: true }, TALES);
