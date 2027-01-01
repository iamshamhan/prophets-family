import type { Story } from '../schema'
import { bukhari, q, SIRAH } from './sources'

export const muhammad: Story = {
  id: 'muhammad',
  status: 'draft',
  summary:
    'Muhammad ﷺ is the last of the prophets, a descendant of Ibrahim (AS) through Ismail (AS). He was sent with the Quran as a mercy to all the worlds.',
  sections: [
    { title: 'An orphan in Makkah', body: 'His father Abdullah died before he was born, and his mother Aminah died when he was a small child. His grandfather Abd al-Muttalib cared for him, and then his uncle Abu Talib. The Quran reminds him that Allah found him an orphan and gave him shelter.', sources: [q('93:6-8'), SIRAH] },
    { title: 'The first revelation', body: 'He used to spend time alone in worship in the cave of Hira. There the angel came to him with the first words of revelation: a command to read in the name of his Lord. He went home trembling, and Khadijah (RA) comforted him and believed in him.', sources: [q('96:1-5'), bukhari(3)] },
    { title: 'Calling Makkah', body: 'He called people to worship Allah alone. Many leaders of Makkah refused, and the early Muslims were harmed and boycotted. He was told to be patient, as the messengers before him had been.', sources: [q('15:94'), q('46:35'), SIRAH] },
    { title: 'The Night Journey', body: 'Allah took him by night from Makkah to Al-Aqsa. In the hadith he was then taken up through the heavens, where he greeted prophets including Adam, Yahya, Isa, Yusuf, Idris, Harun, Musa and Ibrahim (AS). The prayer was made a duty.', sources: [q('17:1'), bukhari(3887)] },
    { title: 'The move to Madinah', body: 'Thirteen years after the first revelation, he moved to Madinah. On the way he sheltered in a cave with his companion Abu Bakr (RA), and told him not to grieve, for Allah was with them. In Madinah he built a mosque and a community.', sources: [q('9:40'), bukhari(3851), SIRAH] },
    { title: 'Return to Makkah, and farewell', body: 'Years later he returned to Makkah, and the Kaaba was cleared of idols. In his last years he made the farewell pilgrimage and taught his people. He died in Madinah after ten years there.', sources: [q('110:1-3'), bukhari(3851), SIRAH] },
    { title: 'The last of the prophets', body: 'The Quran calls him the seal of the prophets. The lines on this map that began with Adam (AS) lead here. In a hadith he described the prophets as brothers, whose religion is one.', sources: [q('33:40'), bukhari(3443)] },
  ],
  verses: ['21:107', '33:40', '33:21', '68:4'],
  lessons: [
    'Mercy is at the heart of his message.',
    'Follow his example in worship, in honesty and at home.',
    'Honour all the prophets. Their message is one.',
  ],
}
