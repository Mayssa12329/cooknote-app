/**
 * Écran Carnet (F9) : la liste des plats réalisés.
 *
 * En-tête de statistiques (nombre de plats, note moyenne dérivée), bouton
 * « Nouvelle entrée » et liste des entrées illustrées par leur photo.
 *
 * L'écran ne touche jamais MMKV : il consomme `useJournalStore`.
 */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback } from 'react';
import { FlatList, Image, Pressable, StyleSheet, View } from 'react-native';

import { Button, Icon, Text } from '@/components/atoms';
import { EmptyState, RatingStars } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { ProfileButton } from '@/navigation/ProfileButton';
import type { JournalStackParamList } from '@/navigation/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useJournalEntries, useJournalStats } from '@/store/useJournalStore';
import type { JournalEntry } from '@/types';
import { formatDate } from '@/utils/date';

type Props = NativeStackScreenProps<JournalStackParamList, 'Journal'>;

function ItemSeparator() {
  return <View style={styles.separator} />;
}

export function JournalScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');

  const entries = useJournalEntries(userId);
  const stats = useJournalStats(userId);

  const renderItem = useCallback(
    ({ item }: { item: JournalEntry }) => (
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('JournalDetail', { entryId: item.id })}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.border,
            borderRadius: theme.radii.md,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        {item.photoUri.length > 0 ? (
          <Image
            source={{ uri: item.photoUri }}
            style={[styles.thumbnail, { borderRadius: theme.radii.sm }]}
          />
        ) : (
          <View
            style={[
              styles.thumbnail,
              styles.thumbnailEmpty,
              {
                backgroundColor: theme.colors.surface,
                borderRadius: theme.radii.sm,
              },
            ]}
          >
            <Icon
              name="image-outline"
              size={22}
              color={theme.colors.textMuted}
            />
          </View>
        )}

        <View style={styles.body}>
          <Text variant="subtitle" numberOfLines={1}>
            {item.recipeTitle}
          </Text>
          <Text variant="caption" muted>
            {formatDate(item.date)}
          </Text>
          <RatingStars rating={item.rating} size={16} />
        </View>
      </Pressable>
    ),
    [navigation, theme],
  );

  return (
    <AppLayout title="Carnet" headerRight={<ProfileButton />}>
      <View
        style={[
          styles.summary,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <Icon name="journal-outline" size={20} color={theme.colors.primary} />
        <Text variant="subtitle">
          {stats.count} plat{stats.count > 1 ? 's' : ''} réalisé
          {stats.count > 1 ? 's' : ''}
        </Text>
        {stats.count > 0 ? (
          <Text variant="caption" muted>
            · note moyenne {stats.averageRating} / 5
          </Text>
        ) : null}
      </View>

      <Button
        label="Nouvelle entrée"
        variant="secondary"
        onPress={() => navigation.navigate('JournalForm')}
      />

      <FlatList
        data={entries}
        keyExtractor={entry => entry.id}
        renderItem={renderItem}
        ItemSeparatorComponent={ItemSeparator}
        ListEmptyComponent={
          <EmptyState
            icon="journal-outline"
            title="Carnet vide"
            description="Ajoutez un plat réalisé avec le bouton ci-dessus."
          />
        }
        contentContainerStyle={entries.length === 0 ? styles.emptyList : null}
        showsVerticalScrollIndicator={false}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  summary: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
    padding: 12,
  },
  card: {
    alignItems: 'center',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  thumbnail: {
    height: 56,
    width: 56,
  },
  thumbnailEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    gap: 2,
  },
  separator: {
    height: 12,
  },
  emptyList: {
    flexGrow: 1,
  },
});
