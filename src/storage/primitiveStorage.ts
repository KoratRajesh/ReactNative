import Constants from 'expo-constants';
import { createMMKV } from 'react-native-mmkv';
const STORAGE_ENCRYPTION_KEY: string =
  Constants.expoConfig?.extra?.storageEncryptionKey;

const primitiveStorage = createMMKV({
  id: 'schmooze-storage',
  encryptionKey: STORAGE_ENCRYPTION_KEY,
});
primitiveStorage['delete'] = primitiveStorage.remove; // Alias delete to remove for backward compatibility

export default primitiveStorage;
