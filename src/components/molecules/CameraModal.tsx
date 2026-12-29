import { Modal, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Camera, useCameraDevice, usePhotoOutput } from 'react-native-vision-camera';

import { Button, Text } from '@/components/atoms';
import { useTheme } from '@/hooks/useTheme';
import { copyPhotoToDocuments } from '@/utils/photoLibrary';

interface Props {
  onPhoto: (uri: string) => void;
  onClose: () => void;
}

export function CameraModal({ onPhoto, onClose }: Props) {
  const { theme } = useTheme();
  const device = useCameraDevice('back');
  const photoOutput = usePhotoOutput();
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const capture = async () => {
    setCapturing(true);
    try {
      const file = await photoOutput.capturePhotoToFile({}, {});
      onPhoto(await copyPhotoToDocuments(`file://${file.filePath}`));
    } catch {
      setError('Impossible de prendre la photo. Réessayez.');
      setCapturing(false);
    }
  };

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <View style={[styles.container, { backgroundColor: theme.colors.card }]}>
        {device === undefined ? (
          <Text style={styles.camera}>Aucune caméra disponible.</Text>
        ) : (
          <Camera
            style={styles.camera}
            device={device}
            isActive
            outputs={[photoOutput]}
          />
        )}
        {error !== null && <Text>{error}</Text>}
        <Button
          label="Capturer la photo"
          onPress={capture}
          loading={capturing}
          disabled={device === undefined}
        />
        <Button label="Annuler" variant="ghost" onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  camera: { flex: 1 },
});
