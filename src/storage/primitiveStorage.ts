import Constants from 'expo-constants';
import { createMMKV } from 'react-native-mmkv';

const STORAGE_ENCRYPTION_KEY: string =
  Constants.expoConfig?.extra?.storageEncryptionKey;

const primitiveStorage = createMMKV({
  id: 'schmooze-storage',
  encryptionKey: STORAGE_ENCRYPTION_KEY,
});

export default primitiveStorage;
