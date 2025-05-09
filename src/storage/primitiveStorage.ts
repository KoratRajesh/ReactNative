import Constants from 'expo-constants';
import { MMKV } from 'react-native-mmkv';

const STORAGE_ENCRYPTION_KEY: string =
  Constants.expoConfig?.extra?.storageEncryptionKey;

const primitiveStorage = new MMKV({
  id: 'schmooze-storage',
  encryptionKey: STORAGE_ENCRYPTION_KEY,
});

export default primitiveStorage;
