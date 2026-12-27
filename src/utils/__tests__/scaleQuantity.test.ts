import { formatScaledQuantity, scaleQuantity } from '@/utils/scaleQuantity';

describe('scaleQuantity', () => {
  it('recalcule proportionnellement une quantité selon le nombre de personnes', () => {
    expect(scaleQuantity(200, 2, 4)).toBe(400);
    expect(scaleQuantity(200, 4, 2)).toBe(100);
    expect(scaleQuantity(100, 3, 2)).toBe(66.67);
  });

  it('conserve la quantité si les paramètres sont invalides', () => {
    expect(scaleQuantity(200, 0, 4)).toBe(200);
    expect(scaleQuantity(200, 2, 0)).toBe(200);
  });

  it('formate proprement les entiers et décimaux', () => {
    expect(formatScaledQuantity(200, 2, 4)).toBe('400');
    expect(formatScaledQuantity(1, 2, 3)).toBe('1.5');
  });
});
