/**
 * Écran d'inscription (F1).
 *
 * Validation champ par champ (nom, e-mail, mot de passe ≥ 8 caractères,
 * confirmation). Le mot de passe n'est jamais stocké en clair : le store
 * transmet la valeur au dépôt, qui en calcule un hachage PBKDF2 avant de
 * l'enregistrer.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignUp'>;

const MIN_PASSWORD_LENGTH = 8;

interface FieldErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmation?: string;
}

/** Valide chaque champ séparément et renvoie les messages d'erreur associés. */
function validateFields(
  name: string,
  email: string,
  password: string,
  confirmation: string,
): FieldErrors {
  const errors: FieldErrors = {};

  if (name.trim().length === 0) {
    errors.name = 'Indiquez votre nom.';
  }
  if (email.trim().length === 0) {
    errors.email = "Indiquez votre e-mail.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    errors.email = 'Adresse e-mail invalide.';
  }
  if (password.length === 0) {
    errors.password = 'Choisissez un mot de passe.';
  } else if (password.length < MIN_PASSWORD_LENGTH) {
    errors.password = `Au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  if (confirmation.length === 0) {
    errors.confirmation = 'Confirmez votre mot de passe.';
  } else if (confirmation !== password) {
    errors.confirmation = 'Les deux mots de passe ne correspondent pas.';
  }

  return errors;
}

export function SignUpScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});

  const signUp = useAuthStore(state => state.signUp);
  const status = useAuthStore(state => state.status);
  const serverError = useAuthStore(state => state.error);
  const clearError = useAuthStore(state => state.clearError);

  const isSubmitting = status === 'loading';

  const handleSubmit = async () => {
    const fieldErrors = validateFields(name, email, password, confirmation);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      return;
    }
    clearError();
    const created = await signUp({ name: name.trim(), email: email.trim(), password });
    if (created) {
      // Compte créé : on revient à l'écran de connexion pour que l'utilisateur
      // saisisse ses identifiants (la connexion vérifie le mot de passe en base).
      navigation.goBack();
    }
  };

  return (
    <AppLayout title="Créer un compte" scroll keyboardAvoiding>
      <View style={styles.container}>
        <Input
          label="Nom"
          placeholder="Votre prénom"
          value={name}
          error={errors.name}
          onChangeText={text => {
            setName(text);
            setErrors(prev => ({ ...prev, name: undefined }));
          }}
          editable={!isSubmitting}
        />

        <Input
          label="E-mail"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          placeholder="vous@exemple.com"
          value={email}
          error={errors.email}
          onChangeText={text => {
            setEmail(text);
            setErrors(prev => ({ ...prev, email: undefined }));
          }}
          editable={!isSubmitting}
        />

        <Input
          label="Mot de passe"
          placeholder={`Au moins ${MIN_PASSWORD_LENGTH} caractères`}
          secureTextEntry
          value={password}
          error={errors.password}
          onChangeText={text => {
            setPassword(text);
            setErrors(prev => ({ ...prev, password: undefined }));
          }}
          editable={!isSubmitting}
        />

        <Input
          label="Confirmer le mot de passe"
          placeholder="••••••••"
          secureTextEntry
          value={confirmation}
          error={errors.confirmation}
          onChangeText={text => {
            setConfirmation(text);
            setErrors(prev => ({ ...prev, confirmation: undefined }));
          }}
          editable={!isSubmitting}
        />

        {serverError !== null ? (
          <Text variant="caption" color={theme.colors.danger} style={styles.error}>
            {serverError}
          </Text>
        ) : null}

        <Button
          label="Créer mon compte"
          loading={isSubmitting}
          onPress={handleSubmit}
        />

        <Pressable
          disabled={isSubmitting}
          onPress={() => navigation.goBack()}
          style={styles.footer}
        >
          <Text variant="caption" center muted>
            Déjà inscrit ?{' '}
            <Text variant="caption" color={theme.colors.primary}>
              Se connecter
            </Text>
          </Text>
        </Pressable>
      </View>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  error: {
    marginBottom: 12,
  },
  footer: {
    marginTop: 16,
  },
});
