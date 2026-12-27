/**
 * Détail d'une entrée du carnet (F9).
 *
 * Affiche la photo du plat, la recette, la date, la note et le commentaire.
 * La suppression demande confirmation avant de retirer l'entrée du store.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useLayoutEffect } from 'react';
import { Alert, Image, Pressable, StyleSheet, View } from 'react-native';

import { Button, Icon, Text } from '@/components/atoms';
import { EmptyState, RatingStars } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalEntries, useJournalStore } from '@/store/useJournalStore';
import { formatDate } from '@/utils/date';

type Props = NativeStackScreenProps<JournalStackParamList, 'JournalDetail'>;

export function JournalDetailScreen({ navigation, route }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const entries = useJournalEntries(userId);
  const removeEntry = useJournalStore(state => state.removeEntry);

  const entry = entries.find(item => item.id === route.params.entryId) ?? null;

  const confirmDelete = useCallback(() => {
    if (entry === null) {
      return;
    }
    Alert.alert('Supprimer', 'Retirer cette entrée du carnet ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Supprimer',
        style: 'destructive',
        onPress: () => {
          removeEntry(userId, entry.id);
          navigation.goBack();
        },
      },
    ]);
  }, [entry, navigation, removeEntry, userId]);

  useLayoutEffect(() => {
    if (entry === null) {
      return;
    }
    navigation.setOptions({
      title: entry.recipeTitle,
      headerRight: () => (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Supprimer l’entrée"
          hitSlop={12}
          onPress={confirmDelete}
        >
          <Icon name="trash-outline" size={22} color={theme.colors.danger} />
        </Pressable>
      ),
    });
  }, [confirmDelete, entry, navigation, theme.colors.danger]);

  if (entry === null) {
    return (
      <AppLayout>
        <EmptyState
          icon="alert-circle-outline"
          title="Entrée introuvable"
          description="Cette entrée n’existe plus."
        />
      </AppLayout>
    );
  }

  return (
    <AppLayout scroll>
      {entry.photoUri.length > 0 ? (
        <Image
          source={{ uri: entry.photoUri }}
          style={[styles.photo, { borderRadius: theme.radii.md }]}
        />
      ) : (
        <View
          style={[
            styles.photo,
            styles.photoEmpty,
            {
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.md,
            },
          ]}
        >
          <Icon name="image-outline" size={32} color={theme.colors.textMuted} />
          <Text variant="caption" muted>
            Aucune photo
          </Text>
        </View>
      )}

      <View style={styles.metaRow}>
        <Icon name="calendar-outline" size={16} color={theme.colors.textMuted} />
        <Text variant="body" muted>
          {formatDate(entry.date)}
        </Text>
      </View>

      <View style={styles.metaRow}>
        <RatingStars rating={entry.rating} size={20} />
      </View>

      <Text variant="subtitle" style={styles.section}>
        Commentaire
      </Text>
      <Text variant="body">
        {entry.comment.length > 0 ? entry.comment : 'Aucun commentaire.'}
      </Text>

      <Button
        label="Supprimer l’entrée"
        variant="danger"
        style={styles.deleteButton}
        onPress={confirmDelete}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  photo: {
    height: 220,
    width: '100%',
  },
  photoEmpty: {
    alignItems: 'center',
    borderWidth: 1,
    gap: 8,
    justifyContent: 'center',
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 16,
  },
  section: {
    marginTop: 24,
  },
  deleteButton: {
    marginTop: 24,
  },
});
