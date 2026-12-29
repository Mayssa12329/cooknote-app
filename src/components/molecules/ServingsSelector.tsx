import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';

interface Props {
  value: number;
  onChange: (value: number) => void;
}

const MIN = 1;
const MAX = 20;

export function ServingsSelector({ value, onChange }: Props) {
  const { theme } = useTheme();

  const button = (label: string, name: string, next: number) => {
    const disabled = next < MIN || next > MAX;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={() => onChange(next)}
        style={[
          styles.button,
          { backgroundColor: theme.colors.surface, opacity: disabled ? 0.4 : 1 },
        ]}
      >
        <Text variant="title">{label}</Text>
      </Pressable>
    );
  };

  return (
    <View style={styles.container}>
      <Text variant="subtitle">Personnes</Text>
      <View style={styles.row}>
        {button('−', 'Une personne de moins', value - 1)}
        <Text variant="title" center style={styles.value}>
          {value}
        </Text>
        {button('+', 'Une personne de plus', value + 1)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  button: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: { minWidth: 36 },
});
