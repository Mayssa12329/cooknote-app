import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from '@/components/atoms/Badge';
import { useTheme } from '@/theme/useTheme';
import type { Recipe } from '@/types/recipe';

interface Props {
  recipe: Recipe;
  onPress: (recipeId: string) => void;
}

export function RecipeCard({ recipe, onPress }: Props) {
  const { colors, spacing, radius } = useTheme();
  // Les photos prises par l'utilisateur sont des fichiers. Celles du catalogue restent à ajouter.
  const hasPhoto = recipe.image.startsWith('file://');

  return (
    <Pressable
      onPress={() => onPress(recipe.id)}
      style={[
        styles.card,
        {
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: spacing.md,
          gap: spacing.md,
        },
      ]}
    >
      {hasPhoto ? (
        <Image
          source={{ uri: recipe.image }}
          style={[styles.image, { borderRadius: radius.sm }]}
        />
      ) : (
        <View
          style={[
            styles.image,
            styles.placeholder,
            { backgroundColor: colors.surface, borderRadius: radius.sm },
          ]}
        >
          <Text style={styles.emoji}>🍽️</Text>
        </View>
      )}
      <View style={[styles.content, { gap: spacing.xs }]}>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
          {recipe.title}
        </Text>
        <Text style={{ color: colors.textMuted }}>
          {recipe.durationMin} min
        </Text>
        <Badge label={recipe.difficulty} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', borderWidth: 1 },
  image: { width: 72, height: 72 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 28 },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
});
