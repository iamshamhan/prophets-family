import { childrenOf, neighbours, pathToAdam } from '@/lib/graph'

test('path from Muhammad', () => {
  expect(pathToAdam('muhammad')!.slice(0, 2)).toEqual(['muhammad', 'abdullah'])
  expect(pathToAdam('muhammad')!.slice(-5)).toEqual(['adnan', 'ismail', 'ibrahim', 'nuh', 'adam'])
})
test('path from Isa goes through Maryam', () =>
  expect(pathToAdam('isa')).toEqual(['isa', 'maryam', 'imran', 'yaqub', 'ishaq', 'ibrahim', 'nuh', 'adam']))
test('Adam is his own path, and Lut has none', () => {
  expect(pathToAdam('adam')).toEqual(['adam'])
  expect(pathToAdam('lut')).toBeNull()
  expect(pathToAdam('nobody')).toBeNull()
})
test('children are direct only', () => expect(childrenOf('ibrahim').sort()).toEqual(['ishaq', 'ismail']))
test('neighbours', () => {
  expect(neighbours('adam')).toEqual({ next: 'idris' })
  expect(neighbours('muhammad').next).toBeUndefined()
  expect(neighbours('hajar')).toEqual({})
})
