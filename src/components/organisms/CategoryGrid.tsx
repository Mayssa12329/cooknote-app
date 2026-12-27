import { FlatList, Pressable, StyleSheet } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { CATEGORIES, CATEGORY_LABELS } from '@/types/recipe';
import type { Category } from '@/types/recipe';

interface Props {
  onSelect: (category: Category) => void;
}

export function CategoryGrid({ onSelect }: Props) {
  const { theme } = useTheme();

  return (
    <FlatList
      data={CATEGORIES}
      keyExtractor={category => category}
      numColumns={2}
      scrollEnabled={false}
      columnWrapperStyle={styles.row}
      contentContainerStyle={styles.list}
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => onSelect(item)}
          style={[
            styles.cell,
            { backgroundColor: theme.colors.surface, borderRadius: theme.radii.md },
          ]}
        >
          <Text variant="subtitle" center>
            {CATEGORY_LABELS[item]}
          </Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  row: { gap: 8 },
  // 48 % et non flex: 1, pour que la dernière case seule garde la même largeur.
  cell: { width: '48%', flexGrow: 0, paddingVertical: 24, paddingHorizontal: 8 },
});
