/**
 * Écran d'inscription (F1).
 *
 * Le mot de passe n'est jamais stocké en clair : le store transmet la valeur au
 * dépôt, qui en calcule un hachage PBKDF2 avant de l'enregistrer.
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

const MIN_PASSWORD_LENGTH = 6;

function validate(
  name: string,
  email: string,
  password: string,
  confirmation: string,
): string | null {
  if (name.trim().length === 0) {
    return 'Indiquez votre nom.';
  }
  if (!email.includes('@') || email.trim().length < 3) {
    return 'Adresse e-mail invalide.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Le mot de passe doit contenir au moins ${MIN_PASSWORD_LENGTH} caractères.`;
  }
  if (password !== confirmation) {
    return 'Les deux mots de passe ne correspondent pas.';
  }
  return null;
}

export function SignUpScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const signUp = useAuthStore(state => state.signUp);
  const status = useAuthStore(state => state.status);
  const serverError = useAuthStore(state => state.error);
  const clearError = useAuthStore(state => state.clearError);

  const isSubmitting = status === 'loading';
  const error = localError ?? serverError;

  const handleSubmit = async () => {
    const validationError = validate(name, email, password, confirmation);
    if (validationError !== null) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    clearError();
    await signUp({ name: name.trim(), email: email.trim(), password });
  };

  return (
    <AppLayout title="Créer un compte" scroll keyboardAvoiding>
      <View style={styles.container}>
        <Input
          label="Nom"
          placeholder="Votre prénom"
          value={name}
          onChangeText={text => {
            setName(text);
            setLocalError(null);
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
          onChangeText={text => {
            setEmail(text);
            setLocalError(null);
          }}
          editable={!isSubmitting}
        />

        <Input
          label="Mot de passe"
          placeholder={`Au moins ${MIN_PASSWORD_LENGTH} caractères`}
          secureTextEntry
          value={password}
          onChangeText={text => {
            setPassword(text);
            setLocalError(null);
          }}
          editable={!isSubmitting}
        />

        <Input
          label="Confirmer le mot de passe"
          placeholder="••••••••"
          secureTextEntry
          value={confirmation}
          onChangeText={text => {
            setConfirmation(text);
            setLocalError(null);
          }}
          editable={!isSubmitting}
        />

        {error !== null ? (
          <Text variant="caption" color={theme.colors.danger} style={styles.error}>
            {error}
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
