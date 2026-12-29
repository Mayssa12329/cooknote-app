/* eslint-env jest, node */
/**
 * Configuration globale de Jest : mocks des modules natifs, indisponibles dans
 * l'environnement Node utilisé par les tests unitaires.
 */

// MMKV : stockage clé/valeur en mémoire, effacé à chaque suite de tests.
jest.mock('react-native-mmkv', () => {
  const memory = new Map();
  return {
    createMMKV: () => ({
      set: (key, value) => {
        memory.set(key, value);
      },
      getString: key => memory.get(key),
      getNumber: key => memory.get(key),
      getBoolean: key => memory.get(key),
      contains: key => memory.has(key),
      remove: key => {
        memory.delete(key);
      },
      getAllKeys: () => Array.from(memory.keys()),
      clearAll: () => {
        memory.clear();
      },
    }),
  };
});

// Chiffrement : on délègue au module `crypto` de Node.
jest.mock('react-native-quick-crypto', () => {
  const nodeCrypto = require('crypto');
  return {
    randomBytes: size => nodeCrypto.randomBytes(size),
    pbkdf2Sync: (password, salt, iterations, keylen, digest) =>
      nodeCrypto.pbkdf2Sync(password, salt, iterations, keylen, digest),
  };
});

// Icônes : composant factice, aucune police native requise.
jest.mock('@react-native-vector-icons/ionicons', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: props => React.createElement('Ionicons', props),
  };
});

// Zones sûres (encoches / barres système) : mock officiel de la librairie.
jest.mock('react-native-safe-area-context', () =>
  require('react-native-safe-area-context/jest/mock').default,
);

// Système de fichiers (react-native-fs) : mock en mémoire, sans module natif.
jest.mock('react-native-fs', () => ({
  DocumentDirectoryPath: '/documents',
  CachesDirectoryPath: '/cache',
  exists: jest.fn(async () => true),
  mkdir: jest.fn(async () => {}),
  copyFile: jest.fn(async () => {}),
}));

// Sélecteur de photo (galerie) : renvoie une annulation par défaut.
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
}));

// Caméra / photo : composants et hooks factices, aucun module natif requis.
jest.mock('react-native-vision-camera', () => {
  const React = require('react');
  return {
    Camera: props => React.createElement('Camera', props),
    useCameraDevice: () => undefined,
    useCameraPermission: () => ({
      hasPermission: false,
      canRequestPermission: true,
      requestPermission: jest.fn(),
    }),
    usePhotoOutput: () => ({
      capturePhotoToFile: jest.fn(async () => ({ filePath: '/tmp/cooknote.jpg' })),
    }),
  };
});

// Scanner de QR (Barcode Scanner MLKit) : hook factice, aucun module natif requis.
jest.mock('react-native-vision-camera-barcode-scanner', () => ({
  useBarcodeScannerOutput: () => ({}),
}));

// Écran de démarrage (bootsplash) : masquage immédiat, sans natif.
jest.mock('react-native-bootsplash', () => ({
  __esModule: true,
  default: { hide: jest.fn(async () => {}) },
}));
