/**
 * Écran de connexion (F2).
 *
 * Il ne parle jamais au dépôt de comptes ni à MMKV : il appelle l'action
 * `signIn` du store `useAuthStore`, qui gère la logique et la persistance.
 * La bascule vers l'application connectée est automatique (RootNavigator).
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Input, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { AuthStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'SignIn'>;

function validate(email: string, password: string): string | null {
  if (email.trim().length === 0 || password.length === 0) {
    return 'Renseignez votre e-mail et votre mot de passe.';
  }
  if (!email.includes('@')) {
    return 'Adresse e-mail invalide.';
  }
  return null;
}

export function SignInScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const signIn = useAuthStore(state => state.signIn);
  const status = useAuthStore(state => state.status);
  const serverError = useAuthStore(state => state.error);
  const clearError = useAuthStore(state => state.clearError);

  const isSubmitting = status === 'loading';
  const error = localError ?? serverError;

  const handleSubmit = async () => {
    const validationError = validate(email, password);
    if (validationError !== null) {
      setLocalError(validationError);
      return;
    }
    setLocalError(null);
    clearError();
    await signIn({ email: email.trim(), password });
  };

  return (
    <AppLayout scroll keyboardAvoiding>
      <View style={styles.container}>
        <Text variant="title" center>
          CookNote
        </Text>
        <Text variant="body" muted center style={styles.subtitle}>
          Vos recettes, vos courses, votre carnet — 100 % hors ligne.
        </Text>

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
          placeholder="••••••••"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={text => {
            setPassword(text);
            setLocalError(null);
          }}
          editable={!isSubmitting}
          rightAccessory={
            <Pressable onPress={() => setShowPassword(value => !value)}>
              <Text variant="caption" color={theme.colors.primary}>
                {showPassword ? 'Masquer' : 'Afficher'}
              </Text>
            </Pressable>
          }
        />

        {error !== null ? (
          <Text variant="caption" color={theme.colors.danger} style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Button
          label="Se connecter"
          loading={isSubmitting}
          onPress={handleSubmit}
        />

        <Pressable
          disabled={isSubmitting}
          onPress={() => navigation.navigate('SignUp')}
          style={styles.footer}
        >
          <Text variant="caption" center muted>
            Pas encore de compte ?{' '}
            <Text variant="caption" color={theme.colors.primary}>
              Créer un compte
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
    justifyContent: 'center',
  },
  subtitle: {
    marginBottom: 24,
    marginTop: 8,
  },
  error: {
    marginBottom: 12,
  },
  footer: {
    marginTop: 16,
  },
});
