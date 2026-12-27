import { StyleSheet, View } from 'react-native';
import { Chip, Text } from '@/components/atoms';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const CHOICES = [1, 2, 3, 4, 5, 6, 7, 8];

export function ServingsSelector({ value, onChange }: Props) {
  return (
    <View style={styles.container}>
      <Text variant="subtitle">Personnes</Text>
      <View style={styles.row}>
        {CHOICES.map(choice => (
          <Chip
            key={choice}
            label={String(choice)}
            selected={choice === value}
            onPress={() => onChange(choice)}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
