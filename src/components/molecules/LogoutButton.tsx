/**
 * Molécule LogoutButton : bouton d'icône placé dans l'en-tête des écrans de la
 * partie privée. Il demande confirmation avant de vider la session via le store
 * `useAuthStore` (architecture écran ➜ store, sans accès direct au stockage).
 */
import React, { useCallback } from 'react';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/store/useAuthStore';

export function LogoutButton() {
  const { theme } = useTheme();
  const signOut = useAuthStore(state => state.signOut);

  const handlePress = useCallback(() => {
    Alert.alert('Se déconnecter', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Se déconnecter', style: 'destructive', onPress: signOut },
    ]);
  }, [signOut]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Se déconnecter"
      hitSlop={12}
      onPress={handlePress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name="log-out-outline" size={24} color={theme.colors.danger} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    padding: 4,
  },
  pressed: {
    opacity: 0.5,
  },
});
