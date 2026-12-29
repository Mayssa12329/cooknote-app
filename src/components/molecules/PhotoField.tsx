import { useState } from 'react';
import { Image, Linking, PermissionsAndroid, Platform, StyleSheet, View } from 'react-native';

import { Button, Text } from '@/components/atoms';
import { CameraModal } from '@/components/molecules/CameraModal';
import { pickPhoto } from '@/utils/photoLibrary';
import type { PhotoResult } from '@/utils/photoLibrary';

interface Props {
  uri: string;
  onChange: (uri: string) => void;
}

// La permission CAMERA est déclarée dans le manifeste : Android exige de la demander.
async function canUseCamera(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  const answer = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
  return answer === PermissionsAndroid.RESULTS.GRANTED;
}

export function PhotoField({ uri, onChange }: Props) {
  const [refused, setRefused] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);

  const handle = (result: PhotoResult) => {
    if (result.status === 'success') {
      onChange(result.uri);
      setError(null);
    } else if (result.status === 'error') {
      setError(result.message);
    }
  };

  const openCamera = async () => {
    const allowed = await canUseCamera();
    setRefused(!allowed);
    setCameraOpen(allowed);
  };

  return (
    <View style={styles.container}>
      <Text variant="subtitle">Photo</Text>
      {uri.startsWith('file://') && <Image source={{ uri }} style={styles.image} />}
      <Button label="Prendre une photo" variant="secondary" onPress={openCamera} />
      <Button
        label="Choisir dans la galerie"
        variant="secondary"
        onPress={async () => handle(await pickPhoto())}
      />
      {refused && (
        <>
          <Text>L'accès à la caméra est refusé.</Text>
          <Button label="Ouvrir les réglages" variant="ghost" onPress={Linking.openSettings} />
        </>
      )}
      {error !== null && <Text>{error}</Text>}
      {cameraOpen && (
        <CameraModal
          onClose={() => setCameraOpen(false)}
          onPhoto={photo => {
            onChange(photo);
            setCameraOpen(false);
          }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 8 },
  image: { height: 180, borderRadius: 12 },
});
