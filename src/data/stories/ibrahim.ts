import type { Story } from '../schema'
import { bukhari, q, STORIES } from './sources'

export const ibrahim: Story = {
  id: 'ibrahim',
  status: 'draft',
  summary:
    'Ibrahim (AS) stood alone against the idols of his people, and trusted Allah through fire, exile and the hardest of tests. With his son Ismail (AS) he raised the Kaaba. The Quran calls him a close friend of Allah, and many prophets came from his family.',
  sections: [
    {
      title: 'Searching the sky',
      body: 'His people worshipped idols and the lights of the sky. Ibrahim (AS) pointed to a star, then the moon, then the sun. Each one set, and he said that he turned only to the One who created the heavens and the earth. Many scholars explain that he was reasoning with his people, not doubting.',
      sources: [q('6:74-79')],
    },
    {
      title: 'The broken idols',
      body: 'He asked his father and his people why they worshipped statues that could not hear or help. When they left, he broke the idols, except the largest. He told them to ask that one what had happened. They knew that it could not speak.',
      sources: [q('21:51-67'), q('19:41-48')],
    },
    {
      title: 'The fire',
      body: 'His people built a fire and threw him in. He said, in meaning, that Allah was enough for him. Allah commanded the fire to be cool and safe for him, and he came out unharmed.',
      sources: [q('21:68-70'), bukhari(4563)],
    },
    {
      title: 'Hajar and Ismail in the valley',
      body: 'By Allah’s command, he left Hajar (AS) and the baby Ismail (AS) in an empty valley, and prayed for them. When the water ran out, Hajar ran between Safa and Marwah looking for help. Then the water of Zamzam came out, and people began to settle there. That valley became Makkah.',
      sources: [q('14:37'), bukhari(3364)],
    },
    {
      title: 'The great test',
      body: 'Ibrahim (AS) saw in a dream that he was sacrificing his son. Father and son both accepted Allah’s command. Allah stopped the sacrifice and gave a great ransom in its place. The Quran does not name the son in this passage. Many scholars say that he was Ismail (AS), while some early scholars said Ishaq (AS).',
      sources: [q('37:100-111'), STORIES],
    },
    {
      title: 'Raising the Kaaba',
      body: 'Ibrahim (AS) and Ismail (AS) raised the foundations of the House, asking Allah to accept it from them. They prayed for a messenger to come from among their descendants.',
      sources: [q('2:125-129'), bukhari(3364)],
    },
    {
      title: 'Father of prophets',
      body: 'In old age he was given Ismail (AS) and Ishaq (AS). Allah placed prophethood and scripture among his descendants. Musa, Dawud and Isa (AS) came from this family, and Muhammad ﷺ came through Ismail (AS).',
      sources: [q('14:39'), q('29:27'), q('57:26')],
    },
  ],
  verses: ['4:125', '21:69', '14:37', '2:127'],
  lessons: [
    'Trust Allah, even when you stand alone.',
    'Speak to others with reason and good manners, especially your parents.',
    'Pray for your children and for those who will come after you.',
  ],
}
