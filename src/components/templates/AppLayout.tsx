/**
 * Template AppLayout : structure d'écran commune à toute l'application.
 *
 * Prend en charge la zone sûre, la barre de statut, l'évitement du clavier et
 * le défilement optionnel. Les en-têtes principaux sont gérés nativement par
 * React Navigation (comme dans la navigation d'Emna) ; `showHeader` reste
 * disponible pour les modales sans navigateur natif.
 */
import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '@/components/organisms/Header';
import { useTheme } from '@/hooks/useTheme';

export interface AppLayoutProps {
  children: React.ReactNode;
  /** Titre affiché uniquement si `showHeader` est activé (ex. modale interne). */
  title?: string;
  subtitle?: string;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  /** Affiche un en-tête interne (utile dans une `<Modal>` sans header natif). */
  showHeader?: boolean;
  /** Enveloppe le contenu dans un `ScrollView` (utile pour les formulaires). */
  scroll?: boolean;
  /** Évite que le clavier masque le contenu (utile pour les formulaires). */
  keyboardAvoiding?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

export function AppLayout({
  children,
  title,
  subtitle,
  headerLeft,
  headerRight,
  showHeader = false,
  scroll = false,
  keyboardAvoiding = false,
  contentStyle,
  style,
}: AppLayoutProps) {
  const { theme } = useTheme();

  const content = (
    <View style={[styles.content, contentStyle]}>{children}</View>
  );

  const body = scroll ? (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {content}
    </ScrollView>
  ) : (
    content
  );

  return (
    <SafeAreaView
      edges={showHeader ? ['top', 'bottom'] : ['bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }, style]}
    >
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      {showHeader ? (
        <View
          style={[
            styles.header,
            {
              borderBottomColor: theme.colors.border,
              paddingHorizontal: theme.spacing.lg,
            },
          ]}
        >
          {headerLeft ? <View style={styles.headerLeft}>{headerLeft}</View> : null}
          <View style={styles.flex}>
            <Header title={title ?? ''} subtitle={subtitle} right={headerRight} />
          </View>
        </View>
      ) : null}
      {keyboardAvoiding ? (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          {body}
        </KeyboardAvoidingView>
      ) : (
        body
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: 12,
  },
  headerLeft: {
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
