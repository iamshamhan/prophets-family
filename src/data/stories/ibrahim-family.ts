import type { Story } from '../schema'
import { bukhari, q, STORIES } from './sources'

export const ibrahimFamily: Story[] = [
  {
    id: 'lut', status: 'draft',
    summary: 'Lut (AS) believed in the message of Ibrahim (AS), and was sent to a people who did shameful acts openly and robbed travellers. They rejected him, and Allah saved him.',
    sections: [
      { title: 'Believing, then leaving home', body: 'The Quran says that Lut (AS) believed Ibrahim (AS). Allah saved them both and brought them to a blessed land. Historians report that Lut (AS) was his nephew.', sources: [q('29:26'), q('21:71'), STORIES] },
      { title: 'His call', body: 'He warned his people about men approaching men with desire, about robbing on the roads, and about doing wrong in their gatherings. They threatened to drive him out.', sources: [q('29:28-30'), q('26:160-169')] },
      { title: 'The night of leaving', body: 'Angels came to him as guests, and told him to leave at night with his family. His wife stayed with those who were punished. The town was destroyed in the morning.', sources: [q('11:77-83'), q('15:61-74')] },
    ],
    verses: ['29:26', '21:74'],
    lessons: ['Hold to what is right, even when your whole town disagrees.', 'Being close to a good person does not replace your own faith.'],
  },
  {
    id: 'ismail', status: 'draft',
    summary: 'Ismail (AS) grew up in the valley of Makkah. He was true to his promise, and raised the foundations of the Kaaba with his father. Muhammad ﷺ descends from him.',
    sections: [
      { title: 'A child in the valley', body: 'Ibrahim (AS) left Hajar (AS) and the baby Ismail (AS) in Makkah by Allah’s command. Allah gave them the water of Zamzam, and a tribe called Jurhum settled near them.', sources: [q('14:37'), bukhari(3364)] },
      { title: 'Building with his father', body: 'When Ismail (AS) was grown, his father told him of Allah’s command to build a House. Ismail (AS) brought the stones while Ibrahim (AS) built, and they prayed together as they worked.', sources: [q('2:127-129'), bukhari(3364)] },
      { title: 'True to his promise', body: 'The Quran praises him as true to his promise, a messenger and a prophet. He told his people to pray and to give charity.', sources: [q('19:54-55')] },
    ],
    verses: ['19:54', '2:127'],
    lessons: ['Keep your promises.', 'Good work done with family is a blessing.'],
  },
  {
    id: 'ishaq', status: 'draft',
    summary: 'Ishaq (AS) was good news brought by angels to Ibrahim (AS) and Sarah (AS) in their old age. He was a prophet, and the father of Yaqub (AS).',
    sections: [
      { title: 'Good news in old age', body: 'Angels came as guests to Ibrahim (AS). They gave Sarah (AS) the news of a son, Ishaq, and after him Yaqub. She was amazed, as they were both old. The angels told her that this was the command of Allah.', sources: [q('11:69-73'), q('51:24-30')] },
      { title: 'A blessed prophet', body: 'Allah called him a prophet from among the righteous, and blessed him and his father. Many prophets came from his family.', sources: [q('37:112-113'), q('29:27')] },
    ],
    verses: ['11:71', '37:112'],
    lessons: ['Nothing is too late for the mercy of Allah.'],
  },
  {
    id: 'yaqub', status: 'draft',
    summary: 'Yaqub (AS), also called Israil, was the father of Yusuf (AS) and his brothers. He met long grief with a beautiful patience.',
    sections: [
      { title: 'A father’s grief', body: 'His sons came home with false blood on the shirt of Yusuf (AS). Yaqub (AS) did not believe their story. He chose beautiful patience and asked Allah for help.', sources: [q('12:16-18')] },
      { title: 'He never lost hope', body: 'Years later he lost another son’s company too, and his eyes turned white from sorrow. He complained only to Allah, and told his sons not to despair of Allah’s mercy.', sources: [q('12:83-87')] },
      { title: 'Together again', body: 'When the shirt of Yusuf (AS) was placed over his face, his sight returned. The family was brought together in Egypt.', sources: [q('12:93-100')] },
      { title: 'His last question', body: 'As death came near, he asked his sons whom they would worship after him. They answered: the God of his fathers, one God.', sources: [q('2:133')] },
    ],
    verses: ['12:18', '12:86', '12:87'],
    lessons: ['Sadness is not weak faith.', 'Take your grief to Allah, and keep hope alive.'],
  },
  {
    id: 'yusuf', status: 'draft',
    summary: 'Yusuf (AS) was thrown into a well by his brothers, sold in Egypt and jailed though he was innocent. Allah raised him to high office, and he forgave them.',
    sections: [
      { title: 'A dream and a well', body: 'As a boy, Yusuf (AS) dreamed that eleven stars, the sun and the moon bowed to him. His brothers were jealous of their father’s love for him. They put him in a well, and travellers took him and sold him in Egypt.', sources: [q('12:4-20')] },
      { title: 'Tested in Egypt', body: 'The wife of his master tried to tempt him. He sought refuge in Allah and ran from her. Though he was innocent, he was put in prison.', sources: [q('12:21-35')] },
      { title: 'From prison to power', body: 'In prison he called others to Allah and explained their dreams. He explained the dream of the king: seven good years, then seven hard years. The king freed him, and he was placed over the storehouses of the land.', sources: [q('12:36-56')] },
      { title: 'Forgiveness', body: 'His brothers came to Egypt for food and did not know him. When he told them who he was, he did not blame them, and asked Allah to forgive them. His parents and brothers bowed to him, and the dream came true.', sources: [q('12:58-100')] },
    ],
    verses: ['12:4', '12:90', '12:92'],
    lessons: ['Patience and being mindful of Allah are never wasted.', 'Forgive when you have the power to punish.', 'Envy can break a family. Mercy can mend it.'],
  },
  {
    id: 'ayyub', status: 'draft',
    summary: 'Ayyub (AS) suffered illness and loss with patience. He called on Allah gently, and Allah healed him and gave back his family, and more.',
    sections: [
      { title: 'His trial', body: 'The Quran says that hardship touched Ayyub (AS). Many detailed stories are told about his illness, but not all of them are reliable. What is certain is that he was patient.', sources: [q('21:83'), q('38:41'), STORIES] },
      { title: 'His prayer, and the answer', body: 'He called to his Lord, the Most Merciful of those who show mercy. Allah told him to strike the ground with his foot, and cool water came out for washing and drinking. Allah returned his family to him, and as many more with them.', sources: [q('21:83-84'), q('38:42-44')] },
      { title: 'Still hoping for more', body: 'In a hadith, golden locusts fell on him while he was bathing, and he gathered them. He said that he could never do without the blessing of his Lord.', sources: [bukhari(3391)] },
    ],
    verses: ['21:83', '21:84', '38:44'],
    lessons: ['Ask Allah for relief. Patience does not mean staying silent.', 'Illness is not a sign that Allah has left you.'],
  },
  {
    id: 'shuayb', status: 'draft',
    summary: 'Shuayb (AS) was sent to Madyan, a people of trade who cheated in weight and measure. He called them to worship Allah and to deal fairly.',
    sections: [
      { title: 'Fair measure', body: 'Shuayb (AS) told his people to worship Allah, to give full measure and weight, and not to cheat people of what was theirs.', sources: [q('7:85'), q('11:84-86')] },
      { title: 'Their answer', body: 'They mocked his prayer and told him that only his family protected him from being stoned. He told them that he wanted only to put things right, as far as he was able.', sources: [q('11:87-93')] },
      { title: 'The end of Madyan', body: 'They threatened to drive out the believers. Then the punishment came. Shuayb (AS) and those who believed were saved.', sources: [q('7:88-93'), q('11:94-95')] },
    ],
    verses: ['11:85', '11:88'],
    lessons: ['Honest business is part of faith.', 'Practise what you ask of others.'],
  },
]
