import { createRxDatabase, addRxPlugin, RxDatabase } from 'rxdb';
import { getRxStorageDexie } from 'rxdb/plugins/storage-dexie';
import { RxDBDevModePlugin } from 'rxdb/plugins/dev-mode';
import { RxDBQueryBuilderPlugin } from 'rxdb/plugins/query-builder';
import { RxDBUpdatePlugin } from 'rxdb/plugins/update';
import { wrappedValidateAjvStorage } from 'rxdb/plugins/validate-ajv';
import * as Crypto from 'expo-crypto';

if (typeof global.crypto.subtle === 'undefined') {
  global.crypto.subtle = {
    digest: Crypto.digest,
  };
}

import {
  notificationSchema,
  messageSchema,
  chatMessageMediaSchema,
  chatroomSchema,
} from './schema';
const storage = wrappedValidateAjvStorage({
  storage: getRxStorageDexie(),
});
// Add plugins
if (__DEV__) {
  addRxPlugin(RxDBDevModePlugin);
}
addRxPlugin(RxDBQueryBuilderPlugin);
addRxPlugin(RxDBUpdatePlugin);

export type AppCollections = {
  notifications: {
    schema: typeof notificationSchema;
  };
  messages: {
    schema: typeof messageSchema;
  };
  chatMessageMedia: {
    schema: typeof chatMessageMediaSchema;
  };
  chatrooms: {
    schema: typeof chatroomSchema;
  };
};

export type AppDatabase = RxDatabase<AppCollections>;

let database: AppDatabase | null = null;

export const getDatabase = async (): Promise<AppDatabase> => {
  if (!database) {
    database = await createRxDatabase<AppCollections>({
      name: 'appdb',
      storage,
      multiInstance: false,
      ignoreDuplicate: true,
    });

    await database.addCollections({
      notifications: {
        schema: notificationSchema,
      },
      messages: {
        schema: messageSchema,
      },
      chatMessageMedia: {
        schema: chatMessageMediaSchema,
      },
      chatrooms: {
        schema: chatroomSchema,
      },
    });
  }
  return database;
};
