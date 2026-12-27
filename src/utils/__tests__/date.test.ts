/**
 * Tests unitaires des utilitaires de date du carnet.
 * Exécutés avec le preset Jest de la CLI React Native, comme `__tests__/App.test.tsx`.
 */

import { formatDate, isValidISODate, toISODate } from '../date';

describe('toISODate', () => {
  it('produit une date AAAA-MM-JJ avec des zéros initiaux', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05');
  });

  it('gère le dernier jour de l’année', () => {
    expect(toISODate(new Date(2026, 11, 31))).toBe('2026-12-31');
  });
});

describe('isValidISODate', () => {
  it.each(['2026-01-05', '2026-12-31'])('accepte « %s »', value => {
    expect(isValidISODate(value)).toBe(true);
  });

  it.each(['2026-1-5', '05/01/2026', '2026-13-01', '2026-02-30', ''])(
    'rejette « %s »',
    value => {
      expect(isValidISODate(value)).toBe(false);
    },
  );
});

describe('formatDate', () => {
  it('convertit AAAA-MM-JJ en JJ/MM/AAAA', () => {
    expect(formatDate('2026-01-05')).toBe('05/01/2026');
  });

  it('renvoie la chaîne inchangée si le format est inattendu', () => {
    expect(formatDate('2026-01')).toBe('2026-01');
  });
});
