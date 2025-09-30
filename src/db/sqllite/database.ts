import * as SQLite from 'expo-sqlite';
import { MESSAGE_INDEXES, MESSAGE_TABLE_SCHEMA } from '.';
import { CHATROOM_INDEXES, CHATROOM_TABLE_SCHEMA } from '.';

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

    // If a database instance is available, close it first
    if (dbInstance) {
      try {
        await dbInstance.closeAsync();
        console.log('>>Database connection closed');
      } catch (closeError) {
        console.log(
          '>>Database was already closed or close failed:',
          closeError
        );
      }
    }

    // Also close the global database instance if it's different
    if (!db && globalDbInstance) {
      await closeGlobalDatabase();
    }

    // Wait a small amount to ensure the connection is fully closed
    await new Promise((resolve) => setTimeout(resolve, 200));

    // Try to delete the database
    await SQLite.deleteDatabaseAsync(DATABASE_NAME);
    console.log('>>Database deleted successfully');

    // Clear the global instance reference
    globalDbInstance = null;
  } catch (error) {
    console.error('>>Error deleting database:', error);

    // If the error is about the database being in use, try to force close all connections
    if (
      error.message?.includes('database is locked') ||
      error.message?.includes('database is in use')
    ) {
      try {
        console.log('>>Attempting to force close database connections...');

        // Ensure global database is closed
        await closeGlobalDatabase();

        // Wait a bit longer and try again
        await new Promise((resolve) => setTimeout(resolve, 500));
        await SQLite.deleteDatabaseAsync(DATABASE_NAME);
        console.log('>>Database deleted successfully on retry');
        return;
      } catch (retryError) {
        console.error('>>Failed to delete database on retry:', retryError);
        throw retryError;
      }
    }

    throw error;
  }
};
