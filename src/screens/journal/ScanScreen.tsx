/**
 * Écran de scan d'un QR code (G6), ouvert en modale racine (E4).
 *
 * On scanne un QR code de la forme `cooknote://recipe/{id}`. L'identifiant est
 * vérifié via `useRecipesStore.fetchRecipeById` (qui passe par `recipeRepository.getById`
 * et lève `RecipeNotFoundError` si l'identifiant est inconnu).
 */
import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import {
  Camera,
  isScannedCode,
  useCameraDevice,
  useCameraPermission,
  useObjectOutput,
  type ScannedObject,
} from 'react-native-vision-camera';

import { Button, Icon, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { RootScreenProps } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/errors';
import { useAuthStore } from '@/store/useAuthStore';
import { useRecipesStore } from '@/store/useRecipesStore';

type ScannedObjectTypeList = Parameters<typeof useObjectOutput>[0]['types'];
const SCAN_TYPES: ScannedObjectTypeList = ['qr'];

/** Extrait l'identifiant de recette d'une URL `cooknote://recipe/{id}`. */
function parseRecipeId(value: string): string {
  const prefix = 'cooknote://recipe/';
  return value.startsWith(prefix) ? value.slice(prefix.length).trim() : value.trim();
}

export function ScanScreen({ navigation }: RootScreenProps<'Scan'>) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();

  const userId = useAuthStore(state => state.currentUser?.id ?? '');
  const fetchRecipeById = useRecipesStore(state => state.fetchRecipeById);

  const handled = useRef(false);
  const [checking, setChecking] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const verifyAndNavigate = useCallback(
    async (rawValue: string) => {
      const recipeId = parseRecipeId(rawValue);
      setChecking(true);
      setScanError(null);
      try {
        const recipe = await fetchRecipeById(userId, recipeId);
        navigation.navigate('App', {
          screen: 'JournalTab',
          params: {
            screen: 'JournalNew',
            params: { recipeId: recipe.id },
          },
        });
      } catch (err) {
        if (err instanceof RecipeNotFoundError) {
          setScanError(`Identifiant de recette inconnu : "${recipeId}".`);
        } else {
          setScanError(
            err instanceof Error
              ? err.message
              : 'Erreur lors de la vérification du QR code.',
          );
        }
      } finally {
        setChecking(false);
      }
    },
    [fetchRecipeById, navigation, userId],
  );

  const onObjectsScanned = useCallback(
    (objects: ScannedObject[]) => {
      if (handled.current) {
        return;
      }
      for (const object of objects) {
        if (isScannedCode(object) && object.value !== undefined) {
          handled.current = true;
          verifyAndNavigate(object.value);
          return;
        }
      }
    },
    [verifyAndNavigate],
  );

  const objectOutput = useObjectOutput({
    types: SCAN_TYPES,
    onObjectsScanned,
  });

  const handleRetryScan = () => {
    handled.current = false;
    setScanError(null);
  };

  const headerLeft = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Fermer"
      hitSlop={12}
      onPress={navigation.goBack}
    >
      <Icon name="close" size={24} color={theme.colors.text} />
    </Pressable>
  );

  if (!hasPermission) {
    return (
      <AppLayout title="Scanner un QR code" headerLeft={headerLeft}>
        <View style={styles.permission}>
          <Icon name="camera-outline" size={40} color={theme.colors.textMuted} />
          <Text variant="subtitle" center style={styles.permissionTitle}>
            Accès à la caméra requis
          </Text>
          <Text variant="caption" muted center style={styles.permissionText}>
            Pour scanner un QR code de recette, CookNote a besoin de la caméra.
          </Text>
          {canRequestPermission ? (
            <Button label="Autoriser la caméra" onPress={requestPermission} />
          ) : (
            <Button
              label="Ouvrir les réglages"
              onPress={() => Linking.openSettings()}
            />
          )}
        </View>
      </AppLayout>
    );
  }

  if (device === undefined) {
    return (
      <AppLayout title="Scanner un QR code" headerLeft={headerLeft}>
        <View style={styles.permission}>
          <Text variant="body" muted center>
            Aucune caméra arrière disponible sur cet appareil.
          </Text>
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Scanner un QR code" headerLeft={headerLeft}>
      <View style={[styles.cameraBox, { borderRadius: theme.radii.md }]}>
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused && !checking && scanError === null}
          outputs={[objectOutput]}
        />
        {checking ? (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text variant="body" color="#FFFFFF" style={styles.overlayText}>
              Vérification de la recette…
            </Text>
          </View>
        ) : null}
      </View>

      {scanError !== null ? (
        <View style={styles.errorBox}>
          <Text variant="caption" color={theme.colors.danger} center>
            {scanError}
          </Text>
          <Button label="Réessayer le scan" onPress={handleRetryScan} />
        </View>
      ) : (
        <Text variant="caption" muted center style={styles.hint}>
          Placez un QR code cooknote://recipe/… devant la caméra.
        </Text>
      )}
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  permission: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  permissionTitle: {
    marginTop: 12,
    marginBottom: 8,
  },
  permissionText: {
    marginBottom: 20,
  },
  cameraBox: {
    flex: 1,
    overflow: 'hidden',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  overlayText: {
    marginTop: 8,
  },
  errorBox: {
    marginTop: 12,
    gap: 10,
  },
  hint: {
    marginTop: 12,
  },
});
