/**
 * Bouton d'en-tête « Profil » : ouvre l'écran Profil (F10) depuis l'en-tête de
 * la partie privée, conformément à l'énoncé (« Profil (depuis le header) »).
 *
 * La route `Profile` est déclarée sur la pile racine : `navigate` la trouve en
 * remontant depuis la pile de l'onglet courant, aucun paramètre n'est requis.
 */
import { useNavigation } from '@react-navigation/native';
import React from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';

export function ProfileButton() {
  const navigation = useNavigation();
  const { theme } = useTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Profil"
      hitSlop={12}
      onPress={() => navigation.navigate('Profile')}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Icon name="person-circle-outline" size={26} color={theme.colors.text} />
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
