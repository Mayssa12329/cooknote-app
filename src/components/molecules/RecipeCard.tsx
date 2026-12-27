import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Icon } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { DIFFICULTY_LABELS, type Recipe } from '@/types/recipe';

export interface RecipeCardProps {
  recipe: Recipe;
  /** Affiche un cœur lorsque la recette est en favori. */
  favorite?: boolean;
  onPress: (recipeId: string) => void;
}

export function RecipeCard({
  recipe,
  favorite = false,
  onPress,
}: RecipeCardProps) {
  const { theme } = useTheme();
  // Les photos prises par l'utilisateur sont des fichiers. Celles du catalogue restent à ajouter.
  const hasPhoto = recipe.image.startsWith('file://');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(recipe.id)}
      style={({ pressed }) => [
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderColor: theme.colors.border,
          borderRadius: theme.radii.md,
          padding: theme.spacing.md,
          gap: theme.spacing.md,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      {hasPhoto ? (
        <Image
          source={{ uri: recipe.image }}
          style={[styles.image, { borderRadius: theme.radii.sm }]}
        />
      ) : (
        <View
          style={[
            styles.image,
            styles.placeholder,
            { backgroundColor: theme.colors.surface, borderRadius: theme.radii.sm },
          ]}
        >
          <Icon name="restaurant-outline" size={28} color={theme.colors.primary} />
        </View>
      )}
      <View style={[styles.content, { gap: theme.spacing.xs }]}>
        <Text
          style={[styles.title, { color: theme.colors.text }]}
          numberOfLines={2}
        >
          {recipe.title}
        </Text>
        <Text style={{ color: theme.colors.textMuted }}>
          {recipe.durationMin} min
        </Text>
        <Badge label={DIFFICULTY_LABELS[recipe.difficulty]} />
      </View>
      {favorite ? (
        <Icon name="heart" size={20} color={theme.colors.primary} />
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', borderWidth: 1 },
  image: { width: 72, height: 72 },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  content: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600' },
});
