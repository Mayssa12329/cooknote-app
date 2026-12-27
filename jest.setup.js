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

// Système de fichiers (expo-file-system) : implémentation en mémoire, sans
// module natif. Les chemins sont reconstruits en `file://…` comme le ferait
// la vraie librairie.
jest.mock('expo-file-system', () => {
  const toUri = part => (typeof part === 'string' ? part : part.uri);
  class Directory {
    constructor(...parts) {
      this.uri = parts.map(toUri).join('/');
    }
    get exists() {
      return true;
    }
    create() {}
  }
  class File {
    constructor(...parts) {
      this.uri = parts.map(toUri).join('/');
    }
    copy() {}
  }
  return {
    Directory,
    File,
    Paths: {
      document: { uri: 'file:///documents' },
      cache: { uri: 'file:///cache' },
    },
  };
});

// Sélecteur de photo (caméra / galerie) : renvoie une annulation par défaut.
jest.mock('react-native-image-picker', () => ({
  launchCamera: jest.fn(async () => ({ didCancel: true })),
  launchImageLibrary: jest.fn(async () => ({ didCancel: true })),
}));

// Caméra / scan de QR : composants et hooks factices, aucun module natif requis.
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
    useObjectOutput: () => ({}),
    isScannedCode: () => false,
  };
});

// Écran de démarrage (bootsplash) : masquage immédiat, sans natif.
jest.mock('react-native-bootsplash', () => ({
  __esModule: true,
  default: { hide: jest.fn(async () => {}) },
}));
