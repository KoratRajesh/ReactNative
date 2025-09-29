import * as SQLite from 'expo-sqlite';
import { DBChatroom } from '@types';

export const addChatroomToSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatroom: DBChatroom
): Promise<void> => {
  try {
    await db.withTransactionAsync(async () => {
      await db.runAsync(
        `INSERT OR REPLACE INTO chatrooms (chatroomId, chatroom, lastMessageTime, type, isArchived, lastMessageDetails, isDeleted, isEmpty)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          chatroom.chatroomId,
          chatroom.chatroom,
          chatroom.lastMessageTime || null,
          chatroom.type,
          chatroom.isArchived ? 1 : 0,
          chatroom.lastMessageDetails || null,
          chatroom.isDeleted ? 1 : 0,
          chatroom.isEmpty !== undefined ? (chatroom.isEmpty ? 1 : 0) : null,
        ]
      );
    });
  } catch (error) {
    console.error('Error adding chatroom:', error);
    throw error;
  }
};

export const addChatroomsToSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatrooms: DBChatroom[]
): Promise<void> => {
  try {
    await db.withTransactionAsync(async () => {
      // Prepare the bulk insert statement
      const placeholders = chatrooms
        .map(() => '(?, ?, ?, ?, ?, ?, ?, ?)')
        .join(', ');
      const values = chatrooms.flatMap((chatroom) => [
        chatroom.chatroomId,
        chatroom.chatroom,
        chatroom.lastMessageTime || null,
        chatroom.type,
        chatroom.isArchived ? 1 : 0,
        chatroom.lastMessageDetails || null,
        chatroom.isDeleted ? 1 : 0,
        chatroom.isEmpty !== undefined ? (chatroom.isEmpty ? 1 : 0) : null,
      ]);

      await db.runAsync(
        `INSERT OR REPLACE INTO chatrooms (chatroomId, chatroom, lastMessageTime, type, isArchived, lastMessageDetails, isDeleted, isEmpty)
         VALUES ${placeholders}`,
        values
      );
    });
  } catch (error) {
    console.error('Error adding multiple chatrooms:', error);
    throw error;
  }
};

export const deleteChatroomFromSQLite = async (
  db: SQLite.SQLiteDatabase,
  chatroomId: string
): Promise<void> => {
  try {
    await db.runAsync('DELETE FROM chatrooms WHERE chatroomId = ?', [
      chatroomId,
    ]);
  } catch (error) {
    console.error('Error deleting chatroom:', error);
    throw error;
  }
};
