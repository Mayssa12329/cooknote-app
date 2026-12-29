/**
 * Écran de scan d'un QR code (G6), ouvert en modale racine (E4).
 *
 * On scanne un QR code de la forme `cooknote://recipe/{id}`. L'identifiant est
 * vérifié via `useRecipesStore.fetchRecipeById` (qui passe par `recipeRepository.getById`
 * et lève `RecipeNotFoundError` si l'identifiant est inconnu).
 *
 * Le scan passe par le Barcode Scanner MLKit de VisionCamera
 * (`useBarcodeScannerOutput`), qui fonctionne sur iOS et Android — contrairement
 * à l'Object Output natif de VisionCamera, limité à iOS.
 */
import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';
import {
  useBarcodeScannerOutput,
  type Barcode,
  type TargetBarcodeFormat,
} from 'react-native-vision-camera-barcode-scanner';

import { Button, Icon, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { RootScreenProps } from '@/navigation/types';
import { RecipeNotFoundError } from '@/repositories/errors';
import { useRecipeStore } from '@/store/useRecipeStore';

/** Formats recherchés : uniquement les QR codes. */
const SCAN_FORMATS: TargetBarcodeFormat[] = ['qr-code'];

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

  const fetchRecipeById = useRecipeStore(state => state.fetchRecipeById);

  const handled = useRef(false);
  const [checking, setChecking] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  const verifyAndNavigate = useCallback(
    async (rawValue: string) => {
      const recipeId = parseRecipeId(rawValue);
      setChecking(true);
      setScanError(null);
      try {
        const recipe = await fetchRecipeById(recipeId);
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
    [fetchRecipeById, navigation],
  );

  const onBarcodesScanned = useCallback(
    (barcodes: Barcode[]) => {
      if (handled.current) {
        return;
      }
      const value = barcodes[0]?.rawValue;
      if (value !== undefined && value.length > 0) {
        handled.current = true;
        verifyAndNavigate(value);
      }
    },
    [verifyAndNavigate],
  );

  const onScanError = useCallback((error: Error) => {
    setScanError(`Erreur de scan : ${error.message}`);
  }, []);

  const scannerOutput = useBarcodeScannerOutput({
    barcodeFormats: SCAN_FORMATS,
    onBarcodeScanned: onBarcodesScanned,
    onError: onScanError,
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
          outputs={[scannerOutput]}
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
