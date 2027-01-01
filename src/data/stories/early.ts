import type { Story } from '../schema'
import { bukhari, q, STORIES } from './sources'

export const early: Story[] = [
  {
    id: 'adam', status: 'draft',
    summary: 'Adam (AS) was the first human being and the first prophet. Allah created him from clay, taught him the names of things, and accepted his repentance when he slipped.',
    sections: [
      { title: 'Created from clay', body: 'Allah told the angels that He would place someone on the earth, generation after generation. He created Adam (AS) from clay, and taught him the names of all things.', sources: [q('2:30-33'), q('38:71-72')] },
      { title: 'Iblis refuses', body: 'The angels were commanded to bow to Adam (AS), and they did. Iblis refused out of pride, saying that he was made of fire and was better. He was sent away, and became an open enemy to people.', sources: [q('7:11-18')] },
      { title: 'The tree, and forgiveness', body: 'Adam (AS) and his wife lived in the Garden and were told not to approach one tree. Satan deceived them both, and they ate from it. They turned to Allah together, asking for mercy, and He forgave them. Then they came to live on the earth.', sources: [q('7:19-25'), q('2:35-38')] },
      { title: 'His two sons', body: 'The Quran tells of two sons of Adam (AS) who each made an offering. One was accepted, and the other son killed his brother out of envy, then was full of regret.', sources: [q('5:27-31')] },
    ],
    verses: ['2:31', '7:23'],
    lessons: ['Everyone makes mistakes. The best response is to turn back to Allah.', 'Pride ruined Iblis. Humility saved Adam (AS).', 'All people are one family.'],
  },
  {
    id: 'idris', status: 'draft',
    summary: 'Idris (AS) is described in the Quran as a man of truth and a prophet, whom Allah raised to a high station.',
    sections: [
      { title: 'What the Quran tells us', body: 'The Quran mentions him by name twice. It calls him truthful, a prophet, and one of the patient. It does not give a long story of his life.', sources: [q('19:56-57'), q('21:85')] },
      { title: 'On the Night Journey', body: 'In the hadith of the Night Journey, Muhammad ﷺ greeted Idris (AS) in the fourth heaven.', sources: [bukhari(3887)] },
      { title: 'What is less certain', body: 'Many historians place him between Adam (AS) and Nuh (AS), and some say that he was the first to write with a pen. Scholars differ about his time, so his star has no line.', sources: [STORIES] },
    ],
    verses: ['19:56', '19:57'],
    lessons: ['Truthfulness and patience raise a person.', 'It is honest to say when something is not known.'],
  },
  {
    id: 'nuh', status: 'draft',
    summary: 'Nuh (AS) called his people to Allah for 950 years. Few believed. Allah told him to build an ark, and saved him and the believers from the flood.',
    sections: [
      { title: 'A long and patient call', body: 'Nuh (AS) called his people by night and by day, in public and in private. They covered their ears and turned away. He stayed among them for 950 years.', sources: [q('71:5-9'), q('29:14')] },
      { title: 'Building the ark', body: 'Allah told him to build a ship. Leaders who passed by mocked him, but he kept working. He took on board pairs of animals, and those who believed.', sources: [q('11:36-40')] },
      { title: 'The flood', body: 'Water came from the sky and from the earth. Nuh (AS) called to his son to come aboard, but his son refused and was drowned. When the flood ended, the ark came to rest on Al-Judi.', sources: [q('11:41-47'), q('54:11-14')] },
    ],
    verses: ['29:14', '11:41', '71:10'],
    lessons: ['Success is in being faithful, not in numbers.', 'Keep doing what is right, even when people laugh.', 'Each person must choose faith for themselves.'],
  },
  {
    id: 'hud', status: 'draft',
    summary: 'Hud (AS) was sent to Ad, a powerful people who became proud of their strength. They refused his warning, and a fierce wind ended them.',
    sections: [
      { title: 'A strong nation', body: 'The people of Ad lived after the people of Nuh (AS), and were given great strength. They built on high places and asked who could be mightier than them.', sources: [q('7:69'), q('26:128-130'), q('41:15')] },
      { title: 'His call', body: 'Hud (AS) asked them to worship Allah alone and to seek His forgiveness. He wanted no payment. They called him foolish, and he put his trust in Allah.', sources: [q('11:50-57'), q('7:65-68')] },
      { title: 'The wind', body: 'They saw a cloud and thought that it brought rain. It was a violent wind that lasted seven nights and eight days. Hud (AS) and the believers were saved.', sources: [q('46:24-25'), q('69:6-7'), q('11:58')] },
    ],
    verses: ['11:52', '11:56'],
    lessons: ['Strength is a gift, not a reason for pride.', 'Trust in Allah gives courage.'],
  },
  {
    id: 'salih', status: 'draft',
    summary: 'Salih (AS) was sent to Thamud, who carved homes in the mountains. Allah gave them a she-camel as a sign, but they killed her.',
    sections: [
      { title: 'Homes in the rock', body: 'Thamud came after Ad. They built palaces on the plains and carved homes from the mountains. Salih (AS) reminded them that these were blessings from Allah.', sources: [q('7:73-74'), q('26:146-149')] },
      { title: 'The she-camel', body: 'The she-camel was a clear sign. She had her day to drink, and the people had theirs. Salih (AS) warned them not to harm her.', sources: [q('26:155-156'), q('11:64')] },
      { title: 'The warning comes true', body: 'They killed the she-camel. Salih (AS) gave them three days. Then a terrible blast took those who had done wrong, and Allah saved Salih (AS) and those who believed.', sources: [q('11:65-68')] },
    ],
    verses: ['11:61', '7:73'],
    lessons: ['Be thankful for comfort and skill.', 'Respect what Allah has made sacred, including His creatures.'],
  },
]
