import { StyleSheet, View } from 'react-native';
import { Button, Input, Text } from '@/components/atoms';

export interface StepRow {
  key: string;
  text: string;
}

interface Props {
  rows: StepRow[];
  onChange: (rows: StepRow[]) => void;
  onAdd: () => void;
  error?: string;
}

export function StepFields({ rows, onChange, onAdd, error }: Props) {
  return (
    <View style={styles.container}>
      <Text variant="subtitle">Étapes</Text>
      {rows.map((row, index) => (
        <View key={row.key}>
          <Input
            label={`Étape ${index + 1}`}
            value={row.text}
            multiline
            onChangeText={text =>
              onChange(rows.map(item => (item.key === row.key ? { ...item, text } : item)))
            }
          />
          <Button
            label="Supprimer cette étape"
            variant="ghost"
            onPress={() => onChange(rows.filter(item => item.key !== row.key))}
          />
        </View>
      ))}
      {error !== undefined && <Text>{error}</Text>}
      <Button label="Ajouter une étape" variant="secondary" onPress={onAdd} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
});
