import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';

interface Props {
  title: string;
  children?: ReactNode;
}

// Écran provisoire, remplacé quand le vrai écran sera développé.
export function PlaceholderScreen({ title, children }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12 },
  title: { fontSize: 22, fontWeight: '600', textAlign: 'center' },
});
