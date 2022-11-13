import { MMKV } from 'react-native-mmkv';
import { STORAGE_ENCRYPTION_KEY } from '@env';

export const primitiveStorage = new MMKV({
  id: 'schmooze-storage',
  encryptionKey: STORAGE_ENCRYPTION_KEY,
});
