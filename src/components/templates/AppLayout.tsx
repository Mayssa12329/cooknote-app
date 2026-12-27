/**
 * Template AppLayout : structure d'écran commune à toute l'application.
 *
 * Il prend en charge la zone sûre (encoche / barre de statut), un en-tête
 * optionnel, l'évitement du clavier et un conteneur défilant optionnel.
 * Les écrans ne posent jamais ces contraintes eux-mêmes : ils enveloppent
 * simplement leur contenu dans `<AppLayout>`.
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
  /** Titre affiché dans l'en-tête. Si absent, aucun en-tête n'est rendu. */
  title?: string;
  /** Sous-titre optionnel affiché sous le titre. */
  subtitle?: string;
  /** Élément affiché à gauche de l'en-tête (ex. bouton retour). */
  headerLeft?: React.ReactNode;
  /** Élément affiché à droite de l'en-tête (ex. accès au profil). */
  headerRight?: React.ReactNode;
  /** Enveloppe le contenu dans un `ScrollView` (utile pour les formulaires). */
  scroll?: boolean;
  /** Évite que le clavier masque le contenu (utile pour les formulaires). */
  keyboardAvoiding?: boolean;
  /** Style supplémentaire appliqué au conteneur de contenu. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Style supplémentaire appliqué à la zone sûre racine. */
  style?: StyleProp<ViewStyle>;
}

export function AppLayout({
  children,
  title,
  subtitle,
  headerLeft,
  headerRight,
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
      edges={['top', 'bottom']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }, style]}
    >
      <StatusBar barStyle={theme.isDark ? 'light-content' : 'dark-content'} />
      {title || headerLeft || headerRight ? (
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
