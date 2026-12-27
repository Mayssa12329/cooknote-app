/**
 * Photos de l'application : prise de vue, choix dans la galerie et copie dans
 * le dossier de documents (G3, G4, G5).
 *
 * La copie dans le dossier de documents est indispensable pour que la photo
 * s'affiche encore après un redémarrage : l'URI renvoyée par la caméra ou la
 * galerie pointe vers un fichier temporaire que le système peut supprimer.
 *
 * Aucun appel réseau : tout reste local au téléphone.
 */
import { Directory, File, Paths } from 'expo-file-system';
import {
  launchCamera,
  launchImageLibrary,
  type CameraOptions,
  type ImageLibraryOptions,
} from 'react-native-image-picker';

/** Sous-dossier de `Paths.document` où sont rangées les photos. */
const PHOTO_DIRECTORY = 'photos';

const CAMERA_OPTIONS: CameraOptions = {
  mediaType: 'photo',
  saveToPhotos: false,
  quality: 0.8,
  includeBase64: false,
};

const LIBRARY_OPTIONS: ImageLibraryOptions = {
  mediaType: 'photo',
  quality: 0.8,
  selectionLimit: 1,
  includeBase64: false,
};

/** Résultat d'une prise de vue ou d'un choix dans la galerie. */
export type PhotoResult =
  | { status: 'success'; uri: string }
  | { status: 'cancelled' }
  | { status: 'error'; code?: string; message: string };

/** Dossier des photos, créé au premier besoin. */
function photosDirectory(): Directory {
  const directory = new Directory(Paths.document, PHOTO_DIRECTORY);
  if (!directory.exists) {
    directory.create({ intermediates: true, idempotent: true });
  }
  return directory;
}

/** Extension à conserver lors de la copie (par défaut `.jpg`). */
function extensionOf(uri: string): string {
  const match = /\.([a-zA-Z0-9]+)(?:\?.*)?$/.exec(uri);
  const extension = match?.[1];
  return extension === undefined ? '.jpg' : `.${extension.toLowerCase()}`;
}

/**
 * Copie une photo dans le dossier de documents de l'application et renvoie sa
 * nouvelle URI persistante. En cas d'échec de copie, l'URI d'origine est
 * conservée pour ne pas perdre la photo.
 */
export async function copyPhotoToDocuments(sourceUri: string): Promise<string> {
  try {
    const source = new File(sourceUri);
    const destination = new File(
      photosDirectory(),
      `photo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}${extensionOf(
        sourceUri,
      )}`,
    );
    await source.copy(destination);
    return destination.uri;
  } catch {
    return sourceUri;
  }
}

/** Convertit la réponse du sélecteur d'images en `PhotoResult`. */
async function toResult(
  response: Awaited<ReturnType<typeof launchImageLibrary>>,
): Promise<PhotoResult> {
  if (response.didCancel) {
    return { status: 'cancelled' };
  }
  if (response.errorCode !== undefined) {
    return {
      status: 'error',
      code: response.errorCode,
      message: response.errorMessage ?? 'Impossible de lire la photo.',
    };
  }
  const uri = response.assets?.[0]?.uri;
  if (uri === undefined) {
    return { status: 'error', message: 'Aucune photo n’a été fournie.' };
  }
  return { status: 'success', uri: await copyPhotoToDocuments(uri) };
}

/** Prend une photo avec la caméra, puis la copie dans les documents. */
export async function takePhoto(): Promise<PhotoResult> {
  return toResult(await launchCamera(CAMERA_OPTIONS));
}

/** Choisit une photo dans la galerie, puis la copie dans les documents. */
export async function pickPhoto(): Promise<PhotoResult> {
  return toResult(await launchImageLibrary(LIBRARY_OPTIONS));
}

/** Indique si l'erreur correspond à un refus de permission caméra/galerie (G7). */
export function isPermissionError(result: PhotoResult): boolean {
  if (result.status !== 'error') {
    return false;
  }
  const code = result.code?.toLowerCase() ?? '';
  return code.includes('permission') || code.includes('denied');
}
