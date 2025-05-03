import { MMKV } from 'react-native-mmkv';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_ENCRYPTION_KEY: string =
  Constants.expoConfig?.extra?.storageEncryptionKey;

let storage: MMKV | typeof AsyncStorage;

try {
  storage = new MMKV({
    id: 'schmooze-storage',
    encryptionKey: STORAGE_ENCRYPTION_KEY,
  });
} catch (error) {
  console.warn(
    'MMKV initialization failed, falling back to AsyncStorage:',
    error
  );
  storage = AsyncStorage;
}

const primitiveStorage = {
  set: async (key: string, value: unknown) => {
    try {
      if (storage instanceof MMKV) {
        if (typeof value === 'string') {
          storage.set(key, value);
        } else {
          storage.set(key, JSON.stringify(value));
        }
      } else {
        await storage.setItem(key, JSON.stringify(value));
      }
    } catch (error) {
      console.error('Error setting storage:', error);
    }
  },

  getString: (key: string) => {
    try {
      if (storage instanceof MMKV) {
        return storage.getString(key);
      } else {
        return storage.getItem(key);
      }
    } catch (error) {
      console.error('Error getting string from storage:', error);
      return null;
    }
  },

  getNumber: (key: string) => {
    try {
      if (storage instanceof MMKV) {
        return storage.getNumber(key);
      } else {
        const value = storage.getItem(key);
        return value ? Number(value) : null;
      }
    } catch (error) {
      console.error('Error getting number from storage:', error);
      return null;
    }
  },

  delete: async (key: string) => {
    try {
      if (storage instanceof MMKV) {
        storage.delete(key);
      } else {
        await storage.removeItem(key);
      }
    } catch (error) {
      console.error('Error deleting from storage:', error);
    }
  },

  clearAll: async () => {
    try {
      if (storage instanceof MMKV) {
        storage.clearAll();
      } else {
        await storage.clear();
      }
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
  },
  getBoolean: (key: string) => {
    try {
      if (storage instanceof MMKV) {
        return storage.getBoolean(key);
      } else {
        // const value = storage.getItem(key);
        // return value ? value === 'true' : null;
      }
    } catch (error) {
      console.error('Error getting boolean from storage:', error);
      return null;
    }
  },
  addOnValueChangedListener: (callback: (key: string) => void) => {
    if (storage instanceof MMKV) {
      const listener = storage.addOnValueChangedListener(callback);
      return {
        remove: () => listener.remove(),
      };
    }
    return {
      remove: () => {},
    };
  },
};

export default primitiveStorage;
