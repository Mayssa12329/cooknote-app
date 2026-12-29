/**
 * Écran de prise de photo (G3) avec VisionCamera, ouvert en modale racine.
 *
 * On capture une photo du plat, on la copie dans le dossier de documents (G5)
 * pour qu'elle survive au redémarrage, puis on revient au formulaire du carnet
 * (`JournalNew`) avec l'URI persistante dans ses paramètres.
 */
import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';

import { Button, Icon, Text } from '@/components/atoms';
import { AppLayout } from '@/components/templates';
import { useTheme } from '@/hooks/useTheme';
import type { RootScreenProps } from '@/navigation/types';
import { copyPhotoToDocuments } from '@/utils/photoLibrary';

export function PhotoCaptureScreen({
  navigation,
}: RootScreenProps<'PhotoCapture'>) {
  const { theme } = useTheme();
  const isFocused = useIsFocused();
  const device = useCameraDevice('back');
  const { hasPermission, canRequestPermission, requestPermission } =
    useCameraPermission();
  const photoOutput = usePhotoOutput();

  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCapture = useCallback(async () => {
    if (capturing) {
      return;
    }
    setCapturing(true);
    setError(null);
    try {
      const file = await photoOutput.capturePhotoToFile({}, {});
      const uri = await copyPhotoToDocuments(`file://${file.filePath}`);
      navigation.navigate('App', {
        screen: 'JournalTab',
        params: {
          screen: 'JournalNew',
          params: { photoUri: uri },
        },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Impossible de prendre la photo. Réessayez.',
      );
    } finally {
      setCapturing(false);
    }
  }, [capturing, navigation, photoOutput]);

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
      <AppLayout title="Prendre une photo" headerLeft={headerLeft}>
        <View style={styles.centered}>
          <Icon name="camera-outline" size={40} color={theme.colors.textMuted} />
          <Text variant="subtitle" center style={styles.title}>
            Accès à la caméra requis
          </Text>
          <Text variant="caption" muted center style={styles.text}>
            Pour photographier un plat, CookNote a besoin de la caméra.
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
      <AppLayout title="Prendre une photo" headerLeft={headerLeft}>
        <View style={styles.centered}>
          <Text variant="body" muted center>
            Aucune caméra arrière disponible sur cet appareil.
          </Text>
        </View>
      </AppLayout>
    );
  }

  return (
    <AppLayout title="Prendre une photo" headerLeft={headerLeft}>
      <View style={[styles.cameraBox, { borderRadius: theme.radii.md }]}>
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused && !capturing}
          outputs={[photoOutput]}
        />
        {capturing ? (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
          </View>
        ) : null}
      </View>

      {error !== null ? (
        <Text variant="caption" color={theme.colors.danger} center style={styles.text}>
          {error}
        </Text>
      ) : (
        <Text variant="caption" muted center style={styles.hint}>
          Cadrez votre plat puis capturez la photo.
        </Text>
      )}

      <Button
        label="Capturer la photo"
        onPress={handleCapture}
        loading={capturing}
      />
    </AppLayout>
  );
}

const styles = StyleSheet.create({
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    marginTop: 12,
    marginBottom: 8,
  },
  text: {
    marginTop: 12,
    marginBottom: 12,
  },
  cameraBox: {
    flex: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    marginBottom: 12,
  },
});
