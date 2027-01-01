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
