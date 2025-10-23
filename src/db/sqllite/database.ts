import * as SQLite from 'expo-sqlite';
import { MESSAGE_INDEXES, MESSAGE_TABLE_SCHEMA } from '.';
import { CHATROOM_INDEXES, CHATROOM_TABLE_SCHEMA } from '.';
import { NOTIFICATION_INDEXES, NOTIFICATION_TABLE_SCHEMA } from '.';
import { CHAT_MESSAGE_MEDIA_INDEXES, CHAT_MESSAGE_MEDIA_TABLE_SCHEMA } from '.';

// Global reference to the database instance (set by SQLiteProvider)
let globalDbInstance: SQLite.SQLiteDatabase | null = null;

// Function to set the global database instance (called by SQLiteProvider)
export const setGlobalDatabaseInstance = (db: SQLite.SQLiteDatabase | null) => {
  globalDbInstance = db;
};

// Function to get the global database instance
export const getGlobalDatabaseInstance = (): SQLite.SQLiteDatabase | null => {
  return globalDbInstance;
};

// Function to close the global database instance (for cleanup)
export const closeGlobalDatabase = async (): Promise<void> => {
  if (globalDbInstance) {
    try {
      await globalDbInstance.closeAsync();
      console.log('>>Global database connection closed');
    } catch (error) {
      console.log('>>Error closing global database:', error);
    } finally {
      globalDbInstance = null;
    }
  }
};

// Database name
export const DATABASE_NAME = 'schmooze-local.db';

// Initialize database and create tables
export const initializeDatabase = async (
  db: SQLite.SQLiteDatabase
): Promise<void> => {
  try {
    // Set the global database instance
    setGlobalDatabaseInstance(db);

    await createTables(db);
    console.log('>>Database tables created successfully');
  } catch (error) {
    console.error('>>Error creating database tables:', error);
    throw error;
  }
};

const createTables = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  try {
    //creating message table
    await db.execAsync(MESSAGE_TABLE_SCHEMA);
    // Create indexes for messages
    for (const index of MESSAGE_INDEXES) {
      await db.execAsync(index);
    }
    // creating chatroom table
    await db.execAsync(CHATROOM_TABLE_SCHEMA);
    // Create indexes for chatrooms
    for (const index of CHATROOM_INDEXES) {
      await db.execAsync(index);
    }
    // creating notification table
    await db.execAsync(NOTIFICATION_TABLE_SCHEMA);
    // Create indexes for notifications
    for (const index of NOTIFICATION_INDEXES) {
      await db.execAsync(index);
    }
    // creating chat message media table
    await db.execAsync(CHAT_MESSAGE_MEDIA_TABLE_SCHEMA);
    // Create indexes for chat message media
    for (const index of CHAT_MESSAGE_MEDIA_INDEXES) {
      await db.execAsync(index);
    }
    console.log('>>All tables created successfully');
  } catch (error) {
    console.error('>>Error creating tables:', error);
    throw error;
  }
};

export const deleteDatabase = async (
  db?: SQLite.SQLiteDatabase
): Promise<void> => {
  try {
    // Use provided instance or global instance
    const dbInstance = db || globalDbInstance;

    if (!dbInstance) {
      console.log('>>No database instance available to clear');
      return;
    }

    // Clear all table contents instead of deleting the database file
    // Execute deletes sequentially without a transaction wrapper
    await dbInstance.runAsync('DELETE FROM messages;');
    console.log('>>Cleared messages table');

    await dbInstance.runAsync('DELETE FROM chatrooms;');
    console.log('>>Cleared chatrooms table');

    await dbInstance.runAsync('DELETE FROM notifications;');
    console.log('>>Cleared notifications table');

    await dbInstance.runAsync('DELETE FROM chat_message_media;');
    console.log('>>Cleared chat_message_media table');

    console.log('>>All database tables cleared successfully');
  } catch (error) {
    console.error('>>Error clearing database tables:', error);
    throw error;
  }
};
