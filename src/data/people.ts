import type { KinLink, ParentLink, Person, Source } from './schema'

const q = (ref: string): Source => ({ kind: 'quran', ref: `Quran ${ref}` })
const bukhari = (n: number): Source => ({ kind: 'hadith', ref: `Sahih al-Bukhari ${n}`, grading: 'Sahih' })
const history = (ref: string): Source => ({ kind: 'historical', ref })

const SIRAH = history('Ibn Hisham, As-Sirah an-Nabawiyyah')
const STORIES = history('Ibn Kathir, Stories of the Prophets')
const LINEAGE = history('Lineage agreed up to Adnan: Ibn Hazm and Ibn Hibban, cited in IslamQA 289868')

const father = (id: string, ...sources: Source[]): ParentLink => ({ id, role: 'father', certainty: 'solid', sources })
const mother = (id: string, ...sources: Source[]): ParentLink => ({ id, role: 'mother', certainty: 'solid', sources })
const ancestor = (id: string, note: string, ...sources: Source[]): ParentLink => ({
  id, role: 'ancestor', certainty: 'dotted', note, sources,
})

type Extra = Partial<Pick<Person, 'aliases' | 'spouses' | 'kin' | 'placeNote' | 'honorific'>>

const prophet = (
  order: number, id: string, name: string, arabic: string, aliases: string[],
  parents: ParentLink[], short: string, sources: Source[], extra: Extra = {},
): Person => ({
  id, kind: 'prophet', name, arabic, aliases, honorific: '(AS)', order, parents,
  spouses: [], kin: [], short, sources, ...extra,
})

const family = (
  order: number, id: string, name: string, arabic: string,
  parents: ParentLink[], short: string, sources: Source[], extra: Extra = {},
): Person => ({
  id, kind: 'family', name, arabic, aliases: [], order, parents, spouses: [], kin: [], short, sources, ...extra,
})

const ISRAEL = 'He came from the Children of Israel, the descendants of Yaqub (AS). The names in between are not certain, so this line is dotted.'
const brother = (id: string): KinLink => ({
  id, label: 'brother', note: 'The Quran calls Harun (AS) the brother of Musa (AS).', sources: [q('19:53')],
})

const prophets: Person[] = [
  prophet(0, 'adam', 'Adam', 'آدم', ['Adem'], [],
    'The first human being and the first prophet, created by Allah from clay.', [q('2:30-37'), q('38:71-72')],
    { spouses: ['hawwa'] }),
  prophet(1, 'idris', 'Idris', 'إدريس', ['Idrees'],
    [ancestor('adam', 'Idris (AS) is a descendant of Adam (AS), like all people. Many historians place him between Adam (AS) and Nuh (AS), but scholars differ, so this line is dotted.', STORIES)],
    'A man of truth and a prophet, raised by Allah to a high station.', [q('19:56-57')],
    { placeNote: 'Many historians place Idris (AS) between Adam (AS) and Nuh (AS), but scholars differ. His exact place in the family is not established.' }),
  prophet(2, 'nuh', 'Nuh', 'نوح', ['Noah', 'Nooh'],
    [ancestor('adam', 'Nuh (AS) is a descendant of Adam (AS), like all people. The names between them are not certain.', q('3:33-34'))],
    'He called his people to Allah for 950 years, and was saved in the ark.', [q('29:14-15')]),
  prophet(3, 'hud', 'Hud', 'هود', ['Hood'],
    [ancestor('nuh', 'Historians report that Hud (AS) descended from Nuh (AS). The names between them are not certain.', STORIES, q('37:77'))],
    'He was sent to the people of Ad, a strong nation who became proud.', [q('7:65-72')]),
  prophet(4, 'salih', 'Salih', 'صالح', ['Saleh'],
    [ancestor('nuh', 'Historians report that Salih (AS) descended from Nuh (AS). The names between them are not certain.', STORIES, q('37:77'))],
    'He was sent to Thamud, who were given the she-camel as a sign.', [q('7:73-79')]),
  prophet(5, 'ibrahim', 'Ibrahim', 'إبراهيم', ['Abraham', 'Ibraheem'],
    [ancestor('nuh', 'Historians trace Ibrahim (AS) to Nuh (AS). The names between them are not certain.', STORIES, q('37:77-83'))],
    'The close friend of Allah, and the father of many prophets.', [q('4:125'), q('57:26')],
    { spouses: ['sarah', 'hajar'] }),
  prophet(5.5, 'lut', 'Lut', 'لوط', ['Lot', 'Loot'], [],
    'He believed in the message of Ibrahim (AS) and was sent to warn his people.', [q('29:26-35')],
    {
      kin: [{ id: 'ibrahim', label: 'nephew', note: 'Historians report that Lut (AS) was the nephew of Ibrahim (AS). The Quran says that he believed in him.', sources: [STORIES, q('29:26')] }],
      placeNote: 'Lut (AS) is joined to Ibrahim (AS) as a nephew, based on historical reports. His own line back to Adam (AS) is not set out here.',
    }),
  prophet(6, 'ismail', 'Ismail', 'إسماعيل', ['Ishmael', 'Ismaeel', 'Ismael', 'Ismail'],
    [father('ibrahim', q('14:39')), mother('hajar', bukhari(3364))],
    'He raised the foundations of the Kaaba with his father. He is a forefather of Muhammad ﷺ.', [q('2:127'), q('19:54-55')]),
  prophet(6.1, 'ishaq', 'Ishaq', 'إسحاق', ['Isaac', 'Ishaaq'],
    [father('ibrahim', q('14:39')), mother('sarah', q('11:71'))],
    'Good news given to Ibrahim (AS) and Sarah (AS) in their old age.', [q('11:71-73'), q('37:112')]),
  prophet(7, 'yaqub', 'Yaqub', 'يعقوب', ['Jacob', 'Yaqoob', 'Yakub', 'Yacoub', 'Yakoub', 'Israil', 'Israel'],
    [father('ishaq', q('11:71'))],
    'Also called Israil. The Children of Israel descend from him.', [q('2:132-133'), q('3:93')]),
  prophet(8, 'yusuf', 'Yusuf', 'يوسف', ['Joseph', 'Yousuf', 'Yousef', 'Yusef', 'Youssef'],
    [father('yaqub', q('12:4-6'))],
    'Betrayed by his brothers, patient in prison, and forgiving in power.', [q('12:3-101')]),
  prophet(9, 'ayyub', 'Ayyub', 'أيوب', ['Job', 'Ayoub', 'Ayub'],
    [ancestor('ibrahim', 'Ayyub (AS) is named in Quran 6:84-86, in a passage about descendants. Scholars differ on exactly who "his descendants" refers to, so this line is dotted.', q('6:84'))],
    'An example of patience through illness and loss.', [q('21:83-84'), q('38:41-44')]),
  prophet(9.5, 'shuayb', 'Shuayb', 'شعيب', ['Shuaib', 'Shoaib', 'Shoeb'], [],
    'He was sent to Madyan and called them to honest trade.', [q('7:85-93')],
    { placeNote: 'The Quran says that Shuayb (AS) was sent to Madyan. Reports about his family line differ, so no line is drawn.' }),
  prophet(10, 'harun', 'Harun', 'هارون', ['Aaron', 'Haroon', 'Haroun'],
    [ancestor('yaqub', ISRAEL, q('5:20-21'), STORIES)],
    'The brother of Musa (AS), sent with him as a helper and a prophet.', [q('19:53'), q('20:29-36')],
    { kin: [brother('musa')] }),
  prophet(10.1, 'musa', 'Musa', 'موسى', ['Moses', 'Moosa', 'Mousa'],
    [ancestor('yaqub', ISRAEL, q('5:20-21'), STORIES)],
    'Allah spoke to him directly, and sent him to Pharaoh.', [q('4:164'), q('20:9-98')],
    { kin: [brother('harun')] }),
  prophet(11, 'dhul-kifl', 'Dhul-Kifl', 'ذو الكفل', ['Zul Kifl', 'Zulkifl', 'Dhulkifl'], [],
    'Named in the Quran among the patient and the outstanding.', [q('21:85-86'), q('38:48')],
    { placeNote: 'The Quran praises Dhul-Kifl but does not give his family or era. Most scholars count him as a prophet, while some said he was a righteous man.' }),
  prophet(12, 'dawud', 'Dawud', 'داود', ['David', 'Dawood', 'Daud', 'Daoud', 'داوود'],
    [ancestor('yaqub', ISRAEL, q('2:246-251'), STORIES)],
    'A prophet and king who was given the Zabur. The mountains praised Allah with him.', [q('2:251'), q('17:55'), q('34:10-11')]),
  prophet(13, 'sulayman', 'Sulayman', 'سليمان', ['Solomon', 'Sulaiman', 'Suleiman', 'Soliman'],
    [father('dawud', q('38:30'))],
    'A prophet and king who understood the speech of birds.', [q('27:15-44')]),
  prophet(14, 'ilyas', 'Ilyas', 'إلياس', ['Elijah', 'Elias'],
    [ancestor('yaqub', ISRAEL, STORIES)],
    'He called his people away from worshipping the idol Baal.', [q('37:123-132')]),
  prophet(15, 'al-yasa', 'Al-Yasa', 'اليسع', ['Elisha', 'Alyasa'],
    [ancestor('ibrahim', 'Al-Yasa (AS) is named in Quran 6:84-86, in a passage about descendants. Scholars differ on exactly who "his descendants" refers to, so this line is dotted.', q('6:84-86'))],
    'Named in the Quran among those Allah preferred and among the outstanding.', [q('6:86'), q('38:48')]),
  prophet(16, 'yunus', 'Yunus', 'يونس', ['Jonah', 'Younus', 'Younes', 'Younis', 'Dhun-Nun'],
    [ancestor('ibrahim', 'Yunus (AS) is named in Quran 6:84-86, in a passage about descendants. Scholars differ on exactly who "his descendants" refers to, so this line is dotted.', q('6:84-86'))],
    'He called to Allah from inside the great fish, and was saved.', [q('21:87-88'), q('37:139-148')]),
  prophet(17, 'zakariyya', 'Zakariyya', 'زكريا', ['Zechariah', 'Zakariya', 'Zakaria', 'Zakariah', 'Zachariah'],
    [ancestor('yaqub', ISRAEL, q('19:5-6'), STORIES)],
    'He cared for Maryam (AS), and was given a son in old age.', [q('3:37-41'), q('19:2-11')]),
  prophet(18, 'yahya', 'Yahya', 'يحيى', ['John', 'John the Baptist', 'Yahia'],
    [father('zakariyya', q('19:7'))],
    'Given wisdom while still a child, gentle and dutiful to his parents.', [q('19:12-15')]),
  prophet(18.5, 'isa', 'Isa', 'عيسى', ['Jesus', 'Eesa', 'Issa', 'Essa', 'Masih'],
    [mother('maryam', q('3:45'))],
    'The Messiah, born to Maryam (AS) without a father, by the command of Allah.', [q('3:45-49'), q('19:16-34')]),
  prophet(50, 'muhammad', 'Muhammad', 'محمد', ['Mohammed', 'Mohammad', 'Muhammed', 'Mohamed', 'Muhammad', 'Ahmad'],
    [father('abdullah', SIRAH), mother('aminah', SIRAH)],
    'The last of the prophets, sent as a mercy to all the worlds.', [q('33:40'), q('21:107')],
    {
      honorific: 'ﷺ',
      spouses: ['khadijah', 'sawdah', 'aishah', 'hafsah', 'zaynab-bint-khuzaymah', 'umm-salamah',
        'zaynab-bint-jahsh', 'juwayriyah', 'umm-habibah', 'safiyyah', 'maymunah'],
    }),
]

// From the Prophet's father back to Adnan: each is the son of the one after.
const LINE: [id: string, name: string, arabic: string, short?: string][] = [
  ['abdullah', 'Abdullah', 'عبد الله', 'The father of Muhammad ﷺ.'],
  ['abd-al-muttalib', 'Abd al-Muttalib', 'عبد المطلب', 'The grandfather of Muhammad ﷺ, who cared for him as a child.'],
  ['hashim', 'Hashim', 'هاشم', 'Banu Hashim, the clan of Muhammad ﷺ, is named after him.'],
  ['abd-manaf', 'Abd Manaf', 'عبد مناف'],
  ['qusayy', 'Qusayy', 'قصي', 'Remembered for bringing Quraysh together in Makkah.'],
  ['kilab', 'Kilab', 'كلاب'],
  ['murrah', 'Murrah', 'مرة'],
  ['kab', "Ka'b", 'كعب'],
  ['luayy', "Lu'ayy", 'لؤي'],
  ['ghalib', 'Ghalib', 'غالب'],
  ['fihr', 'Fihr', 'فهر', 'Many historians trace the name Quraysh to him.'],
  ['malik', 'Malik', 'مالك'],
  ['nadr', 'An-Nadr', 'النضر'],
  ['kinanah', 'Kinanah', 'كنانة'],
  ['khuzaymah', 'Khuzaymah', 'خزيمة'],
  ['mudrikah', 'Mudrikah', 'مدركة'],
  ['ilyas-ibn-mudar', 'Ilyas ibn Mudar', 'إلياس بن مضر', 'A forefather of Muhammad ﷺ. He is not the prophet Ilyas (AS).'],
  ['mudar', 'Mudar', 'مضر'],
  ['nizar', 'Nizar', 'نزار'],
  ['maadd', "Ma'add", 'معد'],
  ['adnan', 'Adnan', 'عدنان', 'The agreed family line of Muhammad ﷺ reaches back to him.'],
]

const forefathers: Person[] = LINE.map(([id, name, arabic, short], i) => ({
  id, kind: 'forefather', name, arabic, aliases: id === 'abd-al-muttalib' ? ['Abdul Muttalib'] : [], order: 48 - i,
  parents: [
    i < LINE.length - 1
      ? father(LINE[i + 1][0], LINEAGE)
      : ancestor('ismail', 'Scholars agree Adnan descends from Ismail (AS). The names between them are not certain.', LINEAGE,
          history('SeekersGuidance, Prophetic Lineage till Adam')),
  ],
  spouses: id === 'abdullah' ? ['aminah'] : [],
  kin: [],
  short: short ?? 'A forefather of Muhammad ﷺ, in the line that scholars agree on.',
  sources: [LINEAGE],
}))

const wife = (order: number, id: string, name: string, arabic: string, short: string, sources: Source[] = [SIRAH]) =>
  family(order, id, name, arabic, [], short, sources, { spouses: ['muhammad'], honorific: '(RA)' })

const child = (order: number, id: string, name: string, arabic: string, short: string, motherId = 'khadijah', sources: Source[] = [SIRAH]) =>
  family(order, id, name, arabic, [father('muhammad', ...sources), mother(motherId, SIRAH)], short, sources, { honorific: '(RA)' })

const relatives: Person[] = [
  family(0.1, 'hawwa', 'Hawwa', 'حواء', [], 'The wife of Adam (AS) and the mother of humankind.', [q('4:1'), bukhari(3330)],
    { honorific: '(AS)', spouses: ['adam'], aliases: ['Eve', 'Hawa'] }),
  family(5.1, 'sarah', 'Sarah', 'سارة', [], 'The wife of Ibrahim (AS) and the mother of Ishaq (AS).', [q('11:71-73'), bukhari(3364)],
    { honorific: '(AS)', spouses: ['ibrahim'], aliases: ['Sara'] }),
  family(5.2, 'hajar', 'Hajar', 'هاجر', [], 'The mother of Ismail (AS). She searched for water where pilgrims now walk between Safa and Marwah.', [bukhari(3364)],
    { honorific: '(AS)', spouses: ['ibrahim'], aliases: ['Hagar', 'Hajra'] }),
  family(16.5, 'imran', 'Imran', 'عمران', [ancestor('yaqub', ISRAEL, q('3:33-35'), STORIES)],
    'The father of Maryam (AS). A surah of the Quran is named after his family.', [q('3:33-36'), q('66:12')], { aliases: ['Amran'] }),
  family(17.5, 'maryam', 'Maryam', 'مريم', [father('imran', q('66:12'))],
    'The mother of Isa (AS), chosen by Allah above the women of the worlds.', [q('3:42'), q('19:16-34')],
    { honorific: '(AS)', aliases: ['Mary', 'Mariam'] }),
  family(48.5, 'aminah', 'Aminah', 'آمنة', [], 'The mother of Muhammad ﷺ.', [SIRAH], { spouses: ['abdullah'], aliases: ['Amina'] }),

  wife(50.1, 'khadijah', 'Khadijah bint Khuwaylid', 'خديجة', 'The first wife of Muhammad ﷺ and the first to believe in him.', [bukhari(3), bukhari(3818), SIRAH]),
  wife(50.2, 'sawdah', "Sawdah bint Zam'ah", 'سودة', 'A wife of Muhammad ﷺ and a mother of the believers.'),
  wife(50.3, 'aishah', 'Aishah bint Abi Bakr', 'عائشة', 'A wife of Muhammad ﷺ and one of the greatest teachers of his hadith.'),
  wife(50.4, 'hafsah', 'Hafsah bint Umar', 'حفصة', 'A wife of Muhammad ﷺ and the daughter of Umar ibn al-Khattab (RA).'),
  wife(50.5, 'zaynab-bint-khuzaymah', 'Zaynab bint Khuzaymah', 'زينب بنت خزيمة', 'A wife of Muhammad ﷺ, known as the mother of the poor.'),
  wife(50.6, 'umm-salamah', 'Umm Salamah', 'أم سلمة', 'A wife of Muhammad ﷺ and a mother of the believers.'),
  wife(50.7, 'zaynab-bint-jahsh', 'Zaynab bint Jahsh', 'زينب بنت جحش', 'A wife of Muhammad ﷺ. Her marriage is mentioned in the Quran.', [q('33:37'), SIRAH]),
  wife(50.8, 'juwayriyah', 'Juwayriyah bint al-Harith', 'جويرية', 'A wife of Muhammad ﷺ and a mother of the believers.'),
  wife(50.9, 'umm-habibah', 'Umm Habibah', 'أم حبيبة', 'A wife of Muhammad ﷺ and the daughter of Abu Sufyan.'),
  wife(51, 'safiyyah', 'Safiyyah bint Huyayy', 'صفية', 'A wife of Muhammad ﷺ and a mother of the believers.'),
  wife(51.1, 'maymunah', 'Maymunah bint al-Harith', 'ميمونة', 'A wife of Muhammad ﷺ and a mother of the believers.'),
  family(51.2, 'mariyah', 'Mariyah al-Qibtiyyah', 'مارية القبطية', [],
    'The mother of Ibrahim, son of Muhammad ﷺ. Scholars differ on whether she is counted among his wives.', [SIRAH],
    { honorific: '(RA)', aliases: ['Maria'] }),

  child(52, 'qasim', 'Al-Qasim', 'القاسم', 'A son of Muhammad ﷺ who died in childhood.'),
  child(52.1, 'zaynab-bint-muhammad', 'Zaynab bint Muhammad', 'زينب بنت محمد', 'A daughter of Muhammad ﷺ and Khadijah (RA).'),
  child(52.2, 'ruqayyah', 'Ruqayyah', 'رقية', 'A daughter of Muhammad ﷺ who married Uthman ibn Affan (RA).'),
  child(52.3, 'umm-kulthum', 'Umm Kulthum', 'أم كلثوم', 'A daughter of Muhammad ﷺ who married Uthman (RA) after the death of her sister Ruqayyah.'),
  child(52.4, 'fatimah', 'Fatimah', 'فاطمة', 'A daughter of Muhammad ﷺ, wife of Ali (RA), and mother of Al-Hasan (RA) and Al-Husayn (RA).'),
  child(52.5, 'abdullah-ibn-muhammad', 'Abdullah ibn Muhammad', 'عبد الله بن محمد', 'A son of Muhammad ﷺ who died in childhood.'),
  child(52.6, 'ibrahim-ibn-muhammad', 'Ibrahim ibn Muhammad', 'إبراهيم بن محمد', 'A son of Muhammad ﷺ who died in infancy. His father wept for him.', 'mariyah', [bukhari(1303), SIRAH]),
]

export const people: Person[] = [...prophets, ...forefathers, ...relatives].sort((a, b) => a.order - b.order)
export const personById: ReadonlyMap<string, Person> = new Map(people.map(p => [p.id, p]))
