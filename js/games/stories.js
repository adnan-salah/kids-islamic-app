/* =========================================================
   Game: Prophet Story Cards
   Teaches: stories of the Prophets (peace be upon them) and the Seerah.
   A short story told page by page and read aloud, then questions.
   No people or faces are ever shown: only scenery and objects.
   Stories follow the Quran and well-known Seerah; Quran references
   are given in comments where a line comes straight from an ayah.
   Bands:
     little   - 12 gentle stories, 1 easy question.
     explorer - also the stories marked explorer (28), 2 questions.
     champion - every story (34), 3 questions.
   ========================================================= */
import { el, speak, sfx } from '../core.js';
import { runQuiz, starsFrom } from '../quiz.js';

export const STORIES = [
  {
    id: 'adam', title: 'Adam, the First Man', emoji: '🌍',
    pages: [
      ['🏺', 'Allah made the first man from clay. His name was Adam (peace be upon him).'], // Quran 15:26
      ['📚', 'Allah taught Adam the names of all things.'], // Quran 2:31
      ['✨', 'Allah told the angels to bow down to honour Adam. They all did, except Iblis. He was too proud.'], // Quran 2:34
      ['🌳', 'Adam and his wife Hawwa lived in a beautiful garden. They could eat anything, except from one tree. Iblis tricked them, and they ate from it.'], // Quran 7:19-22
      ['🤲', 'They were sorry straight away. They said: Our Lord, we have wronged ourselves. And Allah forgave them.'], // Quran 7:23, 2:37
    ],
    questions: [
      { prompt: 'What did Allah make Adam from?', options: ['🏺 Clay', '🥇 Gold', '💧 Water'], answer: '🏺 Clay' },
      { prompt: 'Who would not bow down?', options: ['Iblis', 'The angels', 'Adam'], answer: 'Iblis' },
      { prompt: 'What did Adam and Hawwa do after their mistake?', options: ['They said sorry to Allah', 'They ran away', 'They did nothing'], answer: 'They said sorry to Allah' },
    ],
  },
  {
    id: 'salam', title: 'The Very First Salam', emoji: '👋',
    // Sahih al-Bukhari 3326
    pages: [
      ['🌟', 'When Allah made Adam (peace be upon him), He told him: go and greet those angels, and listen to what they say back.'],
      ['👋', 'Adam said to the angels: As-salamu alaykum. It means: peace be upon you.'],
      ['✨', 'The angels answered: As-salamu alayka wa rahmatullah. Peace be upon you, and the mercy of Allah.'],
      ['💬', 'Allah told Adam: this will be your greeting, and the greeting of all your children.'],
      ['🤝', 'We are all children of Adam. So when we say salam, we are using the very first greeting.'],
    ],
    questions: [
      { prompt: 'What did Adam say to the angels?', options: ['As-salamu alaykum', 'Good morning', 'Goodbye'], answer: 'As-salamu alaykum' },
      { prompt: 'What does salam mean?', options: ['Peace', 'Food', 'Sleep'], answer: 'Peace' },
      { prompt: 'Who was the first person to say salam?', options: ['Adam', 'Nuh', 'Musa'], answer: 'Adam' },
    ],
  },
  {
    id: 'nuh', title: 'Nuh and the Ark', emoji: '🚢',
    pages: [
      ['🌧️', 'Prophet Nuh (peace be upon him) asked his people to worship only Allah. He asked them for a very, very long time.'],
      ['🏘️', 'Most people would not listen. Only a few believed.'],
      ['🪵🚢', 'Allah told Nuh to build a big ship, called the ark.'],
      ['🐘🦒🐑', 'Nuh took the believers onto the ark, with a pair of each kind of animal.'],
      ['🌊🚢', 'A great flood came. Allah kept everyone on the ark safe.'],
    ],
    questions: [
      { prompt: 'What did Nuh build?', options: ['🚢 A big ship', '🏠 A house', '🗼 A tower'], answer: '🚢 A big ship' },
      { prompt: 'Who kept the people on the ark safe?', options: ['Allah', 'The animals', 'The rain'], answer: 'Allah' },
      // Quran 29:14: "a thousand years minus fifty"
      { prompt: 'The Quran tells us Nuh stayed with his people for…', options: ['950 years', '10 years', '50 years'], answer: '950 years' },
    ],
  },
  {
    id: 'hud', title: 'Hud and the Great Wind', emoji: '🌬️', explorer: true,
    pages: [
      ['🏛️', 'The people of Aad were very strong and built tall buildings. They said: who is stronger than us?'], // Quran 41:15, 26:128
      ['☝️', 'Prophet Hud (peace be upon him) told them: worship only Allah. I do not ask you for any pay.'], // Quran 11:50-51
      ['🌧️', 'He said: ask Allah to forgive you, and He will send you rain and make you even stronger.'], // Quran 11:52
      ['☁️', 'They would not listen. One day they saw a cloud and said: here comes our rain!'], // Quran 46:24
      ['🌪️', 'But it was a mighty wind. It blew for seven nights and eight days. Allah kept Hud and the believers safe.'], // Quran 69:6-7, 11:58
    ],
    questions: [
      { prompt: 'What did the people think the cloud would bring?', options: ['🌧️ Rain', '❄️ Snow', '🐦 Birds'], answer: '🌧️ Rain' },
      { prompt: 'How long did the wind blow?', options: ['Seven nights and eight days', 'One day', 'A whole year'], answer: 'Seven nights and eight days' },
      { prompt: 'The people said: who is stronger than us? Who is the strongest of all?', options: ['Allah, who made them', 'The people of Aad', 'The wind'], answer: 'Allah, who made them' },
    ],
  },
  {
    id: 'salih', title: 'Salih and the She-Camel', emoji: '🐪', explorer: true,
    pages: [
      ['⛰️', 'The people of Thamud were so skilled that they carved their homes out of mountains.'], // Quran 26:149
      ['☝️', 'Prophet Salih (peace be upon him) told them: worship only Allah. They said: show us a sign!'], // Quran 26:154
      ['🐪', 'Allah gave them a she-camel as a sign. Salih said: she drinks from the water one day, and you drink the next. Do not harm her.'], // Quran 26:155-156
      ['🚫', 'But the proud people would not listen, and they killed the camel.'], // Quran 7:77
      ['🌅', 'Allah saved Salih and those who believed. The people who did wrong lost everything.'], // Quran 11:66-67
    ],
    questions: [
      { prompt: 'What sign did Allah give Thamud?', options: ['🐪 A she-camel', '🐋 A big fish', '🐦 A golden bird'], answer: '🐪 A she-camel' },
      { prompt: 'Where did Thamud make their homes?', options: ['In the mountains', 'In the sea', 'In the trees'], answer: 'In the mountains' },
      { prompt: 'What did Salih tell them about the camel?', options: ['Do not harm her', 'Ride her every day', 'Sell her'], answer: 'Do not harm her' },
    ],
  },
  {
    id: 'ibrahim', title: 'Ibrahim and the Fire', emoji: '🔥',
    pages: [
      ['🗿', 'The people of Prophet Ibrahim (peace be upon him) prayed to statues made of stone and wood.'],
      ['🗿❌', 'Ibrahim told them: these statues can’t hear you or help you. Only Allah can.'],
      ['🔨', 'One day, he broke the statues, all except the biggest one.'],
      ['🔥🔥🔥', 'The people were very angry, and threw Ibrahim into a huge fire.'],
      ['❄️🌸', 'Allah said: O fire, be cool and safe for Ibrahim! And the fire did not hurt him.'], // Quran 21:69
    ],
    questions: [
      { prompt: 'What did Allah tell the fire?', options: ['❄️ Be cool and safe', '🔥 Burn hotter', '💨 Blow away'], answer: '❄️ Be cool and safe' },
      { prompt: 'Who did Ibrahim say we should worship?', options: ['Only Allah', 'The statues', 'The sun'], answer: 'Only Allah' },
      { prompt: 'Which statue did Ibrahim leave unbroken?', options: ['The biggest one', 'The smallest one', 'None of them'], answer: 'The biggest one' },
    ],
  },
  {
    id: 'zamzam', title: 'The Well of Zamzam', emoji: '💧',
    // Sahih al-Bukhari 3364
    pages: [
      ['🏜️', 'Allah told Prophet Ibrahim (peace be upon him) to take his wife Hajar and baby Ismail to a dry valley. There were no people and no water.'],
      ['💬', 'Hajar asked: did Allah tell you to do this? He said yes. She said: then Allah will not leave us alone.'],
      ['⛰️⛰️', 'The water ran out and baby Ismail was thirsty. Hajar ran between two hills, Safa and Marwah, seven times, looking for help.'],
      ['💧', 'Then Allah sent an angel, and water flowed up from the ground! Hajar quickly built a little wall of sand around it. This is the well of Zamzam.'],
      ['🕋', 'People still drink Zamzam water today. At Hajj and Umrah, they walk between Safa and Marwah, just as Hajar did.'],
    ],
    questions: [
      { prompt: 'What is the name of the well?', options: ['Zamzam', 'Safa', 'Marwah'], answer: 'Zamzam' },
      { prompt: 'How many times did Hajar go between the hills?', options: ['Seven', 'Two', 'Ten'], answer: 'Seven' },
      { prompt: 'What did Hajar say when she heard it was Allah’s command?', options: ['Allah will not leave us alone', 'Please do not go', 'I am scared'], answer: 'Allah will not leave us alone' },
    ],
  },
  {
    id: 'kaaba', title: 'Building the Kaaba', emoji: '🕋',
    pages: [
      ['🏜️', 'When Ismail grew up, Allah told Prophet Ibrahim (peace be upon him) and Ismail to build a house for the worship of Allah.'], // Quran 2:125
      ['🪨', 'Ismail carried the stones, and Ibrahim built the walls.'], // Sahih al-Bukhari 3364
      ['🤲', 'As they worked they made dua: Our Lord, accept this from us.'], // Quran 2:127
      ['📣', 'Then Allah told Ibrahim to call all people to come for Hajj.'], // Quran 22:27
      ['🕋', 'That house is the Kaaba in Makkah. Muslims all over the world turn towards it when they pray.'], // Quran 2:144
    ],
    questions: [
      { prompt: 'What did Ibrahim and Ismail build?', options: ['🕋 The Kaaba', '🚢 A ship', '💧 A well'], answer: '🕋 The Kaaba' },
      { prompt: 'Who carried the stones?', options: ['Ismail', 'Nuh', 'Musa'], answer: 'Ismail' },
      { prompt: 'What dua did they make while building?', options: ['Our Lord, accept this from us', 'Our Lord, give us gold', 'Our Lord, make it rain'], answer: 'Our Lord, accept this from us' },
    ],
  },
  {
    id: 'test', title: 'Ibrahim’s Great Test', emoji: '🐏', explorer: true,
    // Quran 37:100-111. The verses do not name the son; most scholars say Ismail.
    pages: [
      ['🌙', 'Prophet Ibrahim (peace be upon him) loved his son very much. One night he saw in a dream that Allah was asking him to give up his son as a sacrifice.'],
      ['💬', 'He told his son. His son said: Father, do what you are told. In sha Allah, you will find me patient.'],
      ['🤍', 'They both chose to obey Allah, even though it was the hardest thing.'],
      ['✨', 'Then Allah called out: O Ibrahim, you have done what the dream asked! His son was safe, and Allah sent a great sacrifice in his place.'],
      ['🐑', 'Every Eid al-Adha, Muslims remember this test and share meat with family and people in need.'],
    ],
    questions: [
      { prompt: 'What did Ibrahim’s son say?', options: ['Father, do what you are told', 'Father, let us run away', 'Father, I am not listening'], answer: 'Father, do what you are told' },
      { prompt: 'Was Ibrahim’s son safe?', options: ['Yes, Allah sent a sacrifice in his place', 'No', 'The story does not say'], answer: 'Yes, Allah sent a sacrifice in his place' },
      { prompt: 'Which Eid reminds us of this test?', options: ['Eid al-Adha', 'Eid al-Fitr', 'Neither'], answer: 'Eid al-Adha' },
    ],
  },
  {
    id: 'yusuf1', title: 'Yusuf’s Dream', emoji: '⭐',
    pages: [
      ['⭐🌙☀️', 'Young Yusuf (peace be upon him) had a dream. Eleven stars, the sun and the moon were all bowing down to him.'], // Quran 12:4
      ['🤫', 'His father, Prophet Yaqub, said: my dear son, do not tell your brothers about your dream.'], // Quran 12:5
      ['🕳️', 'His brothers were jealous. They took Yusuf out with them and put him down a deep well.'], // Quran 12:8-15
      ['🐺', 'They told their father a wolf had eaten him. Yaqub knew it was not true. He said: I will be patient in a beautiful way.'], // Quran 12:17-18
      ['🐪🪣', 'Travellers found Yusuf in the well and took him to Egypt. Allah was looking after him the whole time.'], // Quran 12:19-21
    ],
    questions: [
      { prompt: 'What bowed to Yusuf in his dream?', options: ['⭐ Eleven stars, the sun and the moon', '🐄 Seven cows', '🐋 A big fish'], answer: '⭐ Eleven stars, the sun and the moon' },
      { prompt: 'Where did his brothers put him?', options: ['Down a well', 'On a ship', 'Up a tree'], answer: 'Down a well' },
      { prompt: 'What did Yaqub say he would be?', options: ['Patient', 'Angry', 'Sleepy'], answer: 'Patient' },
    ],
  },
  {
    id: 'yusuf2', title: 'The King’s Dream', emoji: '🌾', explorer: true,
    pages: [
      ['🔒', 'In Egypt, Yusuf (peace be upon him) was blamed for something he did not do, and he was put in prison.'], // Quran 12:35
      ['☝️', 'Even in prison he told people about Allah. And Allah had taught him the meaning of dreams.'], // Quran 12:37-40
      ['🐄', 'The king had a strange dream. Seven thin cows ate seven fat cows. No one could explain it.'], // Quran 12:43-44
      ['🌾', 'Yusuf explained: there will be seven good years with lots of food, then seven hard years. So save your grain!'], // Quran 12:47-48
      ['🏛️', 'The king found out that Yusuf had done nothing wrong. He set him free and put him in charge of all the food stores.'], // Quran 12:50-56
    ],
    questions: [
      { prompt: 'What did the king see in his dream?', options: ['Seven thin cows eating seven fat cows', 'Eleven stars', 'A big ship'], answer: 'Seven thin cows eating seven fat cows' },
      { prompt: 'What did Yusuf tell them to do in the good years?', options: ['Save the grain', 'Eat it all', 'Throw it away'], answer: 'Save the grain' },
      { prompt: 'What did Yusuf do while he was in prison?', options: ['He told people about Allah', 'He gave up', 'He was rude to everyone'], answer: 'He told people about Allah' },
    ],
  },
  {
    id: 'yusuf3', title: 'Yusuf Forgives', emoji: '🤝', explorer: true,
    pages: [
      ['🌾', 'In the hard years, Yusuf’s brothers came to Egypt for food. Yusuf (peace be upon him) knew them, but they did not know him.'], // Quran 12:58
      ['💬', 'Later he asked them: do you know what you did to Yusuf? They said: are you Yusuf? He said: I am Yusuf.'], // Quran 12:89-90
      ['🤍', 'His brothers were very sorry. Yusuf said: no blame on you today. May Allah forgive you.'], // Quran 12:91-92
      ['👕', 'Yusuf sent his shirt home. His father Yaqub had lost his sight from sadness, and when the shirt was put on his face he could see again.'], // Quran 12:84, 12:93-96
      ['🏠', 'The whole family came to live with Yusuf in Egypt. His dream had come true.'], // Quran 12:99-100
    ],
    questions: [
      { prompt: 'What did Yusuf say to his brothers?', options: ['No blame on you today', 'Go away forever', 'I will never forgive you'], answer: 'No blame on you today' },
      { prompt: 'What did Yusuf send to his father?', options: ['👕 His shirt', '🐪 A camel', '💍 A ring'], answer: '👕 His shirt' },
      { prompt: 'What does the story of Yusuf teach us?', options: ['Forgive people, as Yusuf did', 'Never talk to your family', 'Dreams are silly'], answer: 'Forgive people, as Yusuf did' },
    ],
  },
  {
    id: 'ayyub', title: 'Ayyub the Patient', emoji: '🌿', explorer: true,
    pages: [
      ['🌿', 'Prophet Ayyub (peace be upon him) was a thankful servant of Allah. Then a very hard time came. He became sick and lost his family.'],
      ['🤍', 'Ayyub stayed patient. He never stopped loving and trusting Allah.'],
      ['🤲', 'He made dua: harm has touched me, and You are the Most Merciful.'], // Quran 21:83
      ['💧', 'Allah told him: strike the ground with your foot. A cool spring came out, to wash in and to drink. And Ayyub was well again.'], // Quran 38:42
      ['🏡', 'Allah gave him back his family, and even more. Allah said about him: he was patient. What an excellent servant!'], // Quran 38:43-44
    ],
    questions: [
      { prompt: 'What came out of the ground for Ayyub?', options: ['💧 A cool spring', '🌳 A tree', '🥇 Gold'], answer: '💧 A cool spring' },
      { prompt: 'How did Ayyub act in his hard time?', options: ['He was patient', 'He was angry at everyone', 'He gave up'], answer: 'He was patient' },
      { prompt: 'What did Ayyub call Allah in his dua?', options: ['The Most Merciful', 'The Most High', 'The First'], answer: 'The Most Merciful' },
    ],
  },
  {
    id: 'yunus', title: 'Yunus and the Big Fish', emoji: '🐋',
    pages: [
      ['🏘️', 'Prophet Yunus (peace be upon him) left his people because they would not listen, before Allah told him to go.'],
      ['⛵🌩️', 'He got onto a boat, and a big storm came.'],
      ['🌊🐋', 'Yunus went into the sea, and a big fish swallowed him!'],
      ['🌑', 'Inside the dark fish, Yunus made dua: There is no god but You, glory be to You, I have done wrong.'], // Quran 21:87
      ['🏝️🌱', 'Allah heard him. The fish left him on the shore, and Allah made a plant grow to give him shade.'],
    ],
    questions: [
      { prompt: 'What swallowed Yunus?', options: ['🐋 A big fish', '🐘 An elephant', '🦅 A bird'], answer: '🐋 A big fish' },
      { prompt: 'What did Yunus do inside the fish?', options: ['He made dua to Allah', 'He went to sleep', 'He shouted'], answer: 'He made dua to Allah' },
      { prompt: 'What does this story teach us?', options: ['Allah always hears us when we turn to Him', 'Never go on a boat', 'Fish are dangerous'], answer: 'Allah always hears us when we turn to Him' },
    ],
  },
  {
    id: 'shuayb', title: 'Shuayb’s Fair Scales', emoji: '⚖️', explorer: true,
    pages: [
      ['⚖️', 'The people of Madyan cheated. When they sold things, they gave people less than they had paid for.'], // Quran 11:84-85
      ['☝️', 'Prophet Shuayb (peace be upon him) told them: worship only Allah, and always weigh and measure fairly.'], // Quran 11:84-85
      ['💰', 'He said: what Allah leaves you after being fair is better for you.'], // Quran 11:86
      ['😠', 'They made fun of him and said they would throw him out of the town.'], // Quran 11:87, 7:88
      ['🌅', 'Shuayb said: I only want to put things right, as much as I can. Allah saved Shuayb and those who believed with him.'], // Quran 11:88, 11:94
    ],
    questions: [
      { prompt: 'What wrong thing did the people of Madyan do?', options: ['They cheated when selling', 'They slept too much', 'They built ships'], answer: 'They cheated when selling' },
      { prompt: 'What did Shuayb tell them to do?', options: ['Weigh and measure fairly', 'Hide their money', 'Close their shops'], answer: 'Weigh and measure fairly' },
      { prompt: 'What does the story of Shuayb teach us?', options: ['Always be fair and honest', 'Cheat if no one is looking', 'Never buy anything'], answer: 'Always be fair and honest' },
    ],
  },
  {
    id: 'babymusa', title: 'Baby Musa in the River', emoji: '🧺',
    pages: [
      ['👑', 'A cruel king called Firaun wanted to harm the baby boys of Musa’s people.'], // Quran 28:4
      ['🧺', 'Allah told baby Musa’s mother: put him in a box on the river. Do not be afraid and do not be sad. We will bring him back to you.'], // Quran 28:7, 20:39
      ['🏰', 'Firaun’s own family found the box. His wife said: he will bring joy to my eyes. Do not harm him!'], // Quran 28:8-9
      ['👀', 'Musa’s sister watched from far away. The baby would not feed from anyone. She said: I know a family who can look after him.'], // Quran 28:11-12
      ['🤱', 'So baby Musa (peace be upon him) came back to his own mother. The promise of Allah is always true.'], // Quran 28:13
    ],
    questions: [
      { prompt: 'Where did Musa’s mother put him?', options: ['🧺 In a box on the river', '🌳 Up a tree', '⛰️ In a cave'], answer: '🧺 In a box on the river' },
      { prompt: 'Who watched the baby from far away?', options: ['His sister', 'A bird', 'Nobody'], answer: 'His sister' },
      { prompt: 'Who did baby Musa come back to?', options: ['His own mother', 'A fisherman', 'Nobody'], answer: 'His own mother' },
    ],
  },
  {
    id: 'madyan', title: 'Musa Helps at the Well', emoji: '🐑', explorer: true,
    pages: [
      ['🚶', 'Musa (peace be upon him) had to leave Egypt. He walked a very long way to a place called Madyan. He was alone, tired and hungry.'], // Quran 28:22
      ['🐑', 'At the well, a crowd of men were giving water to their animals. Two women stood back, waiting with their sheep.'], // Quran 28:23
      ['💬', 'Musa asked what was wrong. They said: we cannot get to the water until the men leave, and our father is a very old man.'], // Quran 28:23
      ['💧', 'So Musa watered their sheep for them. Then he sat in the shade and made dua: My Lord, I am in need of whatever good You send me.'], // Quran 28:24
      ['🏡', 'Soon one of the women came back and said: my father invites you. Their father gave Musa work, a home and a family.'], // Quran 28:25-27
    ],
    questions: [
      { prompt: 'Who did Musa help at the well?', options: ['Two women with their sheep', 'A king', 'Nobody'], answer: 'Two women with their sheep' },
      { prompt: 'What did Musa do after helping?', options: ['He made dua to Allah', 'He asked for money', 'He walked off angry'], answer: 'He made dua to Allah' },
      { prompt: 'What does the story of the well teach us?', options: ['Help others, and ask Allah for what you need', 'Never help anyone', 'Only help people who pay you'], answer: 'Help others, and ask Allah for what you need' },
    ],
  },
  {
    id: 'tur', title: 'Musa on the Mountain', emoji: '🔥', explorer: true,
    pages: [
      ['🔥', 'One dark night, Musa (peace be upon him) was travelling with his family. He saw a fire far away and went to look.'], // Quran 20:10
      ['⛰️', 'When he got there, he was called: O Musa! I am your Lord. Take off your sandals. You are in the holy valley of Tuwa.'], // Quran 20:11-12
      ['🪄', 'Allah asked: what is that in your right hand? Musa said: it is my staff. I lean on it, and I shake down leaves for my sheep.'], // Quran 20:17-18
      ['🐍', 'Allah said: throw it down. It turned into a fast-moving snake! Allah said: pick it up and do not be afraid. And it was a staff again.'], // Quran 20:19-21
      ['🤝', 'Allah sent Musa to Firaun. Musa asked for his brother Harun to help him, and Allah said yes. Allah told them to speak to Firaun gently.'], // Quran 20:24-36, 20:44
    ],
    questions: [
      { prompt: 'What did Musa’s staff turn into?', options: ['🐍 A snake', '🐦 A bird', '🐟 A fish'], answer: '🐍 A snake' },
      { prompt: 'Who did Musa ask for as a helper?', options: ['His brother Harun', 'A soldier', 'Nobody'], answer: 'His brother Harun' },
      { prompt: 'How did Allah tell them to speak to Firaun?', options: ['Gently', 'Rudely', 'Very loudly'], answer: 'Gently' },
    ],
  },
  {
    id: 'magicians', title: 'Musa and the Magicians', emoji: '🪄', explorer: true,
    pages: [
      ['🎪', 'Firaun did not believe Musa (peace be upon him). He called all his best magicians to beat him, on a big festival day.'], // Quran 20:58-60
      ['🪢', 'The magicians threw down their ropes and sticks. By their tricks, the ropes looked as if they were moving like snakes.'], // Quran 20:66
      ['💓', 'Musa felt afraid inside. Allah said: do not be afraid. Throw what is in your right hand.'], // Quran 20:67-69
      ['🪄', 'Musa threw his staff, and it swallowed up everything they had made!'], // Quran 7:117
      ['🤲', 'The magicians knew this was no trick. They fell down in sujud and said: we believe in the Lord of Harun and Musa.'], // Quran 20:70
    ],
    questions: [
      { prompt: 'What did the magicians throw down?', options: ['🪢 Ropes and sticks', '🪨 Stones', '🍎 Fruit'], answer: '🪢 Ropes and sticks' },
      { prompt: 'What did Musa’s staff do to the magic?', options: ['It swallowed up their tricks', 'It broke', 'It flew away'], answer: 'It swallowed up their tricks' },
      { prompt: 'What did the magicians do at the end?', options: ['They believed in Allah', 'They laughed', 'They ran away'], answer: 'They believed in Allah' },
    ],
  },
  {
    id: 'musa', title: 'Musa and the Sea', emoji: '🌊',
    pages: [
      ['👑', 'Firaun was a cruel king in Egypt who hurt the Children of Israel.'],
      ['🌙', 'Allah told Prophet Musa (peace be upon him) to lead the believers out of Egypt at night.'],
      ['🌊', 'They reached the sea, and Firaun’s army was coming behind them.'],
      ['🪵', 'Musa trusted Allah. Allah told him to strike the sea with his stick.'],
      ['🌊🛤️🌊', 'The sea split in two, with a dry path in the middle! The believers crossed safely.'],
    ],
    questions: [
      { prompt: 'What happened to the sea?', options: ['🌊🛤️🌊 It split in two', '🧊 It froze', '☀️ It dried up slowly'], answer: '🌊🛤️🌊 It split in two' },
      { prompt: 'What did Musa do when the army came?', options: ['He trusted Allah', 'He ran away alone', 'He gave up'], answer: 'He trusted Allah' },
      { prompt: 'Who was the cruel king?', options: ['Firaun', 'Musa', 'Nuh'], answer: 'Firaun' },
    ],
  },
  {
    id: 'ashura', title: 'Why We Fast on Ashura', emoji: '🌙', explorer: true,
    // Sahih al-Bukhari 2004
    pages: [
      ['🌊', 'Allah saved Musa (peace be upon him) and his people from Firaun by opening a path through the sea.'],
      ['🤲', 'To thank Allah, Musa fasted on that day. It is called the day of Ashura.'],
      ['🕌', 'Many, many years later, Prophet Muhammad (peace be upon him) came to the city of Madinah. He saw people there fasting on that day and asked them why.'],
      ['💬', 'They said: this is the day Allah saved Musa and his people. He said: we are closer to Musa than you are.'],
      ['🌙', 'So Prophet Muhammad (peace be upon him) fasted on Ashura and told the Muslims to fast too. Muslims still fast on Ashura today.'],
    ],
    questions: [
      { prompt: 'Why did Musa fast on Ashura?', options: ['To thank Allah for saving them', 'Because he had no food', 'Because he was sick'], answer: 'To thank Allah for saving them' },
      { prompt: 'Which city did Prophet Muhammad (peace be upon him) come to?', options: ['Madinah', 'Sydney', 'Cairo'], answer: 'Madinah' },
      { prompt: 'What do Muslims do on Ashura?', options: ['They fast', 'They build a boat', 'They climb a mountain'], answer: 'They fast' },
    ],
  },
  {
    id: 'springs', title: 'The Twelve Springs', emoji: '⛲', explorer: true,
    pages: [
      ['🏜️', 'After Allah saved them from Firaun, the people of Musa (peace be upon him) travelled through the desert. They became very thirsty.'],
      ['🪨', 'Allah told Musa: strike the rock with your staff.'], // Quran 2:60
      ['⛲', 'Twelve springs of water burst out of the rock, one for each of their twelve tribes. Everyone knew their own place to drink.'], // Quran 2:60, 7:160
      ['☁️', 'Allah shaded them with clouds, and sent down special food for them: manna and quails.'], // Quran 2:57
      ['🤲', 'Allah said: eat from the good things We have given you. We should always thank Allah for our food and water.'], // Quran 2:57
    ],
    questions: [
      { prompt: 'How many springs came out of the rock?', options: ['Twelve', 'Two', 'One hundred'], answer: 'Twelve' },
      { prompt: 'What did Musa strike the rock with?', options: ['🪄 His staff', '🔨 A hammer', '✋ His hand'], answer: '🪄 His staff' },
      { prompt: 'What shaded the people in the desert?', options: ['☁️ Clouds', '🌳 Trees', '⛺ Tents'], answer: '☁️ Clouds' },
    ],
  },
  {
    id: 'khidr', title: 'Musa and al-Khidr', emoji: '🚣', champion: true,
    // Quran 18:60-82; Sahih al-Bukhari 4726. The part about the boy is left out.
    pages: [
      ['🚶', 'Musa (peace be upon him) travelled a very long way to learn from a servant of Allah, al-Khidr. Allah had given him special knowledge.'],
      ['💬', 'Al-Khidr said: you will not be able to be patient with me. Musa said: in sha Allah, you will find me patient.'],
      ['⛵', 'Some people kindly let them ride on their boat. Then al-Khidr made a hole in it! Musa could not keep quiet.'],
      ['🧱', 'Next they came to a town where no one would give them food. Al-Khidr found a wall about to fall down, and he fixed it for free.'],
      ['💡', 'Then he explained. A king was taking every good boat, so the hole saved the boat for its poor owners. And under the wall was a treasure belonging to two orphans. He said: I did not do any of it by my own choice.'],
    ],
    questions: [
      { prompt: 'Why did al-Khidr make a hole in the boat?', options: ['So the king would not take it', 'To sink it', 'For fun'], answer: 'So the king would not take it' },
      { prompt: 'What was hidden under the wall?', options: ['A treasure for two orphans', 'A well', 'Nothing'], answer: 'A treasure for two orphans' },
      { prompt: 'What does the story of al-Khidr teach us?', options: ['Allah knows what we do not know', 'Never get on a boat', 'Walls are dangerous'], answer: 'Allah knows what we do not know' },
    ],
  },
  {
    id: 'jalut', title: 'Dawud and Jalut', emoji: '🪨', explorer: true,
    pages: [
      ['👑', 'The people of Bani Israel had a king called Talut. A huge army came against them, led by a mighty man called Jalut.'], // Quran 2:247-249
      ['🌊', 'Talut’s army was small. At a river Allah tested them, and only a few carried on.'], // Quran 2:249
      ['💪', 'The ones with strong faith said: how many times has a small group beaten a big group, by the permission of Allah!'], // Quran 2:249
      ['🤲', 'They made dua: Our Lord, pour patience on us and make our feet firm.'], // Quran 2:250
      ['⭐', 'Allah gave them victory, and Dawud (peace be upon him) defeated Jalut. Later Allah made Dawud a king and gave him wisdom.'], // Quran 2:251
    ],
    questions: [
      { prompt: 'Who defeated Jalut?', options: ['Dawud', 'Talut', 'Nobody'], answer: 'Dawud' },
      { prompt: 'Which army was smaller?', options: ['Talut’s army', 'Jalut’s army', 'They were the same'], answer: 'Talut’s army' },
      { prompt: 'What did the believers ask Allah for?', options: ['Patience and firm feet', 'Gold', 'More horses'], answer: 'Patience and firm feet' },
    ],
  },
  {
    id: 'dawud', title: 'Dawud the Hard Worker', emoji: '🔨', explorer: true,
    pages: [
      ['📖', 'Allah made Dawud (peace be upon him) a prophet and a king, and gave him a holy book called the Zabur.'], // Quran 17:55
      ['⛰️🐦', 'When Dawud praised Allah, the mountains and the birds praised Allah along with him.'], // Quran 34:10
      ['🔨', 'Allah made iron soft for Dawud and taught him to make strong armour to keep people safe.'], // Quran 34:10-11, 21:80
      ['🍞', 'Dawud was a king, but he only ate food he had paid for with his own work. Prophet Muhammad (peace be upon him) said: no one ever ate better food than food earned with their own hands.'], // Sahih al-Bukhari 2072
      ['🌙', 'Dawud fasted every second day. Prophet Muhammad (peace be upon him) said that is the fasting Allah loves most.'], // Sahih al-Bukhari 1131
    ],
    questions: [
      { prompt: 'What book did Allah give Dawud?', options: ['The Zabur', 'The Quran', 'The Torah'], answer: 'The Zabur' },
      { prompt: 'What praised Allah along with Dawud?', options: ['⛰️ The mountains and the birds', '🐟 The fish', '🌳 The trees'], answer: '⛰️ The mountains and the birds' },
      { prompt: 'What did Dawud make from iron?', options: ['Armour', 'Boats', 'Toys'], answer: 'Armour' },
    ],
  },
  {
    id: 'mothers', title: 'Sulayman and the Two Mothers', emoji: '👶', champion: true,
    // Sahih al-Bukhari 3427, Sahih Muslim 1720
    pages: [
      ['🐺', 'Two women each had a baby boy. A wolf came and took one of the babies. Each woman said: the baby that is left is mine!'],
      ['⚖️', 'They went to Prophet Dawud (peace be upon him), and he judged that the baby belonged to the older woman.'],
      ['💬', 'Then they came to his son Sulayman. He said: bring me a knife. I will cut the baby in two, so you can have half each.'],
      ['😢', 'The younger woman cried out: no, do not do it! May Allah have mercy on you. He is her baby!'],
      ['💡', 'So Sulayman knew the younger woman was the real mother. She would rather lose her baby than see him hurt. He gave the baby to her.'],
    ],
    questions: [
      { prompt: 'Who did Sulayman give the baby to?', options: ['The younger woman', 'The older woman', 'Neither of them'], answer: 'The younger woman' },
      { prompt: 'How did he know who the real mother was?', options: ['She would not let the baby be hurt', 'She was taller', 'She shouted the loudest'], answer: 'She would not let the baby be hurt' },
      { prompt: 'Was Sulayman really going to hurt the baby?', options: ['No, it was a wise test', 'Yes', 'The story does not say'], answer: 'No, it was a wise test' },
    ],
  },
  {
    id: 'ant', title: 'Sulayman and the Ant', emoji: '🐜',
    pages: [
      ['👑', 'Allah gave Prophet Sulayman (peace be upon him) a great kingdom. Allah even taught him the speech of the birds.'], // Quran 27:16
      ['🚩', 'One day Sulayman was marching with his huge army.'], // Quran 27:17
      ['🐜', 'They came to a valley of ants. One little ant said: O ants, go into your homes, so Sulayman and his army do not step on you without knowing!'], // Quran 27:18
      ['😊', 'Sulayman heard the little ant, and he smiled.'], // Quran 27:19
      ['🤲', 'He made dua: My Lord, help me to be thankful for the blessings You have given me and my parents.'], // Quran 27:19
    ],
    questions: [
      { prompt: 'Who warned the others?', options: ['🐜 A little ant', '🦁 A lion', '🐟 A fish'], answer: '🐜 A little ant' },
      { prompt: 'What did Sulayman do when he heard the ant?', options: ['He smiled', 'He got angry', 'He ran away'], answer: 'He smiled' },
      { prompt: 'What did Sulayman ask Allah to help him be?', options: ['Thankful', 'Rich', 'Tall'], answer: 'Thankful' },
    ],
  },
  {
    id: 'hoopoe', title: 'Hoopoe and the Queen', emoji: '🐦', explorer: true,
    pages: [
      ['🐦', 'Prophet Sulayman (peace be upon him) checked on his birds. One was missing: the hoopoe.'], // Quran 27:20
      ['👑', 'The hoopoe came back and said: I found a queen in the land of Saba. She has a mighty throne. She and her people bow down to the sun!'], // Quran 27:22-24
      ['✉️', 'Sulayman sent the hoopoe with a letter. It began: In the name of Allah, the Most Kind, the Most Merciful.'], // Quran 27:28-30
      ['🎁', 'The queen sent him gifts. Sulayman said: what Allah has given me is better than what He has given you.'], // Quran 27:35-36
      ['🤲', 'The queen came to see Sulayman herself. At the end she said: I submit, with Sulayman, to Allah, the Lord of all the worlds.'], // Quran 27:44
    ],
    questions: [
      { prompt: 'Which bird brought the news?', options: ['The hoopoe', 'The eagle', 'The parrot'], answer: 'The hoopoe' },
      { prompt: 'What were the queen’s people bowing to?', options: ['☀️ The sun', '🌊 The sea', '🌳 A tree'], answer: '☀️ The sun' },
      { prompt: 'How did Sulayman’s letter begin?', options: ['In the name of Allah', 'Dear Queen', 'Hello'], answer: 'In the name of Allah' },
    ],
  },
  {
    id: 'maryam', title: 'Maryam’s Gift of Food', emoji: '🍇',
    pages: [
      ['🤲', 'Before Maryam was born, her mother promised that her baby would serve Allah. She named her Maryam and asked Allah to protect her.'], // Quran 3:35-36
      ['🏠', 'Prophet Zakariyya (peace be upon him) looked after Maryam. She loved to worship Allah in her prayer room.'], // Quran 3:37
      ['🍇', 'Every time Zakariyya came in to see her, he found food with her.'], // Quran 3:37
      ['💬', 'He asked: Maryam, where did this come from? She said: it is from Allah. Allah gives to whoever He wills, without counting.'], // Quran 3:37
      ['👶', 'Right there, Zakariyya made dua for a good child, even though he was very old. And Allah gave him a son, Yahya.'], // Quran 3:38-39
    ],
    questions: [
      { prompt: 'Who looked after Maryam?', options: ['Zakariyya', 'Nuh', 'Yusuf'], answer: 'Zakariyya' },
      { prompt: 'Where did Maryam say her food came from?', options: ['From Allah', 'From the shop', 'From the garden'], answer: 'From Allah' },
      { prompt: 'What was the name of Zakariyya’s son?', options: ['Yahya', 'Yusuf', 'Harun'], answer: 'Yahya' },
    ],
  },
  {
    id: 'isa1', title: 'Baby Isa Speaks', emoji: '🌴', explorer: true,
    pages: [
      ['✨', 'An angel told Maryam that Allah would give her a son, Isa (peace be upon him). He would be born without a father. When Allah wants something, He only says: Be, and it is.'], // Quran 19:19-21, 3:47
      ['🌴', 'When the baby was coming, Maryam rested by a palm tree. A voice called: do not be sad. Your Lord has put a stream below you. Shake the tree, and fresh dates will fall for you.'], // Quran 19:23-25
      ['👶', 'Maryam carried the baby to her people. They were shocked. She just pointed to the baby.'], // Quran 19:27-29
      ['💬', 'And baby Isa spoke! He said: I am the servant of Allah. He has given me the Book and made me a prophet.'], // Quran 19:30
      ['🤍', 'He said: Allah has made me blessed wherever I am. He has told me to pray, to give charity, and to be good to my mother.'], // Quran 19:31-32
    ],
    questions: [
      { prompt: 'What fell from the palm tree for Maryam?', options: ['🌴 Fresh dates', '🍎 Apples', '🍃 Leaves'], answer: '🌴 Fresh dates' },
      { prompt: 'What was the first thing baby Isa said?', options: ['I am the servant of Allah', 'I am hungry', 'Hello everyone'], answer: 'I am the servant of Allah' },
      { prompt: 'Who did Isa say he must be good to?', options: ['His mother', 'The king', 'Nobody'], answer: 'His mother' },
    ],
  },
  {
    id: 'isa2', title: 'Isa and His Miracles', emoji: '✨', champion: true,
    pages: [
      ['☝️', 'Prophet Isa (peace be upon him) told his people: Allah is my Lord and your Lord, so worship Him.'], // Quran 3:51
      ['🐦', 'By the permission of Allah, he made the shape of a bird from clay and breathed into it, and it became a real bird.'], // Quran 3:49
      ['🤲', 'By the permission of Allah, he healed people who were born blind and people who were very sick.'], // Quran 3:49
      ['🍽️', 'His helpers said: we are the helpers of Allah. They asked for a table of food from heaven. Isa made dua, and Allah answered.'], // Quran 3:52, 5:112-115
      ['☁️', 'His enemies wanted to kill him, but they did not. Allah raised Isa up to Himself. Prophet Muhammad (peace be upon him) told us that Isa will come back one day.'], // Quran 4:157-158; Sahih al-Bukhari 3448
    ],
    questions: [
      { prompt: 'What did Isa make from clay, by Allah’s permission?', options: ['🐦 A bird', '🐪 A camel', '⛵ A boat'], answer: '🐦 A bird' },
      { prompt: 'Who gave Isa the power to do miracles?', options: ['Allah', 'The king', 'Isa himself'], answer: 'Allah' },
      { prompt: 'What happened to Isa in the end?', options: ['Allah raised him up', 'He was lost at sea', 'Nobody knows'], answer: 'Allah raised him up' },
    ],
  },
  {
    id: 'amin', title: 'Al-Amin, the Trustworthy', emoji: '🕋', champion: true,
    pages: [
      ['🕋', 'Before he became a Prophet, Muhammad (peace be upon him) was known in Makkah as Al-Amin: the trustworthy one.'],
      ['🧱', 'When the Kaaba was being rebuilt, the tribes argued about who would put the Black Stone back in its place.'],
      ['🚪', 'They agreed that the next man to walk in would decide. It was Muhammad (peace be upon him).'],
      ['🧣', 'He put the stone on a cloth, and asked a leader from every tribe to hold the edge and lift it together.'],
      ['🤝', 'Then he placed the stone himself. Everyone was happy, and a fight was avoided.'],
    ],
    questions: [
      { prompt: 'What did the people of Makkah call him?', options: ['Al-Amin, the trustworthy', 'The strong one', 'The rich one'], answer: 'Al-Amin, the trustworthy' },
      { prompt: 'How did he stop the tribes from fighting?', options: ['Every tribe lifted the cloth together', 'He chose his own tribe', 'He left the stone on the ground'], answer: 'Every tribe lifted the cloth together' },
      { prompt: 'What can we learn from this story?', options: ['Be honest and fair, and bring people together', 'Always win arguments', 'Stay away from others'], answer: 'Be honest and fair, and bring people together' },
    ],
  },
  {
    id: 'heavens', title: 'The Seven Heavens', emoji: '🌌', champion: true,
    // Sahih Muslim 162; Quran 17:1
    pages: [
      ['🌌', 'One night, Allah took Prophet Muhammad (peace be upon him) on an amazing journey, from Makkah to Jerusalem and then up through the seven heavens. In each heaven a prophet welcomed him.'],
      ['⭐', 'In the first heaven was Adam. In the second were the cousins Isa and Yahya. In the third was Yusuf, who was given half of all beauty.'],
      ['⭐⭐', 'In the fourth heaven was Idris. In the fifth was Harun. In the sixth was Musa. In the seventh was Ibrahim. Peace be upon them all.'],
      ['🤲', 'Allah gave the Muslims fifty prayers a day. On the way down, Musa said: your people will not manage that. Go back and ask your Lord to make it lighter.'],
      ['🕌', 'Prophet Muhammad (peace be upon him) went back again and again, until it was five prayers a day. And Allah gives the reward of fifty for them!'],
    ],
    questions: [
      { prompt: 'Which prophet was in the first heaven?', options: ['Adam', 'Musa', 'Ibrahim'], answer: 'Adam' },
      { prompt: 'Who said to ask for the prayers to be made lighter?', options: ['Musa', 'Yusuf', 'Idris'], answer: 'Musa' },
      { prompt: 'How many prayers do we pray each day?', options: ['Five', 'Fifty', 'Seven'], answer: 'Five' },
    ],
  },
  {
    id: 'hijrah', title: 'The Hijrah to Madinah', emoji: '🐪', champion: true,
    pages: [
      ['🌙', 'The leaders of Makkah tried to hurt the Prophet (peace be upon him) and the Muslims. Allah allowed them to move to Madinah. This journey is called the Hijrah.'],
      ['🐪🏜️', 'The Prophet left at night with his best friend, Abu Bakr.'],
      ['⛰️', 'They hid in the cave of Thawr for three days while people searched for them.'],
      ['💚', 'Abu Bakr was worried. The Prophet said: Do not be sad, Allah is with us.'], // Quran 9:40
      ['🌴🏡', 'They reached Madinah safely, and the people welcomed them with great joy.'],
    ],
    questions: [
      { prompt: 'Who travelled with the Prophet on the Hijrah?', options: ['Abu Bakr', 'Firaun', 'Nuh'], answer: 'Abu Bakr' },
      { prompt: 'Which city did they travel to?', options: ['Madinah', 'Egypt', 'Makkah'], answer: 'Madinah' },
      { prompt: 'What did the Prophet say to Abu Bakr in the cave?', options: ['Do not be sad, Allah is with us', 'Let’s go back home', 'We should hide forever'], answer: 'Do not be sad, Allah is with us' },
    ],
  },
];

export default storyGame({ id: 'stories', title: 'Prophet Stories', emoji: '📜', noRun: true }, STORIES);

/* A read-to-me story game: pick a story, hear it page by page, then a few questions.
   Story Time (storytime.js) uses it too. */
export function storyGame(meta, stories) {
  return {
  ...meta,
  bands: ['little', 'explorer', 'champion'],

  start(ctx) {
    const { root, band } = ctx;
    const list = stories.filter(s => band === 'champion' || (!s.champion && !(band === 'little' && s.explorer)));
    const qCount = { little: 1, explorer: 2, champion: 3 }[band];

    // Choose a story.
    const intro = 'Pick a story to hear.';
    root.replaceChildren(
      el('div', { class: 'prompt' },
        el('button', { class: 'icon-btn', 'aria-label': 'Say it again', onclick: () => speak(intro) }, '🔊'),
        el('p', {}, intro)),
      el('div', { class: 'tile-grid' }, list.map(s =>
        el('button', { class: 'tile', onclick: () => { sfx.tap(); tell(s); } },
          el('span', { class: 'emoji' }, s.emoji),
          el('span', { class: 'label', style: 'font-size:1.5rem' }, s.title)))),
    );
    speak(intro);

    function tell(story) {
      let page = 0;
      draw();

      function draw() {
        const [scene, text] = story.pages[page];
        const last = page === story.pages.length - 1;
        root.replaceChildren(
          el('div', { class: 'story-page' },
            el('div', { class: 'scene' }, scene),
            el('p', {}, text),
            el('div', { class: 'dots' }, story.pages.map((_, i) =>
              el('span', { class: i < page ? 'dot done' : i === page ? 'dot now' : 'dot' })))),
          el('div', { class: 'row' },
            el('button', { class: 'big-btn secondary', onclick: () => speak(text) }, '🔊 Again'),
            page > 0 ? el('button', { class: 'big-btn secondary', onclick: () => { page--; draw(); } }, '◀ Back') : null,
            el('button', { class: 'big-btn', onclick: () => (last ? quiz() : (page++, draw())) }, last ? 'Questions ▶' : 'Next ▶')),
        );
        speak(text);
      }

      function quiz() {
        const questions = story.questions.slice(0, qCount);
        runQuiz(root, questions, mistakes =>
          ctx.finish(starsFrom(mistakes, band), `You learned the story of ${story.title}!`));
      }
    }
  },
};
}
