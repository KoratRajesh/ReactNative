import {
  RxDatabase,
  addRxPlugin,
  createRxDatabase,
  RxCollection,
} from 'rxdb/plugins/core';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { RxDBQueryBuilderPlugin } from 'rxdb/plugins/query-builder';
import { RxDBUpdatePlugin } from 'rxdb/plugins/update';
import {
  getRxStorageSQLiteTrial,
  getSQLiteBasicsQuickSQLite,
} from 'rxdb/plugins/storage-sqlite';
import { open } from 'react-native-nitro-sqlite';
import { messageSchema } from './models';
import { DBMessage } from '../../types';
import * as CryptoJS from 'crypto-js';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';

// React Native polyfills for RxDB using crypto-js
if (typeof global !== 'undefined') {
  // Polyfill for crypto.subtle using crypto-js
  if (!(global as any).crypto) {// eslint-disable-line @typescript-eslint/no-explicit-any
    (global as any).crypto = {}; // eslint-disable-line @typescript-eslint/no-explicit-any
  }

  if (!(global as any).crypto.subtle) { // eslint-disable-line @typescript-eslint/no-explicit-any
    // Use crypto-js for proper hashing
    const digest = async (
      algorithm: string,
      data: ArrayBuffer | Uint8Array
    ): Promise<ArrayBuffer> => {
      const input = data instanceof ArrayBuffer ? new Uint8Array(data) : data;
      const inputString = Array.from(input)
        .map((b) => String.fromCharCode(b))
        .join('');

      let hash: CryptoJS.lib.WordArray;

      // Support common hash algorithms
      switch (algorithm.toLowerCase()) {
        case 'sha-1':
          hash = CryptoJS.SHA1(inputString);
          break;
        case 'sha-256':
          hash = CryptoJS.SHA256(inputString);
          break;
        case 'sha-512':
          hash = CryptoJS.SHA512(inputString);
          break;
        case 'md5':
          hash = CryptoJS.MD5(inputString);
          break;
        default:
          // Default to SHA-256
          hash = CryptoJS.SHA256(inputString);
      }

      // Convert CryptoJS WordArray to ArrayBuffer
      const hashHex = hash.toString(CryptoJS.enc.Hex);
      const result = new ArrayBuffer(hashHex.length / 2);
      const view = new Uint8Array(result);

      for (let i = 0; i < hashHex.length; i += 2) {
        view[i / 2] = parseInt(hashHex.substr(i, 2), 16);
      }

      return result;
    };

    const getRandomValues = (array: Uint8Array): Uint8Array => {
      // Use crypto-js random for better randomness
      const randomWords = CryptoJS.lib.WordArray.random(array.length);
      const randomBytes = CryptoJS.enc.Latin1.parse(
        randomWords.toString(CryptoJS.enc.Latin1)
      );

      for (let i = 0; i < array.length; i++) {
        array[i] =
          (randomBytes.words[Math.floor(i / 4)] >>> (24 - (i % 4) * 8)) & 0xff;
      }
      return array;
    };

    (global as any).crypto = {// eslint-disable-line @typescript-eslint/no-explicit-any
      subtle: { digest },
      getRandomValues,
    };
  }

  // TextEncoder/TextDecoder polyfills for React Native
  if (!(global as any).TextEncoder) { // eslint-disable-line @typescript-eslint/no-explicit-any
    (global as any).TextEncoder = class TextEncoder {// eslint-disable-line @typescript-eslint/no-explicit-any
      encode(input: string): Uint8Array {
        const utf8 = CryptoJS.enc.Utf8.parse(input);
        const result = new Uint8Array(utf8.sigBytes);
        for (let i = 0; i < utf8.sigBytes; i++) {
          result[i] =
            (utf8.words[Math.floor(i / 4)] >>> (24 - (i % 4) * 8)) & 0xff;
        }
        return result;
      }
    };
  }

  if (!(global as any).TextDecoder) {// eslint-disable-line @typescript-eslint/no-explicit-any
    (global as any).TextDecoder = class TextDecoder {// eslint-disable-line @typescript-eslint/no-explicit-any
      decode(input: Uint8Array): string {
        const wordArray = CryptoJS.lib.WordArray.create(input as any); // eslint-disable-line @typescript-eslint/no-explicit-any
        return CryptoJS.enc.Utf8.stringify(wordArray);
      }
    };
  }
}

// Add required RxDB plugins
addRxPlugin(RxDBQueryBuilderPlugin); // Required for .find(), .findOne(), etc.
addRxPlugin(RxDBUpdatePlugin); // Required for .upsert(), .update(), etc.

if (__DEV__) {
  addRxPlugin(RxDBDevModePlugin);
}

export interface DatabaseCollections {
  messages: RxCollection<DBMessage>;
}

// Singleton pattern for database instance
let database: RxDatabase<DatabaseCollections> | null = null;
let initPromise: Promise<RxDatabase<DatabaseCollections>> | null = null;

// Database configuration
const DATABASE_NAME = 'schmooze-dating-database';

// Cleanup function for hot reload
export const destroyDatabase = async () => {
  if (database) {
    console.log('🧹 Destroying existing database for hot reload');
    await (database as any).destroy(); // eslint-disable-line @typescript-eslint/no-explicit-any
    database = null;
    initPromise = null;
  }
};

// Handle React Native hot reload
if (__DEV__ && (module as any).hot) {  // eslint-disable-line @typescript-eslint/no-explicit-any

  ((module as any).hot as any).dispose(destroyDatabase); // eslint-disable-line @typescript-eslint/no-explicit-any
}

/**
 * Initialize database following RxDB best practices
 * Uses singleton pattern to prevent multiple database instances
 */
const initDatabase = async (): Promise<RxDatabase<DatabaseCollections>> => {
  try {
    console.log('🚀 Initializing RxDB database...');

    // Use SQLite storage for persistence
    const storage = __DEV__
      ? wrappedValidateAjvStorage({
          storage: getRxStorageSQLiteTrial({
            sqliteBasics: getSQLiteBasicsQuickSQLite(open),
          }),
        })
      : getRxStorageSQLiteTrial({
          sqliteBasics: getSQLiteBasicsQuickSQLite(open),
        });

    // Create database with consistent name for persistence
    database = await createRxDatabase<DatabaseCollections>({
      name: DATABASE_NAME,
      storage,
      allowSlowCount: true,
      multiInstance: false, // Required for React Native
      ignoreDuplicate: false, // Prevent duplicates in production
    });

    console.log('📦 Database created, adding collections...');

    // Add collections to database
    await database.addCollections({
      messages: {
        schema: messageSchema,
        // Optional: Add migration strategies here for schema updates
        migrationStrategies: {
          // Example: 1: (oldDoc) => ({ ...oldDoc, newField: 'defaultValue' })
        },
      },
    });

    console.log('✅ RxDB database and collections initialized successfully');
    console.log('📊 Available collections:', Object.keys(database.collections));

    return database;
  } catch (error) {
    console.error('❌ Error initializing database:', error);
    // Reset state on error
    database = null;
    initPromise = null;
    throw error;
  }
};

/**
 * Get database instance using singleton pattern
 * Ensures only one database instance is created and reused
 */
export const getDatabase = async (): Promise<
  RxDatabase<DatabaseCollections>
> => {
  // Return existing database if already initialized
  if (database) {
    return database;
  }
  // Return existing initialization promise if already in progress
  if (initPromise) {
    return initPromise;
  }

  // Start new initialization
  initPromise = initDatabase();

  try {
    const db = await initPromise;
    return db;
  } catch (error) {
    // Reset promise on error so next call can retry
    initPromise = null;
    throw error;
  }
};

/**
 * Check if database is ready
 */
export const isDatabaseReady = (): boolean => {
  return database !== null;
};

/**
 * Get database synchronously (throws if not ready)
 */
export const getDatabaseSync = (): RxDatabase<DatabaseCollections> => {
  if (!database) {
    throw new Error('Database not initialized. Call getDatabase() first.');
  }
  return database;
};
