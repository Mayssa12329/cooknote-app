import { StyleSheet, View } from 'react-native';
import { Button, Input, Text } from '@/components/atoms';

// Les champs sont du texte ; la quantité est convertie en nombre à l'enregistrement.
export interface IngredientRow {
  key: string;
  name: string;
  quantity: string;
  unit: string;
}

interface Props {
  rows: IngredientRow[];
  onChange: (rows: IngredientRow[]) => void;
  onAdd: () => void;
  error?: string;
}

export function IngredientFields({ rows, onChange, onAdd, error }: Props) {
  const update = (key: string, changes: Partial<IngredientRow>) =>
    onChange(rows.map(row => (row.key === key ? { ...row, ...changes } : row)));

  return (
    <View style={styles.container}>
      <Text variant="subtitle">Ingrédients</Text>
      {rows.map((row, index) => (
        <View key={row.key}>
          <Input
            label={`Ingrédient ${index + 1}`}
            value={row.name}
            onChangeText={name => update(row.key, { name })}
          />
          <View style={styles.line}>
            <Input
              containerStyle={styles.flex}
              label="Quantité"
              value={row.quantity}
              keyboardType="decimal-pad"
              onChangeText={quantity => update(row.key, { quantity })}
            />
            <Input
              containerStyle={styles.flex}
              label="Unité"
              value={row.unit}
              onChangeText={unit => update(row.key, { unit })}
            />
          </View>
          <Button
            label="Supprimer cet ingrédient"
            variant="ghost"
            onPress={() => onChange(rows.filter(item => item.key !== row.key))}
          />
        </View>
      ))}
      {error !== undefined && <Text>{error}</Text>}
      <Button label="Ajouter un ingrédient" variant="secondary" onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  line: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
