import { searchPeople } from '@/lib/search'

test.each(['Noah', 'nuh', 'NUH ', 'Nūḥ', 'نوح', 'نُوح'])('%s finds Nuh', q => expect(searchPeople(q)[0]?.id).toBe('nuh'))
test('blank and unknown give nothing', () => {
  expect(searchPeople('   ')).toEqual([])
  expect(searchPeople("'-")).toEqual([])
  expect(searchPeople('zzzz')).toEqual([])
})
test('the prophet comes before his namesake', () => expect(searchPeople('ibrahim')[0].id).toBe('ibrahim'))
test('hamza forms match', () => expect(searchPeople('ابراهيم')[0]?.id).toBe('ibrahim'))
test('at most 8', () => expect(searchPeople('a').length).toBe(8))
test.each([
  ['Mohammad', 'muhammad'], ['Prophet Muhammad', 'muhammad'], ['Muhammad ﷺ', 'muhammad'], ['Musa (AS)', 'musa'], ['Daud', 'dawud'],
  ['Zakaria', 'zakariyya'], ['Yousef', 'yusuf'], ['Yusef', 'yusuf'], ['Issa', 'isa'], ['Ismael', 'ismail'], ['Suleiman', 'sulayman'],
  ['Yakub', 'yaqub'], ['Yacoub', 'yaqub'], ['Ayub', 'ayyub'], ['Younes', 'yunus'], ['Haroun', 'harun'], ['Abdul Muttalib', 'abd-al-muttalib'],
  ['داود', 'dawud'], ['داوود', 'dawud'], ['موسي', 'musa'], ['فاطمه', 'fatimah'],
])('%s finds %s', (q, id) => expect(searchPeople(q)[0]?.id).toBe(id))
test('disputed identifications are not asserted', () =>
  ['Ezekiel', 'Jethro', 'Eber', 'Enoch'].forEach(q => expect(searchPeople(q), q).toEqual([])))
