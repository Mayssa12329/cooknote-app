/**
 * Écran de scan d'un QR code (G6), ouvert en modale (E4).
 *
 * On scanne un QR code de la forme `cooknote://recipe/{id}`. L'identifiant est
 * renvoyé au formulaire du carnet, qui vérifie qu'il correspond bien à une
 * recette connue et affiche un message clair sinon.
 *
 * Le refus de la permission caméra est géré (G7) : un message explique le
 * problème et propose d'ouvrir les réglages du téléphone.
 */
import { useIsFocused } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useRef } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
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
import type { JournalStackParamList } from '@/navigation/types';

type Props = NativeStackScreenProps<JournalStackParamList, 'ScanQR'>;

/** Alias local pour respecter la contrainte `noUncheckedIndexedAccess`. */
type ScannedObjectTypeList = Parameters<typeof useObjectOutput>[0]['types'];

const SCAN_TYPES: ScannedObjectTypeList = ['qr'];

/** Extrait l'identifiant de recette d'une URL `cooknote://recipe/{id}`. */
function parseRecipeId(value: string): string {
  const prefix = 'cooknote://recipe/';
  return value.startsWith(prefix) ? value.slice(prefix.length).trim() : value.trim();
}

export function ScanQRScreen({ navigation }: Props) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const handled = useRef(false);

  const onObjectsScanned = useCallback(
    (objects: ScannedObject[]) => {
      if (handled.current) {
        return;
      }
      for (const object of objects) {
        if (isScannedCode(object) && object.value !== undefined) {
          handled.current = true;
          navigation.navigate({
            name: 'JournalForm',
            params: { recipeId: parseRecipeId(object.value) },
            merge: true,
          });
          return;
        }
      }
    },
    [navigation],
  );

  const objectOutput = useObjectOutput({
    types: SCAN_TYPES,
    onObjectsScanned,
  });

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

  return (
    <AppLayout title="Scanner un QR code" headerLeft={headerLeft}>
      <View style={[styles.preview, { borderRadius: theme.radii.md }]}>
        {device !== undefined ? (
          <Camera
            style={StyleSheet.absoluteFill}
            device={device}
            isActive={isFocused}
            outputs={[objectOutput]}
          />
        ) : (
          <Text variant="caption" muted center>
            Aucune caméra disponible.
          </Text>
        )}
      </View>
      <Text variant="caption" muted center style={styles.hint}>
        Visez un QR code « cooknote://recipe/… ».
      </Text>
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  permission: {
    alignItems: 'center',
    gap: 12,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 48,
  },
  permissionTitle: {
    marginTop: 8,
  },
  permissionText: {
    marginBottom: 8,
  },
  preview: {
    aspectRatio: 1,
    backgroundColor: '#000',
    overflow: 'hidden',
    width: '100%',
  },
  hint: {
    marginTop: 12,
  },
});
