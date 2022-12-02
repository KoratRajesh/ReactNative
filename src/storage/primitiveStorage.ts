import { MMKV } from 'react-native-mmkv';
import Constants from 'expo-constants';

const STORAGE_ENCRYPTION_KEY = Constants.expoConfig.extra.storageEncryptionKey;

export const primitiveStorage = new MMKV({
  id: 'schmooze-storage',
  encryptionKey: STORAGE_ENCRYPTION_KEY,
});
