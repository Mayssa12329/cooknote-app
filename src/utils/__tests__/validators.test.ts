import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordConfirmation,
} from '@/utils/validators';

describe('validators', () => {
  it('valide le nom', () => {
    expect(validateName('')).not.toBeNull();
    expect(validateName('A')).not.toBeNull();
    expect(validateName('Mayssa')).toBeNull();
  });

  it('valide l’e-mail', () => {
    expect(validateEmail('invalide')).not.toBeNull();
    expect(validateEmail('mayssa@cooknote.fr')).toBeNull();
  });

  it('valide le mot de passe (>= 8 caractères) et sa confirmation', () => {
    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();
    expect(validatePasswordConfirmation('12345678', '00000000')).not.toBeNull();
    expect(validatePasswordConfirmation('12345678', '12345678')).toBeNull();
  });
});
