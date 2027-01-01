import type { Story } from '../schema'
import { bukhari, q, STORIES } from './sources'

export const israel: Story[] = [
  {
    id: 'harun', status: 'draft',
    summary: 'Harun (AS) was the brother of Musa (AS). Allah made him a prophet and a helper in the mission to Pharaoh.',
    sections: [
      { title: 'An answered prayer', body: 'Musa (AS) asked Allah to send his brother with him, because Harun (AS) was clearer in speech. Allah made him a prophet, and they went to Pharaoh together.', sources: [q('28:34-35'), q('20:29-36'), q('19:53')] },
      { title: 'The golden calf', body: 'While Musa (AS) was away, some of the people began to worship a calf. Harun (AS) warned them, but they overpowered him and nearly killed him. Musa (AS) prayed for them both.', sources: [q('20:90-94'), q('7:150-151')] },
    ],
    verses: ['19:53', '20:90'],
    lessons: ['Be a strength to your brother or sister.', 'Speak against wrong, and work to keep people together.'],
  },
  {
    id: 'musa', status: 'draft',
    summary: 'Musa (AS) was saved as a baby from Pharaoh, then sent back to face him. Allah spoke to him directly, parted the sea for him, and gave him the Torah.',
    sections: [
      { title: 'The baby in the river', body: 'Pharaoh was killing the sons of the Children of Israel. Allah inspired the mother of Musa (AS) to place him in the river. The family of Pharaoh picked him up, and Allah returned him to his mother to be nursed.', sources: [q('28:4-13')] },
      { title: 'Madyan', body: 'As a man, he struck someone and killed him without meaning to, and asked Allah for forgiveness. He fled to Madyan, helped two women to water their flock, and married one of them.', sources: [q('28:15-28')] },
      { title: 'The fire on the mountain', body: 'Travelling with his family, he saw a fire near Mount Tur. There Allah spoke to him, gave him signs, and sent him to Pharaoh with his brother Harun (AS).', sources: [q('20:9-48'), q('28:29-35')] },
      { title: 'Before Pharaoh', body: 'Pharaoh gathered his magicians. The staff of Musa (AS) swallowed what they had made. The magicians knew that this was not magic, and they believed.', sources: [q('20:56-73'), q('7:106-126')] },
      { title: 'The sea', body: 'Musa (AS) led his people out at night, and Pharaoh followed. With the sea in front of them, Musa (AS) said that his Lord was with him. Allah parted the sea. Musa (AS) and his people were saved, and Pharaoh was drowned.', sources: [q('26:52-67')] },
      { title: 'The Torah', body: 'Allah called him to the mountain for forty nights, and gave him the tablets with guidance. He led his people through many tests afterwards.', sources: [q('7:142-145'), q('5:20-26')] },
    ],
    verses: ['20:14', '20:25', '26:62'],
    lessons: ['Allah can bring safety from the place you fear most.', 'Ask for help, and share good work with others.', 'No ruler is greater than the truth.'],
  },
  {
    id: 'dhul-kifl', status: 'draft',
    summary: 'The Quran names Dhul-Kifl among the patient and the outstanding. Little else about him is certain.',
    sections: [
      { title: 'What the Quran tells us', body: 'He is mentioned with Ismail (AS) and Idris (AS) as one of the patient, and with Ismail (AS) and Al-Yasa (AS) as one of the outstanding.', sources: [q('21:85-86'), q('38:48')] },
      { title: 'What is less certain', body: 'Because he is named alongside prophets, most scholars count him as one. Some said that he was a righteous man and a just judge. His family and his time are not known for certain.', sources: [STORIES] },
    ],
    verses: ['21:85', '38:48'],
    lessons: ['Allah knows your patience, even if history does not record it.'],
  },
  {
    id: 'dawud', status: 'draft',
    summary: 'Dawud (AS) defeated Jalut, and became a prophet and king. He was given the Zabur, and the mountains and birds praised Allah with him.',
    sections: [
      { title: 'Facing Jalut', body: 'A small group of believers under Talut met the army of Jalut. They prayed for patience and firm feet. Dawud (AS) killed Jalut, and Allah gave him kingship and wisdom.', sources: [q('2:249-251')] },
      { title: 'Praise and craft', body: 'The mountains and the birds praised Allah along with him. Allah softened iron for him, and taught him to make coats of armour. He was given the Zabur.', sources: [q('34:10-11'), q('21:79-80'), q('17:55')] },
      { title: 'A just ruler', body: 'Allah told him to judge between people in truth and not to follow desire. When he felt that he had been tested, he bowed down and asked for forgiveness.', sources: [q('38:21-26')] },
    ],
    verses: ['2:251', '34:10', '38:26'],
    lessons: ['A small group with faith can overcome a large one.', 'Leadership means justice.'],
  },
  {
    id: 'sulayman', status: 'draft',
    summary: 'Sulayman (AS), son of Dawud (AS), was given a kingdom like no other. He understood the birds, and the wind and jinn served him. He stayed thankful.',
    sections: [
      { title: 'The ant', body: 'Marching with his armies, he heard an ant warn the others to go into their homes. He smiled, and asked Allah to help him be thankful.', sources: [q('27:16-19')] },
      { title: 'The Queen of Saba', body: 'The hoopoe brought news of a queen whose people worshipped the sun. Sulayman (AS) sent her a letter, and refused her gifts. She came to him, saw the signs, and submitted to Allah.', sources: [q('27:20-44')] },
      { title: 'A kingdom from Allah', body: 'He asked for a kingdom that no one after him would have. The wind carried his command, and jinn worked for him. He was still leaning on his staff when he died, and the jinn did not know until a creature ate through it.', sources: [q('38:35-40'), q('34:12-14')] },
    ],
    verses: ['27:16', '27:19', '38:35'],
    lessons: ['The more you have, the more thankful you should be.', 'Listen to even the smallest voice.'],
  },
  {
    id: 'ilyas', status: 'draft',
    summary: 'Ilyas (AS) called his people to leave the idol Baal and worship Allah, the best of creators.',
    sections: [
      { title: 'His call', body: 'He asked his people how they could call upon Baal and leave the best of creators, their Lord and the Lord of their forefathers. Most of them denied him, except the sincere servants of Allah.', sources: [q('37:123-128')] },
      { title: 'Peace upon him', body: 'Allah left good mention of him among later generations, and counted him among the righteous.', sources: [q('37:129-132'), q('6:85')] },
    ],
    verses: ['37:125', '37:126'],
    lessons: ['Ask honest questions about what people follow.', 'Sincere people may be few, but Allah knows them.'],
  },
  {
    id: 'al-yasa', status: 'draft',
    summary: 'Al-Yasa (AS) is named twice in the Quran, among those Allah preferred and among the outstanding.',
    sections: [
      { title: 'What the Quran tells us', body: 'He is named with Ismail, Yunus and Lut (AS) as preferred over the worlds, and with Ismail (AS) and Dhul-Kifl as one of the outstanding.', sources: [q('6:86'), q('38:48')] },
      { title: 'What is less certain', body: 'Historians report that he came after Ilyas (AS) and carried on his call among the Children of Israel. The Quran does not give these details.', sources: [STORIES] },
    ],
    verses: ['6:86', '38:48'],
    lessons: ['Carrying on good work that someone else began is an honour.'],
  },
  {
    id: 'yunus', status: 'draft',
    summary: 'Yunus (AS) left his people before he was given permission, and was swallowed by a great fish. He called to Allah from the darkness, and was saved.',
    sections: [
      { title: 'The ship and the fish', body: 'He left his people in anger and boarded a loaded ship. Lots were drawn, he lost, and the great fish swallowed him.', sources: [q('21:87'), q('37:139-142')] },
      { title: 'A prayer in the dark', body: 'Inside the darkness he said that there is no god except Allah, that Allah is perfect, and that he himself had done wrong. Allah answered him and saved him from his distress.', sources: [q('21:87-88'), q('37:143-144')] },
      { title: 'A second chance', body: 'He was cast onto the shore, ill, and a plant grew over him for shade. He was sent to a hundred thousand people or more. They believed, and the punishment was lifted from them.', sources: [q('37:145-148'), q('10:98')] },
    ],
    verses: ['21:87', '21:88'],
    lessons: ['No place is too dark for prayer.', 'Do not give up on people too soon.'],
  },
  {
    id: 'zakariyya', status: 'draft',
    summary: 'Zakariyya (AS) took care of Maryam (AS). In old age he prayed quietly for a child, and Allah gave him Yahya (AS).',
    sections: [
      { title: 'Guardian of Maryam', body: 'He was given the care of Maryam (AS). Each time he entered her place of prayer, he found food with her. She told him that it was from Allah.', sources: [q('3:37'), q('3:44')] },
      { title: 'A quiet prayer', body: 'His bones had grown weak and his hair white, and his wife could not have children. He asked Allah for an heir, and was given news of a son named Yahya. His sign was that he would not speak to people for three nights.', sources: [q('19:2-11'), q('3:38-41')] },
    ],
    verses: ['19:4', '21:89'],
    lessons: ['Quiet prayers are heard.', 'Caring for someone else’s child is noble work.'],
  },
  {
    id: 'yahya', status: 'draft',
    summary: 'Yahya (AS) was given wisdom while still a boy. He was gentle, pure, and kind to his parents.',
    sections: [
      { title: 'A new name', body: 'Allah Himself named him Yahya, a name given to no one before him.', sources: [q('19:7')] },
      { title: 'Wise and gentle', body: 'He was told to hold firmly to the scripture, and was given wisdom as a child. He was mindful of Allah, dutiful to his parents, and never harsh.', sources: [q('19:12-15')] },
      { title: 'With Isa (AS)', body: 'He confirmed a word from Allah, which scholars explain as Isa (AS). On the Night Journey, Muhammad ﷺ met the two of them together in the second heaven.', sources: [q('3:39'), bukhari(3887)] },
    ],
    verses: ['19:7', '19:12'],
    lessons: ['Young people can carry great wisdom.', 'Strength and gentleness belong together.'],
  },
  {
    id: 'isa', status: 'draft',
    summary: 'Isa (AS) is the Messiah, son of Maryam (AS). He was born without a father by Allah’s command, spoke as a baby, and healed by Allah’s permission. Muslims believe that Allah raised him to Himself.',
    sections: [
      { title: 'The news to Maryam', body: 'An angel brought Maryam (AS) the news of a pure son. She asked how this could be, as no man had touched her. She was told that it is easy for Allah. The Quran compares his creation to that of Adam (AS).', sources: [q('19:16-21'), q('3:45-47'), q('3:59')] },
      { title: 'Words from the cradle', body: 'When Maryam (AS) returned with her baby, people accused her. She pointed to him, and he spoke. He said that he was a servant of Allah, who had given him scripture and made him a prophet.', sources: [q('19:27-33')] },
      { title: 'Signs and the Injil', body: 'By Allah’s permission he healed the blind and the leper, and brought the dead to life. He was given the Injil, and called the Children of Israel to worship Allah alone.', sources: [q('3:48-51'), q('5:110')] },
      { title: 'Raised up', body: 'The Quran says that they did not kill him or crucify him, but that Allah raised him to Himself. He also gave news of a messenger to come after him, named Ahmad.', sources: [q('4:157-158'), q('61:6')] },
    ],
    verses: ['19:30', '3:59', '61:6'],
    lessons: ['Allah creates as He wills.', 'The greatest honour is to be a servant of Allah.', 'Honour your mother.'],
  },
]
