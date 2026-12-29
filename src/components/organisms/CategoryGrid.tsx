import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { CATEGORIES, CATEGORY_LABELS } from '@/types/recipe';
import type { Category } from '@/types/recipe';

interface Props {
  onSelect: (category: Category) => void;
}

// Couleurs à 20 % d'opacité (« 33 ») : lisibles en thème clair et sombre.
const STYLES: Record<Category, { emoji: string; color: string }> = {
  entree: { emoji: '🥗', color: '#4CAF5033' },
  plat: { emoji: '🍲', color: '#FF980033' },
  dessert: { emoji: '🍰', color: '#E91E6333' },
  'petit-dejeuner': { emoji: '🥐', color: '#FFC10733' },
  snack: { emoji: '🥨', color: '#2196F333' },
};

export function CategoryGrid({ onSelect }: Props) {
  const { theme } = useTheme();

  return (
    <View style={styles.grid}>
      {CATEGORIES.map(item => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityLabel={CATEGORY_LABELS[item]}
          onPress={() => onSelect(item)}
          style={[
            styles.cell,
            { backgroundColor: STYLES[item].color, borderRadius: theme.radii.md },
          ]}
        >
          <Text variant="title" center>
            {STYLES[item].emoji}
          </Text>
          <Text variant="subtitle" center>
            {CATEGORY_LABELS[item]}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 12,
  },
  cell: { width: '48%', paddingVertical: 16, paddingHorizontal: 8, gap: 4 },
});
