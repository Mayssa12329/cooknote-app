/**
 * Écran Courses (F8) : la liste de courses regroupée par recette.
 *
 * Une `SectionList` regroupe les articles par recette. On peut cocher /
 * décocher, supprimer un article, supprimer tous les articles cochés ou vider
 * la liste. Le compteur « x / y articles achetés » provient d'un sélecteur
 * dérivé du store (`useShoppingProgress`).
 *
 * L'écran ne touche jamais MMKV : il consomme `useShoppingStore`.
 */
import React, { useCallback, useMemo } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';

import { Button, Icon, Text } from '@/components/atoms';
import { EmptyState } from '@/components/molecules';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import { ProfileButton } from '@/navigation/ProfileButton';
import { useAuthStore } from '@/store/useAuthStore';
import {
  useShoppingItems,
  useShoppingProgress,
  useShoppingStore,
} from '@/store/useShoppingStore';
import type { ShoppingItem } from '@/types';

interface ShoppingSection {
  recipeId: string;
  title: string;
  data: ShoppingItem[];
}

/** Regroupe les articles par recette, en conservant l'ordre d'ajout. */
function toSections(items: ShoppingItem[]): ShoppingSection[] {
  const sections: ShoppingSection[] = [];
  for (const item of items) {
    let section = sections.find(entry => entry.recipeId === item.recipeId);
    if (section === undefined) {
      section = { recipeId: item.recipeId, title: item.recipeTitle, data: [] };
      sections.push(section);
    }
    section.data.push(item);
  }
  return sections;
}

export function ShoppingScreen() {
  const { theme } = useTheme();
  const userId = useAuthStore(state => state.currentUser?.id ?? '');

  const items = useShoppingItems(userId);
  const progress = useShoppingProgress(userId);
  const toggleItem = useShoppingStore(state => state.toggleItem);
  const removeItem = useShoppingStore(state => state.removeItem);
  const removeChecked = useShoppingStore(state => state.removeChecked);
  const clearAll = useShoppingStore(state => state.clearAll);

  const sections = useMemo(() => toSections(items), [items]);
  const isEmpty = items.length === 0;
  const hasChecked = progress.purchased > 0;

  const confirmClearAll = useCallback(() => {
    Alert.alert('Vider la liste', 'Supprimer tous les articles de courses ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Vider',
        style: 'destructive',
        onPress: () => clearAll(userId),
      },
    ]);
  }, [clearAll, userId]);

  const renderItem = useCallback(
    ({ item }: { item: ShoppingItem }) => (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: item.checked }}
        onPress={() => toggleItem(userId, item.id)}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: theme.colors.card,
            borderBottomColor: theme.colors.border,
            opacity: pressed ? 0.85 : 1,
          },
        ]}
      >
        <Icon
          name={item.checked ? 'checkmark-circle' : 'ellipse-outline'}
          size={24}
          color={item.checked ? theme.colors.success : theme.colors.textMuted}
        />
        <Text
          variant="body"
          style={[
            styles.name,
            item.checked ? styles.checkedText : null,
          ]}
          numberOfLines={1}
        >
          {item.name}
        </Text>
        <Text variant="caption" muted>
          {item.quantity} {item.unit}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Supprimer ${item.name}`}
          hitSlop={8}
          onPress={() => removeItem(userId, item.id)}
        >
          <Icon name="close" size={20} color={theme.colors.textMuted} />
        </Pressable>
      </Pressable>
    ),
    [removeItem, theme, toggleItem, userId],
  );

  return (
    <AppLayout title="Courses" headerRight={<ProfileButton />}>
      <View
        style={[
          styles.summary,
          {
            backgroundColor: theme.colors.surface,
            borderRadius: theme.radii.md,
          },
        ]}
      >
        <Icon name="cart-outline" size={20} color={theme.colors.primary} />
        <Text variant="subtitle">
          {progress.purchased} / {progress.total} articles achetés
        </Text>
      </View>

      {isEmpty ? (
        <EmptyState
          icon="cart-outline"
          title="Liste vide"
          description="Ajoutez les ingrédients d’une recette depuis son écran de détail."
        />
      ) : (
        <>
          <SectionList
            sections={sections}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            renderSectionHeader={({ section }) => (
              <Text
                variant="caption"
                muted
                style={[
                  styles.sectionHeader,
                  { backgroundColor: theme.colors.background },
                ]}
              >
                {section.title}
              </Text>
            )}
            stickySectionHeadersEnabled={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />

          <View style={styles.actions}>
            <Button
              label="Supprimer les articles cochés"
              variant="secondary"
              disabled={!hasChecked}
              onPress={() => removeChecked(userId)}
            />
            <Button
              label="Vider la liste"
              variant="danger"
              onPress={confirmClearAll}
            />
          </View>
        </>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  summary: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
    padding: 12,
  },
  sectionHeader: {
    paddingBottom: 6,
    paddingTop: 16,
  },
  listContent: {
    paddingBottom: 12,
  },
  row: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
  },
  name: {
    flex: 1,
  },
  checkedText: {
    textDecorationLine: 'line-through',
  },
  actions: {
    gap: 10,
    paddingTop: 12,
  },
});
