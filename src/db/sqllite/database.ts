import * as SQLite from 'expo-sqlite';
import { MESSAGE_INDEXES, MESSAGE_TABLE_SCHEMA } from '.';
import { CHATROOM_INDEXES, CHATROOM_TABLE_SCHEMA } from '.';

// Database name
export const DATABASE_NAME = 'schmooze-local.db';

// Initialize database and create tables
export const initializeDatabase = async (
  db: SQLite.SQLiteDatabase
): Promise<void> => {
  try {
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
