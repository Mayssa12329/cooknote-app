import { scaleQuantity } from '@/utils/scaleQuantity';

test('double les quantités pour deux fois plus de personnes', () => {
  expect(scaleQuantity(200, 2, 4)).toBe(400);
});

test('arrondit à deux décimales', () => {
  expect(scaleQuantity(2, 3, 1)).toBe(0.67);
});

test('garde la quantité si le nombre de base est invalide', () => {
  expect(scaleQuantity(200, 0, 4)).toBe(200);
});
